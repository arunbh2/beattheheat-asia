#!/usr/bin/env node
// Common Shade: brings the heat network record for HERA (Heat Resilience Action, formerly Climate Resilience for All)
// up to date from wave F (research/2026-12/heat-orgs-3f). The record already exists; its description and link are
// rewritten only when the source its description rests on passed the check in data/inbox/2026-12-heat-orgs-3f/, and its
// reviewed facets (the covered countries where the checked work is) are written with it. The record keeps its id, role
// and side. Then run research/2026-11/heat-network/apply.js.
//   node research/2026-12/heat-orgs-3f/network.js
"use strict";
const fs = require("fs"), path = require("path");
const ROOT = path.join(__dirname, "..", "..", ".."), G = require("../../../tools/source-gate.js"), T = require("./claims.js");
const J = f => JSON.parse(fs.readFileSync(f, "utf8"));
const FO = path.join(ROOT, "data/core/ORGANISATIONS.json"), FE = path.join(ROOT, "research/2026-11/heat-network/facets-edits.json");
const REC = {
  id: "hera",
  src: "w3f-hera-india",
  rests: [["w3f-hera-india", ["HERA is the new name for Climate Resilience For All", "Working closely with the Self-Employed Women’s Association (SEWA) and the All India Disaster Mitigation Institute", "When heat passes a set threshold, insurance pays out directly to women enrolled in the program"]],
    ["w3f-hera-pakistan", ["In partnership with Khwendo Kor and UK Frok, HERA has established and strengthened 30 women’s and men’s community organizations"]],
    ["w3f-hera-thailand", ["grassroots partners like HomeNet"]]],
  does: "Works on extreme heat with women in the informal economy. With SEWA and the All India Disaster Mitigation Institute, it built heat insurance that pays enrolled women when heat passes a set threshold, with smaller cash transfers at lower temperatures (now HERInsura); it also works with community organisations in Khyber Pakhtunkhwa, Pakistan, and with women informal workers and HomeNet in Thailand.",
  facet: { countries: ["IN", "PK", "TH"], why: "HERA's own programme pages for India, Pakistan and Thailand, checked in wave F" },
};
const miss = REC.rests.flatMap(([s, t]) => t.filter(x => !G.found(s, [x])).map(x => `${s}: "${x}"`));
if (miss.length) { console.log("heat network: HERA record held, terms not found:\n  " + miss.join("\n  ")); process.exit(0); }
const O = J(FO), o = O.find(x => x.id === REC.id);
if (!o) throw new Error("no heat network record with id hera");
// ORGANISATIONS.json keeps its own layout: the record's two fields are replaced in place as text
let text = fs.readFileSync(FO, "utf8");
const start = text.indexOf(`"id": "${REC.id}"`), end = text.indexOf("\n  }", start);
let block = text.slice(start, end);
block = block.replace(/"url": "[^"]*"/, `"url": ${JSON.stringify(T.source(REC.src).url)}`).replace(/"does": "(?:[^"\\]|\\.)*"/, `"does": ${JSON.stringify(REC.does)}`);
text = text.slice(0, start) + block + text.slice(end);
fs.writeFileSync(FO, text);
const E = J(FE); E[REC.id] = REC.facet; fs.writeFileSync(FE, JSON.stringify(E, null, 1) + "\n");
console.log("heat network: updated hera");
