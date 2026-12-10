#!/usr/bin/env node
// Common Shade: the Signals records proposed by wave A (Southeast Asia and the thinner South Asian countries,
// briefs/heat-organisations-wave-3-prompt.md, the owner's decision D2 of 10 December 2026: the wave may propose new
// records). Every record names a source staged in data/inbox/2026-12-heat-orgs-3a/ and terms verify-sources.yml found
// there; a record whose terms were not all found is refused, and nothing is written. Run node tools/signals-sync.js after.
//   node research/2026-12/heat-orgs-3a/signals.js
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

add({ id: "sig-indonesia-health-climate-action-plan-2025", kind: "commitment", date: "2026-01-22", title: "Indonesia adopts a climate action plan for the health sector",
  summary: "Indonesia's Ministry of Health published its National Action Plan for Climate Change Mitigation and Adaptation in the Health Sector 2025-2030, set by ministerial decree HK.01.07/MENKES/777/2025; its announcement names more frequent and severe heat-related illnesses among the risks the health system prepares for.",
  who: "Ministry of Health, Indonesia", places: ["indonesia"], levers: ["readyclinics"], where: "Indonesia",
  next: "Delivery: heat-health measures in the plan funded, carried out and reported.",
  relevance: interp("A climate and health plan; heat-related illness is named in the announcement, and the plan's heat measures were not read here."), read: "/heat-health-risks/",
  sources: [src("w3a-kemkes")],
  deliverables: [{ id: "d-plan", what: "A national climate action plan for the health sector, 2025-2030", type: "plan",
    milestones: [{ id: "m-adopted", step: "adopted", date: "2026-01-22", note: "Published by the ministry with its decree", evidence: [ev("src", "The announcement names the plan, its decree and heat-related illness among the risks.", ["National Action Plan for Climate Change Mitigation and Adaptation in the Health Sector 2025-2030", "HK.01.07-MENKES-777-2025", "heat-related illnesses"])] }],
    unknown: ["Heat-specific measures in the plan, their budgets and delivery: not found in the sources checked"], next: "Heat measures reported as carried out." }] });

add({ id: "sig-bangladesh-heat-illness-guideline-2024", kind: "guidance", date: "2024", title: "Bangladesh issues a national clinical guideline on heat-related illness",
  summary: "Bangladesh's Directorate General of Health Services, with UNICEF, published a National Guideline on Heat-Related Illness, which asks for clinicians, nurses, community health workers and midwives to be trained to prevent, diagnose and treat heat illness, and for facilities to prepare for more emergency admissions. Guidance, not a record of training done.",
  who: "Directorate General of Health Services, Bangladesh", places: ["bangladesh"], levers: ["readyclinics"], where: "Bangladesh",
  next: "Guidance, not a commitment: watch for training rounds before the hot season, and facilities reporting their preparation.",
  relevance: { basis: "explicit" }, read: "/care-through-heat/",
  sources: [src("w3a-dghs-hri")], _terms: { src: ["National Guideline on Heat", "clinicians, nurses, community health workers and midwives", "trained to prevent, diagnose, and treat heat-related illnesses", "higher admission rates to emergency wards"] } });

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
