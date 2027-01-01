#!/usr/bin/env node
// Common Shade: stages the India 2026 and El Niño batch (1 January 2027) for checking on GitHub.
// Reads claims.json in this folder (each claim tied to the exact words of its source) and writes
// data/inbox/2027-01-india-2026-enso/sources.json: one record per source, with every term the checker must find on
// its page (the source's own terms plus each term a claim rests on), so nothing reaches the site unless its source holds it.
//   node research/2027-01/india-2026-enso/stage.js     then run .github/workflows/verify-sources.yml with 2027-01-india-2026-enso
"use strict";
const fs = require("fs"), path = require("path");
const HERE = __dirname, DIR = path.join(HERE, "..", "..", "..", "data", "inbox", "2027-01-india-2026-enso"), OUT = path.join(DIR, "sources.json");
const C = JSON.parse(fs.readFileSync(path.join(HERE, "claims.json"), "utf8"));
const prev = fs.existsSync(OUT) ? Object.fromEntries(JSON.parse(fs.readFileSync(OUT, "utf8")).map(r => [r.url, r])) : {};
const by = Object.fromEntries(C.sources.map(s => [s.key, { id: "src-ind26-" + s.key, type: "source", keys: [s.key], title: s.title, publisher: s.publisher,
  year: s.year, url: s.url, kind: s.kind, where: "India 2026 and El Niño pages", expect: [...s.expect], claims: [] }]));
const bad = [];
for (const c of C.claims) for (const [k, term] of [...c.rests_on, ...(c.alt || []), ...(c.alts || []).flat()]) {
  const r = by[k]; if (!r) { bad.push(`${c.id}: no source "${k}"`); continue; }
  if (!r.expect.includes(term)) r.expect.push(term);
  if (!r.claims.includes(c.id)) r.claims.push(c.id);
}
if (bad.length) { console.error(bad.join("\n")); process.exit(1); }
const list = Object.values(by).map(r => Object.assign(r, { archive: (prev[r.url] || {}).archive || undefined,
  note: "Staged from the India 2026 and El Niño batch (1 January 2027) to check the page opens and holds these terms before any page change rests on it. Not published from the inbox." }));
fs.mkdirSync(DIR, { recursive: true });
fs.writeFileSync(OUT, JSON.stringify(list, null, 1) + "\n");
fs.writeFileSync(path.join(DIR, "README.md"), `# India 2026 and El Niño, 1 January 2027: sources to check

Staged by research/2027-01/india-2026-enso/stage.js from claims.json. Run .github/workflows/verify-sources.yml with
\`2027-01-india-2026-enso\`; it fills link-check.json and _excerpts.json. Nothing here is published; pages only use a
claim when every term it rests on was found on its source.
`);
console.log(`staged ${list.length} sources for ${C.claims.length} claims in data/inbox/2027-01-india-2026-enso/sources.json`);
