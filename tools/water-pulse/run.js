#!/usr/bin/env node
// Common Shade: the water pulse. Reads modelled water figures for every covered city from Open-Meteo (keyless) and writes
// /v1/water/pulse.json at the site root, so the same address works on GitHub Pages and the partner API. Run daily by
// .github/workflows/water-pulse.yml; nothing is fetched in a reader's browser.
//   node tools/water-pulse/run.js           fetch and write
//   node tools/water-pulse/run.js --dry     fetch and print, write nothing
// - Figures only: each city's own modelled figures, dated, with what they are not. No tier, score or ranking (the owner's
//   decision, 6 December 2026); cities are listed alphabetically.
// - Three requests a run, each covering every city: weather (rain, reference evapotranspiration, vapour pressure deficit),
//   soil moisture 0 to 100 cm (ERA5-Land, a few days behind) and river discharge (GloFAS, nearest model river cell).
// - A failed request keeps that block's last good figures, marked stale with the date they were read. null stays null.
// - Local reports (data/local_ground_truth.json) and the structural baseline (data/structural_water_baseline.json) are
//   joined as they stand; a report older than its ttl_days reads as a historical reference.
// - Writes only when the content changed (generated_at alone is not a change) and refuses to write over 100 KB.
"use strict";
const ORIGIN = require("../site-origin.js");
const fs = require("fs"), path = require("path");
const ROOT = path.join(__dirname, "..", ".."), OUT = path.join(ROOT, "v1", "water", "pulse.json");
const UA = "CommonShade-water-pulse/1.0 (+" + ORIGIN.SITE + "/for-ai/)", SITE = require("../site-origin.js").SITE, MAX = 100 * 1024;
const T = require("../water-pulse-text.js");

const day = (d, n = 0) => new Date(Date.parse(d) + n * 864e5).toISOString().slice(0, 10);
const round = (v, n) => v == null || !Number.isFinite(v) ? null : Math.round(v * 10 ** n) / 10 ** n;
const sum = a => { const v = a.filter(x => x != null); return v.length === a.length && v.length ? v.reduce((s, x) => s + x, 0) : null; };
const max = a => { const v = a.filter(x => x != null); return v.length ? Math.max(...v) : null; };

async function get(url) {
  let last;
  for (let i = 0; i < 3; i++) {
    try {
      const r = await fetch(url, { headers: { "User-Agent": UA, Accept: "application/json" }, signal: AbortSignal.timeout(60000) });
      const j = await r.json().catch(() => null);
      if (!r.ok || !j || j.error) throw new Error(`${r.status} from ${new URL(url).host}${j && j.reason ? `: ${j.reason}` : ""}`);
      return Array.isArray(j) ? j : [j];
    } catch (e) { last = e; await new Promise(res => setTimeout(res, 3000 * (i + 1))); }
  }
  throw last;
}
const where = cities => `latitude=${cities.map(c => c.lat).join(",")}&longitude=${cities.map(c => c.lon).join(",")}`;

// each reader returns one object per city, in the same order, or throws
const READ = {
  async weather(cities, today) {
    const j = await get(`https://api.open-meteo.com/v1/forecast?${where(cities)}&daily=precipitation_sum,et0_fao_evapotranspiration&hourly=vapour_pressure_deficit&past_days=31&forecast_days=1&timezone=GMT`);
    return j.map(r => {
      const d = r.daily, i = d.time.indexOf(today), end = i < 0 ? d.time.length : i, at = k => d[k].slice(Math.max(0, end - 30), end);
      const h = r.hourly, hEnd = h.time.findIndex(t => t >= today + "T00:00"), hv = h.vapour_pressure_deficit.slice(Math.max(0, (hEnd < 0 ? h.time.length : hEnd) - 168), hEnd < 0 ? undefined : hEnd);
      return { as_of: day(today, -1), precip_30d_mm: round(sum(at("precipitation_sum")), 1), et0_7d_mm: round(sum(at("et0_fao_evapotranspiration").slice(-7)), 1), vpd_max_kpa: round(max(hv), 2) };
    });
  },
  async soil(cities, today) {
    const j = await get(`https://archive-api.open-meteo.com/v1/archive?${where(cities)}&start_date=${day(today, -14)}&end_date=${day(today, -1)}&hourly=soil_moisture_0_to_7cm,soil_moisture_7_to_28cm,soil_moisture_28_to_100cm&timezone=GMT`);
    return j.map(r => {
      const h = r.hourly; let k = h.time.length - 1;
      while (k >= 0 && [h.soil_moisture_0_to_7cm[k], h.soil_moisture_7_to_28cm[k], h.soil_moisture_28_to_100cm[k]].some(v => v == null)) k--;
      if (k < 0) return { as_of: null, soil_moisture_0_100cm: null };
      // depth-weighted mean of the three layers, in m³ of water per m³ of soil
      const v = (h.soil_moisture_0_to_7cm[k] * 7 + h.soil_moisture_7_to_28cm[k] * 21 + h.soil_moisture_28_to_100cm[k] * 72) / 100;
      return { as_of: h.time[k].slice(0, 10), soil_moisture_0_100cm: round(v, 3) };
    });
  },
  async river(cities, today) {
    const j = await get(`https://flood-api.open-meteo.com/v1/flood?${where(cities)}&daily=river_discharge&past_days=3&forecast_days=1`);
    return j.map(r => { const d = r.daily, i = d.time.indexOf(today); return { as_of: i < 0 ? null : today, glofas_discharge_m3s: i < 0 ? null : round(d.river_discharge[i], 2) }; });
  }
};

async function run({ dry = false, now = new Date() } = {}) {
  const today = now.toISOString().slice(0, 10);
  const cities = JSON.parse(fs.readFileSync(path.join(ROOT, "data/core/LIVE_CITIES.json"), "utf8")).slice().sort((a, b) => a.name.localeCompare(b.name));
  const prev = fs.existsSync(OUT) ? JSON.parse(fs.readFileSync(OUT, "utf8")) : null;
  const prevCity = id => ((prev && prev.cities) || []).find(c => c.city_id === id);
  const L = JSON.parse(fs.readFileSync(path.join(ROOT, "data/local_ground_truth.json"), "utf8"));
  const S = JSON.parse(fs.readFileSync(path.join(ROOT, "data/structural_water_baseline.json"), "utf8"));
  const got = {}, errors = {};
  for (const k of Object.keys(READ)) {
    try { got[k] = await READ[k](cities, today); if (got[k].length !== cities.length) throw new Error(`${got[k].length} answers for ${cities.length} cities`); }
    catch (e) { errors[k] = String(e.message).slice(0, 160); console.log(`  ${k}: ${errors[k]}; last good figures kept`); }
  }
  const out = {
    _meta: {
      title: T.W.title, citation: T.CITATION, canonical_url: `${SITE}/v1/water/pulse.json`, licence: "CC BY 4.0 (Common Shade's compilation; upstream terms in attribution)",
      schema_version: 1, generated_at: now.toISOString().slice(0, 19) + "Z", content_changed: null, cadence: "daily at 00:15 UTC",
      what_it_is_not: T.W.not, fields: T.FIELDS, stale: Object.keys(errors), errors
    },
    attribution: T.ATTRIBUTION,
    cities: cities.map((c, i) => {
      const old = prevCity(c.id), lp = {};
      for (const k of Object.keys(READ)) {
        if (got[k]) lp[k] = Object.assign({ stale: false }, got[k][i]);
        else if (old && old.live_pulse[k]) lp[k] = Object.assign({}, old.live_pulse[k], { stale: true });
        else lp[k] = { stale: true, as_of: null };
      }
      return {
        city_id: c.id, name: c.name, country: c.country, lat: c.lat, lon: c.lon, canonical_url: `${SITE}/cities/${c.id}/#water-pulse`,
        live_pulse: {
          precip_30d_mm: lp.weather.precip_30d_mm ?? null, et0_7d_mm: lp.weather.et0_7d_mm ?? null, vpd_max_kpa: lp.weather.vpd_max_kpa ?? null,
          soil_moisture_0_100cm: lp.soil.soil_moisture_0_100cm ?? null, glofas_discharge_m3s: lp.river.glofas_discharge_m3s ?? null,
          weather: { as_of: lp.weather.as_of ?? null, stale: lp.weather.stale }, soil: { as_of: lp.soil.as_of ?? null, stale: lp.soil.stale }, river: { as_of: lp.river.as_of ?? null, stale: lp.river.stale }
        },
        structural_baseline: (S.cities || {})[c.id] || null,
        local_ground_truth: (L.cities || {})[c.id] ? T.report(L.cities[c.id], today) : null
      };
    })
  };
  const strip = o => JSON.stringify(Object.assign({}, o, { _meta: Object.assign({}, o._meta, { generated_at: null, content_changed: null }) }));
  const changed = !prev || strip(prev) !== strip(out);
  out._meta.content_changed = changed ? out._meta.generated_at : prev._meta.content_changed;
  const text = JSON.stringify(out, null, 1) + "\n";
  if (Buffer.byteLength(text) > MAX) throw new Error(`pulse.json would be ${Buffer.byteLength(text)} bytes, over the 100 KB limit; nothing written`);
  console.log(`water pulse: ${cities.length} cities, ${Buffer.byteLength(text)} bytes, ${Object.keys(errors).length ? `stale: ${Object.keys(errors).join(", ")}` : "all blocks read"}${changed ? "" : ", no change"}`);
  if (dry) { console.log(text.slice(0, 1200)); return { out, changed }; }
  if (changed) { fs.mkdirSync(path.dirname(OUT), { recursive: true }); fs.writeFileSync(OUT, text); }
  return { out, changed };
}

module.exports = { run, READ, OUT, MAX };
if (require.main === module) run({ dry: process.argv.includes("--dry") }).catch(e => { console.error(e.message); process.exit(1); });
