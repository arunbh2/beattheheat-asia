#!/usr/bin/env node
// Common Shade: checks the monthly heat briefing (tools/signals-edition.js, data/site/signals-editions/).
//   node tools/check-signals-edition.js
// Fixtures (never published) hold a clock and move it: a step belongs to the month it happened in, whatever day the page is
// built; a scheduled date counts only once it is reached; a later record or correction never rewrites a kept month; an empty
// month says so. Then the real editions, their permanent pages, text and calendar files, and the opening of /signals/.
"use strict";
const ORIGIN = require("./site-origin.js");
const fs = require("fs"), path = require("path"), E = require("./signals-edition.js"), V = require("./signals-edition-view.js"), F = require("./signals-feeds.js"), SM = require("./signals-model.js");
const ROOT = E.ROOT, fails = [], ok = (c, m) => { if (!c) fails.push(m); }, read = f => fs.readFileSync(path.join(ROOT, f), "utf8");
const esc = s => String(s == null ? "" : s).replace(/[&<>"]/g, c => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;" }[c]));

// ---- fixtures ----
const CH = { urls: { "https://gov.example/r": [{ kind: "content", batch: "f", checked: "2026-12-20", status: "OK", terms: { rule: true } }] } };
const S0 = { id: "gov", type: "original", label: "Ministry, 2026: Rule", url: "https://gov.example/r" }, ev = [{ source: "gov", establishes: "f", terms: ["rule"] }];
const ms = (id, step, date, x) => Object.assign({ id, step, date, note: "n", evidence: ev }, x), rec = (id, milestones, x) => Object.assign({ id, kind: "commitment", date: milestones[0].date, title: id, summary: "s", who: "w", where: "x", places: ["singapore"], sources: [S0], deliverables: [{ id: "d", what: "A rule", milestones }] }, x);
const find = (id, date, x) => Object.assign({ id, kind: "finding", date, title: id, summary: "s", who: "w", where: "x", places: ["india"], sources: [S0] }, x);
const D = { signals: [
  rec("sig-nov-rule", [ms("a", "adopted", "2026-11-20"), ms("b", "effective", "2026-12-01", { scheduled: true })]),          // a November rule that takes effect in December
  rec("sig-nov-only", [ms("a", "announced", "2026-11-30")], { added: "2026-12-05" }),                                      // announced in November, added here in December
  rec("sig-many", [ms("a", "announced", "2026-12-03"), ms("b", "adopted", "2026-12-31"), ms("c", "effective", "2027-01-10", { scheduled: true })]),
  find("sig-study", "2026-12-15"), find("sig-month-only", "2026-12")
] };
const at = (from, to, day) => E.select(D, CH, from, to, day).map(r => r.anchor), dec = day => at("2026-12-01", "2026-12-31", day);
ok(at("2026-11-01", "2026-11-30", "2026-11-30").join() === "sig-nov-rule--d--a,sig-nov-only--d--a", "30 November: November holds its two steps and not the rule's December date");
ok(dec("2026-11-30").length === 0, "30 November: a December date still ahead is not listed as reached");
ok(dec("2026-12-01").join() === "sig-nov-rule--d--b", "1 December: the November rule's effective date belongs to December");
ok(!dec("2026-12-31").includes("sig-nov-only--d--a"), "a November announcement added here in December stays in November");
ok(dec("2026-12-15").length === 3 && !dec("2026-12-15").includes("sig-many--d--b"), "a partial month lists only the days reached");
ok(dec("2026-12-31").length === 4 && dec("2026-12-31").includes("sig-many--d--b"), "31 December: the last day is included");
ok(dec("2027-01-01").join() === dec("2026-12-31").join() && dec("2027-02-10").join() === dec("2026-12-31").join(), "1 January and a February build: December is the same month");
ok(!dec("2026-12-31").includes("sig-month-only"), "a record dated only to the month is not given a day");
const T = E.totals(E.select(D, CH, "2026-12-01", "2026-12-31", "2026-12-31")); ok(T.steps === 4 && T.initiatives === 3, "steps and initiatives are counted apart");
ok(at("2027-01-01", "2027-01-31", "2027-01-31").join() === "sig-many--d--c", "the same initiative's January step belongs to January");

const FX = { id: "2026-12", title: "December 2026 heat briefing", period: { from: "2026-12-01", to: "2026-12-31" }, covered_to: "2026-12-25", checked: "2026-12-26", closed: null, deck: "d", short: "s",
  lead: { record: "sig-nov-rule", anchor: "sig-nov-rule--d--b", h: "h", text: ["t"], question: "q?", src: [["sig-nov-rule", "gov"]] }, synthesis: ["s"], items: [], connections: [], unconfirmed: ["u"], ahead: { month: "January 2027", dates: [], questions: ["q?"] } };
FX.snapshot = E.snapshot(FX, D, CH); FX.notes = Object.fromEntries(FX.snapshot.rows.map(r => [r.anchor, "n"]));
ok(!E.validate(FX, D, CH).length, "fixture: a partial edition is valid: " + E.validate(FX, D, CH).join("; "));
const no = (x, m) => ok(E.validate(Object.assign({}, FX, x), D, CH).length > 0, "refused: " + m);
no({ closed: "2026-12-28" }, "closing a month before it has ended");
no({ closed: "2027-01-02" }, "closing without covering the last day and checking again");
no({ covered_to: "2026-12-30" }, "covering days after the check");
no({ snapshot: Object.assign({}, FX.snapshot, { rows: FX.snapshot.rows.slice(1) }) }, "a snapshot edited by hand");
no({ ahead: { month: "January 2027", dates: [], questions: ["An inspection report is due"] } }, "a question written as an event");
no({ ahead: { month: "January 2027", dates: [{ id: "x", date: "2027-01-10", record: "sig-many", source: "gov" }], questions: [] } }, "a date ahead that its source does not give");
no({ lead: Object.assign({}, FX.lead, { text: ["It covers 900 sites"] }) }, "a figure that is not in the record");
const st = E.status(FX, "2026-12-26"); ok(st.label === "December so far" && st.range === "1 to 25 December 2026" && !st.complete, "a partial month says how far it goes");
ok(!E.status(FX, "2027-01-05").complete && /has ended/.test(E.status(FX, "2027-01-05").note), "a month ending does not close its edition");
ok(E.status(Object.assign({}, FX, { closed: "2027-01-03", covered_to: "2026-12-31" }), "2027-01-05").label === "December 2026, complete", "a closed edition reads as complete");
// a correction and a late record after the snapshot: shown beside the edition, never written into it
const later = JSON.parse(JSON.stringify(D)); later.signals[3].date = "2026-12-14"; later.signals.push(find("sig-late", "2026-12-20"));
const N = E.since(FX, later, CH, "2027-01-20"), was = JSON.stringify(FX.snapshot);
ok(N.late.some(r => r.record === "sig-late") && N.changed.some(x => x.was.record === "sig-study" && x.now.date === "2026-12-14") && N.later.some(r => r.anchor === "sig-many--d--c"), "late records, changed dates and later steps are listed since the edition");
const page = V.pageBody(FX, later, esc, { today: "2027-01-20", since: N, others: [] });
ok(JSON.stringify(FX.snapshot) === was && /id="since"/.test(page) && /14 December 2026/.test(page), "the page shows a later correction and the kept month is unchanged");
// an empty month
const empty = Object.assign({}, FX, { snapshot: { taken: "2026-12-26", rows: [], hash: E.hash([]) }, notes: {} });
empty.lead = null; ok(!E.validate(empty, D, CH).length, "an empty month is a valid edition: " + E.validate(empty, D, CH).join("; "));
const eh = V.view(empty, D, esc, { home: true, today: "2026-12-26" }); V.markdown(empty, D, "2026-12-26");
ok(/No date announced by an issuer was found/.test(eh.opening) && !/ahead\.ics/.test(eh.opening), "no confirmed date ahead: the watch says so and offers no calendar");
ok(/No dated step in December has been confirmed yet/.test(eh.opening) && /No dated step in December/.test(eh.chron) && !/November/.test(eh.opening + eh.chron), "an empty month is stated, never filled");
ok(E.current([{ id: "2026-12" }, { id: "2027-01" }]).id === "2027-01" && E.current([{ id: "2026-12" }]).id === "2026-12", "the newest edition leads, and none is made by a month passing");
ok(F.moved(D, "2027-02-10", () => "x").past.every(m => m.date >= "2026-12-27"), "the rolling window moves on while the edition stays");

// ---- the real editions ----
const L = require("./signals-text.js").load(), CHECKS = JSON.parse(read("data/site/signals-checks.json")), all = E.all(), cur = E.current(all), today = new Date().toISOString().slice(0, 10);
const home = read("signals/index.html"), everything = home + read("signals/cards.json").replace(/\\"/g, '"'), llms = read("llms-full.txt");
ok(all.length > 0, "at least one edition");
for (const x of all) {
  E.validate(x, L, CHECKS).forEach(p => ok(false, p));
  const base = `signals/${x.id}`, h = read(`${base}/index.html`), main = h.slice(h.indexOf("<main"), h.indexOf("</main>")), md = read(`${base}/briefing.md`), ics = read(`${base}/ahead.ics`), s = E.status(x, today);
  ok((main.match(/<h1/g) || []).length === 1 && main.includes(esc(x.title)), `${x.id}: one title`);
  ok(h.includes(`<link rel="canonical" href="${ORIGIN.SITE}/${base}/"`), `${x.id}: its own canonical address`);
  ok(main.includes(esc(s.label)) && main.includes(SM.date(x.checked)), `${x.id}: the page says how much of the month is covered and when it was checked`);
  x.snapshot.rows.forEach(r => { ok(main.includes(`href="/signals/#${r.anchor}"`), `${x.id}: links ${r.anchor}`); ok(new RegExp(`id=\\\\?"${r.anchor}`).test(everything), `${x.id}: the anchor ${r.anchor} exists on Signals`); ok(md.includes(r.title), `${x.id}: the text names ${r.record}`); });
  x.items.forEach(i => ok(main.includes(`id="${i.id}"`) && md.includes(i.h), `${x.id}: item ${i.id} on the page and in the text`));
  x.unconfirmed.forEach(u => ok(main.includes(esc(u)) && md.includes(u), `${x.id}: what is not confirmed is said on both`));
  ok((ics.match(/BEGIN:VEVENT/g) || []).length === x.ahead.dates.length && ics.split("\r\n").every(l => Buffer.byteLength(l) <= 75), `${x.id}: the calendar holds only the announced dates`);
  x.ahead.questions.forEach(q => ok(!ics.includes(q.slice(0, 30)), `${x.id}: a question never enters the calendar`));
  const ids = [...main.matchAll(/ id="([^"]+)"/g)].map(m => m[1]); ok(new Set(ids).size === ids.length, `${x.id}: no id used twice`);
  [...main.matchAll(/href="#([^"]+)"/g)].forEach(m => ok(ids.includes(m[1]), `${x.id}: #${m[1]} exists`));
  ok(read("sitemap.xml").includes(`/${base}/</loc>`), `${x.id}: in the sitemap`);
}
if (cur) {
  const main = home.slice(home.indexOf("<main"), home.indexOf("</main>")), pos = id => main.indexOf(`id="${id}"`);
  ok(pos("records") > 0 && pos("records") < pos("edition") && pos("edition") < pos("dates") && pos("dates") < pos("moved") && pos("ahead") > 0, "Signals opens with the records, then the month, its dates and the rolling window");
  ok(main.includes(`href="/signals/${cur.id}/"`) && main.includes(esc(cur.lead.h)), "the opening leads to the month's permanent page");
  const ids = [...main.matchAll(/ id="([^"]+)"/g)].map(m => m[1]); ok(new Set(ids).size === ids.length, "Signals: no id used twice: " + ids.filter((x, i) => ids.indexOf(x) !== i).slice(0, 5));
  ok(llms.includes(cur.lead.h) && llms.includes(`/signals/${cur.id}/`), "llms-full.txt carries the month's finding and its address");
}
if (fails.length) { fails.slice(0, 40).forEach(f => console.log("  FAIL " + f)); console.log(`\n${fails.length} problem(s). Edition files: data/site/signals-editions/; how a month is made and closed: docs/signals-monthly.md`); process.exit(1); }
console.log(`signals edition check passed: month boundaries, partial, empty, late and corrected months on fixtures; ${all.length} edition(s), newest ${cur.id} (${E.status(cur, today).label}, ${cur.snapshot.rows.length} steps)`);
