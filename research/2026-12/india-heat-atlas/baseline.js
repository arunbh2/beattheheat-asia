#!/usr/bin/env node
// India, district by district: the Phase 0 baseline (briefs/india-heat-atlas-prompt.md, section 2), counted from the
// repository, never typed. Rerun after each phase; once data/atlas-india/ exists it adds the spine's own counts.
//   node research/2026-12/india-heat-atlas/baseline.js
"use strict";
const fs = require("fs"), path = require("path");
const ROOT = path.join(__dirname, "..", "..", ".."), rd = (p) => JSON.parse(fs.readFileSync(path.join(ROOT, p), "utf8")), ex = (p) => fs.existsSync(path.join(ROOT, p));
const LIVE = rd("data/core/LIVE_CITIES.json").filter((c) => c.country === "India");
const hist = (id) => ex(`data/city-history/${id}.json`) ? rd(`data/city-history/${id}.json`) : null;
const HAP = (() => { const j = rd("research/india-hap-archive/India_HAP_Combined_Verified.json"); return Array.isArray(j) ? j : Object.values(j).find(Array.isArray); })();
const verified = HAP.filter((r) => r.status === "verified");
const byState = {}; verified.forEach((r) => { byState[r.state] = (byState[r.state] || 0) + 1; });
const NF = rd("data/site/national-futures.json"), HI = ex("data/site/heat-indices-cities.json") ? rd("data/site/heat-indices-cities.json") : null;
const HF = rd("data/site/heat-futures.json");
const EQ = ex("data/site/hap-equity-review.json") ? rd("data/site/hap-equity-review.json") : null;
const eqPlans = EQ ? (EQ.plans || EQ.reviews || Object.values(EQ).find(Array.isArray) || []).length : 0;
const atlasHtml = fs.readFileSync(path.join(ROOT, "atlas/index.html"), "utf8");
const rows = [
  ["Covered Indian cities (data/core/LIVE_CITIES.json)", LIVE.length],
  ["  with a station that passed the city history rules", LIVE.filter((c) => { const h = hist(c.id); return h && h.station; }).length],
  ["  with regional background only (no passing station)", LIVE.filter((c) => { const h = hist(c.id); return h && !h.station; }).length],
  ["  with a Heat futures grid cell (data/site/heat-futures.json)", LIVE.filter((c) => HF.cities && HF.cities[c.id]).length],
  ["  with afternoon WBGT and UTCI (data/site/heat-indices-cities.json)", HI ? LIVE.filter((c) => JSON.stringify(HI).includes(`"${c.id}"`)).length : 0],
  ["India in the CCKP national averages (data/site/national-futures.json)", NF.countries && NF.countries.IND ? "yes" : "no"],
  ["Heat action plans in the India archive, verified", verified.length],
  ["  states and union territories with at least one verified plan (national plans counted apart)", Object.keys(byState).filter((s) => s !== "India").length],
  ["  plans with an equity review (data/site/hap-equity-review.json)", eqPlans],
  ["District heat records on the site today (data/atlas-india/)", ex("data/atlas-india/spine.json") ? "spine present" : "none"],
  ["/atlas/ (Atlas of Asia's heat) maps districts", /district/i.test(atlasHtml.replace(/<[^>]+>/g, " ")) ? "mentions districts" : "no"]
];
if (ex("data/atlas-india/spine.json")) {
  const S = rd("data/atlas-india/spine.json");
  rows.push(["Spine: states and union territories", S.states.length], ["Spine: current districts (geoBoundaries ADM2)", S.states.reduce((a, s) => a + s.districts.length, 0)],
    ["Spine: Census 2011 districts", (S.crosswalk || []).length], ["Spine: current districts made from more than one 2011 district or a part of one", S.states.flatMap((s) => s.districts).filter((d) => d.from && (d.from.length > 1 || d.from[0].share < 0.999)).length]);
}
const md = ["# India, district by district: baseline", "", "Counted by `research/2026-12/india-heat-atlas/baseline.js` from the repository; never typed. Rerun after each phase.", "", "| What | Count |", "|---|---|",
  ...rows.map(([k, v]) => `| ${k.replace(/^  /, "&nbsp;&nbsp;")} | ${v} |`), "", "## Verified plans by state (India heat action plan archive)", "", "| State | Plans |", "|---|---|",
  ...Object.keys(byState).sort().map((s) => `| ${s} | ${byState[s]} |`), ""].join("\n");
fs.writeFileSync(path.join(__dirname, "BASELINE.md"), md);
console.log(md);
