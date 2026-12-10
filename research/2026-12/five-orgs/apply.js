#!/usr/bin/env node
// Common Shade: writes the Evidence map batch data/evidence/inbox/2026-12-five-orgs-heat.json from the five
// organisations' documents on extreme heat, one candidate per document whose source passed the check
// (tools/source-gate.js passed()). Findings are written from the documents themselves and labelled by kind of result;
// each organisation's figures stay its own (D4 in briefs/five-organisations-heat-prompt.md), never added up or compared.
//   node research/2026-12/five-orgs/apply.js
"use strict";
const fs = require("fs"), path = require("path");
const G = require("../../../tools/source-gate.js");
const T = require("./claims.js");
const R = (id, cycle, where, finding, limit, outcome, result_kind, transfer) => ({ id, cycle, where, finding, limit, outcome, result_kind, transfer });
const ROWS = [
  R("fo-ceew-hri", "invisible", "India, all 734 districts",
    "A district heat risk index from 35 open-data indicators places 417 of 734 districts at high or very high risk; over 2012 to 2022, nearly 70 percent of districts gained five or more very warm nights a summer against about 28 percent gaining five or more very hot days; of 15 public state and union territory heat action plans, only 2 had a heat risk and vulnerability assessment.",
    "CEEW's own index from open data, without state government data; its authors note state findings are still to be ground-truthed.", "district heat risk and warming nights", "modelled result", "local"),
  R("fo-ceew-lwh", "invisible", "India",
    "A country synthesis for the GHHIN South Asia Hub records about 71,880 suspected heatstroke cases and 381 heatstroke deaths under national surveillance from 2021 to 2024, reads them as serious underestimates, and records heatwaves declared a nationally notified natural disaster in August 2026.",
    "A synthesis of other studies and official records, not new measurement.", "heat-health risk and India's response", "author interpretation", "local"),
  R("fo-wrii-surat", "poverty", "Surat, India (textile processing units)",
    "Preliminary measurements in four textile processing units in June 2025 found indoor temperatures of 26 to 40 °C and humidity of 30 to 99 percent; units reported summer absenteeism rising to 35 percent.",
    "Preliminary measurements in four units and what units reported; not a study of health outcomes.", "humid heat in small factories", "measured result", "local"),
  R("fo-wrii-riders", "poverty", "Delhi, India (delivery workers)",
    "Delivery riders described peak hours falling in the hottest part of the day, phones overheating and apps freezing, and penalties for heat-caused delays.",
    "Conversations with workers reported in a commentary; not a survey.", "heat and platform delivery work", "participant-reported experience", "local"),
  R("fo-wrii-mp", "invisible", "Five cities in Madhya Pradesh, India",
    "Extreme heat stress persists about 5 to 7 hours a day across the five cities; in Bhopal, sparsely shaded, densely built informal settlements run 4 to 6 °C hotter than nearby residential areas.",
    "A commentary on WRI India's own assessment; methods are described elsewhere.", "where heat lands within cities", "modelled result", "local"),
  R("fo-wri-ccl-release", "cooling", "Over 25 cities on five continents, including Bhopal, Gwalior, Indore, Jabalpur and Jakarta",
    "Launches a free, open-source platform that maps heat risk block by block from open data and models cooling from trees, shade structures and cool roofs; reports examples from elsewhere, such as Atlanta's 2025 cool roof ordinance, expected to lower citywide temperatures by 1.4 °C.",
    "WRI's own release; cooling figures are modelled projections, and examples outside Asia are learning from elsewhere.", "block-level heat mapping and cooling options", "modelled result", "global"),
];
const candidates = ROWS.filter(r => G.passed(r.id)).map(r => { const s = T.source(r.id);
  return { id: r.id, decision: "accept", title: s.title, url: s.read || s.url, first_author: s.publisher, venue: s.kind, date: s.date || String(s.year),
    review: { cycle: r.cycle, grade: "other", where: r.where, finding: r.finding, limit: r.limit, outcome: r.outcome, result_kind: r.result_kind, transfer: r.transfer } }; });
const out = { week: "2026-12-five-orgs-heat", note: "Documents on extreme heat by CEEW (with the GHHIN South Asia Hub it hosts), WRI and WRI India, read on the owner's request of 10 December 2026; sources checked in data/inbox/2026-12-five-orgs-heat/; findings written from the documents themselves, each organisation's figures kept as its own; reviewed in a Claude Code session; merging the pull request is the sign-off. No expert has reviewed these entries.", candidates };
fs.writeFileSync(path.join(__dirname, "..", "..", "..", "data", "evidence", "inbox", "2026-12-five-orgs-heat.json"), JSON.stringify(out, null, 1) + "\n");
console.log(`evidence map batch: ${candidates.length} of ${ROWS.length} documents (held: ${ROWS.filter(r => !G.passed(r.id)).map(r => r.id).join(", ") || "none"})`);
