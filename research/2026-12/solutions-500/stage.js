#!/usr/bin/env node
// sx500: stages every batch's sources in data/inbox/2026-12-sx500/sources.json for verify-sources.yml, after a local
// pre-check that each term (and each claim's terms) appears in the text the checker will read: Europe PMC's record
// for the DOI, else the publisher page. A term the pre-check cannot find stops staging with its source named, so a
// claim is never sent for checking on words the source does not hold. The pre-check is advice; only the GitHub run
// (link-check.json) decides publication.
// Usage: node stage.js [--offline]   (--offline skips the pre-check, e.g. when the network is down)
"use strict";
const fs = require("fs"), path = require("path");
const D = __dirname, INBOX = path.join(D, "..", "..", "..", "data", "inbox", "2026-12-sx500"), CACHE = path.join(D, ".cache", "text");
fs.mkdirSync(INBOX, { recursive: true }); fs.mkdirSync(CACHE, { recursive: true });
const norm = s => s.toLowerCase().replace(/[’‘]/g, "'").replace(/[“”]/g, '"').replace(/\s+/g, " ");
const batches = fs.readdirSync(path.join(D, "batches")).filter(f => /^b\d+\.js$/.test(f)).sort().map(f => require(path.join(D, "batches", f)));
async function get(u) { try { const r = await fetch(u, { redirect: "follow", signal: AbortSignal.timeout(25000), headers: { "User-Agent": "Mozilla/5.0 (X11; Linux x86_64) Chrome/128.0" } }); return r.ok ? await r.text() : ""; } catch (e) { return ""; } }
async function textOf(s) {
  const f = path.join(CACHE, s.id + ".txt"); if (fs.existsSync(f)) return fs.readFileSync(f, "utf8");
  let t = "";
  if (s.doi) { const j = await get(`https://www.ebi.ac.uk/europepmc/webservices/rest/search?query=${encodeURIComponent(`DOI:"${s.doi}"`)}&resultType=core&format=json`);
    try { const x = JSON.parse(j).resultList.result[0]; if (x) t = [x.title, x.authorString, x.abstractText].filter(Boolean).join(" ").replace(/<[^>]+>/g, " "); } catch (e) {} }
  if (!t) t = (await get(s.url || "https://doi.org/" + s.doi)).replace(/<(script|style)[\s\S]*?<\/\1>/gi, " ").replace(/<[^>]+>/g, " ").replace(/&nbsp;/g, " ").replace(/&amp;/g, "&");
  if (t.length > 400) fs.writeFileSync(f, t); // never cache a failed or redirect fetch
  return t;
}
(async () => {
  const offline = process.argv.includes("--offline"), out = [], seen = new Map(); let bad = 0;
  for (const b of batches) for (const s of b.sources) {
    if (seen.has(s.id)) { console.error(`duplicate source id ${s.id} (${b.batch} and ${seen.get(s.id)})`); bad++; continue; }
    seen.set(s.id, b.batch);
    const terms = new Set(s.q || []);
    b.records.forEach(r => (r.claims || []).filter(c => c.s === s.id).forEach(c => c.q.forEach(t => terms.add(t))));
    if (!offline) { const nb = norm(await textOf(s)); const miss = [...terms].filter(t => !nb.includes(norm(t)));
      if (miss.length) { bad++; console.error(`✗ ${s.id}: not found in the text the checker reads: ${miss.map(m => JSON.stringify(m)).join(", ")}`); } else console.log(`✓ ${s.id} (${terms.size} terms)`); }
    out.push({ type: "source", id: s.id, title: s.title, publisher: s.publisher, year: s.year, url: s.url || "https://doi.org/" + s.doi, ...(s.doi ? { doi: s.doi } : {}), kind: s.kind || "study", where: `sx500 ${b.batch}`, expect: [...terms] });
  }
  if (bad) { console.error(`${bad} problem(s); nothing staged`); process.exit(1); }
  const f = path.join(INBOX, "sources.json"), prev = fs.existsSync(f) ? JSON.parse(fs.readFileSync(f, "utf8")) : [];
  // keep the archive link the checker added to an earlier copy of a source
  const arch = Object.fromEntries(prev.filter(x => x.archive).map(x => [x.id, x.archive]));
  out.forEach(x => { if (arch[x.id]) x.archive = arch[x.id]; });
  fs.writeFileSync(f, JSON.stringify(out, null, 1) + "\n");
  console.log(`staged ${out.length} sources in data/inbox/2026-12-sx500/sources.json`);
})();
