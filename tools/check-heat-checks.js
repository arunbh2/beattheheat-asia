#!/usr/bin/env node
// Common Shade: checks the seven printable heat checks (tools/build-heat-checks.js, words in tools/heat-checks-text.js).
//   1. The rules on fixtures: each brief's own test case, blanks as unknown, no zero denominators, money kept apart.
//   2. The gate: a line, a measure or a project row shows only when the source check found its terms.
//   3. The pages: one copy between its markers, equal to a fresh render, with a blank sheet and no storage or requests.
"use strict";
const fs = require("fs"), path = require("path");
const ROOT = path.join(__dirname, ".."), read = f => fs.readFileSync(path.join(ROOT, f), "utf8"), has = f => fs.existsSync(path.join(ROOT, f));
let bad = 0; const ok = (c, m) => { console.log(c ? "  ok  " : "  FAIL", m); if (!c) bad++; };
const C = require("../heat-checks/checks-core.js"), T = require("./heat-checks-text.js"), B = require("./build-heat-checks.js");
const L = require("../research/2026-12/phase-63/claims.js"), G = require("./source-gate.js");
const said = (id, a) => C.SAY[id](C.RUN[id](a)).map(x => x.join(": ")).join("\n");

// ---- 1. rules ----
{
  const s = { occFrom: "08:00", occTo: "15:00", outFrom: "12:30", outTo: "15:30", bought: "yes", grid: "yes", backup: "none" }, r = C.RUN.outage(s);
  ok(r.bought === "yes" && r.service === "gap" && r.hours === 150, "power cut: efficient units bought and an afternoon outage are recorded apart, a purchase and a 2 h 30 min gap");
  ok(C.RUN.outage(Object.assign({}, s, { backup: "untested" })).service === "untested", "power cut: a backup nobody has tried does not close the gap");
  ok(C.RUN.outage(Object.assign({}, s, { grid: "", backup: "" })).service === "unknown", "power cut: blanks are unknown, never a yes or a no");
  ok(C.RUN.outage(Object.assign({}, s, { outTo: "" })).problem && C.RUN.outage(Object.assign({}, s, { outTo: "" })).hours === null, "power cut: a missing time is named, not guessed");
  ok(C.RUN.outage(Object.assign({}, s, { grid: "no", backup: "" })).service === "passive" && !/safe/.test(said("outage", Object.assign({}, s, { grid: "no" }))), "power cut: a passive measure is not called safe");
}
{
  const st = (name, state, o) => Object.assign({ name, state, evidence: state === "confirmed" ? "seen" : "" }, o || {});
  const r = C.first([st("a", "confirmed"), st("b", "na"), st("c", "norecord"), st("d", "failed"), st("e", "")]);
  ok(r.first.name === "c" && r.first.state === "norecord", "warning: the first link without evidence is found, past one that does not apply");
  ok(r.groups.unknown.join() === "e" && r.groups.norecord.join() === "c" && r.groups.na.join() === "b" && r.groups.failed.join() === "d", "warning: unknown, no record, does not apply and did not happen stay four answers");
  ok(C.first([st("a", "confirmed", { evidence: "" })]).first.name === "a", "warning: a link marked as seen with nothing written about it counts as not known");
  ok(!/score|ready|%/.test(said("warning", { steps: [st("a", "confirmed")] })), "warning: no score, even when every link has evidence");
}
{
  const r = C.RUN.break({ route: "piece", allowed: "yes", target: "same", pay: "" });
  ok(r.allowed === "yes" && r.target === "same" && r.paid === "unknown", "break: permission and an unchanged piece target are recorded apart, and pay stays unknown");
  ok(/not recorded as a paid break/.test(said("break", { route: "piece", allowed: "yes", target: "same" })) && /take home/.test(said("break", { route: "piece", allowed: "yes", target: "same" })), "break: it is not called paid, and the next question is about take-home earnings");
  ok(C.RUN.break({ route: "piece", allowed: "yes", target: "lower", pay: "" }).paid === "unknown", "break: a lower target alone does not show that earnings held");
  ok(!/Target/.test(said("break", { route: "vendor", allowed: "yes", target: "same" })) && C.RUN.break({ route: "vendor" }).open.includes("who minds the stall"), "break: vendors get their own route");
}
{
  const R = rows => C.RUN.sun({ rows });
  const a = R([{ people: 12, minutes: 20, where: "sun" }, { people: 6, minutes: 20, where: "shade" }, { people: 5, minutes: 20, where: "" }]);
  ok(a.sun === 240 && a.known === 360 && a.unknown === 100 && Math.abs(a.share - 2 / 3) < 1e-12, "sun: 240 of 360 known person-minutes, with 100 unseen kept apart");
  ok(R([{ people: 5, minutes: 20, where: "" }]).share === null && R([]).share === null && R([{ people: 0, minutes: 20, where: "sun" }]).share === null, "sun: no known person-minutes means not available, never 0%");
  ok(R([{ people: 5, minutes: "", where: "sun" }]).bad.join() === "1" && R([{ people: -5, minutes: 5, where: "sun" }]).bad.length === 1, "sun: a half-filled or negative row is refused");
  const K = (looks, o) => said("sun", Object.assign({ rows: [], looks }, o || {}));
  ok(/No one observed waiting outdoors/.test(K([{ at: "Noon", out: 0, insun: 0 }])) && !/%|NaN/.test(K([{ at: "Noon", out: 0, insun: 0 }])), "looks: nobody outdoors is said in words, never as a percentage");
  ok(/not recorded/.test(K([{ at: "Noon", out: 8, insun: "" }])) && !/0 of them/.test(K([{ at: "Noon", out: 8, insun: "" }])), "looks: a missing count in the sun stays missing, never zero");
  ok(/Left out/.test(K([{ at: "Noon", out: 3, insun: 5 }])) && /Left out/.test(K([{ at: "Noon", out: "", insun: 5 }])), "looks: more in the sun than outdoors, or no count outdoors, is refused");
  ok(/not minutes in sunlight, unique daily patients or a health outcome/.test(K([{ at: "a", out: 9, insun: 9 }, { at: "b", out: 9, insun: 0 }])) && !/18/.test(K([{ at: "a", out: 9, insun: 9 }, { at: "b", out: 9, insun: 0 }])), "looks: two looks are never added into people, minutes or patients");
  ok(/comes before building/.test(K([], { move: "no" })) && /not known yet/.test(K([])), "queue: losing a turn is named before any building work, and a blank stays unknown");
}
{
  const r = C.RUN.warning({ steps: [], deputy: "", cannot: "Vendors" });
  ok(r.open.length === 3 && /cannot act on it: Vendors/.test(said("warning", { steps: [], cannot: "Vendors" })), "warning: who can approve, the time left and the means are asked for, and who cannot act is named");
}
{
  const s = said("season", { crop: "yes", workers: "no" });
  ok(/benefit\?: yes/.test(s) && /work benefit\?: no/.test(s), "season: the crop and the workers can have different answers");
  ok(/not known yet/.test(said("season", { crop: "yes" })) && /not measured/.test(said("season", { crop: "na", workers: "na" })), "season: not known and not measured stay apart");
}
{
  const S = (name, state, record) => ({ name, state, record: record || "", ask: "ask " + name });
  const r = C.RUN.payment({ steps: [S("trigger", "known", "met"), S("insurer", ""), S("person", "known", "some")] });
  ok(r.gap.name === "insurer" && r.after.join() === "person" && r.reached, "payment: a later record does not fill the missing one before it");
  ok(!C.RUN.payment({ steps: [S("trigger", "known", "met"), S("person", "")] }).reached, "payment: a trigger met is not money received");
  ok(C.RUN.payment({ steps: [S("trigger", "known", "")] }).gap.name === "trigger", "payment: known with nothing written is a missing record");
  ok(/\[missing record\]/.test(said("payment", { steps: [S("insurer", "")] })) && /did not happen/.test(said("payment", { steps: [S("insurer", "none")] })), "payment: missing and did not happen are different words");
}
{
  const R = rows => C.RUN.budget({ rows: rows.map(x => Object.assign({ currency: "INR", stage: "approved", inside: "" }, x)) });
  ok(R([{ part: "roof", amount: 20, heat: "yes" }, { part: "road", amount: 80, heat: "no" }]).share === 0.2, "budget: 20 of 100 is 20%");
  const u = R([{ part: "roof", amount: "", heat: "yes" }, { part: "road", amount: 80, heat: "no" }]);
  ok(u.unpriced.join() === "roof" && u.none.join() === "road" && u.share === null, "budget: a heat part with no price is apart from no heat part, and the share is held back");
  const p = R([{ part: "works", amount: 100, heat: "no" }, { part: "roof", amount: 30, heat: "yes", inside: "works" }]);
  ok(p.all.INR === 100 && p.priced.INR === 30 && p.share === 0.3, "budget: a part is never added to the line it sits inside");
  const pp = R([{ part: "cooling", amount: 100, heat: "yes" }, { part: "roof", amount: 30, heat: "yes", inside: "cooling" }]);
  ok(pp.priced.INR === 100, "budget: a heat part inside a heat line is counted once");
  ok(R([{ part: "loan", amount: 50, heat: "yes" }, { part: "Loan", amount: 50, heat: "yes" }]).priced.INR === 50, "budget: the same cofinancing listed twice counts once and is named");
  ok(R([{ part: "a", amount: 50, heat: "yes" }, { part: "b", amount: 50, heat: "yes", stage: "cancelled" }]).left.length === 1, "budget: a cancelled line is left out and named");
  ok(/stages/.test(R([{ part: "a", amount: 50, heat: "yes", stage: "approved" }, { part: "b", amount: 60, heat: "no", stage: "revised" }]).why) && /stages/.test(R([{ part: "equity", amount: 25, heat: "yes", stage: "proposed" }, { part: "x", amount: 5, heat: "no", stage: "paid" }]).why), "budget: revised with original, or proposed with paid out, gives no share");
  ok(/converted/.test(R([{ part: "a", amount: 5, heat: "yes" }, { part: "b", amount: 5, heat: "no", currency: "USD" }]).why), "budget: two currencies are never added");
  ok(R([]).share === null && R([{ part: "a", amount: 0, heat: "yes" }]).share === null, "budget: no lines or a zero total gives no share");
  ok(/nobody is named/.test(said("budget", { rows: [] })), "budget: a missing year-two payer is said");
  ok(T.CHECKS.find(c => c.id === "budget").notes.some(n => /taking part and women deciding/.test(n)), "budget: taking part and deciding are kept apart");
}

// ---- 2. the gate ----
const used = T.CHECKS.flatMap(c => c.lines).concat(T.MEASURES.rows.map(r => r.ev), T.EVALS.rows.map(r => r.ev), T.EVALS.after);
ok(used.every(k => L.line(k)), "every evidence line named by a check exists");
ok(L.LINES.filter(l => /^check-/.test(l.page)).every(l => used.includes(l.key) || T.TRAIL.rows.some(r => r.src === l.src)), "every line written for a check is used by one");
ok(T.CHECKS.every(c => B.linesOf(c).every(l => G.found(l.src, l.terms))), "only lines whose words were found are shown");
const llms = has("llms-full.txt") ? read("llms-full.txt") : "";
for (const c of T.CHECKS) for (const k of c.lines) if (!B.shown(k)) ok(!read(`${c.page}/index.html`).includes(L.line(k).text.slice(0, 60)) && !llms.includes(L.line(k).text.slice(0, 60)), `held line ${k} is on no page`);

// ---- 3. pages ----
for (const c of T.CHECKS) {
  const h = read(`${c.page}/index.html`), a = `<!--hc-${c.id}-->`, b = `<!--/hc-${c.id}-->`, inner = h.slice(h.indexOf(a) + a.length, h.indexOf(b));
  ok(h.split(a).length === 2 && h.split(`id="${c.sec}"`).length === 2 && inner.includes(`data-hc="${c.id}"`), `/${c.page}/ holds "${c.h}" once`);
  ok(inner.includes(B.linesOf(c).length ? B.linesOf(c)[0].text.slice(0, 40).replace(/&/g, "&amp;") : c.id) && has(`print/${c.slug}/index.html`) && read(`print/${c.slug}/index.html`).includes("Before you leave the room"), `/print/${c.slug}/ is there to fill in by hand`);
  const link = c.link && c.link[1], m = link && link.split("#");
  if (link) ok(has(`${(m[0] || `/${c.page}/`).slice(1)}index.html`) && (!m[1] || read(`${(m[0] || `/${c.page}/`).slice(1)}index.html`).includes(`id="${m[1]}"`)), `its link lands: ${link}`);
}
const js = read("heat-checks/checks.js") + read("heat-checks/checks-core.js");
ok(!/localStorage|sessionStorage|fetch\(|XMLHttpRequest|sendBeacon|document\.cookie/.test(js), "nothing is stored or sent");
const words = JSON.stringify([T.CHECKS, T.MEASURES, T.TRAIL, T.EVALS]);
ok(!/\b(should|must|need to|needs to)\b|\u2014|\bfailed to\b/i.test(words), "the words keep the site's voice");
ok(T.CHECKS.every(c => /invented/.test(c.exampleNote)), "every example says it is invented");
ok(llms.includes("## Seven printable heat checks"), "llms-full.txt carries the checks");
console.log(bad ? `${bad} failed` : "heat checks: all pass"); process.exit(bad ? 1 : 0);
