#!/usr/bin/env node
// Common Shade: checks "What applies to my workplace" (/act/workplace-heat-law/#what-applies) in a browser at 390px:
// choosing a country, a place and an arrangement shows the checked lines for that workplace with the not-legal-advice
// note, what was not found and the questions; the choice lives in the address and survives a reload; the print view
// keeps the result only; without JavaScript the section says so and the lines stay listed; nothing scrolls sideways
// and there are no script errors. Synthetic choices only. Needs the local server on 8765 (check-all starts one).
"use strict";
const { chromium } = require("playwright");
const B = process.env.BASE || "http://localhost:8765", URL = B + "/act/workplace-heat-law/";
let fails = 0; const ok = (c, m) => { console.log(`  ${c ? "ok  " : "FAIL"} ${m}`); if (!c) fails++; };
(async () => {
  const b = await chromium.launch(), ctx = await b.newContext({ viewport: { width: 390, height: 900 } }), p = await ctx.newPage(), errs = [];
  p.on("pageerror", e => errs.push(e.message));
  await p.goto(URL, { waitUntil: "load" });
  const out = () => p.textContent("[data-wl-out]");
  ok(await p.isVisible("[data-wl] form") && !(await p.isVisible("[data-wl-nojs]")), "with JavaScript the form shows and the no-JavaScript note hides");
  ok(/Choose a country/.test(await out()), "before a choice, the result asks for one");
  // Malaysia, outdoors, platform worker: the Gig Workers Act line, no platform gap, employers' duties under "other lines"
  await p.selectOption('[data-wl] [name="c"]', "my"); await p.selectOption('[data-wl] [name="where"]', "outdoor"); await p.selectOption('[data-wl] [name="who"]', "platform");
  let t = await out();
  ok(/Malaysia · Outdoors/.test(t) && /Not legal advice/.test(t) && /qualified local counsel/.test(t), "the result names the choice and carries the not-legal-advice note");
  ok(/Gig Workers Act 2025|ISIS Malaysia/.test(t) && /platform economy/.test(t), "a platform worker in Malaysia sees the gig workers line and the ILO convention");
  ok(!/No line checked here for this country names platform/.test(t) && /Other lines for this country/.test(t), "no platform gap where a line names platform workers; the other lines stay listed");
  ok(/injury cover include heat illness/.test(t) && /Common Shade's suggestions/.test(t), "the questions are labelled and fit the arrangement");
  ok(/[?&]c=my/.test(p.url()) && /[?&]who=platform/.test(p.url()), "the choice is kept in the address");
  // Pakistan, outdoors, employee: the outdoor, measure and pay gaps, labelled as describing the lines
  await p.selectOption('[data-wl] [name="c"]', "pk"); await p.selectOption('[data-wl] [name="who"]', "employee");
  t = await out();
  ok(/names outdoor work/.test(t) && /heat measure/.test(t) && /rest in heat is paid/.test(t) && /not the country's law/.test(t), "gaps for Pakistan outdoors are shown, and labelled as describing the lines, not the law");
  // reload keeps the choice
  await p.reload({ waitUntil: "load" });
  ok((await p.inputValue('[data-wl] [name="c"]')) === "pk" && /Pakistan · Outdoors/.test(await out()), "a reload restores the choice and the result from the address");
  // Singapore outdoors employee: paid rest named, so no pay gap
  await p.selectOption('[data-wl] [name="c"]', "sg");
  ok(!/rest in heat is paid/.test(await out()) && /paid working hours/.test(await out()), "Singapore outdoors shows its paid rest line and no pay gap");
  // print keeps only the result
  await p.evaluate(() => document.documentElement.classList.add("wl-print")); await p.emulateMedia({ media: "print" });
  const vis = await p.evaluate(() => { const v = s => { const e = document.querySelector(s); return !!e && getComputedStyle(e).display !== "none"; }; return { res: v(".wl-res"), form: v("[data-wl] form"), kinds: v("#kinds"), src: v("#sources") }; });
  ok(vis.res && !vis.form && !vis.kinds && !vis.src, "the print view keeps the result and leaves out the form and the rest of the page");
  await p.emulateMedia({ media: "screen" }); await p.evaluate(() => document.documentElement.classList.remove("wl-print"));
  ok(await p.evaluate(() => document.documentElement.scrollWidth) <= 390, "no sideways scroll at 390px");
  ok(errs.length === 0, `no script errors${errs.length ? ": " + errs.join("; ") : ""}`);
  // without JavaScript
  const nj = await b.newContext({ javaScriptEnabled: false, viewport: { width: 390, height: 900 } }), q = await nj.newPage();
  await q.goto(URL, { waitUntil: "load" });
  ok(await q.isVisible("[data-wl-nojs]") && !(await q.isVisible("[data-wl] form")) && await q.isVisible("#malaysia"), "without JavaScript the section says so and the lines stay listed by country");
  await b.close();
  console.log(fails ? `workplace heat law UI check: ${fails} failing` : "workplace heat law UI check passed");
  process.exit(fails ? 1 : 0);
})().catch(e => { console.error(e); process.exit(1); });
