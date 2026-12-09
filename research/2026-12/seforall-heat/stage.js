#!/usr/bin/env node
// Stages Sustainable Energy for All's (SEforALL) documents on extreme heat, read in December 2026 to strengthen existing
// pages (no page of their own, the owner's request, 9 December 2026). Each record's expected terms are the runs of words
// the lines in claims.js rest on, plus a few that say what the document is (ABOUT), copied from its own text;
// verify-sources.yml with month 2026-12-seforall-heat checks them, and a line shows only when every term it rests on
// was found. Two PDFs keep their publication pages as `read`, the address readers are given.
//   node research/2026-12/seforall-heat/stage.js
"use strict";
const fs = require("fs"), path = require("path");
const ROOT = path.join(__dirname, "..", "..", "..");
const BATCH = "2026-12-seforall-heat", OUT = path.join(ROOT, "data", "inbox", BATCH);
const T = require("./claims.js");
const NOTE = "Staged to check that the document opens and holds these terms before the site uses it. Not published from the inbox.";
const need = T.termsBySource();
const missing = Object.keys(need).filter(id => !T.source(id));
if (missing.length) throw new Error("lines cite sources not listed in claims.js: " + missing.join(", "));
const unused = T.SOURCES.filter(s => !need[s.id]).map(s => s.id);
if (unused.length) throw new Error("staged sources no line rests on: " + unused.join(", "));
const out = T.SOURCES.map(s => ({ type: "source", id: s.id, title: s.title, publisher: s.publisher, year: s.year, date: s.date, kind: s.kind, tier: s.tier, url: s.url, read: s.read, expect: need[s.id], note: NOTE }));
fs.mkdirSync(OUT, { recursive: true });
const prevF = path.join(OUT, "sources.json"), prev = fs.existsSync(prevF) ? JSON.parse(fs.readFileSync(prevF, "utf8")) : [];
const P = new Map(prev.map(s => [s.id, s]));
const merged = out.map(s => { const p = P.get(s.id); return p ? Object.assign({}, s, { resolved: p.resolved, archive: p.archive }) : s; })
  .map(s => Object.fromEntries(Object.entries(s).filter(([, v]) => v !== undefined)));
fs.writeFileSync(prevF, JSON.stringify(merged, null, 1) + "\n");
fs.writeFileSync(path.join(OUT, "README.md"), `# ${BATCH}\n\nSustainable Energy for All's documents on extreme heat (Chilling Prospects data stories and special edition, the Global Cooling Access Dashboard, the investment prospectus guide for heat and cooling action plans, and Threads of Transformation), staged by \`research/2026-12/seforall-heat/stage.js\` and checked by \`verify-sources.yml\` (\`month: ${BATCH}\`). Not published from here; a line reaches a page only when every term it rests on was found.\n`);
console.log(`staged ${merged.length} sources in data/inbox/${BATCH}/ (${Object.values(need).flat().length} terms)`);
