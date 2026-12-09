#!/usr/bin/env node
// Country-average climate projections for the national scaffold ("Know"), read from the World Bank Climate Change
// Knowledge Portal API (keyless): the same CMIP6 0.25-degree collection and indices /heat-futures/ reads for cities
// (hd35 hot days, tr26 hot nights, txx hottest day), here averaged by CCKP over each country's area. One request per
// indicator, period, scenario and percentile covers every country. Writes data/site/national-futures.json (never edit by hand).
//   node research/2026-12/national-scaffold/futures.js            fetch and write
//   node research/2026-12/national-scaffold/futures.js --check    refetch a sample of values and compare with the file
"use strict";
const fs = require("fs"), path = require("path");
const ROOT = path.join(__dirname, "..", "..", "..");
const OUT = path.join(ROOT, "data", "site", "national-futures.json");
const UA = "CommonShade-research/1.0 (non-commercial heat evidence site)";
const API = "https://cckpapi.worldbank.org/cckp/v1/";
const REGIONS = require(path.join(ROOT, "tools", "open-data", "regions.json"));
const C = (REGIONS.countries || REGIONS).map(c => c.iso3);
const INDS = ["hd35", "tr26", "txx"], PCT = ["p10", "median", "p90"], SCEN = ["ssp126", "ssp245", "ssp370"], FUT = ["2020-2039", "2040-2059"];
const RUNS = [["historical", "1995-2014"]].concat(SCEN.flatMap(s => FUT.map(p => [s, p])));
const code = (ind, pct, scen, period) => `cmip6-x0.25_climatology_${ind}_climatology_annual_${period}_${pct}_${scen}_ensemble_all_mean`;
async function get(ind, pct, scen, period) {
  const u = `${API}${code(ind, pct, scen, period)}/${C.join(",")}?_format=json`;
  for (let i = 0; i < 4; i++) {
    try {
      const r = await fetch(u, { headers: { "User-Agent": UA }, signal: AbortSignal.timeout(60000) });
      if (r.ok) { const j = await r.json(); if (j.data) return j.data; }
    } catch (e) { /* retry */ }
    await new Promise(res => setTimeout(res, 2000 * (i + 1)));
  }
  throw new Error("no answer for " + u);
}
const one = d => { const v = Object.values(d || {})[0]; return typeof v === "number" ? Math.round(v * 100) / 100 : null; };
(async () => {
  if (process.argv.includes("--check")) {
    const F = JSON.parse(fs.readFileSync(OUT, "utf8")); let bad = 0, n = 0;
    for (const [ind, pct, [scen, period]] of [["hd35", "median", RUNS[0]], ["tr26", "p90", RUNS[4]], ["txx", "p10", RUNS[6]]]) {
      const d = await get(ind, pct, scen, period);
      for (const c of C) { n++; const k = `${scen}|${period}|${pct}`; const a = F.countries[c].values[ind][k], b = one(d[c]); if (a !== b) { bad++; console.log("differs", c, ind, k, a, b); } }
    }
    console.log(`${n - bad} of ${n} sampled values match`); process.exit(bad ? 1 : 0);
  }
  const out = {
    about: "Country-average climate projections for the national scaffold, read by research/2026-12/national-scaffold/futures.js from the World Bank CCKP API. Do not edit by hand.",
    source: { name: "World Bank Climate Change Knowledge Portal, CMIP6 0.25-degree collection (cmip6-x0.25), country aggregates", api: API, docs: "https://github.com/worldbank/climateknowledgeportal/blob/main/docs/collections/cmip6-x0.25.md", licence: "CC BY 4.0", retrieved: new Date().toISOString().slice(0, 10) },
    what: "Each value is CCKP's average of the 0.25-degree grid cells over the whole country, land and season averaged together: a national picture, not the figure for any city or district.",
    reference: "1995-2014", periods: FUT, scenarios: SCEN, percentiles: PCT, indicators: INDS, countries: {}
  };
  for (const c of C) out.countries[c] = { values: { hd35: {}, tr26: {}, txx: {} } };
  for (const ind of INDS) for (const pct of PCT) for (const [scen, period] of RUNS) {
    const d = await get(ind, pct, scen, period);
    for (const c of C) out.countries[c].values[ind][`${scen}|${period}|${pct}`] = one(d[c]);
    process.stdout.write(".");
  }
  fs.writeFileSync(OUT, JSON.stringify(out, null, 1) + "\n");
  console.log(`\nwrote ${path.relative(ROOT, OUT)} (${fs.statSync(OUT).size} bytes)`);
})();
