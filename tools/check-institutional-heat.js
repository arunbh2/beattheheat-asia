#!/usr/bin/env node
// Common Shade: checks the institutional heat research (batch data/inbox/2026-12-institutional-heat) and the optional
// "Check a heat investment" in Plan a response.
//   1. The registry: every body citation in the two occurrence ledgers resolves to a printed entry; staged ids are unique;
//      each printed entry belongs to exactly one canonical work (no double counting); a work cited by two reports is one row;
//      entries that cannot be staged (an unpublished analysis, a statement) are never staged.
//   2. The gate: a line or record shows only when found(source, terms) does; a page that opened without the terms shows
//      nothing; targets and expectations carry their label and are never written as results; money is never summed.
//   3. Institutions: classes A to D only; a record outside heat work is never counted; a partner with no funder confirmed is
//      not class A or B; the earlier technical assistance stays a separate record.
//   4. The plan module: answers cleaned and escaped, a round trip keeps the check, other plan fields are untouched, gaps are
//      described (never scored), the note names where each question comes from; fixtures A to D.
//   5. The pages: Plan a response carries the data and the script once; the money card labels targets; /sources/ has the
//      group; llms-full.txt has the section; a second build changes nothing; voice.
"use strict";
const fs = require("fs"), path = require("path");
const ROOT = path.join(__dirname, ".."), read = f => fs.readFileSync(path.join(ROOT, f), "utf8"), has = f => fs.existsSync(path.join(ROOT, f));
let bad = 0; const ok = (c, m) => { console.log(c ? "  ok  " : "  FAIL", m); if (!c) bad++; };
const T = require("./institutional-heat-text.js"), B = require("./build-institutional-heat.js"), G = require("./source-gate.js");
const C = require("../plan/invest-check.js");
const DIR = "research/2026-12/institutional-heat", rj = f => JSON.parse(read(`${DIR}/${f}`));
const REFS = { ta: rj("refs-ta.json"), wp: rj("refs-wp.json"), bh: rj("refs-bh.json") };

// ---- 1. the registry ----
for (const d of ["wp", "bh"]) {
  const L = rj(`ledger-${d}.json`).occurrences, ns = new Set(REFS[d].map(r => r.n));
  ok(L.every(o => !o.ref || ns.has(o.ref)), `every resolved body citation in the ${d} ledger points to a printed entry (no orphan references)`);
}
const SRC = JSON.parse(read("data/inbox/2026-12-institutional-heat/sources.json")), ids = SRC.map(s => s.id);
ok(new Set(ids).size === ids.length, "staged ids are unique in the batch");
const staged = Object.values(REFS).flat().map(r => r.staged).filter(Boolean);
ok(new Set(staged).size === staged.length && staged.every(id => ids.includes(id)), "each staged reference id is staged once, and every one is in the batch");
ok(Object.values(REFS).flat().every(r => !(r.staged && r.reuse)), "an entry is either staged or reuses an earlier id, never both");
ok(REFS.ta.filter(r => /unpublished|statement/i.test(r.kind || "")).every(r => !r.staged && !r.reuse), "an unpublished analysis or a statement is never staged as a source (an unsupported secondary citation)");
const W = rj("works.json"), place = {};
W.works.forEach(w => Object.entries(w.in).forEach(([d, ns]) => ns.forEach(n => { const k = d + ":" + n; place[k] = (place[k] || 0) + 1; })));
const printed = Object.entries(REFS).flatMap(([d, rs]) => rs.map(r => d + ":" + r.n));
ok(printed.every(k => place[k] === 1) && Object.keys(place).length === printed.length, "every printed entry belongs to exactly one canonical work (no double counting)");
const shared = W.works.filter(w => Object.keys(w.in).length >= 2);
ok(shared.length > 0 && shared.every(w => W.works.filter(x => x.work === w.work).length === 1), "a study cited by two reports is one work, listed once with both reports");
ok(W.totals.works === W.works.length && Object.values(W.totals.status).reduce((a, b) => a + b, 0) === W.works.length, "the totals in works.json are counted from its rows");

// ---- 2. the gate ----
const mirror = (rec, terms) => !!(rec && (rec.opened || rec.ok) && terms.length && terms.every(t => rec.terms[t] === true));
const lines = B.lines();
ok(lines.every(l => l.shown === mirror(G.get(l.s), l.t)), "a line shows exactly when its source opened and every term it rests on was found");
ok(!mirror({ opened: true, ok: false, terms: { "extreme heat": false } }, ["extreme heat"]), "negative fixture: a page that answered 200 with unrelated text shows nothing");
ok(!mirror(null, ["anything"]) && !mirror({ opened: true, terms: {} }, []), "negative fixture: an unstaged source, or a line with no terms, never shows");
const isTarget = l => /\btargets?\b|expected outcome|expects/i.test(l.text);
ok(lines.filter(l => l.doc === "ta" || l.doc === "t57").filter(l => /targets? (for|include)|expected outcome/i.test(l.text)).every(l => l.label), "targets and expectations in a project document carry their label (Target for 2027, Expected by 2028)");
ok(!lines.some(l => /\b(achieved|trained|delivered|completed|reached) (at least|\d)/i.test(l.text)), "no line writes a target as a result (partial gender data stays a target)");
ok(lines.filter(l => l.doc === "bh" && /projection|work capacity/i.test(l.text)).every(l => l.label), "Beating the Heat's projections keep their 2022 label and its labour figures are a modelled potential, not wages lost");
ok(!lines.some(l => /wages? lost|income lost/i.test(l.text) && l.doc === "bh" && !/not wages/i.test(l.text)), "potential labour hours are never turned into wages lost");
ok(lines.find(l => l.k === "ta-indirect").text.includes("not published") && /could not be read/.test(lines.find(l => l.k === "ta-indirect").text), "the unpublished analysis behind a figure is named as unpublished, its method unread, and its figure not repeated");
ok(!/61\s?%/.test(lines.map(l => l.text).join(" ")), "the figure from the unpublished analysis is not repeated");

// ---- 3. institutions ----
const INS = B.institutions();
ok(INS.every(x => "ABCD".includes(x.cls) && T.CLASS[x.cls]), "every institutional record has a class from A to D");
ok(["ADB", "AFD", "FCDO", "BII", "DFAT"].every(i => INS.some(x => x.inst === i)), "all five institutions have records (fixture D: BII, AFD, FCDO and DFAT links)");
ok(INS.filter(x => x.cls === "D").every(x => /not counted/i.test(x.text)), "negative fixture: a record outside the institution's heat work says it is not counted");
ok(INS.filter(x => /no heat-specific/i.test(x.text)).every(x => x.cls === "C" || x.cls === "D"), "negative fixture: a partner programme with no heat-specific work confirmed is not class A or B");
ok(!INS.concat(lines).some(x => /\b(total|combined|altogether|in all)\b[^.]*\b(US\$|USD|EUR|GBP|AUD|€|£)/i.test(x.text)), "money is never added up across records");
ok(lines.some(l => l.k === "t57-what") && lines.some(l => l.k === "t57-page") && INS.filter(x => x.k === "adb-57051").length === 1 && INS.filter(x => x.k === "adb-59391").length === 1, "negative fixture: the earlier technical assistance and its later project page stay separate records, never merged with 59391-001");

// ---- 4. the plan module ----
const D = B.planData();
const lever = "shademarkets";
const A = C.clean({ leverId: lever, sector: "agriculture", keep: "The vegetable market in Akola stays open with shade and water between noon and 4 pm", chain: { alert: "record", received: "assumed", understood: "unknown", able: "assumed", service: "unknown", extra: "x" },
  chainNote: "Traders hear the warning late", design: { whose: "Women traders' association", changed: "Shade covers the fish stalls", decides: "Market committee" }, hold: { who: "Ward office", budget: "Market fee income", fail: "<script>alert(1)</script>" }, junk: 1, on: "2026-12-14" }, D.sectors.map(s => s.id));
ok(A && !("junk" in A) && !("extra" in A.chain) && A.chain.alert === "record", "fixture A (Akola market): unknown fields are dropped and states come only from the list");
ok(JSON.stringify(C.clean(JSON.parse(JSON.stringify(A)), D.sectors.map(s => s.id))) === JSON.stringify(A), "a saved check reopens unchanged (round trip through JSON)");
const html = C.noteHTML(D, [{ c: A, title: "Shade <b>markets</b>" }], "Akola");
ok(!html.includes("<script>") && html.includes("&lt;script&gt;") && html.includes("Shade &lt;b&gt;markets&lt;/b&gt;"), "every answer and title is escaped in the note");
const txt = C.noteText(D, [{ c: A, title: "Shade markets" }]);
ok(txt.includes("Women traders' association") && txt.includes("Ward office") && txt.includes(D.words.targets), "the note says whose input changed the design and who keeps it working, and that a target is not a result");
const g = C.gaps(C.clean({ leverId: lever }, []));
ok(g.includes("chain:alert") && g.includes("what needs to keep working") && !g.some(x => /\d+%|score/i.test(x)), "negative fixture: a missing local trigger is an open gap, described, never scored");
ok(C.clean({ leverId: "bad id!" }) === null && C.cleanAll([A, A, null, 5]).length === 1, "a check without a valid action is refused, and one check per action is kept");
ok(C.clean({ leverId: lever, keep: "x".repeat(900) }).keep.length === C.LIMIT, "every answer is cut to its limit");
const hl = D.lines;
const H = C.clean({ leverId: "clinics", sector: "health" }, D.sectors.map(s => s.id)), hs = C.sources(D, H).map(x => x.k);
ok(!hs.includes("adraPowerBackup") || /Amravati/.test(hl.adraPowerBackup.qual) && /not an official publication/.test(hl.adraPowerBackup.qual), "fixture B (clinic): a line from the Delhi and Amravati assessment carries its qualification");
ok(Object.values(hl).every(l => l.url && l.publisher && l.year), "every line in the plan names its document, publisher and year");
const planJs = read("plan/invest-check.js");
ok(!/localStorage|fetch\(|XMLHttpRequest|sendBeacon/.test(planJs), "the module writes only through window.CS_PLAN and sends nothing anywhere");
ok(/prev = \{ rowExtra: H\.rowExtra, textExtra: H\.textExtra, printExtra: H\.printExtra, summaryActions: H\.summaryActions, leverRemoved: H\.leverRemoved, boot: H\.boot, actionTag: H\.actionTag \}/.test(planJs), "the module keeps every earlier hook (city options, funding reviews) and adds its own after them");
{ const ls = planJs.split("\n"), w = ls.map((l, i) => /P\(\)\.(save|set)\(/.test(l) ? i : -1).filter(i => i >= 0);
  ok(/data-ic-preview[\s\S]*data-ic-add/.test(planJs) && w.length > 0 && w.every(i => /data-ic-(add|remove)/.test(ls.slice(Math.max(0, i - 3), i + 1).join(" "))), "nothing is written to the plan before \"Add to my plan\" (or \"Remove this check\")"); }
ok(/investChecks !== undefined && !\(Array\.isArray\(plan\.investChecks\)/.test(read("script.js")), "the plan's own reader keeps investChecks and every other field as saved (backward compatible with bth-plan-v1)");

// ---- 5. the pages ----
const P = read("plan/index.html");
ok((P.match(/<!--ihr-->/g) || []).length === 1 && P.includes('id="cs-invest"') && /\/plan\/invest-check\.js\?v=\d+/.test(P) && P.includes('id="invest-note"'), "Plan a response carries the check's data, its note section and its script once");
ok(!/id="plan-step-7"/.test(P), "the check is optional on an action, not a seventh step");
const DJ = JSON.parse(P.match(/<script type="application\/json" id="cs-invest">([\s\S]*?)<\/script>/)[1]);
ok(Object.keys(DJ.lines).every(k => lines.find(l => l.k === k && l.shown)), "the page holds only lines whose terms were found");
const M = read("heat-economy/money/index.html"), card = (M.match(/id="fund-prog-adb-heat-ta"[\s\S]*?class="fo-src"[\s\S]*?<\/details>/) || [""])[0];   // to the card's own close, past its inner equity fold
const taShown = lines.some(l => l.doc === "ta" && l.shown);
ok(!taShown || card.includes("<!--ihr-card-->") && /Target for 2027/.test(card) && /not an open call/.test(card) && card.includes(T.INVEST.targets), "fixture C: the money card shows the 59391-001 targets labelled as targets, and says it is not an open call");
ok((M.match(/<!--ihr-card-->/g) || []).length <= 1, "the card note is written once");
const S = read("sources/index.html");
ok(!taShown || S.includes('id="institutional-heat"') && S.includes("59391-001"), "fixture C: an investment officer searching Sources and references finds 59391-001");
ok(INS.filter(x => x.shown).every(x => S.includes(x.url.replace(/&/g, "&amp;"))), "fixture D: every institutional record that passed is linked from Sources and references, with its class");
ok(read("llms-full.txt").includes("Three ADB documents on extreme heat"), "llms-full.txt has the section, from the same words");
ok(has("data/static/institutional-heat.json") && JSON.parse(read("data/static/institutional-heat.json")).lines.every(l => lines.find(x => x.k === l.key && x.shown)), "the open data holds only lines that passed");
const before = [read("plan/index.html"), read("heat-economy/money/index.html")];
B.plan((P.match(/invest-check\.js\?v=(\d+)/) || [, "1"])[1]); B.card();
ok(read("plan/index.html") === before[0] && read("heat-economy/money/index.html") === before[1], "a second build changes nothing");

// ---- voice and names ----
const words = JSON.stringify([T.INVEST, T.CLASS, T.LINES.map(l => l.text), T.INSTITUTIONS.map(x => x.text), Object.values(T.DOCS).map(d => d.what)]);
ok(!/\b(should|must)\b/i.test(words) && !words.includes("—"), "voice: no should, must or em dash");
ok(!/\b(neglect\w*|fail(ed|s|ure)|ignores?|merely|battle)\b/i.test(words), "editorial: no blame words or loaded framing");
ok(!/\b(Mr|Ms|Mrs|Dr)\.? [A-Z]/.test(words + card + JSON.stringify(DJ)), "no person is named in the words, the card or the plan data");
ok(!/\b(rank|score|best|worst)\b/i.test(JSON.stringify(T.INVEST)), "the check ranks and scores nothing");

console.log(bad ? `institutional heat: ${bad} check(s) failed` : "institutional heat: all checks passed");
process.exit(bad ? 1 : 0);
