#!/usr/bin/env node
// India, district by district: the unit each state is published at, grid by grid, by the fixed rule in atlas-core.js
// (RULES.unit). Prints JSON { grid: { state: unit } }. spine.py reads it to decide which states need sub-district
// geometry and weights; the builder reads the same answer, so the rule is applied in one place.
"use strict";
const path = require("path"), fs = require("fs");
const ROOT = path.join(__dirname, "..", "..", "..");
const A = require(path.join(ROOT, "atlas/india/atlas-core.js"));
const S = JSON.parse(fs.readFileSync(path.join(ROOT, "data/atlas-india/spine.json"), "utf8"));
const GRIDS = { cpc050: 0.5, nex025: 0.25 };
function units(grid) {
  const W = JSON.parse(fs.readFileSync(path.join(ROOT, "data/atlas-india/weights", grid + ".json"), "utf8")).districts, out = {};
  S.states.forEach((st) => {
    const lats = st.districts.flatMap((d) => (W[`${st.id}/${d.id}`] || []).map((c) => c[0]));
    out[st.id] = A.unitFor(GRIDS[grid], A.mean(lats), { "sub-district": st.census.subDistrictAreasKm2, district: st.districts.map((d) => d.areaKm2) });
  });
  return out;
}
module.exports = units;
if (require.main === module) {
  const all = {};
  Object.keys(GRIDS).forEach((g) => { all[g] = {}; Object.entries(units(g)).forEach(([s, u]) => { all[g][s] = u.unit; }); });
  process.stdout.write(JSON.stringify(all) + "\n");
}
