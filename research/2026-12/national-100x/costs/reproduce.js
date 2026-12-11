// Reruns the unit-cost library from the cached matched awards (and, where the registry files are cached in
// cache/raw, from those files too) and fails, naming the item, if any published number would change.
//   node research/2026-12/national-100x/costs/reproduce.js
"use strict";
const fs = require("fs"), path = require("path");
const H = require("./harvest.js");
const ROOT = path.resolve(__dirname, "../../../..");
const files = H.build(JSON.parse(fs.readFileSync(H.MATCHED, "utf8")));
let bad = 0;
for (const [c, d] of Object.entries(files)) {
  const f = path.join(ROOT, "data", "static", `heat-unit-costs-${c}.json`);
  if (!fs.existsSync(f)) { console.error(`missing ${path.relative(ROOT, f)}`); bad++; continue; }
  const have = JSON.parse(fs.readFileSync(f, "utf8"));
  for (const it of d.items) {
    const was = (have.items || []).find(i => i.id === it.id);
    if (JSON.stringify(was) !== JSON.stringify(it)) { console.error(`${c} ${it.id}: the published numbers differ from a rerun`); bad++; }
  }
}
if (bad) { console.error(`${bad} difference(s); rerun harvest.js and review before publishing`); process.exit(1); }
console.log(`unit costs reproduce: ${Object.values(files).reduce((n, d) => n + d.items.reduce((m, i) => m + i.awards, 0), 0)} awards across ${Object.keys(files).length} countries`);
