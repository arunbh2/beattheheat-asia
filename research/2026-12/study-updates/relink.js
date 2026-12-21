#!/usr/bin/env node
// Gives the 2021 Lancet review's unconfirmed references a better address or title term, found by /ingest-study's lookup
// (Europe PMC and OpenAlex, one matching title and year; read by hand on 21 December 2026). It edits the references'
// own staged records (data/inbox/2026-12-heat-reports/) and refs-lancet.json; nothing counts as checked until
// verify-sources.yml (month 2026-12-heat-reports, recheck as printed below) finds the title at the new address.
// References 42 and 61 print the same work (Heat stroke, Comprehensive Physiology 2015); the address stored for each
// had matched another work with the same two-word title. Reference 4 has a published erratum (2016; 95(42): e072e).
//   node research/2026-12/study-updates/relink.js
"use strict";
const fs = require("fs"), path = require("path"), ROOT = path.join(__dirname, "..", "..", "..");
const R = {
  4: ["10.1097/md.0000000000002259", "Risk of Emergency Transport Attributable to"], 22: ["10.1088/1748-9326/aac4bd", "Health risks of warming of 1.5"],
  23: ["10.1289/ehp634", "A Comparative Analysis of Modeling Methods"], 36: ["10.1016/j.jacc.2017.04.052", "National Burden of Cardiovascular Diseases"],
  37: ["10.1152/jappl.1997.82.4.1229", "Dehydration markedly impairs cardiovascular function in"], 42: ["10.1002/cphy.c140017", "Heat stroke", 2015], 45: ["10.1093/milmed/99.5.397", "pathologic study of 125 fatal"],
  46: ["10.7326/0003-4819-129-3-199808010-00001", "Near-fatal heat stroke during the 1995"], 61: ["10.1002/cphy.c140017", "Heat stroke", 2015],
  68: ["10.7326/0003-4819-136-11-200206040-00006", "induced hyperthermia in humans"], 73: ["10.7326/0003-4819-132-11-200006060-00008", "The alcohol hangover"],
  82: ["10.1007/s12024-010-9149-x", "an analysis of 231 fatalities in"], 84: ["10.1016/j.jacc.2014.05.025", "is heat stroke more prevalent than"],
  87: ["10.1123/jsr.2018-0364", "Epidemiology and Management of Exertional"], 92: ["10.1152/japplphysiol.00460.2010", "Thermoregulation in multiple sclerosis"],
  107: ["10.1007/s00420-018-1376-6", "related injuries and illnesses in Adelaide"], 110: ["10.1002/cphy.c130012", "factors of importance for hyperthermia"],
  117: ["10.1016/j.uclim.2019.100541", "Is the Urban Heat Island intensity"], 124: ["10.1097/ede.0000000000000090", "Mortality related to air pollution with"],
  129: ["10.1017/cbo9781139177245.006", "Changes in Climate Extremes and their"],
};
const sf = path.join(ROOT, "data", "inbox", "2026-12-heat-reports", "sources.json"), rf = path.join(ROOT, "research", "2026-12", "heat-reports", "refs-lancet.json");
const Sx = JSON.parse(fs.readFileSync(sf, "utf8")), refs = JSON.parse(fs.readFileSync(rf, "utf8")); let n = 0;
for (const [k, [doi, term, year]] of Object.entries(R)) {
  const s = Sx.find(x => x.id === `hr-lan-${k}`), r = refs.find(x => x.n === Number(k)), url = `https://doi.org/${doi}`;
  if (!s) { console.log(`hr-lan-${k}: not in this batch, left as it is`); continue; }
  if (s.url === url && s.expect[0] === term) continue;
  if (s.url !== url) { delete s.archive; s.url = url; r.url = url; s.resolved = { via: "Europe PMC and OpenAlex, read by hand", matched: r.title, on: "2026-12-21" }; }
  s.expect = [term]; r.term = term; if (year) { s.year = r.year = year; } n++;
}
fs.writeFileSync(sf, JSON.stringify(Sx, null, 1) + "\n"); fs.writeFileSync(rf, JSON.stringify(refs, null, 1) + "\n");
console.log(`${n} references relinked. recheck: ^hr-lan-(${Object.keys(R).join("|")})$`);
