#!/usr/bin/env node
// Afternoon heat indices for people in each covered city, for the national scaffold's "See" stage. For each city in
// data/core/LIVE_CITIES.json: one Open-Meteo archive request (ERA5 reanalysis, keyless) for the hourly weather of
// YEAR; the hottest month is the one with the highest mean daily maximum air temperature; for each afternoon hour
// (12:00 to 16:00 local) of that month WBGT (Liljegren) and UTCI are computed with city-heat/heat-indices-core.js,
// with the sun's position at the middle of the hour (Open-Meteo's radiation is the mean of the hour before).
// Writes data/site/heat-indices-cities.json (never edit by hand): the month, and the median and highest afternoon
// values. Modelled weather for a grid cell, in the sun, at the city's centre: not a measurement, not any person's exposure.
//   node research/2026-12/national-scaffold/indices/cities.js
"use strict";
const fs = require("fs"), path = require("path");
const ROOT = path.join(__dirname, "..", "..", "..", "..");
const C = require(path.join(ROOT, "city-heat", "heat-indices-core.js"));
const UA = "CommonShade-research/1.0 (non-commercial heat evidence site)";
const YEAR = 2025, OUT = path.join(ROOT, "data", "site", "heat-indices-cities.json");
const VARS = "temperature_2m,relative_humidity_2m,surface_pressure,wind_speed_10m,shortwave_radiation,direct_radiation";
const L = require(path.join(ROOT, "data", "core", "LIVE_CITIES.json"));
const CITIES = Array.isArray(L) ? L : Object.values(L);
const MONTHS = ["January", "February", "March", "April", "May", "June", "July", "August", "September", "October", "November", "December"];
const r1 = v => Math.round(v * 10) / 10;
const median = a => { const s = a.slice().sort((x, y) => x - y), m = s.length >> 1; return s.length % 2 ? s[m] : (s[m - 1] + s[m]) / 2; };
async function get(c) {
  const u = `https://archive-api.open-meteo.com/v1/archive?latitude=${c.lat}&longitude=${c.lon}&start_date=${YEAR}-01-01&end_date=${YEAR}-12-31&hourly=${VARS}&wind_speed_unit=ms&timezone=auto`;
  for (let i = 0; i < 4; i++) {
    try { const r = await fetch(u, { headers: { "User-Agent": UA }, signal: AbortSignal.timeout(90000) }); if (r.ok) return r.json(); } catch (e) { /* retry */ }
    await new Promise(res => setTimeout(res, 3000 * (i + 1)));
  }
  throw new Error("no answer for " + c.id);
}
(async () => {
  const out = {
    about: "Afternoon heat indices for people in each covered city, written by research/2026-12/national-scaffold/indices/cities.js. Do not edit by hand.",
    source: { name: "Open-Meteo Historical Weather API (ERA5 reanalysis)", url: "https://open-meteo.com/en/docs/historical-weather-api", licence: "CC BY 4.0", credit: "Weather data by Open-Meteo.com", retrieved: new Date().toISOString().slice(0, 10) },
    year: YEAR, hours: "12:00 to 16:00 local time", method: "WBGT by the Liljegren method and UTCI from its published polynomial, with mean radiant temperature from the solved globe temperature (city-heat/heat-indices-core.js).",
    what: "Modelled weather for the grid cell at the city's centre, in full sun: an estimate for a place, not a measurement and not any person's exposure. Shade, indoor air and work change it.",
    cities: {}
  };
  for (const c of CITIES) {
    const j = await get(c), h = j.hourly, n = h.time.length, off = j.utc_offset_seconds * 1000;
    const dayMax = {};
    for (let i = 0; i < n; i++) { const d = h.time[i].slice(0, 10), t = h.temperature_2m[i]; if (t != null && (dayMax[d] == null || t > dayMax[d])) dayMax[d] = t; }
    const byMonth = {};
    for (const [d, t] of Object.entries(dayMax)) { const m = +d.slice(5, 7); (byMonth[m] = byMonth[m] || []).push(t); }
    const means = Object.entries(byMonth).map(([m, a]) => [+m, a.reduce((x, y) => x + y, 0) / a.length]);
    const hot = means.sort((a, b) => b[1] - a[1])[0][0];
    const W = [], U = [], T = [];
    let notFitted = 0;
    for (let i = 0; i < n; i++) {
      const tm = h.time[i], hr = +tm.slice(11, 13);
      if (+tm.slice(5, 7) !== hot || hr < 12 || hr > 16) continue;
      const vals = [h.temperature_2m[i], h.relative_humidity_2m[i], h.surface_pressure[i], h.wind_speed_10m[i], h.shortwave_radiation[i], h.direct_radiation[i]];
      if (vals.some(v => v == null)) continue;
      const at = new Date(Date.parse(tm + ":00Z") - off - 30 * 60000);
      const x = C.hour({ t: vals[0], rh: vals[1], p: vals[2], wind: vals[3], sw: vals[4], direct: vals[5], cz: C.cosZenith(c.lat, c.lon, at) });
      if (!isFinite(x.wbgt) || !isFinite(x.utci)) continue;
      if (!x.fitted) notFitted++;
      W.push(x.wbgt); U.push(x.utci); T.push(vals[0]);
    }
    out.cities[c.id] = {
      name: c.name, country: c.country, month: MONTHS[hot - 1], mean_daily_max: r1(means[0][1]), afternoon_hours: W.length,
      air: { median: r1(median(T)), highest: r1(Math.max(...T)) },
      wbgt: { median: r1(median(W)), highest: r1(Math.max(...W)) },
      utci: { median: r1(median(U)), highest: r1(Math.max(...U)) },
      outside_fit: notFitted
    };
    process.stdout.write(`${c.id} ${MONTHS[hot - 1]} wbgt ${out.cities[c.id].wbgt.median}/${out.cities[c.id].wbgt.highest} utci ${out.cities[c.id].utci.median}/${out.cities[c.id].utci.highest}\n`);
  }
  fs.writeFileSync(OUT, JSON.stringify(out, null, 1) + "\n");
  console.log(`wrote ${path.relative(ROOT, OUT)} (${fs.statSync(OUT).size} bytes)`);
})();
