#!/usr/bin/env node
// Common Shade: the Signals records proposed by wave C (the institutions that set cooling standards,
// briefs/heat-organisations-wave-3-prompt.md, the owner's decision D2 of 10 December 2026: the wave may propose new
// records), one per standard, followed step by step (announced, adopted, effective, delivered). Every record names a
// source staged in data/inbox/2026-12-heat-orgs-3c/ and terms verify-sources.yml found
// there; a record whose terms were not all found is refused, and nothing is written. Run node tools/signals-sync.js after.
//   node research/2026-12/heat-orgs-3c/signals.js
"use strict";
const fs = require("fs"), path = require("path");
const ROOT = path.join(__dirname, "..", "..", ".."), G = require("../../../tools/source-gate.js");
const F = path.join(ROOT, "data", "site", "signals.json"), S = JSON.parse(fs.readFileSync(F, "utf8"));
const REVIEW = { reviewed: "2026-12-10", due: "2027-03-10" };
const src = (sid, type = "original", key = "src") => { const s = G.get(sid); return { id: key, type, label: `${s.publisher}, ${s.title}`, url: s.url, _sid: sid }; };
const ev = (key, establishes, terms) => ({ source: key, establishes, terms });
const R = [];
const add = r => R.push(Object.assign({ group: "year", review: REVIEW }, r));
const interp = note => ({ basis: "interpreted", note });

const LIM = "A label or a minimum is a rule for what is sold; it does not show that households can afford or reach a cooler room.";

add({ id: "sig-indonesia-ac-meps-2023", kind: "commitment", date: "2023-10-23", title: "Indonesia raises its minimum efficiency standard for air conditioners",
  summary: "Indonesia's energy ministry, which has set a minimum energy performance standard (SKEM) for air conditioners since 2015, raised it by a decree signed on 23 October 2023 to a seasonal efficiency (CSPF) of at least 3.4, and says it reviews the level partly so that low-efficiency units are not dumped on its market. " + LIM,
  who: "Ministry of Energy and Mineral Resources (ESDM), Indonesia", places: ["indonesia"], levers: ["efficientac"], topics: ["cooling"], where: "Indonesia",
  next: "The date the raised minimum applies to units on sale, and reports of how the market shifted.",
  relevance: interp("An efficiency rule for air conditioners; heat is not named in the ministry's announcement, and cooling is the lever it moves."), read: "/understand/cooling-trap/#standards",
  sources: [src("w3c-esdm-skem")],
  deliverables: [{ id: "d-meps", what: "A raised minimum energy performance standard for air conditioners (CSPF at least 3.4)", type: "rule",
    milestones: [{ id: "m-adopted", step: "adopted", date: "2023-10-23", note: "Ministerial decree signed", evidence: [ev("src", "The ministry reports the decree's signing date, the new minimum and the standard in place since 2015.", ["sejak tahun 2015 melalui Permen ESDM 7/2015", "diteken pada tanggal 23 Oktober 2023", "minimal 3,4"])] }],
    unknown: ["The date the raised minimum applies to units on sale: not found in the sources checked"], next: "The raised minimum applied to units on sale." }] });

add({ id: "sig-thailand-label-no5-merged-2026", kind: "commitment", date: "2025-09-24", title: "Thailand combines its two energy-saving labels into one",
  summary: "Thailand's energy ministry decided to combine EGAT's Energy-saving Label No.5, in use for 30 years, with the energy department's (DEDE) own efficiency label; EGAT said the new label covers 45 products and would reach the market on 16 January 2026. " + LIM,
  who: "Electricity Generating Authority of Thailand (EGAT) and the Department of Alternative Energy Development and Efficiency (DEDE)", places: ["thailand"], levers: ["efficientac"], topics: ["cooling"], where: "Thailand",
  next: "Reports that the combined label is on products in shops, and of what it covers.",
  relevance: interp("An efficiency label covering cooling appliances among 45 products; heat is not named in the release."), read: "/understand/cooling-trap/#standards",
  sources: [src("w3c-egat-label")],
  deliverables: [{ id: "d-label", what: "One combined energy-saving label (Label No.5 with DEDE's label) covering 45 products", type: "rule",
    milestones: [
      { id: "m-announced", step: "announced", date: "2025-09-24", note: "EGAT news release", evidence: [ev("src", "EGAT reports the decision to combine the two labels and the products the new label covers.", ["combine these two labels", "DEDE’s Energy Efficiency Label", "The new version of Label No.5 covers 45 products"])] },
      { id: "m-effective", step: "effective", date: "2026-01-16", note: "Market date set in the September 2025 release; a date passing shows no use in shops", evidence: [ev("src", "The release sets the market date.", ["launched to the market on January 16, 2026"])] }],
    unknown: ["Whether the combined label reached shops on that date: not found in the sources checked"], next: "The combined label observed on products in shops." }] });

add({ id: "sig-sri-lanka-ac-test-lab-2024", kind: "commitment", date: "2024-11", title: "Sri Lanka opens a test laboratory for air conditioner efficiency",
  summary: "Sri Lanka had published air conditioner efficiency standards but had no facility to test against them; the Sri Lanka Sustainable Energy Authority reports that a test laboratory opened in November 2024 and that it expects a mandatory label for air conditioners to follow. " + LIM,
  who: "Sri Lanka Sustainable Energy Authority (SLSEA)", places: ["sri-lanka"], levers: ["efficientac"], topics: ["cooling"], where: "Sri Lanka",
  next: "A mandatory air conditioner label announced, with its date.",
  relevance: interp("Testing capacity for an efficiency rule on air conditioners; heat is not named in the presentation."), read: "/understand/cooling-trap/#standards",
  sources: [src("w3c-slsea-lab")],
  deliverables: [
    { id: "d-lab", what: "A laboratory to test the energy efficiency of air conditioners", type: "office",
      milestones: [{ id: "m-delivered", step: "delivered", date: "2024-11", note: "Opened, as the energy authority reports", evidence: [ev("src", "The authority reports the gap, the laboratory's opening and the label it expects to follow.", ["Lack of test facility to test energy efficiency of air conditioners", "The test facility was opened in November 2024", "mandatory labelling programme is expected to be initiated"])] }],
      unknown: ["A mandatory label for air conditioners: expected by the authority, with no date found in the sources checked"], next: "Tests run against the published standards, and a mandatory label adopted." }] });

const problems = [];
for (const r of R) {
  const bykey = Object.fromEntries(r.sources.map(s => [s.id, s._sid]));
  const need = r._terms ? Object.entries(r._terms) : (r.deliverables || []).flatMap(d => d.milestones.flatMap(m => m.evidence.map(e => [e.source, e.terms])));
  need.forEach(([k, t]) => { if (!G.found(bykey[k], t)) problems.push(`${r.id}: terms not all found on ${bykey[k]}`); });
  delete r._terms; r.sources.forEach(s => delete s._sid);
}
if (problems.length) { console.error("Nothing written:\n- " + problems.join("\n- ")); process.exit(1); }
let added = 0, updated = 0;
for (const r of R) { const i = S.signals.findIndex(x => x.id === r.id); if (i >= 0) { S.signals[i] = r; updated++; } else { S.signals.push(r); added++; } }
fs.writeFileSync(F, JSON.stringify(S, null, 1) + "\n");
console.log(`added ${added}, updated ${updated} records`);
