#!/usr/bin/env node
// Stages the national workbook's primary documents (sources.js) and the three open contracting registry pages whose
// licences the unit-cost library relies on, in data/inbox/2026-12-national-100x/. verify-sources.yml with
// month 2026-12-national-100x checks them; a line shows only when every term it rests on was found.
//   node research/2026-12/national-100x/stage.js
"use strict";
const fs = require("fs"), path = require("path");
const ROOT = path.join(__dirname, "..", "..", "..");
const BATCH = "2026-12-national-100x", OUT = path.join(ROOT, "data", "inbox", BATCH);
const NOTE = "Staged to check that the document opens and holds these terms before the site uses it. Not published from the inbox.";
const REG = require("./ocds-registry.json");
const reg = REG.publications.filter(p => p.used).map(p => ({ id: p.source, cc: p.country, kind: "Open contracting data registry entry",
  title: `OCP Data Registry: ${p.publisher}`, publisher: "Open Contracting Partnership (OCP Data Registry)", year: 2026,
  url: `https://data.open-contracting.org/en/publication/${p.pub}`, terms: [`Publisher's license: ${p.licence}`] }));
const all = [...require("./sources.js"), ...reg];
const ids = new Set(); for (const s of all) { if (ids.has(s.id)) throw new Error(`duplicate ${s.id}`); ids.add(s.id); if (!s.url || !s.terms.length) throw new Error(`${s.id}: url and terms needed`); }
fs.mkdirSync(OUT, { recursive: true });
const out = all.map(s => ({ type: "source", id: s.id, title: s.title, publisher: s.publisher, year: s.year, kind: s.kind, url: s.url, expect: s.terms, note: NOTE }));
fs.writeFileSync(path.join(OUT, "sources.json"), JSON.stringify(out, null, 1) + "\n");
fs.writeFileSync(path.join(OUT, "README.md"), `# ${BATCH}\n\nThe laws, finance commission reports, charts of accounts, budget calendars and open contracting registry entries the national heat plan workbook rests on, staged by \`research/2026-12/national-100x/stage.js\` and checked by \`verify-sources.yml\` (\`month: ${BATCH}\`). Not published from here; a line reaches a page only when every term it rests on was found.\n`);
console.log(`staged ${out.length} sources in data/inbox/${BATCH}/ (${out.reduce((n, s) => n + s.expect.length, 0)} terms)`);
