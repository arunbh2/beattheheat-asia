#!/usr/bin/env node
// Common Shade: writes the Evidence map batch data/evidence/inbox/2026-12-heat-orgs-3f.json from wave F's documents on
// the heat work of HERA (Heat Resilience Action), one candidate per evaluation, study or case study whose source passed
// the check (tools/source-gate.js passed()). Press releases, programme pages and tools are read on pages only. Findings
// are written from the documents themselves and labelled by kind of result; each organisation's figures stay its own.
//   node research/2026-12/heat-orgs-3f/apply.js
"use strict";
const fs = require("fs"), path = require("path");
const G = require("../../../tools/source-gate.js");
const T = require("./claims.js");
const R = (id, cycle, where, finding, limit, outcome, result_kind, transfer) => ({ id, cycle, where, finding, limit, outcome, result_kind, transfer });
const ROWS = [
  R("w3f-hera-eval", "poverty", "Gujarat and Rajasthan, India",
    "Compared 584 women in HERInsura (parametric heat insurance and direct cash support, built by HERA with SEWA) during the 2025 heat season with 438 women who received no heat-related financial help; fewer participants reported stopping mandatory household payments in extreme heat (8.7% against 14.9%), and most who received cash used it for heat-adaptation measures.",
    "A quasi-experimental case-control design at one point in time, mostly self-reported; published by HERA, whose programme it evaluates.", "income protection in heat", "participant-reported experience", "local"),
  R("w3f-cgap-sewa", "poverty", "Gujarat, Rajasthan and Maharashtra, India",
    "Traces SEWA's heat insurance through three phases: the 2024-25 season, co-designed and funded by SEWA and HERA, covered 50,000 women in 22 districts with payouts after two consecutive days of extreme heat, reaching around 92 percent of insured women; the programme then grew and led to SEWA's Climate Welfare Facility.",
    "A case study by CGAP drawing on programme records; not an impact evaluation.", "heat insurance for women informal workers", "author interpretation", "comparable"),
];
const candidates = ROWS.filter(r => G.passed(r.id)).map(r => { const s = T.source(r.id);
  return { id: r.id, decision: "accept", title: s.title, url: s.read || s.url, first_author: s.publisher, venue: s.kind, date: s.date || String(s.year || ""),
    review: { cycle: r.cycle, grade: "other", where: r.where, finding: r.finding, limit: r.limit, outcome: r.outcome, result_kind: r.result_kind, transfer: r.transfer } }; });
const out = { week: "2026-12-heat-orgs-3f", note: "Documents on the heat work of HERA (Heat Resilience Action, formerly Climate Resilience for All), read on the owner's request of 11 December 2026; sources checked in data/inbox/2026-12-heat-orgs-3f/; findings written from the documents themselves, each organisation's figures kept as its own; reviewed in a Claude Code session; merging the pull request is the sign-off. No expert has reviewed these entries.", candidates };
fs.writeFileSync(path.join(__dirname, "..", "..", "..", "data", "evidence", "inbox", "2026-12-heat-orgs-3f.json"), JSON.stringify(out, null, 1) + "\n");
console.log(`evidence map batch: ${candidates.length} of ${ROWS.length} documents (held: ${ROWS.filter(r => !G.passed(r.id)).map(r => r.id).join(", ") || "none"})`);
