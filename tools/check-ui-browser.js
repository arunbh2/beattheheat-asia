#!/usr/bin/env node
// Common Shade: the shared small button and copying as a phone gets them (tools/ui-rules.js). At 390px on every page that
// carries the button: one height, one corner, one typeface, the "go" button orange, and nothing cut off. Then copying with
// the clipboard allowed, missing (as in many in-app browsers) and refused: the text really arrives, or the page says it did not.
//   node tools/check-ui-browser.js        (needs the local server on port 8765; BASE=https://… for another copy)
"use strict";
const fs = require("fs"), path = require("path"), ROOT = path.join(__dirname, ".."), R = require("./ui-rules.js");
const { chromium } = require("playwright"), BASE = process.env.BASE || "http://localhost:8765", bad = [];
const ok = (c, m) => { if (!c) bad.push(m); };
const PAGES = ["cities/delhi/", "cities/bengaluru/who-is-doing-what/", "cities/land-water-and-heat/", "what-is-changing/", "when-the-rains-fail/", "plan/will-it-work-here/", "factory-heat/", "market-heat/", "cotton-and-heat/", "wet-bulb-wall/", "heat-futures/", "how-heat-is-reported/", "heat-network/", "my/", "solutions/", "living-knowledge/", "fund/heat-finance-lab/market-shade/", "heat-economy/work-it-through/", "whats-new/"].filter(p => fs.existsSync(path.join(ROOT, p, "index.html")));
(async () => {
  const b = await chromium.launch(), seen = {}; let n = 0; const queue = PAGES.slice();
  const guard = c => c.route(u => u.origin !== new URL(BASE).origin, r => r.abort());
  await Promise.all([0, 1, 2, 3].map(async () => {
    const c = await b.newContext({ viewport: { width: 390, height: 844 }, hasTouch: true, isMobile: true }); await guard(c);
    while (queue.length) { const u = queue.shift(), p = await c.newPage(); await p.goto(`${BASE}/${u}`, { waitUntil: "load" }); await p.waitForTimeout(300);
      const got = await p.evaluate(([B, G]) => [...document.querySelectorAll(B.map(x => "." + x).join(","))].filter(e => e.getBoundingClientRect().width > 0).map(e => { const s = getComputedStyle(e), r = e.getBoundingClientRect();
        return { c: B.find(x => e.classList.contains(x)), t: e.textContent.trim().slice(0, 40), h: r.height, right: r.right, rad: s.borderTopLeftRadius, w: s.fontWeight, f: s.fontFamily, bg: s.backgroundColor, go: G.some(x => e.classList.contains(x)), cut: e.scrollWidth > e.clientWidth + 1, scroll: !!e.closest("[role=region],.table-wrap,table") }; }), [R.BUTTONS, R.GO]);
      for (const x of got) { n++; seen[x.c] = 1; const at = `/${u} .${x.c} "${x.t}"`;
        ok(x.h >= 43.5, `${at} is ${Math.round(x.h)}px high, under 44`); ok(x.rad === "22px", `${at} has corners of ${x.rad}, not 22px`); ok(/Hanken/.test(x.f), `${at} is set in ${x.f.slice(0, 30)}`);
        if (x.go) ok(x.bg === "rgb(242, 100, 48)", `${at} is the page's go button but its ground is ${x.bg}`); ok(!x.cut, `${at} has words cut off`); if (!x.scroll) ok(x.right <= 391, `${at} runs past the screen`); }
      await p.close(); }
    await c.close(); }));
  ok(n > 40, `only ${n} shared buttons were found: the pages or class names moved`);
  // copying: what the page says and what is on the clipboard agree, whatever the browser allows
  for (const [how, init] of [["allowed", null], ["missing", () => Object.defineProperty(navigator, "clipboard", { value: undefined })], ["refused", () => { Object.defineProperty(navigator, "clipboard", { value: { writeText: () => Promise.reject(new Error("no")) } }); }], ["blocked everywhere", () => { Object.defineProperty(navigator, "clipboard", { value: undefined }); Document.prototype.execCommand = () => false; }]]) {
    const c = await b.newContext({ viewport: { width: 390, height: 844 }, permissions: ["clipboard-read", "clipboard-write"] }); await guard(c); const p = await c.newPage(); if (init) await p.addInitScript(init);
    await p.goto(`${BASE}/my/`, { waitUntil: "load" });
    await p.evaluate(() => { const b = document.createElement("button"); b.id = "t-copy"; b.textContent = "copy"; document.querySelector("main").prepend(b); b.onclick = () => window.CSCopy("shade 34 °C").then(() => { window.said = "yes"; }, () => { window.said = "no"; }); });
    await p.click("#t-copy"); await p.waitForFunction(() => window.said); const said = await p.evaluate(() => window.said);
    if (how === "blocked everywhere") ok(said === "no", "copying that did not happen was reported as done");
    else { ok(said === "yes", `clipboard ${how}: nothing was copied`); await p.evaluate(() => { const t = document.createElement("textarea"); t.id = "t-in"; document.querySelector("main").prepend(t); }); await p.focus("#t-in"); await p.keyboard.press("Control+V"); ok(await p.inputValue("#t-in") === "shade 34 °C", `clipboard ${how}: the page said copied but the words did not arrive`); }
    if (how === "missing") ok(await p.evaluate(() => !document.querySelector("body > textarea")), "the hidden field stayed on the page");
    await c.close();
  }
  await b.close();
  if (bad.length) { console.error([...new Set(bad)].slice(0, 60).map(x => "  FAIL " + x).join("\n")); console.error(`ui browser check: ${new Set(bad).size} problem(s)`); process.exit(1); }
  console.log(`ui browser check passed: ${n} small buttons on ${PAGES.length} pages share one height, corner and typeface (${Object.keys(seen).length} class names seen); copying is honest in four kinds of browser`);
})().catch(e => { console.error("ui browser check could not finish:", e.message); process.exit(1); });
