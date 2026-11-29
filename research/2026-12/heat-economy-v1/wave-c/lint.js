#!/usr/bin/env node
// Heat economy wave C: before staging, confirm every flow term is staged for its source and appears in the flow's text,
// and every figure appears word for word in its text.   node research/2026-12/heat-economy-v1/wave-c/lint.js
"use strict";
const fs = require("fs"), path = require("path");
const ROOT = path.join(__dirname, "..", "..", "..", ".."), S = require("./sources.js");
const F = JSON.parse(fs.readFileSync(path.join(ROOT, "data", "heat-economy", "flows-wave-c.json"), "utf8")).flows;
const n = s => s.toLowerCase(); let bad = 0;
for (const f of F) {
  if (f.ref.source) { const s = S.find(x => x.id === f.ref.source); if (!s) { console.log("no source", f.id); bad++; continue; }
    for (const t of f.ref.terms) { if (!s.expect.includes(t)) { console.log("not staged", f.id, t); bad++; } if (!n(f.ref.text).includes(n(t))) { console.log("term not in text", f.id, t); bad++; } }
    (f.figures || []).forEach(g => { if (!f.ref.text.includes(g.value)) { console.log("figure not in text", f.id, g.value); bad++; } }); }
}
console.log(`${F.length} flows, ${bad} problems`); process.exit(bad ? 1 : 0);
