// Visit counting in a browser, with every request read and none let out. The published address is answered from the files
// here, so the script runs as it does live; the counter is answered here too, so no test ever reaches the real account.
//   1. every page with a menu sends one page view, with its own address and nothing from the address bar
//   2. an action in every part of the site sends its listed name, once, and never what was typed or chosen
//   3. referrers are cut to a site's name, and only listed campaign words pass
//   4. two accounts: the growth record has all of this; the first record has its seven pages and earlier events only, each once,
//      and is told exactly what the growth record is told. While the second has no name, a made-up one stands in for it here
//   5. nothing is sent from a local server, another address, a frame, an automated browser, a hidden page, or for a reader
//      who asked not to be counted; quiet pages send no action
//   node tools/check-visits-ui.js [--report file.json]     report: every page and request, for a release record
"use strict";
const fs = require("fs"), path = require("path"), { execFileSync } = require("child_process");
const { chromium } = require("playwright");
const ROOT = path.join(__dirname, ".."), V = require("./build-visits.js"), ORIGIN = require("./site-origin.js"), S = V.settings("growth-record-test"), SITE = "https://" + S.host, [FIRST, GROWTH] = S.to.map(a => new URL(a.url).host), SCRIPT = V.words(S), SEVEN = S.to[0].pages;
const arg = process.argv.indexOf("--report"), REPORT = arg > -1 ? process.argv[arg + 1] : "", log = { pages: [], actions: [], tests: [] };
let n = 0; const bad = []; const ok = (c, m) => { n++; log.tests.push([!!c, m]); if (!c) bad.push(m); };
const TYPE = { html: "text/html", js: "text/javascript", css: "text/css", json: "application/json", svg: "image/svg+xml", png: "image/png", jpg: "image/jpeg", webp: "image/webp", woff2: "font/woff2", csv: "text/csv", mp4: "video/mp4", txt: "text/plain", md: "text/markdown" };
// a reader's browser: the test browser's own name says "Headless", which is refused (tested below)
const UA = "Mozilla/5.0 (Linux; Android 10; K) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/140.0.0.0 Mobile Safari/537.36";
const SECRET = "ZQSECRET", FIELDS = ["e", "p", "q", "r", "rnd", "s", "t"];

// a page of the published site, answered from the files here; what goes to the counter is kept, anything else is refused
async function world(browser, o = {}) {
  const c = await browser.newContext(Object.assign({ viewport: { width: 1280, height: 900 }, reducedMotion: "reduce", acceptDownloads: true, serviceWorkers: "block", userAgent: o.robot ? undefined : UA }, o.ctx)), sent = []; sent.first = [];
  if (!o.robot) await c.addInitScript(() => Object.defineProperty(Navigator.prototype, "webdriver", { get: () => false }));
  if (o.init) await c.addInitScript(o.init);
  await c.route("**/*", r => {
    const q = r.request(), u = new URL(q.url());
    if (u.host === FIRST || u.host === GROWTH) { (u.host === FIRST ? sent.first : sent).push({ url: q.url(), q: Object.fromEntries(u.searchParams), method: q.method(), body: q.postData(), headers: q.headers(), at: q.frame() && q.frame().url() }); return r.fulfill({ status: 200, contentType: "image/gif", headers: { "access-control-allow-origin": "*" }, body: "" }); }
    if (!(o.hosts || [S.host]).includes(u.hostname)) return r.abort();
    if (o.only && q.resourceType() !== "document" && !/^\/visits\.js/.test(u.pathname)) return r.abort();
    if (u.pathname === "/visits.js") return r.fulfill({ status: 200, contentType: TYPE.js, body: SCRIPT });
    let f = path.join(ROOT, decodeURIComponent(u.pathname)); if (u.pathname.endsWith("/")) f = path.join(f, "index.html");
    if (!f.startsWith(ROOT) || !fs.existsSync(f) || fs.statSync(f).isDirectory()) return r.fulfill({ status: 404, contentType: "text/html", body: fs.readFileSync(path.join(ROOT, "404.html")) });
    return r.fulfill({ status: 200, contentType: TYPE[path.extname(f).slice(1)] || "application/octet-stream", body: fs.readFileSync(f) });
  });
  return { c, sent };
}
const settle = async (p, sent, want = 1) => { for (let i = 0; i < 40 && sent.length < want; i++) await p.waitForTimeout(50); await p.waitForTimeout(80); };
// what every request keeps to, wherever it came from
function clean(x, where) {
  ok(Object.keys(x.q).every(k => FIELDS.includes(k)), `${where}: an unlisted field was sent (${Object.keys(x.q)})`);
  ok(!x.url.includes(SECRET) && !JSON.stringify(x.headers).includes(SECRET) && !x.body, `${where}: typed words or a body were sent`);
  ok(!/[?#]/.test(x.q.p || "?") && !/[?#]/.test(x.q.r || "") && !x.headers.cookie && (!x.headers.referer || x.headers.referer === SITE + "/"), `${where}: a query, a cookie or a full address was sent (p=${x.q.p} r=${x.q.r} referer=${x.headers.referer})`);
}

// the first record: what the growth record was told, for its own pages and earlier events, once each
const EARLIER = V.CONFIG.events.filter(e => e.since === "before").map(e => e.name), earlier = x => EARLIER.some(n => n.endsWith("*") ? x.startsWith(n.slice(0, -1)) : x === n);
const bare = x => new URL(x.url).search;
function firstRecord(sent, page, where) {
  const want = SEVEN.includes(page) ? sent.filter(x => !x.q.e || earlier(x.q.p)).map(bare).sort().join() : "";
  ok(sent.first.map(bare).sort().join() === want, `${where}: the first record was sent ${sent.first.map(x => x.q.p).join(", ") || "nothing"}`); sent.first.forEach(x => clean(x, where));
}

(async () => {
  const b = await chromium.launch();
  try {
    const all = execFileSync("git", ["ls-files", "--cached", "--others", "--exclude-standard", "*.html"], { cwd: ROOT, encoding: "utf8", maxBuffer: 1 << 28 }).split("\n")
      .filter(f => f && !/^(\.|tools\/|research\/|workers\/|docs\/|kg\/|data\/)/.test(f) && fs.existsSync(path.join(ROOT, f)) && /src="\/visits\.js/.test(fs.readFileSync(path.join(ROOT, f), "utf8")));
    // 1. every page, opened with words and a stray tag in its address
    const pages = async () => {
      const queue = all.slice(); ok(queue.length > 1000, `only ${queue.length} pages were found`);
      await Promise.all(Array.from({ length: 5 }, async () => {
        const { c, sent } = await world(b, { only: true, ctx: { javaScriptEnabled: true } }); const p = await c.newPage();
        for (let f; (f = queue.shift());) {
          const lost = f === "404.html", at = "/" + f.replace(/index\.html$/, ""), before = sent.length;
          await p.goto(SITE + (lost ? `/no-such-page-${SECRET}/` : at) + `?q=${SECRET}&fbclid=${SECRET}`, { waitUntil: "load" });
          // wait for this page's own requests before moving on (up to 15 s), so on a busy machine a late one is never credited to the next page; one that never comes still fails
          const old1 = SEVEN.includes(lost ? "/404/" : at) ? 1 : 0;
          for (let i = 0; i < 1500 && (sent.length === before || sent.first.length < old1); i++) await p.waitForTimeout(10);
          const got = sent.slice(before), old = sent.first.splice(0), want = lost ? "/404/" : at;
          ok(got.length === 1 && got[0].q.p === want && !got[0].q.e, `${at}: ${got.length} page views, ${got.map(g => g.q.p)}`);
          got.forEach(g => clean(g, at)); ok(old.length === (SEVEN.includes(want) ? 1 : 0) && old.every(x => x.q.p === want), `${at}: the first record got ${old.length} views`); old.forEach(g => clean(g, at)); log.pages.push([want, got.length, old.length]);
        }
        ok(new Set(sent.map(x => x.q.p)).size === sent.length, "a page was counted twice"); await c.close();
      }));
    };
    // 2. an action in each part of the site. [page, what a reader does, the name expected]
    const click = (sel, o) => async p => { const e = p.locator(sel).first(); await e.waitFor({ state: "attached", timeout: 9000 }); await e.evaluate((x, stay) => { if (stay) x.addEventListener("click", v => v.preventDefault()); for (let d = x.closest("details"); d; d = d.parentElement.closest("details")) if (x.tagName !== "SUMMARY") d.open = true; x.click(); }, !(o && o.go)); };
    const choose = sel => async p => { const e = p.locator(sel).first(); await e.waitFor({ state: "attached", timeout: 9000 }); await e.evaluate(x => { for (let d = x.closest("details"); d; d = d.parentElement.closest("details")) d.open = true; if (x.tagName === "SELECT") x.selectedIndex = 1; else if (x.type === "checkbox") x.checked = !x.checked; else x.value = "ZQSECRET words"; x.dispatchEvent(new Event("input", { bubbles: true })); x.dispatchEvent(new Event("change", { bubbles: true })); }); };
    const ACTS = [
      ["/", click('[data-goatcounter-click="home-map"]'), "home-map"], ["/", click('[data-goatcounter-click="home-story"]'), "home-story"],
      ["/story/", (async p => { const e = p.locator("#map-stage .node--domain").first(); await e.waitFor({ state: "attached", timeout: 9000 }); await e.dispatchEvent("click"); }), "map-topic"],
      ["/story/", async p => { const e = p.locator("#map-stage .node--domain").nth(1); await e.waitFor({ state: "attached", timeout: 9000 }); await e.focus(); await p.keyboard.press("Enter"); }, "map-topic"],
      ["/story/", click("#explore [data-filter]", { go: 1 }), "map-filter"], ["/story/", click("#explore [data-pkg]", { go: 1 }), "map-actions"], ["/story/", click("[data-map-whole]", { go: 1 }), "map-whole"], ["/story/", click("#path-form [type=submit], #path-form button:not([data-act])", { go: 1 }), "map-path"],
      ["/cities/delhi/", click("[data-my-type]", { go: 1 }), "city-save"], ["/cities/delhi/", click("main summary", { go: 1 }), "city-detail"], ["/cities/akola/", click('main a[href^="/solutions/"]'), "city-to-solutions"], ["/cities/akola/", click('main a[href^="/plan/"]'), "city-to-plan"],
      ["/countries/bangladesh/", click("main summary", { go: 1 }), "country-detail"], ["/countries/india/", click('main a[href^="/plan/"]'), "country-to-plan"], ["/atlas/india/", choose("main select"), "atlas-choose"],
      ["/solutions/", choose("#sol-set"), "solutions-filter"], ["/solutions/", click(".sol-types [data-type]:nth-of-type(2)", { go: 1 }), "solutions-type"], ["/solutions/", click(".sol-btn[data-id]", { go: 1 }), "solutions-shortlist"],
      ["/evidence-map/", choose("#evm-filter select"), "evidence-map-filter"], ["/evidence-map/", click('main summary', { go: 1 }), "evidence-map-open"], ["/evidence-map/", click("[data-my-type]", { go: 1 }), "evidence-map-save"], ["/evidence-map/", click("[data-dl]", { go: 1 }), "evidence-map-file"], ["/evidence-map/", click('a[href$="studies.csv"]'), "file-evidence-map/studies.csv"],
      ["/evidence/heat-taxonomy/explore/", choose("#xq"), "taxonomy-search"], ["/evidence/heat-taxonomy/classify/", async p => { await p.fill("#ct", SECRET + " shade"); await click("#cs", { go: 1 })(p); }, "taxonomy-suggest"], ["/evidence/heat-taxonomy/classify/", click("#dj", { go: 1 }), "taxonomy-profile-file"], ["/evidence/heat-taxonomy/downloads/", click('a[href$="concepts.csv"]'), "file-evidence/heat-taxonomy/downloads/concepts.csv"],
      ["/fund/heat-finance-lab/workspace/?case=market", click("#t-capital", { go: 1 }), "finance-lab-tab"], ["/fund/heat-finance-lab/workspace/?case=market", async p => { await click("#t-files", { go: 1 })(p); await click('[data-dl="project.json"]', { go: 1 })(p); }, "finance-lab-file"], ["/fund/heat-finance-lab/workspace/?case=market", click('[data-act="keep"]', { go: 1 }), "finance-lab-keep"],
      ["/plan/", click('[data-plan-example="thane"]', { go: 1 }), "plan-example-thane"], ["/plan/", async p => { await click('[data-plan-example="thane"]', { go: 1 })(p); await click('[data-pl-act="copy"]', { go: 1 })(p); }, "plan-copy"], ["/plan/", async p => { await click('[data-plan-example="thane"]', { go: 1 })(p); await click('[data-pl-act="save"]', { go: 1 })(p); }, "plan-save"], ["/plan/national/", click("#nhs-csv", { go: 1 }), "national-plan-file"],
      ["/practical/", click("[data-pa]", { go: 1 }), "practical-setting"], ["/a-week-in-the-heat/", click("#wk button:last-of-type", { go: 1 }), "heatweek-use"], ["/together/", click("#tg button", { go: 1 }), "together-use"],
      ["/heat-tools/", choose("#ht-form select"), "heat-tools-filter"], ["/heat-tools/", click('[data-ev="pathway_open"]'), "heat-tools-pathway_open"], ["/heat-tools/imd/", click('[data-ev="source_click"]'), "heat-tools-source_click"], ["/heat-tools/imd/", click('[data-ev="plan_click"]'), "heat-tools-plan_click"], ["/heat-tools/?compare=imd,bmd#compare", async () => {}, "heat-tools-comparison_open"],
      ["/opportunities/", choose(".fo-filters select"), "opportunities-filter"], ["/opportunities/", click("main summary", { go: 1 }), "opportunities-detail"], ["/opportunities/", click("[data-save]", { go: 1 }), "opportunities-save"], ["/opportunities/", click("[data-cmp]", { go: 1 }), "opportunities-compare"], ["/opportunities/", click("[data-copy]", { go: 1 }), "opportunities-link"],
      ["/heat-economy/money/", choose("select[data-lf]"), "funding-filter"], ["/heat-economy/money/", click("[data-my-type]", { go: 1 }), "funding-save"],
      ["/signals/", choose("#sg-find select"), "signals-filter"], ["/living-knowledge/", choose(".lk-filters select"), "practices-filter"], ["/living-knowledge/", click("[data-compare]", { go: 1 }), "practices-compare"], ["/heat-network/", choose("#hn-form select"), "heat-network-filter"], ["/heat-network/", click("[data-my-type]", { go: 1 }), "heat-network-save"],
      ["/finance/", click("[data-csn-copy]", { go: 1 }), "cite-copy"], ["/cities/delhi/", click('#dz-sources a[href^="http"], main a[href^="http"]:not([href*="commonshade"])'), "source-open"],
      ["/for-ai/", click('[data-fa-copy="fa-mcp-url"]', { go: 1 }), "ai-address-copy"], ["/for-ai/", click('[data-fa-copy=""]', { go: 1 }), "ai-message-copy"],
      ["/plan/field-check/", click("#fc-print", { go: 1 }), "field-check-print"],
      ["/solutions/", async p => { await click("[data-cs-share]", { go: 1 })(p); await click(".cs-shd a[href*='wa.me'], .cs-shd [data-do='whatsapp']")(p); }, "share-whatsapp"], ["/solutions/", async p => { await p.fill("#sol-q", SECRET + " clinic"); await p.waitForTimeout(500); await click("[data-csn-copy]", { go: 1 })(p); }, "cite-copy"]
    ];
    const actions = async () => {
      const queue = ACTS.slice();
      await Promise.all(Array.from({ length: 4 }, async () => {
        for (let a; (a = queue.shift());) {
          const [u, go, want] = a, { c, sent } = await world(b, { init: () => { window.print = () => {}; } }), p = await c.newPage();
          try {
            await p.goto(SITE + u, { waitUntil: "load" }); await settle(p, sent); await p.waitForTimeout(150); await go(p); if (want) await go(p).catch(() => {}); await settle(p, sent, 2);
            const ev = sent.filter(x => x.q.e), page = u.replace(/[?#].*/, ""), views = sent.filter(x => !x.q.e && x.q.p === page);
            ok(views.length === 1, `${u}: ${views.length} page views after an action`); log.actions.push([u, want, ev.map(x => x.q.p), sent.first.filter(x => x.q.e).map(x => x.q.p)]);
            if (want) ok(ev.filter(x => x.q.p === want).length === 1, `${u}: "${want}" was sent ${ev.filter(x => x.q.p === want).length} times when used twice (sent: ${ev.map(x => x.q.p).join(", ") || "nothing"})`);
            ev.forEach(x => ok(!x.q.q && x.q.t === x.q.p, `${u}: an event carries more than its name`)); sent.forEach(x => clean(x, u)); firstRecord(sent, page, u);
          } catch (e) { ok(false, `${u} (${want}): ${String(e.message).split("\n")[0]}`); }
          await c.close();
        }
      }));
    };
    // 3 and 4. where a visit came from, and when nothing is said
    const from = async () => {
      const one = async (o, u, go) => { const { c, sent } = await world(b, o), p = await c.newPage(); await p.goto(u, { waitUntil: "load", referer: o.referer }); if (go) await go(p, c); await settle(p, sent, o.none ? 1e3 : 1).catch(() => {}); await c.close(); return sent; };
      const none = async (o, u, m, go) => { const s = await one(Object.assign({ only: true }, o), u, async p => { if (go) await go(p); await p.waitForTimeout(500); await p.evaluate(() => window.goatcounter && window.goatcounter.count({ path: "plan-print", event: true })); await p.waitForTimeout(200); }); ok(!s.length && !s.first.length, `${m}: ${s.length + s.first.length} requests were sent`); };
      await Promise.all([
        ...[["https://www.facebook.com/groups/x?story=" + SECRET, "https://www.facebook.com/", "?utm_source=facebook&utm_campaign=launch-2027-01"], ["https://l.instagram.com/?u=" + SECRET, "https://l.instagram.com/", "?utm_source=ig"], ["https://www.linkedin.com/feed/", "https://www.linkedin.com/", "?utm_source=linkedin&utm_campaign=finance"], ["https://www.youtube.com/watch?v=" + SECRET, "https://www.youtube.com/", "?utm_source=youtube&utm_campaign=films"],
          ["", "", "?utm_source=whatsapp&utm_campaign=launch"], ["https://www.google.com/search?q=" + SECRET, "https://www.google.com/", ""], ["https://www.bing.com/search?q=" + SECRET, "https://www.bing.com/", ""], ["https://partner.example.org/news/" + SECRET, "https://partner.example.org/", "?utm_source=partner&utm_campaign=evidence"], ["https://mail.example.org/u/" + SECRET, "https://mail.example.org/", "?utm_source=newsletter&utm_campaign=signals-2027-02&mc_eid=" + SECRET]]
          .map(async ([ref, want, q]) => { const s = await one({ only: true, init: `Object.defineProperty(document,"referrer",{get:()=>${JSON.stringify(ref)}})` }, SITE + "/solutions/" + (q || "?") + "&utm_medium=" + SECRET + "&utm_term=" + SECRET);
            const x = s[0] || { q: {}, url: SECRET, headers: {} }, src = (q.match(/utm_source=(\w+)/) || [, ""])[1].replace(/^ig$/, "instagram"), camp = (q.match(/utm_campaign=([\w-]+)/) || [, ""])[1];
            ok(s.length === 1 && (x.q.r || "") === want && (x.q.q || "") === [src && "utm_source=" + src, camp && "utm_campaign=" + camp].filter(Boolean).join("&"), `from "${ref.slice(0, 40)}" with "${q}": r=${x.q.r} q=${x.q.q}`); clean(x, "from " + ref.slice(0, 30)); }),
        // typed words in the address of the page before, by the browser's own referrer
        (async () => { const { c, sent } = await world(b, { only: true }), p = await c.newPage(); await p.goto(SITE + "/solutions/?q=" + SECRET); await settle(p, sent); await p.evaluate(() => { const a = document.createElement("a"); a.href = "/plan/"; document.body.appendChild(a); a.click(); }); await p.waitForURL("**/plan/"); await settle(p, sent, 2); firstRecord(Object.assign(sent.slice(1), { first: sent.first }), "/plan/", "from a search to the plan"); ok(sent.length === 2 && sent[1].q.p === "/plan/" && sent[1].q.r === SITE + "/", "the page before is told by more than the site's name: " + (sent[1] && sent[1].q.r)); sent.forEach(x => clean(x, "after a search")); await c.close(); })(),
        none({ robot: 1 }, SITE + "/plan/", "an automated browser"), none({ robot: 1, ctx: { userAgent: UA } }, SITE + "/plan/", "a browser driven by a script"), none({ ctx: { userAgent: UA.replace("Chrome/", "HeadlessChrome/") } }, SITE + "/plan/", "a browser with no window"), none({ init: () => Object.defineProperty(Navigator.prototype, "globalPrivacyControl", { get: () => true }) }, SITE + "/plan/", "Global Privacy Control"), none({ init: () => Object.defineProperty(Navigator.prototype, "doNotTrack", { get: () => "1" }) }, SITE + "/plan/", "Do Not Track"),
        none({ init: () => localStorage.setItem("skipgc", "t") }, SITE + "/plan/", "a browser that opted out"), none({ hosts: [ORIGIN.ID_HOST] }, ORIGIN.ID + "/plan/", "the earlier address"), none({ hosts: ["localhost"] }, "http://localhost:8765/plan/", "a local server"), none({ hosts: ["preview.example.org"] }, "https://preview.example.org/plan/", "a preview"), none({}, "http://" + S.host + "/plan/", "the address without https"),
        none({ init: () => { Object.defineProperty(Document.prototype, "visibilityState", { get: () => "hidden" }); } }, SITE + "/plan/", "a page not yet looked at", p => p.evaluate(() => { window.goatcounter = null; })),
        (async () => { const { c, sent } = await world(b, { hosts: [S.host, "frame.example.org"] }), p = await c.newPage(); await p.route("https://frame.example.org/", r => r.fulfill({ contentType: "text/html", body: `<iframe src="${SITE}/cite/"></iframe>` })); await p.goto("https://frame.example.org/", { waitUntil: "load" }); await p.waitForTimeout(500); ok(!sent.length, "a page inside another site's frame was counted"); await c.close(); })(),
        // Back to a page kept in memory, and a second look at the tab, are not new views
        (async () => { const { c, sent } = await world(b, { only: true }), p = await c.newPage(); await p.goto(SITE + "/cite/"); await settle(p, sent); await p.evaluate(() => { document.dispatchEvent(new Event("visibilitychange")); history.pushState({}, "", "?q=ZQSECRET"); document.dispatchEvent(new Event("visibilitychange")); }); await p.waitForTimeout(300); ok(sent.length === 1, `one opened page sent ${sent.length} views`); await c.close(); })(),
        // the reader's own switch on /privacy/, and its way back
        (async () => { const { c, sent } = await world(b, {}), p = await c.newPage(); await p.goto(SITE + "/privacy/", { waitUntil: "load" }); await settle(p, sent); const btn = p.locator("#count-choice button"); ok(await btn.isVisible() && sent.length === 1, "/privacy/ has no switch"); await btn.click(); ok(/not counted/.test(await p.innerText("#count-choice [role=status]")) && await btn.getAttribute("aria-pressed") === "true", "the switch does not say what it did"); await p.goto(SITE + "/cite/", { waitUntil: "load" }); await p.waitForTimeout(400); ok(sent.length === 1, "a reader who opted out was counted"); await p.goto(SITE + "/privacy/", { waitUntil: "load" }); await btn.click(); await p.goto(SITE + "/cite/", { waitUntil: "load" }); await settle(p, sent, 2); ok(sent.length === 2, "the switch cannot be turned back"); await c.close(); })(),
        // quiet pages: the visit counts, nothing pressed does
        ...S.quiet.map(async q => { const { c, sent } = await world(b, {}), p = await c.newPage(); await p.goto(SITE + q, { waitUntil: "load" }); await settle(p, sent); await p.waitForTimeout(400); await p.evaluate(() => { [...document.querySelectorAll("main button, main summary, [data-csn-copy], main select")].slice(0, 25).forEach(e => { try { e.tagName === "SELECT" ? e.dispatchEvent(new Event("change", { bubbles: true })) : e.click(); } catch (x) {} }); window.goatcounter.count({ path: "plan-print", event: true }); }).catch(() => {}); await p.waitForTimeout(400); ok(sent.length === 1 && sent[0].q.p === q, `${q}: ${sent.map(x => x.q.p)} sent; only the visit may be`); await c.close(); })
      ]);
      // the counter refused, or down: pages and their tools go on
      const { c } = await world(b, {}), p = await c.newPage(), errs = []; await p.route("https://*.goatcounter.com/**", r => r.abort()); p.on("pageerror", e => errs.push(String(e))); await p.goto(SITE + "/solutions/", { waitUntil: "load" }); await p.waitForTimeout(500); await p.fill("#sol-q", "shade"); await p.waitForTimeout(500);
      ok(!errs.length && await p.locator("#sol-list .sol-btn[data-id]:visible").count() > 0, "with the counter blocked the library stops working: " + errs[0]); await c.close();
    };
    const t = Date.now(); await Promise.all([pages(), actions(), from()]);
    if (REPORT) fs.writeFileSync(REPORT, JSON.stringify(log));
    if (bad.length) { console.error("Visit counting in a browser failed:"); [...new Set(bad)].slice(0, 40).forEach(m => console.error("  - " + m)); process.exitCode = 1; }
    else console.log(`visit counting in a browser passed: ${n} assertions in ${Math.round((Date.now() - t) / 1000)} s; ${log.pages.length} pages each sent one view to the growth record and seven to the first, ${ACTS.length} actions tried, nothing typed or chosen sent, no request left this machine`);
  } finally { await b.close(); }
})().catch(e => { console.error(e); process.exit(1); });
