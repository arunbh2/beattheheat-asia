// Common Shade: the heat taxonomy's working edition (/evidence/heat-taxonomy/) in a browser, from the local server on
// port 8765. It checks: the landing, the four tools, a facet, a term page and the downloads at 320, 360, 390, 768, 1024,
// 1280 and 1440 px with no script error, no sideways scroll and no request leaving this machine; 320px with text at 200%;
// nothing animating under reduced motion; touch (a tap opens a term); deep links to a term, a facet and an anchor;
// Explore by keyboard with relationships in plain words and a no-match that says it is not no evidence; Classify with
// the market example giving terms from shared words, a denied term offered to clarify, nothing kept or sent before Keep,
// manual choice working, Clear, JSON export and import back, a stranger's file refused; Invest naming concerns first with
// no tier, eligibility or certification; the Gaps worksheet building a question, printing alone and round-tripping;
// storage blocked; without JavaScript; and the reader's words never in the address, storage or a request.
// Run: node tools/check-heat-taxonomy-ui.js  (needs the server: python3 -m http.server 8765 --bind 127.0.0.1)
"use strict";
const fs = require("fs"), path = require("path");
const R = require("./taxonomy/release-06.js");
if (!R.config().open) { console.log("heat taxonomy UI: the release flag is closed, so no edition is built; nothing to check"); process.exit(0); }
let chromium; try { ({ chromium } = require("playwright")); } catch (e) { console.log("FAIL heat taxonomy UI: Playwright is not available"); process.exit(1); }
const B = "http://127.0.0.1:8765/evidence/heat-taxonomy/";
const fails = []; let pass = 0;
const ok = (name, cond, why) => { if (cond) pass++; else fails.push(name + (why ? `: ${why}` : "")); };
const PAGES = ["", "explore/", "classify/", "invest/", "gaps/", "downloads/", "facet/", "facet/T04/", "concept/", "concept/CS-C-000093/"];
const SIZES = [[1440, 900], [1280, 800], [1024, 768], [768, 1024], [390, 844], [360, 800], [320, 700]];
const SECRET = "Zq7privatewords";
const LOCAL = /^(http:\/\/127\.0\.0\.1:8765\/|blob:|data:|about:)/;

(async () => {
  const br = await chromium.launch();
  const watch = (p, errs, ext, posts) => {
    p.on("pageerror", e => errs.push(e.message));
    p.on("console", m => { if (m.type() === "error" && !/favicon|Failed to load resource.*(404|feeds)/.test(m.text())) errs.push(m.text()); });
    p.on("request", r => { const u = r.url(); if (!LOCAL.test(u)) ext.push(u); posts.push(u + " " + (r.postData() || "")); });
    // a request leaving this machine is recorded above, then stopped, so a live service's rate limit on the shared ticker never decides the result
    p.route(u => !LOCAL.test(String(u)), r => r.abort());
  };
  const ownErrs = errs => errs.filter(e => !/goatcounter|open-meteo|data\.gov\.sg|ERR_|net::/i.test(e));
  const ownExt = ext => ext.filter(u => !/goatcounter|open-meteo|data\.gov\.sg|raw\.githubusercontent|fonts/.test(u));

  // 1. seven widths: opens, no script error, no sideways scroll, no request from the edition leaves this machine
  for (const [w, h] of SIZES) {
    const ctx = await br.newContext({ viewport: { width: w, height: h } }), p = await ctx.newPage(), errs = [], ext = [], posts = [];
    watch(p, errs, ext, posts);
    for (const u of PAGES) {
      errs.length = 0;
      const r = await p.goto(B + u, { waitUntil: "load" });
      ok(`${u || "landing"} at ${w}: opens`, r && r.ok(), r && r.status());
      ok(`${u || "landing"} at ${w}: no script error`, !ownErrs(errs).length, ownErrs(errs).join(" / "));
      const ov = await p.evaluate(() => document.documentElement.scrollWidth - innerWidth);
      ok(`${u || "landing"} at ${w}: no sideways scroll`, ov <= 1, ov + "px");
    }
    ok(`at ${w}: no request from the edition leaves this machine`, !ownExt(ext).length, [...new Set(ownExt(ext))].slice(0, 4).join(", "));
    await ctx.close();
  }

  // 2. 320px with text at 200%
  {
    const ctx = await br.newContext({ viewport: { width: 320, height: 700 } }), p = await ctx.newPage();
    for (const u of PAGES) {
      await p.goto(B + u, { waitUntil: "load" });
      await p.addStyleTag({ content: "html{font-size:200% !important}" });
      const ov = await p.evaluate(() => document.documentElement.scrollWidth - innerWidth);
      ok(`${u || "landing"} at 320px, text 200%: no sideways scroll`, ov <= 1, ov + "px");
    }
    await ctx.close();
  }

  // 3. reduced motion
  {
    const ctx = await br.newContext({ viewport: { width: 390, height: 844 }, reducedMotion: "reduce" }), p = await ctx.newPage();
    for (const u of ["", "classify/", "gaps/"]) {
      await p.goto(B + u, { waitUntil: "load" }); await p.waitForTimeout(300);
      const n = await p.evaluate(() => document.getAnimations().filter(a => a.playState === "running" && a.effect && a.effect.target && a.effect.target.closest && a.effect.target.closest("main")).length);
      ok(`${u || "landing"}: nothing in the page animates under reduced motion`, n === 0, n + " running");
    }
    await ctx.close();
  }

  // 4. the landing: required words, working edition note, four routes; touch opens a term; deep links land
  {
    const ctx = await br.newContext({ viewport: { width: 390, height: 844 }, hasTouch: true, isMobile: true }), p = await ctx.newPage();
    await p.goto(B, { waitUntil: "load" });
    const m = await p.textContent("main");
    ok("landing: H1 Heat Taxonomy, subtitle and opening", (await p.textContent("main h1")).trim() === "Heat Taxonomy" && /A shared language for heat/.test(m) && /A municipal officer calls it shade\./.test(m) && /All four may be describing the same intervention\./.test(m));
    ok("landing: browser title", /^Heat Taxonomy - A shared language for heat/.test(await p.title()), await p.title());
    ok("landing: closing statement links corrections", /The Heat Taxonomy is a working resource\./.test(m) && /\/corrections\//.test(await p.innerHTML(".tx-close")));
    ok("landing: no sideways scroll at 390px", await p.evaluate(() => document.documentElement.scrollWidth <= innerWidth + 1));
    ok("landing: the working edition note says version, date, method, citation, downloads and corrections", /Working edition/.test(m) && m.includes(R.config().version) && /\/corrections\//.test(await p.innerHTML("#edition")) && /cite/i.test(m) && /downloads\//.test(await p.innerHTML("main")));
    ok("landing: four routes", (await p.$$eval("main a[href]", a => ["explore/", "classify/", "invest/", "gaps/"].filter(r => a.some(x => x.getAttribute("href").endsWith("/evidence/heat-taxonomy/" + r))).length)) === 4);
    ok("landing: no reviewer or production commentary", !/reviewer|assessor|Prompt 0|gate|AI pass|D-00\d\d/i.test(m), (m.match(/reviewer|assessor|Prompt 0|gate|AI pass|D-00\d\d/i) || [""])[0]);
    await p.goto(B + "concept/", { waitUntil: "load" });
    await Promise.all([p.waitForURL(/\/concept\/CS-C-000093\/$/, { timeout: 5000 }).catch(() => {}), p.tap('main a[href$="/concept/CS-C-000093/"]')]); await p.waitForLoadState("load");
    ok("touch: a tap opens the term", /\/concept\/CS-C-000093\/$/.test(p.url()));
    for (const [u, sel] of [["concept/CS-C-000093/", "main h1"], ["facet/T04/", "main h1"], ["#edition", "#edition"]]) {
      const r = await p.goto(B + u, { waitUntil: "load" });
      ok(`deep link ${u}: lands`, r && r.ok() && !!(await p.$(sel)));
    }
    ok("deep link #edition: scrolled to the note", await p.evaluate(() => { const b = document.querySelector("#edition").getBoundingClientRect(); return b.top < innerHeight && b.bottom > 0; }));
    await ctx.close();
  }

  // 5. Explore by keyboard: plain relationships, a no-match that is not no evidence
  {
    const ctx = await br.newContext({ viewport: { width: 390, height: 844 } }), p = await ctx.newPage(), errs = [], ext = [], posts = [];
    watch(p, errs, ext, posts);
    await p.goto(B + "explore/", { waitUntil: "load" });
    let reached = false;
    for (let i = 0; i < 60 && !reached; i++) { await p.keyboard.press("Tab"); reached = await p.evaluate(() => document.activeElement && document.activeElement.id === "xq"); }
    ok("explore: the search is reached by keyboard", reached);
    await p.keyboard.type("market stall"); await p.waitForTimeout(200);
    const hits = await p.$$eval("#xr a", x => x.map(a => a.textContent));
    ok("explore: a market stall finds terms", hits.length > 0, hits.slice(0, 4).join(" | "));
    await p.fill("#xq", "qwertyzzz " + SECRET); await p.waitForTimeout(200);
    ok("explore: no match says it is different from no evidence", /different from no evidence/.test(await p.textContent("#xr")));
    ok("explore: the reader's words stay out of the address and every request", !p.url().includes(SECRET) && !posts.some(x => x.includes(SECRET)));
    await p.goto(B + "concept/CS-C-000093/", { waitUntil: "load" });
    const c = await p.textContent("main");
    ok("a term page: relationships in plain words", /Broader/.test(c) && /Related/.test(c) && /not evidence/i.test(c), c.slice(0, 200));
    ok("explore: no script error", !ownErrs(errs).length, ownErrs(errs).join(" / "));
    await ctx.close();
  }

  // 6. Classify: the example, negation, manual choice, privacy, export and import, Clear, stranger's file, Keep
  {
    const ctx = await br.newContext({ viewport: { width: 390, height: 844 }, acceptDownloads: true }), p = await ctx.newPage(), errs = [], ext = [], posts = [];
    watch(p, errs, ext, posts);
    await p.goto(B + "classify/", { waitUntil: "load" });
    await p.fill("#ct", "Market shade " + SECRET);
    await p.fill("#cx", "A municipality is building shaded stalls and shared water points in three markets for vendors. " + SECRET);
    await p.click("#cs"); await p.waitForTimeout(150);
    const sl = await p.textContent("#sl");
    ok("classify: the example gives suggested terms with the words that triggered them", (await p.$$("#sl [data-acc], #sl [data-pacc]")).length > 0 && /market|shade|water|municipal/i.test(sl), sl.slice(0, 200));
    await p.click("#sl [data-acc], #sl [data-pacc]"); await p.waitForTimeout(80);
    ok("classify: nothing is kept before Keep is chosen", (await p.evaluate(() => Object.keys(localStorage).filter(k => /cs-tx/.test(k)).length)) === 0);
    ok("classify: the reader's words stay out of the address", !p.url().includes(SECRET));
    const [dl] = await Promise.all([p.waitForEvent("download"), p.click("#dj")]);
    const file = await dl.path(), name = dl.suggestedFilename();
    ok("classify: the JSON file is named without the reader's words", /\.json$/.test(name) && !name.includes(SECRET), name);
    await p.click("#dx");
    ok("classify: Clear empties the profile", (await p.inputValue("#ct")) === "");
    await p.setInputFiles("#di", file); await p.waitForTimeout(120);
    ok("classify: a saved profile opens back", (await p.inputValue("#ct")).includes("Market shade"));
    const bad = path.join(path.dirname(file), "stranger.json"); fs.writeFileSync(bad, JSON.stringify({ hello: "<img src=x onerror=alert(1)>" }));
    await p.setInputFiles("#di", bad); await p.waitForTimeout(120);
    ok("classify: a stranger's file is refused with a reason and changes nothing", (await p.textContent("#dm")).trim().length > 0 && (await p.inputValue("#ct")).includes("Market shade") && !(await p.$("img[src=x]")));
    await p.fill("#cx", "This project does not provide shade structures."); await p.click("#cs"); await p.waitForTimeout(150);
    ok("classify: a denied term is offered to clarify, not suggested", /To clarify/.test(await p.textContent("#sl")) && !(await p.$$eval("#sl [data-acc]", b => b.map(x => x.closest("li").textContent).join(" "))).includes("Shade structure"));
    const manual = await p.$("#ma, #mc, select[id^=m]");
    ok("classify: terms can be chosen by hand without any suggestion", !!manual);
    await p.check("#ck");
    ok("classify: Keep stores the profile in this browser only", (await p.evaluate(() => Object.keys(localStorage).filter(k => /cs-tx/.test(k)).length)) === 1);
    ok("classify: the reader's words reach no request", !posts.some(x => x.includes(SECRET)));
    ok("classify: no script error", !ownErrs(errs).length, ownErrs(errs).join(" / "));
    await p.emulateMedia({ media: "print" });
    ok("classify: print hides the controls", (await p.$$eval(".noprint", x => x.filter(e => getComputedStyle(e).display !== "none").length)) === 0);
    await ctx.close();
  }

  // 7. Invest: concerns first, no tier, eligibility or certification; Markdown download
  {
    const ctx = await br.newContext({ viewport: { width: 390, height: 844 }, acceptDownloads: true }), p = await ctx.newPage();
    await p.goto(B + "invest/", { waitUntil: "load" });
    const radios = await p.$$("#ff input[type=radio][value=yes]");
    for (const r of radios.slice(0, 3)) await r.check();
    await p.check("#ht"); await p.waitForTimeout(80);
    const t = await p.textContent("#fr");
    ok("invest: a concern is raised first", /Concerns to look at first/.test(t), t.slice(0, 160));
    const plain = t.replace(/Not advice, not a rating, not a tier, not an eligibility or suitability finding and not a certification\./g, "");
    ok("invest: no tier, eligibility, suitability or certification", !/\b(tier [123]|eligible|certified|suitab|compliant)\b/i.test(plain), plain.slice(0, 200));
    ok("invest: says it is a self-assessment", /self-assessment/.test(t));
    const [dl] = await Promise.all([p.waitForEvent("download"), p.click("#fm")]);
    ok("invest: the checklist downloads as Markdown", /\.md$/.test(dl.suggestedFilename()) && /self-assessment/i.test(fs.readFileSync(await dl.path(), "utf8")));
    ok("invest: no official classification is assigned", /No tier is assigned/.test(await p.textContent("#fi")));
    await ctx.close();
  }

  // 8. Gaps: the worksheet builds a question, terms optional, round trip, nothing in totals
  {
    const ctx = await br.newContext({ viewport: { width: 390, height: 844 }, acceptDownloads: true }), p = await ctx.newPage(), errs = [], ext = [], posts = [];
    watch(p, errs, ext, posts);
    await p.goto(B + "gaps/", { waitUntil: "load" });
    await p.fill("#w-population", "market vendors " + SECRET); await p.fill("#w-setting", "covered market");
    await p.fill("#w-measure", "afternoon stall temperature"); await p.fill("#w-outcome", "hours of trading lost");
    await p.waitForTimeout(80);
    const q = await p.textContent("#wq");
    ok("gaps: the worksheet writes the question from the reader's words", /market vendors/.test(q) && /covered market/.test(q) && /stall temperature/.test(q), q);
    ok("gaps: every part stated", /Each part is stated/.test(await p.textContent("#wqm")));
    const opt = await p.$eval("#t-population", s => [...s.options].find(o => o.value) && [...s.options].find(o => o.value).value);
    await p.selectOption("#t-population", opt); await p.waitForTimeout(60);
    ok("gaps: a chosen term links to its page", (await p.$$("#wl a")).length === 1);
    const [dl] = await Promise.all([p.waitForEvent("download"), p.click("#wj")]);
    const file = await dl.path();
    await p.click("#wx");
    ok("gaps: Clear empties the worksheet", (await p.inputValue("#w-population")) === "");
    await p.setInputFiles("#wo", file); await p.waitForTimeout(120);
    ok("gaps: a saved question opens back", (await p.inputValue("#w-population")).includes("market vendors"));
    ok("gaps: the reader's words reach no request or address", !posts.some(x => x.includes(SECRET)) && !p.url().includes(SECRET));
    ok("gaps: no count or total includes the reader's entries", !/\b\d+ (records|gaps|questions)\b/.test(await p.textContent("#wl")));
    ok("gaps: no script error", !ownErrs(errs).length, ownErrs(errs).join(" / "));
    await p.emulateMedia({ media: "print" });
    ok("gaps: print shows the question and hides the controls", (await p.$$eval(".noprint", x => x.filter(e => getComputedStyle(e).display !== "none").length)) === 0 && (await p.isVisible("#wq")));
    await ctx.close();
  }

  // 9. storage blocked
  {
    const ctx = await br.newContext({ viewport: { width: 390, height: 844 } }), p = await ctx.newPage(), errs = [];
    await ctx.addInitScript(() => { Object.defineProperty(window, "localStorage", { get() { throw new Error("blocked"); } }); });
    p.on("pageerror", e => errs.push(e.message));
    for (const u of ["explore/", "classify/", "invest/", "gaps/"]) {
      errs.length = 0;
      await p.goto(B + u, { waitUntil: "load" });
      ok(`${u}: works with storage blocked`, !errs.length && (await p.evaluate(() => (document.querySelector("#app") || document.querySelector("main")).textContent.length)) > 200, errs.join(" / "));
    }
    await p.goto(B + "classify/"); await p.click("#ce").catch(() => {}); await p.check("#ck");
    ok("classify: with storage blocked the page says nothing is kept", /not keeping anything/.test(await p.textContent("main")));
    await ctx.close();
  }

  // 10. without JavaScript
  {
    const ctx = await br.newContext({ viewport: { width: 390, height: 844 }, javaScriptEnabled: false }), p = await ctx.newPage();
    await p.goto(B + "concept/CS-C-000093/");
    ok("a term without JavaScript: its definition and links are on the page", (await p.$$eval("main a[href*='/concept/CS-C-']", x => x.length)) >= 2 && /Heat drives demand for cooling/.test(await p.textContent("main")));
    await p.goto(B + "explore/");
    ok("explore without JavaScript: ways in are links", (await p.$$eval("main a[href]", x => x.length)) > 20);
    await p.goto(B + "invest/");
    ok("invest without JavaScript: the ten questions are listed", (await p.$$eval("noscript", x => x.map(e => e.textContent).join(" "))).length > 200);
    await p.goto(B + "gaps/");
    ok("gaps without JavaScript: a paper worksheet", (await p.$$eval("noscript", x => x.map(e => e.textContent).join(" "))).length > 100);
    await p.goto(B + "downloads/");
    ok("downloads without JavaScript: every file with its SHA-256", (await p.$$eval("main code", x => x.filter(c => /^[0-9a-f]{64}$/.test(c.textContent.trim())).length)) >= 18);
    await ctx.close();
  }
  await br.close();

  console.log(`heat taxonomy UI: ${pass} passed, ${fails.length} failed`);
  if (fails.length) { console.log(fails.map(f => "  FAIL " + f).join("\n")); process.exit(1); }
})().catch(e => { console.log("FAIL heat taxonomy UI: " + e.message); process.exit(1); });
