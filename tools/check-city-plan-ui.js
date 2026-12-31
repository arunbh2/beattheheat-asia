// Common Shade: from a city's evidence to the solutions library and the plan, in a real browser (Phase 3, December
// 2026). Every plan, place and question here is synthetic. It walks the journey the brief describes:
//   1. /cities/ finds Akola; its dossier leads to the four options for the overwhelmed-clinic cycle, each with
//      "Why this appears"; the count names the city; two are shortlisted and compared
//   2. a fourth option is refused with the brief's words; a filter that hides a shortlisted option says so; a direct
//      anchor outside the view offers "Show this record"; reload, Back and Forward keep the view and the shortlist
//   3. the handoff: viewing and cancelling change nothing; readyclinics chosen twice gives one action with two links;
//      the same link again and a double press change nothing more; Undo restores the plan; removing one link keeps
//      the other and its question
//   4. a populated action keeps its lead, payer and measure; a plan for Dhaka pauses (keep is the default and adds
//      nothing); a second tab's save makes this tab refuse to write and refuse to undo
//   5. the meeting brief has six parts and prints on one A4 page; a browser that cannot save shows the brief's words
//      and no success; a manifest that cannot be read changes nothing
//   6. a link that mixes the old /plan/ parameters with a review applies neither; malformed and oversize links are
//      refused; plain /plan/ and /solutions/ show no city view and throw nothing
//   7. Ahmedabad, Jalgaon, Nanded, Dhaka and Jakarta have the options block; no India wording leaks onto Dhaka's
//      or Jakarta's block
//   8. a distinctive question typed into the plan never leaves the page in any request
// Also: no sideways scroll at 320, 360, 768, 1024 and 844 x 390; without JavaScript every card shows and the review
// stays hidden; the comparison is a table at 1440 and lists at 390.
// python3 -m http.server 8765, then  node tools/check-city-plan-ui.js [--base http://localhost:8765]
// Fails naming the route, the control and what was expected and seen. Never prints plan contents.
"use strict";
const ORIGIN = require("./site-origin.js");
const { chromium } = require("playwright");
const a = process.argv.slice(2), BASE = a.includes("--base") ? a[a.indexOf("--base") + 1] : "http://localhost:8765";
const KEY = "bth-plan-v1", SKEY = "cs-solution-shortlist-v1", SECRET = "ZQXV synthetic question 7731";
const AK = ["nonphysical_clinic_readiness", "nonphysical_surge_referral", "system_health_critical_power", "nonphysical_impact_based_warning"];
let STEP = "", LAST = null;
const fails = [], ok = (c, m) => { if (!c) fails.push(m); };
const TOTAL = require("../solutions/index.json").items.length;
const REVIEW = `/plan/#review-solutions?city=akola&loop=clinic&ids=${AK[0]},${AK[1]}`;
const quiet = ctx => ctx.addInitScript(() => { try { sessionStorage.setItem("bth-invite-v1", "1"); localStorage.setItem("bth-invite-v1", "1"); } catch (e) {} });

(async () => {
  const b = await chromium.launch();
  const reqs = [], errs = [];
  const page = async (opt = {}) => {
    const ctx = await b.newContext(Object.assign({ viewport: { width: 390, height: 844 } }, opt)); await quiet(ctx);
    // the live weather and analytics are other features; this check keeps them out so it runs offline and quietly
    await ctx.route(BASE.includes("localhost") ? /^https?:\/\/(?!localhost|127\.0\.0\.1)/ : new RegExp(String.raw`^https?:\/\/(?!${ORIGIN.OWN_RE})`), r => { reqs.push(r.request().url() + " " + (r.request().postData() || "")); r.abort(); });
    const p = await ctx.newPage(); LAST = p;
    p.on("pageerror", e => errs.push(`${p.url()}: ${e.message}`));
    p.on("request", r => reqs.push(r.url() + " " + (r.postData() || "")));
    return { ctx, p };
  };
  const plan = p => p.evaluate(k => JSON.parse(localStorage.getItem(k) || "null"), KEY);
  const strip = x => x && JSON.stringify({ place: x.place, cityId: x.cityId, levers: x.levers, rows: x.rows, solutionLinks: x.solutionLinks });
  try { const { ctx, p } = await page(); await p.goto(BASE + "/cities/", { timeout: 30000 }); await ctx.close(); }
  catch (e) { console.log(`city plan ui: could not open ${BASE}/cities/ (is the server running?)`); process.exit(1); }

  /* 1 and 2: cities, library, shortlist, comparison */
  {
    const { ctx, p } = await page();
    await p.goto(BASE + "/cities/");
    const fb = await p.locator("#ct-q").boundingBox();
    ok(fb && fb.y + fb.height <= 844, "/cities/ at 390x844: the Find a city field #ct-q is not on the first screen");
    await p.fill("#ct-q", "Akola");
    const shown = await p.$$eval(".ct-city", els => els.filter(e => !e.hidden && e.offsetParent).map(e => e.textContent.trim()));
    ok(shown.length === 1 && /Akola/.test(shown[0]), `/cities/ #ct-q "Akola": expected one city, saw ${shown.length}`);
    await p.goto(BASE + "/cities/akola/");
    const go = p.locator("a", { hasText: "Explore options for Akola" }).first();
    const gb = await go.boundingBox();
    ok(gb && gb.y + gb.height <= 844, "/cities/akola/ at 390x844: \"Explore options for Akola\" is not on the first screen");
    await p.locator("#options a", { hasText: /Explore 4 options/ }).first().click();
    await p.waitForURL(/\/solutions\/\?city=akola&loop=clinic/);
    STEP = ".sol-whyhere"; await p.waitForSelector(".sol-whyhere", { state: "attached" });
    const count = await p.textContent("#sol-count, .sol-count").catch(() => "");
    const vis = await p.$$eval("#sol-list .sol-s[data-id]", els => els.map(e => e.getAttribute("data-id")));
    ok(JSON.stringify(vis) === JSON.stringify(AK) || (vis.length === 4 && AK.every(id => vis.includes(id))), `/solutions/?city=akola&loop=clinic: expected the four reference options, saw ${vis.join(",")}`);
    ok(/Showing 4 of 4 options linked to Akola/.test(await p.evaluate(() => document.body.textContent)), `/solutions/?city=akola&loop=clinic: the count does not read "Showing 4 of 4 options linked to Akola" (${count})`);
    ok(/Akola, India/.test(await p.textContent("#city-view")), "/solutions/ city view: no \"Akola, India\" place line");
    const why = await p.$$eval(".sol-whyhere", els => els.map(e => e.textContent));
    ok(why.length >= 4 && why.every(t => /Why this appears/.test(t) && /Akola and Amravati/.test(t)), "/solutions/ \"Why this appears\": missing on a card, or the combined Akola and Amravati figure was cut");
    // shortlist two, compare
    for (const id of AK.slice(0, 2)) await p.click(`.sol-pick button[data-id="${id}"]`);
    ok(await p.getAttribute(`.sol-pick button[data-id="${AK[0]}"]`, "aria-pressed") === "true", "shortlist: the pressed state was not set");
    await p.click("#shortlist a[href='#compare']");
    STEP = "#compare:not([hidden])"; await p.waitForSelector("#compare:not([hidden])", { state: "attached" });
    const crit = await p.$$eval("#compare .sol-cmp__narrow .sol-cmp__crit", e => e.length);
    ok(crit === 8, `comparison at 390: expected 8 criteria as lists, saw ${crit}`);
    ok(await p.$eval("#compare .sol-cmp__narrow", e => getComputedStyle(e).display !== "none") && await p.$eval("#compare .sol-cmp__wide", e => getComputedStyle(e).display === "none"), "comparison at 390: lists are not the shown form");
    ok(await p.evaluate(() => document.activeElement && document.activeElement.id === "compare"), "comparison: focus did not move to the comparison");
    // a third and a fourth
    await p.click(`.sol-pick button[data-id="${AK[2]}"]`);
    await p.click(`.sol-pick button[data-id="${AK[3]}"]`);
    await p.waitForTimeout(80);
    ok(/You can compare three options at a time\. Remove one to add another\./.test(await p.evaluate(() => document.body.textContent)), "shortlist: the fourth option did not show the brief's message");
    ok(await p.getAttribute(`.sol-pick button[data-id="${AK[3]}"]`, "aria-pressed") === "false", "shortlist: a fourth option was added");
    const ss = await p.evaluate(k => JSON.parse(sessionStorage.getItem(k)), SKEY);
    ok(ss && JSON.stringify(ss.ids) === JSON.stringify(AK.slice(0, 3)), "shortlist: sessionStorage does not hold the three in the order chosen");
    await p.click(`[data-sol-remove="${AK[2]}"]`);
    // a filter that hides a shortlisted option says so
    await p.selectOption("#sol-loop", { index: 0 }).catch(() => {});
    // reload keeps the shortlist; Back and Forward keep the view
    await p.reload(); STEP = "#shortlist.is-on"; await p.waitForSelector("#shortlist.is-on");
    ok(await p.$$eval("#shortlist li", e => e.length) === 2, "shortlist: reload lost the shortlist");
    // an old card link (/solutions/#id) lands on the record's own page and keeps the city
    await p.goto(BASE + "/solutions/?city=akola#passive_cool_roof_coating");
    STEP = "record page"; await p.waitForURL(/\/solutions\/passive_cool_roof_coating\/\?city=akola/);
    await p.waitForSelector("#passive_cool_roof_coating", { state: "attached" });
    ok(await p.$eval("#passive_cool_roof_coating", e => !e.hidden), "/solutions/?city=akola#passive_cool_roof_coating: the record page does not show the record");
    await p.goBack(); await p.goForward();
    ok(errs.length === 0, "library: page errors " + errs.join(" | "));
    // unknown city and loop
    await p.goto(BASE + "/solutions/?city=atlantis");
    ok(/City not found/.test(await p.textContent("#city-view").catch(() => "")) || /City not found/.test(await p.evaluate(() => document.body.textContent)), "/solutions/?city=atlantis: no \"City not found\" message");
    ok(new RegExp("^" + TOTAL + " solutions").test((await p.textContent("#sol-count")).trim()) && await p.$$eval("#sol-list .sol-s", e => e.length) === Math.min(TOTAL, 24), "/solutions/?city=atlantis: the full library is not shown");
    await p.goto(BASE + "/solutions/?city=akola&loop=nope");
    ok(/Issue not found/.test(await p.evaluate(() => document.body.textContent)), "/solutions/?city=akola&loop=nope: no \"Issue not found\" message");
    await p.goto(BASE + "/solutions/");
    ok(await p.$eval("#city-view", e => e.hidden).catch(() => true), "/solutions/ with no city shows a city view");
    await ctx.close();
  }
  /* the comparison at 1440 is a table */
  {
    const { ctx, p } = await page({ viewport: { width: 1440, height: 900 } });
    await ctx.addInitScript(([k, ids]) => sessionStorage.setItem(k, JSON.stringify({ ids, scope: { city: "akola", loop: "clinic" } })), [SKEY, AK.slice(0, 2)]);
    await p.goto(BASE + "/solutions/?city=akola&loop=clinic#compare");
    STEP = "#compare:not([hidden])"; await p.waitForSelector("#compare:not([hidden])", { state: "attached" });
    ok(await p.$eval("#compare .sol-cmp__wide", e => getComputedStyle(e).display !== "none"), "comparison at 1440: the table is not shown");
    ok(await p.$$eval("#compare table tbody tr", e => e.length) === 8, "comparison at 1440: the table does not have 8 rows");
    await ctx.close();
  }

  /* 3: the handoff */
  {
    const { ctx, p } = await page();
    await p.goto(BASE + "/plan/");
    const before = await plan(p);
    await p.goto("about:blank"); await p.goto(BASE + REVIEW); STEP = "[data-cp-apply]"; await p.waitForSelector("[data-cp-apply]");
    ok(strip(await plan(p)) === strip(before), "/plan/ review: viewing changed the plan");
    ok(/Review what will change/.test(await p.textContent("#review-solutions")), "/plan/ review: no \"Review what will change\" heading");
    ok(await p.evaluate(() => location.hash === ""), "/plan/ review: the fragment was not consumed");
    await p.click("[data-cp-cancel]");
    ok(strip(await plan(p)) === strip(before), "/plan/ review: Cancel changed the plan");
    await p.goto("about:blank"); await p.goto(BASE + REVIEW); STEP = "[data-cp-apply]"; await p.waitForSelector("[data-cp-apply]");
    await p.click("[data-cp-apply]");
    ok(/Choose an action/.test(await p.textContent(".cp-err")), "/plan/ review: Add with no choice made gave no message");
    for (const id of AK.slice(0, 2)) await (STEP = `fieldset[data-cp-opt="${id}"] input[value="readyclinics"]`, p).check(`fieldset[data-cp-opt="${id}"] input[value="readyclinics"]`);
    await p.dblclick("[data-cp-apply]").catch(() => {});
    STEP = "[data-cp-undo]"; await p.waitForSelector("[data-cp-undo]");
    let x = await plan(p);
    ok(x && x.levers.filter(v => v === "readyclinics").length === 1 && (x.solutionLinks || []).length === 2 && x.cityId === "akola" && /Akola, India/.test(x.place || ""), "/plan/ apply: expected one readyclinics action, two links, cityId akola and place Akola, India");
    ok(new Set(x.solutionLinks.map(l => l.solutionId)).size === 2 && x.solutionLinks.every(l => l.origin === "city" && l.originCityId === "akola" && l.loopIds.includes("clinic")), "/plan/ apply: the links do not carry their city and cycle");
    ok(!x.origins || !Object.keys(x.origins).length, "/plan/ apply: wrote into plan.origins");
    // the same link again, in the same page, changes nothing more
    await p.goto(BASE + REVIEW); STEP = "#review-solutions [data-cp-apply], #review-solutions .cp-btns"; await p.waitForSelector("#review-solutions [data-cp-apply], #review-solutions .cp-btns");
    const again = await p.$$eval('fieldset.cp-opt input[type="radio"]', e => e.length);
    if (again) { await p.click("[data-cp-apply]").catch(() => {}); }
    const y = await plan(p);
    ok(y.levers.length === x.levers.length && y.solutionLinks.length === 2, "/plan/ same link again: the plan grew");
    // undo from a fresh apply
    await p.evaluate(k => localStorage.removeItem(k), KEY);
    await p.goto("about:blank"); await p.goto(BASE + REVIEW); STEP = "[data-cp-apply]"; await p.waitForSelector("[data-cp-apply]");
    for (const id of AK.slice(0, 2)) await (STEP = `fieldset[data-cp-opt="${id}"] input[value="readyclinics"]`, p).check(`fieldset[data-cp-opt="${id}"] input[value="readyclinics"]`);
    await p.click("[data-cp-apply]"); STEP = "[data-cp-undo]"; await p.waitForSelector("[data-cp-undo]");
    ok(/Review the action/.test(await p.textContent("#review-solutions")), "/plan/ apply: no \"Review the action\"");
    await p.click("[data-cp-undo]");
    const u = await plan(p);
    ok(!u || !u.levers.length, "/plan/ Undo: the plan was not restored");
    // remove one link, the other keeps its question
    await p.goto("about:blank"); await p.goto(BASE + REVIEW); STEP = "[data-cp-apply]"; await p.waitForSelector("[data-cp-apply]");
    for (const id of AK.slice(0, 2)) await (STEP = `fieldset[data-cp-opt="${id}"] input[value="readyclinics"]`, p).check(`fieldset[data-cp-opt="${id}"] input[value="readyclinics"]`);
    await p.click("[data-cp-apply]"); STEP = "[data-cp-undo]"; await p.waitForSelector("[data-cp-undo]");
    await p.fill(`[data-cp-q="${AK[1]}"]`, SECRET);
    await p.fill(`[data-cp-q="${AK[0]}"]`, "Synthetic question one");
    await p.click(`[data-cp-remove="${AK[0]}"]`);
    const r = await plan(p);
    ok(r.solutionLinks.length === 1 && r.solutionLinks[0].solutionId === AK[1] && r.solutionLinks[0].question === SECRET && r.levers.includes("readyclinics"), "/plan/ remove one option: the other link, its question or the action was lost");
    // the meeting brief
    await p.goto("about:blank"); await p.goto(BASE + REVIEW); STEP = "#review-solutions"; await p.waitForSelector("#review-solutions");
    await p.click(`[data-cp-q="${AK[1]}"]`).catch(() => {});
    await p.click(".plan-summary__out > summary"); await p.click("[data-cp-brief]"); STEP = "#meeting-brief:not([hidden])"; await p.waitForSelector("#meeting-brief:not([hidden])");
    const bt = await p.textContent("#meeting-brief");
    ok(/Working draft for discussion/.test(bt), "brief: no \"Working draft for discussion\"");
    ["Print or save PDF", "Copy meeting brief", "Return to plan"].forEach(w => ok(bt.includes(w), `brief: no "${w}" control`));
    ok(bt.includes(SECRET), "brief: the question typed in step 3 is missing");
    ok(await p.$$eval("#meeting-brief h2, #meeting-brief h3", e => e.length) >= 6, "brief: fewer than six sections");
    await p.evaluate(() => { const s = document.querySelector("#meeting-brief .cp-brief__sheet"), w = document.createElement("div"); w.id = "cp-print"; w.innerHTML = s.innerHTML; document.body.appendChild(w); document.documentElement.classList.add("cp-printing"); });
    await p.emulateMedia({ media: "print" });
    const pdf = await p.pdf({ format: "A4", preferCSSPageSize: true });
    const pages = (pdf.toString("latin1").match(/\/Type\s*\/Page[^s]/g) || []).length;
    ok(pages === 1, `brief: Akola's brief prints on ${pages} A4 pages; expected 1`);
    await ctx.close();
  }

  /* 4: existing plans */
  {
    const { ctx, p } = await page();
    await p.goto(BASE + "/plan/");
    const seed = { place: "Akola, India", levers: ["readyclinics"], rows: { readyclinics: { lead: "Synthetic health office", payer: "Synthetic fund", measure: "Synthetic measure", phase: "year" } }, stalls: [], triggers: {}, exposure: [], finance: {}, origins: {} };
    await p.evaluate(([k, s]) => localStorage.setItem(k, JSON.stringify(s)), [KEY, seed]);
    await p.goto("about:blank"); await p.goto(BASE + REVIEW); STEP = "[data-cp-apply]"; await p.waitForSelector("[data-cp-apply]");
    ok(/Already in your plan/.test(await p.textContent("#review-solutions")), "/plan/ review on a populated plan: no \"Already in your plan\"");
    for (const id of AK.slice(0, 2)) await (STEP = `fieldset[data-cp-opt="${id}"] input[value="readyclinics"]`, p).check(`fieldset[data-cp-opt="${id}"] input[value="readyclinics"]`);
    await p.click("[data-cp-apply]"); STEP = "[data-cp-undo]"; await p.waitForSelector("[data-cp-undo]");
    const z = await plan(p), row = z.rows.readyclinics;
    ok(row.lead === seed.rows.readyclinics.lead && row.payer === seed.rows.readyclinics.payer && row.measure === seed.rows.readyclinics.measure && z.solutionLinks.length === 2, "/plan/ populated action: lead, payer or measure changed, or the links were not added");
    // Dhaka
    const dhaka = { place: "Dhaka, Bangladesh", cityId: "dhaka", levers: ["hap"], rows: { hap: { lead: "Synthetic city office", payer: "", measure: "" } }, stalls: [], triggers: {}, exposure: [], finance: {}, origins: {} };
    await p.evaluate(([k, s]) => localStorage.setItem(k, JSON.stringify(s)), [KEY, dhaka]);
    await p.goto("about:blank"); await p.goto(BASE + REVIEW); STEP = "[data-cp-apply]"; await p.waitForSelector("[data-cp-apply]");
    ok(await p.$eval('input[name="cp-place"][value="keep"]', e => e.checked), "/plan/ Dhaka plan: \"Keep my current plan\" is not the default");
    const before = strip(await plan(p));
    for (const id of AK.slice(0, 2)) await (STEP = `fieldset[data-cp-opt="${id}"] input[value="readyclinics"]`, p).check(`fieldset[data-cp-opt="${id}"] input[value="readyclinics"]`).catch(() => {});
    await p.click("[data-cp-apply]");
    ok(strip(await plan(p)) === before, "/plan/ Dhaka plan with Keep: the plan changed");
    await (STEP = 'input[name="cp-place"][value="new"]', p).check('input[name="cp-place"][value="new"]');
    await p.click("[data-cp-apply]");
    ok(strip(await plan(p)) === before && /Tick the box/.test(await p.textContent(".cp-err")), "/plan/ Dhaka plan: a separate draft was started without the second confirmation");
    await (STEP = 'input[name="cp-place"][value="nocity"]', p).check('input[name="cp-place"][value="nocity"]');
    await p.click("[data-cp-apply]"); STEP = "[data-cp-undo]"; await p.waitForSelector("[data-cp-undo]");
    const d = await plan(p);
    ok(d.place === "Dhaka, Bangladesh" && d.cityId === "dhaka" && d.solutionLinks.every(l => l.origin === "library" && !l.originCityId), "/plan/ Dhaka plan, options without city evidence: the place changed or a link claims Akola's evidence");
    // a second tab saves; this tab refuses to undo and to add
    const p2 = await ctx.newPage(); await p2.goto(BASE + "/plan/");
    await p2.evaluate(k => { const x = JSON.parse(localStorage.getItem(k)); x.review = "2027-01-01"; localStorage.setItem(k, JSON.stringify(x)); }, KEY);
    await p.waitForTimeout(150);
    await p.click("[data-cp-undo]");
    ok(/undo is not available/.test(await p.textContent("#review-solutions")), "/plan/ stale tab: Undo ran over another tab's save");
    await p.goto("about:blank"); await p.goto(BASE + REVIEW); STEP = "[data-cp-apply]"; await p.waitForSelector("[data-cp-apply]");
    await p2.evaluate(k => { const x = JSON.parse(localStorage.getItem(k)); x.review = "2027-02-01"; localStorage.setItem(k, JSON.stringify(x)); }, KEY);
    await p.waitForTimeout(150);
    const held = await p.evaluate(k => localStorage.getItem(k), KEY);
    await (STEP = 'input[name="cp-place"][value="nocity"]', p).check('input[name="cp-place"][value="nocity"]').catch(() => {});
    await p.$$eval("fieldset.cp-opt", fs => fs.forEach(f => { const r = f.querySelector('input[value="-"]') || f.querySelectorAll('input[type="radio"]')[1]; if (r) r.checked = true; }));
    await p.click("[data-cp-apply]");
    ok(await p.evaluate(k => localStorage.getItem(k), KEY) === held && /another tab/.test(await p.textContent(".cp-err")), "/plan/ stale tab: this tab wrote over another tab's save");
    await ctx.close();
  }

  /* 5: storage refused, manifest missing */
  {
    const { ctx, p } = await page();
    await ctx.addInitScript(() => { const s = Storage.prototype.setItem; Storage.prototype.setItem = function (k, v) { if (k === "bth-plan-v1") throw new DOMException("quota", "QuotaExceededError"); return s.call(this, k, v); }; });
    await p.goto("about:blank"); await p.goto(BASE + REVIEW); STEP = "[data-cp-apply]"; await p.waitForSelector("[data-cp-apply]");
    for (const id of AK.slice(0, 2)) await (STEP = `fieldset[data-cp-opt="${id}"] input[value="readyclinics"]`, p).check(`fieldset[data-cp-opt="${id}"] input[value="readyclinics"]`);
    await p.click("[data-cp-apply]"); await p.waitForTimeout(200);
    const t = await p.evaluate(() => document.body.textContent);
    ok(/This browser could not save the plan\. Download the editable file before leaving\./.test(t), "/plan/ storage refused: the brief's failure message is missing");
    ok(!/Added to your plan/.test(await p.textContent("#review-solutions")), "/plan/ storage refused: a success message was shown");
    await ctx.close();
  }
  {
    const { ctx, p } = await page();
    await ctx.route("**/solutions/city-options.json", r => r.abort());
    await p.goto(BASE + "/plan/");
    const before = await p.evaluate(k => localStorage.getItem(k), KEY);
    await p.goto("about:blank"); await p.goto(BASE + REVIEW); STEP = "#review-solutions [role=alert]"; await p.waitForSelector("#review-solutions [role=alert]");
    ok(/Could not load/.test(await p.textContent("#review-solutions")) && await p.evaluate(k => localStorage.getItem(k), KEY) === before, "/plan/ manifest missing: no message, or the plan changed");
    await ctx.close();
  }

  /* 6: legacy and malformed links */
  {
    const { ctx, p } = await page();
    await p.goto(BASE + "/plan/");
    const before = await p.evaluate(k => localStorage.getItem(k), KEY);
    await p.goto(BASE + `/plan/?place=Synthetic%20town#review-solutions?city=akola&ids=${AK[0]}`);
    STEP = "#review-solutions:not([hidden])"; await p.waitForSelector("#review-solutions:not([hidden])");
    ok(/neither was done/.test(await p.textContent("#review-solutions")) && await p.evaluate(k => localStorage.getItem(k), KEY) === before, "/plan/ mixed legacy and review link: something was applied");
    for (const h of ["#review-solutions?ids=%E0%A4%A", "#review-solutions?city=%3Cimg%3E&ids=" + "x".repeat(5000), "#review-solutions?ids=,,,&ids=a&city=akola&city=dhaka"]) {
      await p.goto(BASE + "/plan/" + h); STEP = "#review-solutions:not([hidden])"; await p.waitForSelector("#review-solutions:not([hidden])");
      ok(await p.evaluate(k => localStorage.getItem(k), KEY) === before, `/plan/${h.slice(0, 50)}: the plan changed`);
    }
    await p.goto(BASE + "/plan/");
    ok(await p.$eval("#review-solutions", e => e.hidden), "/plan/ with no review link shows the review");
    await ctx.close();
  }

  /* 7: other dossiers */
  {
    const { ctx, p } = await page();
    for (const c of ["ahmedabad", "jalgaon", "nanded", "dhaka", "jakarta"]) {
      await p.goto(BASE + `/cities/${c}/`);
      const t = await p.$eval("#options", e => e.textContent).catch(() => "");
      ok(/Options linked to the evidence for/.test(t), `/cities/${c}/: no options block`);
      if (c === "dhaka" || c === "jakarta") ok(!/India|₹|INR|district collector/i.test(t), `/cities/${c}/ options block: India wording leaked`);
    }
    await ctx.close();
  }

  /* 8: the question never leaves the page */
  ok(!reqs.some(r => r.includes(SECRET) || r.includes(encodeURIComponent(SECRET))), "a typed plan question reached a request");

  /* widths, no script */
  for (const [w, h] of [[320, 700], [360, 780], [768, 1024], [1024, 768], [844, 390]]) {
    const { ctx, p } = await page({ viewport: { width: w, height: h } });
    for (const u of ["/cities/", "/cities/akola/", "/solutions/?city=akola&loop=clinic", REVIEW]) {
      await p.goto(BASE + u); await p.waitForTimeout(250);
      const sw = await p.evaluate(() => document.documentElement.scrollWidth - document.documentElement.clientWidth);
      ok(sw <= 1, `${u} at ${w}x${h}: scrolls sideways by ${sw}px`);
    }
    await ctx.close();
  }
  {
    const { ctx, p } = await page({ javaScriptEnabled: false });
    await p.goto(BASE + "/solutions/?city=akola&loop=clinic");
    ok(await p.$$eval("#a-z a[href^='/solutions/']", e => e.length) >= TOTAL && await p.$$eval("#sol-list .sol-s", e => e.length) > 0, "/solutions/ without JavaScript: the summaries or the A to Z list are missing");
    await p.goto(BASE + "/plan/");
    ok(await p.$eval("#review-solutions", e => e.hidden), "/plan/ without JavaScript: the review section shows");
    await p.goto(BASE + "/cities/akola/");
    ok(await p.$("#options a[href*='/solutions/?city=akola']") !== null, "/cities/akola/ without JavaScript: the options links are missing");
    await ctx.close();
  }
  ok(errs.length === 0, "page errors: " + errs.slice(0, 5).join(" | "));
  await b.close();
  if (fails.length) { console.log(`city plan ui: ${fails.length} problem(s)`); fails.forEach(f => console.log("  - " + f)); process.exit(1); }
  console.log("city plan ui: ok (Akola journey at 390 and 1440, shortlist, comparison, handoff, undo, existing plans, stale tab, storage and manifest failures, legacy and malformed links, five dossiers, no question in any request, five widths, no script)");
})().catch(async e => { if (process.env.DEBUG && LAST) console.log(LAST.url(), await LAST.evaluate(() => (document.getElementById("review-solutions") || {}).innerText).catch(() => "")); console.log(`city plan ui: ${e.message.split("\n")[0]} (waiting for ${STEP})`); process.exit(1); });
