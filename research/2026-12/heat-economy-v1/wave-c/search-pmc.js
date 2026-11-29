#!/usr/bin/env node
// Heat economy wave C: the same query families on PMC (NCBI E-utilities, open-access subset) through
// research/2026-11/living-knowledge/platforms.js, used when Europe PMC's search answered 503. Appends to search-log.json.
//   node research/2026-12/heat-economy-v1/wave-c/search-pmc.js
"use strict";
const fs = require("fs"), path = require("path");
const P = require("../../../2026-11/living-knowledge/platforms.js"), LOG = path.join(__dirname, "search-log.json");
const Q = [
  ["health-cost", "(heatwave[tiab] OR \"heat wave\"[tiab] OR \"extreme heat\"[tiab]) AND (\"out-of-pocket\"[tiab] OR \"economic burden\"[tiab] OR \"health expenditure\"[tiab] OR \"medical cost\"[tiab] OR \"hospital cost\"[tiab]) AND (India[tiab] OR Bangladesh[tiab] OR Pakistan[tiab] OR Nepal[tiab] OR Vietnam[tiab] OR Thailand[tiab] OR Indonesia[tiab] OR Philippines[tiab])"],
  ["clinic-load", "(heatwave[tiab] OR \"extreme heat\"[tiab] OR \"high temperature\"[tiab]) AND (\"hospital admissions\"[tiab] OR \"emergency department\"[tiab]) AND (cost[tiab] OR costs[tiab] OR burden[tiab]) AND (India[tiab] OR Bangladesh[tiab] OR Vietnam[tiab] OR Thailand[tiab] OR Pakistan[tiab])"],
  ["care", "(heat[tiab] OR heatwave[tiab]) AND (\"unpaid care\"[tiab] OR caregiving[tiab] OR \"care work\"[tiab]) AND women[tiab] AND (India[tiab] OR Bangladesh[tiab] OR Pakistan[tiab] OR Nepal[tiab])"],
  ["livestock", "\"heat stress\"[tiab] AND (\"milk yield\"[tiab] OR \"milk production\"[tiab]) AND (loss[tiab] OR losses[tiab] OR economic[tiab]) AND (India[tiab] OR Pakistan[tiab] OR Bangladesh[tiab] OR Thailand[tiab] OR Vietnam[tiab])"],
  ["farm-labour", "(heat[tiab] OR \"high temperature\"[tiab]) AND (\"labour productivity\"[tiab] OR \"labor productivity\"[tiab] OR \"working hours\"[tiab]) AND (farm[tiab] OR agricultural[tiab]) AND (India[tiab] OR Bangladesh[tiab] OR Pakistan[tiab] OR Vietnam[tiab] OR Cambodia[tiab] OR Indonesia[tiab])"],
  ["post-harvest", "(heat[tiab] OR temperature[tiab]) AND (\"post-harvest\"[tiab] OR postharvest[tiab] OR \"cold chain\"[tiab]) AND (loss[tiab] OR losses[tiab]) AND (India[tiab] OR Bangladesh[tiab] OR Nepal[tiab] OR Vietnam[tiab] OR Indonesia[tiab] OR Philippines[tiab])"],
  ["food-price", "(heatwave[tiab] OR \"heat wave\"[tiab] OR \"extreme heat\"[tiab]) AND (\"food price\"[tiab] OR \"food prices\"[tiab] OR inflation[tiab])"],
  ["vendors", "(heat[tiab] OR heatwave[tiab]) AND (\"street vendors\"[tiab] OR \"street vending\"[tiab] OR hawkers[tiab] OR \"informal traders\"[tiab])"],
  ["poultry-fish", "(\"heat stress\"[tiab] OR heatwave[tiab]) AND (poultry[tiab] OR broiler[tiab] OR aquaculture[tiab]) AND (mortality[tiab] OR losses[tiab]) AND (India[tiab] OR Bangladesh[tiab] OR Vietnam[tiab] OR Thailand[tiab] OR Pakistan[tiab] OR Indonesia[tiab])"],
  ["heat-illness-cost", "(\"heat-related illness\"[tiab] OR \"heat stroke\"[tiab]) AND (cost[tiab] OR expenditure[tiab] OR wage[tiab] OR income[tiab]) AND (India[tiab] OR Bangladesh[tiab] OR Pakistan[tiab] OR Vietnam[tiab] OR Thailand[tiab])"]
];
const run = { date: new Date().toISOString().slice(0, 10), platform: "PMC (NCBI E-utilities, open-access subset), relevance order", note: "Europe PMC's search returned 503 on this date", queries: [] };
for (const [fam, q] of Q) {
  const r = P.pmc(q, null, 15); run.queries.push(Object.assign({ family: fam }, r));
  console.log(`\n## ${fam} (${r.hits}) ${r.error || ""}`); r.first.forEach(x => console.log(`  ${x.pmcid} ${x.year} ${String(x.title).slice(0, 120)}`));
}
const log = fs.existsSync(LOG) ? JSON.parse(fs.readFileSync(LOG, "utf8")) : { runs: [] }; log.runs.push(run);
fs.writeFileSync(LOG, JSON.stringify(log, null, 1) + "\n");
