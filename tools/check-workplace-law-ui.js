#!/usr/bin/env node
// Common Shade: checks "What applies to my workplace" (/act/workplace-heat-law/#what-applies) and "Questions to ask
// about heat" (/understand/corporate-esg/#questions) in a browser at 390px. The law tool:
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
  await p.waitForFunction(() => document.documentElement.scrollWidth <= 390, null, { timeout: 1000 }).catch(() => {});
  ok(await p.evaluate(() => document.documentElement.scrollWidth) <= 390, "no sideways scroll at 390px");

  // "Questions to ask about heat" on the ESG page: buyers first, a rule adds its questions, each with its line; address; print
  const e = await ctx.newPage(); e.on("pageerror", x => errs.push(x.message));
  await e.goto(B + "/understand/corporate-esg/", { waitUntil: "load" });
  const eo = () => e.textContent("[data-ask-out]");
  ok(await e.isVisible("[data-ask] form") && !(await e.isVisible("[data-ask-nojs]")) && /Choose who you are/.test(await eo()), "ESG: the questions form shows and asks for a role");
  ok((await e.$$eval('[data-ask] [name="role"] option', o => o.map(x => x.value))).slice(1, 3).join() === "buyer,investor", "ESG: buyers and investors come first");
  await e.selectOption('[data-ask] [name="role"]', "buyer");
  let et = await eo();
  ok(/temperature and humidity/.test(et) && /Why ask this/.test(et) && /Not investment advice/.test(et) && /NYU Stern/.test(et), "ESG: a buyer's questions show, each with the checked line and source it rests on, under the note");
  await e.selectOption('[data-ask] [name="role"]', "investor");
  const before = (await eo()).includes("2% or more");
  await e.selectOption('[data-ask] [name="rule"]', "brsr");
  et = await eo();
  ok(!before && /2% or more/.test(et) && /told apart from other injuries/.test(et), "ESG: choosing BRSR Core adds its questions for an investor");
  ok(/[?&]role=investor/.test(e.url()) && /[?&]rule=brsr/.test(e.url()), "ESG: the choice is kept in the address");
  await e.reload({ waitUntil: "load" });
  ok((await e.inputValue('[data-ask] [name="rule"]')) === "brsr" && /2% or more/.test(await eo()), "ESG: a reload restores the questions from the address");
  await e.evaluate(() => document.documentElement.classList.add("wl-print")); await e.emulateMedia({ media: "print" });
  const ev = await e.evaluate(() => { const v = s => { const x = document.querySelector(s); return !!x && getComputedStyle(x).display !== "none"; }; return { res: v(".wl-res"), form: v("[data-ask] form"), primer: v("#plain-english") }; });
  ok(ev.res && !ev.form && !ev.primer, "ESG: the print view keeps the questions only");
  await e.emulateMedia({ media: "screen" }); await e.evaluate(() => document.documentElement.classList.remove("wl-print"));
  await e.waitForFunction(() => document.documentElement.scrollWidth <= 390, null, { timeout: 1000 }).catch(() => {});
  ok(await e.evaluate(() => document.documentElement.scrollWidth) <= 390, "ESG: no sideways scroll at 390px");
  ok(errs.length === 0, `no script errors${errs.length ? ": " + errs.join("; ") : ""}`);
  // without JavaScript
  const nj = await b.newContext({ javaScriptEnabled: false, viewport: { width: 390, height: 900 } }), q = await nj.newPage();
  await q.goto(URL, { waitUntil: "load" });
  ok(await q.isVisible("[data-wl-nojs]") && !(await q.isVisible("[data-wl] form")) && await q.isVisible("#malaysia"), "without JavaScript the section says so and the lines stay listed by country");
  await q.goto(B + "/understand/corporate-esg/", { waitUntil: "load" });
  ok(await q.isVisible("[data-ask-nojs]") && !(await q.isVisible("[data-ask] form")) && await q.isVisible("#chains"), "ESG without JavaScript: the section says so and the lines stay listed");
  await b.close();
  console.log(fails ? `workplace heat law UI check: ${fails} failing` : "workplace heat law UI check passed");
  process.exit(fails ? 1 : 0);
})().catch(e => { console.error(e); process.exit(1); });
