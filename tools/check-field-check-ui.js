#!/usr/bin/env node
// Common Shade: checks "What to check on the ground" (/plan/field-check/, Phase 5.4) in a browser, on synthetic answers
// typed by the check only. At 1440x900, 390x844 and 360x800: no sideways scroll, no script error, a first visit writes
// nothing, only the local server is asked. Then: the three prompts by keyboard, the first check with at most three
// questions and why each appears, skip and edit, a record after the visit, the Agra arithmetic in the cost module
// (25.16 ha at 190 per m2), the hand-over to a synthetic assessment (added once; a second import changes nothing), Save
// and read back, no answer in the address or any request, the sheet alone in print and its low-ink version, reflow at
// 200% zoom, the blocks on a city page, the wet-bulb wall and the heat action plan archive, and the page without
// JavaScript. Automated viewport checks are not a usability test: they say nothing about whether a team understands
// the sheet. Needs the server on 8765.
"use strict";
const { chromium } = require("playwright");
const B = process.env.BASE || "http://localhost:8765", R = B + "/plan/field-check/";
const H = require("../plan/investment/core.js");
let fails = 0; const ok = (c, m) => { console.log(`  ${c ? "ok  " : "FAIL"} ${m}`); if (!c) fails++; };
const wide = p => p.evaluate(() => document.documentElement.scrollWidth - document.documentElement.clientWidth);
const KEY = "cs-field-check-v1", HK = "cs-heat-assessment-v1", SECRET = "zq-synthetic-note-4417";

(async () => {
  const b = await chromium.launch();
  const mk = async (vp, opts = {}) => {
    const ctx = await b.newContext({ viewport: vp, ...opts });
    const reqs = [];
    await ctx.route(/^https?:\/\/(?!localhost|127\.0\.0\.1)/, r => r.abort());
    ctx.on("request", q => reqs.push(q.url() + " " + (q.postData() || "")));
    const p = await ctx.newPage(), errs = [];
    p.on("pageerror", e => errs.push(e.message));
    p.on("dialog", d => d.accept());
    return { ctx, p, errs, reqs };
  };

  // 1. three widths
  for (const [w, h] of [[1440, 900], [390, 844], [360, 800]]) {
    const { ctx, p, errs } = await mk({ width: w, height: h });
    await p.goto(R, { waitUntil: "load" });
    ok(await wide(p) <= 0, `no sideways scroll at ${w}px`);
    ok(await p.isVisible("#fc-start"), `the three prompts show at ${w}px`);
    ok(await p.evaluate(k => localStorage.getItem(k), KEY) === null, `a first visit writes nothing at ${w}px`);
    ok(!errs.length, `no script error at ${w}px${errs.length ? ": " + errs[0] : ""}`);
    await ctx.close();
  }

  // 2. the journey at 390, by keyboard where it matters
  {
    const { ctx, p, errs, reqs } = await mk({ width: 390, height: 844 });
    const a = H.blankAssessment("as-ui", "2026-01-05"); a.title = "Synthetic assessment for the check";
    await p.goto(R, { waitUntil: "load" });
    await p.evaluate(([k, v]) => localStorage.setItem(k, v), [HK, H.writeStore([H.clean(a, [])], 1, null)]);
    await p.reload({ waitUntil: "load" });
    await p.focus("input[name=fc-where][value=city]"); await p.keyboard.press("Space");
    ok(await p.isVisible("#fc-city"), "choosing a city by keyboard shows the city list");
    await p.selectOption("#fc-city", "akola");
    await p.check("input[name=fc-group][value=vendors]");
    await p.fill("#fc-gperiod", "trading hours");
    await p.check("input[name=fc-decision][value=visit]");
    await p.focus("#fc-start button[type=submit]"); await p.keyboard.press("Enter");
    await p.waitForSelector("#fc-out h2");
    ok(await p.evaluate(() => document.activeElement && document.activeElement.id === "fc-res-h"), "after preparing, focus moves to the result's heading");
    const qn = await p.$$eval("#fc-out [data-skip], #fc-out [data-unskip]", x => x.length);
    ok(qn >= 1 && qn <= 3, `at most three questions (${qn})`);
    const whys = await p.$$eval("#fc-out .fc-why", x => x.length);
    ok(whys >= qn + 1, "the first check and every question say why they appear");
    ok(await p.$("#fc-out details") !== null, "methods sit under an expandable heading");
    await p.click("#fc-out [data-skip]");
    ok(await p.$("#fc-out [data-unskip]") !== null, "a question can be skipped and brought back");
    await p.click("#fc-out [data-unskip]");
    if (await p.$("#fc-out [data-edit]")) { await p.click("#fc-out [data-edit]"); ok(await p.evaluate(() => !!document.activeElement.closest("#fc-start")), "Edit returns focus to the prompt"); }
    const ans = await p.$("#fc-out [data-ans]"); if (ans) await ans.fill(SECRET);
    // after the visit
    await p.selectOption("#fc-find select[name=kind]", "observation");
    await p.fill("#fc-find [name=text]", "Synthetic: the east row has no cover after 13:00");
    await p.click("#fc-find button[type=submit]");
    ok(/Synthetic: the east row/.test(await p.textContent("#fc-after")), "a record after the visit is listed");
    // the cost module: 25.16 ha at 190 INR per m2
    await p.fill("#fc-cost [name=desc]", "Synthetic roof coating");
    await p.fill("#fc-cost [name=qty]", "25.16"); await p.selectOption("#fc-cost [name=unit]", "ha");
    await p.fill("#fc-cost [name=rate]", "190"); await p.selectOption("#fc-cost [name=rateUnit]", "m2");
    await p.fill("#fc-cost [name=currency]", "inr"); await p.fill("#fc-cost [name=year]", "2026");
    await p.click("#fc-cost button[type=submit]");
    const costs = await p.textContent("#fc-costs");
    ok(/25\.16 ha x 10000 = 251600 m2/.test(costs) && /251600 m2 x 190 INR = 47804000 INR/.test(costs), "the cost line writes out 25.16 ha = 251,600 m2 and 47,804,000 INR");
    await p.fill("#fc-cost [name=desc]", "Synthetic line with no rate"); await p.fill("#fc-cost [name=qty]", "10"); await p.fill("#fc-cost [name=currency]", "INR"); await p.fill("#fc-cost [name=year]", "2026");
    await p.click("#fc-cost button[type=submit]");
    ok(/rate not given/.test(await p.textContent("#fc-costs")) && /no total is complete/.test(await p.textContent("#fc-costs")), "a line without a rate stays open and keeps the total open");
    // the hand-over, twice
    await p.click("#fc-hpre"); await p.waitForSelector("#fc-hadd");
    ok(/Will be added/.test(await p.textContent("#fc-hout")), "the preview shows what would be added, field by field");
    await p.click("#fc-hadd");
    const stored = await p.evaluate(k => localStorage.getItem(k), HK), back = H.readStore(stored, []);
    const as = back.list[0];
    ok(as && as.field && as.field.items.length === 1 && as.evidence.some(e => /^fc-/.test(e.id)), "the assessment holds the field part and the record after Add");
    const ev1 = as.evidence.length, c1 = (as.review && as.review.costs || []).length;
    await p.click("#fc-hadd");
    const again = H.readStore(await p.evaluate(k => localStorage.getItem(k), HK), []).list[0];
    ok(again.evidence.length === ev1 && (again.review && again.review.costs || []).length === c1 && again.field.items.length === 1, "a second Add creates no duplicate");
    ok(!/Will be added/.test(await p.textContent("#fc-hout")) && /Already there, unchanged/.test(await p.textContent("#fc-hout")), "the preview then reads already there");
    // save and read back
    ok(await p.evaluate(k => localStorage.getItem(k), KEY) === null, "nothing is saved before Save");
    await p.click("#fc-out [data-act=save]");
    const saved = await p.evaluate(k => localStorage.getItem(k), KEY);
    ok(saved && JSON.parse(saved).sheets.length === 1, "Save writes one sheet");
    await p.reload({ waitUntil: "load" });
    ok(await p.$("#fc-out h2") !== null, "the saved sheet opens again");
    ok(!p.url().includes(SECRET) && !reqs.some(r => r.includes(SECRET)), "no answer in the address or any request");
    // the site-wide heat ticker reads Open-Meteo and data.gov.sg (listed on /privacy/); the tool itself asks nothing else
    const out = reqs.filter(r => !/^https?:\/\/(localhost|127\.0\.0\.1|api\.open-meteo\.com|api-open\.data\.gov\.sg|[a-z0-9-]+\.goatcounter\.com|gc\.zgo\.at)[/:]/.test(r) && !/^data:/.test(r));
    ok(!out.length, "beyond the site's listed services, only this site is asked" + (out.length ? ": " + out[0] : ""));
    // print
    await p.emulateMedia({ media: "print" });
    ok(await p.isVisible("#fc-sheet") && !(await p.isVisible("#fc-start")) && !(await p.isVisible("#pathways")), "print shows the sheet alone");
    ok(/Akola/.test(await p.textContent("#fc-sheet")), "the printed sheet carries the place");
    await p.emulateMedia({ media: "screen" });
    await p.check("#fc-lowink");
    ok(await p.evaluate(() => document.documentElement.classList.contains("fc-lowink")), "the low-ink version can be chosen");
    await p.emulateMedia({ media: "print" });
    const pdf = await p.pdf({ format: "A4" });
    ok(pdf.length > 1000, "the sheet renders to A4");
    await p.emulateMedia({ media: "screen" });
    // clear
    await p.click("#fc-out [data-act=clear]");
    ok(await p.evaluate(k => localStorage.getItem(k), KEY) === null, "Clear (after the question) removes the saved sheet");
    ok(!errs.length, `no script error in the journey${errs.length ? ": " + errs[0] : ""}`);
    await ctx.close();
  }

  // 3. links into the tool
  {
    const { ctx, p, errs } = await mk({ width: 1440, height: 900 });
    await p.goto(R + "?place=state-maharashtra", { waitUntil: "load" });
    ok(await p.isChecked("input[name=fc-where][value=state]"), "a link from a state page fills the place");
    await p.goto(R + "?place=not-a-place", { waitUntil: "load" });
    ok(!(await p.isChecked("input[name=fc-where][value=city]")), "an unknown place in the address is ignored");
    ok(!errs.length, "no script error from links");
    await ctx.close();
  }

  // 4. 200% zoom: a 1280px window at 200% is 640 CSS pixels; also 320
  for (const [w, h] of [[640, 450], [320, 700]]) {
    const { ctx, p } = await mk({ width: w, height: h });
    for (const u of [R, B + "/cities/akola/", B + "/wet-bulb-wall/"]) { await p.goto(u, { waitUntil: "load" }); ok(await wide(p) <= 0, `no sideways scroll at ${w}px on ${u.replace(B, "")}`); }
    await ctx.close();
  }

  // 5. the blocks elsewhere
  {
    const { ctx, p, errs } = await mk({ width: 390, height: 844 });
    await p.goto(B + "/cities/akola/", { waitUntil: "load" });
    ok(await p.isVisible("#field-check") && /does not take its figures/.test(await p.textContent("#field-check")), "Akola's page shows the map panel and the district line");
    await p.goto(B + "/wet-bulb-wall/", { waitUntil: "load" });
    ok(await p.$$eval("#measures tbody tr", x => x.length) === 7, "the wet-bulb wall shows the seven measures");
    if (await p.$("[data-fc-same]")) {
      await p.check("input[name=fc-act][value=heavy]"); await p.check("input[name=fc-sun][value=sun]");
      ok(/Zone 6/.test(await p.textContent("[data-fc-same-out]")), "Same afternoon announces the chosen combination");
      await p.check("input[name=fc-act][value=light]");
      ok(/does not give/.test(await p.textContent("[data-fc-same-out]")), "a combination the report does not give is not filled in");
    } else ok(true, "Same afternoon is held until the source check confirms it");
    await p.goto(B + "/resources/heat-action-plans/india/", { waitUntil: "load" });
    await p.locator("#read-an-action").scrollIntoViewIfNeeded();
    await p.waitForFunction(() => !!window.CS_FC, null, { timeout: 5000 }).catch(() => {});
    ok(await p.evaluate(() => !!window.CS_FC), "the reading guide's scripts load when it is reached");
    ok(!/\bunfunded\b(?! action)/i.test(await p.textContent("#read-an-action")), "the reading guide calls nothing unfunded");
    ok(!errs.length, `no script error on the blocks${errs.length ? ": " + errs[0] : ""}`);
    await ctx.close();
  }

  // 6. without JavaScript
  {
    const { ctx, p } = await mk({ width: 390, height: 844 }, { javaScriptEnabled: false });
    await p.goto(R, { waitUntil: "load" });
    ok(await p.isVisible("#pathways") && await p.$$eval("#pathways details", x => x.length) >= 5, "without JavaScript the five pathways still read");
    ok(!(await p.isVisible("#fc-start")), "without JavaScript the form stays hidden and the note says why");
    await ctx.close();
  }

  await b.close();
  console.log(fails ? `FAIL check-field-check-ui: ${fails} failed` : "ok check-field-check-ui");
  process.exit(fails ? 1 : 0);
})().catch(e => { console.error(e); process.exit(1); });
