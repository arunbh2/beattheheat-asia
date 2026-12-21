// Common Shade: the pure parts of the study importer (/ingest-study), shared by ingest.js and tools/check-ingest-study.js.
// No network and no files here, so every rule is tested on fixtures.
//   refs(text)           numbered reference list -> [{ n, cite, title, year, url, doi }] plus an audit (gaps, duplicates)
//   markers(body, max)   in-text numbered citations -> { n: [{ at, context }] } and unmatched markers (out of range)
//   key(title)           the normalised title used to reconcile works across files
//   same(a, b)           two titles name the same work (90 percent of words in common, both ways)
//   reconcile(ref, idx)  an existing record for this reference: by DOI, then URL, then title and year; ambiguous when
//                        more than one record matches and they disagree
"use strict";

// a word broken across a line ("heat- related") and its joined forms ("heat-related", "heatrelated") read the same
const words = s => String(s || "").replace(/(\p{L})-\s+(?=\p{Ll})/gu, "$1").replace(/(\p{L})-(?=\p{L})/gu, "$1").toLowerCase().normalize("NFKD").replace(/[\u0300-\u036f]/g, "").replace(/<[^>]+>/g, " ").replace(/[^a-z0-9]+/g, " ").trim().split(" ").filter(w => w.length > 1);
const key = t => words(t).join(" ");
function same(a, b) {
  const A = words(a), B = words(b); if (A.length < 2 || !B.length) return false;
  const sb = new Set(B), sa = new Set(A);
  return A.filter(w => sb.has(w)).length / A.length >= 0.9 && B.filter(w => sa.has(w)).length / B.length >= 0.9;
}
const DOI = /\b(10\.\d{4,9}\/[^\s"<>]+?)(?=[.,;]?(?:\s|$))/i;
const doiOf = s => { const m = String(s || "").replace(/\s+/g, " ").match(DOI); return m ? m[1].replace(/[).]+$/, "").toLowerCase() : ""; };

// page furniture that interrupts a reference list: running heads, page numbers, copyright lines
const FURNITURE = /^((?:\d{1,4}\s+)?www\.\S+.*\bVol\b.*|\d{1,4}|©.*|.*article under the CC BY.*|This is an open access.*|Series|Personal View|Review|Articles|Downloaded .*|For personal use only.*)$/i;

// The list starts after the last heading "References" and runs in order: a reference starts on a line holding its
// number (alone, or before its text) only when that number is the next one expected, so stray numbers in furniture
// never start a reference. A line ending in a hyphenated DOI or URL is joined without a space.
function refs(text) {
  const all = String(text || "").split(/\r?\n/);
  let start = -1; all.forEach((l, i) => { if (/^\s*References\s*$/.test(l)) start = i; });
  const lines = start < 0 ? [] : all.slice(start + 1);
  const out = []; let cur = null;
  for (const raw of lines) {
    const l = raw.trim(); if (!l || FURNITURE.test(l) && !(cur === null && /^1$/.test(l)) && !(/^\d{1,3}$/.test(l) && Number(l) === (cur ? cur.n + 1 : 1))) continue;
    const m = l.match(/^(\d{1,3})(?:\s+(.*))?$/);
    const next = cur ? cur.n + 1 : 1;
    if (m && Number(m[1]) === next) { cur = { n: next, parts: m[2] ? [m[2]] : [] }; out.push(cur); continue; }
    if (cur) cur.parts.push(l);
  }
  const R = out.map(r => {
    let cite = "";
    for (const p of r.parts) cite = !cite ? p : /(\/|-|–|\.)$/.test(cite) && /^(\S*\/|[a-z0-9%#])/i.test(p) && /https?:|doi|10\.\d/.test(cite.slice(-80)) ? cite + p : cite + " " + p;
    cite = cite.replace(/\s+/g, " ").trim();
    const url = (cite.match(/https?:\/\/[^ ]+(?: [^ (]+)*?(?= \(accessed|$)/i) || [""])[0].replace(/\s+/g, "").replace(/[.,;]$/, "");
    // the year of publication: the one before the volume ("2021; 398"), else the last printed outside the title's own years and "accessed"
    const plainCite = cite.replace(/\(accessed[^)]*\)?/gi, " ").replace(/https?:\S+/g, " ");
    const vol = plainCite.match(/\b((?:19|20)\d{2});/g), all4 = plainCite.match(/\b(?:19|20)\d{2}\b/g) || [];
    const year = vol ? Number(vol[vol.length - 1].slice(0, 4)) : all4.length ? Number(all4[all4.length - 1]) : null;
    // the title: the sentence after the authors (which end at "et al." or the last initials before a full stop)
    // authors: comma-separated names, each ending in initials ("Vargas Zeppetello LR", "de'Donato FK", "Lung S-CC"), up to a full stop
    const NAME = "[^.,;:?]{1,60} \\p{Lu}{1,4}(?:-\\p{Lu}{1,3})*(?: SVS)?";
    const t = cite.replace(/^.*?\bet al\.\s*/u, "").replace(new RegExp(`^(?:${NAME},\\s*)*${NAME}(?:, eds)?\\.\\s*`, "u"), "");
    const title = (t.match(/^(.+?[?.])\s/) || [null, t])[1].replace(/\.$/, "");
    return { n: r.n, cite, title, year, url, doi: doiOf(cite) };
  });
  const seen = new Map(), dup = [];
  R.forEach(r => { const k = r.doi || (r.url && r.url.toLowerCase()) || key(r.cite); if (seen.has(k)) dup.push([seen.get(k), r.n]); else seen.set(k, r.n); });
  return { refs: R, audit: { count: R.length, last: R.length ? R[R.length - 1].n : 0, duplicates: dup, empty: R.filter(r => r.cite.length < 15).map(r => r.n) } };
}

// expand "3–5,8" into [3,4,5,8]; a reversed or huge range is refused, never guessed
function expand(s, max) {
  const out = [];
  for (const part of String(s).split(",")) {
    const m = part.match(/^(\d{1,3})(?:[–-](\d{1,3}))?$/); if (!m) return null;
    const a = Number(m[1]), b = m[2] ? Number(m[2]) : a;
    if (b < a || b - a > 40) return null;
    for (let i = a; i <= b; i++) out.push(i);
  }
  return out.every(n => n >= 1 && n <= max) ? out : null;
}

// Markers are superscripts that the text layer prints straight after a word or its punctuation ("mortality.1",
// "admittance,3–5"). The body ends at "References". Lines are joined first, so a range broken across a line or a
// column ("3–" then "5") is read whole. Chemical names, units and model names (PM2.5, CO2, COVID-19, H2O) are skipped.
function markers(text, max) {
  const all = String(text || "");
  const end = all.search(/\n\s*References\s*\n(?![\s\S]*\n\s*References\s*\n)/);
  const body = (end > 0 ? all.slice(0, end) : all).replace(/([–-])\s*\n\s*(\d)/g, "$1$2").replace(/-\n(?=[a-z])/g, "").replace(/\s*\n\s*/g, " ");
  const at = {}, unmatched = [];
  // superscripts marked by columns.py: neighbours are joined ("[[2–]][[4]]"), and nothing else is read as a marker
  if (/\[\[[\d,–-]+\]\]/.test(body)) {
    const b2 = body.replace(/\]\]\s*\[\[/g, ""), plain = s => s.replace(/\[\[[^\]]*\]\]/g, "").replace(/\s+/g, " ").trim();
    for (const x of b2.matchAll(/\[\[([\d,–-]+)\]\]/g)) {
      const ns = expand(x[1].replace(/^,|,$/g, ""), max), ctx = plain(b2.slice(Math.max(0, x.index - 220), x.index)).slice(-150);
      if (!ns) { unmatched.push({ marker: x[1], context: ctx.slice(-80) }); continue; }
      for (const n of ns) (at[n] = at[n] || []).push({ at: x.index, marker: x[1], context: ctx });
    }
    const none = []; for (let n = 1; n <= max; n++) if (!at[n]) none.push(n);
    return { at, unmatched, missing: none, occurrences: Object.values(at).reduce((a, v) => a + v.length, 0) };
  }
  const re = /([A-Za-z\)%’”])([.,;:]?)(\d{1,3}(?:[–-]\d{1,3})?(?:,\d{1,3}(?:[–-]\d{1,3})?)*)(?=[\s.,;:)]|$)/g;
  let m;
  // after a year the marker follows its full stop or comma ("by 2070.101 Sports"); never a bare year range
  const yr = /\b((?:19|20)\d{2})([.,;:])(\d{1,3}(?:[–-]\d{1,3})?(?:,\d{1,3}(?:[–-]\d{1,3})?)*)(?=\s|$)/g;
  while ((m = yr.exec(body))) {
    const ns = expand(m[3], max), ctx = body.slice(Math.max(0, m.index - 140), m.index + 5).replace(/^\S*\s/, "").trim();
    if (ns) for (const n of ns) (at[n] = at[n] || []).push({ at: m.index, marker: m[3], context: ctx });
  }
  while ((m = re.exec(body))) {
    const before = body.slice(Math.max(0, m.index - 12), m.index + 1);
    if (/\b(?:PM|CO|NO|SO|O|H|CH|N|SSP|RCP|CMIP|COVID-|WBGT|UTCI|Tmax|Tmin|Figure|Table|Panel|Box|Appendix|Vol|p|pp)$/i.test(before.replace(/[.,;:]$/, "").trim().split(/\s/).pop() || "")) continue;
    if (!m[2] && /[A-Z]{2,}$/.test(body.slice(Math.max(0, m.index - 4), m.index + 1))) continue;   // an acronym with a number
    const ns = expand(m[3], max);
    const ctx = body.slice(Math.max(0, m.index - 140), m.index + 1).replace(/^\S*\s/, "").trim();
    if (!ns) { unmatched.push({ marker: m[3], context: ctx.slice(-80) }); continue; }
    for (const n of ns) (at[n] = at[n] || []).push({ at: m.index, marker: m[3], context: ctx });
  }
  const missing = []; for (let n = 1; n <= max; n++) if (!at[n]) missing.push(n);
  return { at, unmatched, missing, occurrences: Object.values(at).reduce((a, v) => a + v.length, 0) };
}

// idx: [{ id, title, year, url, doi }]
function reconcile(ref, idx) {
  const byDoi = ref.doi ? idx.filter(r => r.doi && r.doi === ref.doi) : [];
  if (byDoi.length) return { how: "doi", ids: [...new Set(byDoi.map(r => r.id))], conflict: byDoi.some(r => r.title && ref.title && !same(r.title, ref.title)) };
  const u = String(ref.url || "").toLowerCase().replace(/\/$/, "");
  const byUrl = u ? idx.filter(r => String(r.url || "").toLowerCase().replace(/\/$/, "") === u) : [];
  if (byUrl.length) return { how: "url", ids: [...new Set(byUrl.map(r => r.id))], conflict: false };
  const ck = key(ref.cite || "");
  const byTitle = idx.filter(r => r.title && (same(r.title, ref.title) || (key(r.title).length >= 25 && ck.includes(key(r.title)))) && (!r.year || !ref.year || Math.abs(r.year - ref.year) <= 1));
  if (!byTitle.length) return { how: "none", ids: [], conflict: false };
  const dois = new Set(byTitle.map(r => r.doi).filter(Boolean));
  return { how: "title", ids: [...new Set(byTitle.map(r => r.id))], conflict: dois.size > 1, ambiguous: dois.size > 1 };
}

module.exports = { refs, markers, expand, key, same, doiOf, reconcile, words };
