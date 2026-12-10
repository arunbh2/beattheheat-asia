#!/usr/bin/env node
// Phase 4 of briefs/csr-100x-prompt.md: Signals records for changes to the company giving (CSR) rules read on
// /understand/csr/, under the topic "csr". Every record names a staged source and terms verify-sources.yml found
// there (batch 2026-12-csr-heat); a record whose terms were not all found is refused, and nothing is written.
// CSR rules do not name heat, so each record's heat relevance is "interpreted", with a note. Run
// node tools/signals-sync.js afterwards.
//   node research/2026-12/csr-100x/signals.js
"use strict";
const fs = require("fs"), path = require("path");
const ROOT = path.join(__dirname, "..", "..", ".."), G = require("../../../tools/source-gate.js");
const F = path.join(ROOT, "data", "site", "signals.json"), S = JSON.parse(fs.readFileSync(F, "utf8"));
const REVIEW = { reviewed: "2026-12-10", due: "2027-03-10" };
const src = (sid, type = "original", key = "src") => { const s = G.get(sid); return { id: key, type, label: `${s.publisher}, ${s.title}`, url: s.url, _sid: sid }; };
const ev = (key, establishes, terms) => ({ source: key, establishes, terms });
const interp = note => ({ basis: "interpreted", note });
const R = [];
const add = r => R.push(Object.assign({ group: "year", review: REVIEW, topics: ["csr"] }, r));

add({ id: "sig-bd-bank-csr-budget-2025", kind: "commitment", date: "2025-09", title: "Bangladesh Bank asks lenders for an annual CSR budget",
  summary: "Bangladesh Bank asked banks and financial institutions to submit their annual CSR budget to it, by February, news reports record. The rule shapes when a heat proposal to a bank's CSR desk can be planned in.",
  who: "Bangladesh Bank", places: ["bangladesh"], levers: ["heatcash"], where: "Bangladesh",
  next: "Effective with each year's February budget: watch whether heat or disaster preparedness appears in the budgets banks report.",
  relevance: interp("The budget rule shapes when CSR money for heat protection can be planned; the reports do not name heat."), read: "/understand/csr/#c-bd",
  sources: [src("csr-bd-unb-budget", "secondary", "unb"), src("csr-bd-ds-feb", "secondary", "ds")],
  deliverables: [{ id: "d-budget", what: "An annual CSR budget filed with Bangladesh Bank by February", type: "rule",
    milestones: [{ id: "m-adopted", step: "adopted", date: "2025-09", note: "Instruction to banks and financial institutions reported", evidence: [ev("unb", "The report records the instruction to submit an annual CSR budget.", ["CSR", "budget", "February", "Bangladesh Bank"]), ev("ds", "A second report records the same instruction.", ["CSR", "budget", "February", "Bangladesh Bank"])] }],
    unknown: ["How much of the budgets goes to heat or disaster preparedness: not found in the sources checked"], next: "Budgets filed and reported." }] });

add({ id: "sig-np-csr-centralise-2026", kind: "commitment", date: "2026-05", title: "Nepal's plan to pool CSR funds meets opposition",
  summary: "In May 2026, Nepal's private sector opposed a government plan to centralise CSR funds, a news report records. Where the money is pooled decides who a heat proposal is written for: each company, or a government fund.",
  who: "Government of Nepal", places: ["nepal"], levers: ["heatcash"], where: "Nepal",
  next: "Announced and contested: watch whether a rule or budget instrument pools CSR funds, and what it lists as eligible.",
  relevance: interp("Pooling would change who decides on CSR spending, heat protection included; the report does not name heat."), read: "/understand/csr/#c-np",
  sources: [src("csr-np-central-2026", "secondary")],
  deliverables: [{ id: "d-pool", what: "A government plan to centralise CSR funds", type: "funding",
    milestones: [{ id: "m-announced", step: "announced", date: "2026-05", note: "Plan reported, with the private sector's opposition", evidence: [ev("src", "The report records the plan and the opposition to it.", ["CSR", "centralise", "government", "private sector"])] }],
    unknown: ["Whether the plan was adopted: not found in the sources checked"], next: "A decision on the plan." }] });

add({ id: "sig-ph-sec-csr-reporting-2025", kind: "commitment", date: "2025-12", title: "The Philippines' SEC tightens CSR reporting",
  summary: "In December 2025, the Philippines' Securities and Exchange Commission tightened its CSR reporting rules by memorandum circular, a news report records. Reporting rules decide what a listed company tells the public about its community work.",
  who: "Securities and Exchange Commission, Philippines", places: ["philippines"], levers: ["heatcash"], where: "Philippines",
  next: "Adopted: watch whether companies' CSR reports name heat protection for workers or communities.",
  relevance: interp("CSR reports are where company work on heat protection would become visible; the report does not name heat."), read: "/understand/csr/#c-ph",
  sources: [src("csr-ph-tribune", "secondary")],
  deliverables: [{ id: "d-reporting", what: "Tighter CSR reporting rules for companies the SEC regulates", type: "rule",
    milestones: [{ id: "m-adopted", step: "adopted", date: "2025-12", note: "Memorandum circular reported", evidence: [ev("src", "The report records the tightened CSR reporting rules.", ["CSR", "SEC", "reporting", "Memorandum Circular"])] }],
    unknown: ["Whether reports under the rules name heat: not found in the sources checked"], next: "First reports under the rules." }] });

const problems = [];
for (const r of R) {
  const bykey = Object.fromEntries(r.sources.map(s => [s.id, s._sid]));
  (r.deliverables || []).flatMap(d => d.milestones.flatMap(m => m.evidence.map(e => [e.source, e.terms]))).forEach(([k, t]) => { if (!G.found(bykey[k], t)) problems.push(`${r.id}: terms not all found on ${bykey[k]}`); });
  r.sources.forEach(s => delete s._sid);
}
if (problems.length) { console.error("Nothing written:\n- " + problems.join("\n- ")); process.exit(1); }
let added = 0, updated = 0;
for (const r of R) { const i = S.signals.findIndex(x => x.id === r.id); if (i >= 0) { S.signals[i] = r; updated++; } else { S.signals.push(r); added++; } }
fs.writeFileSync(F, JSON.stringify(S, null, 1) + "\n");
console.log(`added ${added}, updated ${updated} records under the topic "csr"`);
