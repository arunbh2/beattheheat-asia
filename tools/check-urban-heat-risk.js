#!/usr/bin/env node
// Common Shade: checks Phase 5.8, "Who protects people before, during and after a hot day?" (tools/build-urban-heat-risk.js).
//   1. The three calculations on the brief's fixtures: shade 360/600 = 60%, zero person-time unavailable, overlaps refused,
//      missing never zero; the trigger rule (qualifies on day 3, fails, indeterminate, uncertain earliest date) and the four
//      ways a payment and a loss part; the timeline (a 4-hour margin, 2 hours late with a 6-hour delay, parallel steps
//      counted once, a time without a zone refused, a blank step unknown, no authority, no verification).
//   2. The audit of the brief's negative tests, run on the real records (must pass) and on broken copies (each must fail):
//      surface temperature as air temperature, a share of markets as a share of workers, a model as an observation, a
//      proposal as mandatory, an announcement as money released, a named city as an implementer, an advisory as a grant,
//      duplicates, a non-risk-bearer as a risk carrier, an allocation as a payment, a protocol as an activation, an
//      avoided loss, an unknown as zero, an unknown source id, a line with no page, a status with no date.
//   3. The gate: only lines whose terms were found reach a page, llms-full.txt or the open data.
//   4. The pages: each part sits once between its markers and matches a fresh render (a second build changes nothing);
//      synthetic examples stay out of the open data; voice.
"use strict";
const fs = require("fs"), path = require("path");
const ROOT = path.join(__dirname, ".."), read = f => fs.readFileSync(path.join(ROOT, f), "utf8"), has = f => fs.existsSync(path.join(ROOT, f));
let bad = 0; const ok = (c, m) => { console.log(c ? "  ok  " : "  FAIL", m); if (!c) bad++; };
const U = require("../urban-heat-risk/uhr-core.js"), T = require("./urban-heat-risk-text.js"), B = require("./build-urban-heat-risk.js");
const C = require("../research/2026-12/urban-heat-risk/claims.js"), G = require("./source-gate.js");
const clone = o => JSON.parse(JSON.stringify(o));

// ---- 1. calculations ----
{
  const E = U.EXAMPLES.shade, r = U.shade(E.intervals, { window: E.window }).byKind.observed;
  ok(r.numerator === 360 && r.denominator === 600 && Math.abs(r.coverage - 0.6) < 1e-12, "shade: 10 people for 30 minutes with 4 shaded, then 20 for 15 with 16 shaded, is 360/600 = 60%");
  const z = U.shade([{ start: "10:00", end: "10:30", total: 0, shaded: 0 }]);
  ok(z.byKind.observed.coverage === null && z.byKind.observed.status === "unavailable", "shade: zero person-time is unavailable, never 0%");
  ok(U.shade([{ start: "10:00", end: "10:30", total: 4, shaded: 5 }]).status === "invalid", "shade: more people in shade than counted is refused");
  ok(U.shade([{ start: "10:00", end: "10:30", total: 4, shaded: 1 }, { start: "10:15", end: "10:45", total: 4, shaded: 1 }]).status === "invalid", "shade: overlapping intervals of one kind are refused");
  const m = U.shade([{ start: "10:00", end: "10:30", total: 10, shaded: 5 }, { start: "10:30", end: "11:00", total: null, shaded: null }]).byKind.observed;
  ok(m.coverage === 0.5 && m.minutesMissing === 30, "shade: a blank count is missing (reported), not counted as zero");
  const k = U.shade([{ start: "10:00", end: "10:30", total: 10, shaded: 5, kind: "observed" }, { start: "10:00", end: "10:30", total: 10, shaded: 10, kind: "simulated" }]);
  ok(k.status === "ok" && k.byKind.observed.coverage === 0.5 && k.byKind.simulated.coverage === 1, "shade: observed and simulated are worked out apart, never added");
  ok(Math.abs(U.shade(E.intervals, { window: E.window }).observation.share - 0.75) < 1e-12, "shade: observation coverage (45 of 60 minutes) is reported separately");
}
{
  const t = (vals, inc) => U.trigger({ days: 3, threshold: 40, inclusive: inc !== false, series: vals.map((v, i) => ({ date: `2026-05-${String(i + 1).padStart(2, "0")}`, value: v })) });
  const a = t([40, 41, 40]); ok(a.status === "triggered" && a.firstDate === "2026-05-03", "trigger: 40, 41, 40 at or above 40 for 3 days qualifies on day 3");
  ok(t([40, 39, 41]).status === "no-trigger", "trigger: 40, 39, 41 fails");
  ok(t([40, null, 41]).status === "indeterminate", "trigger: 40, missing, 41 is indeterminate");
  const d = t([40, null, 41, 40, 40, 40]); ok(d.status === "triggered" && d.earliestUncertain && d.earliestPossible === "2026-05-03", "trigger: a fully observed run later still triggers, with the earliest date marked uncertain");
  ok(t([40, 41, 40], false).status === "no-trigger", "trigger: the strict comparison does not count a day at the threshold");
  const L = { days: 3, threshold: 40, series: [{ date: "2026-05-01", value: 40 }, { date: "2026-05-02", value: 39 }, { date: "2026-05-03", value: 41 }], lossDate: "2026-05-03" };
  ok(U.trigger(L).cases.some(c => c.id === "loss-no-payout"), "trigger: a loss with no payout is named");
  ok(U.trigger({ days: 1, threshold: 40, series: [{ date: "2026-05-01", value: 41 }], delayDays: 2 }).cases.some(c => c.id === "payout-no-loss"), "trigger: a payout with no loss is named");
  const late = U.trigger(U.EXAMPLES.trigger); ok(late.payDate === "2026-05-17" && late.cases.some(c => c.id === "late"), "trigger: a late payment is named (14 days against 7 needed)");
  ok(U.trigger({ days: 3, threshold: 40, series: [{ date: "2026-05-01", value: 40 }, { date: "2026-05-02", value: null }, { date: "2026-05-03", value: 41 }], lossDate: "2026-05-03" }).cases.some(c => c.id === "missing-data"), "trigger: missing data that decides the outcome is named");
  ok(U.trigger({ days: 3, threshold: 40, series: [{ date: "2026-05-01", value: 41 }, { date: "2026-05-03", value: 41 }] }).status === "cannot", "trigger: a skipped date is refused (a missing day is a blank value)");
  ok(U.trigger({ days: 1, threshold: 40, series: [{ date: "2026-05-01", value: 41 }] }).cases.some(c => c.id === "no-delay"), "trigger: no delay entered leaves the payment date unknown, not the same day");
}
{
  const E = U.EXAMPLES.timeline, r = U.timeline(E);
  ok(r.available === 36 && r.needed === 32 && r.margin === 4 && r.status === "in-time", "timeline: 36 hours with steps of 4, 8 and 20 leaves 4 hours");
  const r6 = U.timeline(Object.assign(clone(E), { delay: 6 }));
  ok(r6.margin === -2 && r6.status === "late" && r6.flags.some(f => f.id === "late"), "timeline: a 6-hour delay makes delivery 2 hours late");
  const p = clone(E); p.steps[1].group = "x"; p.steps[2].group = "x";
  ok(U.timeline(p).needed === 24, "timeline: parallel steps count their longest (4 + max(8, 20)), never the sum");
  const z = clone(E); z.issueOffset = ""; ok(U.timeline(z).available === null && U.timeline(z).flags.some(f => /time-zone/.test(f.id)), "timeline: a time without a zone is refused, not guessed");
  const tz = clone(E); tz.issueOffset = "+06:00"; ok(U.timeline(tz).available === 36.5, "timeline: offsets are applied (+06:00 issue to +05:30 onset adds half an hour)");
  const b = clone(E); b.steps[0].hours = null; ok(U.timeline(b).margin === null && U.timeline(b).status === "unknown", "timeline: a blank step makes the margin unknown, not zero");
  const w = clone(E); w.steps[0].who = ""; w.verify = ""; const fl = U.timeline(w).flags.map(f => f.id);
  ok(fl.includes("no-authority") && fl.includes("no-verification"), "timeline: no one to authorise and no one to check delivery are flagged");
  const im = clone(E); im.onset = "2026-04-20T05:00"; ok(U.timeline(im).status === "impossible", "timeline: heat before the forecast is flagged as impossible");
  const nr = clone(E); nr.steps = nr.steps.filter(s => s.id !== "release"); ok(U.timeline(nr).flags.some(f => f.id === "absent-release"), "timeline: a missing step is flagged");
}

// ---- 2. the audit ----
const model = () => ({ lines: clone(C.LINES), sources: clone(C.SOURCES), rows: clone(T.ROWS), ops: clone(T.OPS), pilot: clone(T.PILOT), groups: clone(T.GROUPS), years: clone(T.YEARS) });
function audit(M) {
  const P = [], ids = new Set(M.sources.map(s => s.id)), keys = M.lines.map(l => l.key), lk = new Set(keys), L = k => M.lines.find(l => l.key === k);
  for (const l of M.lines) {
    if (/land surface/i.test(l.measure) && /°C/.test(l.units) && !/surface/i.test(l.units)) P.push(`${l.key}: land surface temperature given in air-temperature units`);
    if (/air temperature/i.test(l.measure) && /landsat|satellite/i.test(l.method)) P.push(`${l.key}: a satellite surface reading labelled air temperature`);
    if (/of (markets|sites)/i.test(l.units) && /worker|vendor/i.test(l.units + " " + l.measure)) P.push(`${l.key}: a share of places labelled a share of people`);
    if (/simulation|envi-met|model/i.test(l.method) && !["simulation", "projection", "inference"].includes(l.kind)) P.push(`${l.key}: a model labelled ${l.kind}`);
    if (l.kind === "recommendation" && /mandatory|required by law|compulsory/i.test(l.text)) P.push(`${l.key}: a proposal labelled mandatory`);
    if (l.kind === "legal" && /propos|recommend/i.test(l.text)) P.push(`${l.key}: a proposal labelled a legal requirement`);
    if (l.kind === "announcement" && /\b(disbursed|released to|spent)\b/i.test(l.text)) P.push(`${l.key}: an announcement recorded as money released`);
    if (/advisory/i.test(l.text) && /\b(grant|funded|award)\b/i.test(l.text)) P.push(`${l.key}: advisory work recorded as a grant`);
    if (/avoided loss|losses avoided|loss avoided/i.test(l.text)) P.push(`${l.key}: an avoided loss with no measurement`);
    if (!ids.has(l.src)) P.push(`${l.key}: unknown source id ${l.src}`);
    if (!l.dest.length || l.dest.some(d => !/^\/[a-z0-9/-]*\/$/.test(d) || !has(d.slice(1) + "index.html"))) P.push(`${l.key}: a destination page that does not exist`);
    if (l.num === 0 || l.den === 0) P.push(`${l.key}: an unknown written as zero`);
  }
  if (new Set(keys).size !== keys.length) P.push("duplicate line keys");
  if (new Set(M.sources.map(s => s.id)).size !== M.sources.length) P.push("duplicate source ids");
  if (new Set(M.sources.map(s => s.url)).size !== M.sources.length) P.push("one address under two source ids (an alias)");
  const what = M.rows.map(r => r.what); if (new Set(what).size !== what.length) P.push("duplicate comparison rows");
  const yr = M.years.rows.map(r => r.c[0]); if (new Set(yr).size !== yr.length) P.push("a policy year recorded twice");
  for (const r of M.rows) {
    if (r.keys.some(k => !lk.has(k))) P.push(`${r.what}: rests on a line that does not exist (an unsupported edge)`);
    const kinds = r.keys.map(k => (L(k) || {}).kind);
    if (kinds.every(k => k === "announcement" || k === "recommendation") && /\b(paid|released|disbursed|delivered|activated)\b/i.test(r.status)) P.push(`${r.what}: an announcement recorded as delivery`);
    if (r.kind !== "financial" && !/^Not applicable/.test(r.carrier)) P.push(`${r.what}: a fund, budget or protocol recorded as a risk carrier`);
    if (/\b(SEWA|IFRC|DREF|Red Cross|Red Crescent|welfare|ministry)\b/i.test(r.carrier) && !/^Not applicable/.test(r.carrier)) P.push(`${r.what}: a non-risk-bearer recorded as a risk carrier`);
    if (/allocat/i.test(r.money) && /\bpaid\b/i.test(r.money)) P.push(`${r.what}: an allocation recorded as a payment`);
    for (const f of ["decides", "pays", "delivers", "verifies", "carrier", "money", "status"]) if (r[f] === 0 || r[f] === "0" || r[f] === "") P.push(`${r.what}: ${f} unknown written as zero or blank`);
    if (/total|combined|in all/i.test(r.money)) P.push(`${r.what}: money totalled`);
  }
  for (const [c, ops] of Object.entries(M.ops)) for (const o of ops) {
    const delivered = o.keys.some(k => (L(k) || {}).kind === "delivery");
    if (!delivered && /\bactivated\b/i.test(o.status) && !/\b(no|never|not) (activation|activated)|never activated|no activation/i.test(o.status)) P.push(`${c} ${o.code}: a protocol recorded as an activation`);
    if (o.keys.some(k => !lk.has(k))) P.push(`${c} ${o.code}: an unknown line`);
    if (!/\b(19|20)\d\d\b/.test(o.status)) P.push(`${c} ${o.code}: a status with no date, shown as current`);
  }
  for (const [st, v] of Object.entries(M.pilot.found)) if (st !== "Named" || !lk.has(v.all)) P.push(`pilot: stage ${st} marked found for every city without a line`);
  for (const [city, v] of Object.entries(M.pilot.reported)) { if (!/not a sanction/i.test(v.text)) P.push(`pilot: ${city} news recorded as a sanction`); if (!lk.has(v.line)) P.push(`pilot: ${city} rests on no line`); }
  for (const g of M.groups) if (g.a.length !== M.groups[0].a.length || g.a.length !== T.QUESTIONS.length) P.push(`${g.name}: not six answers`);
  for (const g of M.groups) for (const a of g.a) if (typeof a === "object" && !lk.has(a.k)) P.push(`${g.name}: an answer resting on no line`);
  return P;
}
{
  const p = audit(model()); ok(!p.length, "audit: the real records pass every negative test" + (p.length ? ": " + p.join("; ") : ""));
  const cases = [
    ["surface temperature labelled air temperature", M => { M.lines.find(l => l.key === "a-area").units = "°C (air)"; M.lines.find(l => l.key === "a-area").measure = "land surface temperature"; }],
    ["a satellite reading labelled air temperature", M => { const l = M.lines.find(l => l.key === "a-method"); l.measure = "air temperature"; }],
    ["a market share labelled a worker share", M => { M.lines.find(l => l.key === "a-markets").units = "per cent of markets' workers"; }],
    ["a model labelled observed", M => { M.lines.find(l => l.key === "t-envimet").kind = "observation"; }],
    ["a proposed break labelled mandatory", M => { M.lines.find(l => l.key === "a-bocw").text += " It is mandatory."; }],
    ["an announcement recorded as disbursement", M => { M.lines.find(l => l.key === "p-pilot").text += " Funds were disbursed."; }],
    ["a listed city recorded as an implementer", M => { M.pilot.found.Delivered = { all: "p-pilot" }; }],
    ["advisory work recorded as a grant", M => { M.lines.find(l => l.key === "p-ndma").text += " The advisory was funded by a grant."; }],
    ["a duplicate alias", M => { M.sources.push(Object.assign({}, M.sources[0], { id: "uhr-cse-delhi-2" })); }],
    ["a duplicate payout year", M => { M.years.rows.push(clone(M.years.rows[0])); }],
    ["a non-risk-bearer as underwriter", M => { M.rows.find(r => /2023/.test(r.what)).carrier = "SEWA"; }],
    ["an allocation recorded as a payment", M => { M.rows.find(r => /MDRBD032/.test(r.what)).money = "CHF 249,271 allocated and paid"; }],
    ["an EAP recorded as an activation", M => { M.ops.Nepal[0].status = "Approved 28 November 2025; activated"; }],
    ["an unsupported avoided loss", M => { M.lines.find(l => l.key === "c-bd-fr").text += " This meant losses avoided of BDT 1 crore."; }],
    ["an unknown coerced to zero", M => { M.rows[0].money = 0; }],
    ["an invalid source id", M => { M.lines[0].src = "uhr-nowhere"; }],
    ["a stale destination", M => { M.lines[0].dest = ["/no-such-page/"]; }],
    ["an outdated status shown as current", M => { M.ops["Viet Nam"][0].status = "Not activated"; }],
    ["an unsupported edge", M => { M.rows[0].keys = ["no-such-line"]; }],
    ["a total of money", M => { M.rows[2].money = "INR 7,600 and INR 36,13,607, combined"; }],
    ["an announcement row shown as delivered", M => { M.rows[0].status = "Delivered in 12 cities"; }]
  ];
  for (const [name, f] of cases) { const M = model(); f(M); ok(audit(M).length > 0, `audit catches ${name}`); }
}

// ---- 3. the gate ----
const LN = B.lines(), shownKeys = new Set(LN.filter(l => l.shown).map(l => l.key)), held = LN.filter(l => !l.shown);
ok(LN.every(l => l.shown === G.found(l.src, l.terms)), "every line's shown state is found(source, terms)");
ok(LN.filter(l => l.shown).length >= LN.length - 3, `most lines passed the source check (${LN.length - held.length} of ${LN.length})`);
const pages = { shade: "plan/field-check/index.html", time: "plan/investment/warnings/index.html", pay: "paying-when-heat-strikes/insurance/tools/index.html", rank: "paying-when-heat-strikes/insurance/index.html", compare: "paying-when-heat-strikes/index.html", pilot: "fund/public-finance/index.html", delhi: "cities/delhi/index.html" };
const esc = s => String(s).replace(/[&<>"]/g, c => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;" }[c]));
const html = Object.fromEntries(Object.entries(pages).map(([k, f]) => [k, has(f) ? read(f) : ""]));
const allHtml = Object.values(html).join("");
ok(held.every(l => !allHtml.includes(esc(l.text))), "no held line reaches a page" + (held.length ? ` (held: ${held.map(l => l.key).join(", ")})` : ""));
const D = has("data/static/who-carries-heat-risk.json") ? JSON.parse(read("data/static/who-carries-heat-risk.json")) : null;
ok(D && D.lines.every(l => shownKeys.has(l.key)) && D.mechanisms.every(m => m.lines.every(k => shownKeys.has(k))), "the open data holds only lines and rows that passed");
ok(D && !D.mechanisms.some(m => /total/i.test(JSON.stringify(m))) && D.reinsurers.denominator === 50, "the open data keeps the denominator (50) and totals nothing");
ok(D && !/2026-05-0[1-3]|EXAMPLES|Example: ward/.test(JSON.stringify(D)), "the synthetic worked examples stay out of the open data");
ok(has("data/static/who-carries-heat-risk.csv") && read("data/static/who-carries-heat-risk.csv").split("\n")[0].startsWith("what,kind,decides"), "the CSV has its header");
const llms = has("llms-full.txt") ? read("llms-full.txt") : "";
ok(llms.includes(T.PASSAGE.h) && held.every(l => !llms.includes(l.text)), "llms-full.txt has the section and no held line");

// ---- 4. the pages ----
for (const [k, f] of Object.entries(pages)) {
  const h = html[k], a = `<!--uhr-${k}-->`, b = `<!--/uhr-${k}-->`;
  ok(h.split(a).length === 2 && h.split(b).length === 2, `${f}: one <!--uhr-${k}--> block`);
}
const inner = (h, k) => { const a = `<!--uhr-${k}-->`, i = h.indexOf(a), j = h.indexOf(`<!--/uhr-${k}-->`); return i < 0 ? "" : h.slice(i + a.length, j); };
ok(inner(html.shade, "shade").includes(B.shadeSection()) && inner(html.time, "time").includes(B.timeSection()) && inner(html.pay, "pay").includes(B.paySection()), "the three tools match a fresh render (a second build changes nothing)");
for (const k of ["shade", "time", "pay"]) ok(inner(html[k], k).includes(T.PASSAGE.h) && inner(html[k], k).includes('aria-current="step"'), `${k}: the passage joins the three tools and marks this page`);
ok(/data-dz="Heat map, read closely"/.test(html.delhi) && /id="delhi-heat-map"/.test(html.delhi), "Delhi: the section carries its rail label");
ok(/Not found in the sources read/.test(inner(html.pilot, "pilot")) && (inner(html.pilot, "pilot").match(/uhr-yes/g) || []).length === T.PILOT.cities.length, "pilot: only the Named stage is found, for each of the 12 cities");
ok(inner(html.compare, "compare").includes('id="uhr-compare"') && /data-filter hidden|hidden data-filter/.test(inner(html.compare, "compare")), "comparison: the table is there without JavaScript, the filter appears with it");
ok(T.COUNTRIES.every(c => inner(html.compare, "compare").includes(`<strong>${c}.</strong>`)), "humanitarian: all eight countries are listed, with no operation found said as such");
ok(inner(html.rank, "rank").includes(esc(T.NONE)) && inner(html.rank, "rank").includes(T.NYE), "reinsurers: the coverage ledger uses the brief's wording and says what was not examined");
// voice and money
const words = JSON.stringify(T) + JSON.stringify(C.LINES.map(l => [l.text, l.limit, l.contrary]));
ok(!/\b(should|must|ought to|needs to)\b/i.test(words.replace(/must not be|Rules/g, "")), "voice: no should, must or needs to in the site's words");
ok(!/\u2014/.test(words + read("urban-heat-risk/uhr-core.js") + read("urban-heat-risk/uhr.js")), "voice: no em dashes");
ok(!/\b(failed|neglect|ignored|worst|best performing)\b/i.test(words), "voice: no blame words and no ranking");
for (const f of ["urban-heat-risk/uhr.js", "urban-heat-risk/uhr-core.js"]) ok(!/localStorage|sessionStorage|fetch\(|XMLHttpRequest/.test(read(f)), `${f}: nothing stored or sent`);
const V = (read("index.html").match(/styles\.css\?v=(\d+)/) || [])[1];
ok(Object.values(html).every(h => !h.includes("/urban-heat-risk/") || h.includes(`/urban-heat-risk/uhr.css?v=${V}`)), "the stylesheet carries the current cache version");

if (bad) { console.error(`check-urban-heat-risk: ${bad} problem(s)`); process.exit(1); }
console.log("ok check-urban-heat-risk");
