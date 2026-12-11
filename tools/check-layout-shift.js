#!/usr/bin/env node
// Common Shade: layout shift. Opens the homepage and a few busy pages at 375px (a phone) and 1280px and adds up the
// layout shift (CLS) while each loads, in the slow case on purpose: web fonts arrive 1.5 s late (so the fallback is drawn
// first and swapped) and the live weather services do not answer (so the ticker shows its failure line). A page passes at
// 0.1 or less, the line between "good" and "needs improvement" in Core Web Vitals. The things that once pushed the opening
// down are held in place before the first paint: the State of the field notice (NOTE_JS in tools/site-nav.js), the ticker
// (its inline script in tools/build-nav.js and index.html), the opening's live and welcome-back lines (index.html), and
// titles drawn in "Anton fallback", sized to Anton's width (styles.css). Also checks that "Back to top" in the footer
// returns the reader to the top and that the next Tab lands in the header, so keyboard readers keep their place.
// python3 -m http.server 8765, then
//   node tools/check-layout-shift.js [--base http://localhost:8765] [--page /]
"use strict";
const { chromium } = require("playwright");
const a = process.argv.slice(2);
const BASE = a.includes("--base") ? a[a.indexOf("--base") + 1] : "http://localhost:8765";
const PAGES = a.includes("--page") ? [a[a.indexOf("--page") + 1]] : ["/", "/cities/ahmedabad/", "/heat-and-disability/", "/signals/", "/solutions/"];
const LIMIT = 0.1;
let fails = 0; const ok = (c, m) => { console.log(`  ${c ? "ok  " : "FAIL"} ${m}`); if (!c) fails++; };
(async () => {
  const b = await chromium.launch();
  for (const vp of [{ width: 375, height: 812 }, { width: 1280, height: 800 }]) {
    for (const u of PAGES) {
      const p = await b.newPage({ viewport: vp });
      await p.route(/\/fonts\/[^?]*\.woff2/, async r => { await new Promise(z => setTimeout(z, 1500)); r.continue().catch(() => {}); });
      await p.route(/open-meteo\.com|data\.gov\.sg/, r => r.abort());
      await p.addInitScript(() => {
        window.__cls = 0; window.__src = [];
        new PerformanceObserver(l => { for (const e of l.getEntries()) if (!e.hadRecentInput) { window.__cls += e.value;
          if (e.value > 0.01) window.__src.push((e.sources || []).map(s => s.node ? String(s.node.className && typeof s.node.className === "string" ? s.node.className : s.node.nodeName).split(" ")[0] : "?").join(", ")); } })
          .observe({ type: "layout-shift", buffered: true });
      });
      try { await p.goto(BASE + u, { waitUntil: "load", timeout: 30000 }); } catch (e) { ok(false, `${u} at ${vp.width}px did not load (is the server on ${BASE} running?)`); await p.close(); continue; }
      await p.waitForTimeout(3500);
      const r = await p.evaluate(() => ({ cls: window.__cls, src: window.__src }));
      ok(r.cls <= LIMIT, `${u} at ${vp.width}px: layout shift ${r.cls.toFixed(4)}${r.cls > LIMIT ? ` (over ${LIMIT}; moved: ${r.src.join(" | ")}). Hold whatever appears late in place before the first paint, as the notice and ticker do` : ""}`);
      if (u === "/" && vp.width === 375) {
        // back to top: the footer link returns to the top, and keyboard focus continues from the header
        const up = await p.$("a.csf__up");
        if (!up) ok(false, "the footer has a Back to top link (a.csf__up)");
        else {
          await p.emulateMedia({ reducedMotion: "reduce" }); await up.focus(); await p.keyboard.press("Enter"); await p.waitForTimeout(400);
          const y = await p.evaluate(() => scrollY);
          await p.keyboard.press("Tab");
          const inHeader = await p.evaluate(() => { const f = document.activeElement; return !!(f && f.closest && (f.closest("header.csn") || f.closest(".ticker") || f.classList.contains("csn-skip"))); });
          ok(y < 5 && inHeader, `Back to top returns to the top (scroll ${Math.round(y)}px) and the next Tab lands in the header${inHeader ? "" : " (it did not: check that #top is on the header and nothing steals focus)"}`);
        }
      }
      await p.close();
    }
  }
  await b.close();
  console.log(fails ? `\n${fails} check(s) failed` : "\nlayout shift: all checks passed");
  process.exit(fails ? 1 : 0);
})();
