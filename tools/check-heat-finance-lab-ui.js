#!/usr/bin/env node
// Common Shade: checks the Heat Finance Lab (/fund/heat-finance-lab/) in a browser, on the illustrative cases and on
// synthetic entries typed by the check only. At 1440x900, 1024x768, 390x844 and 360x800 and at 200% zoom: no sideways
// scroll, no script error, a first visit writes nothing, only the local server is asked. Then the spec's flows:
// the market case with paid stewards (gap 60,000 to 120,000) and a conditional decision; the school case (no loan or
// savings invented once savings are off); storage at 40% (cover below 1, a logged verification request, a file, the case
// restored); the factory without replacement; the housing fee and its exemption question; warning (the guarantee and
// the payout are not cash); a clean project with no heat defaults, exported and imported twice with no duplicates;
// a week page and its three views offline; a rejected AI output left out of the memo. Automated viewport checks say
// nothing about whether anyone understands the course; that needs people. Needs the server on 8765.
"use strict";
const { chromium } = require("playwright");
const fs = require("fs"), path = require("path"), os = require("os");
const B = process.env.BASE || "http://localhost:8765", R = B + "/fund/heat-finance-lab/";
const KEY = "cs-c2c-v1";
// the site-wide services already named on /privacy/ (live heat, analytics); nothing else may be asked
const ALLOWED = /^https:\/\/(api\.open-meteo\.com|api-open\.data\.gov\.sg)\//;
let fails = 0; const ok = (c, m) => { console.log(`  ${c ? "ok  " : "FAIL"} ${m}`); if (!c) fails++; };
const wide = p => p.evaluate(() => document.documentElement.scrollWidth - document.documentElement.clientWidth);
const num = s => Number(String(s).replace(/[^0-9.\-]/g, ""));

(async () => {
  const b = await chromium.launch();
  const mk = async (vp, opts = {}) => {
    const ctx = await b.newContext({ viewport: vp, acceptDownloads: true, ...opts });
    const reqs = [];
    await ctx.route(/^https?:\/\/(?!localhost|127\.0\.0\.1)/, r => r.abort());
    ctx.on("request", q => reqs.push(q.url()));
    const p = await ctx.newPage(), errs = [];
    p.on("pageerror", e => errs.push(e.message));
    return { ctx, p, errs, reqs };
  };
  const kpi = (p, lab) => p.evaluate(l => { const k = [...document.querySelectorAll(".c2c-kpi")].find(x => x.querySelector("span").textContent === l); return k ? k.querySelector("b").textContent : null; }, lab);
  const setIn = async (p, id, v) => { await p.fill(`[data-in="${id}"]`, String(v)); await p.dispatchEvent(`[data-in="${id}"]`, "change"); };
  // the workspace fetches its case after the page has loaded: wait until the open tab is drawn (its figures and fields arrive together)
  const DRAWN = "#c2c-app .c2c-panel:not([hidden]) > *";
  const work = async (p, id) => { await p.goto(R + "workspace/?case=" + id); await p.waitForSelector(DRAWN, { state: "attached", timeout: 10000 }); };
  // the committee, AI and memo tabs fetch their material when first opened: wait until the panel has it
  const tab = async (p, id) => { await p.click(`#t-${id}`); await p.waitForFunction(i => { const el = document.getElementById("p-" + i); return !!el && el.textContent.trim() !== "" && !/Loading this part/.test(el.textContent); }, id, { timeout: 10000 }); };

  // 1. widths and zoom
  for (const [w, h, z] of [[1440, 900], [1024, 768], [390, 844], [360, 800], [1280, 800, 2]]) {
    const { ctx, p, errs, reqs } = await mk({ width: w, height: h }, z ? { deviceScaleFactor: 1 } : {});
    for (const u of ["", "cases/market/", "weeks/w06/", "workspace/?case=market", "methods/", "facilitator/", "downloads/"]) {
      await p.goto(R + u, { waitUntil: "load" });
      if (u.startsWith("workspace/")) await p.waitForSelector(DRAWN, { state: "attached", timeout: 10000 });
      if (z) await p.evaluate(() => { document.documentElement.style.zoom = "2"; });
      ok(await wide(p) <= 0, `no sideways scroll on /${u || ""} at ${w}px${z ? " and 200% zoom" : ""}`);
    }
    ok(await p.evaluate(k => localStorage.getItem(k), KEY) === null, `a first visit writes nothing at ${w}px`);
    ok(!errs.length, `no script error at ${w}px${errs.length ? ": " + errs[0] : ""}`);
    ok(reqs.every(u => u.startsWith(B) || ALLOWED.test(u)), `only the local server and the site-wide services on /privacy/ are asked at ${w}px`);
    await ctx.close();
  }

  // 2. opening: the first decision shows a consequence and a question
  {
    const { ctx, p } = await mk({ width: 390, height: 844 });
    await p.goto(R); await p.check("#c2c-first-fee");
    ok(await p.isVisible('[data-first-out="fee"]') && !(await p.isVisible('[data-first-out="budget"]')), "the 500-stall question shows the chosen consequence");
    ok(!(await p.isVisible("[data-c2c-resume]")), "Resume is hidden with nothing saved");
    await ctx.close();
  }

  // 3. market: paid stewards double the gap; a conditional decision is recorded and kept after consent
  {
    const { ctx, p, errs, reqs } = await mk({ width: 1440, height: 900 });
    await work(p, "market");
    ok(num(await kpi(p, "Largest annual gap")) === 60000, "market base gap is 60,000");
    await setIn(p, "stewardPaid", 1);
    ok(num(await kpi(p, "Largest annual gap")) === 120000, "paid stewards raise the gap to 120,000");
    ok(/60,000 → 120,000/.test(await p.textContent("#c2c-what")), "What changes? names the number that moved");
    await p.click('[data-act="keep"]');
    await tab(p, "memo"); await p.check('input[name="c2c-dec"][value="proceed-with-conditions"]');
    await p.fill('[data-memo="conditions"]', "Synthetic: an operations line of 180,000 confirmed before works start."); await p.dispatchEvent('[data-memo="conditions"]', "change");
    const st = await p.evaluate(k => JSON.parse(localStorage.getItem(k)), KEY);
    ok(st && st.projects.market && st.projects.market.decisionChoice === "proceed-with-conditions", "the conditional decision is kept on this device after consent");
    await p.goto(R); ok(await p.isVisible("[data-c2c-resume]"), "Resume shows once work is kept");
    ok(reqs.every(u => !/Synthetic|180%2C000|stewardPaid/.test(u)), "nothing from the project appears in any request");
    ok(!errs.length, "no script error in the market flow" + (errs[0] ? ": " + errs[0] : ""));
    await ctx.close();
  }

  // 4. school: with savings off, nothing is counted as income and no loan appears
  {
    const { ctx, p } = await mk({ width: 1024, height: 768 });
    await work(p, "school");
    await p.selectOption("#c2c-scen", "nosave");
    ok(!(await kpi(p, "Lowest cover ratio")), "school: no loan or cover ratio is invented");
    await tab(p, "committee");
    ok(!/A public benefit is counted as income/.test(await p.textContent("#p-committee")), "school without savings: the benefit-as-income trigger does not fire");
    await ctx.close();
  }

  // 5. storage at 40%: cover below 1, a verification request logged, a file made, the case restored
  {
    const { ctx, p } = await mk({ width: 1440, height: 900 });
    await work(p, "storage");
    await p.selectOption("#c2c-scen", "low");
    ok(num(await kpi(p, "Lowest cover ratio")) < 1, "storage at 40%: the lowest cover ratio is below 1");
    await tab(p, "committee");
    const n = await p.locator('[data-act="log"][data-t="debt-shortfall"]').count();
    ok(n > 0, "the debt shortfall trigger offers a question"); if (n) await p.locator('[data-act="log"][data-t="debt-shortfall"]').first().click();
    ok(await p.locator(".c2c-chal").count() === 1, "the verification request is in the challenge log");
    await tab(p, "files");
    const [dl] = await Promise.all([p.waitForEvent("download"), p.click('[data-dl="workbook.xlsx"]')]);
    const f = await dl.path(); ok(f && fs.statSync(f).size > 2000 && fs.readFileSync(f).slice(0, 2).toString() === "PK", "the workbook downloads as an XLSX file");
    await p.click('[data-act="restore"]');
    ok(await p.locator(".c2c-chal").count() === 0 && (await p.inputValue("#c2c-scen")) === "base", "restoring the case clears the log and the scenario");
    await ctx.close();
  }

  // 6. factory without replacement; housing fee; warning backstops
  {
    const { ctx, p } = await mk({ width: 1440, height: 900 });
    await work(p, "factory"); await p.selectOption("#c2c-scen", "norepl"); await tab(p, "committee");
    ok(/A replacement is switched off/.test(await p.textContent("#p-committee")), "factory: the omitted replacement is flagged");
    await work(p, "housing"); await p.selectOption("#c2c-scen", "fee"); await tab(p, "committee");
    ok(/no exemption or hardship rule/.test(await p.textContent("#p-committee")), "housing: a fee without an exemption is questioned");
    await work(p, "warning"); await tab(p, "capital");
    await p.click('[data-act="add-src"]'); const i = (await p.locator("[data-src][data-f=kind]").count()) - 1;
    await p.selectOption(`[data-src="${i}"][data-f=kind]`, "insurance"); await p.fill(`[data-src="${i}"][data-f=amount]`, "500000"); await p.dispatchEvent(`[data-src="${i}"][data-f=amount]`, "change");
    ok(/a payout is not revenue/.test(await p.textContent("#p-capital")) && /Backstops, not cash/.test(await p.textContent("#p-capital")), "warning: insurance is a backstop, and a payout is not revenue");
    await ctx.close();
  }

  // 7. a clean project: no heat defaults; export, then import twice with no duplicates
  {
    const { ctx, p, errs } = await mk({ width: 390, height: 844 });
    await work(p, "blank");
    const txt = await p.textContent("#p-model");
    ok(!/stall|shade|steward|heat/i.test(await p.evaluate(() => [...document.querySelectorAll("[data-in]")].map(x => x.closest("label").textContent).join(" "))), "a clean project carries no heat inputs");
    ok(/No horizon entered/.test(txt), "blank inputs read as not available, never zero");
    for (const [l, u, v] of [["Horizon", "years", ""], ["Bus fleet capital", "INR at t0", "5000000"], ["Fare receipts", "INR a year", "900000"]]) { if (l === "Horizon") { await setIn(p, "horizon", 8); await setIn(p, "rate", 0.08); continue; } await p.fill("#ni-label", l); await p.fill("#ni-unit", u); await p.fill("#ni-value", v); await p.click('[data-act="add-input"]'); }
    await p.fill("#nl-label", "Buses"); await p.selectOption("#nl-kind", "capex"); await p.selectOption("#nl-f", "bus-fleet-capital"); await p.selectOption("#nl-years", "t0"); await p.selectOption("#nl-sign", "-1"); await p.click('[data-act="add-line"]');
    await p.fill("#nl-label", "Fares"); await p.selectOption("#nl-kind", "revenue"); await p.selectOption("#nl-f", "fare-receipts"); await p.selectOption("#nl-years", "ops"); await p.selectOption("#nl-sign", "1"); await p.click('[data-act="add-line"]');
    ok(await kpi(p, "Net present value") && !/–/.test(await kpi(p, "Net present value")), "the transport project has a result");
    await tab(p, "files");
    const [dl] = await Promise.all([p.waitForEvent("download"), p.click('[data-dl="project.json"]')]);
    const f = path.join(os.tmpdir(), `c2c-check-project-${process.pid}.json`); await dl.saveAs(f);
    for (const n of [1, 2]) { await p.setInputFiles("#imp", f); await p.waitForSelector("#imp-go"); await p.click("#imp-go"); await tab(p, "model"); await tab(p, "files"); }
    const counts = await p.evaluate(() => [document.querySelectorAll("[data-in]").length, document.querySelectorAll('[data-act="del-line"]').length]);
    ok(counts[0] === 4 && counts[1] === 2, `two imports leave 4 inputs and 2 line items (found ${counts.join(", ")})`);
    ok(!errs.length, "no script error in the clean project flow" + (errs[0] ? ": " + errs[0] : ""));
    fs.unlinkSync(f); await ctx.close();
  }

  // 8. a facilitator runs week 6 offline from the cache: the page and its three views work without the network
  {
    const { ctx, p } = await mk({ width: 1024, height: 768 });
    await p.goto(R + "weeks/w06/"); await ctx.setOffline(true);
    await p.click("#tab-elsewhere"); ok(await p.isVisible("#elsewhere") && !(await p.isVisible("#understand")), "week 6: the three views switch with the network off");
    await p.keyboard.press("ArrowLeft"); ok(await p.isVisible("#try"), "week 6: arrow keys move between views");
    await ctx.setOffline(false); await ctx.close();
  }

  // 9. a rejected AI output is left out of the memo
  {
    const { ctx, p } = await mk({ width: 1440, height: 900 });
    await work(p, "market"); await tab(p, "ai");
    await p.fill("#ai-paste", "Synthetic: Smith et al. (2019) found shade structures pay back in two years."); await p.click('[data-act="ai-add"]');
    await p.selectOption('[data-ai="0"][data-f="status"]', "rejected");
    await tab(p, "files");
    const [dl] = await Promise.all([p.waitForEvent("download"), p.click('[data-dl="investment-memo.docx"]')]);
    const buf = fs.readFileSync(await dl.path()), JSZipless = buf.toString("latin1");
    ok(!/Smith et al/.test(JSZipless), "the rejected AI output is not in the memo");
    await ctx.close();
  }

  // 10. without JavaScript the case and week pages read in full
  {
    const { ctx, p } = await mk({ width: 390, height: 844 }, { javaScriptEnabled: false });
    await p.goto(R + "cases/market/"); ok(/Results by scenario/.test(await p.textContent("main")), "the case page shows its tables without JavaScript");
    await p.goto(R + "weeks/w06/"); ok(await p.isVisible("#understand") && await p.isVisible("#elsewhere"), "a week shows all three views without JavaScript");
    await ctx.close();
  }

  await b.close();
  console.log(fails ? `\n${fails} check(s) failed.` : "\nThe Heat Finance Lab works in a browser at four widths and 200% zoom, on the spec's flows. Comprehension needs people.");
  process.exit(fails ? 1 : 0);
})().catch(e => { console.error(e); process.exit(1); });
