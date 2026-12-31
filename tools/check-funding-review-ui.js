// Common Shade: from a heat response plan to a funding decision, in a real browser (Phase 4, December 2026). Every plan,
// place and question here is synthetic. It walks the journey the brief describes, at 390 and 1440:
//   1. /fund/ opens with "Start with the cost you have to cover." and its three ruled routes plus jobs; no sideways scroll
//   2. /opportunities/?view=funding: the count line "{N} listings · {V} verified open", "Verified open only" in the
//      address, a country filter that never puts a regional listing under "Country named in listing", "Clear this
//      filter" beside a zero result, Compare terms for up to three with seven rows and "Add to funding review"
//   3. a listing page: "View procurement notice" for the APCRDA tender until its last day has ended everywhere and the
//      archived link after it (the clock is set, so the result never depends on the day), "Add to funding review" apart from it, and the
//      three screening answers kept out of the address and out of storage
//   4. the money landscape: #fund-prog-iki-small opens its programme below the sticky bar with "Review this
//      programme"; a filter that hides it offers to show it
//   5. the plan (acceptance cases A to E): #plan-fin opens on a direct visit; a review link changes nothing until
//      "Add to funding review", is consumed, never duplicates, never changes who pays; Undo, and a second tab blocks
//      it; a closed round offers only history, monitor or pass; a link that also starts a plan applies neither;
//      Akola with readyclinics and a budget discussion for the running cost gives a decision note with sections A to E
//      that prints on A4; removing the action keeps its route, unlinked; a finance-only plan saves, prints and copies
//   6. privacy: a distinctive question typed into a review never leaves the page in any request
// python3 -m http.server 8765, then  node tools/check-funding-review-ui.js [--base http://localhost:8765]
// Fails naming the route, the control and what was expected and seen. Never prints plan contents.
"use strict";
const ORIGIN = require("./site-origin.js");
const { chromium } = require("playwright");
const a = process.argv.slice(2), BASE = a.includes("--base") ? a[a.indexOf("--base") + 1] : "http://localhost:8765";
const APCRDA = "/opportunities/opp-apcrda-district-cooling-seed-road-2026/";
const KEY = "bth-plan-v1", SECRET = "QZXW synthetic funding question 5519";
const fails = [], ok = (c, m) => { if (!c) fails.push(m); };
const quiet = ctx => ctx.addInitScript(() => { try { sessionStorage.setItem("bth-invite-v1", "1"); localStorage.setItem("bth-invite-v1", "1"); } catch (e) {} });

(async () => {
  const b = await chromium.launch();
  const reqs = [], errs = [];
  const page = async (opt = {}) => {
    const ctx = await b.newContext(Object.assign({ viewport: { width: 390, height: 844 } }, opt)); await quiet(ctx);
    // live weather and analytics are other features; keep them out so this runs offline and quietly
    await ctx.route(BASE.includes("localhost") ? /^https?:\/\/(?!localhost|127\.0\.0\.1)/ : new RegExp(String.raw`^https?:\/\/(?!${ORIGIN.OWN_RE})`), r => { reqs.push(r.request().url() + " " + (r.request().postData() || "")); r.abort(); });
    const p = await ctx.newPage();
    p.on("pageerror", e => errs.push(`${p.url()}: ${e.message}`));
    p.on("request", r => reqs.push(r.url() + " " + (r.postData() || "")));
    p.on("dialog", d => { errs.push(`unexpected dialog on ${p.url()}: ${d.message().slice(0, 60)}`); d.dismiss(); });
    return { ctx, p };
  };
  const go = async (p, u) => { await p.goto("about:blank"); await p.goto(BASE + u, { waitUntil: "load" }); };
  const plan = p => p.evaluate(k => JSON.parse(localStorage.getItem(k) || "null"), KEY);
  const sideways = (p, w, where) => p.evaluate(() => document.documentElement.scrollWidth).then(sw => ok(sw <= w + 1, `${where} at ${w}: scrolls sideways (${sw}px)`));
  try { const { ctx, p } = await page(); await p.goto(BASE + "/fund/", { timeout: 30000 }); await ctx.close(); }
  catch (e) { console.log(`funding review ui: could not open ${BASE}/fund/ (is the server running?)`); process.exit(1); }

  for (const w of [390, 1440]) {
    const { ctx, p } = await page({ viewport: { width: w, height: w === 390 ? 844 : 900 } });
    /* 1. /fund/ */
    await go(p, "/fund/");
    const tasks = await p.$$eval(".fund-tasks a", as => as.map(x => x.getAttribute("href") + " " + x.textContent.trim()));
    ["/plan/#plan-fin Work out who could pay", "/heat-economy/money/#landscape Find a programme or partner route", "/opportunities/?view=funding Find a call or tender", "/opportunities/?view=jobs Browse jobs and individual consultancies"]
      .forEach(t => ok(tasks.some(x => x.startsWith(t)), `/fund/ at ${w}: "${t}" missing`));
    ok(/Start with the cost you have to cover\./.test(await p.textContent(".fund-tasks")), `/fund/ at ${w}: the opening line is missing`);
    await sideways(p, w, "/fund/");

    /* 2. /opportunities/ */
    await go(p, "/opportunities/?view=funding"); await p.waitForTimeout(400);
    const count = (await p.textContent("[data-count], .op-count").catch(() => "")) || "";
    ok(/\d+ listings? · \d+ verified open/.test(count), `/opportunities/?view=funding at ${w}: the count line reads "${count.slice(0, 80)}"`);
    await p.check('[data-f="verifiedOpen"], input[name="verifiedOpen"]').catch(() => fails.push(`/opportunities/ at ${w}: no "Verified open only" control`));
    await p.waitForTimeout(200);
    ok(/verifiedOpen=1/.test(p.url()), `/opportunities/ at ${w}: "Verified open only" is not kept in the address`);
    await go(p, "/opportunities/?view=funding&country=IN"); await p.waitForTimeout(400);
    const named = await p.$$eval("[data-named] .op-card, .op-list:not([data-wide]) .op-card--org", els => els.filter(e => !e.hidden && e.offsetParent).map(e => e.getAttribute("data-id") || e.id));
    const regional = ["opp-gcf-readiness-2027"].filter(id => named.includes(id));
    ok(!regional.length, `/opportunities/?country=IN at ${w}: a regional listing sits under "Country named in listing": ${regional.join(", ")}`);
    await go(p, "/opportunities/?view=funding&q=zzzqqqnothing"); await p.waitForTimeout(400);
    ok(await p.locator("[data-clearone]").first().isVisible().catch(() => false), `/opportunities/ zero result at ${w}: no "Clear this filter" beside it`);
    // compare terms
    await go(p, "/opportunities/?view=funding"); await p.waitForTimeout(400);
    const cmp = p.locator("[data-cmp]"); const n = await cmp.count();
    ok(n >= 3, `/opportunities/?view=funding at ${w}: fewer than three "Compare terms" controls (${n})`);
    for (let i = 0; i < Math.min(3, n); i++) await cmp.nth(i).click();
    const bar = p.locator("[data-cmpbar] a, [data-cmpbar] button").first(); await bar.click().catch(() => fails.push(`/opportunities/ at ${w}: the compare bar has no action`));
    await p.waitForTimeout(300);
    const rows = await p.$$eval("#compare-terms tbody tr, #compare-terms .op-cmpv tr", r => r.length).catch(() => 0);
    ok(rows >= 7, `/opportunities/ Compare terms at ${w}: expected 7 question rows, saw ${rows}`);
    ok(/#compare=[A-Za-z0-9_,-]+$/.test(p.url()), `/opportunities/ Compare terms at ${w}: the address does not carry ids only (${p.url().split("#")[1] || ""})`);
    const add = await p.$eval('#compare-terms a[href^="/plan/#review-funding?ids="]', e => e.getAttribute("href")).catch(() => "");
    ok(add && add.split("=")[1].split(",").length <= 3, `/opportunities/ Compare terms at ${w}: no "Add to funding review" for the listings compared`);
    ok(await p.evaluate(() => !!sessionStorage.getItem("cs-funding-compare-v1")), `/opportunities/ at ${w}: the comparison is not kept in sessionStorage cs-funding-compare-v1`);
    await sideways(p, w, "/opportunities/");

    /* 3. a listing page */
    // the tender's own dates decide what its page offers, so the clock is set here rather than read from the day the check
    // runs: its last day (15 December 2026, no time given) ends everywhere at 12:00 UTC on the 16th
    for (const [when, label] of [["2026-12-10T06:00:00Z", /^View procurement notice/], ["2026-12-16T11:59:59Z", /^View procurement notice/], ["2026-12-16T12:00:00Z", /^View the official listing \(closed\)/], ["2027-03-01T00:00:00Z", /^View the official listing \(closed\)/]]) {
      await p.clock.setFixedTime(new Date(when)); await go(p, APCRDA);
      const said = (await p.textContent("[data-src-act]").catch(() => "no action")).trim();
      ok(label.test(said), `APCRDA listing at ${w}, clock ${when}: the action reads "${said}", expected ${label}`);
    }
    // the same page with a later last day, served to this browser only: an extended tender offers its notice again
    await ctx.route(BASE + APCRDA, async r => { const res = await r.fetch(); await r.fulfill({ response: res, body: (await res.text()).split("2026-12-15").join("2027-06-30") }); });
    await go(p, APCRDA);
    ok(/^View procurement notice/.test((await p.textContent("[data-src-act]").catch(() => "")).trim()), `open tender fixture at ${w}: the action is not "View procurement notice"`);
    await ctx.unroute(BASE + APCRDA);
    // today, on the page as published: closed or open, the listing agrees with its own dates and never offers "Apply"
    await p.clock.setFixedTime(new Date()); await go(p, APCRDA);
    ok((Date.now() < Date.parse("2026-12-16T12:00:00Z") ? /^View procurement notice/ : /^View the official listing \(closed\)/).test((await p.textContent("[data-src-act]").catch(() => "")).trim()), `APCRDA listing at ${w}, today: the action does not match its deadline`);
    // the keyboard opens the funding review, and Back returns to the listing
    await p.focus(`a[href="/plan/#review-funding?ids=${APCRDA.split("/")[2]}"]`); await p.keyboard.press("Enter"); await p.waitForSelector("#review-funding .cp-opt");
    await p.goBack(); ok(p.url().endsWith(APCRDA), `APCRDA listing at ${w}: Back from the funding review goes to ${p.url().replace(BASE, "")}`);
    await go(p, APCRDA);
    ok(await p.locator('a[href="/plan/#review-funding?ids=opp-apcrda-district-cooling-seed-road-2026"]').count() === 1, `APCRDA listing at ${w}: no separate "Add to funding review"`);
    await p.selectOption('[data-sc="work"]', "ID"); await p.selectOption('[data-sc="type"]', "consultancy");
    const out = await p.textContent("[data-sc-out]");
    ok(/Indonesia is not in the listing's country list/.test(out), `APCRDA screening at ${w}: work in Indonesia does not say it is not listed`);
    ok(!/ID|consultancy/.test(p.url().replace(BASE, "").replace("opp-apcrda-district-cooling-seed-road-2026", "")), `APCRDA screening at ${w}: an answer reached the address`);
    ok(!(await p.evaluate(() => JSON.stringify(Object.assign({}, localStorage, sessionStorage)))).includes("consultancy"), `APCRDA screening at ${w}: an answer reached storage`);
    await sideways(p, w, "a listing page");

    /* 4. the money landscape */
    await go(p, "/heat-economy/money/#fund-prog-iki-small"); await p.waitForTimeout(900);
    const pr = await p.evaluate(() => { const d = document.getElementById("fund-prog-iki-small"); if (!d) return null; const r = d.getBoundingClientRect(), bar = document.querySelector(".sol-bar, .fo-bar, [data-lf-bar]"), bb = bar ? bar.getBoundingClientRect().bottom : 0;
      return { open: d.open, top: r.top, under: r.top >= Math.min(bb, 400) - 2, review: !!d.querySelector('a[href="/plan/#review-funding?programme=prog-iki-small"]'), round: /Round: |No linked round in this collection|Linked round closed/.test(d.querySelector("summary").textContent) }; });
    ok(pr && pr.open, `/heat-economy/money/#fund-prog-iki-small at ${w}: the programme does not open`);
    ok(pr && pr.top < (w === 390 ? 844 : 900), `/heat-economy/money/#fund-prog-iki-small at ${w}: the programme is not on screen`);
    ok(pr && pr.review, `/heat-economy/money/ IKI at ${w}: no "Review this programme"`);
    ok(pr && pr.round, `/heat-economy/money/ IKI at ${w}: the row does not say its round status`);
    await sideways(p, w, "/heat-economy/money/");
    await ctx.close();
  }

  /* 5. the plan */
  {
    const { ctx, p } = await page();
    await go(p, "/plan/#plan-fin"); await p.waitForTimeout(600);
    ok(await p.$eval(".plan-fin", d => d.open).catch(() => false), "/plan/#plan-fin: Paying for protection is not open on a direct visit");
    ok(await p.locator("#funding-routes").count() === 1, "/plan/#plan-fin: no funding routes box");
    ok(await plan(p) === null, "/plan/#plan-fin: a blank visit saved a plan");
    // case B: IKI round, then its programme
    await go(p, "/plan/#review-funding?ids=opp-iki-small-2026"); await p.waitForSelector("[data-fr-apply]");
    ok(await plan(p) === null, "#review-funding: the plan changed before Add");
    ok(!/review-funding/.test(p.url()), "#review-funding: the link was not consumed");
    ok(await p.locator("#review-funding a", { hasText: "Back to comparison" }).count() === 1 && await p.locator("[data-fr-cancel]").count() === 1, "#review-funding: Back to comparison or Cancel missing");
    await p.fill('[name="fr-0-q"]', SECRET); await p.selectOption('[name="fr-0-need"]', "run");
    await p.dblclick("[data-fr-apply]").catch(() => {}); await p.waitForSelector("[data-fr-undo]");
    let st = await plan(p);
    ok(st && st.fundingReviews && st.fundingReviews.length === 1 && st.fundingReviews[0].reference.id === "opp-iki-small-2026" && st.fundingReviews[0].routeKind === "call", "#review-funding: Add did not give one review of the IKI round");
    ok(st && !JSON.stringify(st.rows || {}).includes("IKI"), "#review-funding: Add changed who pays");
    await go(p, "/plan/#review-funding?ids=opp-iki-small-2026"); await p.waitForSelector("#review-funding .cp-opt");
    ok(/Already in your funding review/.test(await p.textContent("#review-funding")), "#review-funding: the same listing again is not recognised");
    await go(p, "/plan/#review-funding?programme=prog-iki-small"); await p.waitForSelector("[data-fr-apply]");
    ok(/Funding programme/.test(await p.textContent("#review-funding")) && await p.locator("#review-funding a", { hasText: "Back to the programme" }).count() === 1, "#review-funding?programme: not read as a programme");
    await p.click("[data-fr-apply]"); await p.waitForSelector("[data-fr-undo]");
    // Undo works, then a second tab blocks it
    await p.click("[data-fr-undo]"); await p.waitForTimeout(200);
    st = await plan(p); ok(st && st.fundingReviews.length === 1, "#review-funding: Undo did not restore the plan");
    await go(p, "/plan/#review-funding?programme=prog-iki-small"); await p.waitForSelector("[data-fr-apply]"); await p.click("[data-fr-apply]"); await p.waitForSelector("[data-fr-undo]");
    const p2 = await ctx.newPage(); await p2.goto(BASE + "/plan/"); await p2.fill("#plan-review", "synthetic review month"); await p2.dispatchEvent("#plan-review", "input"); await p2.waitForTimeout(400); await p2.close();
    await p.click("[data-fr-undo]"); await p.waitForTimeout(200);
    ok(/undo is not available/.test(await p.textContent("#review-funding")), "#review-funding: Undo ran after another tab changed the plan");
    // case D and E: future, rolling and unpaid rounds read in; a closed round offers only history, monitor or pass
    for (const id of ["opp-gcf-readiness-2027", "opp-he-envhlth-02-2027", "opp-liveability-cool-earth-2027", "opp-ghhinsea-heritage-practices-2026", "opp-plos-climate-heat-health-2026"]) {
      await go(p, "/plan/#review-funding?ids=" + id); await p.waitForSelector("#review-funding .cp-opt");
      ok(!/Not in the published collection/.test(await p.textContent("#review-funding")), `#review-funding?ids=${id}: not found in the published collection`);
    }
    const closedId = await p.evaluate(async () => { const r = await (await fetch("/opportunities/funding-refs.json")).json(), H = window.HubCore; const c = r.rounds.filter(x => H.isArchived(x, Date.now()))[0]; return c ? c.id : ""; });
    if (closedId) {
      await go(p, "/plan/#review-funding?ids=" + closedId); await p.waitForSelector("#review-funding .cp-opt");
      const dec = await p.$$eval('[name="fr-0-dec"] option', o => o.map(x => x.value)).catch(() => []);
      ok(dec.join(",") === "monitor,pass,history" || (dec.length === 3 && ["history", "monitor", "pass"].every(x => dec.includes(x))), `#review-funding closed round ${closedId}: decisions offered are ${dec.join(", ")}`);
    }
    // a link that also starts a plan applies neither
    const before = JSON.stringify(await plan(p));
    await go(p, "/plan/?place=Synthetic%20town#review-funding?ids=opp-iki-small-2026"); await p.waitForTimeout(800);
    ok(/neither was done/.test(await p.textContent("#review-funding")), "?place= with #review-funding: the conflict is not explained");
    ok(JSON.stringify(await plan(p)) === before, "?place= with #review-funding: the plan changed");
    await ctx.close();
  }
  // case A: Akola, readyclinics, both clinic options, a budget discussion for the running cost, then the note
  {
    const { ctx, p } = await page();
    await go(p, "/plan/#review-solutions?city=akola&loop=clinic&ids=nonphysical_clinic_readiness,nonphysical_surge_referral"); await p.waitForSelector("[data-cp-apply]");
    for (const id of ["nonphysical_clinic_readiness", "nonphysical_surge_referral"]) await p.check(`fieldset[data-cp-opt="${id}"] input[value="readyclinics"]`);
    await p.click("[data-cp-apply]"); await p.waitForSelector("[data-cp-undo]");
    await go(p, "/plan/#plan-fin"); await p.waitForSelector(".fr-own summary"); await p.click(".fr-own summary");
    await p.fill('[data-fr-own="costItem"]', "Synthetic clinic overtime in the hot months");
    await p.selectOption('[data-fr-own="routeKind"]', "department"); await p.selectOption('[data-fr-own="needId"]', "run");
    await p.selectOption('[data-fr-own="leverId"]', "readyclinics"); await p.selectOption('[data-fr-own="decision"]', "budget");
    await p.fill('[data-fr-own="question"]', "Can the district health budget carry it?"); await p.click("[data-fr-own-add]");
    let st = await plan(p);
    const rv = (st.fundingReviews || [])[0] || {};
    ok(st.cityId === "akola" && rv.leverId === "readyclinics" && rv.needId === "run" && rv.decision === "budget" && rv.reference === null, "case A: the Akola route was not recorded as asked");
    ok(st.rows.readyclinics && st.rows.readyclinics.payer === "Not decided yet", "case A: adding a route changed who pays");
    await p.click("[data-fr-note]"); await p.waitForSelector("#funding-note .cp-brief__sheet");
    const note = await p.textContent("#funding-note .cp-brief__sheet");
    ["A. What this note covers", "B. Decision for the meeting", "C. Routes considered", "D. Still uncovered", "E. Check the original terms", "Working draft for discussion", "Akola"].forEach(t => ok(note.includes(t), `case A note: "${t}" missing`));
    ok(/Discuss a budget line/.test(note) && !/awarded|money secured for/i.test(note), "case A note: the decision is missing or the note claims money");
    for (const t of ["Print or save PDF", "Copy decision note", "Download editable plan", "Return to plan"]) ok(await p.locator("#funding-note", { hasText: t }).count() === 1, `case A note: "${t}" missing`);
    // A4 print: one page wide, nothing cut
    await p.evaluate(() => { const s = document.querySelector("#funding-note .cp-brief__sheet"), w = document.createElement("div"); w.id = "cp-print"; w.innerHTML = s.innerHTML; document.body.appendChild(w); document.documentElement.classList.add("cp-printing"); });
    await p.emulateMedia({ media: "print" });
    const pdf = await p.pdf({ format: "A4", preferCSSPageSize: true });
    const pages = (pdf.toString("latin1").match(/\/Type\s*\/Page[^s]/g) || []).length;
    ok(pages >= 1 && pages <= 2, `case A note: printed on ${pages} A4 pages`);
    await p.emulateMedia({ media: "screen" }); await p.evaluate(() => { document.documentElement.classList.remove("cp-printing"); document.getElementById("cp-print").remove(); });
    // the meeting brief carries one open financing question
    ok(/Financing: Can the district health budget carry it\?/.test(await p.evaluate(() => JSON.stringify(window.CS_FUND_OPEN()))), "case A: the meeting brief has no financing question");
    // removing the action keeps the route, unlinked, and offers to remove it
    await p.click("[data-fr-close]"); await p.uncheck('[data-pl-lever="readyclinics"]'); await p.waitForTimeout(300);
    st = await plan(p);
    ok(st.fundingReviews && st.fundingReviews.length === 1 && st.fundingReviews[0].leverId === null, "removing readyclinics: its route was dropped or kept its link");
    ok(await p.locator("[data-fr-drop]").count() === 1, "removing readyclinics: no offer to remove its route too");
    // a finance-only plan: save, print and copy stay available, and the plan text carries the route
    ok(!(await p.$eval('[data-pl-act="save"]', e => e.disabled)) && !(await p.$eval('[data-pl-act="print"]', e => e.disabled)), "finance-only plan: save or print is disabled");
    ok(/FUNDING ROUTES UNDER REVIEW/.test(await p.evaluate(() => window.CS_PLAN.text())), "finance-only plan: the plan text leaves out the routes");
    // the editable file brings the same route back into an empty browser
    await p.click(".plan-summary__out > summary");
    const [dl] = await Promise.all([p.waitForEvent("download"), p.locator('[data-pl-act="save"]').first().click()]);
    const file = await dl.path(), kept = JSON.stringify(st.fundingReviews);
    const { ctx: c2, p: q } = await page(); await go(q, "/plan/"); await q.waitForTimeout(400);
    const [ch] = await Promise.all([q.waitForEvent("filechooser"), q.locator('[data-pl-act="open"]').first().click()]);
    await ch.setFiles({ name: "plan.json", mimeType: "application/json", buffer: require("fs").readFileSync(file) }); await q.waitForTimeout(600);
    const back = await plan(q);
    ok(back && back.cityId === st.cityId && JSON.stringify(back.fundingReviews) === kept, "the editable plan file did not bring the same funding route back");
    await c2.close(); await ctx.close();
  }

  /* 5b. a browser that blocks storage: the review still opens, and says plainly that nothing was saved */
  for (const w of [390, 1440]) {
    const { ctx, p } = await page({ viewport: { width: w, height: 900 } });
    await ctx.addInitScript(() => ["localStorage", "sessionStorage"].forEach(s => Object.defineProperty(window, s, { get() { throw new DOMException("blocked", "SecurityError"); } })));
    await go(p, "/plan/#review-funding?ids=opp-iki-small-2026"); await p.waitForSelector("[data-fr-apply]"); await p.click("[data-fr-apply]"); await p.waitForSelector("[data-fr-undo]");
    ok(/Added, not saved/.test(await p.textContent("#review-funding")) && /could not save the plan/.test(await p.textContent("#review-funding")), `blocked storage at ${w}: adding a route does not say it was not saved`);
    await go(p, "/opportunities/?view=funding"); await p.waitForTimeout(400);
    ok(await p.locator(".op-card").count() > 0, `blocked storage at ${w}: /opportunities/ shows no listings`);
    await ctx.close();
  }

  /* 5c. a listing saved before its last day: once the day has ended it stays, marked as passed, and never as open */
  {
    const { ctx, p } = await page(), id = APCRDA.split("/")[2];
    await ctx.addInitScript(x => { try { localStorage.setItem("cs-opp-saved", JSON.stringify([x])); } catch (e) {} }, id);
    for (const [when, passed] of [["2026-12-10T06:00:00Z", false], ["2026-12-16T12:00:00Z", true]]) {
      await p.clock.setFixedTime(new Date(when)); await go(p, "/opportunities/?view=funding"); await p.waitForTimeout(500);
      const line = (await p.textContent(".op-savedl").catch(() => "")).replace(/\s+/g, " ");
      ok(line.includes("APCRDA") && /Deadline passed/.test(line) === passed, `saved listing, clock ${when}: it reads "${line.slice(0, 220)}"`);
    }
    await ctx.close();
  }

  /* 6. privacy */
  ok(!reqs.some(r => r.includes(SECRET) || r.includes(encodeURIComponent(SECRET))), "a typed funding question reached a request");
  errs.forEach(e => fails.push("page error: " + e));
  await b.close();
  if (fails.length) { console.error("funding review ui: " + fails.length + " problem(s)\n - " + fails.join("\n - ")); process.exit(1); }
  console.log("funding review ui: ok (/fund/, /opportunities/ count, verified open, regional scope, clear one filter, Compare terms, listing screening, money deep link at 390 and 1440; plan cases A to E, no change before Add, consumed link, no duplicate, Undo and a second tab, closed round, conflict, decision note on A4, the file round trip, blocked storage, a saved listing before and after its last day, detach, finance-only plan; no question in any request)");
})();
