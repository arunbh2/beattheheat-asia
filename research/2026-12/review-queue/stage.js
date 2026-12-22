#!/usr/bin/env node
// Stages the sources of claims.js in data/inbox/2026-12-review-queue/, and adds the Nepal terms to the report already
// checked in 2026-12-heat-orgs-3a; verify-sources.yml (month: 2026-12-review-queue) then checks them.
//   node research/2026-12/review-queue/stage.js
"use strict";
const fs = require("fs"), path = require("path"), ROOT = path.join(__dirname, "..", "..", "..");
const BATCH = "2026-12-review-queue", OUT = path.join(ROOT, "data", "inbox", BATCH), { SOURCES } = require("./claims.js");
const NOTE = "Staged to check that the document opens and holds these terms before the site uses it. Not published from the inbox.";
fs.mkdirSync(OUT, { recursive: true });
const F = path.join(OUT, "sources.json"), prev = new Map((fs.existsSync(F) ? JSON.parse(fs.readFileSync(F, "utf8")) : []).map(s => [s.id, s]));
const out = SOURCES.filter(s => !s.known).map(s => { const p = prev.get(s.id) || {}; return Object.fromEntries(Object.entries({ type: "source", id: s.id, title: s.title, publisher: s.publisher, year: s.year, date: s.date, kind: s.kind, tier: s.tier, url: s.check || s.url, render: s.render, expect: s.terms, note: NOTE, resolved: p.resolved, archive: p.archive }).filter(([, v]) => v !== undefined)); });
fs.writeFileSync(F, JSON.stringify(out, null, 1) + "\n");
fs.writeFileSync(path.join(OUT, "README.md"), `# ${BATCH}\n\nStudies and one plan taken from the review queues open on 22 December 2026, staged by \`research/2026-12/review-queue/stage.js\` and checked by \`verify-sources.yml\` (\`month: ${BATCH}\`). Not published from here.\n`);
const KF = path.join(ROOT, "data", "inbox", "2026-12-heat-orgs-3a", "sources.json"), K = JSON.parse(fs.readFileSync(KF, "utf8"));
for (const s of SOURCES.filter(x => x.known)) { const k = K.find(x => x.id === s.id); k.expect = [...new Set([...k.expect, ...s.terms])]; }
fs.writeFileSync(KF, JSON.stringify(K, null, 1) + "\n");
console.log(`staged ${out.length} sources`);
