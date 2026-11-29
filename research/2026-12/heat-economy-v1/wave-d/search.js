#!/usr/bin/env node
// Wave D of the heat economy brief (public budgets, finance and insurance, the wider economy, infrastructure): logged
// Europe PMC searches, open access only. Leads only; a lead becomes a record only after its terms are read and staged.
//   node research/2026-12/heat-economy-v1/wave-d/search.js
"use strict";
const fs = require("fs"), path = require("path"), cp = require("child_process");
const Q = [
  ["parametric heat insurance", '(("heat" OR "heatwave" OR "extreme heat") AND ("insurance" OR "parametric")) AND (India OR Bangladesh OR Pakistan OR Asia)'],
  ["microfinance and heat", '(("heat" OR "temperature") AND ("microfinance" OR "loan repayment" OR "credit")) AND (India OR Bangladesh OR Asia)'],
  ["labour productivity and economic loss", '(("heat stress" OR "extreme heat") AND ("economic loss" OR "GDP" OR "labour productivity" OR "labor productivity")) AND (India OR "South Asia" OR "Southeast Asia")'],
  ["heat action plan costs and budgets", '(("heat action plan" OR "heatwave") AND ("budget" OR "cost-effectiveness" OR "financing")) AND (India OR Bangladesh OR Pakistan)'],
  ["infrastructure and heat", '(("extreme heat" OR "heatwave") AND ("infrastructure" OR "electricity demand" OR "power outage" OR "railway" OR "road")) AND (India OR Asia)'],
  ["migration and heat", '(("heat" OR "temperature") AND ("migration" OR "remittance")) AND (India OR Bangladesh OR Pakistan OR Nepal)'],
  ["food prices and heat", '(("heatwave" OR "extreme heat") AND ("food price" OR "inflation")) AND (India OR Asia)'],
  ["social protection and heat", '(("heat" OR "heatwave") AND ("social protection" OR "cash transfer" OR "safety net")) AND (Asia OR India OR Bangladesh)']
];
const log = { date: new Date().toISOString().slice(0, 10), platform: "Europe PMC REST search, OPEN_ACCESS:y, default order", runs: [] };
for (const [name, q] of Q) {
  const url = `https://www.ebi.ac.uk/europepmc/webservices/rest/search?query=${encodeURIComponent(q + " AND OPEN_ACCESS:y")}&format=json&pageSize=12`;
  let r = null; try { r = JSON.parse(cp.execFileSync("curl", ["-s", "-m", "60", url]).toString()); } catch (e) { r = null; }
  const hits = r && r.resultList ? r.hitCount : null, first = r && r.resultList ? r.resultList.result.map(x => ({ pmcid: x.pmcid || null, title: x.title, year: x.pubYear, journal: x.journalTitle })) : [];
  log.runs.push({ name, query: q, hits, first });
  console.log(`\n## ${name}: ${hits}`); first.forEach(x => console.log(`  ${x.pmcid} ${x.year} ${String(x.title).slice(0, 120)}`));
}
fs.writeFileSync(path.join(__dirname, "search-log.json"), JSON.stringify(log, null, 1) + "\n");
