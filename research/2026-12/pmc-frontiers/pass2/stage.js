#!/usr/bin/env node
// Writes data/inbox/2026-12-pmc-frontiers-2/sources.json from studies.js (second pass). A study already staged in any
// batch (same PMCID or DOI) is refused here: cite its existing id instead. Then run verify-sources.yml with
// month: 2026-12-pmc-frontiers-2.
"use strict";
const fs = require("fs"), path = require("path");
const { S } = require("./studies.js");
const ROOT = path.join(__dirname, "..", "..", "..", ".."), IN = path.join(ROOT, "data", "inbox"), BATCH = "2026-12-pmc-frontiers-2";
const staged = [];
for (const b of fs.readdirSync(IN)) { if (b === BATCH) continue; const f = path.join(IN, b, "sources.json"); if (!fs.existsSync(f)) continue;
  try { for (const x of JSON.parse(fs.readFileSync(f, "utf8"))) staged.push(Object.assign({ batch: b }, x)); } catch (e) {} }
const out = [];
for (const s of S) {
  const dup = staged.find(x => (x.doi && x.doi.toLowerCase() === s.doi.toLowerCase()) || String(x.url || "").includes(s.pmcid + "/") || String(x.url || "").includes(s.pmcid + "&"));
  if (dup && dup.id === s.source) continue; // reused by id, never staged twice
  if (dup) throw new Error(`${s.id} is already staged as ${dup.id} in ${dup.batch}; cite it, do not restage`);
  out.push({ id: s.source, type: "source", title: s.title, publisher: s.journal, year: s.year, url: s.url, doi: s.doi, kind: "study", where: "PMC and Frontiers evidence scan, second pass", expect: s.expect });
}
fs.mkdirSync(path.join(IN, BATCH), { recursive: true });
fs.writeFileSync(path.join(IN, BATCH, "sources.json"), JSON.stringify(out, null, 1) + "\n");
console.log(`staged ${out.length} sources in data/inbox/${BATCH}/sources.json`);
