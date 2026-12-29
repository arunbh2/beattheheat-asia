#!/usr/bin/env node
// Common Shade: the live ticker's rules (tools/ticker-core.js), on made-up readings only. A city shown as warmer is never
// listed below a cooler one; the order uses air temperature before rounding, never feels-like; nothing missing, unreadable
// or over an hour old is shown, and nothing missing becomes 0. Each order is compared with one worked out separately here,
// from the raw values. Also that /ticker.js is current, and that it is the only ticker. The drawn strip is checked in a
// browser by tools/check-ticker-ui.js. docs/maintaining/live-ticker.md
//   node tools/check-ticker.js
"use strict";
const fs = require("fs"), path = require("path"), vm = require("vm"), ROOT = path.join(__dirname, "..");
const C = require("./ticker-core.js"), read = f => fs.readFileSync(path.join(ROOT, f), "utf8");
let n = 0; const bad = [], ok = (c, m) => { n++; if (!c) bad.push(m); };
const ctx = {}; vm.runInNewContext(read("data.js") + ";this.L=LIVE_CITIES", ctx); const LIVE = JSON.parse(JSON.stringify(ctx.L));
const NOW = Date.UTC(2026, 11, 28, 23, 5), OFF = { India: 19800, Indonesia: 25200, Thailand: 25200, Nepal: 20700, Bangladesh: 21600, Singapore: 28800, Philippines: 28800, Vietnam: 25200, "Sri Lanka": 19800, Cambodia: 25200 };
const local = (at, off) => new Date(at + off * 1000).toISOString().slice(0, 16);
const city = id => LIVE.find(c => c.id === id);
// a snapshot from { id: value or { t, feels, ... } }
const snap = (o, at = NOW - 5 * 60000) => ({ at: NOW, cities: Object.fromEntries(Object.entries(o).map(([id, v]) => { const off = OFF[(city(id) || {}).country] ?? 19800; return [id, { time: local(at, off), offset: off, feels: 20, rh: 60, days: [], ...(v !== null && typeof v === "object" ? v : { t: v }) }]; })) });
const order = (s, cities = LIVE, now = NOW) => C.rank(C.readings(s, cities, now)).map(c => c.id);
// the separate answer: repeatedly take the highest raw value (alphabetical when equal), sharing no code with the ticker
function expected(raw, names) { const left = Object.entries(raw).map(([id, t]) => [id, parseFloat(t)]), out = [];
  while (left.length) { let k = 0; for (let i = 1; i < left.length; i++) if (left[i][1] > left[k][1] || (left[i][1] === left[k][1] && names[left[i][0]] < names[left[k][0]])) k = i; out.push(left.splice(k, 1)[0][0]); } return out; }
const NAMES = Object.fromEntries(LIVE.map(c => [c.id, c.name]));
const same = (a, b, m) => ok(a.join() === b.join(), `${m}: got ${a.join(", ") || "nothing"}, expected ${b.join(", ") || "nothing"}. Look at rank() and readings() in tools/ticker-core.js`);

const REPORTED = { chiangmai: 18, akola: 22, nanded: 21, surabaya: 26, jakarta: 26 };
same(order(snap(REPORTED)), ["jakarta", "surabaya", "akola", "nanded", "chiangmai"], "A. the reported case");
same(order(snap({ jakarta: { t: 26, feels: 35 }, akola: { t: 31, feels: 29 } })), ["akola", "jakarta"], "B. air temperature decides, not feels-like");
same(order(snap({ kathmandu: -2.5, delhi: -2.4, dhaka: 9.8, hanoi: 10.1, colombo: 0 })), ["hanoi", "dhaka", "colombo", "delhi", "kathmandu"], "C. negative and decimal values");
same(order(snap({ kathmandu: "9.5", delhi: "10.2", dhaka: "-1", hanoi: 9.7 })), ["delhi", "hanoi", "kathmandu", "dhaka"], "D. values sent as strings compare as numbers");
same(order(snap({ akola: 26.4, nanded: 25.6, jalgaon: 26.1 })), ["akola", "jalgaon", "nanded"], "E. equal once rounded, different before");
same(order(snap({ surabaya: 26.5, jakarta: 26.5, manila: 26.5 })), ["jakarta", "manila", "surabaya"], "a tie is settled by name");
{ const ids = Object.keys(REPORTED), all = new Set(); for (let r = 0; r < ids.length; r++) { const turned = [...ids.slice(r), ...ids.slice(0, r)]; all.add(order(snap(Object.fromEntries(turned.map(i => [i, REPORTED[i]])))).join()); all.add(order(snap(REPORTED), turned.map(city)).join()); } ok(all.size === 1, "F. the order changed with the order the answers, or the cities, were listed in"); }
{ const s = snap({ akola: 22, nanded: 21 }); same(order(s), ["akola", "nanded"], "G. before the hotter city answers"); Object.assign(s.cities, snap({ jakarta: 26 }).cities); same(order(s), ["jakarta", "akola", "nanded"], "G. after it answers"); }
{ const s = snap({ akola: 22, nanded: null, jakarta: { t: null }, manila: { t: "" }, hanoi: { t: "n/a" }, delhi: { t: NaN }, dhaka: { t: 999 }, mumbai: { t: undefined }, chennai: { t: 25, time: "soon" }, kolkata: { t: 25, offset: null } }); s.cities.colombo = null; s.cities.nanded = { ...s.cities.akola, t: null };
  same(order(s), ["akola"], "H. missing, null and unreadable values are left out, never read as 0"); }
{ const s = snap({ akola: 22 }), old = snap({ jakarta: 31 }, NOW - 61 * 60000), last = snap({ manila: 27 }, NOW - 59 * 60000), ahead = snap({ hanoi: 33 }, NOW + 40 * 60000); Object.assign(s.cities, old.cities, last.cities, ahead.cities);
  same(order(s), ["manila", "akola"], "H. a reading over an hour old, or dated ahead, is left out"); same(order(s, LIVE, NOW + 60 * 60000), ["hanoi"], "J. an hour on, only what is still fresh stays"); }
{ const f = C.readings(snap({ akola: { t: 22, feels: null, rh: null } }), LIVE, NOW)[0]; ok(f && f.feels === null && f.rh === null, "a missing feels-like or humidity stays missing, never 0"); }
{ const s = snap(Object.fromEntries(LIVE.map((c, i) => [c.id, 20 + i / 10]))), at = C.readings(s, LIVE, NOW).map(c => c.at); ok(at.length === LIVE.length && new Set(at).size === 1 && at[0] === NOW - 5 * 60000, "K. one moment in different time zones is read as one moment"); }
{ const more = [...LIVE, { id: "newcity", name: "New City", lat: 10, lon: 100, country: "India" }], s = snap({ akola: 22 }); same(order(s, more), ["akola"], "N. a new city with no reading yet"); s.cities.newcity = { ...s.cities.akola, t: 30 }; same(order(s, more), ["newcity", "akola"], "N. a new city once it has one"); }
ok(!order(null).length && !order({}).length && !order({ cities: {} }).length, "M. no data gives no cities");
// Open-Meteo's answer
const answer = (v, cities = LIVE) => cities.map((c, i) => ({ latitude: c.lat + 0.05, longitude: c.lon - 0.05, utc_offset_seconds: 19800, current_units: { temperature_2m: "°C" }, current: { time: local(NOW, 19800), temperature_2m: v(c, i), apparent_temperature: 20, relative_humidity_2m: 50 }, daily: { time: [], temperature_2m_max: [], apparent_temperature_max: [] } }));
{ const seed = LIVE.map((c, i) => Math.round((Math.sin(i * 7.3) * 14 + 24) * 10) / 10), raw = Object.fromEntries(LIVE.map((c, i) => [c.id, seed[i]])); same(order(C.parse(answer((c, i) => seed[i]), LIVE, NOW)), expected(raw, NAMES), "every city, against the order worked out separately");
  const wrong = Object.keys(raw); ok(wrong.join() !== expected(raw, NAMES).join(), "the separate answer tells a fixed list from a ranking"); }
{ const a = answer(() => 25); a[3] = { error: true }; a[4].current.temperature_2m = null; a[5].latitude += 20; a[6].current_units.temperature_2m = "°F"; const s = C.parse(a, LIVE, NOW); ok(Object.keys(s.cities).length === LIVE.length - 4 && [3, 4, 5, 6].every(i => !s.cities[LIVE[i].id]), "I. a part answer keeps the good cities and leaves out an error, an empty value, another place and another unit"); }
{ let threw = 0; for (const j of [{ error: true, reason: "limit" }, [], answer(() => 25).slice(1)]) try { C.parse(j, LIVE, NOW); } catch (e) { threw++; } ok(threw === 3, "I. an answer that does not match the cities asked for is refused, not matched by position"); }

const flat = require("./build-ticker.js").LEAN;   // the page file has its comments and spare spaces taken out, so compare the same way
const js = read("ticker.js"), builder = read("tools/build-ticker.js");
ok([C.rank, C.readings, C.num, C.instant, C.parse].every(f => js.includes(flat(String(f)))), "ticker.js does not carry the rules in tools/ticker-core.js: run node tools/build-ticker.js");
ok(JSON.stringify(JSON.parse(js.match(/var LIVE=(".*?")\.split/)[1]).split("|").map(c => c.split(",")).map(c => [c[0], +c[2], +c[3]])) === JSON.stringify(LIVE.map(c => [c.id, c.lat, c.lon])), "N. ticker.js lists other cities than data.js: run node tools/build-ticker.js");
ok(/shown = rank\(readings\(data, LIVE, Date\.now\(\)\)\)/.test(builder), "the strip no longer draws its order and temperatures from one list (paint() in tools/build-ticker.js)");
ok(!/ticker__set/.test(read("script.js")) && /CSTicker\.mount/.test(read("script.js")) && /src="\/ticker\.js\?v=\d+" defer><\/script>\s*<script src="\/script\.js/.test(read("story/index.html")), "/story/ draws its own ticker again, or loads /ticker.js after script.js: one ticker, one set of rules");
ok(/CSTicker\.now/.test(read("home-lively.js")) && !/bth-live-v1/.test(read("home-lively.js")), "the homepage's city snapshot reads its own copy of the weather, so it can differ from the strip");
if (bad.length) { bad.forEach(b => console.error("  FAIL " + b)); console.error(`ticker check: ${bad.length} of ${n} failed`); process.exit(1); }
console.log(`ticker: all ${n} checks passed (${LIVE.length} cities)`);
