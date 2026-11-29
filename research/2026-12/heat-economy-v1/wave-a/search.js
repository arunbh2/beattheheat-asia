#!/usr/bin/env node
// Common Shade, heat economy Phase 2, wave A (work and earnings; firms and value chains): logged searches of Europe PMC
// (open access), PMC through NCBI E-utilities and Frontiers through Crossref (research/2026-11/living-knowledge/platforms.js).
// Appends one dated run to search-log.json. Leads only: nothing is published from a search.
//   node research/2026-12/heat-economy-v1/wave-a/search.js [extra query ...]
"use strict";
const fs = require("fs"), path = require("path"), cp = require("child_process");
const P = require("../../../2026-11/living-knowledge/platforms.js");
const LOG = path.join(__dirname, "search-log.json");
const get = url => { for (let i = 0; i < 3; i++) { try { return JSON.parse(cp.execFileSync("curl", ["-s", "-m", "40", url], { maxBuffer: 5e7 }).toString()); } catch (e) { cp.execSync(`sleep ${2 * (i + 1)}`); } } return null; };
const epmc = q => { const d = get(`https://www.ebi.ac.uk/europepmc/webservices/rest/search?query=${encodeURIComponent(q + " AND OPEN_ACCESS:y")}&format=json&pageSize=15&resultType=lite`);
  return { platform: "Europe PMC (open access)", query: q, hits: d ? d.hitCount : null, error: d ? null : "no response", first: d ? d.resultList.result.map(r => ({ pmcid: r.pmcid || null, doi: r.doi || null, year: r.pubYear, title: r.title, journal: r.journalTitle || null })) : [] }; };
const Q = process.argv.slice(2).length ? process.argv.slice(2) : [
  '(TITLE:heat OR TITLE:"heat stress") AND (productivity OR wage OR income OR earnings) AND (India OR Bangladesh OR Nepal OR Pakistan OR "Viet Nam" OR Vietnam OR Thailand OR Indonesia OR Philippines OR Cambodia)',
  '"heat stress" AND ("brick kiln" OR "brick kilns" OR "construction workers") AND (wage OR income OR "piece rate" OR productivity)',
  'heat AND (garment OR apparel) AND (productivity OR absenteeism OR output) AND (Bangladesh OR India OR Cambodia OR Vietnam)',
  '"heat stress" AND ("delivery workers" OR "gig workers" OR "platform workers" OR "domestic workers")',
  '"heat" AND ("informal workers" OR "street vendors" OR "outdoor workers") AND ("income loss" OR "lost income" OR "loss of income" OR wages)',
  '"heat stress" AND (sugarcane OR "salt pan" OR "salt workers") AND (productivity OR income OR wage)',
  '"occupational heat" AND (absenteeism OR "sick leave" OR turnover OR "lost work")'
];
const runs = Q.map(q => epmc(q));
const log = fs.existsSync(LOG) ? JSON.parse(fs.readFileSync(LOG, "utf8")) : { about: "Heat economy wave A searches (work and earnings; firms and value chains). Leads only.", runs: [] };
log.runs.push({ date: new Date().toISOString().slice(0, 10), queries: runs });
fs.writeFileSync(LOG, JSON.stringify(log, null, 1) + "\n");
runs.forEach(r => { console.log(`## ${r.hits} :: ${r.query.slice(0, 90)}`); r.first.forEach(x => console.log(`  ${x.pmcid || "-"} ${x.year} ${String(x.title).slice(0, 110)}`)); });
