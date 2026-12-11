#!/usr/bin/env node
// Common Shade: the Signals records proposed by wave F (HERA, Heat Resilience Action, the owner's request of 11 December 2026,
// read on the wave decisions of 10 December 2026, which let a wave propose new
// records). Every record names a source staged in data/inbox/2026-12-heat-orgs-3f/ and terms verify-sources.yml found
// there; a record whose terms were not all found is refused, and nothing is written. Run node tools/signals-sync.js after.
//   node research/2026-12/heat-orgs-3f/signals.js
"use strict";
const fs = require("fs"), path = require("path");
const ROOT = path.join(__dirname, "..", "..", ".."), G = require("../../../tools/source-gate.js");
const F = path.join(ROOT, "data", "site", "signals.json"), S = JSON.parse(fs.readFileSync(F, "utf8"));
const REVIEW = { reviewed: "2026-12-11", due: "2027-03-11" };
const src = (sid, type = "original", key = "src") => { const s = G.get(sid); return { id: key, type, label: `${s.publisher}, ${s.title}`, url: s.url, _sid: sid }; };
const ev = (key, establishes, terms) => ({ source: key, establishes, terms });
const R = [];
const add = r => R.push(Object.assign({ group: "year", review: REVIEW }, r));

add({ id: "sig-hera-seadrif-heat-insurance-accelerator-2026", kind: "commitment", date: "2026-10-08", title: "HERA and SEADRIF announce an Extreme Heat Insurance Accelerator for Southeast Asia",
  summary: "HERA (Heat Resilience Action) and the SEADRIF Insurance Company, part of a regional platform owned by ASEAN+3 countries, announced a partnership to develop and deliver parametric insurance for extreme heat across Southeast Asia, combining HERA's work on heat insurance for women informal workers with SEADRIF's experience placing parametric disaster insurance for ASEAN governments.",
  who: "HERA (Heat Resilience Action) and the SEADRIF Insurance Company", places: ["region", "thailand"], levers: ["heatcash", "riskpools"], where: "Southeast Asia (SEADRIF member countries)",
  next: "Adopted: a first heat insurance product designed with a SEADRIF member country or partner.",
  relevance: { basis: "explicit" }, read: "/paying-when-heat-strikes/insurance/",
  sources: [src("w3f-hera-seadrif")],
  deliverables: [{ id: "d-accelerator", what: "An Extreme Heat Insurance Accelerator to build a pipeline of heat insurance solutions", type: "platform",
    milestones: [{ id: "m-announced", step: "announced", date: "2026-10-08", note: "Announced in Bangkok", evidence: [ev("src", "The release announces the partnership and the accelerator, and what it is to develop.", ["announced a new partnership to develop insurance solutions for extreme heat across the region", "Extreme Heat Insurance Accelerator", "develop and deliver parametric insurance for extreme heat"])] }],
    unknown: ["Funding, first member countries and a timetable: not found in the sources checked"], next: "A first product designed and placed." }] });

add({ id: "sig-hera-materna-heat-pregnancy-insurance-2026", kind: "commitment", date: "2026-06-23", title: "HERA announces heat insurance for pregnancy, to start in Gujarat and Delhi",
  summary: "HERA (Heat Resilience Action) announced HERA Materna, heat insurance for pregnant women with payouts set at lower temperatures than standard heat cover, alongside early warnings, cooling and maternal health education. HERA says it will launch in the 2027 heat season with Mahila Housing Trust and its members across Gujarat and Delhi, with enrolment through prenatal clinics.",
  who: "HERA (Heat Resilience Action), with Mahila Housing Trust", places: ["india"], levers: ["heatcash"], where: "Gujarat and Delhi, India",
  next: "Delivered: women enrolled through clinics in the 2027 heat season.",
  relevance: { basis: "explicit" }, read: "/care-through-heat/",
  sources: [src("w3f-hera-materna")],
  deliverables: [{ id: "d-materna", what: "Heat insurance for pregnancy with cash support and early action", type: "service",
    milestones: [{ id: "m-announced", step: "announced", date: "2026-06-23", note: "Announced in London; launch planned for the 2027 heat season", evidence: [ev("src", "The release announces the programme, its lower trigger and its first partner and places.", ["HERA Materna", "Payouts trigger at lower temperatures than traditional heat coverage", "HERA Materna will launch in heat season 2027 with HERA’s partner Mahila Housing Trust and its members across Gujarat and Delhi"])] }],
    unknown: ["The insurer and the funding: not found in the sources checked"], next: "Women enrolled and covered in the 2027 heat season." }] });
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
