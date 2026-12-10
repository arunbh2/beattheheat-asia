#!/usr/bin/env node
// Common Shade: writes the Evidence map batch data/evidence/inbox/2026-12-heat-orgs-3c.json from wave C's documents on
// cooling standards, one candidate per study or survey whose source passed the check (tools/source-gate.js passed()).
// Decrees, press releases, schedules, workshop reports and presentations are read on the cooling trap page only. Findings are written from the documents themselves and labelled by kind of result; each organisation's figures
// stay its own, never added up or compared.
//   node research/2026-12/heat-orgs-3c/apply.js
"use strict";
const fs = require("fs"), path = require("path");
const G = require("../../../tools/source-gate.js");
const T = require("./claims.js");
const R = (id, cycle, where, finding, limit, outcome, result_kind, transfer) => ({ id, cycle, where, finding, limit, outcome, result_kind, transfer });
const ROWS = [
  R("w3c-ieefa-bd", "cooling", "Bangladesh",
    "In a survey of 435 households, fewer than 2% used efficient brushless (BLDC) fans; an efficient fan cost BDT 5,000 to 6,300 against about BDT 2,000 for an ordinary one, and the report suggests finalising standards and labels for fans.",
    "A survey and modelled estimates of savings; the suggestion on standards is the report's own.", "efficient fans and their price", "participant-reported experience", "local"),
];
const candidates = ROWS.filter(r => G.passed(r.id)).map(r => { const s = T.source(r.id);
  return { id: r.id, decision: "accept", title: s.title, url: s.read || s.url, first_author: s.publisher, venue: s.kind, date: s.date || String(s.year || ""),
    review: { cycle: r.cycle, grade: "other", where: r.where, finding: r.finding, limit: r.limit, outcome: r.outcome, result_kind: r.result_kind, transfer: r.transfer } }; });
const out = { week: "2026-12-heat-orgs-3c", note: "Documents from the institutions that set cooling standards, read on the owner's request of 10 December 2026; sources checked in data/inbox/2026-12-heat-orgs-3c/; findings written from the documents themselves, each organisation's figures kept as its own; reviewed in a Claude Code session; merging the pull request is the sign-off. No expert has reviewed these entries.", candidates };
fs.writeFileSync(path.join(__dirname, "..", "..", "..", "data", "evidence", "inbox", "2026-12-heat-orgs-3c.json"), JSON.stringify(out, null, 1) + "\n");
console.log(`evidence map batch: ${candidates.length} of ${ROWS.length} documents (held: ${ROWS.filter(r => !G.passed(r.id)).map(r => r.id).join(", ") || "none"})`);
