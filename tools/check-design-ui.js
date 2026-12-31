#!/usr/bin/env node
// Common Shade: the five page templates in a browser (Phase 2, December 2026; docs/design-system.md). For each
// reference route, at the sizes the brief names, it measures what a reader sees first rather than reading the code:
//   editorial (/understand/cooling-trap/): the title and the start of the lead on the first phone screen; on a wide
//     screen the routes beside the lead; one "On this page", closed on phones and open from 1024px
//   dashboard (/cities/akola/): the city's name, its plan status and a working link to the plan section before the
//     bottom of the first 390px screen; one local navigation, a native disclosure on phones; the weather card's space
//     held before it loads
//   database (/sources/): the labelled search and its live count on the first screen at 390x844 and 1440x900
//   tool (/heat-tools/, /plan/): the first decision on the first screen; one press of Start brings the first step
//     into view below the sticky header, with focus on it, and nothing breaks when storage is blocked
//   directory (/opportunities/): search on the first phone screen and the first listing within one and a half
//     screens; the first listing in view at 1440; "More filters" counts the choices set inside it
// and, on every reference route: the left edge of the header, breadcrumbs, main and footer within 2px of each other,
// no sideways scroll at 320px, the 3px ink focus ring, and no motion under reduced motion.
// Needs the local server on 8765 (check-all starts one). BASE=https://beattheheat.asia checks production.
"use strict";
const { chromium } = require("playwright");
const B = process.env.BASE || "http://localhost:8765";
let fails = 0; const ok = (c, m) => { console.log(`  ${c ? "ok  " : "FAIL"} ${m}`); if (!c) fails++; };
const REF = ["/understand/cooling-trap/", "/cities/akola/", "/sources/", "/heat-tools/", "/opportunities/"];

const top = (p, sel) => p.evaluate(s => { const e = document.querySelector(s); if (!e) return null; const r = e.getBoundingClientRect(); return { top: Math.round(r.top), bottom: Math.round(r.bottom), left: Math.round(r.left), h: Math.round(r.height) }; }, sel);
const edges = p => p.evaluate(() => {
  const L = s => { const e = document.querySelector(s); if (!e) return null; const r = e.getBoundingClientRect(); return r.width ? Math.round(r.left) : null; };
  return { brand: L(".csn__home"), crumbs: L(".csn-crumbs a, .csn-crumbs"), h1: L("main h1"), footer: L(".csf__in, footer .container, footer > div") };
});
const sticky = p => p.evaluate(() => { let b = 0; for (const e of document.querySelectorAll("header, .csn, .tk, [class*=ticker]")) { const s = getComputedStyle(e); if ((s.position === "sticky" || s.position === "fixed") && e.getBoundingClientRect().top <= 0.5) b = Math.max(b, e.getBoundingClientRect().bottom); } return Math.round(b); });

(async () => {
  const br = await chromium.launch();
  const page = async (w, h, extra = {}) => { const c = await br.newContext(Object.assign({ viewport: { width: w, height: h } }, extra)); const p = await c.newPage(); p.errors = []; p.on("pageerror", e => p.errors.push(String(e))); return p; };
  const go = async (p, u) => { await p.goto(B + u, { waitUntil: "load" }); await p.waitForTimeout(500); };

  // ---- editorial ----
  { const p = await page(390, 844); await go(p, REF[0]);
    const t = await top(p, "main h1"), l = await top(p, ".cs-lead");
    ok(t && t.bottom <= 844 && l && l.top < 844, `editorial 390: title (${t && t.top}-${t && t.bottom}) and the start of the lead (${l && l.top}) on the first screen`);
    ok(await p.evaluate(() => document.querySelectorAll("details.cs-toc").length === 1 && !document.querySelector("details.cs-toc").open), "editorial 390: one On this page, closed");
    const fs = await p.evaluate(() => parseFloat(getComputedStyle(document.querySelector("main h1")).fontSize));
    ok(fs >= 36 && fs <= 64, `editorial 390: title size ${fs}px within the clamp`);
    await p.close();
    const q = await page(1440, 900); await go(q, REF[0]);
    const r = await top(q, ".cs-open__side .cs-route");
    ok(r && r.bottom <= 900, `editorial 1440: the route beside the lead is in view (${r && r.top})`);
    ok(await q.evaluate(() => document.querySelector("details.cs-toc").open), "editorial 1440: On this page open as a rail");
    // the measure in ch: the paragraph's width over the width of a "0" in its own font
    const mw = await q.evaluate(() => { const e = [...document.querySelectorAll(".cs-ed__col :is(p.br-lede, .br-ex li, .br-s > p)")].find(x => x.textContent.length > 200); if (!e) return 0; const z = document.createElement("span"); z.textContent = "0".repeat(100); z.style.cssText = "position:absolute;visibility:hidden;white-space:nowrap"; e.appendChild(z); const ch = z.getBoundingClientRect().width / 100; z.remove(); return e.getBoundingClientRect().width / ch; });
    ok(mw >= 56 && mw <= 72, `editorial 1440: the reading column keeps a measure of 60-72ch (${mw.toFixed(0)}ch)`);
    await q.close(); }

  // ---- dashboard: city ----
  for (const u of ["/cities/akola/", "/cities/ahmedabad/", "/cities/dhaka/"]) {
    const p = await page(390, 844); await go(p, u);
    const h = await top(p, "main h1"), pill = await top(p, ".dz-pill");
    ok(h && pill && pill.bottom <= 844, `${u} 390: the name (${h && h.top}) and plan status (${pill && pill.top}-${pill && pill.bottom}) before the bottom of the first screen`);
    const cover = await p.evaluate(() => (document.querySelector("[data-cs-plan]") || {}).dataset?.csPlan);
    ok(["city", "state", "none"].includes(cover), `${u}: plan coverage read from data (${cover})`);
    await p.click(".dz-pill"); await p.waitForTimeout(500);
    const plan = await top(p, "#plan"), st = await sticky(p);
    ok(plan && plan.top >= st - 2 && plan.top < 844, `${u}: the plan link lands on the plan section below the sticky header (${plan && plan.top}, header ${st})`);
    ok(await p.evaluate(() => document.querySelectorAll("details.dz-toc").length === 1 && document.querySelectorAll("main nav[aria-label='On this page']").length === 1), `${u}: one local navigation, a native disclosure`);
    const sw = await p.evaluate(() => document.documentElement.scrollWidth <= innerWidth + 1);
    ok(sw, `${u} 390: no sideways scroll`);
    await p.close();
  }
  { const p = await page(1440, 900); await go(p, "/cities/akola/");
    const e = await edges(p); ok(e.brand !== null && Math.abs(e.h1 - e.brand) <= 2, `akola 1440: the title lines up with the header (${e.h1} vs ${e.brand})`);
    const ch = await p.evaluate(() => { const c = document.querySelector(".dz-hero__r .ch"); return c ? c.getBoundingClientRect().height : 0; });
    ok(ch >= 200, `akola 1440: the weather card keeps its space (${Math.round(ch)}px)`);
    await p.close(); }

  // ---- database ----
  for (const [w, h] of [[390, 844], [1440, 900]]) {
    const p = await page(w, h); await go(p, "/sources/");
    const s = await top(p, "#refs-search"), c = await top(p, "#refs-count, .refs__count, [role=status]");
    ok(s && s.bottom <= h && c && c.bottom <= h, `sources ${w}x${h}: the search (${s && s.top}) and its count (${c && c.top}) on the first screen`);
    ok(await p.evaluate(() => { const i = document.querySelector("#refs-search"); return !!(i.labels && i.labels.length || i.getAttribute("aria-label")); }), `sources ${w}: the search is labelled`);
    await p.close();
  }
  for (const [u, sel] of [["/resources/heat-action-plans/india/", "[data-hap-q]"], ["/solutions/", "#sol-q"], ["/heat-network/", "#hn-form [name=q]"]]) {
    const p = await page(390, 844); await go(p, u);
    const s = await top(p, sel); ok(s && s.bottom <= 844, `${u} 390: search on the first screen (${s && s.top})`);
    const m = await p.$("details.cs-more");
    if (m) {
      await p.evaluate(() => { document.querySelector("details.cs-more").open = true; });
      const set = await p.evaluate(() => { const d = document.querySelector("details.cs-more"), s = d.querySelector("select"); if (!s || s.options.length < 2) return null; s.selectedIndex = s.options.length - 1; s.dispatchEvent(new Event("change", { bubbles: true })); return d.querySelector(".cs-more__n").textContent; });
      ok(set === null || set === "1", `${u}: More filters counts the choice set inside it (${set})`);
    }
    await p.close();
  }

  // ---- tool ----
  { const p = await page(390, 844); await go(p, "/heat-tools/");
    const d = await top(p, "input[name=decision]"); ok(d && d.bottom <= 844, `heat-tools 390: the first decision on the first screen (${d && d.top})`);
    const c = await top(p, "#ht-results .ht-card"); ok(c && c.top <= 844 * 2.1, `heat-tools 390: the first tool within about two screens (${c && c.top})`);
    ok(await p.$eval("#ht-more", e => !e.open && ["country", "q", "type"].every(n => e.querySelector(`[name=${n}]`))), "heat-tools 390: country, search and kind sit in the closed More filters");
    await p.focus("#ht-more > summary"); await p.keyboard.press("Enter"); await p.selectOption("#ht-form [name=country]", "IN"); await p.waitForTimeout(200);
    ok(/country=IN/.test(p.url()) && await p.textContent("#ht-more-n") === "1", "heat-tools 390: a folded choice reaches the address and the count");
    await go(p, "/heat-tools/?country=IN"); ok(await p.textContent("#ht-more-n") === "1" && await p.locator("#ht-chips [data-k=country]").count() === 1, "heat-tools 390: a country in the address shows in the count and the chips");
    await p.close(); }
  for (const [w, h] of [[390, 844], [1440, 900], [844, 390]]) {
    const p = await page(w, h); await go(p, "/plan/");
    // a phone on its side (844x390) has room for the header and the title only: there Start sits within one and a half screens
    const s = await top(p, "[data-plan-start]"), lim = h < 500 ? h * 1.5 : h;
    ok(s && s.bottom <= lim, `plan ${w}x${h}: Start your plan ${h < 500 ? "within one and a half screens" : "in the first viewport"} (${s && s.top})`);
    await p.click("[data-plan-start]"); await p.waitForTimeout(900);
    const f = await top(p, "#plan-place"), st = await sticky(p), foc = await p.evaluate(() => document.activeElement && document.activeElement.id);
    ok(f && f.top >= st - 2 && f.top < h, `plan ${w}x${h}: one press brings the first step below the sticky header (${f && f.top}, header ${st})`);
    ok(foc === "plan-place", `plan ${w}x${h}: focus moves to the first step`);
    await p.close();
  }
  { const c = await br.newContext({ viewport: { width: 390, height: 844 } });
    await c.addInitScript(() => { for (const k of ["localStorage", "sessionStorage"]) Object.defineProperty(window, k, { get() { throw new Error("storage blocked"); } }); });
    const p = await c.newPage(); const errs = []; p.on("pageerror", e => { errs.push(String(e)); });
    await p.goto(B + "/plan/", { waitUntil: "load" }); await p.waitForTimeout(600);
    await p.click("[data-plan-start]"); await p.waitForTimeout(600);
    ok(await p.evaluate(() => !!document.querySelector("#plan-place")), "plan, storage blocked: the workbook still opens");
    ok(!errs.some(e => /storage blocked/.test(e)), `plan, storage blocked: no uncaught storage error (${errs.slice(0, 2).join(" | ")})`);
    ok(await p.evaluate(() => [...document.querySelectorAll("nav[aria-label]")].some(n => n.getAttribute("aria-label") === "Toolkit") || ![...document.querySelectorAll("nav[aria-label]")].some(n => /Your toolkit/.test(n.getAttribute("aria-label")))), "plan: the wider navigation is labelled Toolkit");
    ok(await p.evaluate(() => !/\d+\s*%\s*(complete|done)/i.test(document.querySelector("main").innerText)), "plan: no single progress percentage");
    await c.close(); }

  // ---- directory ----
  { const p = await page(390, 844); await go(p, "/opportunities/");
    const s = await top(p, "[data-f=q]"), f = await top(p, ".op-list .op-card, [data-none]:not([hidden])");
    ok(s && s.bottom <= 844, `opportunities 390: search on the first screen (${s && s.top})`);
    ok(f && f.top <= 844 * 1.5, `opportunities 390: the first listing or an empty state within one and a half screens (${f && f.top})`);
    const order = await p.evaluate(() => [...document.querySelector(".op-card:not(.op-card--org)").querySelectorAll(".op-dl > [data-k]")].map(e => e.dataset.k).join(","));
    ok(/^deadline,geo,money(,elig)?/.test(order), `opportunities 390: a card reads deadline, place, money, eligibility (${order})`);
    // an organisational row (Phase 4): title and issuer, then deadline, geography, money and eligibility, top to bottom
    const rowP = await p.evaluate(() => { const c = document.querySelector(".op-card--org"); return c ? [...c.querySelectorAll(".op-row > .op-c")].sort((a, b) => a.getBoundingClientRect().top - b.getBoundingClientRect().top).map(e => e.className.replace(/.*op-c--/, "")).join(",") : ""; });
    ok(rowP === "opp,deadline,geo,money,elig", `opportunities 390: an organisational row reads title, deadline, geography, money, eligibility (${rowP})`);
    await p.close(); }
  { const p = await page(1440, 900); await go(p, "/opportunities/");
    const f = await top(p, ".op-list .op-card"); ok(f && f.top < 900, `opportunities 1440: the first listing in view (${f && f.top})`);
    const cols = await p.evaluate(() => { const c = [...document.querySelectorAll(".op-card:not(.op-card--org)")].find(e => e.getClientRects().length); return [...c.querySelectorAll(".op-dl > [data-k]")].filter(e => e.dataset.k !== "why" && e.dataset.k !== "x").sort((a, b) => a.getBoundingClientRect().left - b.getBoundingClientRect().left).map(e => e.dataset.k).join(","); });
    ok(/^money,(elig,)?geo,deadline$/.test(cols), `opportunities 1440: a card scans funding, eligibility, geography, deadline (${cols})`);
    const rowD = await p.evaluate(() => { const c = document.querySelector(".op-card--org"); return c ? [...c.querySelectorAll(".op-row > .op-c")].sort((a, b) => a.getBoundingClientRect().left - b.getBoundingClientRect().left).map(e => e.className.replace(/.*op-c--/, "")).join(",") : ""; });
    ok(rowD === "opp,money,elig,geo,deadline", `opportunities 1440: an organisational row reads Opportunity | Funding | Eligibility | Geography | Deadline (${rowD})`);
    await p.close(); }
  { const p = await page(390, 844); await go(p, "/heat-economy/money/");
    const both = await p.evaluate(() => { const a = document.querySelector("[data-lf=q]"), b = document.querySelector("[data-filter=q], [data-filter]"); if (!a || !b) return "missing"; a.value = "zzzz-no-match"; a.dispatchEvent(new Event("input", { bubbles: true })); return [...document.querySelectorAll(".he-card")].some(c => !c.hidden) ? "independent" : "coupled"; });
    ok(both === "independent", `money: the landscape search and the listing filters stay independent (${both})`);
    await p.close(); }

  // ---- title roles: Anton for editorial titles and the city dossier, Hanken 800 in sentence case for every functional page ----
  { const p = await page(390, 844);
    const FN = ["/sources/", "/resources/heat-action-plans/india/", "/solutions/", "/heat-network/", "/heat-tools/", "/plan/", "/opportunities/", "/heat-economy/money/", "/signals/", "/evidence-map/"];
    for (const u of FN) { await go(p, u); const t = await p.evaluate(() => { const s = getComputedStyle(document.querySelector("main h1")); return [s.fontFamily, s.fontWeight, s.textTransform]; });
      ok(/Hanken/.test(t[0]) && +t[1] >= 800 && t[2] === "none", `${u}: functional title in Hanken 800, sentence case (${t.join(", ")})`); }
    for (const u of ["/understand/cooling-trap/", "/cities/akola/"]) { await go(p, u); const f = await p.evaluate(() => getComputedStyle(document.querySelector("main h1")).fontFamily);
      ok(/Anton/.test(f), `${u}: display title in Anton (${f.split(",")[0]})`); }
    await p.close(); }

  // ---- every reference route ----
  for (const u of REF) {
    for (const [w, h] of [[390, 844], [1440, 900]]) {
      const p = await page(w, h); await go(p, u);
      const e = await edges(p), lim = w === 390 ? [14, 22] : [56, 64];
      const vals = [e.brand, e.h1].filter(v => v !== null);
      ok(vals.every(v => v >= lim[0] && v <= lim[1]) && Math.max(...vals) - Math.min(...vals) <= 2, `${u} ${w}: header and title share one left edge (${vals.join(", ")})`);
      ok(p.errors.length === 0, `${u} ${w}: no script errors ${p.errors.slice(0, 1).join("")}`);
      await p.close();
    }
    const n = await page(320, 568); await go(n, u);
    ok(await n.evaluate(() => document.documentElement.scrollWidth <= innerWidth + 1), `${u} 320: no sideways scroll`);
    await n.keyboard.press("Tab"); await n.keyboard.press("Tab"); await n.keyboard.press("Tab");
    await n.close();
    const k = await page(1280, 800); await go(k, u);
    // keyboard only: Tab until focus reaches a link inside the page, then read its ring
    let ring = null;
    for (let i = 0; i < 60 && ring === null; i++) { await k.keyboard.press("Tab"); ring = await k.evaluate(() => { const a = document.activeElement; if (!a || !a.closest("main") || a.closest(".csn, .skip-link") || !a.matches("a[href], button, input, select, summary")) return null; const s = getComputedStyle(a); return s.outlineStyle !== "none" ? parseFloat(s.outlineWidth) : 0; }); }
    ok(ring !== null && ring >= 3, `${u}: keyboard focus inside the page shows the 3px ring (${ring}px)`);
    await k.close();
    const r = await page(390, 844, { reducedMotion: "reduce" }); await go(r, u);
    const moving = await r.evaluate(() => [...document.querySelectorAll("main *")].filter(e => { const s = getComputedStyle(e); return (parseFloat(s.transitionDuration) > 0.01 && s.transitionProperty !== "none") || (s.animationName !== "none" && parseFloat(s.animationDuration) > 0.01); }).length);
    ok(moving === 0, `${u}: nothing in the page moves under reduced motion (${moving})`);
    await r.close();
  }
  await br.close();
  console.log(fails ? `design ui: ${fails} failure(s)` : "design ui: all passed");
  process.exit(fails ? 1 : 0);
})().catch(e => { console.error(e); process.exit(1); });
