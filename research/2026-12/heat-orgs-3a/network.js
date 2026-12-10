#!/usr/bin/env node
// Common Shade: heat network records for wave A organisations whose checked heat work is in a covered country
// (briefs/heat-organisations-wave-3-prompt.md). A record is written only when its source passed the check in
// data/inbox/2026-12-heat-orgs-3a/ with the terms its description rests on; its side and reviewed facets are written
// with it. Then run research/2026-11/heat-network/apply.js.
//   node research/2026-12/heat-orgs-3a/network.js
"use strict";
const fs = require("fs"), path = require("path");
const ROOT = path.join(__dirname, "..", "..", ".."), G = require("../../../tools/source-gate.js"), T = require("./claims.js");
const J = f => JSON.parse(fs.readFileSync(f, "utf8"));
const FO = path.join(ROOT, "data/core/ORGANISATIONS.json"), FS = path.join(ROOT, "data/core/ORG_SIDE.json"), FE = path.join(ROOT, "research/2026-11/heat-network/facets-edits.json");
const RECS = [
  { src: "w3a-rimes-bd", rests: ["translate temperature forecasts into sector-specific, action-oriented advisories", "percentile-based threshold calculations"],
    org: { id: "rimes", role: "asia", name: "Regional Integrated Multi-Hazard Early Warning System (RIMES)",
      does: "Gives technical help to Bangladesh's meteorological department on impact-based heatwave forecasts: in 2026, district consultations and a training worked on percentile-based thresholds and advisories for each sector.",
      levers: ["anticipatory"] }, side: "supply", facet: { countries: ["BD"], why: "the checked event report covers work with Bangladesh's meteorological department" } },
  { src: "w3a-slycan", rests: ["forces weavers to reduce their total working hours", "families are compelled to spend more on electricity and water"],
    org: { id: "slycantrust", role: "research", name: "SLYCAN Trust",
      does: "Documents how extreme heat reaches home-based handloom weavers in Maruthamunai and households in Colombo's informal settlements, in two case studies with small surveys.",
      levers: [] }, side: "supply", facet: { countries: ["LK"], type: "research", why: "the checked article reports two case studies in Sri Lanka" } },
  { src: "w3a-pmi-medan", rests: ["Almost 80 per cent of respondents did not take any action based on the warnings they received"],
    org: { id: "palangmerahindonesia", role: "asia", name: "Indonesian Red Cross (Palang Merah Indonesia, PMI)",
      does: "Surveyed households in Medan on how they perceive heat and act on warnings, with the American Red Cross, the Climate Centre and the IFRC.",
      levers: ["anticipatory"] }, side: "supply", facet: { countries: ["ID"], scale: "city", why: "the checked survey is from Medan" } },
  { src: "w3a-concern-bd", rests: ["prolonged exposure affects farmers working outdoors with limited shade or cooling options", "a survey with 576 participants"],
    org: { id: "concernworldwide", role: "global", name: "Concern Worldwide",
      does: "Commissioned a 2025 study of heat exposure, impacts and responses in Gaibandha and Lalmonirhat, Bangladesh, from a survey of 576 people, focus groups and interviews.",
      levers: [] }, side: "supply", facet: { countries: ["BD"], why: "the checked study covers two districts in Bangladesh" } },
];
const O = J(FO), S = J(FS), E = J(FE), done = [], held = [];
for (const r of RECS) {
  if (!G.found(r.src, r.rests)) { held.push(r.org.id); continue; }
  const rec = Object.assign({ id: r.org.id, role: r.org.role, name: r.org.name, url: T.source(r.src).url, does: r.org.does }, r.org.levers.length ? { levers: r.org.levers } : {});
  const i = O.findIndex(o => o.id === rec.id); i >= 0 ? (O[i] = rec) : O.push(rec);
  S[rec.id] = r.side; E[rec.id] = r.facet; done.push(rec.id);
}
// ORGANISATIONS.json keeps its own layout (two spaces, arrays on one line): new records are appended as text
const fmt = o => "  {\n" + Object.entries(o).map(([k, v]) => `    ${JSON.stringify(k)}: ${Array.isArray(v) ? "[" + v.map(x => JSON.stringify(x)).join(",") + "]" : JSON.stringify(v)}`).join(",\n") + "\n  }";
let text = fs.readFileSync(FO, "utf8");
const fresh = O.filter(o => done.includes(o.id) && !text.includes(`"id": ${JSON.stringify(o.id)}`));
if (done.some(id => !fresh.find(o => o.id === id) && text.includes(`"id": ${JSON.stringify(id)}`))) console.log("note: records already present are left as they are");
if (fresh.length) text = text.replace(/\n  \}\n\]\n$/, "\n  },\n" + fresh.map(fmt).join(",\n") + "\n]\n");
fs.writeFileSync(FO, text);
fs.writeFileSync(FS, JSON.stringify(S, null, 2) + "\n");
fs.writeFileSync(FE, JSON.stringify(E, null, 1) + "\n");
console.log(`heat network: wrote ${done.join(", ") || "none"}; held ${held.join(", ") || "none"}`);
