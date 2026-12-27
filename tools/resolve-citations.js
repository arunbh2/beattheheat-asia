#!/usr/bin/env node
// Finds a link for staged references that a report printed without one, so the source check can open them.
// Runs on GitHub (.github/workflows/verify-sources.yml) before tools/verify-inbox.js, where outside sites can be
// reached. A source record may carry `cite: { title, year }` and no `url`. This asks Europe PMC, then Crossref, for
// a record whose title matches (words in common, after case and punctuation are set aside, at least 90 percent
// either way) and whose year is within one of the printed year; only then is the DOI (or the Europe PMC record)
// written into `url`, with `resolved` saying where it came from and the title it matched. Nothing is guessed: a
// reference with no such match keeps no link, is not checked, and never counts as confirmed.
// Usage: node tools/resolve-citations.js 2026-12-some-batch     (a no-op for a batch with nothing to resolve)
"use strict";
const ORIGIN = require("./site-origin.js");
const fs = require("fs"), path = require("path");
const batch = process.argv[2];
if (!/^\d{4}-\d{2}(-[a-z0-9-]+)?$/.test(batch || "")) { console.error("usage: node tools/resolve-citations.js YYYY-MM[-topic]"); process.exit(2); }
const DIR = path.join(__dirname, "..", "data", "inbox", batch);
const files = fs.existsSync(DIR) ? fs.readdirSync(DIR).filter(f => f.endsWith(".json") && !f.startsWith("_") && f !== "link-check.json") : [];
const UA = "CommonShadeSourceCheck/1.0 (+" + ORIGIN.SITE + "/for-ai/)";   // a named client, with no person's details

async function getJson(u) {
  const ctl = new AbortController(), t = setTimeout(() => ctl.abort(), 30000);
  try { const r = await fetch(u, { signal: ctl.signal, headers: { "User-Agent": UA, Accept: "application/json" } }); return r.ok ? await r.json() : null; }
  catch (e) { return null; } finally { clearTimeout(t); }
}
const words = s => String(s || "").toLowerCase().normalize("NFKD").replace(/[\u0300-\u036f]/g, "").replace(/<[^>]+>/g, " ").replace(/[^a-z0-9]+/g, " ").trim().split(" ").filter(w => w.length > 1);
// the share of each title's words found in the other; both have to reach the bar, so a short title inside a long one does not pass
function same(a, b) {
  const A = words(a), B = words(b); if (A.length < 2 || !B.length) return false;
  const sb = new Set(B), sa = new Set(A);
  return A.filter(w => sb.has(w)).length / A.length >= 0.9 && B.filter(w => sa.has(w)).length / B.length >= 0.9;
}
const near = (y, x) => !y || !x || Math.abs(Number(y) - Number(x)) <= 1;

async function europePmc(c) {
  const q = `TITLE:"${String(c.title).replace(/["\\]/g, " ").replace(/\s+/g, " ").trim()}"`;
  const j = await getJson(`https://www.ebi.ac.uk/europepmc/webservices/rest/search?query=${encodeURIComponent(q)}&format=json&pageSize=5`);
  const hits = (j && j.resultList && j.resultList.result) || [];
  const x = hits.find(h => same(c.title, h.title) && near(c.year, h.pubYear));
  if (!x) return null;
  const url = x.doi ? "https://doi.org/" + x.doi : x.pmid ? "https://pubmed.ncbi.nlm.nih.gov/" + x.pmid + "/" : "";
  return url ? { url, via: "Europe PMC", matched: x.title.replace(/<[^>]+>/g, "").trim() } : null;
}
async function crossref(c) {
  const j = await getJson(`https://api.crossref.org/works?rows=5&query.bibliographic=${encodeURIComponent([c.title, c.year].filter(Boolean).join(" "))}`);
  const items = (j && j.message && j.message.items) || [];
  const year = it => { const d = it.issued || it.published || it["published-print"] || it["published-online"]; return d && d["date-parts"] && d["date-parts"][0] && d["date-parts"][0][0]; };
  const x = items.find(it => (it.title || []).some(t => same(c.title, t)) && near(c.year, year(it)));
  return x ? { url: "https://doi.org/" + x.DOI, via: "Crossref", matched: (x.title || [""])[0] } : null;
}

(async () => {
  let n = 0, found = 0;
  for (const f of files) {
    const fp = path.join(DIR, f), raw = JSON.parse(fs.readFileSync(fp, "utf8")), list = Array.isArray(raw) ? raw : [raw];
    let changed = false;
    for (const r of list.filter(x => x.type === "source" && !x.url && x.cite && x.cite.title && !x.resolved)) {
      n++;
      const hit = await europePmc(r.cite) || await crossref(r.cite);
      // an attempt is recorded either way, so a later run does not ask again; a miss stays unlinked and unchecked
      r.resolved = hit ? { via: hit.via, matched: hit.matched, on: new Date().toISOString().slice(0, 10) } : { via: "", matched: "", on: new Date().toISOString().slice(0, 10) };
      if (hit) { r.url = hit.url; found++; }
      changed = true;
      console.log(`${hit ? "linked " : "no match"} ${r.id}  ${hit ? hit.via + "  " + hit.url : ""}`);
      if (n % 20 === 0) fs.writeFileSync(fp, JSON.stringify(Array.isArray(raw) ? list : list[0], null, 1) + "\n");   // keeps its work if the run stops
    }
    if (changed) fs.writeFileSync(fp, JSON.stringify(Array.isArray(raw) ? list : list[0], null, 1) + "\n");
  }
  console.log(n ? `${found} of ${n} references linked by title` : "nothing to resolve");
})();
