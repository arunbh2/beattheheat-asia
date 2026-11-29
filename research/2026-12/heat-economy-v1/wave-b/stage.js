#!/usr/bin/env node
// Common Shade, heat economy Phase 2, wave B (household budgets, energy, water, the market for protection): stages the
// wave's sources for checking on GitHub. Writes data/inbox/2026-12-heat-economy-wave-b/sources.json: one record per source,
// with every term the flows in data/heat-economy/flows-wave-b.json rest on (their ref.terms are added automatically), so
// no flow reaches the site unless its source holds those words.
//   node research/2026-12/heat-economy-v1/wave-b/stage.js     then run .github/workflows/verify-sources.yml with 2026-12-heat-economy-wave-b
"use strict";
const fs = require("fs"), path = require("path");
const ROOT = path.join(__dirname, "..", "..", "..", ".."), B = "2026-12-heat-economy-wave-b";
const DIR = path.join(ROOT, "data", "inbox", B), OUT = path.join(DIR, "sources.json");
const EPMC = id => `https://www.ebi.ac.uk/europepmc/webservices/rest/${id}/fullTextXML`;
const S = [
  { id: "hx-b-ac-india", title: "Spatializing Air Conditioner and Evaporative Cooler Ownership, Use, and Inequality across 400+ Districts Pan-India", publisher: "Environmental Science & Technology", year: 2026, pmcid: "PMC13738697", kind: "study", where: "India" },
  { id: "hx-b-cooling-inequality", title: "Inequalities in global residential cooling energy use to 2050", publisher: "Nature Communications", year: 2024, pmcid: "PMC11405700", kind: "study", where: "Global" },
  { id: "hx-b-ac-warming", title: "Rising Air-Conditioning Use Intensifies Global Warming", publisher: "Nature Communications", year: 2026, pmcid: "PMC12936058", kind: "study", where: "Global" },
  { id: "hx-b-ahmedabad-cooling", title: "Climate change and 2030 cooling demand in Ahmedabad, India: opportunities for expansion of renewable energy and cool roofs", publisher: "Mitigation and Adaptation Strategies for Global Change", year: 2022, pmcid: "PMC9360156", kind: "study", where: "Ahmedabad, India" },
  { id: "hx-b-pk-water", title: "Heatwaves and water scarcity in Pakistan: a climate-health emergency demanding global attention", publisher: "BMJ Global Health", year: 2025, pmcid: "PMC12716552", kind: "commentary", where: "Pakistan" },
  { id: "hx-b-bd-sleep", title: "Losing Sleep, Gaining Weight? Young Bangladeshi Adults' Perceptions of Sleep, Eating and Body Weight: A Qualitative Study", publisher: "Health Expectations", year: 2026, pmcid: "PMC13674411", kind: "study", where: "Bangladesh" },
  { id: "hx-b-indoor-heat", title: "No escape: crisis of extreme heat indoors", publisher: "The Lancet Regional Health - Southeast Asia", year: 2026, pmcid: "PMC13282783", kind: "editorial", where: "South Asia" },
  { id: "hx-b-cool-roofs-review", title: "Assessing the Impact of Cool Roofs on Health and Wellbeing: A Scoping Review", publisher: "Current Environmental Health Reports", year: 2026, pmcid: "PMC13541873", kind: "review", where: "Global" },
  { id: "hx-b-climatization", title: "A global, proxy-based assessment of building climatization vulnerability", publisher: "Scientific Reports", year: 2026, pmcid: "PMC13416028", kind: "study", where: "Global" }
];
const F = JSON.parse(fs.readFileSync(path.join(ROOT, "data", "heat-economy", "flows-wave-b.json"), "utf8")).flows;
const by = Object.fromEntries(S.map(s => [s.id, { id: s.id, type: "source", title: s.title, publisher: s.publisher, year: s.year, url: EPMC(s.pmcid), pmcid: s.pmcid, kind: s.kind, where: s.where, expect: [], flows: [] }]));
const bad = [];
for (const f of F) { if (!f.ref.source) continue; const r = by[f.ref.source]; if (!r) { bad.push(`${f.id}: no source ${f.ref.source}`); continue; }
  f.ref.terms.forEach(t => { if (!r.expect.includes(t)) r.expect.push(t); }); if (!r.flows.includes(f.id)) r.flows.push(f.id); }
Object.values(by).forEach(r => { if (!r.expect.length) bad.push(`${r.id}: no flow rests on it`); });
if (bad.length) { console.error(bad.join("\n")); process.exit(1); }
const prev = fs.existsSync(OUT) ? Object.fromEntries(JSON.parse(fs.readFileSync(OUT, "utf8")).map(r => [r.url, r])) : {};
const list = Object.values(by).map(r => Object.assign(r, { archive: (prev[r.url] || {}).archive || undefined,
  note: "Staged from heat economy wave B to check the Europe PMC full text holds these terms before any flow rests on it. Not published from the inbox." }));
fs.mkdirSync(DIR, { recursive: true });
fs.writeFileSync(OUT, JSON.stringify(list, null, 1) + "\n");
fs.writeFileSync(path.join(DIR, "README.md"), `# Heat economy, wave B (household budgets, energy, water, the market for protection): sources to check

Staged by research/2026-12/heat-economy-v1/wave-b/stage.js from data/heat-economy/flows-wave-b.json. Run
.github/workflows/verify-sources.yml with \`${B}\`; it fills link-check.json and _excerpts.json. Nothing here is
published; a flow shows only when every term it rests on was found in its source.
`);
console.log(`staged ${list.length} sources, ${list.reduce((n, r) => n + r.expect.length, 0)} terms, in data/inbox/${B}/sources.json`);
