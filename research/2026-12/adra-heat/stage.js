#!/usr/bin/env node
// Common Shade: stages the GIZ India and ADRA India landscape assessment (2026) for the source check on GitHub.
// Writes data/inbox/2026-12-adra-heat/sources.json: the report with every term a line in claims.js rests on, and the NDMA
// advisory it describes as a lead (its probes show which wording the advisory itself uses; nothing rests on it yet).
//   node research/2026-12/adra-heat/stage.js     then run .github/workflows/verify-sources.yml with month 2026-12-adra-heat
"use strict";
const fs = require("fs"), path = require("path");
const { SOURCE, ABOUT, LINES, EVIDENCE, LEADS } = require("./claims.js");
const DIR = path.join(__dirname, "..", "..", "..", "data", "inbox", "2026-12-adra-heat");
const uniq = a => [...new Set(a)];
const note = "Staged to check the page opens and holds these terms before any page change rests on it. Not published from the inbox.";
const list = [Object.assign({}, SOURCE, { expect: uniq([...ABOUT, ...EVIDENCE.terms, ...LINES.flatMap(l => l.terms)]), note }),
  ...LEADS.map(l => { const r = Object.assign({}, l, { expect: uniq([...l.expect, ...l.probe]), note: "A lead: the advisory the report describes. " + note }); delete r.probe; return r; })];
fs.mkdirSync(DIR, { recursive: true });
fs.writeFileSync(path.join(DIR, "sources.json"), JSON.stringify(list, null, 1) + "\n");
fs.writeFileSync(path.join(DIR, "README.md"), `# GIZ India and ADRA India landscape assessment on heatwave management (2026): sources to check

Staged by research/2026-12/adra-heat/stage.js from claims.js. Run .github/workflows/verify-sources.yml with
\`2026-12-adra-heat\`; it fills link-check.json and _excerpts.json. Nothing here is published; a page line shows only when
every term it rests on was found in the report.
`);
console.log(`staged ${list.length} sources (${list[0].expect.length} terms on the report) in data/inbox/2026-12-adra-heat/sources.json`);
