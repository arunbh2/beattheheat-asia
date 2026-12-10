#!/usr/bin/env node
// Common Shade: heat network records for wave E (IBM) whose checked heat work is in a covered country
// (briefs/heat-organisations-wave-3-prompt.md). A record is written only when its source passed the check in
// data/inbox/2026-12-heat-orgs-3e/ with the terms its description rests on; its side and reviewed facets are written
// with it. Then run research/2026-11/heat-network/apply.js.
//   node research/2026-12/heat-orgs-3e/network.js
"use strict";
const fs = require("fs"), path = require("path");
const ROOT = path.join(__dirname, "..", "..", ".."), G = require("../../../tools/source-gate.js"), T = require("./claims.js");
const J = f => JSON.parse(fs.readFileSync(f, "utf8"));
const FO = path.join(ROOT, "data/core/ORGANISATIONS.json"), FS = path.join(ROOT, "data/core/ORG_SIDE.json"), FE = path.join(ROOT, "research/2026-11/heat-network/facets-edits.json");
const RECS = [
  { src: "w3e-ibm-impact", rests: ["worked together to create the Heat Insights Tool, a free and publicly available solution that helps governments understand and mitigate urban heat risk", "Piloted in India and Brazil"],
    org: { id: "ibm", role: "global", name: "IBM",
      does: "With C40 Cities, the Global Covenant of Mayors for Climate and Energy and the Group on Earth Observations, built the Heat Insights Tool, a free and publicly available AI platform that helps governments find neighbourhoods with high heat exposure and plan adaptation; IBM's page says it was piloted in India and Brazil.",
      levers: ["hap"] }, side: "supply", facet: { countries: ["IN"], why: "IBM's page says the Heat Insights Tool was piloted in India" } },
];
const O = J(FO), S = J(FS), E = J(FE), done = [], held = [];
for (const r of RECS) {
  if (!G.found(r.src, r.rests)) { held.push(r.org.id); continue; }
  const rec = Object.assign({ id: r.org.id, role: r.org.role, name: r.org.name, url: T.source(r.src).url, does: r.org.does }, { levers: r.org.levers });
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
