#!/usr/bin/env node
// Common Shade: checks "Prepare a CSR proposal for heat" (/understand/csr/#prepare) in a browser at 390px, with the
// workbook of Phase 2 of briefs/csr-100x-prompt.md. Preparing a proposal: a choice shows the concept note under its
// not-advice note, "Year two, written down" with nothing filled in, "Which pot pays for what" labelled as Common Shade's
// reading, the implementer's lines and the checklist; figures typed in give the three-year total and name the year
// with no payer, a bad figure is refused, and the figures survive a reload (this browser only) while the choice is in the
// address. Reading proposals (?r=read): the committee's questions with no score. Print keeps the chosen part only;
// without JavaScript the section says so; nothing scrolls sideways; no script errors. Synthetic figures only. Needs the
// local server on 8765 (check-all starts one).
"use strict";
const { chromium } = require("playwright");
const B = process.env.BASE || "http://localhost:8765", URL = B + "/understand/csr/";
let fails = 0; const ok = (c, m) => { console.log(`  ${c ? "ok  " : "FAIL"} ${m}`); if (!c) fails++; };
(async () => {
  const b = await chromium.launch(), ctx = await b.newContext({ viewport: { width: 390, height: 900 } }), p = await ctx.newPage(), errs = [];
  p.on("pageerror", e => errs.push(e.message));
  await p.goto(URL, { waitUntil: "load" });
  const out = () => p.textContent("[data-csr-out]");
  ok(await p.isVisible("[data-csr] form") && !(await p.isVisible("[data-csr-nojs]")), "with JavaScript the form shows and the no-JavaScript note hides");
  ok(/Choose a country/.test(await out()), "before a choice, the result asks for one");
  await p.selectOption('[data-csr] [name="c"]', "in"); await p.selectOption('[data-csr] [name="a"]', "cooling"); await p.selectOption('[data-csr] [name="i"]', "city");
  let t = await out();
  ok(/Not advice/.test(t) && /India/.test(t) && /Year two, written down/.test(t) && /Which pot pays for what/.test(t) && /Common Shade's reading, not the sources'/.test(t), "preparing: the note, the year-two plan and the labelled reading of which pot pays");
  ok(/Enter the capital and running costs/.test(t) && (await p.inputValue('[data-plan] [name="cap"]')) === "", "the plan starts empty: nothing is filled in");
  ok(/[?&]c=in/.test(p.url()) && /[?&]a=cooling/.test(p.url()) && !/[?&]r=/.test(p.url()), "the choice is kept in the address, preparing by default");
  await p.fill('[data-plan] [name="cap"]', "1000"); await p.fill('[data-plan] [name="run"]', "200"); await p.fill('[data-plan] [name="cur"]', "INR");
  await p.selectOption('[data-plan] [name="capBy"]', "csr"); await p.selectOption('[data-plan] [name="y1"]', "csr"); await p.selectOption('[data-plan] [name="y2"]', "city");
  t = await p.textContent("[data-plan-out]");
  ok(/1600 INR/.test(t) && /1200 INR/.test(t) && /year 3/.test(t) && /after year 3/.test(t), "figures give the three-year total, the CSR share and the years with no payer named");
  ok(!/[?&](cap|run)=/.test(p.url()), "the figures never go into the address");
  await p.fill('[data-plan] [name="run"]', "2,00");
  ok(/without commas/.test(await p.textContent("[data-plan-out]")), "a figure with a comma is refused, not guessed");
  await p.fill('[data-plan] [name="run"]', "200");
  await p.reload({ waitUntil: "load" });
  ok((await p.inputValue('[data-csr] [name="c"]')) === "in" && (await p.inputValue('[data-plan] [name="cap"]')) === "1000" && /1600 INR/.test(await p.textContent("[data-plan-out]")), "a reload restores the choice from the address and the figures from this browser");
  // print the concept note: the note, plan and pots, not the checklist or the form
  await p.evaluate(() => { document.documentElement.classList.add("csr-print"); document.documentElement.dataset.csrPart = "note"; }); await p.emulateMedia({ media: "print" });
  let v = await p.evaluate(() => { const s = q => { const e = document.querySelector(q); return !!e && getComputedStyle(e).display !== "none"; }; return { note: s('[data-part="note"]'), plan: s('[data-plan-out]'), check: s('[data-part="check"]'), form: s("[data-csr] > form"), src: s("#sources") }; });
  ok(v.note && v.plan && !v.check && !v.form && !v.src, "printing the concept note keeps the note and the plan's figures, without the checklist, the form or the rest of the page");
  await p.emulateMedia({ media: "screen" }); await p.evaluate(() => { document.documentElement.classList.remove("csr-print"); delete document.documentElement.dataset.csrPart; });
  await p.waitForFunction(() => document.documentElement.scrollWidth <= 390, null, { timeout: 1000 }).catch(() => {});
  ok(await p.evaluate(() => document.documentElement.scrollWidth) <= 390, "no sideways scroll at 390px while preparing");
  // reading proposals for a company
  await p.selectOption('[data-csr] [name="r"]', "read");
  t = await out();
  ok(/Reading a heat proposal/.test(t) && /years two and three/.test(t) && /Not advice/.test(t) && !/\b(score|points)\b/i.test(t) && !/Year two, written down/.test(t), "reading: the committee's questions under the note, with no score and no plan form");
  ok(/[?&]r=read/.test(p.url()), "the role is kept in the address");
  await p.evaluate(() => { document.documentElement.classList.add("csr-print"); document.documentElement.dataset.csrPart = "committee"; }); await p.emulateMedia({ media: "print" });
  v = await p.evaluate(() => { const s = q => { const e = document.querySelector(q); return !!e && getComputedStyle(e).display !== "none"; }; return { com: s('[data-part="committee"]'), acts: s(".wl-acts") }; });
  ok(v.com && !v.acts, "printing the questions keeps the questions only");
  await p.emulateMedia({ media: "screen" }); await p.evaluate(() => document.documentElement.classList.remove("csr-print"));
  ok(await p.evaluate(() => document.documentElement.scrollWidth) <= 390, "no sideways scroll at 390px while reading");
  ok(errs.length === 0, `no script errors${errs.length ? ": " + errs.join("; ") : ""}`);
  const nj = await b.newContext({ javaScriptEnabled: false, viewport: { width: 390, height: 900 } }), q = await nj.newPage();
  await q.goto(URL, { waitUntil: "load" });
  ok(await q.isVisible("[data-csr-nojs]") && !(await q.isVisible("[data-csr] form")) && await q.isVisible("#countries"), "without JavaScript the section says so and the country rules stay listed");
  await b.close();
  console.log(fails ? `CSR tool UI check: ${fails} failing` : "CSR tool UI check passed");
  process.exit(fails ? 1 : 0);
})().catch(e => { console.error(e); process.exit(1); });
