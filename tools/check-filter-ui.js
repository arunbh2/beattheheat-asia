#!/usr/bin/env node
// Common Shade: checks the search and filter pages in a browser against an independent reading of the built HTML
// (Phase 1, December 2026). What a filter says it shows must be what is drawn:
// - /sources/: the count, the group headings and the index links equal the rows a reader sees; matching is
//   case-insensitive, every word must appear, spaces are normalised and punctuation is safe; no match says so; Clear
//   search returns focus to the field; the field sits on the first screen with no autofocus and is never covered by
//   the sticky header; no hidden row is drawn.
// - /evidence-map/: all 24 choices (region on or off, six kinds, the funding-gap rows on or off) read from the address;
//   listings and squares agree with the oracle, a cycle with nothing shown is hidden, its line says "N of M studies",
//   the gap choice changes only the action rows, and the CSV equals the listings shown (BibTeX one entry per key).
// - /solutions/: "cool roof" written four ways gives the same records as a word-prefix oracle; "proof" alone does not
//   match; Reset clears the filter and its parameters and keeps unrelated address data.
// - /resources/heat-action-plans/india/, /opportunities/, /signals/, /heat-network/, /heat-economy/money/ and
//   /paying-when-heat-strikes/: no row hidden by a filter is still drawn; the India archive counts no state record
//   in a city search; opportunities filters, the empty state and clear.
// Needs the local server on 8765 (check-all starts one).
"use strict";
// "More filters" (Phase 2 page templates) folds the secondary choices into a native disclosure; open it before choosing.
const openMore = p => p.evaluate(() => document.querySelectorAll("details.cs-more").forEach(d => { d.open = true; }));
const fs = require("fs"), path = require("path"), os = require("os");
const { chromium } = require("playwright");
const ROOT = path.join(__dirname, ".."), B = process.env.BASE || "http://localhost:8765";
let fails = 0; const ok = (c, m) => { console.log(`  ${c ? "ok  " : "FAIL"} ${m}`); if (!c) fails++; };
const read = f => fs.readFileSync(path.join(ROOT, f), "utf8");
const dec = s => s.replace(/&quot;/g, '"').replace(/&lt;/g, "<").replace(/&gt;/g, ">").replace(/&#39;/g, "'").replace(/&amp;/g, "&");

// independent oracles, read from the built files rather than the page scripts
const SRC = [...read("sources/index.html").matchAll(/<li data-q="([^"]*)"/g)].map(m => dec(m[1]));
const srcMatch = q => { const w = q.normalize("NFC").toLowerCase().split(/\s+/).filter(Boolean); return SRC.filter(s => w.every(x => s.includes(x))).length; };
const SOL = [...require("./solution-pages.js").cardsHtml().matchAll(/<details class="sol" id="([^"]+)"[^>]*data-q="([^"]*)"/g)].map(m => ({ id: m[1], q: dec(m[2]).toLowerCase() }));
const W = t => new RegExp("(^|[^\\p{L}\\p{N}\\p{M}])" + t, "u");
const STUDIES = JSON.parse(read("evidence-map/studies.json")).studies;
const EVM = read("evidence-map/index.html");
const evmRows = [...EVM.matchAll(/<li data-g="(\w+)" data-asia="([01])">/g)].map(m => ({ g: m[1], asia: m[2] === "1" }));
const GAP_ROWS = (EVM.match(/class="evm-fly-r[ "][^>]*data-gap/g) || []).length;

const leaks = p => p.evaluate(() => [...document.querySelectorAll("main [hidden], #main [hidden], body > [hidden]")]
  .filter(e => !e.closest(".csn,dialog,template,script,style") && e.getClientRects().length && e.getBoundingClientRect().height > 0)
  .map(e => e.tagName.toLowerCase() + "." + String(e.className).split(" ")[0]));

(async () => {
  const b = await chromium.launch(), errs = [];
  const dl = fs.mkdtempSync(path.join(os.tmpdir(), "cs-filter-"));
  const page = async (vp, extra) => { const ctx = await b.newContext({ viewport: vp, acceptDownloads: true, ...(extra || {}) }); const p = await ctx.newPage(); p.on("pageerror", e => errs.push(e.message)); return p; };

  // ---- Sources, at a phone and a desktop size
  for (const vp of [{ width: 390, height: 844 }, { width: 1440, height: 900 }]) {
    console.log(`/sources/ at ${vp.width}x${vp.height}`);
    const p = await page(vp);
    await p.goto(B + "/sources/", { waitUntil: "load" });
    const first = await p.evaluate(() => { const i = document.getElementById("refs-search").getBoundingClientRect(), c = document.getElementById("refs-count").getBoundingClientRect(); return { i: i.bottom, c: c.bottom, a: document.activeElement === document.getElementById("refs-search"), auto: document.getElementById("refs-search").hasAttribute("autofocus") }; });
    ok(first.c <= vp.height && !first.a && !first.auto, `the search, its label and count sit on the first screen (count ends at ${Math.round(first.c)}px), with no autofocus`);
    ok(await p.evaluate(() => /^Search sources$/.test(document.querySelector('label[for="refs-search"]').textContent.trim())), "the field has the visible label \"Search sources\"");
    ok(await p.evaluate(() => [...document.querySelectorAll("details.refs__more > summary")].map(s => s.textContent.trim()).join("|")) === "Browse by source type|Watch the introduction", "two native disclosures: Browse by source type, Watch the introduction");
    ok(await p.evaluate(() => document.querySelectorAll("#refs-watch video, #refs-watch .explainer, #refs-watch figure").length > 0 && document.querySelectorAll(".refs video").length === document.querySelectorAll("#refs-watch video").length), "the introduction film is placed once, inside its disclosure");
    const state = () => p.evaluate(() => {
      const li = [...document.querySelectorAll(".refs__list > li")], groups = [...document.querySelectorAll(".refs__group")];
      const drawn = li.filter(l => l.getClientRects().length && l.getBoundingClientRect().height > 0).length;
      const badGroups = groups.filter(g => { const k = [...g.querySelectorAll(".refs__list > li")].filter(l => !l.hidden).length; const link = document.querySelector(`.refs__index a[data-g="${g.id}"]`); return g.hidden !== !k || (link && (link.hidden !== !k || (k && +link.querySelector("b").textContent.replace(/,/g, "") !== k && !/of/.test(g.querySelector(".refs__n").textContent)))); }).length;
      return { match: li.filter(l => !l.hidden).length, drawn, leaked: li.filter(l => l.hidden && l.getClientRects().length).length, badGroups, clear: !document.getElementById("refs-clear").hidden };
    });
    const count = () => p.textContent("#refs-count");
    for (const q of ["Akola", "AKOLA", "  heat   india  ", "who's (2024) [draft] & co.", "তাপপ্রবাহে", "cuminum cyminum", "india"]) {
      await p.fill("#refs-search", q); await p.waitForTimeout(350);
      const s = await state(), want = srcMatch(q), c = await count();
      ok(s.match === want && s.drawn === want && !s.leaked && !s.badGroups, `"${q}": ${s.match} match, ${s.drawn} drawn, oracle ${want}; groups, headings and index links agree`);
      ok(want ? new RegExp("^" + want.toLocaleString("en") + " of [\\d,]+ sources match$").test(c.trim()) : c.trim() === "No sources match your search. Try a shorter name or fewer words.", `"${q}": the status says ${JSON.stringify(c.trim())}`);
      ok(s.clear, `"${q}": Clear search shows`);
    }
    ok((await p.$$eval("#refs-count[role=status][aria-live=polite]", e => e.length)) === 1 && (await p.$$eval("main [aria-live]", e => e.length)) <= 1, "one polite status");
    await p.fill("#refs-search", "Akola"); await p.waitForTimeout(300);
    await p.focus("#refs-clear"); await p.keyboard.press("Enter"); await p.waitForTimeout(100);
    ok(await p.evaluate(() => document.activeElement.id === "refs-search" && document.getElementById("refs-search").value === "" && document.getElementById("refs-clear").hidden), "Clear search by keyboard empties the field and returns focus to it");
    ok((await state()).match === SRC.length, "after clearing, every source shows");
    // the field after scrolling, after the notice is dismissed, after a width change and after a deep link
    const hit = () => p.evaluate(() => { const i = document.getElementById("refs-search"), r = i.getBoundingClientRect(), h = document.querySelector("header.csn").getBoundingClientRect(); return { hit: document.elementFromPoint(r.left + r.width / 2, r.top + r.height / 2) === i, gap: Math.round(r.top - h.bottom) }; });
    await p.evaluate(() => scrollTo(0, 4000)); await p.waitForTimeout(250);
    let h = await hit(); ok(h.hit && h.gap >= 0, `after scrolling the field is below the header (${h.gap}px) and takes the pointer`);
    const x = await p.$(".csn-new button"); if (x) { await x.click(); await p.evaluate(() => scrollTo(0, 4000)); await p.waitForTimeout(200); h = await hit(); ok(h.hit && h.gap >= 0, "after dismissing the notice the field still takes the pointer"); }
    await p.setViewportSize({ width: vp.width === 390 ? 844 : 1024, height: vp.width === 390 ? 390 : 768 }); await p.waitForTimeout(400); await p.evaluate(() => scrollTo(0, 4000)); await p.waitForTimeout(200);
    const unpinned = await p.evaluate(() => document.querySelector(".refs__bar").classList.contains("is-unpinned"));
    if (unpinned) { await p.evaluate(() => document.getElementById("refs-search").scrollIntoView({ block: "center" })); await p.waitForTimeout(200); }
    h = await hit(); ok(h.hit && h.gap >= 0, `after a width change the field is ${unpinned ? "unpinned (it would cover more than half the screen) and, scrolled to," : "pinned and"} below the header (${h.gap}px), taking the pointer`);
    await p.setViewportSize(vp);
    const id = await p.evaluate(() => document.querySelectorAll(".refs__group")[2].id);
    await p.goto(B + "/sources/#" + id, { waitUntil: "load" }); await p.waitForTimeout(400);
    ok(await p.evaluate(i => { const g = document.getElementById(i).querySelector("h2").getBoundingClientRect(), hd = document.querySelector("header.csn").getBoundingClientRect(), bar = document.querySelector(".refs__bar").getBoundingClientRect(); return g.top >= hd.bottom - 1 && (getComputedStyle(document.querySelector(".refs__bar")).position !== "sticky" || g.top >= bar.bottom - 1 || bar.bottom <= hd.bottom); }, id), `a deep link to #${id} lands with its heading clear of the header and search bar`);
    h = await hit(); ok(h.gap >= 0, "after a deep link the field is below the header");
    // Tab reaches the field
    await p.goto(B + "/sources/", { waitUntil: "load" }); let reached = false;
    for (let i = 0; i < 80 && !reached; i++) { await p.keyboard.press("Tab"); reached = await p.evaluate(() => document.activeElement.id === "refs-search"); }
    ok(reached, "the field is reached with Tab");
    ok(await p.evaluate(() => document.documentElement.scrollWidth <= innerWidth), "no sideways scroll");
    await p.context().close();
  }
  // escaping at the boundary: a link with several parameters parses as several parameters
  const hrefs = [...read("sources/index.html").matchAll(/href="([^"]*\?[^"]*&amp;[^"]*)"/g)].map(m => dec(m[1]));
  ok(hrefs.length > 0 && hrefs.every(u => { try { return ![...new URL(u).searchParams.keys()].some(k => k.startsWith("amp;")); } catch (e) { return false; } }), `${hrefs.length} links with several parameters parse without "amp;" keys`);
  ok(!/&amp;(amp|lt|gt|nbsp);/.test(read("sources/index.html")), "no double-escaped entity on /sources/");

  // ---- Evidence map, 24 combinations
  console.log("/evidence-map/");
  {
    const p = await page({ width: 1440, height: 900 });
    for (const asia of [false, true]) for (const g of ["", "peer", "model", "official", "other", "news"]) for (const gap of [false, true]) {
      const qs = new URLSearchParams(); if (asia) qs.set("asia", "1"); if (g) qs.set("kind", g); if (gap) qs.set("gap", "1");
      await p.goto(B + "/evidence-map/?" + qs, { waitUntil: "load" });
      const want = evmRows.filter(r => (!asia || r.asia) && (!g || r.g === g)).length;
      const s = await p.evaluate(() => {
        const vis = e => e.getClientRects().length > 0 && !e.closest("[hidden]");
        const rows = [...document.querySelectorAll(".evm-row")];
        const perRow = rows.map(r => ({ li: [...r.querySelectorAll(".evm-studies li")].filter(l => !l.hidden).length, sq: [...r.querySelectorAll(".evm-sqs .evm-sq")].filter(vis).length, hid: r.hidden || !r.getClientRects().length, meta: (r.querySelector(".evm-meta") || {}).textContent || "", m: +((r.querySelector(".evm-meta") || { getAttribute: () => 0 }).getAttribute("data-n")) }));
        return { perRow, li: perRow.reduce((a, r) => a + r.li, 0), sq: perRow.reduce((a, r) => a + r.sq, 0), fly: [...document.querySelectorAll(".evm-fly-r")].filter(vis).length, gapShown: [...document.querySelectorAll(".evm-fly-r[data-gap]")].filter(vis).length, url: location.search };
      });
      const filtered = asia || g;
      const rowsOk = s.perRow.every(r => (r.li === 0) === r.hid && r.li === r.sq && (!r.li || (filtered ? r.meta.startsWith(`${r.li} of ${r.m} `) : r.meta.startsWith(`${r.m} `))));
      const label = `asia=${asia ? 1 : 0} kind=${g || "all"} gap=${gap ? 1 : 0}`;
      ok(s.li === want && s.sq === want && rowsOk, `${label}: ${s.li} listings, ${s.sq} squares, oracle ${want}; empty cycles hidden, each line "N of M"`);
      ok(gap ? s.fly === GAP_ROWS && s.gapShown === GAP_ROWS : s.fly >= GAP_ROWS, `${label}: action rows ${s.fly} (gap rows ${GAP_ROWS} when chosen)`);
      if (!gap && (g === "" || g === "news")) {
        if (!want) continue;
        const [d] = await Promise.all([p.waitForEvent("download"), p.click('[data-dl="csv"]')]);
        const f = path.join(dl, d.suggestedFilename()); await d.saveAs(f);
        const lines = fs.readFileSync(f, "utf8").trim().split("\n").length - 1;
        const oracle = STUDIES.filter(r => (!asia || r.from_region === "yes") && (!g || r.grade === g)).length;
        ok(lines === want && oracle === want, `${label}: the CSV holds ${lines} rows, the listings shown ${want}`);
        const [d2] = await Promise.all([p.waitForEvent("download"), p.click('[data-dl="bib"]')]);
        const f2 = path.join(dl, "x.bib"); await d2.saveAs(f2);
        const keys = [...fs.readFileSync(f2, "utf8").matchAll(/^@\w+\{([^,]+),/gm)].map(m => m[1]);
        ok(keys.length > 0 && keys.length === new Set(keys).size, `${label}: BibTeX holds ${keys.length} entries, one per key`);
      }
    }
    await p.context().close();
  }

  // ---- Solutions
  console.log("/solutions/");
  {
    const oracle = SOL.filter(r => W("cool").test(r.q) && W("roofs?").test(r.q)).map(r => r.id).sort();
    const proofOnly = SOL.filter(r => /proof/.test(r.q) && !W("roof").test(r.q)).map(r => r.id);
    const p = await page({ width: 1440, height: 900 });
    await p.goto(B + "/solutions/?eq=v-water&keep=1#x", { waitUntil: "load" }); await openMore(p);
    const got = {};
    for (const q of ["cool roof", "Cool roofs", "cool-roof", "  cool   roof  "]) {
      await p.fill("#sol-q", q); await p.selectOption("#sol-eq", ""); await p.waitForTimeout(250);
      got[q] = (await p.evaluate(() => [...document.querySelectorAll("#sol-list .sol-s[data-id]")].filter(s => !s.hidden && s.getClientRects().length && !s.closest("[hidden]")).map(s => s.getAttribute("data-id")))).sort();
      ok(JSON.stringify(got[q]) === JSON.stringify(oracle), `"${q}": ${got[q].length} records, oracle ${oracle.length}`);
    }
    ok(oracle.includes("passive_cool_roof_coating") && oracle.includes("system_cool_roof_policy"), "the coating and the policy record are among them");
    ok(proofOnly.length > 0 && proofOnly.every(x => !got["cool roof"].includes(x)), `records holding only "proof" (${proofOnly.length}) do not match`);
    ok(!(await leaks(p)).length, "no hidden solution is drawn");
    await p.click("#sol-reset"); await p.waitForTimeout(250);
    const u = await p.evaluate(() => location.search + location.hash);
    ok(u === "?keep=1#x" && (await p.inputValue("#sol-q")) === "", `Reset clears the controls and their parameters, keeps the rest (${u})`);
    await p.context().close();
  }

  // ---- adjacent pages
  console.log("adjacent filters");
  {
    const p = await page({ width: 390, height: 844 });
    await p.goto(B + "/resources/heat-action-plans/india/", { waitUntil: "load" }); await openMore(p);
    const HAP = [...read("resources/heat-action-plans/india/index.html").matchAll(/<li class="hap-doc" id="([^"]+)" data-state="([^"]*)" data-level="([^"]*)"[^>]*data-q="([^"]*)"/g)].map(m => ({ id: m[1], state: dec(m[2]), level: m[3], q: dec(m[4]).toLowerCase() }));
    const shown = () => p.evaluate(() => { const r = [...document.querySelectorAll(".hap-doc")]; return { ids: r.filter(e => !e.hidden && e.getClientRects().length && !e.closest("[hidden]")).map(e => e.id).sort(), leaked: r.filter(e => e.hidden && e.getClientRects().length).length, status: (document.querySelector("[data-hap-count]") || {}).textContent || "" }; });
    const same = (a, b) => JSON.stringify(a) === JSON.stringify([...b].sort());
    let s = await shown(); const all = HAP.length;
    ok(s.ids.length === all, `India archive: ${s.ids.length} plans at load, ${all} in the page`);
    await p.fill("[data-hap-q]", "Akola"); await p.waitForTimeout(400); s = await shown();
    const akola = HAP.filter(r => r.q.includes("akola")).map(r => r.id);
    ok(same(s.ids, akola) && !s.leaked && s.ids.every(id => HAP.find(r => r.id === id).level !== "state"), `India archive, "Akola": ${s.ids.length} plans, oracle ${akola.length}; no state record counted in a city search`);
    await p.fill("[data-hap-q]", ""); await p.selectOption("[data-hap-f=state]", { label: await p.evaluate(() => [...document.querySelector("[data-hap-f=state]").options].find(o => /maharashtra/i.test(o.text)).text) }); await p.waitForTimeout(300); s = await shown();
    const mh = HAP.filter(r => r.state === "Maharashtra").map(r => r.id);
    ok(same(s.ids, mh) && !s.leaked, `India archive, Maharashtra: ${s.ids.length} plans, oracle ${mh.length}`);
    const lv = await p.evaluate(() => document.querySelector("[data-hap-f=level]").options[1].value);
    await p.selectOption("[data-hap-f=level]", lv); await p.waitForTimeout(300); s = await shown();
    const mhl = HAP.filter(r => r.state === "Maharashtra" && r.level === lv).map(r => r.id);
    ok(same(s.ids, mhl) && !s.leaked, `India archive, Maharashtra and level ${lv}: ${s.ids.length} plans, oracle ${mhl.length}`);
    await p.selectOption("[data-hap-f=lang]", { index: 2 }); await p.waitForTimeout(300); ok(!(await shown()).leaked, "India archive, and a language: nothing hidden is drawn");
    await p.locator("[data-hap-reset]:visible").first().click(); await p.waitForTimeout(300); s = await shown();
    ok(s.ids.length === all && !/[?&](q|state|level|lang)=/.test(await p.evaluate(() => location.search)), `India archive, reset: all ${all} plans and a clean address`);
    for (const u of ["/opportunities/", "/signals/", "/heat-network/", "/heat-economy/money/", "/paying-when-heat-strikes/"]) {
      await p.goto(B + u, { waitUntil: "load" }); await p.waitForTimeout(700);
      const ins = p.locator("main input[type=search]:visible, main input[type=text]:visible");
      const n = await ins.count(); let bad = (await leaks(p)).length;
      for (let i = 0; i < n; i++) for (const q of ["india", "akola", "zzqxv"]) { await ins.nth(i).fill(q); await p.waitForTimeout(450); bad += (await leaks(p)).length; await ins.nth(i).fill(""); }
      const cb = p.locator("[data-rf-heat]"); if (await cb.count()) { await cb.check(); await p.waitForTimeout(300); bad += (await leaks(p)).length; await cb.uncheck(); }
      ok(!bad, `${u}: ${n} search field(s), no hidden row drawn`);
    }
    // opportunities: organisations and India, a type, no matches, clear; the status counts what is drawn
    await p.goto(B + "/opportunities/", { waitUntil: "load" }); await p.waitForTimeout(600); await openMore(p);
    const opp = () => p.evaluate(() => { const c = [...document.querySelectorAll(".op-card")]; const m = ((document.querySelector("[data-count]") || {}).textContent || "").match(/[\d,]+/); return { drawn: c.filter(e => e.getClientRects().length && !e.closest("[hidden]")).length, leaked: c.filter(e => e.hidden && e.getClientRects().length).length, said: m ? +m[0].replace(/,/g, "") : -1, text: (document.querySelector("[data-count]") || {}).textContent || "" }; });
    const o0 = await opp();
    await p.selectOption('[data-f="who"]', "organisation"); await p.selectOption('[data-f="country"]', "IN"); await p.waitForTimeout(400);
    const o1 = await opp(); ok(!o1.leaked && o1.drawn <= o0.drawn && /who=organisation/.test(await p.evaluate(() => location.search)), `opportunities, organisations in India: ${o1.drawn} drawn (from ${o0.drawn}), kept in the address`);
    await p.selectOption('[data-f="cat"]', "grant"); await p.waitForTimeout(400);
    const o2 = await opp(); ok(!o2.leaked && o2.drawn <= o1.drawn, `opportunities, and grants: ${o2.drawn} drawn`);
    await p.fill('[data-f="q"]', "zzqxv"); await p.waitForTimeout(500);
    const o3 = await opp(); ok(o3.drawn === 0 && !o3.leaked && o3.text.trim().length > 0, `opportunities, no match: nothing drawn and the status says ${JSON.stringify(o3.text.trim().slice(0, 80))}`);
    await p.locator("[data-reset]:visible").first().click(); await p.waitForTimeout(400);
    const o4 = await opp(); ok(o4.drawn === o0.drawn && !/(who|country|cat|q)=/.test(await p.evaluate(() => location.search)), `opportunities, Clear filters: back to ${o4.drawn} and a clean address`);
    await p.context().close();
  }
  ok(!errs.length, `no script errors${errs.length ? ": " + errs.slice(0, 3).join(" | ") : ""}`);
  await b.close(); fs.rmSync(dl, { recursive: true, force: true });
  console.log(fails ? `filter-ui: ${fails} failed` : "filter-ui: all passed");
  process.exit(fails ? 1 : 0);
})().catch(e => { console.error(e); process.exit(1); });
