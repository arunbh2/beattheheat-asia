#!/usr/bin/env node
// Common Shade: stages heat economy wave C (health and care, food and farming) for checking on GitHub.
// Reads sources.js in this folder and writes data/inbox/2026-12-heat-economy-wave-c/sources.json: one record per source
// with every term the checker must find, plus each term a flow in data/heat-economy/flows-wave-c.json rests on, so a flow
// shows only when its source holds it. Keeps the checker's archived copies on a rerun.
//   node research/2026-12/heat-economy-v1/wave-c/stage.js   then run verify-sources.yml with 2026-12-heat-economy-wave-c
"use strict";
const fs = require("fs"), path = require("path");
const ROOT = path.join(__dirname, "..", "..", "..", ".."), BATCH = "2026-12-heat-economy-wave-c";
const DIR = path.join(ROOT, "data", "inbox", BATCH), OUT = path.join(DIR, "sources.json");
const S = require("./sources.js"), F = JSON.parse(fs.readFileSync(path.join(ROOT, "data", "heat-economy", "flows-wave-c.json"), "utf8")).flows;
const prev = fs.existsSync(OUT) ? Object.fromEntries(JSON.parse(fs.readFileSync(OUT, "utf8")).map(r => [r.url, r])) : {};
const bad = [], by = Object.fromEntries(S.map(s => [s.id, { id: s.id, type: "source", title: s.title, publisher: s.publisher, year: s.year, url: s.url, kind: s.kind, where: s.where, licence: s.licence, expect: [...s.expect], flows: [] }]));
for (const f of F) { if (!f.ref.source || !f.ref.source.startsWith("hx-c-")) continue; const r = by[f.ref.source]; if (!r) { bad.push(`${f.id}: no source ${f.ref.source} in sources.js`); continue; }
  f.ref.terms.forEach(t => { if (!r.expect.includes(t)) r.expect.push(t); }); if (!r.flows.includes(f.id)) r.flows.push(f.id); }
if (bad.length) { console.error(bad.join("\n")); process.exit(1); }
const list = Object.values(by).map(r => Object.assign(r, { archive: (prev[r.url] || {}).archive || undefined,
  note: "Staged from heat economy wave C to check the page holds these terms before any flow rests on it. Not published from the inbox." }));
fs.mkdirSync(DIR, { recursive: true });
fs.writeFileSync(OUT, JSON.stringify(list, null, 1) + "\n");
fs.writeFileSync(path.join(DIR, "README.md"), `# Heat economy wave C (health and care, food and farming), December 2026: sources to check

Staged by research/2026-12/heat-economy-v1/wave-c/stage.js from sources.js and data/heat-economy/flows-wave-c.json. Run
.github/workflows/verify-sources.yml with \`${BATCH}\`; it fills link-check.json and _excerpts.json. Nothing here is
published; a flow shows only when every term it rests on was found on its source.
`);
console.log(`staged ${list.length} sources in data/inbox/${BATCH}/sources.json`);
