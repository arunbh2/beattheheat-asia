#!/usr/bin/env node
// Stages batch 2026-12-heat-investment for .github/workflows/verify-sources.yml (month: 2026-12-heat-investment): the
// published guidance the heat investment assessment (/plan/investment/) cites for its method, and new passages of the
// three ADB documents read in 2026-12-institutional-heat. A document checked there keeps its address; it is staged again
// here under an hia- id only because the method rests on passages that batch did not look for.
// Terms marked probe are looked for so a run shows which wording a document uses; nothing rests on a probe unless found.
// Nothing here is published; a method note cites a source only once every term it rests on was found.
//   node research/2026-12/heat-investment/stage.js
"use strict";
const fs = require("fs"), path = require("path");
const ROOT = path.join(__dirname, "..", "..", ".."), BATCH = "2026-12-heat-investment", OUT = path.join(ROOT, "data", "inbox", BATCH);
const NOTE = "Staged for the heat investment assessment method (December 2026). Not published from the inbox.";
const ADB = "Asian Development Bank";
const S = [
  { id: "hia-ta", title: "Investing in Resilience to Extreme Heat: Sector and Gender-Responsive Adaptation Solutions (technical assistance report, 59391-001)", publisher: ADB, year: 2025,
    url: "https://www.adb.org/sites/default/files/project-documents/59391/59391-001-tar-en.pdf", kind: "Technical assistance report",
    expect: ["climate, sector, and gender assessments", "gendered vulnerabilities, needs, and capacities", "project-level climate, sector, and gender assessments",
      "monitoring tool to track progress, learning", "national consultations to discuss, validate", "categorized gender equality objective",
      "agriculture, urban, water, energy, transport, and health", "into the design of two sector investment projects"] },
  { id: "hia-wp", title: "Extreme Heat in Asia and the Pacific: The Emerging Science and Its Implications (ADB Sustainable Development Working Paper 114)", publisher: ADB, year: 2025,
    url: "https://www.adb.org/sites/default/files/publication/1103016/sdwp-114-extreme-heat-asia-pacific.pdf", kind: "Working paper",
    expect: ["Five Recommendations on Integrating Emerging Science", "Key Terms Used to Describe Extreme Heat Impacts on Sectors",
      "air temperature, humidity, radiative heat, and air movement", "impact-based forecasting", "compounding"] },
  { id: "hia-bh", title: "Beating the Heat: Investing in Pro-Poor Solutions for Urban Resilience", publisher: ADB, year: 2022,
    url: "https://www.adb.org/sites/default/files/publication/815696/beating-heat-pro-poor-solutions-urban-resilience.pdf", kind: "Report",
    expect: ["individual and household, neighborhood, and city", "Worker Productivity and Local Economy", "maladaptation"] },
  { id: "hia-gb-mcda", title: "Use of Multi-Criteria Decision Analysis in options appraisal of economic cases (Green Book supplementary guidance)", publisher: "HM Treasury", year: 2024,
    url: "https://www.gov.uk/government/publications/green-book-supplementary-guidance-multi-criteria-decision-analysis/use-of-multi-criteria-decision-analysis-in-options-appraisal-of-economic-cases", kind: "Official guidance",
    expect: ["Multi-Criteria Decision Analysis", "longlist", "sensitivity analysis", "weight"], probe: ["swing", "additive", "preference independence", "scoring"] },
  { id: "hia-undrr-ewea", title: "Inclusive early warning early action: checklist and implementation guide", publisher: "UNDRR", year: 2023,
    url: "https://www.undrr.org/publication/documents-and-publications/inclusive-early-warning-early-action-checklist-and-0", kind: "Guidance",
    expect: ["Inclusive early warning early action", "checklist"], probe: ["disability", "gender", "risk knowledge", "dissemination"] },
  { id: "hia-unfccc-mel", title: "Toolkit for Monitoring, Evaluation, and Learning for National Adaptation Plan Processes", publisher: "UNFCCC", year: 2024,
    url: "https://unfccc.int/topics/adaptation-and-resilience/resources/publications/toolkit-MEL-for-NAP-processes", kind: "Guidance",
    expect: ["Monitoring, Evaluation, and Learning", "National Adaptation Plan"] },
  { id: "hia-unfccc-mel-node", title: "Toolkit for Monitoring, Evaluation, and Learning for National Adaptation Plan Processes (UNFCCC publication page)", publisher: "UNFCCC", year: 2024,
    url: "https://unfccc.int/node/640222", kind: "Guidance", expect: ["Monitoring, Evaluation, and Learning", "National Adaptation Plan"] },
  { id: "hia-adb-gender", title: "Guidelines for Gender Mainstreaming Categories of ADB Projects", publisher: ADB, year: 2025,
    url: "https://www.adb.org/documents/guidelines-gender-mainstreaming-categories-adb-projects", kind: "Institutional guidelines",
    expect: ["Gender Mainstreaming Categories"], probe: ["gender equity theme", "effective gender mainstreaming", "some gender elements", "gender equality objective"] },
  { id: "hia-adb-gender-pdf", title: "Guidelines for Gender Mainstreaming Categories of ADB Projects (PDF)", publisher: ADB, year: 2025,
    url: "https://www.adb.org/sites/default/files/institutional-document/33623/guidelines-gender-mainstreaming-categories-adb-projects.pdf", kind: "Institutional guidelines",
    expect: ["Gender Mainstreaming Categories"], probe: ["effective gender mainstreaming", "some gender elements", "gender equality objective", "design and monitoring framework"] },
  { id: "hia-who-hhws", title: "Heatwaves and health: guidance on warning-system development", publisher: "World Meteorological Organization and World Health Organization", year: 2015,
    url: "https://www.who.int/publications/m/item/heatwaves-and-health--guidance-on-warning-system-development", kind: "Guidance",
    expect: ["Heatwaves and health", "warning-system development"], probe: ["not meant to be prescriptive", "risk communication"] },
  { id: "hia-pa-missing", title: "Missing voices: experiences of marginalized gender groups in disaster in Nepal and Peru", publisher: "Practical Action", year: 2019,
    url: "https://practicalaction.org/knowledge-centre/resources/missing-voices-experiences-of-marginalized-gender-groups-in-disaster-in-nepal-and-peru/", kind: "Research report",
    expect: ["Missing voices", "Nepal", "Peru"], probe: ["early warning", "flood", "intersectional"] },
  { id: "hia-pa-missing-pdf", title: "Missing voices: experiences of marginalized gender groups in disaster in Nepal and Peru (report copy hosted by UN Women)", publisher: "Practical Action", year: 2019,
    url: "https://wrd.unwomen.org/sites/default/files/2021-11/Missing%20Voices.pdf", kind: "Research report",
    expect: ["Missing", "Nepal", "Peru"], probe: ["early warning", "flood", "intersectional", "transgender"] }
];
const out = S.map(s => ({ type: "source", id: s.id, title: s.title, publisher: s.publisher, year: s.year, url: s.url, kind: s.kind,
  expect: s.expect.concat(s.probe || []), probe: s.probe || [], note: NOTE }));
const ids = new Set(); out.forEach(r => { if (ids.has(r.id)) throw new Error("duplicate " + r.id); ids.add(r.id); });
fs.mkdirSync(OUT, { recursive: true });
fs.writeFileSync(path.join(OUT, "sources.json"), JSON.stringify(out, null, 1) + "\n");
fs.writeFileSync(path.join(OUT, "README.md"), "# " + BATCH + "\n\nPublished guidance cited by the heat investment assessment's method (/plan/investment/method/) and new passages of three ADB documents, staged by `research/2026-12/heat-investment/stage.js` and checked by `verify-sources.yml` (`month: " + BATCH + "`). Not published from here; a method note cites a source only when every term it rests on was found. Terms listed under `probe` show which wording a document uses and support nothing until found.\n");
console.log(BATCH + ": " + out.length + " sources staged");
