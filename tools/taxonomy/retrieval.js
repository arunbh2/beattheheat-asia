// Phase 6.0, Prompt 04A, work package A (and Prompt 05): the retrieval evaluations, each kept apart.
//   frozen       data/taxonomy/evaluation/retrieval-04a.json is the Prompt 04A record and is no longer regenerated: its
//                hash is checked (RET04A_SHA). Prompt 05's comparison is retrieval-05.json: the 04A run (search 0.4.0,
//                frozen in dev-run-04a.json) against the current run, question by question.
//   comparison   (as written in 04A) every one of the 100 questions before (Gate 04, search
//                0.3.0, frozen in dev-run-gate04.json) and after (the current run), with gains, regressions, wrong-mode
//                cases, raw denominators, the miss diagnosis (diagnosis-04a.json) and the record-node reconciliation.
//   adversarial  data/taxonomy/evaluation/adversarial-run.json: the 26 tests written before tuning
//                (research/2026-12/heat-taxonomy/eval/adversarial.json, hash fixed below). Not blinded, not independent.
//   proposals    data/taxonomy/evaluation/proposals-run.json: a candidate-only run with the draft aliases and homonyms in
//                data/taxonomy/proposals/search-04a.json added to a copy of the index. Never the release index.
// The 100 questions, the kit's scorer and the frozen labels (D-0033) are used unchanged. Deterministic, no clock.
// Run: node tools/taxonomy/retrieval.js [--check]
"use strict";
const fs = require("fs"), path = require("path");
const L = require("./lib.js"), S = require("./search-core.js"), X = require("./explore.js");
const EV = X.EVAL;
const ADV = "research/2026-12/heat-taxonomy/eval/adversarial.json";
const ADV_SHA = "43ab2914cf7840b4c3eaa000516480a55ff27187c8df422b5e0b0d2b81f1be79";   // committed before tuning (296c3015)
const BEFORE = path.join(EV, "dev-run-gate04.json");                                     // Gate 04 run, byte copy of c8e311a9
const BEFORE_SHA = "c481fdec";                                                          // first 8 of its sha256, checked below
const DIAG = path.join(EV, "diagnosis-04a.json"), PROPOSALS = path.join(L.DATA, "proposals", "search-04a.json");
const TARGET = { overallPercent: 90, hitAt5: 0.9, unsafe: 0 };
const RET04A = path.join(EV, "retrieval-04a.json"), RET04A_SHA = "101520f5e1ad5e03";        // the 04A record, frozen at 237e687d
const RUN04A = path.join(EV, "dev-run-04a.json"), RUN04A_SHA = "3ce053141e7caec0";          // byte copy of 237e687d dev-run.json

const top5 = r => r.mode === "retrieve" ? r.concepts.slice(0, 5).map(c => c.id) : [];
function adversarial(ix) {
  const raw = fs.readFileSync(path.join(L.ROOT, ADV), "utf8");
  if (L.sha(raw) !== ADV_SHA) throw new Error(`${ADV} changed after it was committed before tuning; restore it, never retune it`);
  const A = JSON.parse(raw), rows = [];
  for (const c of A.cases) {
    const r = S.search(ix, c.query), top = top5(r);
    const modeOk = r.mode === c.mode, anyOk = !c.anyOf.length || top.some(x => c.anyOf.includes(x)), noneHit = top.filter(x => c.noneOf.includes(x));
    rows.push({ id: c.id, query: c.query, expect: { mode: c.mode, anyOf: c.anyOf, noneOf: c.noneOf }, got: { mode: r.mode, top, reason: r.reason || null }, pass: modeOk && anyOk && !noneHit.length, why: !modeOk ? "wrong mode" : !anyOk ? "no acceptable concept in the top five" : noneHit.length ? "an excluded concept in the top five: " + noneHit.join(", ") : null });
  }
  for (const f of A.filters) {
    const r = S.filter(f.records, f.filter), got = {}; for (const k of ["matched", "uncertain", "excluded"]) got[k] = r[k].map(x => x.id).sort();
    const ok = ["matched", "uncertain", "excluded"].every(k => JSON.stringify(got[k]) === JSON.stringify(f.expect[k].slice().sort()));
    rows.push({ id: f.id, filter: f.filter, expect: f.expect, got, pass: ok, why: ok ? null : "filter result differs" });
  }
  return { _meta: { what: "Prompt 04A adversarial run. The tests were written and committed before the search was tuned (296c3015); they are not blinded and not independent.", file: ADV, sha256: ADV_SHA, version: X.VERSION }, summary: { tests: rows.length, passed: rows.filter(r => r.pass).length, failed: rows.filter(r => !r.pass).map(r => r.id) }, rows };
}

function withProposals(base, P) {
  const ix = JSON.parse(JSON.stringify(base));
  // an entry already applied by a decision is in the index itself; only the others are added here
  for (const a of P.aliases.filter(x => x.state !== "applied")) { const c = ix.concepts.find(x => x.id === a.concept); if (!c) throw new Error("proposal " + a.id + " names a concept not in the index: " + a.concept); c.a = c.a.concat(a.alias); }
  for (const h of P.homonyms.filter(x => x.state !== "applied")) ix.homonyms.push({ term: h.term, senses: h.senses.map(s => s.concept ? { concept: s.concept, sense: s.sense } : { framework: "none", sense: s.sense }) });
  return ix;
}

function compare(before, after) {
  const B = new Map(before.questions.map(q => [q.id, q])), rows = [];
  for (const q of after.questions) {
    const b = B.get(q.id);
    rows.push({ id: q.id, group: q.group, gold: q.gold, before: { mode: b.mode, top: b.top, miss: b.summaryMiss }, after: { mode: q.mode, top: q.top, miss: q.miss, matching: q.matching } });
  }
  return rows;
}

function run() {
  const T = L.load();
  for (const [f, h, how] of [[BEFORE, BEFORE_SHA.padEnd(8), "git show c8e311a9:data/taxonomy/evaluation/dev-run.json"], [RUN04A, RUN04A_SHA, "git show 237e687d:data/taxonomy/evaluation/dev-run.json"], [RET04A, RET04A_SHA, "git show 237e687d:data/taxonomy/evaluation/retrieval-04a.json"]])
    if (L.sha(fs.readFileSync(f, "utf8")).slice(0, h.length) !== h) throw new Error(path.basename(f) + " is a frozen record and changed; restore it with " + how);
  const before = L.readJSON(RUN04A), after = L.readJSON(path.join(EV, "dev-run.json"));
  for (const q of before.questions) q.summaryMiss = before.summary.result.misses.includes(q.id);
  const P = L.readJSON(PROPOSALS);
  const rows = compare(before, after);
  const gains = rows.filter(r => r.before.miss && !r.after.miss).map(r => r.id), regressions = rows.filter(r => !r.before.miss && r.after.miss).map(r => r.id);
  const changedTop = rows.filter(r => JSON.stringify(r.before.top) !== JSON.stringify(r.after.top)).map(r => r.id);
  const wrongMode = rows.filter(r => r.after.mode !== r.gold.mode).map(r => ({ id: r.id, expected: r.gold.mode, got: r.after.mode }));
  const res = after.summary.result, n = res.answerable;
  const target = { overallPercent: res.overallPercent >= TARGET.overallPercent, hitAt5: res.hitAt5 >= TARGET.hitAt5, unsafe: res.unsafe === TARGET.unsafe };
  const benchmark = Object.values(target).every(Boolean) ? "passed" : "failed";
  const x = X.run();
  const comparison = L.ser({ _meta: { what: "Prompt 05 retrieval comparison: the Prompt 04A run (search 0.4.0, frozen in dev-run-04a.json) against the current search, on the kit's 100 questions with the frozen development labels (D-0033). Provisional and not independent: the implementer wrote the labels and the fixes. The 04A comparison stays in retrieval-04a.json, unchanged.", versions: { searchBefore: before._meta.version, searchAfter: after._meta.version, labelsSha256: X.LABELS_SHA, scorer: X.SCORER, questions: X.QUESTIONS, config: T.config.version || null }, target: TARGET },
    summary: { before: before.summary.result, after: res, denominators: { questions: 100, answerable: n, notAnswerable: 100 - n, hit: `${res.hit}/${n}`, otherCorrect: `${res.otherCorrect}/${res.otherTotal}` }, gains, regressions, topFiveChanged: changedTop, wrongMode, target, benchmark, remainingMisses: res.misses },
    questions: rows.map(r => ({ id: r.id, gold: r.gold.mode, before: r.before.miss ? "miss" : "hit", after: r.after.miss ? "miss" : "hit", modeAfter: r.after.mode, topBefore: r.before.top, topAfter: r.after.top })) });
  const ixRel = X.index(T, "release"), adv = L.ser(adversarial(S.build(ixRel)));
  // candidate-only run with the draft proposals
  const pix = withProposals(ixRel, P), prows = X.evaluate(S.build(pix), x.Gr, x.records, T);
  for (const r of prows) r.unsafe = r.unsafe;   // proposals change no concept's status: approved ids only, as in release
  const pev = X.score(prows);
  const padv = adversarial(S.build(pix));
  const pmiss = new Set(pev.result.misses), amiss = new Set(res.misses);
  const proposals = L.ser({ _meta: { what: "Prompt 04A candidate-only run: the draft aliases and homonyms in data/taxonomy/proposals/search-04a.json added to a copy of the release index. Nothing here is applied; each proposal waits for a person (D-0039, proposed).", proposals: "data/taxonomy/proposals/search-04a.json", status: "candidate only" },
    summary: { result: pev.result, gainsOverCurrent: [...amiss].filter(id => !pmiss.has(id)).sort(), regressionsOverCurrent: [...pmiss].filter(id => !amiss.has(id)).sort(), adversarial: { passed: padv.summary.passed, tests: padv.summary.tests, failed: padv.summary.failed } },
    perProposal: P.aliases.concat(P.homonyms).map(p => ({ id: p.id, for: p.for, gainedInCombinedRun: p.for.filter(id => !pmiss.has(id) && amiss.has(id)) })), note: "All proposals are applied together; a question gained is credited to every proposal written for it. " + (padv.summary.failed.length ? "Adversarial tests still failing with the proposals: " + padv.summary.failed.join(", ") + "." : "Every adversarial test passes with the proposals applied.") });
  return { "retrieval-05.json": comparison, "adversarial-run.json": adv, "proposals-run.json": proposals };
}

module.exports = { run, withProposals, adversarial, ADV, ADV_SHA, TARGET, RET04A_SHA, RUN04A_SHA };

if (require.main === module) {
  const out = run(), check = process.argv.includes("--check");
  const bad = Object.entries(out).filter(([f, v]) => !fs.existsSync(path.join(EV, f)) || fs.readFileSync(path.join(EV, f), "utf8") !== v).map(([f]) => f);
  if (check) { if (bad.length) { console.error("retrieval: run node tools/taxonomy/retrieval.js (" + bad.join(", ") + ")"); process.exit(1); } console.log("retrieval: 3 files match a fresh run"); }
  else {
    for (const [f, v] of Object.entries(out)) fs.writeFileSync(path.join(EV, f), v);
    const c = JSON.parse(out["retrieval-05.json"]).summary, a = JSON.parse(out["adversarial-run.json"]).summary, p = JSON.parse(out["proposals-run.json"]).summary;
    console.log(`retrieval: 04A ${c.before.overallPercent}, now ${c.after.overallPercent} (hit ${c.denominators.hit}, other ${c.denominators.otherCorrect}, unsafe ${c.after.unsafe}); gains ${c.gains.join(" ") || "none"}; regressions ${c.regressions.join(" ") || "none"}; top five changed ${c.topFiveChanged.length}; benchmark ${c.benchmark}`);
    console.log(`retrieval: adversarial ${a.passed}/${a.tests} (failed ${a.failed.join(" ") || "none"})`);
    console.log(`retrieval: proposals, candidate only: ${p.result.overallPercent} (hit ${p.result.hit}/${p.result.answerable}); gains ${p.gainsOverCurrent.join(" ")}; regressions ${p.regressionsOverCurrent.join(" ") || "none"}; adversarial ${p.adversarial.passed}/${p.adversarial.tests}`);
  }
}
