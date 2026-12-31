#!/usr/bin/env node
// Common Shade: checks the remaining Phase 3 tools in a browser at 390px (tools/build-lens-tools.js): on one page of each
// kind, a choice shows grouped suggestions with the checked line each rests on and the tool's note; the choice lives in
// the address and survives a reload; the print view keeps the result only; without JavaScript the section says so and
// the page's lines stay listed; nothing scrolls sideways and there are no script errors. Needs the local server on 8765
// (check-all starts one).
"use strict";
const ORIGIN = require("./site-origin.js");
const { chromium } = require("playwright");
const B = process.env.BASE || "http://localhost:8765";
let fails = 0; const ok = (c, m) => { console.log(`  ${c ? "ok  " : "FAIL"} ${m}`); if (!c) fails++; };
const CASES = [
  ["/fund/public-finance/", "find-heat", { level: "city" }, /urban heat/, /Not advice/],
  ["/fund/private-capital/", "where-heat-enters", { role: "investor" }, /real assets/, /Not advice/],
  ["/understand/cooling-trap/", "choose-tier", { place: "informal", power: "cuts" }, /made homes hotter/, /Passive envelope/],
  ["/understand/food-and-agriculture/", "follow-a-crop", { food: "dairy" }, /Murrah/, /storage and cold chains/],
  ["/heat-and-security/", "continuity", { system: "grid" }, /chain reactions/, /Common Shade's reading/],
  ["/heat-health-risks/", "in-a-meeting", { role: "health" }, /newborns/, /Questions to bring/],
];
(async () => {
  const b = await chromium.launch(), ctx = await b.newContext({ viewport: { width: 390, height: 900 } }), errs = [];
  for (const [url, id, choice, hit, also] of CASES) {
    const p = await ctx.newPage(); p.on("pageerror", e => errs.push(`${url}: ${e.message}`));
    await p.goto(B + url, { waitUntil: "load" });
    const out = () => p.textContent(`#${id} [data-lt-out]`);
    ok(await p.isVisible(`#${id} [data-lt] form`) && !(await p.isVisible(`#${id} [data-lt-nojs]`)), `${url}: with JavaScript the form shows and the note hides`);
    for (const [k, v] of Object.entries(choice)) await p.selectOption(`#${id} [name="${k}"]`, v);
    const t = await out();
    ok(hit.test(t) && also.test(t), `${url}: the choice shows its suggestions and checked lines`);
    ok(await p.$$eval(`#${id} .lt-res a[target="_blank"]`, a => a.length) > 0, `${url}: each line links its checked source`);
    ok(Object.entries(choice).every(([k, v]) => new URL(p.url()).searchParams.get(k) === v) && p.url().endsWith(`#${id}`), `${url}: the choice is kept in the address`);
    await p.reload({ waitUntil: "load" });
    ok(hit.test(await out()), `${url}: a reload restores the result from the address`);
    await p.evaluate(() => document.documentElement.classList.add("lt-print")); await p.emulateMedia({ media: "print" });
    const v = await p.evaluate(i => { const s = q => { const e = document.querySelector(q); return !!e && getComputedStyle(e).display !== "none"; }; return { res: s(".lt-res"), form: s(`#${i} form`), h1: s("h1"), acts: s(".wl-acts") }; }, id);
    ok(v.res && !v.form && !v.h1 && !v.acts, `${url}: the print view keeps the result only`);
    await p.emulateMedia({ media: "screen" }); await p.evaluate(() => document.documentElement.classList.remove("lt-print"));
  await p.waitForFunction(() => document.documentElement.scrollWidth <= 390, null, { timeout: 1000 }).catch(() => {});
    ok(await p.evaluate(() => document.documentElement.scrollWidth) <= 390, `${url}: no sideways scroll at 390px`);
    await p.close();
  }
  // Phase 4: "In numbers, for your country" shows one country at a time, kept in the address (tools/build-page-follow.js)
  { const p = await ctx.newPage(); p.on("pageerror", e => errs.push(`numbers: ${e.message}`));
    await p.goto(B + "/heat-health-risks/", { waitUntil: "load" });
    const shown = () => p.$$eval("#in-numbers [data-country]", c => c.filter(x => !x.hidden).map(x => x.getAttribute("data-country")));
    ok((await shown()).length === 0 && await p.isVisible("[data-num-empty]") && !(await p.$("[data-num-nojs]")), "numbers: with JavaScript no country shows until one is chosen");
    await p.selectOption('#in-numbers [name="country"]', "nepal");
    ok((await shown()).join() === "nepal" && new URL(p.url()).searchParams.get("country") === "nepal", "numbers: one country shows, kept in the address");
    await p.reload({ waitUntil: "load" });
    ok((await shown()).join() === "nepal", "numbers: a reload restores the country");
    ok(await p.evaluate(() => document.documentElement.scrollWidth) <= 390, "numbers: no sideways scroll at 390px");
    await p.close(); }
  // "In short": the copy button appears with JavaScript and says "Copied" only once the clipboard confirms
  { const cc = await b.newContext({ viewport: { width: 390, height: 900 }, permissions: ["clipboard-read", "clipboard-write"] }), p = await cc.newPage();
    p.on("pageerror", e => errs.push(`in short: ${e.message}`));
    await p.goto(B + "/a-livable-future/", { waitUntil: "load" });
    ok(await p.isVisible("[data-pf-copy] button"), "in short: Copy for WhatsApp shows with JavaScript");
    await p.click("[data-pf-copy] button"); await p.waitForTimeout(200);
    const said = await p.textContent("[data-pf-said]"), got = await p.evaluate(() => navigator.clipboard.readText()).catch(() => "");
    ok(/^Copied/.test(said) && got.includes(ORIGIN.SITE + "/a-livable-future/") && got.startsWith(await p.textContent("[data-pf-text]")), "in short: copying puts the text and the address on the clipboard, then says so");
    await p.evaluate(() => { Object.defineProperty(navigator, "clipboard", { value: { writeText: () => Promise.reject(new Error("blocked")) }, configurable: true }); });
    await p.click("[data-pf-copy] button"); await p.waitForTimeout(200);
    ok(/did not work/.test(await p.textContent("[data-pf-said]")), "in short: a refused copy says so, and never says Copied");
    ok(await p.evaluate(() => document.documentElement.scrollWidth) <= 390, "in short: no sideways scroll at 390px");
    await cc.close(); }
  ok(errs.length === 0, `no script errors${errs.length ? ": " + errs.join("; ") : ""}`);
  const nj = await b.newContext({ javaScriptEnabled: false, viewport: { width: 390, height: 900 } }), q = await nj.newPage();
  await q.goto(B + "/fund/public-finance/", { waitUntil: "load" });
  await q.goto(B + "/heat-health-risks/", { waitUntil: "load" });
  ok(await q.$$eval("#in-numbers [data-country]", c => c.every(x => !x.hidden)) && await q.isVisible("[data-num-nojs]"), "numbers: without JavaScript every country is listed");
  ok(!(await q.isVisible("[data-pf-copy] button")) && await q.isVisible("#in-short a[href^='https://wa.me/']"), "in short: without JavaScript the copy button stays hidden and Open in WhatsApp still works");
  await q.goto(B + "/fund/public-finance/", { waitUntil: "load" });
  ok(await q.isVisible("[data-lt-nojs]") && !(await q.isVisible("[data-lt] form")) && await q.isVisible("#snapshot"), "without JavaScript the section says so and the lines stay listed");
  await b.close();
  console.log(fails ? `lens tools UI check: ${fails} failing` : "lens tools UI check passed");
  process.exit(fails ? 1 : 0);
})().catch(e => { console.error(e); process.exit(1); });
