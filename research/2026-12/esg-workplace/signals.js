#!/usr/bin/env node
// Adds the Signals record the workplace heat law page reads: a regional law firm's update advising employers in Malaysia
// on heat stress under the Occupational Safety and Health Act 1994, dated 24 September 2026 (topic "labour", Labour and
// cities). The record is refused unless verify-sources.yml found every term it names on the staged source, its date
// included. Run node tools/signals-sync.js afterwards.
//   node research/2026-12/esg-workplace/signals.js
"use strict";
const fs = require("fs"), path = require("path");
const ROOT = path.join(__dirname, "..", "..", ".."), G = require("../../../tools/source-gate.js");
const F = path.join(ROOT, "data", "site", "signals.json"), S = JSON.parse(fs.readFileSync(F, "utf8"));
const SID = "ew-my-rajah", TERMS = ["24 September 2026", "Occupational Safety and Health Act 1994", "heat stress"];
const s = G.get(SID);
if (!s || !G.found(SID, TERMS)) { console.error(`Nothing written: the terms ${TERMS.join(" + ")} are not all found on ${SID}`); process.exit(1); }
const R = { group: "year", id: "sig-my-heat-stress-employer-liability-2026", kind: "guidance", date: "2026-09-24",
  title: "Employers in Malaysia advised on heat stress at work",
  summary: "A regional law firm's update sets out what Malaysia's Occupational Safety and Health Act 1994 means for employers managing heat stress at work. Advice to employers is guidance, not a change in the law.",
  who: "Rajah & Tann Asia", places: ["malaysia"], levers: ["heatrules"], topics: ["labour"],
  next: "Guidance, not a commitment: watch for heat stress enforcement, rulings or updated official guidelines in Malaysia.", where: "Malaysia",
  relevance: { basis: "explicit" }, read: "/act/workplace-heat-law/#malaysia",
  sources: [{ id: "src", type: "secondary", label: `${s.publisher}, ${s.title}`, url: s.url }],
  review: { reviewed: "2026-12-06", due: "2027-03-06" } };
const at = S.signals.findIndex(x => x.id === R.id);
if (at >= 0) S.signals[at] = R; else S.signals.push(R);
fs.writeFileSync(F, JSON.stringify(S, null, 1) + "\n");
console.log(`${at >= 0 ? "updated" : "added"} ${R.id}`);
