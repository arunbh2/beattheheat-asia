#!/usr/bin/env node
// Common Shade: heat network records for wave D organisations whose checked heat work is in a covered country
// (briefs/heat-organisations-wave-3-prompt.md). A record is written only when its source passed the check in
// data/inbox/2026-12-heat-orgs-3d/ with the terms its description rests on; its side and reviewed facets are written
// with it. Then run research/2026-11/heat-network/apply.js.
//   node research/2026-12/heat-orgs-3d/network.js
"use strict";
const fs = require("fs"), path = require("path");
const ROOT = path.join(__dirname, "..", "..", ".."), G = require("../../../tools/source-gate.js"), T = require("./claims.js");
const J = f => JSON.parse(fs.readFileSync(f, "utf8"));
const FO = path.join(ROOT, "data/core/ORGANISATIONS.json"), FS = path.join(ROOT, "data/core/ORG_SIDE.json"), FE = path.join(ROOT, "research/2026-11/heat-network/facets-edits.json");
const RECS = [
  { src: "w3d-wri-keepcool", rests: ["WRI India, along with Social Alpha, ACT Grants, Upaya and the Center for Advanced Research in Building Science and Energy (CARBSE) at CEPT University", "In its first phase (April 2026 to December 2026)"],
    org: { id: "socialalpha", role: "cooling", name: "Social Alpha",
      does: "A partner, with WRI India, ACT Grants, Upaya and CARBSE at CEPT University, in the Keep Cool Innovation Challenge, a nationwide call in India for affordable cooling and thermal comfort for people most exposed to heat; its first phase runs April to December 2026.",
      levers: ["affordablecool"] }, side: "supply", facet: { countries: ["IN"], why: "the checked initiative page names it as a partner in a challenge across India" } },
  { src: "w3d-wri-keepcool", rests: ["WRI India, along with Social Alpha, ACT Grants, Upaya and the Center for Advanced Research in Building Science and Energy (CARBSE) at CEPT University", "In its first phase (April 2026 to December 2026)"],
    org: { id: "upaya", role: "finance", name: "Upaya Social Ventures",
      does: "A partner, with WRI India, Social Alpha, ACT Grants and CARBSE at CEPT University, in the Keep Cool Innovation Challenge, a nationwide call in India for affordable cooling and thermal comfort for people most exposed to heat; its first phase runs April to December 2026.",
      levers: ["affordablecool"] }, side: "supply", facet: { countries: ["IN"], why: "the checked initiative page names it as a partner in a challenge across India" } },
  { src: "w3d-path-cxh", rests: ["cooling system for health care facilities and emergency use during heat waves", "Temperate Technologies Private Limited (India)"],
    org: { id: "path", role: "global", name: "PATH",
      does: "Runs the Climate x Health Challenge for climate solutions in public health settings in India; its winners include a low-power cooling system for health facilities and for emergency use during heat waves.",
      levers: ["readyclinics"] }, side: "supply", facet: { countries: ["IN"], why: "the checked challenge page lists winners in India" } },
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
