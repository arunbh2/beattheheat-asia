// Common Shade: the private taxonomy preview (Phase 6.0, Prompt 05) in a browser. It rebuilds the git-ignored preview
// (research/taxonomy-preview/p05/) and opens it from the local server on port 8765. It checks: six window sizes with
// no script error, no sideways scroll and no request leaving this machine; 320px with text at 200%; no motion under
// reduced motion; the pages with storage blocked and without JavaScript; print hiding the controls; Classify by
// keyboard, with the kit's example giving possible terms and the reader's words never reaching the address, storage
// or any request until Keep is chosen; JSON export and import round trip, and a stranger's file refused; the gaps
// table opening a cell's records, its share link holding filters only and reading back; the investment questions
// raising a concern first; release pages holding nothing fictional; the workbench approving nothing. Then it scans
// what Pages serves (tracked pages outside research/ and data/, the search index, sitemaps, llms files, open data,
// the API bundle source) for anything from the preview or the drafts.
// Run: node tools/check-taxonomy-preview-ui.js  (needs the server: python3 -m http.server 8765 --bind 127.0.0.1)
"use strict";
const fs = require("fs"), path = require("path"), cp = require("child_process");
const ROOT = path.join(__dirname, "..");
const T = require("./taxonomy/lib.js").load();
if (T.config.integration !== false) { console.log("taxonomy preview UI: integration is on, so the private preview is not built; nothing to check"); process.exit(0); }
cp.execFileSync("node", [path.join(__dirname, "taxonomy", "preview-05.js")], { cwd: ROOT, stdio: "ignore" });
let chromium; try { ({ chromium } = require("playwright")); } catch (e) { console.log("FAIL taxonomy preview UI: Playwright is not available (run with NODE_PATH set to the global modules)"); process.exit(1); }
const B = "http://127.0.0.1:8765/research/taxonomy-preview/p05/";
const fails = []; let pass = 0;
const ok = (name, cond, why) => { if (cond) pass++; else fails.push(name + (why ? `: ${why}` : "")); };
const PAGES = ["index.html", "release/index.html", "release/explore/index.html", "release/explore/f/T04.html", "release/explore/c/CS-C-000112.html",
  "release/classify/index.html", "release/invest/index.html", "release/gaps/index.html", "dev/index.html", "dev/explore/c/CS-C-000112.html",
  "dev/classify/index.html", "dev/invest/index.html", "dev/gaps/index.html", "workbench/index.html"];
const SIZES = [[1440, 900], [1280, 800], [1024, 768], [768, 1024], [390, 844], [360, 800]];
const SECRET = "Zq7privatewords";

(async () => {
  const br = await chromium.launch();
  const watch = (p, errs, ext, posts) => {
    p.on("pageerror", e => errs.push(e.message));
    p.on("console", m => { if (m.type() === "error") errs.push(m.text()); });
    p.on("request", r => { const u = r.url(); if (!/^(http:\/\/127\.0\.0\.1:8765\/|blob:|data:)/.test(u)) ext.push(u); posts.push(u + " " + (r.postData() || "")); });
  };

  // 1. six sizes: no error, no sideways scroll, nothing leaves the machine
  for (const [w, h] of SIZES) {
    const ctx = await br.newContext({ viewport: { width: w, height: h } }), p = await ctx.newPage(), errs = [], ext = [], posts = [];
    watch(p, errs, ext, posts);
    for (const u of PAGES) {
      errs.length = 0;
      const r = await p.goto(B + u, { waitUntil: "load" });
      ok(`${u} at ${w}: opens`, r && r.ok(), r && r.status());
      ok(`${u} at ${w}: no script error`, !errs.length, errs.join(" / "));
      const ov = await p.evaluate(() => document.documentElement.scrollWidth - innerWidth);
      ok(`${u} at ${w}: no sideways scroll`, ov <= 1, ov + "px");
    }
    ok(`at ${w}: no request leaves this machine`, !ext.length, [...new Set(ext)].join(", "));
    await ctx.close();
  }

  // 2. 320px with text at 200%
  {
    const ctx = await br.newContext({ viewport: { width: 320, height: 700 } }), p = await ctx.newPage();
    for (const u of PAGES) {
      await p.goto(B + u, { waitUntil: "load" });
      await p.addStyleTag({ content: "html{font-size:200% !important}" });
      const ov = await p.evaluate(() => document.documentElement.scrollWidth - innerWidth);
      ok(`${u} at 320px, text 200%: no sideways scroll`, ov <= 1, ov + "px");
    }
    await ctx.close();
  }

  // 2b. the workbench at 320 and 390px, text at 200%, with the longest ids and hashes and an injected worst case (05B, D-0045)
  for (const w of [320, 390]) {
    const ctx = await br.newContext({ viewport: { width: w, height: 800 } }), p = await ctx.newPage();
    await p.goto(B + "workbench/index.html", { waitUntil: "load" });
    await p.addStyleTag({ content: "html{font-size:200% !important}" });
    await p.evaluate(() => { const c = document.querySelector("[data-route]"); const x = c.cloneNode(true); x.id = "worst"; x.querySelector("h3, h2, strong").textContent = "assignment:slice-99/" + "CS-C-000093".repeat(6) + "/" + "f".repeat(64); x.appendChild(Object.assign(document.createElement("code"), { textContent: "sha256:" + "0123456789abcdef".repeat(8) })); c.parentNode.insertBefore(x, c); });
    const r = await p.evaluate(() => ({ ov: document.documentElement.scrollWidth - innerWidth, wide: [...document.querySelectorAll("main *")].filter(e => { const b = e.getBoundingClientRect(); return b.width && b.right > innerWidth + 1 && !e.closest("[role=region]"); }).slice(0, 3).map(e => e.tagName + "." + e.className) }));
    ok(`workbench at ${w}px, text 200%, long ids: no sideways scroll and nothing past the edge`, r.ov <= 1 && !r.wide.length, r.ov + "px " + r.wide.join(", "));
    await ctx.close();
  }

  // 3. reduced motion: nothing animates
  {
    const ctx = await br.newContext({ viewport: { width: 390, height: 844 }, reducedMotion: "reduce" }), p = await ctx.newPage();
    for (const u of ["dev/classify/index.html", "dev/gaps/index.html", "workbench/index.html"]) {
      await p.goto(B + u, { waitUntil: "load" });
      if (u.includes("classify")) await p.click("#ce");
      const n = await p.evaluate(() => document.getAnimations().filter(a => a.playState === "running").length);
      ok(`${u}: nothing animates under reduced motion`, n === 0, n + " running");
    }
    await ctx.close();
  }

  // 4. Classify: keyboard, the example, privacy, export and import, a stranger's file
  {
    const ctx = await br.newContext({ viewport: { width: 390, height: 844 }, acceptDownloads: true }), p = await ctx.newPage(), errs = [], ext = [], posts = [];
    watch(p, errs, ext, posts);
    await p.goto(B + "dev/classify/index.html", { waitUntil: "load" });
    let reached = false;
    for (let i = 0; i < 40 && !reached; i++) { await p.keyboard.press("Tab"); reached = await p.evaluate(() => document.activeElement && document.activeElement.id === "ct"); }
    ok("classify: the project name is reached by keyboard", reached);
    await p.keyboard.type("Market shade " + SECRET);
    await p.focus("#cx"); await p.keyboard.type("A municipality is considering shaded stalls and shared water points in three markets. " + SECRET);
    await p.focus("#cs"); await p.keyboard.press("Enter"); await p.waitForTimeout(100);
    const words = await p.$$eval("#sl li strong", x => x.map(y => y.textContent));
    ok("classify: the kit's example gives possible terms from shared words", ["municipality", "shaded", "water", "markets"].every(w => words.some(t => t.includes(w))), words.join(" | "));
    ok("classify: possible terms are labelled as not a match", /not a match/i.test(await p.textContent("#sl")));
    ok("classify: no people or circumstances are proposed from the words", !(await p.$$eval("#sl [data-pacc]", b => b.map(x => x.closest("li").textContent).join(" "))).match(/Women|Informal workers|Older persons|Low-income/));
    await p.click("[data-pacc]"); await p.waitForTimeout(50);
    ok("classify: a chosen term records the reader's word", /municipality|shaded|water|markets/.test(await p.textContent("#app")));
    ok("classify: nothing is kept before Keep is chosen", (await p.evaluate(() => { try { return Object.keys(localStorage).filter(k => /cs-tx/.test(k)).length; } catch (e) { return -1; } })) === 0);
    ok("classify: the reader's words stay out of the address", !p.url().includes(SECRET));
    const [dl] = await Promise.all([p.waitForEvent("download"), p.click("#dj")]);
    const file = await dl.path(), name = dl.suggestedFilename(), json = fs.readFileSync(file, "utf8");
    ok("classify: the JSON file is versioned and named without the reader's words", /\.json$/.test(name) && !name.includes(SECRET) && /"version"/.test(json), name);
    const [dl2] = await Promise.all([p.waitForEvent("download"), p.click("#dc")]);
    const csv = fs.readFileSync(await dl2.path(), "utf8");
    ok("classify: the CSV guards against formulas", !/^[=+\-@]/m.test(csv.split("\n").map(l => l.split(",").map(c => c.replace(/^"/, "")).join("\n")).join("\n")), "a cell starts with = + - or @");
    await p.click("#dx");
    ok("classify: Clear empties the profile", (await p.inputValue("#ct")) === "");
    await p.setInputFiles("#di", file); await p.waitForTimeout(100);
    ok("classify: a saved profile opens back with its name", (await p.inputValue("#ct")).includes("Market shade"));
    const bad = path.join(path.dirname(file), "stranger.json"); fs.writeFileSync(bad, JSON.stringify({ hello: "<img src=x onerror=alert(1)>" }));
    await p.setInputFiles("#di", bad); await p.waitForTimeout(100);
    ok("classify: a stranger's file is refused with a reason", (await p.textContent("#dm")).trim().length > 0 && (await p.inputValue("#ct")).includes("Market shade"));
    ok("classify: no injected markup ran", !(await p.$("img[src=x]")));
    await p.check("#ck");
    ok("classify: Keep stores the profile in this browser only", (await p.evaluate(() => Object.keys(localStorage).filter(k => /cs-tx/.test(k)).length)) === 1);
    ok("classify: the reader's words reach no request", !posts.some(x => x.includes(SECRET)));
    ok("classify: no script error", !errs.length, errs.join(" / "));
    await p.emulateMedia({ media: "print" });
    ok("classify: print hides the controls", (await p.$$eval(".noprint", x => x.filter(e => getComputedStyle(e).display !== "none").length)) === 0);
    await ctx.close();
  }

  // 4b. What the reader's sentence says (D-0049): the reproduced negation, a clarification, a contradiction
  {
    const ctx = await br.newContext({ viewport: { width: 390, height: 844 } }), p = await ctx.newPage(), errs = [], ext = [], posts = [];
    watch(p, errs, ext, posts);
    await p.goto(B + "release/classify/index.html", { waitUntil: "load" });
    await p.fill("#ct", "No cool roofs or air conditioning");
    await p.fill("#cx", "This project does not provide cash transfers or shade structures.");
    await p.click("#cs"); await p.waitForTimeout(100);
    const accs = await p.$$eval("#sl [data-acc]", b => b.map(x => x.closest("li").textContent).join(" | "));
    ok("classify 05B: the reproduced case offers no positive shade structure or cool roof", !/Shade structure|Cool roof/.test(accs), accs);
    const sl = await p.textContent("#sl");
    ok("classify 05B: the denied terms are shown to clarify, with the whole clause", /To clarify/.test(sl) && /does not provide cash transfers or shade structures/.test(sl) && /No cool roofs or air conditioning/.test(sl), sl.slice(0, 300));
    await p.fill("#ct", "Market shade"); await p.fill("#cx", "The project built shade structures in three markets.");
    await p.click("#cs"); await p.waitForTimeout(100);
    const one = await p.$$eval("#sl [data-acc]", b => b.map(x => x.closest("li").textContent));
    ok("classify 05B: a positive control still suggests the term, as delivered", one.some(t => /Shade structure/.test(t) && /in place or delivered/.test(t)), one.join(" | "));
    const i = one.findIndex(t => /Shade structure/.test(t));
    await p.click("#sl [data-acc=\"" + i + "\"]"); await p.waitForTimeout(50);
    await p.fill("#cx", "This project does not provide shade structures."); await p.click("#cs"); await p.waitForTimeout(100);
    const fc = await p.textContent("#fc");
    ok("classify 05B: a kept choice the words now deny is surfaced, and kept", /your words and your choices differ/.test(fc) && /Shade structure/.test(fc) && /kept as they are/.test(fc), fc.slice(0, 200));
    ok("classify 05B: no script error and nothing sent", !errs.length && !ext.length, errs.concat(ext).join(" / "));
    await ctx.close();
  }

  // 4c. Explore: the loan-book question states the gap and offers senses, never a lending term or people as a match (D-0050)
  {
    const ctx = await br.newContext({ viewport: { width: 390, height: 844 } }), p = await ctx.newPage(), errs = [], ext = [], posts = [];
    watch(p, errs, ext, posts);
    await p.goto(B + "release/explore/index.html", { waitUntil: "load" });
    await p.fill("#xq", "physical climate risk exposure of a loan book"); await p.waitForTimeout(150);
    const hits = await p.$$eval("#xr > ul:first-child li a", x => x.map(a => a.textContent));
    ok("explore 05B: the loan-book question lists no match", !hits.length, hits.join(" | "));
    const gap = await p.textContent("#xr");
    ok("explore 05B: the gap is stated, with senses to choose and related terms marked as not a match", /Not in the vocabulary yet/.test(gap) && /Did you mean/.test(gap) && /Heat-exposed workers/.test(gap) && /Concessional loan/.test(gap) && /Related terms, not a match/.test(gap), gap.slice(0, 300));
    await p.fill("#xq", "construction workers exposed to heat"); await p.waitForTimeout(150);
    const w = await p.$$eval("#xr > ul:first-child li a", x => x.map(a => a.textContent));
    ok("explore 05B: construction workers still find workers and construction sites", w.includes("Heat-exposed workers") && w.includes("Construction site") && !(await p.$("#xgap")), w.join(" | "));
    ok("explore 05B: no script error and nothing sent", !errs.length && !ext.length, errs.concat(ext).join(" / "));
    await ctx.close();
  }

  // 5. storage blocked: every experience still works and says nothing is kept
  {
    const ctx = await br.newContext({ viewport: { width: 390, height: 844 } }), p = await ctx.newPage(), errs = [];
    await ctx.addInitScript(() => { Object.defineProperty(window, "localStorage", { get() { throw new Error("blocked"); } }); });
    p.on("pageerror", e => errs.push(e.message));
    for (const u of ["dev/classify/index.html", "dev/invest/index.html", "dev/gaps/index.html", "workbench/index.html"]) {
      await p.goto(B + u, { waitUntil: "load" });
      ok(`${u}: works with storage blocked`, !errs.length && (await p.evaluate(() => (document.querySelector("#app") || document.body).textContent.length)) > 200, errs.join(" / "));
    }
    await p.goto(B + "dev/classify/index.html"); await p.click("#ce"); await p.check("#ck");
    ok("classify: with storage blocked the page says nothing is kept", /not keeping anything/.test(await p.textContent("#app")));
    await ctx.close();
  }

  // 6. without JavaScript
  {
    const ctx = await br.newContext({ viewport: { width: 390, height: 844 }, javaScriptEnabled: false }), p = await ctx.newPage();
    await p.goto(B + "dev/explore/c/CS-C-000112.html");
    ok("explore without JavaScript: the eleven questions are on the page", (await p.$$eval("h3[id^=q-]", x => x.length)) === 11);
    await p.goto(B + "release/explore/index.html");
    ok("explore without JavaScript: the ways in and A to Z are links", (await p.$$eval("main a[href]", x => x.length)) > 50);
    await p.goto(B + "dev/gaps/index.html");
    ok("gaps without JavaScript: a table with its denominator", !!(await p.$("table")) && /records/i.test(await p.textContent("main")));
    await p.goto(B + "release/invest/index.html");
    ok("invest without JavaScript: the ten questions are listed", (await p.$$eval("noscript", x => x.map(e => e.textContent).join(" "))).length > 200 || (await p.$$eval("main li", x => x.length)) >= 10);
    await p.goto(B + "release/classify/index.html");
    ok("classify without JavaScript: the page says what it needs", /JavaScript/i.test(await p.textContent("main")));
    await ctx.close();
  }

  // 7. gaps: a cell opens its records, focus moves there, the share link holds filters only and reads back
  {
    const ctx = await br.newContext({ viewport: { width: 1280, height: 800 } }), p = await ctx.newPage();
    await p.goto(B + "dev/gaps/index.html");
    await p.focus("button.cell"); await p.keyboard.press("Enter"); await p.waitForTimeout(50);
    ok("gaps: a cell opens by keyboard and focus moves to its records", (await p.evaluate(() => { const d = document.querySelector("#gd"); return d.contains(document.activeElement) || document.activeElement === d; })) && (await p.textContent("#gd")).length > 20);
    await p.selectOption('#gf select[name="a"]', "T09"); await p.waitForTimeout(50);
    ok("gaps: the address holds the view only", /^#a=T09&b=T04/.test(new URL(p.url()).hash), p.url());
    await p.goto(B + "dev/gaps/index.html#a=T04&b=T09&x=1"); await p.reload();
    ok("gaps: a shared view reads back", (await p.$eval('#gf select[name="a"]', s => s.value)) === "T04" && (await p.$eval('#gf input[name="x"]', c => c.checked)));
    ok("gaps: no row is ranked by count", !(await p.textContent("#gt")).match(/\b(rank|top|worst|best)\b/i));
    await ctx.close();
  }

  // 8. invest: a concern leads, no verdict
  {
    const ctx = await br.newContext({ viewport: { width: 390, height: 844 } }), p = await ctx.newPage();
    await p.goto(B + "dev/invest/index.html");
    await p.check("input[name=q1][value=yes]"); await p.check("input[name=q3][value=yes]"); await p.check("input[name=q8][value=yes]"); await p.waitForTimeout(50);
    const t = await p.textContent("#fr");
    ok("invest: a possible harm is raised first", /maladaptation/i.test(t), t.slice(0, 160));
    ok("invest: no eligibility verdict, rating or certification", !/\b(eligible|certified|compliant|approved|tier [123])\b/i.test(t.replace(/not an? (eligibility|certification)[^.]*\./gi, "").replace(/no eligibility[^.]*\./gi, "")), t.slice(0, 200));
    await ctx.close();
  }

  // 9. release pages hold nothing fictional; the workbench approves nothing
  {
    const ctx = await br.newContext({ viewport: { width: 1280, height: 800 } }), p = await ctx.newPage();
    for (const u of PAGES.filter(u => u.startsWith("release/"))) {
      await p.goto(B + u);
      const txt = await p.content();
      ok(`${u}: nothing fictional or drafted on a release page`, !/fiction:|Fictional finding|ev4a-|rb4a-|cmp-|fmap:/.test(txt));
    }
    await p.goto(B + "workbench/index.html");
    const wt = await p.textContent("main");
    ok("workbench: says it approves nothing", /approves nothing/i.test(wt));
    ok("workbench: lists the items waiting on a person", (await p.$$eval("[data-item], article, .wb", x => x.length)) >= 100);
    ok("workbench: keeps no notes before it is asked", (await p.evaluate(() => Object.keys(localStorage).length)) === 0);
    await ctx.close();
  }
  await br.close();

  // 10. what Pages serves holds nothing from the preview or the drafts
  const tracked = cp.execFileSync("git", ["ls-files"], { cwd: ROOT, encoding: "utf8" }).split("\n").filter(Boolean);
  const served = tracked.filter(f => (/\.html$/.test(f) && !/^(research|data|docs|briefs|tools|workers)\//.test(f)) ||
    /^(search-index\.json|sitemap\.(xml|json)|llms(-full)?\.txt|for-ai\.(json|txt)|openapi\.json|agents\.txt)$/.test(f) || /^data\/static\//.test(f));
  const PAT = /fiction:|synthetic-05|taxonomy-preview|ev4a-\d|rb4a-|\bP-A0\d|fmap:|"reviewRef"|cs-tx-/;
  // Prompt 06: the working edition (/evidence/heat-taxonomy/) is published on purpose; check-heat-taxonomy.js scans it with the
  // full list of draft and held ids, so here its folder is set aside and the ids it publishes are not drafts
  const R6 = require("./taxonomy/release-06.js"), cfg6 = R6.config();
  const PUB = new Set(cfg6.open ? R6.publicSnapshot(T, cfg6).snap.concepts.map(c => c.id) : []);
  const EDITION = /^evidence\/heat-taxonomy\//;
  const draftIds = t => (t.match(/CS-C-\d{6}/g) || []).some(id => !PUB.has(id));
  const hits = served.filter(f => !EDITION.test(f)).filter(f => { try { return PAT.test(fs.readFileSync(path.join(ROOT, f), "utf8")); } catch (e) { return false; } });
  ok(`served files (${served.length}): nothing from the preview or the drafts`, !hits.length, hits.slice(0, 5).join(", "));
  // 05B (D-0045): every file Pages would serve, not only pages: scripts, data, feeds, sitemaps, llms files, Markdown twins,
  // calendars and archives (each zip, xlsx, docx and pptx entry inflated and read). Source code (tools/, scripts/), the
  // architecture notes (docs/) and research working files are served as raw files by design (CLAUDE.md: research is
  // published as files) and are reported apart; no reader file may hold or link to them.
  {
    const zlib = require("zlib");
    const cfg0 = fs.readFileSync(path.join(ROOT, "_config.yml"), "utf8"), exl = [...cfg0.matchAll(/^\s*-\s*(\S+)/gm)].map(m => m[1].replace(/\/$/, ""));
    const all = tracked.filter(f => !f.split("/").some(x => /^[._]/.test(x) && x !== ".well-known") && !exl.some(e => f === e || f.startsWith(e + "/")));
    const dev = f => /^(tools|scripts|docs|research|briefs|kg)\//.test(f) || /^[A-Z-]+\.md$|^PHASE-/.test(f);
    const unzip = b => { const out = []; let i = 0; while (i < b.length - 30 && b.readUInt32LE(i) === 0x04034b50) { const m = b.readUInt16LE(i + 8), cs = b.readUInt32LE(i + 18), nl = b.readUInt16LE(i + 26), xl = b.readUInt16LE(i + 28), name = b.slice(i + 30, i + 30 + nl).toString(), d = b.slice(i + 30 + nl + xl, i + 30 + nl + xl + cs); let t = ""; try { t = m === 8 ? zlib.inflateRawSync(d).toString("utf8") : m === 0 ? d.toString("utf8") : ""; } catch (e) { t = ""; } out.push(name + "\n" + t); i += 30 + nl + xl + cs; } return out; };
    const PAT2r = /fiction:|synthetic-05|taxonomy-preview|ev4a-\d|rb4a-|\bP-A0\d|fmap:|"reviewRef"|cs-tx-|data\/taxonomy\/|heat-taxonomy\/(approvals|concepts|eval)/;
    const PAT2 = { test: t => PAT2r.test(t) || draftIds(t) };
    const reader = all.filter(f => !dev(f) && !EDITION.test(f) && !/\.(mp4|webm|jpg|png|webp|woff2|ttf|pdf|gif|ico)$/i.test(f));
    let entries = 0; const bad = [];
    for (const f of reader) { const b = fs.readFileSync(path.join(ROOT, f)); const parts = /\.(zip|xlsx|docx|pptx)$/i.test(f) ? unzip(b) : [b.toString("utf8")]; entries += parts.length; if (parts.some(t => PAT2.test(t))) bad.push(f); }
    ok(`every reader file Pages serves (${reader.length} files, ${entries} entries read, archives inflated): nothing from the taxonomy drafts or preview`, !bad.length, bad.slice(0, 5).join(", "));
    const devHits = all.filter(f => dev(f) && !/\.(mp4|webm|jpg|png|webp|woff2|ttf|pdf|zip|xlsx|docx|pptx)$/i.test(f) && PAT2.test(fs.readFileSync(path.join(ROOT, f), "utf8")));
    console.log(`  note: ${devHits.length} developer files (source, architecture notes, research working files) name taxonomy drafts; Pages serves them as raw files, unlinked: ${[...new Set(devHits.map(f => f.split("/").slice(0, 2).join("/")))].join(", ")}`);
  }
  const cfg = fs.readFileSync(path.join(ROOT, "_config.yml"), "utf8"), gi = fs.readFileSync(path.join(ROOT, ".gitignore"), "utf8");
  ok("the preview folder is git-ignored and the taxonomy data is kept off Pages", /research\/taxonomy-preview\//.test(gi) && /-\s*data\/taxonomy\b/.test(cfg));

  console.log(`taxonomy preview UI: ${pass} passed, ${fails.length} failed`);
  if (fails.length) { console.log(fails.map(f => "  FAIL " + f).join("\n")); process.exit(1); }
})().catch(e => { console.log("FAIL taxonomy preview UI: " + e.message); process.exit(1); });
