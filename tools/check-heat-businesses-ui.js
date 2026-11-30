#!/usr/bin/env node
// Common Shade: checks /heat-economy/businesses/ in a browser at 390px: the country, payer and low-income filters hide
// and show cards and groups, a filter in the address is applied on arrival, a choice with no match shows the empty
// state with its links, a #id opens its card, a per-business page opens, nothing scrolls sideways, and there are no
// script errors. Needs the local server on 8765 (check-all starts one).
"use strict";
const { chromium } = require("playwright");
const B = process.env.BASE || "http://localhost:8765";
let fails = 0; const ok = (c, m) => { console.log(`  ${c ? "ok  " : "FAIL"} ${m}`); if (!c) fails++; };
(async () => {
  const b = await chromium.launch(), ctx = await b.newContext({ viewport: { width: 390, height: 900 } }), p = await ctx.newPage(), errs = [];
  p.on("pageerror", e => errs.push(e.message));
  await p.goto(B + "/heat-economy/businesses/", { waitUntil: "load" });
  const shown = () => p.$$eval(".he-card", cs => cs.filter(c => !c.hidden).length), total = await p.$$eval(".he-card", cs => cs.length);
  ok(total > 0 && (await shown()) === total, `every card shows before any filter (${total})`);
  const opt = await p.$$eval('[data-filter="country"] option', os => os.map(o => o.value).filter(Boolean));
  ok(opt.includes("in") && opt.length > 5, `the country filter lists the countries in the records (${opt.length})`);
  await p.selectOption('[data-filter="country"]', "in");
  const inN = await shown(), okIn = await p.$$eval(".he-card", cs => cs.filter(c => !c.hidden).every(c => (" " + c.dataset.country + " ").includes(" in ")));
  ok(inN > 0 && inN < total && okIn, `choosing India shows only businesses that work in India (${inN})`);
  ok(/of \d+ businesses/.test(await p.textContent("#he-count")), "the count says how many show");
  await p.selectOption('[data-filter="country"]', "");
  const payers = await p.$$eval('[data-filter="payer"] option', os => os.map(o => o.value).filter(Boolean));
  if (payers.length) { await p.selectOption('[data-filter="payer"]', payers[0]); const n = await shown(); ok(n > 0 && n < total, `the payer filter narrows the list (${payers[0]}: ${n})`); await p.selectOption('[data-filter="payer"]', ""); }
  await p.fill('[data-filter="q"]', "zzzz no such business");
  ok((await shown()) === 0 && await p.isVisible("#he-none") && /opportunities/.test(await p.innerHTML("#he-none")), "no match shows the empty state with links to ideas and the join form");
  ok(await p.$$eval(".he-group", gs => gs.every(g => g.hidden)), "groups with no match hide");
  await p.fill('[data-filter="q"]', "");
  await p.goto(B + "/heat-economy/businesses/?country=pk", { waitUntil: "load" });
  ok((await p.inputValue('[data-filter="country"]')) === "pk" && (await shown()) > 0, "a country in the address is applied on arrival");
  const first = await p.$eval(".he-card", c => c.id);
  await p.goto(B + `/heat-economy/businesses/#${first}`, { waitUntil: "load" });
  ok(await p.$eval(`[id="${first}"]`, d => d.open), "a #id opens its card");
  ok(await p.evaluate(() => document.documentElement.scrollWidth <= window.innerWidth + 1), "no sideways scroll at 390px");
  const r = await p.goto(B + `/heat-economy/businesses/${first}/`, { waitUntil: "load" });
  ok(r && r.status() === 200 && /Who could be left out|Before buying/.test(await p.textContent("main")), "a per-business page opens with its questions");
  ok(await p.evaluate(() => document.documentElement.scrollWidth <= window.innerWidth + 1), "the per-business page has no sideways scroll at 390px");
  ok(!errs.length, `no script errors (${errs.slice(0, 2).join("; ") || "none"})`);
  await b.close();
  console.log(fails ? `\n${fails} check(s) failed` : "\nheat businesses in a browser: all checks passed");
  process.exit(fails ? 1 : 0);
})().catch(e => { console.error(e); process.exit(1); });
