#!/usr/bin/env node
// Which land, water and heat lines the source check confirmed (batch 2026-12-land-water-heat). Writes confirmed.json (line
// keys and sources, read by the Heat Tool Finder's apply.js) and dropped-after-check.json. Pages read found() directly.
//   node research/2026-12/land-water-heat/gate.js
"use strict";
const fs = require("fs"), path = require("path"), G = require("../../../tools/source-gate.js"), T = require("./claims.js");
const yes = [], no = [];
for (const l of T.LINES) { const miss = l.terms.filter(t => !G.found(l.src, [t])); (miss.length ? no : yes).push({ id: l.key, src: l.src, text: l.text, ...(miss.length ? { missing: miss } : {}) }); }
fs.writeFileSync(path.join(__dirname, "confirmed.json"), JSON.stringify(yes, null, 1) + "\n");
fs.writeFileSync(path.join(__dirname, "dropped-after-check.json"), JSON.stringify(no, null, 1) + "\n");
console.log(`${yes.length} of ${T.LINES.length} confirmed; held: ${no.map(d => d.id + " (" + d.missing.join("; ") + ")").join(", ") || "none"}`);
