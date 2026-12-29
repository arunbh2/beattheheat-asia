#!/usr/bin/env node
// Common Shade: the live ticker as a reader sees it, in a browser with made-up weather and a set clock (nothing is asked of
// Open-Meteo). What the strip shows is compared with an order worked out here from the raw answer, sharing no code with the
// ticker; then a ticker made wrong on purpose shows that the comparison catches it. Rules: tools/check-ticker.js.
// python3 -m http.server 8765, then   node tools/check-ticker-ui.js [--base http://localhost:8765]
"use strict";
const { chromium } = require("playwright"), fs = require("fs"), path = require("path"), vm = require("vm"), ROOT = path.join(__dirname, "..");
const a = process.argv.slice(2), BASE = a.includes("--base") ? a[a.indexOf("--base") + 1] : "http://localhost:8765";
const ctx = {}; vm.runInNewContext(fs.readFileSync(path.join(ROOT, "data.js"), "utf8") + ";this.L=LIVE_CITIES", ctx); const LIVE = ctx.L, N = LIVE.length;
const T0 = Date.UTC(2026, 11, 28, 23, 5), OFF = { India: 19800, Nepal: 20700, Bangladesh: 21600, "Sri Lanka": 19800, Singapore: 28800, Philippines: 28800 }, MIN = 60000;
const REPORTED = { chiangmai: 18, akola: 22, nanded: 21, surabaya: 26, jakarta: 26 }, FEELS = { surabaya: 32, jakarta: 31 };
let fails = 0, n = 0; const ok = (c, m) => { n++; console.log(`  ${c ? "ok  " : "FAIL"} ${m}`); if (!c) fails++; };
const off = c => OFF[c.country] || 25200;
// Open-Meteo's answer: temps by city (15 where not given), at the clock's last quarter hour
const body = (temps, now, only) => LIVE.map(c => only && !only.includes(c.id) ? { error: true } : { latitude: c.lat, longitude: c.lon, utc_offset_seconds: off(c), current_units: { temperature_2m: "°C" },
  current: { time: new Date(Math.floor(now / (15 * MIN)) * 15 * MIN + off(c) * 1000).toISOString().slice(0, 16), interval: 900, temperature_2m: c.id in temps ? temps[c.id] : 15, apparent_temperature: FEELS[c.id] || 16, relative_humidity_2m: 60 },
  daily: { time: [], temperature_2m_max: [], apparent_temperature_max: [] } });
// the separate answer, from the raw values alone
function expected(ans) { const left = ans.map((d, i) => d.current && d.current.temperature_2m !== null && d.current.temperature_2m !== "" ? [LIVE[i].name, parseFloat(d.current.temperature_2m)] : null).filter(Boolean), out = [];
  while (left.length) { let k = 0; left.forEach((x, i) => { if (x[1] > left[k][1] || (x[1] === left[k][1] && x[0] < left[k][0])) k = i; }); out.push(left.splice(k, 1)[0]); } return out; }
const seen = p => p.evaluate(() => { const s = document.querySelector(".ticker .ticker__set"), w = document.querySelector("[data-ticker-wait]"); return { wait: w && !w.hidden ? w.textContent : "", lead: !!(s && s.querySelector(".ticker__lead")), count: s ? (s.querySelector(".ticker__n") || {}).textContent : "",
  cities: s ? [...s.querySelectorAll("li[data-t]")].map(l => [l.querySelector("b").textContent, l.querySelector("a > span:nth-of-type(2)").firstChild.textContent, parseFloat(l.dataset.t)]) : [],
  top: s && s.querySelector(".ticker__lead") ? [...s.children].slice(1, 4).map(l => l.querySelector("b").textContent) : [] }; });
// what is wrong with a strip, given the raw answer: the order, the displayed figures, a cooler city above a warmer one
function wrong(v, ans) { const e = expected(ans), out = [];
  if (v.cities.map(c => c[0]).join() !== e.map(c => c[0]).join()) out.push(`order ${v.cities.slice(0, 5).map(c => c[0]).join(", ")}; expected ${e.slice(0, 5).map(c => c[0]).join(", ")}`);
  const by = Object.fromEntries(e); v.cities.forEach(c => { if (c[1] !== `${Math.round(by[c[0]])} °C`) out.push(`${c[0]} shows ${c[1]}, the reading is ${by[c[0]]}`); });
  for (let i = 1; i < v.cities.length; i++) if (parseInt(v.cities[i][1], 10) > parseInt(v.cities[i - 1][1], 10)) out.push(`${v.cities[i][0]} (${v.cities[i][1]}) is listed below ${v.cities[i - 1][0]} (${v.cities[i - 1][1]})`);
  return out; }
(async () => {
  const b = await chromium.launch();
  async function open(o = {}) { const c = await b.newContext({ viewport: o.vp || { width: 1280, height: 800 }, timezoneId: o.tz || "Asia/Kolkata" }), p = await c.newPage(); p.hits = 0; p.errs = []; p.on("pageerror", e => p.errs.push(e.message)); p.now = T0; p.answer = o.answer;
    await c.route(/goatcounter\.com|data\.gov\.sg/, r => r.abort());
    await c.route(/api\.open-meteo\.com/, async r => { p.hits++; let x = p.answer(p.now, p.hits); const at = new URL(r.request().url()).searchParams.get("latitude"); if (Array.isArray(x) && !at.includes(",")) x = { ...x[LIVE.findIndex(c => String(c.lat) === at)], hourly: { time: [], temperature_2m: [], relative_humidity_2m: [] } };   // a city page asks for its own city
      if (x === null) return r.abort(); if (typeof x === "number") return r.fulfill({ status: x, contentType: "application/json", body: '{"error":true}' }); await r.fulfill({ contentType: "application/json", headers: { "access-control-allow-origin": "*" }, body: JSON.stringify(x) }); });
    if (o.tamper) await c.route(/\/ticker\.js/, async r => r.fulfill({ contentType: "text/javascript", body: o.tamper(fs.readFileSync(path.join(ROOT, "ticker.js"), "utf8")) }));
    await p.clock.install({ time: T0 }); if (o.store) await p.addInitScript(s => { if (!localStorage.getItem("bth-live-v1")) localStorage.setItem("bth-live-v1", s); }, JSON.stringify(o.store));
    // the clock moves in steps shorter than the ticker's 45-second limit, so an answer in flight can arrive as it would for a reader
    p.go = async ms => { for (let left = ms; left > 0; left -= 20000) { const step = Math.min(left, 20000); p.now += step; await p.clock.runFor(step); await p.waitForTimeout(25); } await p.waitForTimeout(100); };
    await p.goto(BASE + (o.url || "/cite/"), { waitUntil: "load" }); await p.waitForTimeout(400); p.end = () => c.close(); return p; }
  const plain = t => now => body(t, now);

  await Promise.all([
    (async () => { for (const [name, vp, url] of [["desktop", { width: 1440, height: 900 }, "/"], ["tablet", { width: 820, height: 1100 }, "/cite/"], ["phone", { width: 390, height: 844 }, "/"], ["story", { width: 1280, height: 800 }, "/story/"]]) {
      const p = await open({ vp, url, answer: plain(REPORTED) }), v = await seen(p), w = wrong(v, body(REPORTED, T0));
      ok(!w.length && v.top.join() === "Jakarta,Surabaya,Akola" && v.lead, `A, L. the reported case on ${name}: ${w.join("; ") || v.top.join(", ")}`);
      const wide = await p.evaluate(() => document.documentElement.scrollWidth - innerWidth), size = await p.$eval(".ticker__about", e => Math.min(e.offsetWidth, e.offsetHeight));
      await p.click(".ticker__about"); await p.waitForSelector(".ticker__panel"); const t = await p.$eval(".ticker__panel", e => ({ t: e.innerText, r: e.getBoundingClientRect().toJSON() }));
      ok(wide <= 0 && size >= 24 && t.t.includes(`${N} of ${N} tracked cities`) && /29 Dec.*04:30 your time/.test(t.t) && /04:35 your time/.test(t.t) && t.r.left >= 0 && t.r.right <= vp.width, `About these readings on ${name}: coverage, the model's time apart from the time fetched, inside the screen`);
      await p.keyboard.press("Escape"); ok(await p.evaluate(() => !document.querySelector(".ticker__panel") && document.activeElement.className === "ticker__about"), `Escape closes it and returns to its button on ${name}`);
      if (url === "/" && name === "desktop") { await p.waitForTimeout(100); await p.clock.runFor(4000); await p.waitForTimeout(600); await p.$eval('.ticker__set a[href$="#city-jakarta"]', e => e.click()); await p.waitForTimeout(200); const s = await p.evaluate(() => (document.querySelector(".lv-city") || {}).innerText || ""); ok(/26 °C/.test(s) && /31 °C/.test(s), `the homepage's city snapshot shows the strip's own reading${s ? "" : " (no snapshot opened)"}`); }
      ok(!p.errs.length, `no script errors on ${name} ${p.errs.join("; ")}`); await p.end(); } })(),
    (async () => {
      let p = await open({ answer: plain({ jakarta: 26, surabaya: 26, akola: 31 }) }), v = await seen(p); ok(v.cities[0][0] === "Akola", "B. a city with a higher feels-like does not pass a warmer one"); await p.end();
      const mix = { kathmandu: -2.5, delhi: "-2.4", akola: 26.4, nanded: 25.6, jalgaon: "26.1", hanoi: "9.8", dhaka: 10.1 };
      p = await open({ answer: plain(mix) }); let w = wrong(await seen(p), body(mix, T0)); ok(!w.length, `C, D, E. negative, decimal and text values, and equal rounded figures ${w.join("; ")}`); await p.end();
      p = await open({ answer: now => { const x = body({ akola: 22, jakarta: 26 }, now); x[LIVE.findIndex(c => c.id === "manila")].current.temperature_2m = null; x[LIVE.findIndex(c => c.id === "hanoi")] = { error: true }; return x; } }); v = await seen(p);
      ok(v.cities.length === N - 2 && v.count === `${N - 2} of ${N} tracked cities reporting, hottest first` && !v.cities.some(c => c[1] === "0 °C") && v.lead, `H, I. a part answer says how many report: "${v.count}"`); await p.end();
      p = await open({ answer: now => body(REPORTED, now, ["akola", "nanded"]) }); v = await seen(p); ok(!v.lead && /^Only 2 of/.test(v.count), `I. too few cities: no "hottest" is claimed ("${v.count}")`); await p.end(); })(),
    (async () => {
      // G and J: one page left open while the weather, and the service, change
      const p = await open({ answer: plain({ akola: 22, nanded: 21 }) }); let v = await seen(p); ok(v.cities[0][0] === "Akola" && p.hits === 1, "G. before the hotter city");
      p.answer = plain({ akola: 22, nanded: 21, jakarta: 27.2 }); await p.go(29 * MIN); ok(p.hits === 1, "J. nothing is asked again inside 30 minutes"); await p.reload(); await p.waitForTimeout(300); ok(p.hits === 1 && (await seen(p)).cities[0][0] === "Akola", "J. a refresh inside 30 minutes uses the reading held");
      await p.go(3 * MIN); v = await seen(p); ok(p.hits === 2 && v.cities[0][0] === "Jakarta", `G, J. the next reading moves the hotter city to the front (${v.cities[0][0]})`);
      p.answer = () => 429; await p.go(32 * MIN); v = await seen(p); const h = p.hits; ok(v.cities[0] && v.cities[0][0] === "Jakarta", "I. when the service says it is asked too often, a reading under an hour old stays"); await p.go(8 * MIN); ok(p.hits - h <= 1, `I. and the service is left alone for ten minutes (${p.hits - h} asked)`);
      await p.go(25 * MIN); v = await seen(p); ok(!v.cities.length && /unavailable/.test(v.wait), `J. past an hour the old readings go: "${v.wait}"`);
      p.answer = plain({ manila: 28 }); await p.go(12 * MIN); v = await seen(p); ok(v.cities[0] && v.cities[0][0] === "Manila", "J. and they come back when the service does"); await p.end(); })(),
    (async () => {
      let p = await open({ answer: () => null }); for (let i = 0; i < 5; i++) await p.go(2000); let v = await seen(p); ok(!v.cities.length && /unavailable/.test(v.wait) && p.hits >= 2, `M. no weather at all: "${v.wait}"`); ok(!/\d °C/.test(await p.$eval(".ticker", e => e.innerText)), "M. and no figure is shown"); await p.end();
      const old = { at: T0 - 3 * 60 * MIN, wbgt: null, cities: { akola: { time: new Date(T0 - 3 * 60 * MIN + 19800e3).toISOString().slice(0, 16), offset: 19800, t: 41, feels: 44, rh: 20, days: [] } } };
      p = await open({ store: old, answer: () => null }); v = await seen(p); ok(!v.cities.length, "H, J. a saved reading three hours old is never shown"); await p.end();
      p = await open({ tz: "America/New_York", answer: plain(REPORTED) }); v = await seen(p); ok(v.cities.length === N && v.top[0] === "Jakarta", "K. a reader in another time zone sees the same order"); await p.end(); })(),
    (async () => {
      // every other place that says "now": the Story page's cards, city view and opening line, and the menu's city note
      const set = (now, o) => { const x = body({}, now); Object.entries(o).forEach(([id, v]) => { const d = x[LIVE.findIndex(c => c.id === id)], { ago = 0, ...cur } = v; Object.assign(d.current, cur); d.current.time = new Date(Date.parse(d.current.time + ":00Z") - ago * MIN).toISOString().slice(0, 16); }); return x; };
      const mix = now => set(now, { delhi: { temperature_2m: 44, apparent_temperature: 49, ago: 120 }, manila: { temperature_2m: 31, apparent_temperature: null }, jakarta: { temperature_2m: 30, apparent_temperature: 38 } });
      const p = await open({ url: "/story/", answer: mix }), look = () => p.evaluate(() => { const t = s => (document.querySelector(s) || {}).textContent || "", li = [...document.querySelectorAll("#now-list > li")], of = n => (li.find(x => x.querySelector("h3").firstChild.textContent === n) || {}).innerText || "";
        return { first: li[0] && li[0].innerText, flags: document.querySelectorAll(".now-c__flag").length, delhi: of("Delhi"), manila: of("Manila"), figures: li.filter(x => x.querySelector(".now-c__t")).length, panel: t("[data-cp-live]"), dots: [...document.querySelectorAll(".cm__v")].map(x => x.textContent).filter(Boolean), status: t("#now-status") }; });
      await p.evaluate(() => { document.getElementById("heat-now").scrollIntoView(); }); await p.waitForTimeout(400); await p.evaluate(() => { document.querySelector("#now-list + .pd-all").click(); location.hash = "city-jakarta"; document.getElementById("city").scrollIntoView(); }); await p.waitForTimeout(900);
      let v = await look(); ok(/^Jakarta/.test(v.first) && /Feels hottest right now/.test(v.first) && v.flags === 1, "O. the Story cards: a hotter reading two hours old does not take \"Feels hottest right now\"");
      ok(/unavailable just now/.test(v.delhi) && !/\d °C/.test(v.delhi) && v.figures === N - 1, "O. and that city says its reading is unavailable"); ok(/31\s*°C/.test(v.manila) && !/Feels like/.test(v.manila), "O. a missing feels-like is left out, never shown as 0");
      ok(v.dots.length === N - 2 && /°C/.test(v.panel), `O. the city view follows the same rule (${v.dots.length} figures on its map)`);
      await p.evaluate(() => { const a = [...document.querySelectorAll("#now-list a")].find(x => x.offsetParent); a.focus(); window.__h = a.getAttribute("href"); }); p.answer = now => set(now, { hanoi: { temperature_2m: 33, apparent_temperature: 41 } }); await p.go(33 * MIN); v = await look();
      ok(/^Hanoi/.test(v.first) && await p.evaluate(() => document.activeElement.getAttribute("href") === window.__h), "O. a new reading reorders the cards and leaves the reader's place alone");
      p.answer = () => 429; const h = p.hits; await p.go(62 * MIN); v = await look(); ok(!v.figures && !v.flags && !v.dots.length && /unavailable just now/.test(v.panel) && /could not be loaded/.test(v.status), "P. a Story page left open past the hour keeps no old figure"); ok(p.hits - h <= 6, `P. and does not press a service that refuses (${p.hits - h} asked)`);
      p.answer = mix; await p.go(12 * MIN); v = await look(); ok(/^Jakarta/.test(v.first) && v.dots.length > 0, "P. the figures come back when the service does"); ok(!p.errs.length, `no script errors on the Story page ${p.errs.join("; ")}`); await p.end(); })(),
    (async () => {
      const held = (min, feels = 44) => ({ at: T0 - 2 * MIN, wbgt: null, cities: { akola: { time: new Date(T0 - min * MIN + 19800e3).toISOString().slice(0, 16), offset: 19800, t: 41, feels, rh: 20, days: [] } } });
      const line = p => p.evaluate(() => { const e = document.querySelector("[data-live]"); return !e.hidden && getComputedStyle(e).visibility === "visible" ? e.textContent : ""; }), tip = async p => { await p.evaluate(() => { document.querySelectorAll(".cs-tip").forEach(x => x.remove()); const a = document.createElement("a"); a.href = "/cities/akola/"; a.textContent = "x"; document.querySelector("main").prepend(a); a.focus(); }); return p.evaluate(() => (document.querySelector(".cs-tip.is-on") || {}).textContent || ""); };
      let p = await open({ url: "/story/", store: held(10), answer: () => null }); ok(/Right now in Akola it is 41°C, and it feels like 44°C/.test(await line(p)), "Q. the Story opening line uses a reading ten minutes old"); await p.go(55 * MIN); ok(!(await line(p)), "Q. and drops it past the hour"); await p.reload(); await p.waitForTimeout(300); ok(!(await line(p)), "Q. nor does it come back on the next visit"); await p.end();
      p = await open({ url: "/story/", store: held(90), answer: () => null }); ok(!(await line(p)), "Q. a reading fetched two minutes ago but 90 minutes old is not \"right now\""); await p.end();
      p = await open({ store: held(10), answer: () => null }); ok(/41°C now · feels like 44°C/.test(await tip(p)), "R. the note on a city link shows the strip's reading"); await p.end();
      p = await open({ store: held(10, null), answer: () => null }); let t = await tip(p); ok(/41°C now/.test(t) && !/feels/.test(t), "R. without a feels-like when there is none"); await p.end();
      p = await open({ store: held(90), answer: () => null }); ok(!(await tip(p)), "R. and nothing when the reading is 90 minutes old"); await p.end(); })(),
    (async () => {
      const at = min => now => { const x = body({ akola: 41 }, now); x.forEach(d => { d.current.time = new Date(Date.parse(d.current.time + ":00Z") - min * MIN).toISOString().slice(0, 16); }); return x; }, box = p => p.$eval("[data-city-heat]", e => e.innerText);
      let p = await open({ url: "/cities/akola/", answer: at(90) }); ok(/No current reading for Akola/.test(await box(p)) && !/\d °C/.test(await box(p)), "S. a city page does not show a reading 90 minutes old"); await p.end();
      p = await open({ url: "/cities/akola/", answer: at(0) }); ok(/Air 41 °C/.test(await box(p)), "S. a city page shows a current one"); p.answer = at(0); await p.go(33 * MIN); ok(/Now, 05:00 local time/i.test(await box(p)), `S. left open, it moves on to the next reading (${(await box(p)).split("\n")[0]})`);
      p.answer = () => null; await p.go(62 * MIN); ok(!/\d °C/.test(await box(p)), "S. and past the hour it keeps no old figure"); p.answer = at(0); await p.go(12 * MIN); ok(/Air 41 °C/.test(await box(p)) && !p.errs.length, "S. until the service answers again"); await p.end();
      p = await open({ url: "/cities/akola/", answer: now => at(0)(now).map(d => ({ ...d, utc_offset_seconds: undefined })) }); ok(!/\d °C/.test(await box(p)), "S. a reading whose time cannot be placed is not shown"); await p.end();
      p = await open({ url: "/atlas/", answer: at(0) }); const map = () => p.evaluate(() => [...document.querySelectorAll(".atl-city span")].filter(x => /°/.test(x.textContent)).length); await p.$eval('[data-layer="live"]', e => e.click()); await p.waitForTimeout(400); const n0 = await map(); p.answer = () => null; await p.go(65 * MIN); ok(n0 > 10 && !(await map()), `T. the atlas's "Heat right now" follows the hour too (${n0} figures, then none)`); await p.end(); })(),
    (async () => {
      // the comparison itself: tickers made wrong on purpose
      const BY_TEMP = /return b\.t ?- ?a\.t ?\|\|/;
      for (const [why, f] of [["ranked by feels-like", s => s.replace(BY_TEMP, "return b.feels - a.feels ||")], ["left in a fixed order", s => s.replace("return list.slice().sort(", "return list.slice(); list.slice().sort(")], ["compared as text", s => s.replace(BY_TEMP, "return (String(b.t) > String(a.t) ? 1 : -1) ||")]]) {
        const t = { ...REPORTED, akola: 30.5, hanoi: 9.5 }, src = fs.readFileSync(path.join(ROOT, "ticker.js"), "utf8"), p = await open({ tamper: f, answer: plain(t) }), w = wrong(await seen(p), body(t, T0)); ok(f(src) !== src && w.length > 0, `caught: a ticker ${why} (${w[0] || "not caught"})`); await p.end(); } })()
  ]);
  await b.close();
  console.log(fails ? `\n${fails} of ${n} check(s) failed` : `\nticker in the browser: all ${n} checks passed`);
  process.exit(fails ? 1 : 0);
})();
