#!/usr/bin/env node
// Common Shade: checks "Work it through" (/heat-economy/work-it-through/) in a browser at 390px: each tool computes from
// typed figures, a yearly cost with no payer is flagged, entries survive a reload (localStorage) and clear, nothing
// scrolls sideways, and there are no script errors. Needs the local server on 8765 (check-all starts one).
"use strict";
const { chromium } = require("playwright");
const B = process.env.BASE || "http://localhost:8765";
let fails = 0; const ok = (c, m) => { console.log(`  ${c ? "ok  " : "FAIL"} ${m}`); if (!c) fails++; };
(async () => {
  const b = await chromium.launch(), ctx = await b.newContext({ viewport: { width: 390, height: 900 } }), p = await ctx.newPage(), errs = [];
  p.on("pageerror", e => errs.push(e.message));
  await p.goto(B + "/heat-economy/work-it-through/", { waitUntil: "load" });
  const txt = sel => p.textContent(sel);
  // rest and earnings: 600 a day, 10 hours, 10 minutes rest an hour -> 100 a day
  await p.fill('[data-tool="rest"] [name="pay"]', "600"); await p.fill('[data-tool="rest"] [name="hours"]', "10"); await p.fill('[data-tool="rest"] [name="rest"]', "10");
  ok(/100/.test(await txt('[data-out="rest"]')) && /Counted as paid time/.test(await txt('[data-out="rest"]')), "rest: 10 minutes an hour of a 600 day is 100, shown under each arrangement");
  // household: 3 months, 200 cooling, 2 days lost at 500 -> 1,200 a month, 3,600 a season
  await p.fill('[data-tool="household"] [name="months"]', "3"); await p.fill('[data-tool="household"] [name="cooling"]', "200");
  await p.fill('[data-tool="household"] [name="daysLost"]', "2"); await p.fill('[data-tool="household"] [name="dayPay"]', "500");
  ok(/1,200/.test(await txt('[data-out="household"]')) && /3,600/.test(await txt('[data-out="household"]')), "household: monthly and season totals from the figures typed");
  // plan: one measure with a yearly cost and no payer is flagged
  const row = p.locator('[data-tool="plan"] [data-row]').first();
  await row.locator('[name="measure"]').fill("Cooling centre staff"); await row.locator('[name="yearly"]').fill("5000");
  ok(/No payer named/.test(await txt('[data-out="plan"]')) && /Cooling centre staff/.test(await txt('[data-out="plan"]')), "plan: a yearly cost with no payer named is flagged");
  await row.locator('[name="payer"]').fill("City budget");
  ok(/Every yearly cost has a payer named/.test(await txt('[data-out="plan"]')), "plan: naming a payer clears the flag");
  // employer: shown side by side, no payback
  await p.fill('[data-tool="employer"] [name="absenceDays"]', "10"); await p.fill('[data-tool="employer"] [name="absenceCost"]', "300");
  const emp = await txt('[data-out="employer"]');
  ok(/3,000/.test(emp) && !/payback|return on/i.test(emp), "employer: costs carried computed, no payback or return claimed");
  // persistence and clearing
  await p.reload({ waitUntil: "load" });
  ok((await p.inputValue('[data-tool="rest"] [name="pay"]')) === "600", "entries stay in this browser after a reload");
  await p.click('[data-tool="rest"] [data-clear]');
  ok((await p.inputValue('[data-tool="rest"] [name="pay"]')) === "" && /Enter pay/.test(await txt('[data-out="rest"]')), "Clear empties a tool and its result");
  ok(await p.evaluate(() => document.documentElement.scrollWidth) <= 390, "no sideways scroll at 390px");
  ok(errs.length === 0, `no script errors${errs.length ? ": " + errs.join("; ") : ""}`);
  await b.close();
  console.log(fails ? `heat economy UI check: ${fails} failing` : "heat economy UI check passed");
  process.exit(fails ? 1 : 0);
})().catch(e => { console.error(e); process.exit(1); });
