#!/usr/bin/env node
// Phase 0 source check for the national scaffold: is each keyless source reachable, and what do its terms say?
// Writes source-check.json beside it. Run: node research/2026-12/national-scaffold/probe.js
"use strict";
const fs = require("fs"), path = require("path");
const UA = "CommonShade-research/1.0 (non-commercial heat evidence site)";
const SOURCES = [
  { id: "cckp-api", use: "Know: country projections (CMIP6, 0.25 degree, country aggregates)", url: "https://cckpapi.worldbank.org/cckp/v1/cmip6-x0.25_climatology_hd35_climatology_annual_2020-2039_median_ssp245_ensemble_all_mean/BGD?_format=json", expect: "BGD", licence: "CC BY 4.0 (World Bank Climate Change Knowledge Portal, as for data/site/heat-futures.json)", keyless: true },
  { id: "open-meteo-archive", use: "See: hourly weather for WBGT and UTCI estimates", url: "https://archive-api.open-meteo.com/v1/archive?latitude=23.81&longitude=90.41&start_date=2025-04-01&end_date=2025-04-01&hourly=temperature_2m", expect: "temperature_2m", licence: "CC BY 4.0, non-commercial use free without a key", keyless: true },
  { id: "open-meteo-terms", use: "Terms for the above", url: "https://open-meteo.com/en/licence", expect: "CC BY 4.0", keyless: true },
  { id: "ghsl-ucdb", use: "See: urban centre attributes (considered; not needed for the first release)", url: "https://jeodpp.jrc.ec.europa.eu/ftp/jrc-opendata/GHSL/GHS_UCDB_GLOBE_R2024A/GHS_UCDB_GLOBE_R2024A/copyright.txt", expect: "CC BY 4.0", licence: "CC BY 4.0 (European Union)", keyless: true },
  { id: "wb-projects", use: "Fund: World Bank projects by country (considered)", url: "https://search.worldbank.org/api/v2/projects?format=json&countrycode_exact=BD&rows=1", expect: "projects", licence: "World Bank terms of use for datasets (CC BY 4.0)", keyless: true },
  { id: "dhs-api", use: "Protect: household indicators (considered)", url: "https://api.dhsprogram.com/rest/dhs/countries?f=json", expect: "Data", licence: "Free registration needed for microdata; the API's published indicators are open", keyless: true }
];
(async () => {
  const out = [];
  for (const s of SOURCES) {
    const r = { ...s, checked: new Date().toISOString().slice(0, 10) };
    try {
      const res = await fetch(s.url, { headers: { "User-Agent": UA }, signal: AbortSignal.timeout(30000) });
      const t = await res.text();
      r.status = res.status; r.found = s.expect ? t.includes(s.expect) : null;
    } catch (e) { r.status = "error"; r.error = String(e.message || e).slice(0, 120); }
    out.push(r); console.log(r.id, r.status, r.found);
  }
  fs.writeFileSync(path.join(__dirname, "source-check.json"), JSON.stringify({ note: "Reachability and terms, checked from the session. Licence wording is taken from each provider's terms page.", sources: out }, null, 2) + "\n");
})();
