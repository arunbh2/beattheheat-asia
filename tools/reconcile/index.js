// Common Shade: the dependency index of Phase 6.3J, built fresh from the checkout in about a minute and never committed.
//   sources   every staged source (data/inbox/*/sources.json), grouped into works by core.js
//   claims    every structured claim that names a source and the words it rests on (research claims files, accepted studies,
//             and any data record that holds a staged id or a staged address)
//   uses      where a reader meets it: the passage on a built page that links the source or repeats the claim, with its anchor,
//             and every open file (CSV, JSON, BibTeX, Markdown, text, feeds) that carries the address
// Coverage is said, not assumed: "direct" is a link or a claim's own words on a page; "record" is an id in canonical data;
// "code" is a build script that names the source; a page that only shares figures is a "possible" use, found on demand.
"use strict";
const fs = require("fs"), path = require("path"), { execFileSync } = require("child_process"), C = require("./core.js");
const SKIP = /^(data\/inbox|data\/live|data\/reconcile|data\/taxonomy\/(releases|cohorts|classification|candidates|review|proposals|evaluation|extracts|explore|registry)|node_modules|\.git|\.claude|feeds|workers\/api\/node_modules|briefs|docs)\//;
const ent = s => s.replace(/&amp;/g, "&").replace(/&#39;|&#x27;/g, "'").replace(/&quot;/g, '"').replace(/&nbsp;/g, " ").replace(/&lt;/g, "<").replace(/&gt;/g, ">").replace(/&(rsquo|#8217);/g, "’").replace(/&#(\d+);/g, (m, n) => { try { return String.fromCodePoint(+n); } catch (e) { return " "; } });
const strip = h => ent(h.replace(/<(script|style|svg)\b[\s\S]*?<\/\1>/gi, " ").replace(/<[^>]+>/g, " ")).replace(/\s+/g, " ").trim();
const words = s => C.norm(s).replace(/[^\p{L}\p{N}.%°]+/gu, " ").replace(/\.(?=\s|$)/g, "").trim().split(" ");
function files(root) {
  try { return execFileSync("git", ["ls-files", "-z", "--cached", "--others", "--exclude-standard"], { cwd: root, maxBuffer: 64e6, stdio: ["ignore", "pipe", "ignore"] }).toString().split("\0").filter(Boolean); }
  catch (e) { const w = d => fs.readdirSync(path.join(root, d), { withFileTypes: true }).flatMap(x => x.isDirectory() ? w(path.join(d, x.name)) : [path.join(d, x.name)]); return w("."); }
}
const readJ = f => { try { return JSON.parse(fs.readFileSync(f, "utf8")); } catch (e) { return null; } };

function staged(root) {   // every staged record of every batch: a source staged twice keeps both, so nothing hides a second check
  const dir = path.join(root, "data/inbox"), out = [], byId = {}, IDS = (readJ(path.join(root, "data/reconcile/ids.json")) || { doi: {} }).doi; // PubMed and PMC numbers to DOIs, as Europe PMC lists them
  for (const b of fs.existsSync(dir) ? fs.readdirSync(dir).sort() : []) {
    const S = readJ(path.join(dir, b, "sources.json")); if (!Array.isArray(S)) continue;
    const L = readJ(path.join(dir, b, "link-check.json")) || {}, E = readJ(path.join(dir, b, "_excerpts.json")) || {};
    for (const s of S) { if (!s || !s.id) continue; const x = E[s.id] || {}, t = (L._terms || {})[s.url] || {};
      const r = { id: s.id, batch: b, url: s.url || "", archive: s.archive || "", title: s.title || "", publisher: s.publisher || "", year: s.year || "", doi: s.doi || "", pmid: s.pmid || "", kind: s.kind || s.source_kind || "", render: !!s.render,
        expect: s.expect || [], terms: t, link: L[s.url] || "not checked", checked: x.checked || "", around: x.around || [] };
      if (!C.doiOf(r.doi) && !C.doiOf(r.url)) r.doi = IDS[r.pmid || C.pmidOf(r.url)] || IDS[C.pmcOf(r.url)] || r.doi;
      if (!byId[s.id]) { byId[s.id] = r; out.push(r); } else { const p = byId[s.id]; (p.also = p.also || []).push(b); if (p.url === r.url) { r.expect.forEach(e => { if (!p.expect.includes(e)) p.expect.push(e); }); Object.entries(t).forEach(([k, v]) => { if (v || !(k in p.terms)) p.terms[k] = v; }); p.around = p.around.concat(r.around); if (r.checked > p.checked) p.checked = r.checked; } } }
  }
  return out;
}
// claims files: a JSON batch keeps { sources, claims: [{ id, text, rests_on: [[key, words]] }] }; a module exports LINES or CLAIMS.
// Only a module that exports is loaded: a few older files called claims.js are scripts that write, and those are read as JSON instead.
function claimFiles(root, list, byUrl) {
  const out = [];
  for (const f of list.filter(f => /^research\/.*claims\.(json|js)$/.test(f))) {
    const p = path.join(root, f); let v, src = {};
    if (f.endsWith(".json")) { const j = readJ(p); if (!j || !Array.isArray(j.claims)) continue; v = j.claims; (Array.isArray(j.sources) ? j.sources : Object.entries(j.sources || {}).map(([key, s]) => Object.assign({ key }, s))).forEach(s => { src[s.key || s.id] = s.checked || byUrl[C.normUrl(s.url)] || ""; }); }
    else { const t = fs.readFileSync(p, "utf8"); if (!/module\.exports\s*=/.test(t) || /writeFileSync/.test(t)) continue; let m; try { delete require.cache[require.resolve(p)]; m = require(p); } catch (e) { continue; } v = m.LINES || m.CLAIMS || (Array.isArray(m) ? m : null); if (v && !Array.isArray(v)) v = Object.entries(v).map(([key, x]) => Object.assign({ key }, x)); if (!v) continue; }
    for (const c of v) { if (!c || typeof c !== "object") continue; const id = c.id || c.key; if (!id) continue; const rests = {};
      const add = (s, t) => { const k = src[s] || s; if (k) (rests[k] = rests[k] || []).push(...[].concat(t || [])); };
      (c.rests_on || []).forEach(([s, t]) => add(s, t)); if (c.src) [].concat(c.src).forEach(s => add(s, c.terms)); if (c.parent) add(c.parent, c.terms);
      out.push({ id: `${f}#${id}`, text: c.text || c.label || "", rests, file: f, version: C.sha([c.text || "", rests]).slice(0, 10), at: c.page || c.where || "" }); }
  }
  return out;
}
function dataRecords(root, list, ids, byUrl) {   // any canonical JSON record that holds a staged id or address, with the nearest id above it
  const out = [];
  for (const f of list.filter(f => /^data\/.*\.json$/.test(f) && !SKIP.test(f) && !/^data\/static\//.test(f))) { const j = readJ(path.join(root, f)); if (!j) continue;
    const walk = (x, ptr, own) => { if (typeof x === "string") { const s = ids.has(x) ? x : /^https?:/.test(x) ? byUrl[C.normUrl(x)] : ""; if (s) out.push({ id: `${f}#${own.id || ptr}`, file: f, pointer: ptr, source: s, text: own.text }); return; }
      if (!x || typeof x !== "object") return; const o = Array.isArray(x) ? own : { id: typeof x.id === "string" ? x.id : typeof x.key === "string" ? x.key : own.id, text: x.text || x.finding || x.claim || x.what || x.name || x.title || own.text }; for (const [k, v] of Object.entries(x)) walk(v, ptr + "/" + k, o); };
    walk(j, "", { id: "", text: "" });
  }
  return out;
}
const BLOCK = /<(li|p|td|dd|blockquote|figcaption|h[1-6]|tr|article|summary)\b/gi;
function blockAt(h, i) {   // the smallest text element around a link; a bare link in a source line takes its parent item
  const back = h.slice(Math.max(0, i - 6000), i); let best = null; for (const m of back.matchAll(BLOCK)) { const tag = m[1].toLowerCase(), end = h.indexOf(`</${tag}>`, Math.max(0, i - 6000) + m.index); if (end > i) best = best && tag !== "li" && tag !== "tr" && tag !== "article" ? { a: Math.max(0, i - 6000) + m.index, b: end, up: best.up || best } : { a: Math.max(0, i - 6000) + m.index, b: end, up: best }; }
  if (!best) return ""; let t = strip(h.slice(best.a, best.b)); if ((t.length < 90 || /^(source|sources)\b/i.test(t)) && best.up) { const u = strip(h.slice(best.up.a, best.up.b)); if (u.length < 2500) t = u; } return t;
}
function pages(root, list, byUrl, claims, S) {
  const uses = [], N = 7, first = {}, title = Object.fromEntries(S.map(s => [s.id, C.titleKey(s.title)]));
  claims.forEach(c => { const w = words(c.text); if (w.length >= N) (first[w.slice(0, N).join(" ")] = first[w.slice(0, N).join(" ")] || []).push([c, w]); });
  const html = list.filter(f => f.endsWith(".html") && !SKIP.test(f) && !/^(research|tools|scenes|media)\//.test(f)); let n = 0;
  for (const f of html) { let h; try { h = fs.readFileSync(path.join(root, f), "utf8"); } catch (e) { continue; } n++; const page = "/" + f.replace(/index\.html$/, "");
    const m0 = h.search(/<main\b/i), m1 = h.lastIndexOf("</main>"); if (m0 > -1 && m1 > m0) h = h.slice(m0, m1); const idAt = i => { const a = h.lastIndexOf(' id="', i); return a < 0 ? "" : h.slice(a + 5, h.indexOf('"', a + 5)); };
    const seen = new Set();
    for (const m of h.matchAll(/href="(https?:\/\/[^"]+)"/g)) { const s = byUrl[C.normUrl(ent(m[1]))]; if (!s) continue; const t = blockAt(h, m.index), k = s + "|" + t; if (seen.has(k)) continue; seen.add(k); const tk = title[s], listing = tk && tk.length > 12 && C.titleKey(t).replace(tk, "").split(" ").length < 26; uses.push({ page, anchor: idAt(m.index), source: s, how: listing ? "listed" : "cited", text: t.slice(0, 420) }); }
    if (Object.keys(first).length) { const w = words(strip(h)); for (let i = 0; i + N <= w.length; i++) { const hit = first[w.slice(i, i + N).join(" ")]; if (hit) for (const [c, cw] of hit) { let e = 0; while (e < cw.length && w[i + e] === cw[e]) e++; if (e >= cw.length * 0.9 && !seen.has("c" + c.id)) { seen.add("c" + c.id); uses.push({ page, anchor: "", claim: c.id, how: "claim words", text: c.text.slice(0, 420) }); } } } }
  }
  return { uses, scanned: n };
}
function exportsOf(root, list, byUrl) {
  const out = []; for (const f of list.filter(f => /\.(csv|json|bib|md|txt|xml|ics|jsonld|ttl|nt)$/.test(f) && !SKIP.test(f) && !/^(research|tools|\.github)\//.test(f) && !(/^data\//.test(f) && !/^data\/static\//.test(f)) && f !== "CLAUDE.md")) { let t; try { t = fs.readFileSync(path.join(root, f), "utf8"); } catch (e) { continue; } const s = new Set(); for (const m of t.matchAll(/https?:\/\/[^\s"'<>\\|\]]+/g)) { const u = m[0].replace(/&amp;/g, "&"), id = byUrl[C.normUrl(u)] || byUrl[C.normUrl(u.replace(/[).,;]+$/, ""))]; if (id) s.add(id); } s.forEach(id => out.push({ file: f, source: id })); } return out;
}
function code(root, list, ids) { const out = []; for (const f of list.filter(f => /^tools\/[a-z0-9-]+\.js$/.test(f) && !/^tools\/check-/.test(f))) { fs.readFileSync(path.join(root, f), "utf8").split("\n").forEach((l, i) => { for (const m of l.matchAll(/["'`]([a-z0-9][a-z0-9_-]{2,70})["'`]/g)) if (ids.has(m[1])) out.push({ file: f, line: i + 1, source: m[1] }); }); } return out; }

function build(root, aliases) {
  const S = staged(root), W = C.works(S.filter(s => s.url), aliases), rep = {}; Object.values(W).forEach(w => w.records.forEach(r => { rep[r] = w.id; }));
  const byUrl = {}; S.filter(s => s.url).forEach(s => { [s.url, s.archive].forEach(u => { const k = C.normUrl(u); if (k && !byUrl[k]) byUrl[k] = s.id; }); });
  const list = files(root), ids = new Set(S.map(s => s.id)), claims = claimFiles(root, list, byUrl), P = pages(root, list, byUrl, claims, S);
  return { sources: S, works: W, workOf: rep, claims, records: dataRecords(root, list, ids, byUrl), uses: P.uses, scanned: P.scanned, exports: exportsOf(root, list, byUrl), code: code(root, list, ids) };
}
// the same index as typed edges, for tracing and for finding a figure that rests on itself
function edges(ix, relations) {
  const E = [], w = s => "work:" + (ix.workOf[s] || s);
  ix.claims.forEach(c => Object.keys(c.rests).forEach(s => E.push({ from: w(s), to: "claim:" + c.id, type: "supports" })));
  ix.records.forEach(r => E.push({ from: w(r.source), to: "record:" + r.id, type: "supports" })); ix.code.forEach(c => E.push({ from: w(c.source), to: "code:" + c.file, type: "supports" }));
  ix.uses.forEach(u => E.push(u.claim ? { from: "claim:" + u.claim, to: "page:" + u.page, type: "uses" } : { from: w(u.source), to: "page:" + u.page, type: u.how === "listed" ? "exports" : "uses" }));
  ix.exports.forEach(x => E.push({ from: w(x.source), to: "file:" + x.file, type: "exports" }));
  (relations || []).forEach(r => E.push({ from: w(r.a), to: w(r.b), type: r.type === "derives" ? "derives" : "related" }));
  return E;
}
const FIG = /\d[\d,]*(?:\.\d+)?\s?(?:%|°C|million|billion|crore|lakh|hours?|days?)|US\$\s?[\d,.]+|\d{1,3}(?:,\d{3})+/g;
// pages that repeat two or more of a claim's figures without linking its source: a word match, so only ever "possible"
function possible(root, ix, texts, known) {
  const f = [...new Set(texts.flatMap(t => t.match(FIG) || []).map(C.norm))]; if (f.length < 2) return []; const out = [];
  for (const p of files(root).filter(x => x.endsWith(".html") && !SKIP.test(x) && !/^(research|tools|print)\//.test(x))) { const page = "/" + p.replace(/index\.html$/, ""); if (known.has(page)) continue; let h = fs.readFileSync(path.join(root, p), "utf8"); const a = h.search(/<main\b/i); if (a > -1) h = h.slice(a, h.lastIndexOf("</main>")); if (!h.includes(f[0].split(" ")[0]) && !h.includes(f[1].split(" ")[0])) continue; for (const b of h.match(/<(li|p|td|dd)\b[^>]*>[\s\S]*?<\/\1>/gi) || []) { const t = C.norm(strip(b)), n = f.filter(x => new RegExp("(^|[^\\d.,])" + x.replace(/[.*+?^${}()|[\]\\]/g, "\\$&") + "(?![\\d])").test(t)); if (n.length >= 2) { out.push({ page, figures: n, text: t.slice(0, 200) }); break; } } } return out;
}
module.exports = { build, edges, staged, possible, files, strip };
