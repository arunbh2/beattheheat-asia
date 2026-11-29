#!/usr/bin/env node
// Heat economy wave C: logged Europe PMC searches (open access, with full text) for health and care, food and farming,
// and markets. Leads only; every claim used is staged and checked. Appends a run to search-log.json.
//   node research/2026-12/heat-economy-v1/wave-c/search.js
"use strict";
const fs = require("fs"), path = require("path"), cp = require("child_process");
const Q = require(process.argv[2] || "./queries.json"), LOG = path.join(__dirname, "search-log.json");
const get = u => { for (let i = 0; i < 3; i++) { try { return JSON.parse(cp.execFileSync("curl", ["-s", "-m", "40", u], { maxBuffer: 5e7 }).toString()); } catch (e) {} } return null; };
const run = { date: new Date().toISOString().slice(0, 10), platform: "Europe PMC REST search (OPEN_ACCESS:y, HAS_FT:y), sorted by relevance", queries: [] };
for (const [fam, q] of Q) {
  const full = `(${q}) AND OPEN_ACCESS:y AND HAS_FT:y`;
  const r = get(`https://www.ebi.ac.uk/europepmc/webservices/rest/search?query=${encodeURIComponent(full)}&format=json&pageSize=12&resultType=lite`);
  const ok = r && r.resultList; if (!ok) console.log("  no result:", JSON.stringify(r).slice(0, 200)); const hits = ok ? r.hitCount : null, first = ok ? r.resultList.result.map(x => ({ pmcid: x.pmcid, title: x.title, year: x.pubYear, journal: x.journalTitle })) : [];
  run.queries.push({ family: fam, query: full, hits, first });
  console.log(`\n## ${fam} (${hits}) ${q.slice(0, 90)}`); first.forEach(x => console.log(`  ${x.pmcid} ${x.year} ${String(x.title).slice(0, 120)}`));
}
const log = fs.existsSync(LOG) ? JSON.parse(fs.readFileSync(LOG, "utf8")) : { runs: [] }; log.runs.push(run);
fs.writeFileSync(LOG, JSON.stringify(log, null, 1) + "\n");
