// Common Shade: the homepage's opening in a real browser (Phase 5A, December 2026). Every saved item here is synthetic.
//   1. 390 x 844, a new reader with the ordinary notice: the My Common Shade link, the title, the question, the whole
//      map, its orange action and the three named consequences sit inside the first screen, each unobscured (the element
//      under its middle is itself), with no sideways scroll; at 1440 x 900 and 1280 x 800 the same and the search (the
//      visual brief, December 2026: the map leads, then the consequences, search, counts and tasks)
//   2. the other widths keep their priorities: 1024 x 768 the question, map action and search, 360 x 800 the map and its
//      action, 320 x 640 the question and the start of the map; nothing scrolls sideways at any of them, nor at 959 and
//      960; every label the map shows is at least 12px on the screen and none is cut off
//   3. the orange action and a real pointer press on the map's centre land on /story/#map-stage with the stage under the
//      header and most of it in view, the map drawn; Back returns to the homepage
//   4. "Lost wages" opens the consequence's own panel; hovering a named consequence draws its path,
//      rings its dot and shows its sentence, and one path is always drawn at rest
//   5. a returning reader with a saved city reads "Continue my work", in the same place, and nothing saved appears in the
//      page or any request; a broken store, a blank plan and visits alone keep "My Common Shade"; reading the homepage
//      leaves every stored value as it was
//   6. the search: typing in the homepage field hands the first character and the rest to the site's search dialog
//   7. the jump links reach #do and #sectors; #do opens on Assess a heat investment, its five tasks reachable by keyboard
//   8. no request for the library index, the capabilities file or the story on a normal visit
// python3 -m http.server 8765, then  node tools/check-home-opening-ui.js [--base http://localhost:8765]
"use strict";
const ORIGIN = require("./site-origin.js");
const { chromium } = require("playwright");
const a = process.argv.slice(2), BASE = (a.includes("--base") ? a[a.indexOf("--base") + 1] : "http://localhost:8765").replace(/\/$/, "");
const SECRET = "QZXW synthetic saved place 7731";
const fails = [], ok = (c, m) => { if (!c) fails.push(m); };
const quiet = ctx => ctx.addInitScript(() => { try { sessionStorage.setItem("bth-invite-v1", "1"); localStorage.setItem("bth-invite-v1", "1"); } catch (e) {} });

(async () => {
  const b = await chromium.launch();
  const reqs = [], errs = [];
  const page = async (w, h, init) => {
    const ctx = await b.newContext({ viewport: { width: w, height: h }, hasTouch: w < 960 });
    await quiet(ctx); if (init) await ctx.addInitScript(init);
    await ctx.route(BASE.includes("localhost") ? /^https?:\/\/(?!localhost|127\.0\.0\.1)/ : new RegExp(String.raw`^https?:\/\/(?!${ORIGIN.OWN_RE})`), r => r.abort());
    const p = await ctx.newPage();
    p.on("pageerror", e => errs.push(`${p.url()}: ${e.message}`));
    p.on("request", r => reqs.push(r.url() + " " + (r.postData() || "")));
    return { ctx, p };
  };
  const open = async p => { await p.goto(BASE + "/", { waitUntil: "load" }); await p.evaluate(() => document.fonts.ready); await p.waitForTimeout(600); };
  // a box fully inside the first screen and not covered by anything else at its middle
  const inView = (p, sel, label, H) => p.evaluate(([s, H]) => {
    const e = document.querySelector(s); if (!e) return "missing";
    const r = e.getBoundingClientRect(); if (r.width < 1 || r.height < 1) return "has no size";
    if (r.top < 0 || r.bottom > H + 0.5) return `runs from ${Math.round(r.top)} to ${Math.round(r.bottom)}, outside 0 to ${H}`;
    const x = Math.min(innerWidth - 1, Math.max(0, r.left + r.width / 2)), y = r.top + Math.min(r.height / 2, 20);
    const hit = document.elementFromPoint(x, y); if (!hit || !(e === hit || e.contains(hit) || hit.contains(e))) return `is covered at its middle by ${hit ? hit.tagName.toLowerCase() + "." + hit.className : "nothing"}`;
    return "";
  }, [sel, H]).then(r => ok(!r, `${label} ${r}`));
  const noSideways = async (p, label) => { const w = await p.evaluate(() => document.documentElement.scrollWidth - innerWidth); ok(w <= 0, `${label}: the page scrolls sideways by ${w}px`); };

  // 1 and 2: the first screen at each size
  const FIRST = ["[data-hp-my]", "#hp-h", ".hp-q", ".hp-fig__map", ".hp-fig__go .btn", ".hp-eg li:first-child a", ".hp-eg li:last-child a"], FIND = ["#hp-q", ".hp-search button"];
  const SIZES = [[390, 844, FIRST], [1440, 900, FIRST.concat(FIND)], [1280, 800, FIRST.concat(FIND)], [1024, 768, [".hp-q", ".hp-fig__go .btn", "#hp-q"]],
    [360, 800, [".hp-q", ".hp-fig__map", ".hp-fig__go .btn"]], [320, 640, ["#hp-h", ".hp-q"]], [430, 932, FIRST], [768, 1024, FIRST], [959, 900, []], [960, 900, []], [844, 390, []], [2560, 1440, []]];
  for (const [w, h, must] of SIZES) {
    const { ctx, p } = await page(w, h); await open(p);
    for (const s of must) await inView(p, s, `${w}x${h}: ${s}`, h);
    await noSideways(p, `${w}x${h}`);
    // the map's words: every one shown is 12px or more as drawn, and inside the page; one path is drawn before anyone points
    const lab = await p.evaluate(() => { const s = document.querySelector("svg.hm"), k = s.getScreenCTM().a, out = [], seen = e => { for (let x = e; x && x !== s; x = x.parentNode) { const c = getComputedStyle(x); if (c.display === "none" || c.visibility === "hidden" || +c.opacity === 0) return false; } return true; };
      const t = [...s.querySelectorAll("text")].filter(seen); t.forEach(e => { const px = parseFloat(getComputedStyle(e).fontSize) * k, r = e.getBoundingClientRect(); if (px < 11.95) out.push(`"${e.textContent}" at ${px.toFixed(1)}px`); if (r.left < -0.5 || r.right > innerWidth + 0.5) out.push(`"${e.textContent}" cut off`); });
      return { n: t.length, out, paths: [...s.querySelectorAll(".hr")].filter(seen).length }; });
    ok(!lab.out.length, `${w}x${h}: map labels too small or cut off: ${lab.out.slice(0, 4).join(", ")}`); ok(lab.n >= 11, `${w}x${h}: the map shows ${lab.n} labels, fewer than its ten systems and centre`);
    ok(lab.paths === 1, `${w}x${h}: the map shows ${lab.paths} paths at rest, not one`);
    if (w === 320) { const top = await p.evaluate(() => document.querySelector(".hp-fig__map").getBoundingClientRect().top); ok(top < 640, `320x640: the map starts at ${Math.round(top)}, below the first screen`); }
    if (w >= 1440) { const mw = await p.evaluate(() => document.querySelector(".hp-fig__map").getBoundingClientRect().width); ok(mw <= 720.5, `${w}x${h}: the map grew to ${Math.round(mw)}px, past 720`); }
    if (w === 1440) { const top = await p.evaluate(() => document.getElementById("hp-h").getBoundingClientRect().top); ok(top < 260, `1440x900: the title starts at ${Math.round(top)}, leaving dead space above it`); }
    await ctx.close();
  }

  // 3. the way into the map: the orange action, then a real press on the centre, at phone and desktop sizes
  for (const [w, h] of [[390, 844], [1440, 900]]) {
    for (const how of ["action", "centre"]) {
      const { ctx, p } = await page(w, h); await open(p);
      if (how === "action") await p.click(".hp-fig__go .btn");
      else { const c = await p.evaluate(() => { const e = document.querySelector('.hm a[data-id="heat"] circle') || document.querySelector('.hm a[data-id="heat"]'); e.scrollIntoView({ block: "center" }); const r = e.getBoundingClientRect(); return [r.left + r.width / 2, r.top + r.height / 2]; });
        await p.waitForTimeout(200); if (w < 960) await p.touchscreen.tap(c[0], c[1]); else await p.mouse.click(c[0], c[1]); }
      await p.waitForURL(/\/story\/#map-stage$/, { timeout: 8000 }).catch(() => {});
      ok(p.url().endsWith("/story/#map-stage"), `${w}: the ${how} goes to ${p.url()}, not /story/#map-stage`);
      await p.waitForTimeout(1500);
      const r = await p.evaluate(() => { const s = document.getElementById("map-stage"), web = document.getElementById("web"); if (!s || !web) return null;
        const b = s.getBoundingClientRect(), hd = document.querySelector(".csn") ? document.querySelector(".csn").getBoundingClientRect().bottom : 0;
        return { top: b.top, h: b.height, vis: Math.max(0, Math.min(innerHeight, b.bottom) - Math.max(hd, b.top)), hd, dots: web.querySelectorAll("g.node").length }; });
      ok(r && r.dots > 10, `${w}: after the ${how} the map is not drawn`);
      if (r) { ok(r.top >= r.hd - 2, `${w}: the stage starts under the header (${Math.round(r.top)} < ${Math.round(r.hd)})`);
        ok(r.vis >= 0.8 * Math.min(r.h, h - r.hd), `${w}: only ${Math.round(r.vis)}px of the ${Math.round(r.h)}px stage is in view after the ${how}`); }
      await p.goBack(); await p.waitForTimeout(400); ok(new URL(p.url()).pathname === "/", `${w}: Back from the map does not return to the homepage`);
      await ctx.close();
    }
  }

  // 4. a named consequence: its panel on the story, and its ring on the picture
  { const { ctx, p } = await page(1440, 900); await open(p);
    await p.hover('[data-eg="lost"]');
    const ring = await p.evaluate(() => { const c = document.querySelector('.hm a[data-id="lost"] circle'); return c ? getComputedStyle(c).strokeWidth : ""; });
    ok(ring === "14px", `hovering Lost wages does not ring its dot (stroke ${ring || "none"})`);
    for (const id of ["power", "hsys", "lost"]) { await p.hover(`[data-eg="${id}"]`); await p.waitForTimeout(250);
      const on = await p.evaluate(() => [[...document.querySelectorAll(".hm .hr")].filter(e => getComputedStyle(e).visibility === "visible").map(e => e.getAttribute("class")).join(), [...document.querySelectorAll("[data-ex]")].filter(e => getComputedStyle(e).visibility === "visible").map(e => e.dataset.ex).join()]);
      ok(on[0].includes(`hr-${id}`) && !on[0].includes(",") && on[1] === id, `pointing at ${id} shows the path "${on[0]}" and the sentence "${on[1]}"`); }
    await p.mouse.move(5, 5);
    await p.click('[data-eg="lost"]'); await p.waitForURL(/#lost$/, { timeout: 8000 }).catch(() => {}); await p.waitForTimeout(1500);
    const panel = await p.evaluate(() => { const t = document.querySelector("#panel-body .panel__title"); return t && t.getBoundingClientRect().height > 0 ? t.textContent : "no open panel"; });
    ok(/wages/i.test(panel), `Lost wages opens "${panel.slice(0, 60)}", not the consequence's panel`);
    await ctx.close(); }

  // 5. a returning reader, privately; and states that never earn the label; reading never writes
  const states = [
    ["a saved city", { "cs-my-v1": JSON.stringify({ version: 1, refs: [{ type: "city", id: "akola" }] }), "bth-note": SECRET }, true],
    ["a plan with an action", { "bth-plan-v1": JSON.stringify({ levers: ["hap"], place: SECRET }) }, true],
    ["a blank plan", { "bth-plan-v1": JSON.stringify({ levers: [] }) }, false],
    ["a broken store", { "cs-my-v1": "{broken", "bth-plan-v1": "{" }, false],
    ["visits only", { "cs-visits": "12", "cs-path": "city" }, false]];
  for (const [what, st, want] of states) {
    const { ctx, p } = await page(390, 844, s => { try { Object.keys(s).forEach(k => localStorage.setItem(k, s[k])); } catch (e) {} });
    await ctx.addInitScript(st => { try { Object.keys(st).forEach(k => localStorage.setItem(k, st[k])); } catch (e) {} }, st);
    const before = reqs.length; await open(p); await p.waitForTimeout(400);
    const r = await p.evaluate(() => { const l = document.querySelector("[data-hp-my]"), s = {}; for (let i = 0; i < localStorage.length; i++) { const k = localStorage.key(i); s[k] = localStorage.getItem(k); }
      const b = l.getBoundingClientRect(); return { back: l.classList.contains("is-back"), href: l.getAttribute("href"), text: l.innerText.replace(/\s+/g, " ").trim(), y: b.top, store: s, body: document.body.innerText }; });
    ok(r.back === want, `${what}: the link reads "${r.text}"`);
    ok(r.href === "/my/", `${what}: the link goes to ${r.href}`);
    ok(r.text === (want ? "Continue my work →" : "My Common Shade →"), `${what}: the visible words are "${r.text}"`);
    Object.keys(st).forEach(k => ok(r.store[k] === st[k], `${what}: reading the homepage changed ${k}`));
    ok(!r.body.includes(SECRET), `${what}: a saved value appears on the homepage`);
    ok(!reqs.slice(before).some(u => u.includes(SECRET) || /akola/i.test(u)), `${what}: a saved value left the page in a request`);
    if (want) { await p.click("[data-hp-my]"); await p.waitForURL(/\/my\/$/, { timeout: 8000 }).catch(() => {}); ok(/\/my\/$/.test(p.url()), `${what}: one press does not open /my/`); }
    await ctx.close();
  }
  // the slot keeps its place when the words change
  { const y = []; for (const st of [{}, { "cs-opp-saved": '["a-listing"]' }]) { const { ctx, p } = await page(390, 844); await ctx.addInitScript(s => { Object.keys(s).forEach(k => localStorage.setItem(k, s[k])); }, st); await open(p);
      y.push(await p.evaluate(() => [document.querySelector("[data-hp-my]").getBoundingClientRect().top, document.getElementById("hp-h").getBoundingClientRect().top].map(Math.round).join())); await ctx.close(); }
    ok(y[0] === y[1], `the title moves when the workspace label changes (${y.join(" vs ")})`); }

  // 6. the search: what is typed reaches the site's search
  { const { ctx, p } = await page(390, 844); await open(p);
    await p.click("#hp-q"); await p.keyboard.type("Akola", { delay: 40 }); await p.waitForTimeout(500);
    const q = await p.evaluate(() => { const e = document.getElementById("csn-q"); return e ? [e.value, document.activeElement === e] : null; });
    ok(q && q[0] === "Akola", `typing Akola in the homepage search leaves the site's search reading "${q && q[0]}"`);
    ok(q && q[1], "the site's search field does not own focus after typing in the homepage search");
    const hit = await p.evaluate(() => { const l = [...document.querySelectorAll("[data-csn-search-results] a, .csn-sr a, [role=listbox] a, [role=option]")]; return l.map(x => x.textContent).join(" | "); });
    ok(/akola/i.test(hit), `the search lists no result for Akola (${hit.slice(0, 80) || "none"})`);
    await p.keyboard.press("Escape"); await p.waitForTimeout(300);
    const foc = await p.evaluate(() => document.activeElement && document.activeElement.id);
    ok(foc === "hp-q", `Escape returns focus to ${foc || "nothing"}, not the homepage search`);
    await ctx.close(); }

  // 7. the jump links and the decision that opens #do
  { const { ctx, p } = await page(390, 844); await open(p);
    await p.click('.hp-jump a[href="#sectors"]'); await p.waitForTimeout(500);
    const s = await p.evaluate(() => document.getElementById("sectors").getBoundingClientRect().top); ok(s < 400 && s > -10, `#sectors lands at ${Math.round(s)} after its jump link`);
    await p.click('.hp-jump a[href="#do"]'); await p.waitForTimeout(500);
    const inv = await p.evaluate(() => { const l = document.querySelector('#do a[href="/plan/investment/"]'); const r = l.getBoundingClientRect(); return [r.top, innerHeight]; });
    ok(inv[0] > 0 && inv[0] < inv[1], `Assess a heat investment is not in view after the #do jump (${Math.round(inv[0])})`);
    // the three decisions (Phase 5A.1): each a visible link with a tap area of 44px, the field visit in view after the jump
    const dec = await p.evaluate(() => ["/plan/field-check/", "/plan/investment/", "/plan/investment/review/"].map(u => { const l = document.querySelector(`#do .hp-dec a[href="${u}"]`); if (!l) return null; const r = l.getBoundingClientRect(); return [Math.round(r.top), Math.round(r.height)]; }));
    ok(dec.every(d => d && d[1] >= 44), `a decision link in #do is missing or under 44px tall (${JSON.stringify(dec)})`);
    ok(dec[0] && dec[0][0] > 0 && dec[0][0] < 844, `Prepare a field visit is not in view after the #do jump (${dec[0] && dec[0][0]})`);
    await p.focus(".hp-inv__tasks summary"); await p.keyboard.press("Enter");
    const n = await p.evaluate(() => [...document.querySelectorAll(".hp-inv__tasks a")].filter(a => a.getBoundingClientRect().height > 0).length);
    const want = require("../plan/investment/capabilities.json").capabilities.length;
    ok(n === want, `the investment disclosure opens ${n} tasks by keyboard, not the ${want} in plan/investment/capabilities.json`);
    await ctx.close(); }
  { const { ctx, p } = await page(1440, 900); await open(p);
    ok(await p.evaluate(() => document.querySelector("[data-hp-open]").open), "the five investment tasks are not open on a wide screen");
    // the decisions and the tools side by side from 960px (about 56% and 44%), the decisions first
    const cols = await p.evaluate(() => { const a = document.querySelector(".hp-dec").getBoundingClientRect(), b = document.querySelector(".hp-inv__more").getBoundingClientRect(); return [a.left, a.width, b.left, b.width]; });
    ok(cols[0] < cols[2] && cols[1] / (cols[1] + cols[3]) > 0.5 && cols[1] / (cols[1] + cols[3]) < 0.62, `the decisions and the tools are not side by side at about 56/44 (${cols.map(Math.round).join(", ")})`);
    await ctx.close(); }
  // the course's own address stays on the homepage (it is not forwarded to /story/) and lands on the feature
  { const { ctx, p } = await page(390, 844); await p.goto(BASE + "/#heat-finance-lab", { waitUntil: "load" }); await p.waitForTimeout(600);
    const at = await p.evaluate(() => [location.pathname, Math.round(document.getElementById("heat-finance-lab").getBoundingClientRect().top)]);
    ok(at[0] === "/" && at[1] > -10 && at[1] < 400, `/#heat-finance-lab lands at ${at.join(" ")}, not on the homepage feature`);
    await ctx.close(); }
  { const { ctx, p } = await page(390, 844); await p.goto(BASE + "/#climate-to-capital", { waitUntil: "load" }); await p.waitForTimeout(600);
    const at = await p.evaluate(() => [location.pathname, Math.round(document.getElementById("heat-finance-lab").getBoundingClientRect().top)]);
    ok(at[0] === "/" && at[1] > -10 && at[1] < 400, `the earlier /#climate-to-capital lands at ${at.join(" ")}, not on the Heat Finance Lab`);
    await ctx.close(); }

  // 8. nothing heavy on a normal visit: a fresh visit, counting only what the homepage itself asks for
  { const { ctx, p } = await page(390, 844); const mine = []; p.on("request", r => { if (r.frame() === p.mainFrame() && new URL(p.mainFrame().url() || BASE).pathname === "/") mine.push(r.url()); });
    await open(p); await p.mouse.wheel(0, 4000); await p.waitForTimeout(800);
    const heavy = mine.filter(u => /\/solutions\/index\.json|\/solutions\/equity\.json|capabilities\.json|city-options\.json|\/my\/projection\.json|\/data\.js|\/script\.js|\/story\/$/.test(u.split("?")[0]));
    ok(!heavy.length, `the homepage asked for ${heavy.slice(0, 3).join(", ")}`);
    await ctx.close(); }
  ok(!errs.some(e => /^https?:\/\/[^/]+\/(\?|#|$)/.test(e.split(": ")[0])), `the homepage threw: ${errs.filter(e => /^https?:\/\/[^/]+\/(\?|#|$)/.test(e.split(": ")[0])).slice(0, 2).join("; ")}`);

  await b.close();
  if (fails.length) { console.log(fails.map(f => "  FAIL " + f).join("\n")); console.log(`home opening UI check: ${fails.length} problem(s)`); process.exit(1); }
  console.log(`home opening UI check passed (${BASE}): first screens at ${SIZES.length} sizes, the map stage by action and centre at 390 and 1440, a named consequence, ${states.length} saved states, search, jump links and the investment tasks`);
})().catch(e => { console.error(e); process.exit(1); });
