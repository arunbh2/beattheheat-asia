#!/usr/bin/env node
// Writes, for sources that passed the check only: the Evidence map batch data/evidence/inbox/2026-12-urban-heat-originals.json
// (a reading of heat action plans and a household survey analysis) and one open question on the learning agenda
// (data/site/learning.json), which rests on the search in search-log.json. A rerun changes nothing.
//   node research/2026-12/urban-heat-originals/apply.js
"use strict";
const fs = require("fs"), path = require("path"), ROOT = path.join(__dirname, "..", "..", "..");
const G = require("../../../tools/source-gate.js"), T = require("./claims.js"), DATE = "2026-12-29", BATCH = "2026-12-urban-heat-originals";
const passed = id => { const n = T.termsBySource()[id]; return !!n && G.found(id, n); };
const ROWS = [
  { id: "uh-ghhin-plans", cycle: "reactive", author: "Global Heat Health Information Network", grade: "other", where: "Australia, Canada, France, India, the United Kingdom and the United States", sample_size: "plans from six countries; twelve countries were considered", finding: "Read against nine criteria, the plans were strongest on warnings and short-term response; funding, long-term adaptation and use of health records to improve warnings were less developed.", limit: "Reads what published plans say, not what was carried out or whether fewer people fell ill. No public plan was identified for the other six countries at the time.", outcome: "content of heat action plans", result_kind: "author interpretation", transfer: "comparable" },
  { id: "uh-fao-unjust", cycle: "poverty", author: "FAO", grade: "other", where: "Rural areas of 24 low- and middle-income countries", sample_size: "109,341 rural households", effect_size: "5% of income for poor households, relative to better-off ones; 8% for households headed by women, relative to those headed by men", finding: "In an average year, heat stress was linked to a larger loss of income in poor rural households and in those headed by women.", limit: "Rural homes only, so it does not describe cities. The figures compare groups; they are not a total loss, and they come from surveys joined to climate records.", outcome: "household income", result_kind: "observational association", transfer: "global" },
];
const out = path.join(ROOT, "data", "evidence", "inbox", `${BATCH}.json`);
const candidates = ROWS.filter(r => passed(r.id)).map(r => { const s = T.source(r.id), { id, author, ...rest } = r;
  return { id, decision: "accept", title: s.title, url: s.url, first_author: author, venue: s.publisher === author ? "" : s.publisher, date: String(s.year), review: rest }; });
fs.writeFileSync(out, JSON.stringify({ week: BATCH, note: `Reports found while reading original publications on urban heat (research/2026-12/urban-heat-originals/); sources checked in data/inbox/${BATCH}/; reviewed in a Claude Code session; merging the pull request is the sign-off. No expert has reviewed these entries.`, candidates }, null, 1) + "\n");
const NEW = { id: "q-warning-results-elsewhere", loop: "reactive", status: "open",
  history: [{ date: DATE, status: "open", note: "Opened on the learning agenda, after a search of Europe PMC titles and abstracts for evaluations of heat plans and warnings" }],
  q: "What do heat plans and warnings change for people in Africa, the Middle East and Latin America?",
  have: "In that search, no study from these regions measured what a plan or a warning changed in deaths or illness. A 2022 review of evaluations and a 2026 report on G20 and BRICS countries both name evaluation in low- and middle-income countries as a gap. The search read English-language records only, so studies it did not reach may exist.",
  could: "Compare illness, ambulance calls and deaths on hot days with and without a warning in one city, using records that a health department already keeps.",
  scale: "Illustrative: one city, three to five hot seasons of existing records" };
const lf = path.join(ROOT, "data", "site", "learning.json"), raw = fs.readFileSync(lf, "utf8"), J = JSON.parse(raw), Q = J.questions || J; let done = "no change";
if (["uh-samrc-brics"].every(passed) && G.passed("p63-ev-review") && !Q.some(x => x.id === NEW.id)) {
  const last = raw.lastIndexOf("}", raw.lastIndexOf("]")), text = raw.slice(0, last + 1) + ",\n  " + JSON.stringify(NEW) + raw.slice(last + 1);
  JSON.parse(text); fs.writeFileSync(lf, text); done = NEW.id; }
console.log(`evidence map: ${candidates.length} of ${ROWS.length}; learning: ${done}`);
