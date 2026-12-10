#!/usr/bin/env node
// Common Shade: writes the Evidence map batch data/evidence/inbox/2026-12-heat-orgs-2.json from the second set of
// organisations' documents on extreme heat, one candidate per document whose source passed the check
// (tools/source-gate.js passed()). Findings are written from the documents themselves and labelled by kind of result;
// each organisation's figures stay its own, never added up or compared.
//   node research/2026-12/heat-orgs-2/apply.js
"use strict";
const fs = require("fs"), path = require("path");
const G = require("../../../tools/source-gate.js");
const T = require("./claims.js");
const R = (id, cycle, where, finding, limit, outcome, result_kind, transfer) => ({ id, cycle, where, finding, limit, outcome, result_kind, transfer });
const ROWS = [
  R("h2-gli-six", "poverty", "Dhaka region, Bangladesh (eight apparel factories and three dozen workers' homes)",
    "A year-long study found a seven-month heat stress season in 2025, factory heat stress consistently above the outdoor reading, and workers in cutting and ironing or finishing sections spending all their working time in the hottest months in the caution, high and severe zones; it estimates one factory lost about 4.1 percent of annual revenue to heat stress and that cooling investments pay back in one to four years on average.",
    "A report summary; the revenue and payback figures are the researchers' estimates, and no health outcome was measured.", "heat stress in garment factories and its cost", "measured result", "local"),
  R("h2-gli-news", "poverty", "Dhaka region, Bangladesh (garment workers' homes)",
    "Most workers also faced rising heat stress at home, limiting recovery, and surveyed workers reported borrowing money, pawning belongings or cutting spending to afford fans, electricity and healthcare in the hottest months.",
    "A university news report on the study; survey responses as reported.", "heat at home and household costs", "participant-reported experience", "local"),
  R("h2-cdri-power", "energywater", "India (power sector)",
    "Extreme heat raises electricity demand, especially for cooling, cuts transmission and distribution capacity and causes faults, and lowers generation efficiency in thermal, solar and wind plants; distribution company deficits, put at ₹6.48 lakh crore, hold back resilience investment.",
    "The summary page of a scoping note; the note's own analysis is not reproduced here.", "heat and power system reliability", "author interpretation", "local"),
  R("h2-clasp-ac26", "cooling", "India",
    "Air conditioner ownership is put at about 13 percent of homes, against an average price of about ₹35,000 and a median household income of about ₹14,000 a month; cooling appliances are among the largest contributors to peak demand, which peaks for a few hours a year; the minimum efficiency requirement rises from 2028.",
    "An interview with CLASP's India programme; figures are CLASP's own.", "cooling access and efficiency", "author interpretation", "local"),
  R("h2-clasp-gap", "cooling", "India, Indonesia and Nigeria",
    "Modelling of doubled efficiency for fans, refrigerators and room air conditioners by 2030 finds lower lifetime costs, wider access and more than 420,000 premature deaths avoided by 2050 in the three countries.",
    "A modelled scenario in a preprint; not a measurement, and the access and health figures depend on its assumptions.", "efficient cooling appliances and access", "modelled result", "comparable"),
  R("h2-cil-health", "clinic", "Global, with country projections (Pakistan among them)",
    "Projects temperature-related mortality in 2050, with deaths rising in hotter, lower-income regions; Pakistan is projected to see a net increase of 51 deaths per 100,000 people by 2050.",
    "Modelled projections under the report's own assumptions about adaptation and income; not observed deaths.", "temperature-related mortality projections", "modelled result", "global"),
  R("h2-cdri-nepal", "invisible", "Kathmandu Valley, Nepal",
    "A fellowship project reads heatwave patterns from satellite land surface temperature for 2003 to 2020 and estimates the cooling from urban parks, ponds and forests with machine learning.",
    "A project summary; land surface temperature is not the air temperature people feel.", "urban green and blue cooling", "modelled result", "local"),
];
const candidates = ROWS.filter(r => G.passed(r.id)).map(r => { const s = T.source(r.id);
  return { id: r.id, decision: "accept", title: s.title, url: s.read || s.url, first_author: s.publisher, venue: s.kind, date: s.date || String(s.year),
    review: { cycle: r.cycle, grade: "other", where: r.where, finding: r.finding, limit: r.limit, outcome: r.outcome, result_kind: r.result_kind, transfer: r.transfer } }; });
const out = { week: "2026-12-heat-orgs-2", note: "Documents on extreme heat by Cornell ILR's Global Labor Institute, CDRI, CLASP and Climate Impact Lab, read on the owner's request of 10 December 2026; sources checked in data/inbox/2026-12-heat-orgs-2/; findings written from the documents themselves, each organisation's figures kept as its own; reviewed in a Claude Code session; merging the pull request is the sign-off. No expert has reviewed these entries.", candidates };
fs.writeFileSync(path.join(__dirname, "..", "..", "..", "data", "evidence", "inbox", "2026-12-heat-orgs-2.json"), JSON.stringify(out, null, 1) + "\n");
console.log(`evidence map batch: ${candidates.length} of ${ROWS.length} documents (held: ${ROWS.filter(r => !G.passed(r.id)).map(r => r.id).join(", ") || "none"})`);
