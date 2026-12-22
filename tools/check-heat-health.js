#!/usr/bin/env node
// Checks the heat and health evidence (Phase 6.3C): no line says more than its kind of evidence supports, thirteen wrong
// conclusions are refused, and a source that did not pass, or was withdrawn, stays off every page. Rules: heat-health-rules.js.
"use strict";
const fs = require("fs"), path = require("path"), ROOT = path.join(__dirname, ".."), read = f => fs.readFileSync(path.join(ROOT, f), "utf8");
const R = require("./heat-health-rules.js"), C = require("../research/2026-12/phase-63/claims.js"), G = require("./source-gate.js"), B = require("./build-heat-checks.js"), T = require("./heat-checks-text.js");
let bad = 0; const ok = (c, m) => { if (!c) { bad++; console.log("  FAIL " + m); } };
const strip = h => h.replace(/<[^>]+>/g, " ").replace(/&amp;/g, "&").replace(/&#39;|&#x27;|’/g, "'").replace(/\s+/g, " ");
const lines = C.LINES.filter(l => l.phase === "c");
for (const l of lines) ok(l.basis && l.says && !R.refuse(l), `${l.key}: ${l.basis ? R.refuse(l) : "name its basis and what it says (tools/heat-health-rules.js)"}`);
// thirteen wrong conclusions, each refused
const no = (n, c, m) => ok(!!R.refuse(c), `${n}: ${m}`), yes = (c, m) => ok(!R.refuse(c), "allowed: " + m);
no(1, { basis: "satellite-surface", says: "indoor-exposure" }, "a satellite surface temperature is not indoor exposure");
no(2, { basis: "forecast", says: "outdoor-observation" }, "a forecast is not a station observation"); no(2, { basis: "forecast", says: "alert-issued" }, "a forecast is not a health alert");
no(3, { basis: "foreign-guidance", says: "recommendation", place: "Europe", for: "India", threshold: true }, "a threshold from elsewhere is not a local instruction"); no(3, { basis: "foreign-guidance", says: "requirement" }, "guidance from elsewhere is not a local rule");
no(4, { basis: "guidance", says: "requirement" }, "a recommendation is not a law");
no(5, { basis: "plan", says: "delivered" }, "an approved plan is not an action that happened");
no(6, { basis: "trigger", says: "delivered" }, "a triggered protocol is not receipt"); no(6, { basis: "trigger", says: "measured-outcome" }, "a triggered protocol is not an avoided death");
no(7, { basis: "air-temperature", says: "measured-outcome" }, "cooler outdoor air is not fewer deaths");
no(8, { basis: "headcount", says: "waiting-time" }, "a headcount is not waiting time"); no(8, { basis: "headcount", says: "unique-people" }, "a headcount is not unique people");
ok(/different kinds/.test(R.total({ basis: "modelled", study: "a" }, { basis: "reported", study: "b" })), "9: modelled and reported deaths are not added");
ok(R.independent([{ study: "x" }, { study: "x" }, { study: "x" }]) === 1, "10: one study in three reports counts once");
ok(!G.found("no-such-source", ["anything"]), "11: a source that did not open is not evidence");
const failed = G.all().find(s => !s.opened && (s.expect || []).length); ok(!failed || !G.found(failed.id, failed.expect), "11: a staged source that did not open supports nothing");
ok(!lines.some(l => /retracted|draft/i.test(C.source(l.src).kind)), "12: no line rests on a draft or a retracted study");
const js = read("heat-checks/checks.js") + read("heat-checks/checks-core.js"); ok(!/localStorage|sessionStorage|fetch\(|XMLHttpRequest|sendBeacon/.test(js), "13: what a reader writes in a check is never stored, sent or published");
yes({ basis: "guidance", says: "recommendation" }, "guidance as a recommendation"); yes({ basis: "trial", says: "measured-outcome" }, "a trial's own outcome");
// on the page: shown lines stand, held lines do not
const at = { "check-warning": "plan/investment/warnings", "check-sun": "plan/field-check", "check-outage": "plan/investment/compare", "cooling-spaces": "community-cooling-spaces", home: "home-is-also-the-workplace" };
const table = new Set(T.EVALS.rows.map(r => r.ev));
for (const l of lines) { const page = strip(read(at[l.page] + "/index.html")), on = B.shown(l.key), row = T.EVALS.rows.find(r => r.ev === l.key), words = row ? row.found : l.text.replace(/’/g, "'");
  ok(page.includes(strip(words)) === on, `${l.key}: ${on ? "passed the source check and is missing from" : "is held and still shows on"} /${at[l.page]}/`); }
const ev = JSON.parse(read("data/evidence/inbox/2026-12-phase-63.json")).candidates.map(x => x.url); ok(new Set(ev).size === ev.length, "the Evidence map batch lists each study once");
const W = strip(read("plan/investment/warnings/index.html"));
if ([...table].some(B.shown)) { ok(W.includes(T.EVALS.lede), "the studies carry the note that they are neither added up nor averaged"); const P = T.EVALS.rows.map(r => r.where); ok(P.slice().sort((a, b) => a.localeCompare(b)).join() === P.join(), "the studies are in alphabetical order of place"); }
console.log(bad ? `heat and health: ${bad} problem(s)` : `heat and health: ${lines.length} lines within what their evidence supports (${lines.filter(l => B.shown(l.key)).length} shown), thirteen wrong conclusions refused`);
process.exit(bad ? 1 : 0);
