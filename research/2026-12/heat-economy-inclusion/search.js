#!/usr/bin/env node
// Common Shade, heat economy and inclusion: targeted searches of PMC (open access, title and abstract) and Frontiers
// (Crossref prefix 10.3389) for the costs of heat by gender and disability, run 30 November 2026. Writes search-log.json.
"use strict";
const fs = require("fs"), path = require("path"), cp = require("child_process");
const { pmc, frontiers } = require("../../2026-11/living-knowledge/platforms.js");
const tiab = q => q.replace(/"[^"]*"|[A-Za-z][\w*.-]*/g, w => /^(AND|OR|NOT)$/.test(w) ? w : `${w}[tiab]`);
const GEO = `(India OR Bangladesh OR Pakistan OR Nepal OR "Sri Lanka" OR Indonesia OR Vietnam OR "Viet Nam" OR Thailand OR Philippines OR Cambodia OR "South Asia" OR "Southeast Asia" OR Asia OR "low- and middle-income")`;
const Q = [
  ["extra costs of disability", "pmc", `("extra costs" OR "additional costs" OR "costs of disability" OR "disability-related costs") AND (disability OR disabilities) AND ${GEO}`],
  ["disability, poverty and work", "pmc", `(disability OR disabilities) AND (poverty OR employment OR income OR "economic") AND ${GEO} AND (survey OR household)`],
  ["heat, women and earnings", "pmc", `(heat OR heatwave OR "high temperature" OR "extreme heat") AND (women OR gender OR female) AND (income OR earnings OR wage OR wages OR productivity OR livelihood) AND ${GEO}`],
  ["heat, gender and time", "pmc", `(heat OR heatwave OR "hot weather") AND (women OR gender) AND ("time use" OR "unpaid care" OR "care work" OR "domestic work" OR cooking OR water)`],
  ["gender and cooling access", "pmc", `(gender OR women) AND ("energy access" OR "energy poverty" OR cooling OR fans OR "air conditioning") AND ${GEO}`],
  ["heat, women and earnings", "frontiers", "extreme heat women income loss India"],
  ["extra costs of disability", "frontiers", "extra costs of disability low and middle income countries"],
  ["gender and cooling access", "frontiers", "gender energy poverty cooling South Asia"],
];
const log = { scan: "Heat economy, gender, disability and inclusion: targeted searches", searched: new Date().toISOString().slice(0, 10), coverage: "all publication years", stopping_rule: "first 20 PMC and 10 Frontiers records per search, by relevance", searches: [] };
const seen = new Map();
for (const [theme, plat, q] of Q) {
  const r = plat === "pmc" ? pmc(tiab(q), null, 20) : frontiers(q, null, 10);
  log.searches.push(Object.assign({ theme }, r));
  r.first.forEach(x => { const k = (x.doi || x.pmcid || "").toLowerCase(); if (k && !seen.has(k)) seen.set(k, Object.assign({ theme, platform: plat }, x)); });
  console.log(theme, plat, r.hits); cp.execSync("sleep 0.6");
}
log.unique_records = seen.size;
fs.writeFileSync(path.join(__dirname, "search-log.json"), JSON.stringify(log, null, 1) + "\n");
if (process.argv[2]) fs.writeFileSync(process.argv[2], JSON.stringify([...seen.values()], null, 1));
[...seen.values()].forEach((c, i) => console.log(i, c.theme, "|", c.year, "|", (c.journal || "").slice(0, 24), "|", (c.title || "").slice(0, 130)));
