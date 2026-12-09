#!/usr/bin/env node
// Stages the documents behind /community-cooling-spaces/ ("Community cooling spaces: a masterclass in cool hours"), the
// Act guide built from the owner's ideation on community cooling spaces (December 2026) and a targeted reading of the
// evidence on night-time heat and daytime livelihoods. Each record's expected terms are the runs of words the lines in
// tools/cooling-spaces-text.js rest on, copied from the document's own text; verify-sources.yml with month
// 2026-12-cooling-spaces checks them, and a line shows only when every term it rests on was found.
// A document checked in an earlier batch keeps its id (EARLIER in the text module) and is not staged again. Some
// documents were staged before under other ids with other terms (csd9-sewa-ilo, src-ce-de-leaf, src-enc-nrdc-jod,
// src-blr-cm-kits, src-ce-del-nl, ch-m-amd-roofs); they are staged here under ccs- ids because these lines need
// different words from them.
//   node research/2026-12/cooling-spaces/stage.js
"use strict";
const fs = require("fs"), path = require("path");
const ROOT = path.join(__dirname, "..", "..", "..");
const BATCH = "2026-12-cooling-spaces", OUT = path.join(ROOT, "data", "inbox", BATCH);
const T = require("../../../tools/cooling-spaces-text.js");
const NOTE = "Staged for the community cooling spaces guide, to check the document opens and holds these terms before the site uses it. Not published from the inbox.";
const need = T.termsBySource();
const missing = Object.keys(need).filter(id => !T.EARLIER.includes(id) && !T.SOURCES.some(s => s.id === id));
if (missing.length) throw new Error("lines cite sources that are neither staged here nor checked earlier: " + missing.join(", "));
const unused = T.SOURCES.filter(s => !need[s.id]).map(s => s.id);
if (unused.length) throw new Error("staged sources no line rests on: " + unused.join(", "));
const out = T.SOURCES.map(s => ({ type: "source", id: s.id, title: s.title, publisher: s.publisher, year: s.year, kind: s.kind, url: s.url, expect: [...new Set(need[s.id])], note: NOTE }));
fs.mkdirSync(OUT, { recursive: true });
const prevF = path.join(OUT, "sources.json"), prev = fs.existsSync(prevF) ? JSON.parse(fs.readFileSync(prevF, "utf8")) : [];
const P = new Map(prev.map(s => [s.id, s]));
const merged = out.map(s => { const p = P.get(s.id); return p ? Object.assign({}, s, { resolved: p.resolved, archive: p.archive }) : s; })
  .map(s => Object.fromEntries(Object.entries(s).filter(([, v]) => v !== undefined)));
fs.writeFileSync(prevF, JSON.stringify(merged, null, 1) + "\n");
fs.writeFileSync(path.join(OUT, "README.md"), `# ${BATCH}\n\nDocuments behind the community cooling spaces guide (night-time heat, cooling-centre hours and use, daytime livelihoods, public space), staged by \`research/2026-12/cooling-spaces/stage.js\` and checked by \`verify-sources.yml\` (\`month: ${BATCH}\`). Not published from here; a line on /community-cooling-spaces/ reaches the site only when every term it rests on was found.\n`);
console.log(`staged ${merged.length} sources in data/inbox/${BATCH}/ (${Object.values(need).flat().length} terms that lines rest on)`);
