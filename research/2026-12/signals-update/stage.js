#!/usr/bin/env node
// Stages the sources of the Signals update of 11 December 2026 (records.js) in data/inbox/2026-12-signals-update/.
// verify-sources.yml with month 2026-12-signals-update checks that each opens and holds its terms; apply.js writes a
// record or a step only when every term it names was found.
//   node research/2026-12/signals-update/stage.js
"use strict";
const fs = require("fs"), path = require("path");
const ROOT = path.join(__dirname, "..", "..", "..");
const R = require("./records.js"), OUT = path.join(ROOT, "data", "inbox", R.BATCH);
const NOTE = "Staged to check that the document opens and holds these terms before Signals uses it. Not published from the inbox.";
const out = R.SOURCES.map(s => ({ type: "source", id: s.id, title: s.title, publisher: s.publisher, year: s.year, date: s.date, kind: s.kind, tier: s.tier, url: s.url, read: s.read, expect: s.terms, note: NOTE }));
fs.mkdirSync(OUT, { recursive: true });
const prevF = path.join(OUT, "sources.json"), prev = fs.existsSync(prevF) ? JSON.parse(fs.readFileSync(prevF, "utf8")) : [];
const P = new Map(prev.map(s => [s.id, s]));
const merged = out.map(s => { const p = P.get(s.id); return p ? Object.assign({}, s, { resolved: p.resolved, archive: p.archive }) : s; })
  .map(s => Object.fromEntries(Object.entries(s).filter(([, v]) => v !== undefined)));
fs.writeFileSync(prevF, JSON.stringify(merged, null, 1) + "\n");
fs.writeFileSync(path.join(OUT, "README.md"), `# ${R.BATCH}\n\nSources for the Signals update of 11 December 2026, staged by \`research/2026-12/signals-update/stage.js\` and checked by \`verify-sources.yml\` (\`month: ${R.BATCH}\`). Not published from here; a Signals step is written only when every term it rests on was found.\n`);
console.log(`staged ${merged.length} sources in data/inbox/${R.BATCH}/ (${merged.reduce((n, s) => n + s.expect.length, 0)} terms)`);
