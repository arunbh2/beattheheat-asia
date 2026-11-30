#!/usr/bin/env node
// Writes data/inbox/2026-12-pmc-frontiers/sources.json from studies.js: one staged source per new study, read through
// Europe PMC fullTextXML (the route PMC itself recommends for automated reading). Studies staged by earlier batches are
// not staged again. Then run verify-sources.yml with month: 2026-12-pmc-frontiers.
"use strict";
const fs = require("fs"), path = require("path");
const { S } = require("./studies.js");
const G = require("../../../tools/source-gate.js");
const out = [];
for (const s of S) {
  if (G.get(s.source) && G.get(s.source).batch !== "2026-12-pmc-frontiers") throw new Error(`${s.source} is already staged in ${G.get(s.source).batch}; cite it, do not restage`);
  out.push({ id: s.source, type: "source", title: s.title, publisher: s.journal, year: s.year, url: s.url, doi: s.doi, kind: "study", where: "PMC and Frontiers evidence scan", expect: s.expect });
}
const dir = path.join(__dirname, "..", "..", "..", "data", "inbox", "2026-12-pmc-frontiers");
fs.mkdirSync(dir, { recursive: true });
fs.writeFileSync(path.join(dir, "sources.json"), JSON.stringify(out, null, 1) + "\n");
console.log(`staged ${out.length} sources in data/inbox/2026-12-pmc-frontiers/sources.json`);
