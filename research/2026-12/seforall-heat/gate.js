#!/usr/bin/env node
// Common Shade: which SEforALL lines the source check confirmed. Reads claims.js and tools/source-gate.js (batch
// 2026-12-seforall-heat); a line passes when every term it rests on was found on its source. Writes confirmed.json
// (line keys, and c-tool-* ids for the Tool Finder records in research/2026-11/heat-tools/additions-seforall.json,
// whose apply.js reads it) and dropped-after-check.json (the rest, with the missing terms). Pages read found() directly.
//   node research/2026-12/seforall-heat/gate.js
"use strict";
const fs = require("fs"), path = require("path");
const G = require("../../../tools/source-gate.js");
const T = require("./claims.js");
// Tool Finder records rest on what the provider says the tool is (ABOUT terms) plus the dashboard's own risk groups
const TOOLS = [
  { id: "c-tool-gca", rests: [["se-gca-launch", T.ABOUT["se-gca-launch"]], ["se-gca", ["Rural and urban poor, likely to lack viable cooling"]]] },
  { id: "c-tool-prospectus", rests: [["se-prospectus", T.ABOUT["se-prospectus"]]] },
];
const confirmed = [], dropped = [];
for (const l of T.LINES) (G.found(l.src, l.terms) ? confirmed : dropped).push({ id: l.key, page: l.page, src: l.src, text: l.text, ...(G.found(l.src, l.terms) ? {} : { missing: l.terms.filter(t => !G.found(l.src, [t])) }) });
for (const t of TOOLS) { const miss = t.rests.flatMap(([s, terms]) => terms.filter(x => !G.found(s, [x])).map(x => `${s}: "${x}"`));
  (miss.length ? dropped : confirmed).push(miss.length ? { id: t.id, missing: miss } : { id: t.id, sources: t.rests.map(([s]) => s) }); }
fs.writeFileSync(path.join(__dirname, "confirmed.json"), JSON.stringify(confirmed, null, 1) + "\n");
fs.writeFileSync(path.join(__dirname, "dropped-after-check.json"), JSON.stringify(dropped, null, 1) + "\n");
console.log(`${confirmed.length} of ${T.LINES.length + TOOLS.length} confirmed; dropped: ${dropped.map(d => d.id).join(", ") || "none"}`);
for (const d of dropped) console.log(`  ${d.id}: missing ${(d.missing || []).join("; ")}`);
