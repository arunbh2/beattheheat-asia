#!/usr/bin/env node
// Common Shade: checks Assess a heat investment (/plan/investment/) in a browser (Phase 5.2, December 2026). Synthetic
// answers typed by the check only; nothing is published. Covers: every route at 390x844, 1440x900, 320, 768 and 1024 with
// no sideways scroll and no script error, offline (only the local server answers); first visit writes nothing; Save asks
// first, then saves and reads back; temporary mode writes nothing and says so; a failed save (storage that throws) never
// says "Saved"; the comparison reproduces the oracle (64 and 66, the switch at 62.5 points); the note is a blank worksheet
// until something is entered and is marked "Draft for local review"; the plan changes only after the diff is confirmed,
// once; /my/ resumes at the page last saved from; export, import with a preview, delete after confirming; no answer in any
// address or request; print hides the controls; without JavaScript the pages still read. Needs the server on 8765.
"use strict";
const { chromium } = require("playwright");
const B = process.env.BASE || "http://localhost:8765", R = B + "/plan/investment/";
const T = require("./heat-investment-text.js");
let fails = 0; const ok = (c, m) => { console.log(`  ${c ? "ok  " : "FAIL"} ${m}`); if (!c) fails++; };
const wide = p => p.evaluate(() => document.documentElement.scrollWidth - document.documentElement.clientWidth);
const KEY = "cs-heat-assessment-v1", SECRET = "zq-synthetic-answer-7781";
const routes = T.ROUTES.map(r => r.path).concat(T.SECTOR_LIST.map(s => `${T.BASE}sectors/${s.slug || s.id}/`));

(async () => {
  const b = await chromium.launch();
  const mk = async (vp, opts = {}) => {
    const ctx = await b.newContext({ viewport: vp, acceptDownloads: true, ...opts });
    const reqs = [];
    await ctx.route(/^https?:\/\/(?!localhost|127\.0\.0\.1)/, r => r.abort());
    ctx.on("request", q => reqs.push(q.url() + " " + (q.postData() || "")));
    const p = await ctx.newPage(), errs = [];
    p.on("pageerror", e => errs.push(e.message));
    p.on("dialog", d => d.accept());
    return { ctx, p, errs, reqs };
  };

  // 1. every route at five widths
  for (const [w, h] of [[390, 844], [1440, 900], [320, 700], [768, 1000], [1024, 800]]) {
    const { ctx, p, errs } = await mk({ width: w, height: h });
    let bad = [];
    for (const r of routes) { await p.goto(B + r, { waitUntil: "load" }); if (await wide(p) > 0) bad.push(r); }
    ok(!bad.length, `no sideways scroll at ${w}px on ${routes.length} routes${bad.length ? ": " + bad.join(", ") : ""}`);
    ok(!errs.length, `no script error at ${w}px${errs.length ? ": " + errs[0] : ""}`);
    if (w === 390) ok(await p.evaluate(k => localStorage.getItem(k), KEY) === null, "visiting every page writes nothing to this browser");
    await ctx.close();
  }

  // 2. opening, save, temporary mode, comparison, note, plan, /my/
  {
    const { ctx, p, errs, reqs } = await mk({ width: 390, height: 844 });
    await p.goto(R, { waitUntil: "load" });
    ok((await p.textContent("h1")).trim() === T.OPEN.title, "the opening heading is \"Assess a heat investment\"");
    ok(await p.isVisible("ol.hia-tasks"), "the five tasks are an ordered list");
    await p.fill("#hia-keep", SECRET); await p.waitForTimeout(50);
    ok(await p.evaluate(k => localStorage.getItem(k), KEY) === null, "typing writes nothing until Save");
    await p.click("#hia-temp");
    ok(await p.isDisabled("#hia-save") && /nothing will be saved/i.test(await p.textContent("#hia-status")) && await p.evaluate(k => localStorage.getItem(k), KEY) === null, "temporary mode turns Save off, writes nothing and says so");
    await p.click("#hia-temp"); await p.click("#hia-save");
    ok(await p.isVisible("#hia-scope"), "the first save explains what will be kept before saving");
    await p.click("#hia-scope-ok");
    ok(/Saved in this browser/.test(await p.textContent("#hia-status")) && (await p.evaluate(k => localStorage.getItem(k), KEY) || "").includes(SECRET), "Save keeps the assessment and says so");
    // comparison oracle
    await p.goto(R + "compare/", { waitUntil: "load" });
    await p.check("#hia-compare-confirmed"); await p.fill("#hia-compare-objective", "synthetic objective");
    await p.click("#hia-add-option"); await p.click("#hia-add-option");
    await p.fill('[data-l="options|0|label"]', "Option one"); await p.fill('[data-l="options|1|label"]', "Option two");
    for (const i of [0, 1]) for (const g of T.GATES.map(x => x[0])) await p.selectOption(`[data-gate="${i}|${g}"]`, "met");
    for (const c of ["capex", "opex"]) await p.selectOption(`[data-crit="${c}|kind"]`, "rubric");
    await p.fill('[data-cell="0|capex|value"]', "80"); await p.fill('[data-cell="0|opex|value"]', "40");
    await p.fill('[data-cell="1|capex|value"]', "50"); await p.fill('[data-cell="1|opex|value"]', "90");
    await p.fill("#w-capex", "60"); await p.fill("#w-opex", "40"); await p.waitForTimeout(100);
    const res = (await p.textContent("#hia-result")).replace(/\s+/g, " ");
    if (process.env.DEBUG) console.log(res);
    ok(/64\.0/.test(res) && /66\.0/.test(res) && /62\.5 points/.test(res), "the comparison gives 64 and 66 and the switch at 62.5 points");
    ok(/Order changes with priorities/.test(res) && !/best|winner|rank/i.test(res), "the reading is a condition, never a ranking");
    await p.click("#hia-save");
    // the note, and the plan
    await p.goto(R + "note/", { waitUntil: "load" });
    const note = await p.textContent("main");
    ok(/Draft for local review/.test(note), "the note is marked \"Draft for local review\"");
    ok(note.includes(SECRET), "the note reads the visitor's own answers");
    // /my/ resumes at the last page saved from
    await p.goto(B + "/my/", { waitUntil: "load" }); await p.waitForTimeout(200);
    const href = await p.$eval('a[href^="/plan/investment/"]', a => a.getAttribute("href")).catch(() => "");
    ok(href === "/plan/investment/compare/", `/my/ resumes the assessment where it was last saved (${href || "none"})`);
    // print
    await p.goto(R + "warnings/", { waitUntil: "load" }); await p.emulateMedia({ media: "print" });
    ok(!(await p.isVisible("#hia-bar")), "print hides the assessment controls");
    await p.emulateMedia({ media: "screen" });
    ok(!reqs.some(x => x.includes(SECRET)), "no request or address carries an answer");
    ok(!errs.length, `no script error in the flow${errs.length ? ": " + errs[0] : ""}`);
    // export, delete, import with preview
    await p.goto(R, { waitUntil: "load" });
    await p.click(".hia-more summary");
    const [dl] = await Promise.all([p.waitForEvent("download"), p.click("#hia-export")]);
    const file = await dl.path();
    await p.click("#hia-delete");
    ok(/Deleted/.test(await p.textContent("#hia-status")) && !(await p.evaluate(k => localStorage.getItem(k) || "", KEY)).includes(SECRET), "delete asks, then removes the assessment");
    await p.setInputFiles("#hia-import", file); await p.waitForTimeout(200);
    ok(/Nothing changes until you confirm/.test(await p.textContent("#hia-preview")) && !(await p.evaluate(k => localStorage.getItem(k) || "", KEY)).includes(SECRET), "import shows a preview and changes nothing yet");
    await p.click("#hia-imp-ok");
    ok((await p.evaluate(k => localStorage.getItem(k) || "", KEY)).includes(SECRET), "confirming the import saves it");
    await ctx.close();
  }

  // 2b. from a plan action to the note and back: the plan changes only after the diff is confirmed, and never twice
  {
    const { ctx, p } = await mk({ width: 1440, height: 900 });
    const lever = (await p.goto(R, { waitUntil: "load" }), await p.evaluate(() => (window.HIA_DEF && window.HIA_DEF.levers[0] || {}).id));
    await p.evaluate(() => localStorage.setItem("bth-plan-v1", JSON.stringify({ levers: [] })));
    await p.goto(R + "?action=" + encodeURIComponent(lever), { waitUntil: "load" });
    await p.fill("#hia-keep", "synthetic service"); await p.click("#hia-save"); await p.click("#hia-scope-ok");
    await p.goto(R + "note/", { waitUntil: "load" });
    await p.click("#hia-plan-diff");
    ok(/Would add to your plan/.test(await p.textContent("#hia-plan-out")) && (await p.evaluate(() => JSON.parse(localStorage.getItem("bth-plan-v1")).levers.length)) === 0, "the plan shows what would change and changes nothing yet");
    await p.click("#hia-plan-ok");
    await p.click("#hia-plan-diff");
    const lv = await p.evaluate(() => JSON.parse(localStorage.getItem("bth-plan-v1")).levers);
    ok(lv.length === 1 && lv[0] === lever && /Nothing to add/.test(await p.textContent("#hia-plan-out")), "Add to my plan adds the action once, and a second look offers nothing more");
    await ctx.close();
  }


  // 2c. the funding case review: costs traced, a common failure routed, the note's funding case, print and keyboard
  {
    const { ctx, p, errs, reqs } = await mk({ width: 390, height: 844 });
    await p.goto(R + "review/", { waitUntil: "load" });
    ok((await p.textContent("h1")).trim() === T.REVIEW.h1 && (await p.textContent("main")).includes(T.REVIEW.intro), "the review opens with its question and intro");
    await p.focus("#rv-start"); await p.keyboard.press("Enter");
    ok(await p.evaluate(() => !!document.activeElement.closest("#quick")), "keyboard: Start the review moves focus to the first question");
    await p.fill("#hia-review-q-protect-answer", SECRET);
    const line = async (i, o) => { await p.click("#rv-add-cost"); for (const [k, v] of Object.entries(o)) { const sel = `[data-l="review.costs|${i}|${k}"]`; if (typeof v === "boolean") await p.check(sel); else if (await p.$eval(sel, e => e.tagName) === "SELECT") await p.selectOption(sel, v); else await p.fill(sel, v); } };
    const C = { currency: "XXX", year: "2026" };
    await line(0, { ...C, desc: "direct", amount: "100", alloc: "direct", reason: "r", ref: "doc" });
    await line(1, { ...C, desc: "shared", amount: "200", alloc: "shared", share: "25", reason: "r", ref: "d", restUnrelated: true });
    await line(2, { ...C, desc: "open", amount: "100", alloc: "unresolved" });
    await line(3, { ...C, desc: "other", amount: "100", alloc: "unrelated", reason: "known other use" });
    let out = (await p.textContent("#rv-costout")).replace(/\s+/g, " ");
    ok(/30%/.test(out) && /150/.test(out) && /500/.test(out), "costs: 150 of 500 traced, 30% of the entered budget");
    await p.fill('[data-l="review.costs|1|ref"]', ""); out = (await p.textContent("#rv-costout")).replace(/\s+/g, " ");
    ok(/20%/.test(out), "costs: without the split's reference the shared line is not traced");
    await p.fill('[data-l="review.costs|1|ref"]', "d");
    await p.fill('[data-l="review.costs|2|year"]', "2025"); out = (await p.textContent("#rv-costout")).replace(/\s+/g, " ");
    ok(/withheld/.test(out) && /price years/.test(out), "costs: mixed price years withhold the share and say why");
    await p.fill('[data-l="review.costs|2|year"]', "2026");
    await p.click("#risk-detail summary"); await p.click("#rv-add-pathway");
    await p.fill('[data-l="review.pathways|0|func"]', "cooling a ward"); await p.selectOption('[data-l="review.pathways|0|exposed"]', "users");
    await p.fill('[data-l="review.pathways|0|control"]', "a generator on the same feeder"); await p.selectOption('[data-l="review.pathways|0|controlState"]', "proposed");
    await p.check('[data-l="review.pathways|0|sameInput"]'); await p.check('[data-l="review.pathways|0|critical"]');
    const risk = await p.textContent("#rv-risk");
    ok(/Review in depth/.test(risk) && /same supply/.test(risk), "risk: a fallback on the same supply goes to Review in depth");
    await p.click("#hia-save"); if (await p.isVisible("#hia-scope")) await p.click("#hia-scope-ok");
    ok((await p.evaluate(k => localStorage.getItem(k) || "", KEY)).includes('"sameInput":true'), "the review is saved inside the same assessment");
    await p.goto(R + "note/", { waitUntil: "load" });
    const fc = (await p.textContent("#hia-fcase")).replace(/\s+/g, " ");
    ok(/Review in depth/.test(fc) && /30%/.test(fc), "the note's funding case keeps the traced costs beside the unresolved risk");
    await p.goto(R + "review/", { waitUntil: "load" });
    ok(/Continue the review/.test(await p.textContent("#rv-start")), "a started review reads Continue the review");
    await p.emulateMedia({ media: "print" });
    ok(!(await p.isVisible("#hia-bar")) && await p.locator(".hia-print-only table").first().isVisible() && await p.evaluate(() => [...document.querySelectorAll(".hia-print-only table")].every(t => t.getClientRects().length > 0)), "print hides the controls and keeps the blank worksheets");
    await p.emulateMedia({ media: "screen" });
    ok(!reqs.some(x => x.includes(SECRET) || /amount|XXX/.test(new URL(x.split(" ")[0]).search)), "no request or address carries an answer or an amount");
    ok(!errs.length, `no script error in the review${errs.length ? ": " + errs[0] : ""}`);
    await ctx.close();
  }

  // 3. a failed save never says "Saved"; a blank note is a worksheet
  {
    const { ctx, p } = await mk({ width: 390, height: 844 });
    await ctx.addInitScript(() => { Storage.prototype.setItem = function () { throw new Error("quota"); }; });
    await p.goto(R + "note/", { waitUntil: "load" });
    ok(await p.isVisible(".hia-note-blank, #hia-note-blank"), "with nothing entered the note page is a blank worksheet, not a note");
    await p.goto(R, { waitUntil: "load" });
    await p.fill("#hia-keep", "water point"); await p.click("#hia-save"); if (await p.isVisible("#hia-scope")) await p.click("#hia-scope-ok");
    const s = await p.textContent("#hia-status");
    ok(/Not saved/.test(s) && !/^Saved/.test(s), "when the browser refuses to store it, the page says Not saved");
    await ctx.close();
  }

  // 4. without JavaScript
  {
    const ctx = await b.newContext({ javaScriptEnabled: false, viewport: { width: 390, height: 844 } }), p = await ctx.newPage();
    await p.goto(R, { waitUntil: "load" });
    ok(await p.isVisible("ol.hia-tasks") && /What needs to keep working during extreme heat\?/.test(await p.textContent("main")), "without JavaScript the opening, the question and the tasks read");
    await p.goto(R + "indicators/", { waitUntil: "load" });
    ok((await p.$$("details")).length >= 18, "without JavaScript every indicator definition is on the page");
    await p.goto(R + "review/", { waitUntil: "load" });
    ok(await p.evaluate(() => { const t = [...document.querySelectorAll("table.hia-blank")]; return t.length > 0 && t.filter(x => !x.closest(".hia-print-only")).every(x => x.getClientRects().length > 0); }) && (await p.textContent("main")).includes(T.REVIEW.questions[0].q), "without JavaScript the review's questions and blank worksheets read");
    await ctx.close();
  }
  await b.close();
  console.log(fails ? `Heat investment UI check: ${fails} failing` : "Heat investment UI check passed");
  process.exit(fails ? 1 : 0);
})().catch(e => { console.error(e); process.exit(1); });
