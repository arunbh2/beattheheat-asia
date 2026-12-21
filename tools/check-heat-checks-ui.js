#!/usr/bin/env node
// Common Shade: the seven printable heat checks in a browser, at 390px and 1440px (needs the server on 8765).
// Each opens, works out its result, clears to unknown (never to a yes), adds a row, returns to the example, keeps to the
// screen width and stores nothing; the break check shows only the chosen route's questions; axe is not needed: labels
// are checked here and contrast in tools/check-contrast.js.
"use strict";
const { chromium } = require("playwright");
const T = require("./heat-checks-text.js"), BASE = process.env.BASE || "http://127.0.0.1:8765";
let bad = 0; const ok = (c, m) => { console.log(c ? "  ok  " : "  FAIL", m); if (!c) bad++; };
(async () => {
  const b = await chromium.launch();
  await Promise.all([390, 1440].map(async w => {
    const ctx = await b.newContext({ viewport: { width: w, height: 900 } });
    await ctx.route(/^https?:\/\/(?!127\.0\.0\.1|localhost)/, r => r.abort());
    for (const c of T.CHECKS) {
      const p = await ctx.newPage(), errs = []; p.on("pageerror", e => errs.push(e.message));
      await p.goto(`${BASE}/${c.page}/`, { waitUntil: "domcontentloaded" });
      const s = p.locator(`#${c.sec}`), n = `${w}px ${c.id}: `, out = s.locator("[data-out]");
      await p.waitForFunction(() => window.CS_HC);
      const before = await p.evaluate(() => Object.keys(localStorage).sort().join());
      const example = await out.innerText();
      await s.locator("summary").click();
      ok((await s.locator("form input, form select").evaluateAll(a => a.filter(e => !e.getAttribute("aria-label") && !e.closest("label")).length)) === 0, n + "every control has a label");
      await s.locator("[data-run]").click();
      ok((await out.innerText()) === example, n + "the form works out the same example as the page");
      ok((await s.locator("[data-outlabel]").innerText()).toLowerCase() === "your answers", n + "the result is then labelled as the reader's own");
      await s.locator("[data-clear]").click();
      const blank = await out.innerText();
      ok(blank !== example && !/NaN|undefined|null/.test(blank) && !/arrived, not that|are allowed\.|yes, on what/.test(blank), n + "cleared answers read as unknown");
      if (c.rows) { const k = await s.locator("[data-row]").count(); await s.locator("[data-add]").click(); ok(await s.locator("[data-row]").count() === k + 1 && await s.locator(`[aria-label^="Row ${k + 1}:"]`).count() === c.rows.cols.length, n + "a new row is labelled with its own number"); }
      if (c.id === "break") { await s.locator("[name=route]").selectOption("vendor"); ok(await s.locator("[data-only=piece]").isHidden(), n + "vendors are not asked about a piece target"); }
      await s.locator("[data-reset]").click();
      ok((await out.innerText()) === example, n + "the example comes back");
      ok(await p.evaluate(sel => { const e = document.querySelector(sel).getBoundingClientRect(); return e.right <= innerWidth + 1 && document.documentElement.scrollWidth <= innerWidth + 1; }, `#${c.sec}`), n + "stays within the screen");
      ok(await p.evaluate(() => Object.keys(localStorage).sort().join()) === before && !errs.length, n + `nothing stored, no script errors${errs.length ? ": " + errs[0] : ""}`);
      if (process.env.SHOT) await s.screenshot({ path: `${process.env.SHOT}/hc-${c.id}-${w}.png` });
      await p.close();
    }
  }));
  await b.close(); console.log(bad ? `${bad} failed` : "heat checks in a browser: all pass"); process.exit(bad ? 1 : 0);
})().catch(e => { console.error(e); process.exit(1); });
