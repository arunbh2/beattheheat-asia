#!/usr/bin/env node
// Common Shade: checks the heat insurance tools (/paying-when-heat-strikes/insurance/tools/) in a browser at 390px: the
// trigger explorer recomputes when a rule changes, basis risk reports unpaid loss days, the financing table and the
// product comparison fill (from products.json), the concept brief builds with blanks marked and survives a reload, Clear
// empties it, nothing scrolls sideways, and there are no script errors. Needs the local server on 8765 (check-all starts one).
"use strict";
const { chromium } = require("playwright");
const B = process.env.BASE || "http://localhost:8765";
let fails = 0; const ok = (c, m) => { console.log(`  ${c ? "ok  " : "FAIL"} ${m}`); if (!c) fails++; };
(async () => {
  const b = await chromium.launch(), ctx = await b.newContext({ viewport: { width: 390, height: 900 } }), p = await ctx.newPage(), errs = [];
  p.on("pageerror", e => errs.push(e.message));
  await p.goto(B + "/paying-when-heat-strikes/insurance/tools/", { waitUntil: "load" });
  await p.waitForSelector('[data-out="trigger"] b');
  const txt = sel => p.textContent(sel);
  ok(/event/.test(await txt('[data-out="trigger"]')) && (await p.$$('[data-chart="trigger"] rect')).length === 60, "trigger explorer: events and a 60-day chart on load");
  await p.fill('[data-tool="trigger"] [name="threshold"]', "45");
  ok(/0 events/.test(await txt('[data-out="trigger"]')), "trigger explorer: a trigger above every day pays nothing");
  await p.fill('[data-tool="trigger"] [name="min_days"]', "0");
  ok(/required/i.test(await txt('[data-out="trigger"]')), "trigger explorer: an invalid rule shows the reason, not a result");
  ok(/outside any paying event/.test(await txt('[data-out="basis"]')), "basis risk: unpaid loss days are reported");
  ok((await p.$$('[data-out="financing"] tbody tr')).length === 6, "financing: six routes side by side");
  await p.waitForSelector('[data-out="compare"] table', { timeout: 10000 }).catch(() => {});
  ok(await p.$('[data-out="compare"] table') !== null, "comparison: two products compared from products.json");
  await p.fill('[data-tool="concept"] [name="beneficiaries"]', "Home-based workers in one district");
  await p.click('[data-tool="concept"] [data-build]');
  const brief = await txt('[data-out="concept"]');
  ok(/Home-based workers/.test(brief) && /to be decided/.test(brief) && /Decisions still required/.test(brief), "concept brief: built from the inputs, blanks marked, decisions listed");
  await p.reload({ waitUntil: "load" });
  await p.waitForSelector('[data-out="trigger"] b');
  ok((await p.inputValue('[data-tool="concept"] [name="beneficiaries"]')) === "Home-based workers in one district", "concept inputs stay in this browser after a reload");
  await p.click('[data-tool="concept"] [data-clear]');
  ok((await p.inputValue('[data-tool="concept"] [name="beneficiaries"]')) === "", "Clear empties the brief");
  ok(await p.evaluate(() => document.documentElement.scrollWidth) <= 390, "no sideways scroll at 390px");
  ok(errs.length === 0, `no script errors${errs.length ? ": " + errs.join("; ") : ""}`);
  await b.close();
  console.log(fails ? `heat insurance UI check: ${fails} failing` : "heat insurance UI check passed");
  process.exit(fails ? 1 : 0);
})();
