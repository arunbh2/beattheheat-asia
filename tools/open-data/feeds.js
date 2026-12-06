// Common Shade: open, keyless data feeds read on a schedule (.github/workflows/open-data.yml) and kept as compact JSON in
// data/live/<feed>.json. No account, key or package: plain fetch in Node 22. Each feed says where it comes from, its
// licence and what it misses; tools/open-data/run.js fetches, validates and writes it, and keeps the last good copy
// (marked stale, with the error) when a fetch fails. Pages read the files through tools/open-data.js; nothing here is
// called from a visitor's browser.
"use strict";
const REGIONS = require("./regions.json");
const C = REGIONS.countries, ISO3 = C.map(c => c.iso3);

// latest observation per country from a list of {iso3, year, value, ...}
const latest = rows => Object.values(rows.reduce((m, r) => { const k = r.iso3 + "|" + (r.series || ""); if (!m[k] || r.year > m[k].year) m[k] = r; return m; }, {}));
const num = v => typeof v === "number" && isFinite(v) ? Math.round(v * 100) / 100 : null;

const WHO = [
  { code: "SDGPM25", label: "Annual mean fine particulate matter (PM2.5), whole country", unit: "µg/m³", dim1: "RESIDENCEAREATYPE_TOTL" },
  { code: "MDG_0000000026", label: "Maternal mortality ratio", unit: "per 100,000 live births" },
  { code: "MDG_0000000007", label: "Under-five mortality rate", unit: "per 1,000 live births", dim1: "SEX_BTSX" },
  { code: "NCDMORT3070", label: "Probability of dying between 30 and 70 from the four main noncommunicable diseases", unit: "%", dim1: "SEX_BTSX" }
];
const WB = [
  { code: "EG.ELC.ACCS.ZS", label: "Access to electricity", unit: "% of population" },
  { code: "SP.POP.65UP.TO.ZS", label: "Population aged 65 and over", unit: "% of population" },
  { code: "SP.URB.TOTL.IN.ZS", label: "Urban population", unit: "% of population" }
];
// what the OpenStreetMap feed counts near each city centre (the tag as mappers write it; never a measure of provision)
const OSM_TAGS = [
  { id: "drinking_water", label: "Drinking water points", tag: "amenity=drinking_water or water_point", q: '[amenity~"^(drinking_water|water_point)$"]' },
  { id: "toilets", label: "Public toilets", tag: "amenity=toilets", q: "[amenity=toilets]" },
  { id: "shelter", label: "Shelters", tag: "amenity=shelter", q: "[amenity=shelter]" },
  { id: "park", label: "Parks", tag: "leisure=park", q: "[leisure=park]" },
  { id: "health", label: "Hospitals and clinics", tag: "amenity=hospital or clinic", q: '[amenity~"^(hospital|clinic)$"]' }
];
const ILO_SEX = { SEX_T: "Total", SEX_F: "Women", SEX_M: "Men" };

const FEEDS = {
  "who-gho": {
    title: "Health baselines (WHO Global Health Observatory)",
    source: "World Health Organization, Global Health Observatory OData API", url: "https://www.who.int/data/gho/info/gho-odata-api",
    licence: "WHO's terms of use for Global Health Observatory data (see the source)", cadence: "monthly",
    coverage: "National modelled estimates; they say nothing about a city, a district or a group within a country, and are not about heat.",
    async fetch(get) {
      const rows = [];
      for (const ind of WHO) {
        const f = `SpatialDim in (${ISO3.map(c => `'${c}'`).join(",")})` + (ind.dim1 ? ` and Dim1 eq '${ind.dim1}'` : "");
        const j = await get(`https://ghoapi.azureedge.net/api/${ind.code}?$filter=${encodeURIComponent(f)}`, "json");
        for (const v of j.value || []) if (v.NumericValue != null) rows.push({ series: ind.code, iso3: v.SpatialDim, year: +v.TimeDim, value: num(v.NumericValue), low: num(v.Low), high: num(v.High) });
      }
      return { indicators: WHO.map(({ code, label, unit }) => ({ code, label, unit })), data: latest(rows) };
    }
  },
  "ilostat-informal": {
    title: "Informal employment (ILOSTAT, SDG indicator 8.3.1)",
    source: "International Labour Organization, ILOSTAT", url: "https://ilostat.ilo.org/data/",
    licence: "CC BY 4.0", cadence: "monthly",
    coverage: "Share of all employment that is informal, from labour force surveys; years differ by country. It does not show who works outdoors or in heat.",
    async fetch(get) {
      const t = await get(`https://rplumber.ilo.org/data/indicator/?id=SDG_0831_SEX_ECO_RT_A&ref_area=${ISO3.join("+")}&format=.csv`, "text");
      const lines = t.replace(/^﻿/, "").trim().split(/\r?\n/), head = lines.shift().split(",").map(h => h.replace(/"/g, ""));
      const ix = k => head.indexOf(k), rows = [];
      for (const l of lines) { const f = l.split(",").map(x => x.replace(/"/g, ""));
        if (f[ix("classif1")] !== "ECO_SECTOR_TOTAL" || !ILO_SEX[f[ix("sex")]]) continue;
        rows.push({ series: f[ix("sex")], sex: ILO_SEX[f[ix("sex")]], iso3: f[ix("ref_area")], year: +f[ix("time")], value: num(+f[ix("obs_value")]) }); }
      return { indicators: [{ code: "SDG_0831_SEX_ECO_RT_A", label: "Informal employment as a share of total employment", unit: "%" }], data: latest(rows) };
    }
  },
  "worldbank": {
    title: "Electricity, older people and cities (World Bank Open Data)",
    source: "World Bank, World Development Indicators API", url: "https://data.worldbank.org/",
    licence: "CC BY 4.0", cadence: "monthly",
    coverage: "National shares; electricity access says nothing about whether power is reliable or affordable on the hottest days.",
    async fetch(get) {
      const rows = [];
      for (const ind of WB) {
        const j = await get(`https://api.worldbank.org/v2/country/${ISO3.join(";")}/indicator/${ind.code}?format=json&mrnev=1&per_page=100`, "json");
        for (const v of (j[1] || [])) if (v.value != null) rows.push({ series: ind.code, iso3: v.countryiso3code, year: +v.date, value: num(v.value) });
      }
      return { indicators: WB, data: latest(rows) };
    }
  },
  "nasa-power": {
    title: "Sunshine on a flat surface, by city (NASA POWER)",
    source: "NASA Langley Research Center, POWER Project (climatology, 2001 to 2020)", url: "https://power.larc.nasa.gov/",
    licence: "Public domain (US Government work); NASA asks to be acknowledged", cadence: "quarterly",
    coverage: "Modelled from satellite data on a grid of about 50 km; it describes the sun's load on a roof, not the heat inside a building.",
    async fetch(get) {
      const rows = [];
      for (const c of require("../../data/core/LIVE_CITIES.json")) {
        const j = await get(`https://power.larc.nasa.gov/api/temporal/climatology/point?parameters=ALLSKY_SFC_SW_DWN&community=RE&longitude=${c.lon}&latitude=${c.lat}&format=JSON`, "json");
        const p = ((j.properties || {}).parameter || {}).ALLSKY_SFC_SW_DWN || {};
        const months = ["JAN", "FEB", "MAR", "APR", "MAY", "JUN", "JUL", "AUG", "SEP", "OCT", "NOV", "DEC"].map(m => p[m]);
        if (p.ANN == null) continue;
        const max = Math.max(...months), peak = months.indexOf(max);
        rows.push({ city: c.id, name: c.name, country: c.country, annual: num(p.ANN), peak_month: peak + 1, peak: num(max) });
      }
      return { indicators: [{ code: "ALLSKY_SFC_SW_DWN", label: "Average daily solar energy reaching a flat surface", unit: "kWh/m²/day" }], data: rows };
    }
  },
  "osm-places": {
    title: "Places tagged in OpenStreetMap, by city",
    source: "OpenStreetMap contributors, read through the Overpass API", url: "https://www.openstreetmap.org/copyright",
    licence: "Open Database Licence (ODbL) 1.0; © OpenStreetMap contributors", cadence: "monthly",
    coverage: "Counts what volunteers and local mappers have tagged within 5 km of each city's centre, not what exists: tagging depends on who has mapped a place, so a low count describes the map, not the city. There is no agreed tag for cooling centres, so none are counted, and a tag says nothing about whether a place is open, free, working or reachable. Each city appears on its own page only, never side by side.",
    async fetch(get) {
      // one city at a time, gently: one question per city (five counts), the main public server twice, then two others, a ten-minute budget.
      // Cities never read come first, then the oldest; a city read in the last 20 days is skipped, so the six-hourly run
      // fills gaps a few cities at a time and asks nothing once every city is fresh. A city not reached keeps its last counts.
      const R = 5000, rows = [], HOSTS = ["https://overpass-api.de/api/interpreter", "https://overpass.private.coffee/api/interpreter", "https://overpass.kumi.systems/api/interpreter"];
      let prev = []; try { prev = JSON.parse(require("fs").readFileSync(require("path").join(__dirname, "..", "..", "data", "live", "osm-places.json"), "utf8")).data || []; } catch (e) { /* first run */ }
      const until = Date.now() + 10 * 60e3, FRESH = 20 * 864e5, last = id => { const r = prev.find(x => x.city === id); return r ? Date.parse(r.map_as_of) || 0 : -1; };
      const ask = async q => { for (const h of [HOSTS[0], ...HOSTS]) { if (h === HOSTS[0]) await new Promise(res => setTimeout(res, 5000)); try { const j = await get(h + "?data=" + encodeURIComponent(q), "json", 1); const e = (j.elements || []).filter(x => x.type === "count"); if (e.length === OSM_TAGS.length && e.every(x => Number.isFinite(Number(x.tags.total)))) return { n: e.map(x => Number(x.tags.total)), base: (j.osm3s || {}).timestamp_osm_base }; console.log(`  ${new URL(h).host}: ${e.length} of ${OSM_TAGS.length} counts; ${String(j.remark || "no remark").slice(0, 120)}`); } catch (e) { console.log(`  ${new URL(h).host}: ${String(e.message).slice(0, 80)}`); } } return null; };
      const cities = require("../../data/core/LIVE_CITIES.json"), order = cities.slice().sort((a, b) => last(a.id) - last(b.id)), got = {};
      for (const c of order) {
        if (Date.now() - last(c.id) < FRESH) continue;
        if (Date.now() > until) { console.log(`  ${c.id}: not reached this time`); continue; }
        const r = await ask(`[out:json][timeout:60];${OSM_TAGS.map(t => `nwr(around:${R},${c.lat},${c.lon})${t.q};out count;`).join("")}`);
        if (r) got[c.id] = { city: c.id, name: c.name, country: c.country, lat: c.lat, lon: c.lon, radius_km: R / 1000, map_as_of: String(r.base || "").slice(0, 10), counts: Object.fromEntries(OSM_TAGS.map((t, i) => [t.id, r.n[i]])) };
        else console.log(`  ${c.id}: not read this time`);
        await new Promise(res => setTimeout(res, 3000));
      }
      for (const c of cities) { const row = got[c.id] || prev.find(r => r.city === c.id); if (row) rows.push(row); }
      console.log(`  osm-places: ${Object.keys(got).length} cities read now, ${rows.length} of ${cities.length} with counts`);
      return { kinds: OSM_TAGS.map(({ id, label, tag }) => ({ id, label, tag })), data: rows };
    }
  },
  "wmo-warnings": {
    title: "Official heat warnings in the WMO register",
    source: "World Meteorological Organization, Severe Weather Information Centre (CAP warnings from national services)", url: "https://severeweather.wmo.int/",
    licence: "WMO Unified Data Policy (Resolution 1, Cg-Ext 2021); each warning stays its issuing service's", cadence: "every six hours",
    coverage: "Only services that send their warnings to the WMO register appear; many national services in the region publish warnings on their own sites and apps instead. A missing warning here never means no warning was issued.",
    async fetch(get) {
      const j = await get("https://severeweather.wmo.int/v2/json/wmo_all.json", "json"), now = new Date().toISOString().replace("T", " ").slice(0, 19);
      const codes = Object.fromEntries(REGIONS.warning_countries.map(c => [c.iso2.toLowerCase(), c.name]));
      const items = (j.items || []).map(i => Object.assign({ svc: String(i.capURL || i.url || "").split("/")[0] }, i)).filter(i => codes[i.svc.split("-")[0]]);
      const heat = items.filter(i => /heat|high temperature|hot weather|extreme temperature/i.test(i.event + " " + i.headline) && !/low temperature|cold/i.test(i.event) && (!i.expires || i.expires > now));
      const services = [...new Set(items.map(i => i.svc))].sort().map(s => ({ service: s, country: codes[s.split("-")[0]] }));
      return { services, data: heat.map(i => ({ country: codes[i.svc.split("-")[0]], service: i.svc, event: i.event, headline: i.headline, area: i.areaDesc, severity: i.s, effective: i.effective, expires: i.expires })) };
    }
  }
};
module.exports = { OSM_TAGS, FEEDS, REGIONS, WHO, WB };
