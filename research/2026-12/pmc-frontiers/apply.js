#!/usr/bin/env node
// Writes the scan's findings into the site's canonical records, once the content check has run:
//  1. data/evidence/inbox/2026-12-pmc-frontiers.json: a named review batch for the Evidence map. A study is accepted
//     only when its staged source passed (tools/source-gate.js); otherwise it stays pending with the reason.
//  2. data/site/learning.json: dated "advanced" steps on open questions this scan moves, and trials under way. Each
//     step names a passed source; a step already recorded is not added twice.
// Re-running is safe. Merging the pull request is the sign-off (data/evidence/README.md).
"use strict";
const fs = require("fs"), path = require("path");
const ROOT = path.join(__dirname, "..", "..", "..");
const G = require(path.join(ROOT, "tools", "source-gate.js"));
const { S, PMC } = require("./studies.js");
const DATE = "2026-11-30";

const grade = s => s.result === "modelled result" ? "model" : "peer";
const cands = S.filter(s => !s.ongoing).map(s => {
  const ok = G.passed(s.source);
  return { id: s.source, decision: ok ? "accept" : "pending", title: s.title, url: PMC(s.pmcid), first_author: s.by, venue: s.journal, date: String(s.year),
    review: ok ? { cycle: s.cycles.join(","), grade: grade(s), where: s.place, sample_size: s.sample, effect_size: /CI|rose|fold|%/.test(s.uncertainty) ? s.uncertainty : "",
      finding: s.finding, limit: s.limits, outcome: s.outcomes.join(", "), result_kind: s.result, transfer: s.transfer }
      : { note: `waiting for the content check of ${s.source} (verify-sources.yml, 2026-12-pmc-frontiers)` } };
});
const inbox = path.join(ROOT, "data", "evidence", "inbox", "2026-12-pmc-frontiers.json");
fs.writeFileSync(inbox, JSON.stringify({ week: "2026-12-pmc-frontiers", note: "Studies from the November 2026 PMC and Frontiers targeted evidence scan (research/2026-12/pmc-frontiers/), each read in full and checked in data/inbox/2026-12-pmc-frontiers; reviewed in a Claude Code session; merging the pull request is the sign-off. No expert has reviewed these entries.", candidates: cands }, null, 1) + "\n");

// learning agenda: what this scan moves, never answers
const STEPS = [
  ["q-clinic-load", "advanced", ["pf-heat-ed-karachi", "pf-cccp-ap"], "Training studies in Karachi emergency departments and an Andhra Pradesh district found staff recognised heat illness more often afterwards; neither measured fewer severe cases (PMC and Frontiers scan)"],
  ["q-kidney-persist", "advanced", ["pf-thai-kidney", "pf-ckdu-against"], "A Thai cohort linked prolonged self-reported heat at work with later kidney disease in men, while a review argues the case for heat as a cause is still thin; the question stays open (PMC and Frontiers scan)"],
  ["q-pregnancy-heat", "advanced", ["pf-thatta-nutrition"], "In Thatta, Pakistan, heat-linked growth restriction was partly weaker among women given nutrition supplements before pregnancy, a first sign that nutrition can be part of protection (PMC and Frontiers scan)"],
  ["q-heat-ipv", "advanced", ["pf-ipv-drought-heat"], "Across 42 low- and middle-income countries, drought and extreme heat were associated with more reported partner violence; why, and what lowers it, is still untested (PMC and Frontiers scan)"],
];
const UNDER = [["q-cooling-package", "pf-shapes-protocol", "A cluster randomised trial in urban Pakistan (SHAPES) is testing education with reflective paint, shade, ventilation and power against heat illness and indoor heat; results are not yet published."]];
// learning.json is hand-formatted (one line per field): edit it as text so the rest of the file stays as it is
const lf = path.join(ROOT, "data", "site", "learning.json");
let T = fs.readFileSync(lf, "utf8"), added = 0;
const J = o => JSON.stringify(o).replace(/":/g, '": ').replace(/,"/g, ', "').replace(/^\{/, "{ ").replace(/\}$/, " }");
const block = qid => { const a = T.indexOf(`{ "id": "${qid}",`); if (a < 0) throw new Error(`no question ${qid}`); const b = T.indexOf('\n  { "id": ', a + 1); return [a, b < 0 ? T.length : b]; };
for (const [qid, status, srcs, note] of STEPS) {
  if (!srcs.every(G.passed)) { console.log(`  held: ${qid} (source not passed yet)`); continue; }
  const [a, b] = block(qid); let q = T.slice(a, b);
  if (q.includes(JSON.stringify(note))) continue;
  q = q.replace(/("status": )"[a-z]+"/, `$1"${status}"`).replace(/("history": \[.*)\]\,/, (m, h) => `${h}, ${J({ date: DATE, status, note, records: srcs })}],`);
  T = T.slice(0, a) + q + T.slice(b); added++;
}
for (const [qid, src, text] of UNDER) {
  if (!G.passed(src)) { console.log(`  held: ${qid} under way (source not passed yet)`); continue; }
  const s = G.get(src), sid = PMC(S.find(x => x.source === src).pmcid), entry = J({ since: DATE, text, source: [`${s.publisher}: ${s.title}, ${s.year}`, sid] });
  const [a, b] = block(qid); let q = T.slice(a, b);
  if (q.includes(sid)) continue;
  q = /"underway": \[/.test(q) ? q.replace(/("underway": \[.*)\]\,/, (m, u) => `${u}, ${entry}],`) : q.replace(/("history": \[.*\],)/, `$1\n    "underway": [${entry}],`);
  T = T.slice(0, a) + q + T.slice(b); added++;
}
JSON.parse(T); fs.writeFileSync(lf, T);
console.log(`evidence map batch: ${cands.filter(c => c.decision === "accept").length} accepted, ${cands.filter(c => c.decision === "pending").length} pending; learning agenda: ${added} steps added`);
