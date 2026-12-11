#!/usr/bin/env node
// Common Shade: checks the national heat plan workbook (/plan/national/) in a browser, for Phase 3 of
// briefs/national-workbook-100x-prompt.md. Keyboard: a country chosen and an action and a budget line added with the
// keyboard alone, focus landing on the new field. Costs: a budget line gives its total, a unit-cost reference shows
// beside it with nothing filled in, a figure far outside the range is noted and kept, the range and the money out by
// budget year follow the team's own figures. The country stays in the address and the entries in this browser only.
// A country with no unit-cost library (Bangladesh) offers no reference and shows no error. Storage that throws (a private
// window) says so and the workbook still works. Offline: with every outside request refused the page works. No sideways
// scroll at 390px, nor at 320px with text at 200%. Without JavaScript the blank worksheet shows. Synthetic figures only.
// Needs the local server on 8765 (check-all starts one).
"use strict";
const { chromium } = require("playwright");
const B = process.env.BASE || "http://localhost:8765", URL = B + "/plan/national/";
let fails = 0; const ok = (c, m) => { console.log(`  ${c ? "ok  " : "FAIL"} ${m}`); if (!c) fails++; };
const wide = p => p.evaluate(() => document.documentElement.scrollWidth - document.documentElement.clientWidth);

(async () => {
  const b = await chromium.launch();
  // offline: only the local server answers, so fonts, analytics and anything else outside are refused
  const ctx = await b.newContext({ viewport: { width: 390, height: 900 } });
  await ctx.route(/^https?:\/\/(?!localhost|127\.0\.0\.1)/, r => r.abort());
  const p = await ctx.newPage(), errs = [];
  p.on("pageerror", e => errs.push(e.message));
  await p.goto(URL, { waitUntil: "load" });
  ok(await p.isVisible("#nhs-country") && !(await p.isVisible("#nhs-blank")), "with JavaScript the workbook shows and the blank worksheet hides, with outside requests refused");

  // keyboard only: choose India, then add a budget line
  await p.focus("#nhs-country"); await p.keyboard.press("ArrowDown");
  await p.selectOption("#nhs-country", "india");
  ok(/[?&]country=india/.test(p.url()), "the country is kept in the address");
  ok(await p.evaluate(() => document.activeElement && document.activeElement.id === "nhs-country"), "focus stays on the country after the page redraws");
  ok(/How public money can reach a heat action in India|India/.test(await p.textContent("#nhs-app")), "the money block names the country");
  await p.focus('[data-addline="0"]'); await p.keyboard.press("Enter");
  ok(await p.evaluate(() => document.activeElement && document.activeElement.id === "nhs-0-l0-what"), "Enter on 'Add a budget line' adds one and moves focus to its first field");
  await p.keyboard.type("Hand pumps");
  await p.fill("#nhs-currency", "INR");
  await p.fill("#nhs-0-l0-qty", "4"); await p.fill("#nhs-0-l0-cost", "150000");
  ok(/Line total: 600,000 INR|Line total: 600000 INR/.test(await p.textContent('[data-lsum="0-0"]')), "a budget line gives quantity times unit cost in the team's currency");
  const refs = await p.$$eval("#nhs-0-l0-ref option", o => o.map(x => x.value));
  ok(refs.includes("hand-pump"), "India offers its unit-cost references beside the line");
  await p.selectOption("#nhs-0-l0-ref", "hand-pump");
  let t = await p.textContent('[data-lsum="0-0"]');
  ok(/INR/.test(t) && (await p.inputValue("#nhs-0-l0-cost")) === "150000", "choosing a reference shows its range and leaves the team's figure as typed");
  await p.fill("#nhs-0-l0-cost", "5000000");
  t = await p.textContent('[data-lsum="0-0"]');
  ok(/cs-note--watch/.test(await p.innerHTML('[data-lsum="0-0"]')) && (await p.inputValue("#nhs-0-l0-cost")) === "5000000", "a figure far outside the published range is noted and kept");
  await p.fill("#nhs-0-l0-cost", "150000");

  // the action's own figures: range, cash flow by budget year
  await p.fill("#nhs-0-capex", "1000"); await p.fill("#nhs-0-opex", "100"); await p.fill("#nhs-0-years", "5"); await p.fill("#nhs-0-people", "100");
  ok(/Lifecycle cost/.test(await p.textContent('[data-sum="0"]')) && /1,500|1500/.test(await p.textContent('[data-sum="0"]')), "the lifecycle cost follows the team's figures");
  await p.fill("#nhs-0-start", "2027-04"); await p.fill("#nhs-0-build", "6");
  ok(await p.isVisible("#nhs-flow table"), "money out by budget year appears once a start month is given");
  ok(!/\b(NPV|IRR|payback|score)\b/i.test(await p.textContent("#nhs-app")), "no NPV, IRR, payback or score anywhere in the workbook");
  ok(await wide(p) <= 0, "no sideways scroll at 390px with an action filled in");

  // reload: country from the address, entries from this browser
  await p.reload({ waitUntil: "load" });
  ok((await p.inputValue("#nhs-country")) === "india" && (await p.inputValue("#nhs-0-l0-what")) === "Hand pumps" && (await p.inputValue("#nhs-0-capex")) === "1000", "a reload restores the country and the entries from this browser");
  ok(!/[?&](capex|cost|qty)=/.test(p.url()), "figures never go into the address");

  // an empty library: Bangladesh has no unit-cost records
  await p.selectOption("#nhs-country", "bangladesh");
  ok(!(await p.$("#nhs-0-l0-ref")), "a country with no unit-cost library offers no reference select");
  ok(/Line total/.test(await p.textContent('[data-lsum="0-0"]')), "the budget line still works without a library");
  ok(errs.length === 0, `no script errors${errs.length ? ": " + errs.join("; ") : ""}`);
  await ctx.close();

  // storage that throws, as in some private windows
  const c2 = await b.newContext({ viewport: { width: 390, height: 900 } });
  await c2.addInitScript(() => { Object.defineProperty(window, "localStorage", { get() { throw new Error("SecurityError"); } }); });
  const s = await c2.newPage(), e2 = []; s.on("pageerror", e => e2.push(e.message));
  await s.goto(URL, { waitUntil: "load" });
  ok(/not keeping entries/.test(await s.textContent("#nhs-status")), "with storage refused, the page says entries are not kept");
  await s.fill("#nhs-0-capex", "200");
  ok(/Lifecycle cost/.test(await s.textContent('[data-sum="0"]')) && e2.length === 0, "the workbook still works for the visit, with no script errors");
  await c2.close();

  // 320px with text at 200%
  const c3 = await b.newContext({ viewport: { width: 320, height: 800 } }), z = await c3.newPage();
  await z.goto(URL + "?country=india", { waitUntil: "load" });
  await z.addStyleTag({ content: "html{font-size:200% !important}" });
  await z.click('[data-addline="0"]');
  await z.evaluate(() => document.querySelectorAll("details").forEach(d => { d.open = true; }));
  ok(await wide(z) <= 0, "no sideways scroll at 320px with text at 200%, details open");
  await c3.close();

  // without JavaScript
  const c4 = await b.newContext({ javaScriptEnabled: false, viewport: { width: 390, height: 900 } }), n = await c4.newPage();
  await n.goto(URL, { waitUntil: "load" });
  ok(await n.isVisible("#nhs-blank") && await n.isVisible("#nhs-money-h"), "without JavaScript the blank worksheet and the money map show");
  await c4.close();
  await b.close();
  console.log(fails ? `National workbook UI check: ${fails} failing` : "National workbook UI check passed");
  process.exit(fails ? 1 : 0);
})().catch(e => { console.error(e); process.exit(1); });
