#!/usr/bin/env node
// Common Shade: checks India, district by district (/atlas/india/) in a browser at 390px. A state page: the choosers
// show once the script runs, a change recolours the map and is kept in the address, a district opens its panel by tap
// and by keyboard (focus moves to its name), ?district= opens it on load, a measure counted only in the observed record
// sets the projected views aside. The national page: the map's values load only on a change, and a failed load says
// so. Without JavaScript the tables carry every figure and the note says so. Nothing scrolls sideways; no script
// errors. Needs the local server on 8765 (check-all starts one) and pages built from the pipeline's records.
"use strict";
const fs = require("fs"), path = require("path");
const { chromium } = require("playwright");
const B = process.env.BASE || "http://localhost:8765", ROOT = path.join(__dirname, "..");
let fails = 0; const ok = (c, m) => { console.log(`  ${c ? "ok  " : "FAIL"} ${m}`); if (!c) fails++; };
if (!fs.existsSync(path.join(ROOT, "atlas/india/maharashtra/index.html"))) { console.log("check-atlas-india-ui: no atlas pages built yet (data/atlas-india/observed/); nothing to check"); process.exit(0); }
(async () => {
  const b = await chromium.launch(), ctx = await b.newContext({ viewport: { width: 390, height: 900 } }), p = await ctx.newPage(), errs = [];
  p.on("pageerror", e => errs.push(e.message));
  const wide = () => p.evaluate(() => document.documentElement.scrollWidth > window.innerWidth + 1);
  const fills = () => p.$$eval("#map a.iha-d > *:first-child", a => a.map(x => x.getAttribute("fill")).join("|"));
  const sel = (n, v) => p.selectOption(`[data-iha-controls] [name="${n}"]`, v);

  // a state page
  await p.goto(B + "/atlas/india/maharashtra/", { waitUntil: "load" });
  ok(await p.isVisible("[data-iha-controls]") && !(await p.isVisible("[data-iha-nojs]")), "state page: the choosers show once the script runs, and the no-JavaScript note hides");
  const f0 = await fills();
  await sel("ind", "night26");
  ok((await fills()) !== f0, "a new measure recolours the districts");
  ok(/[?&]ind=night26/.test(p.url()), "the measure is kept in the address");
  await sel("view", "change");
  ok(/Blue: fewer/.test(await p.textContent("[data-iha-legend]")), "a change view uses the diverging scale, with its key in words");
  await p.click('#map a.iha-d[data-d="akola"]');
  ok(/Akola/.test(await p.textContent("[data-iha-panel] h3")) && /[?&]district=akola/.test(p.url()), "a tap opens the district's panel and keeps it in the address");
  ok(await p.evaluate(() => !!document.activeElement && document.activeElement.matches("[data-iha-panel] h3")), "focus moves to the district's name");
  await p.focus('#map a.iha-d[data-d="nanded"]'); await p.keyboard.press("Enter");
  ok(/Nanded/.test(await p.textContent("[data-iha-panel] h3")), "Enter on a district opens its panel");
  const PJ = '[data-iha-controls] [name="view"] option[value="ssp245|2041-2060"]';
  if (await p.$(PJ)) {
    await sel("view", "ssp245|2041-2060"); await sel("ind", "run");
    ok(await p.$eval(PJ, o => o.disabled) && (await p.inputValue('[data-iha-controls] [name="view"]')) === "normal", "a measure counted only in the observed record sets the projected views aside");
  } else ok(!(await p.$("th:has-text('By 2041-2060')")), "with no projection for the state, no projected view or column is offered");
  ok(!(await wide()), "state page: nothing scrolls sideways at 390px");
  await p.goto(B + "/atlas/india/maharashtra/?ind=hottest&view=normal&district=jalgaon", { waitUntil: "load" });
  ok(/Jalgaon/.test(await p.textContent("[data-iha-panel] h3")) && (await p.inputValue('[data-iha-controls] [name="ind"]')) === "hottest", "an address with ?district= and ?ind= opens as it was left");

  // the national page
  let asked = 0; const count = r => { asked++; return r.continue(); };
  await p.route("**/atlas/india/map.json*", count);
  await p.goto(B + "/atlas/india/", { waitUntil: "load" });
  ok(asked === 0, "national page: the map's values are not fetched until a reader changes the view");
  const india = () => p.$$eval(".iha-map--india path[data-k]", a => a.map(x => x.getAttribute("fill")).join("|"));
  const n0 = await india();
  await sel("view", (await p.$('[data-iha-controls] [name="view"] option[value="ssp245|2041-2060"]')) ? "ssp245|2041-2060" : "change");
  await p.waitForFunction(() => !document.querySelector("[data-iha-status]").textContent, null, { timeout: 8000 }).catch(() => {});
  ok(asked === 1 && (await india()) !== n0, "a change loads the values once and recolours the country");
  ok(!(await wide()), "national page: nothing scrolls sideways at 390px");
  await p.unroute("**/atlas/india/map.json*", count);
  await p.route("**/atlas/india/map.json*", r => r.abort());
  await p.goto(B + "/atlas/india/", { waitUntil: "load" });
  await sel("view", "change");
  await p.waitForTimeout(500);
  ok(/could not load/i.test(await p.textContent("[data-iha-status]")) && (await p.$$("#states table")).length > 0, "a failed load says so, and the table stays");
  ok(!errs.length, "no script errors" + (errs.length ? ": " + errs.join("; ") : ""));

  // without JavaScript
  const nj = await (await b.newContext({ viewport: { width: 390, height: 900 }, javaScriptEnabled: false })).newPage();
  await nj.goto(B + "/atlas/india/maharashtra/", { waitUntil: "load" });
  ok(!(await nj.isVisible("[data-iha-controls]")) && await nj.isVisible("[data-iha-nojs]") && (await nj.$$("#tables table")).length >= 4, "without JavaScript: no choosers, the note shows, and the tables carry every measure");
  await b.close();
  if (fails) { console.error(`check-atlas-india-ui: ${fails} problem(s)`); process.exit(1); }
  console.log("check-atlas-india-ui: ok");
})().catch(e => { console.error(e); process.exit(1); });
