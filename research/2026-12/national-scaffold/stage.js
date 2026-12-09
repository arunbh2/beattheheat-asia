#!/usr/bin/env node
// Stages the documents the national scaffold's pilot records (data/national/india.json, bangladesh.json) and the
// national workbook rest on that no earlier batch had checked with these words: two national cooling plans, a building
// code chapter, a warnings page, NDMA's heat wave guidelines and SEforALL's investment prospectus guide (staged again
// at the same address with the workbook's terms). The terms come from tools/national-model.js termsBySource(), the
// exact words each entry rests on. verify-sources.yml with month 2026-12-national-scaffold checks them; an entry shows
// only when every term it rests on was found.
//   node research/2026-12/national-scaffold/stage.js
"use strict";
const fs = require("fs"), path = require("path");
const ROOT = path.join(__dirname, "..", "..", "..");
const BATCH = "2026-12-national-scaffold", OUT = path.join(ROOT, "data", "inbox", BATCH);
const M = require(path.join(ROOT, "tools", "national-model.js"));
const NOTE = "Staged to check that the document opens and holds these terms before the site uses it. Not published from the inbox.";
const SOURCES = [
  { id: "nhs-in-icap", title: "India Cooling Action Plan", publisher: "Ministry of Environment, Forest and Climate Change, Government of India", year: 2019, kind: "Official plan", url: "https://ozonecell.nic.in/wp-content/uploads/2019/03/INDIA-COOLING-ACTION-PLAN-e-circulation-version080319.pdf" },
  { id: "nhs-in-ndma", title: "Guidelines for Preparation of Action Plan: Prevention and Management of Heat Wave", publisher: "National Disaster Management Authority, Government of India", year: 2019, kind: "Official guideline", url: "https://ndma.gov.in/sites/default/files/PDF/Guidelines/heatwaveguidelines.pdf" },
  { id: "nhs-bd-bmd", title: "Heat Wave Warnings", publisher: "Bangladesh Meteorological Department", year: 2026, kind: "Official warnings page", url: "https://server6.bmd.gov.bd/p/Heat-Wave-Warning/" },
  { id: "nhs-bd-ncp", title: "Bangladesh National Cooling Plan for the Implementation of the Montreal Protocol", publisher: "Department of Environment (Ozone Cell), Government of Bangladesh", year: 2021, kind: "Official plan", url: "https://ozonecellbd.org/uploads/publications/b1232-national-cooling-plan_final.pdf" },
  { id: "nhs-bd-bnbc", title: "Bangladesh National Building Code 2020, Part 3, Chapter 4: Energy Efficiency and Sustainability", publisher: "Government of Bangladesh (copy published by RMG Sustainability Council)", year: 2020, kind: "Building code", url: "https://rmgcode.com/files/safety/bnbc2020/part-3-chapter-4.pdf" },
  { id: "nhs-se-prospectus", title: "Investment Prospectus Guide for Heat and Cooling Action Plans", publisher: "Sustainable Energy for All (SEforALL)", year: 2026, kind: "Guide", url: null }
];
const se = require(path.join(ROOT, "tools", "source-gate.js")).get("se-prospectus");
SOURCES.find(s => s.id === "nhs-se-prospectus").url = se.url;
const need = M.termsBySource();
const unused = SOURCES.filter(s => !need[s.id]).map(s => s.id), missing = Object.keys(need).filter(id => !SOURCES.find(s => s.id === id));
if (unused.length || missing.length) throw new Error(`staged but unused: ${unused.join(", ")}; cited but not staged: ${missing.join(", ")}`);
fs.mkdirSync(OUT, { recursive: true });
const out = SOURCES.map(s => ({ type: "source", ...s, expect: need[s.id], note: NOTE }));
fs.writeFileSync(path.join(OUT, "sources.json"), JSON.stringify(out, null, 1) + "\n");
fs.writeFileSync(path.join(OUT, "README.md"), `# ${BATCH}\n\nDocuments the national heat resilience scaffold's pilot records (India and Bangladesh) and the national workbook rest on, staged by \`research/2026-12/national-scaffold/stage.js\` and checked by \`verify-sources.yml\` (\`month: ${BATCH}\`). Not published from here; an entry reaches a page only when every term it rests on was found.\n`);
console.log(`staged ${out.length} sources in data/inbox/${BATCH}/ (${Object.values(need).flat().length} terms)`);
