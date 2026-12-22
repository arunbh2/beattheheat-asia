#!/usr/bin/env node
// Common Shade: checks the rules that join review queues written by several runs (tools/review-queue.js) on small
// fixtures, and that the workflows writing those queues use them: a repeated run adds to the open review instead of
// opening a second one or writing over a reviewer's work.   node tools/check-review-queue.js
"use strict";
const fs = require("fs"), path = require("path"), Q = require("./review-queue.js"), ROOT = path.join(__dirname, "..");
let bad = 0, n = 0; const ok = (c, m) => { n++; if (!c) { bad++; console.error("FAIL  " + m); } };
const J = JSON.stringify, same = (a, b, m) => ok(J(a) === J(b), m + ` (got ${J(a).slice(0, 160)})`);

// addresses and DOIs
same(Q.key({ url: "https://www.example.org/call/?utm_source=x&id=2" }), Q.key({ url: "http://example.org/call?id=2" }), "one page copied two ways is one lead");
ok(Q.key({ url: "https://example.org/call?id=2" }) !== Q.key({ url: "https://example.org/call?id=3" }), "two rounds at two addresses are two leads");
same(Q.key({ url: "https://doi.org/10.1000/ABC.1" }), Q.key({ url: "https://europepmc.org/article/MED/1", doi: "10.1000/abc.1" }), "a duplicate DOI is one study, whatever address it came from");
same(Q.key({ url: "https://www.medrxiv.org/content/10.64898/2026.11.08.1v2" }), Q.key({ doi: "10.64898/2026.11.08.1" }), "a preprint's second version is the same preprint");

// leads
const L = (url, x) => Object.assign({ url, title: "Heat call" }, x);
same(Q.joinLeads([[L("https://a.org/r1")], [L("https://a.org/r2")]]).length, 2, "the same title in a different round stays two leads");
const ext = Q.joinLeads([[L("https://a.org/r1", { deadline: "2026-12-10", decision: "reject", note: "read" })], [L("https://a.org/r1", { deadline: "2027-01-10", decision: "pending" })]]);
ok(ext.length === 1 && ext[0].deadline === "2027-01-10" && ext[0].earlier_deadlines[0] === "2026-12-10", "a late extension shows the new deadline and keeps the earlier one");
ok(ext[0].decision === "reject" && ext[0].note === "read", "a decision a person wrote is never replaced by a later run");
ok(Q.joinLeads([[L("https://a.org/1")], [L("https://a.org/1"), L("https://a.org/new")]]).length === 2, "a lead no earlier run saw is kept");

// organisations
const org = (cycle, attempted, status, x) => Object.assign({ cycle, attempted, status, last_success: /none|candidates/.test(status) ? attempted : null, last_success_status: /none|candidates/.test(status) ? status : null }, x);
const good = org("2026-12-14", "2026-12-14", "candidates", { reviewed: "none", review_note: "read" }), out = org("2026-12-14", "2026-12-15", "unavailable");
same(Q.joinOrg(good, out).status, "candidates", "a temporary outage never hides a read that worked in the same cycle");
same(Q.joinOrg(out, good), Q.joinOrg(good, out), "the order of two runs changes nothing");
ok(Q.joinOrg(good, org("2026-12-14", "2026-12-16", "none")).reviewed === "none", "a second run in a cycle keeps the review");
const nextWeek = Q.joinOrg(good, org("2026-12-21", "2026-12-21", "unavailable"));
ok(nextWeek.status === "unavailable" && nextWeek.last_success === "2026-12-14" && !nextWeek.reviewed, "a new cycle's failed read is said, with the last successful date, and needs its own review");
const led = (id, orgs) => ({ about: "x", cycle: { id, started: id, ended: null }, orgs, updated: id });
const A = led("2026-12-14", { a: good }), B = led("2026-12-14", { b: out }), C = led("2026-12-21", { a: nextWeek });
same(Object.keys(Q.joinLedgers([A, B]).orgs).length, 2, "two parts of one cycle cover both organisations, each once");
same(Q.joinLedgers([A, B, C]).cycle.id, "2026-12-21", "the newest cycle leads the ledger");
same(Q.joinLedgers([Q.joinLedgers([A, B, C]), A, B, C]), Q.joinLedgers([A, B, C]), "joining the same ledgers again changes nothing");

// readings of listings
const rd = (checked, status, found) => ({ checked, status, found });
same(Q.betterRead(rd("2026-12-05", "OK", { open: true }), rd("2026-12-14", "FAIL", {})).checked, "2026-12-05", "a page that did not open never replaces a reading");
same(Q.betterRead(rd("2026-12-05", "OK", { open: true, date: true }), rd("2026-12-14", "OK", { open: true, date: false })).checked, "2026-12-05", "a reading that lost words never replaces one that found them");
same(Q.betterRead(rd("2026-12-05", "OK", { open: true, date: true }), rd("2026-12-14", "OK", { open: true })).checked, "2026-12-05", "a reading that asked for fewer words never replaces a fuller one");
same(Q.betterRead(rd("2026-12-05", "OK", { open: true }), rd("2026-12-14", "OK", { open: true })).checked, "2026-12-14", "a later reading that found the same words is kept");
const part = (checked, expect, archive) => ({ excerpts: { s: rd(checked, "OK", { open: true }) }, sources: [{ id: "s", url: "https://a.org", expect, archive }], links: { _terms: {} } });
const jc = Q.joinChecks([part("2026-12-05", ["open", "new word"], "a1"), part("2026-12-14", ["open"], "a2")]);
ok(jc.sources[0].expect.length === 2 && jc.sources[0].archive === "a2", "a run made before an edit never undoes what the checkout asks a source for");

// weekly files
const run = (date, since, c) => ({ about: "x", run: { date, since, days: 8 }, searched_places: ["india"], candidates: c });
const wk = Q.joinRuns([run("2026-11-21", "2026-10-22", [L("https://a.org/1", { decision: "skip" })]), run("2026-11-21", "2026-11-13", [])]);
ok(wk.candidates.length === 1 && wk.candidates[0].decision === "skip" && wk.run.since === "2026-10-22", "a run with no leads never empties the file an earlier run filled");
same(Q.joinRuns([run("2026-12-21", "2026-12-13", [])]).candidates.length, 0, "a run with no leads stays a run with no leads");

// the workflows
[["opportunities-sweep.yml", "opportunities/cycle-"], ["funding-weekly.yml", "funding/"], ["signals-weekly.yml", "signals/"]].forEach(([f, br]) => {
 const y = fs.readFileSync(path.join(ROOT, ".github", "workflows", f), "utf8");
 ok(y.includes("tools/review-queue.js"), `${f}: joins an open review's files through tools/review-queue.js`);
 ok(y.includes(`BR="${br}`), `${f}: names its branch after the run's cycle (${br}...)`);
 ok(/pulls\?state=open/.test(y) && /origin\/\$BR/.test(y), `${f}: adds to the open review pull request when there is one`);
 ok(!/push -f origin "\$BR"(?![^\n]*#)/.test(y), `${f}: a forced push needs its reason beside it`);
});
if (bad) { console.error(`check-review-queue: ${bad} of ${n} failed`); process.exit(1); }
console.log(`check-review-queue: ${n} rules hold (late extensions, rounds, repeated runs, outages, duplicate DOIs, unseen leads, empty runs)`);
