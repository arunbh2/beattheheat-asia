// The rules behind the live temperature ticker, with nothing about the page in them: which readings may be shown, and in
// what order. tools/build-ticker.js copies these functions, as written, into /ticker.js, so the browser runs exactly what
// tools/check-ticker.js tests. Plain ES5: they run on old phones.
//   num(v)                          a number, or null: a missing, empty or unreadable value never becomes 0
//   instant(c)                      the moment a reading stands for, from the city's local time and its offset from UTC
//   readings(snapshot, cities, now) the cities whose reading can be shown now, each { id, name, ..., t, feels, rh, at }
//   rank(list)                      by air temperature before rounding, highest first; equal readings by name, then id
//   parse(json, cities, now)        Open-Meteo's answer as the snapshot every page shares (localStorage "bth-live-v1")
// Open-Meteo's current values are modelled in 15-minute steps. The site asks again after 30 minutes, so a reading in use is
// normally under 50 minutes old; past STALE (an hour, as on the wet-bulb wall) the refreshes have failed and it is dropped.
"use strict";
var STALE = 60 * 60 * 1000, AHEAD = 20 * 60 * 1000;

function num(v) { if (typeof v === "string" && v.trim() !== "") v = Number(v); return typeof v === "number" && isFinite(v) ? v : null; }
function instant(c) {
  var off = num(c.offset), m = typeof c.time === "string" && /^\d{4}-\d\d-\d\dT\d\d:\d\d$/.test(c.time) ? Date.parse(c.time + ":00Z") : NaN;
  return off === null || !isFinite(m) ? null : m - off * 1000;
}
function readings(snapshot, cities, now) {
  var held = snapshot && snapshot.cities || {}, out = [];
  cities.forEach(function (c) {
    var d = held[c.id]; if (!d || typeof d !== "object") return;
    var t = num(d.t), at = instant(d), feels = num(d.feels), rh = num(d.rh);
    if (t === null || t < -60 || t > 60 || at === null || now - at > STALE || at - now > AHEAD) return;
    out.push({ id: c.id, name: c.name, country: c.country, wbgt: c.wbgt, t: t, feels: feels, rh: rh !== null && rh >= 0 && rh <= 100 ? rh : null, at: at, offset: num(d.offset), days: d.days });
  });
  return out;
}
function rank(list) {
  return list.slice().sort(function (a, b) { return b.t - a.t || (a.name < b.name ? -1 : a.name > b.name ? 1 : a.id < b.id ? -1 : a.id > b.id ? 1 : 0); });
}
function parse(json, cities, now) {
  var m = Array.isArray(json) ? json : [json], out = { at: now, cities: {}, wbgt: null };
  if (m.length !== cities.length) throw new Error("the answer does not match the cities asked for");
  cities.forEach(function (c, i) {
    var d = m[i], u = d && d.current_units && d.current_units.temperature_2m;
    if (!d || !d.current || num(d.current.temperature_2m) === null || (u && u !== "°C")) return;
    // each place in the answer is matched to its city: a grid point more than a degree away is another place
    if (num(d.latitude) !== null && (Math.abs(d.latitude - c.lat) > 1 || Math.abs(d.longitude - c.lon) > 1)) return;
    var day = d.daily || {};
    out.cities[c.id] = { time: d.current.time, offset: num(d.utc_offset_seconds), t: num(d.current.temperature_2m), feels: num(d.current.apparent_temperature), rh: num(d.current.relative_humidity_2m),
      days: (day.time || []).map(function (dt, k) { return { date: dt, max: num((day.temperature_2m_max || [])[k]), feelsMax: num((day.apparent_temperature_max || [])[k]) }; }) };
  });
  return out;
}

module.exports = { STALE: STALE, AHEAD: AHEAD, num: num, instant: instant, readings: readings, rank: rank, parse: parse };
module.exports.source = "var STALE = " + STALE + ", AHEAD = " + AHEAD + ";\n" + [num, instant, readings, rank, parse].map(String).join("\n");
