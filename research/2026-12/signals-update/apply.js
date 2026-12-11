#!/usr/bin/env node
// Common Shade: applies the Signals update of 11 December 2026 (the owner's request: deep research and update the Signals page).
// New records and new steps name a source staged in data/inbox/2026-12-signals-update/ (records.js, stage.js) and the terms
// verify-sources.yml found there; if any term was not found, nothing is written. Existing records are patched, never
// replaced, so their history, corrections and readings stay. Run node tools/signals-sync.js after.
//   node research/2026-12/signals-update/apply.js
"use strict";
const fs = require("fs"), path = require("path");
const ROOT = path.join(__dirname, "..", "..", ".."), G = require("../../../tools/source-gate.js");
const F = path.join(ROOT, "data", "site", "signals.json"), S = JSON.parse(fs.readFileSync(F, "utf8"));
const TODAY = "2026-12-11";
const rev = due => ({ reviewed: TODAY, due });
const src = (sid, key, type = "original") => { const s = G.get(sid); if (!s) throw new Error("not staged: " + sid); return { id: key, type, label: `${s.publisher}, ${s.year}: ${s.title}`, url: s.url, _sid: sid }; };
const ev = (key, establishes, terms) => ({ source: key, establishes, terms });
const problems = [], need = [];
const want = (sid, terms, where) => need.push([sid, terms, where]);
const byId = id => { const r = S.signals.find(x => x.id === id); if (!r) throw new Error("no record " + id); return r; };
const strip = s => { const { _sid, ...rest } = s; return rest; };
// Collects every evidence term of a record (new or patched) for the gate.
const gate = (r, extra = {}) => {
  const key = Object.fromEntries(r.sources.filter(s => s._sid).map(s => [s.id, s._sid]));
  (r.deliverables || []).forEach(d => d.milestones.forEach(m => m.evidence.forEach(e => { if (key[e.source]) want(key[e.source], e.terms, r.id); })));
  Object.entries(extra).forEach(([k, t]) => want(key[k], t, r.id));
};
const NEW = [], PATCHED = [];

// 1. ILO experts' conclusions on safety and health in extreme weather (guidance).
{
  const r = { id: "sig-ilo-osh-extreme-weather-2026", group: "year", kind: "guidance", date: "2026-04-24",
    title: "ILO experts adopt the first conclusions on safety and health at work in extreme weather",
    summary: "On 24 April 2026 a tripartite meeting of experts convened by the International Labour Organization adopted the first-ever conclusions on occupational safety and health in extreme weather and changing weather patterns, covering hazards that include heatwaves. The ILO's release says more than 2.4 billion workers are exposed to excessive heat alone. The ILO's record page says the conclusions will be submitted to its Governing Body for consideration; a decision by the Governing Body was not found in the sources read.",
    who: "International Labour Organization (meeting of experts from governments, employers and workers)", places: ["global"], levers: ["heatrules"], topics: ["labour"], populations: ["workers"], where: "Global",
    next: "The Governing Body's decision on the conclusions, and national rules or guidance in South and Southeast Asia that draw on them.",
    relevance: { basis: "explicit" }, read: "/act/workplace-heat-law/", review: rev("2027-03-11"),
    sources: [src("su-ilo-news", "ilo-news"), src("su-ilo-conclusions", "ilo-conclusions"), src("su-ilo-record", "ilo-record")] };
  gate(r, { "ilo-news": ["first-ever conclusions on occupational safety and health (OSH) in extreme weather and changing weather patterns", "Adopted on 24 April", "more than 2.4 billion workers are exposed to excessive heat alone"],
    "ilo-conclusions": ["Meeting of Experts on Occupational Safety and Health in Extreme Weather Events and Changing Weather Patterns", "heatwaves, cold waves"],
    "ilo-record": ["the Conclusions will be submitted to the ILO Governing Body for consideration"] });
  NEW.push(r);
}
// 2. Lancet Countdown 2026 (finding).
{
  const r = { id: "sig-lancet-countdown-2026", group: "year", kind: "finding", date: "2026-10-27",
    title: "The 2026 Lancet Countdown links a record 710,000 deaths in 2023 to heat",
    summary: "The 2026 report of the Lancet Countdown, by 146 experts from 71 collaborating institutions tracking 54 indicators, was published on 27 October 2026. Its release says that in 2023 heat was linked to a record 710,000 estimated deaths, and that potential income lost to heat in 2025 was equivalent to 3.9% of GDP in South-East Asia. These are the report's estimates, as its release gives them.",
    who: "Lancet Countdown on health and climate change", places: ["region"], levers: ["hap", "heatrules"], populations: ["workers"], where: "Global, with figures for South-East Asia",
    next: "A finding, not a commitment: watch whether national heat and health plans in South and Southeast Asia draw on its indicators.",
    relevance: { basis: "explicit" }, review: rev("2027-03-11"),
    sources: [src("su-lancet-page", "lancet-page"), src("su-lancet-release", "lancet-release")] };
  gate(r, { "lancet-page": ["146 experts from 71 collaborating institutions", "54 indicators"],
    "lancet-release": ["27-Oct-2026", "heat was linked to a record 710,000 estimated deaths", "South-East Asia and Africa were hit hardest, with losses equivalent to 3.9% and 3.2% of GDP"] });
  NEW.push(r);
}
// 3. International Accord heat stress pilot (commitment). A trade report (su-accord-ecotextile) did not open in the source
// check, so the record rests on the Accord's own update only.
{
  const r = { id: "sig-accord-heat-stress-pilot-2026", group: "year", kind: "commitment", date: "2026-11-18",
    title: "The International Accord pilots heat stress assessments at garment factories",
    summary: "The International Accord for Health and Safety in the Textile and Garment Industry reports that it implemented a heat stress pilot between September and October 2026, assessing heat stress risks at garment factories in Bangladesh and Pakistan. Its findings, and whether heat enters the Accord's routine factory inspections, were not found in the sources read.",
    who: "International Accord for Health and Safety in the Textile and Garment Industry", places: ["bangladesh"], levers: ["heatrules"], topics: ["labour"], populations: ["workers"], where: "Bangladesh and Pakistan",
    next: "The pilot's findings published, and heat stress in the Accord's routine factory inspections.",
    relevance: { basis: "explicit" }, read: "/factory-heat/", review: rev("2027-03-11"),
    sources: [src("su-accord-updates", "accord")],
    deliverables: [{ id: "d-pilot", what: "A pilot assessing heat stress risks at garment factories", type: "framework",
      milestones: [{ id: "m-pilot", step: "delivered", date: "2026-11-18", note: "Reported on 18 November 2026 as implemented between September and October 2026; the date is the report's",
        evidence: [ev("accord", "The Accord's own update on the heat stress pilot, where it ran and when.", ["Accord Pilot Assesses Heat Stress Risks at Garment Factories in Bangladesh and Pakistan", "implemented a Heat Stress Pilot between September and October 2026"])] }],
      unknown: ["The pilot's findings and method: not found in the sources read", "How many factories, and whether heat checks enter routine inspections: not found in the sources read"],
      next: "The findings published, and heat checks in routine inspections." }] };
  gate(r);
  NEW.push(r);
}
// 4. Philippines: the delivery riders advisory, as reported.
{
  const r = byId("sig-philippines-heat-stress-advisories-2026");
  if (!r.sources.some(s => s.id === "tribune-riders")) r.sources.push(src("su-dole-riders", "tribune-riders", "secondary"));
  r.deliverables = r.deliverables.filter(d => d.id !== "d-riders").concat([{ id: "d-riders", what: "Labour advisory on heat protection for delivery riders", type: "rule",
    milestones: [{ id: "m-issued", step: "adopted", date: "2026-11-12", note: "Reported on 12 November 2026; the date is the report's",
      evidence: [ev("tribune-riders", "Reports Labor Advisory No. 22, Series of 2026: companies reduce, reschedule or suspend delivery assignments in extreme heat, and may not penalise riders who take safety breaks.", ["Labor Advisory No. 22, Series of 2026", "reduce, reschedule or suspend delivery assignments", "prohibits employers from imposing deductions"])] }],
    unknown: ["The advisory text: not read; known from a news report only", "Its effective date: not found in the sources read", "Riders' use of the protections: not verified"],
    next: "The advisory text, and platforms applying it." }]);
  if (!/delivery riders/.test(r.summary)) r.summary += " In November 2026 a further advisory, reported as Labor Advisory No. 22, set out heat protections for delivery riders.";
  r.title = "The Philippines issues guidelines on heat stress at work, on compensation for heat illness and for delivery riders";
  r.review = rev("2027-02-16");
  gate(r); PATCHED.push(r);
}
// 5. Singapore: the measures in force from 1 December 2026, from the ministry's and the council's own pages.
{
  const r = byId("sig-singapore-mandatory-heat-measures-2026");
  for (const [sid, key] of [["su-mom-measures", "mom-measures"], ["su-wshc-measures", "wshc"]]) if (!r.sources.some(s => s.id === key)) r.sources.push(src(sid, key));
  const d = r.deliverables.find(x => x.id === "d-rule"), m = d.milestones.find(x => x.id === "m-effective");
  delete m.scheduled;
  m.note = "In force from 1 December 2026; this date alone does not show compliance";
  m.evidence = m.evidence.filter(e => !["mom-measures", "wshc"].includes(e.source)).concat([
    ev("mom-measures", "The ministry's guidance page states that the enhanced measures are effective from 1 December 2026.", ["enhancements made to the heat stress measures which are effective from 1 December 2026", "Provide suitable clothing that can mitigate or protect workers from excessive heat stress"]),
    ev("wshc", "The Workplace Safety and Health Council sets out the four measures employers are required to implement from 1 December 2026.", ["Employers will be required to implement four enhanced measures for workers exposed to heat"])]);
  d.unknown = ["How compliance is inspected and reported: not found in the sources read", "Inspection or enforcement reports since 1 December 2026: not found in the sources read (11 December 2026)"];
  d.next = "Inspection or enforcement reports since 1 December 2026.";
  r.next = "Implementation observed: inspections reporting how workplaces meet the measures in force since 1 December 2026.";
  r.review = rev("2027-03-11");
  gate(r); PATCHED.push(r);
}
// 6. COP31: how the conference closed, from two secondary accounts.
{
  const r = byId("sig-cop31-2026");
  for (const [sid, key] of [["su-iied-cop31", "iied"], ["su-carbonbrief-cop31", "carbonbrief"]]) if (!r.sources.some(s => s.id === key)) r.sources.push(src(sid, key, "secondary"));
  r.summary = "COP31, the UN climate conference, was held in Antalya from 9 November 2026 and ran past its scheduled end; Carbon Brief describes it as the longest in history. It closed without its cover decision, while texts were agreed on other items, including the global goal on adaptation. IIED writes that governments backed a roadmap on heat resilience and sustainable cooling and an Antalya-to-Addis declaration that carries the agenda towards COP32.";
  r.title = "COP31 in Antalya";
  r.next = "Watch how the heat resilience and cooling roadmap and the agenda towards COP32 carry heat forward; each step enters this page on the rung it has truly reached.";
  r.review = rev("2027-03-11");
  gate(r, { iied: ["The cover decision collapsed", "roadmap on heat resilience and sustainable cooling", "Antalya-to-Addis"], carbonbrief: ["This makes COP31 the longest in history", "the global goal on adaptation"] });
  PATCHED.push(r);
}
// 7. El Niño: NOAA's 10 December discussion and WMO's 3 December release.
{
  const r = byId("sig-el-nino-2026-2027");
  for (const [sid, key] of [["su-noaa-dec", "noaa-dec"], ["su-wmo-dec", "wmo-dec"]]) if (!r.sources.some(s => s.id === key)) r.sources.unshift(src(sid, key));
  const who = r.summary.slice(r.summary.indexOf("WMO calls El Niño a risk multiplier"));
  if (!who.startsWith("WMO calls")) throw new Error("El Niño summary changed shape; edit by hand");
  r.summary = "WMO's release of 3 December 2026 calls this El Niño the strongest event since the start of modern records in 1950 and puts the likelihood of El Niño conditions through March 2027 at near 100%. NOAA's discussion of 10 December 2026 expects a strong-to-very strong El Niño through January to March 2027, and says the chance of a historic event (a three-month RONI of +2.5 °C or more) has decreased to 1 in 4 for November 2026 to January 2027, down from about 60% in its November discussion. " + who;
  r.review = rev("2027-01-15");
  gate(r, { "noaa-dec": ["10 December 2026", "have decreased to 1 in 4 in the November-January season", "strong-to-very strong El Niño is likely through January-March 2027"],
    "wmo-dec": ["Press Release 3 December 2026", "strongest event since start of modern records in 1950", "Near-100% likelihood of El Niño conditions through March 2027"] });
  PATCHED.push(r);
}
// 8. Records due for review, read again with no new step found in the sources searched on 11 December 2026.
const RE = { "sig-wmo-state-of-climate-2026": "2027-03-11", "sig-emissions-gap-2026": "2027-03-11", "sig-ifrc-heat-warnings-2026": "2027-03-11", "sig-adaptation-gap-2026": "2027-03-11", "sig-clinicians-heat-pregnancy-2026": "2027-03-11",
  "sig-cop31-air-2026": "2027-02-11", "sig-cop31-antalya-compact-2026": "2027-02-11", "sig-cop31-health-theme-2026": "2027-02-11", "sig-cop31-cooling-ministerial-2026": "2027-02-11", "sig-who-el-nino-response-2026": "2027-01-15" };

need.forEach(([sid, terms, where]) => { if (!G.found(sid, terms)) problems.push(`${where}: terms not all found on ${sid}`); });
if (problems.length) { console.error("Nothing written:\n- " + problems.join("\n- ")); process.exit(1); }
[...NEW, ...PATCHED].forEach(r => { r.sources = r.sources.map(strip); });
let added = 0;
for (const r of NEW) { const i = S.signals.findIndex(x => x.id === r.id); if (i >= 0) S.signals[i] = r; else { S.signals.push(r); added++; } }
Object.entries(RE).forEach(([id, due]) => { byId(id).review = rev(due); });
fs.writeFileSync(F, JSON.stringify(S, null, 1) + "\n");
console.log(`added ${added}, patched ${PATCHED.length}, review dates renewed on ${Object.keys(RE).length} records (${need.length} term sets confirmed)`);
