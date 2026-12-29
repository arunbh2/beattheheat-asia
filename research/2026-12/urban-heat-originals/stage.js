#!/usr/bin/env node
// Stages the documents behind claims.js (original publications on urban heat) in
// data/inbox/2026-12-urban-heat-originals/, each with the exact terms its lines rest on; verify-sources.yml with
// month 2026-12-urban-heat-originals checks them. A source already checked in an earlier batch keeps its id and address, so
// the new terms add to that record (tools/source-gate.js).
//   node research/2026-12/urban-heat-originals/stage.js
"use strict";
const fs = require("fs"), path = require("path");
const ROOT = path.join(__dirname, "..", "..", "..");
const BATCH = "2026-12-urban-heat-originals", OUT = path.join(ROOT, "data", "inbox", BATCH);
const T = require("./claims.js");
const NOTE = "Staged to check that the document opens and holds these terms before the site uses it. Not published from the inbox.";
const need = T.termsBySource();
const missing = Object.keys(need).filter(id => !T.source(id));
if (missing.length) throw new Error("lines cite sources not listed in claims.js: " + missing.join(", "));
const unused = T.SOURCES.filter(s => !need[s.id]).map(s => s.id);
if (unused.length) throw new Error("staged sources no line rests on: " + unused.join(", "));
// `check`: the catalogue's own open record of the same document (CGSpace's public API), read where its page is built by scripts
const out = T.SOURCES.map(s => ({ type: "source", id: s.id, title: s.title, publisher: s.publisher, year: s.year, date: s.date, kind: s.kind, tier: s.tier, url: s.check || s.url, render: s.render, expect: need[s.id], note: NOTE }));
fs.mkdirSync(OUT, { recursive: true });
const prevF = path.join(OUT, "sources.json"), prev = fs.existsSync(prevF) ? JSON.parse(fs.readFileSync(prevF, "utf8")) : [];
const P = new Map(prev.map(s => [s.id, s]));
const merged = out.map(s => { const p = P.get(s.id); return p && p.url === s.url ? Object.assign({}, s, { resolved: p.resolved, archive: p.archive }) : s; })
  .map(s => Object.fromEntries(Object.entries(s).filter(([, v]) => v !== undefined)));
fs.writeFileSync(prevF, JSON.stringify(merged, null, 1) + "\n");
fs.writeFileSync(path.join(OUT, "README.md"), `# ${BATCH}\n\nOriginal publications on urban heat from Oxfam, the World Bank, the American Planning Association, CDRI, FAO and others, staged by \`research/2026-12/urban-heat-originals/stage.js\` and checked by \`verify-sources.yml\` (\`month: ${BATCH}\`). Not published from here; a line reaches a page only when every term it rests on was found.\n`);
console.log(`staged ${merged.length} sources in data/inbox/${BATCH}/ (${Object.values(need).flat().length} terms)`);
