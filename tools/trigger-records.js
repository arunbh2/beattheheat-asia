// Common Shade: historical trigger levels and station-versus-grid basis risk for the cities with a heat record
// (/paying-when-heat-strikes/insurance/city-records/). Read-only over data/city-history/<city>.json, which
// .github/workflows/city-history.yml writes from NOAA station data and ERA5-Land (tools/city-history/run.js); nothing
// here fetches anything. Each city gets, from its yearly hottest day:
//   - empirical return levels (1991 to 2020, valid years only): the hottest-day level passed on average once in 2, 5
//     and 10 years, by Weibull plotting positions, with linear interpolation between ranks. A level needs enough years
//     (MIN_YEARS); otherwise it reads "needs a longer record", never an extrapolation.
//   - recent years (2021 to 2025) that passed the 1991 to 2020 one-in-five level, as "n of m valid years".
//   - basis risk, station against grid, only where a station passed the completeness rules AND its daytime record has
//     no step change (stationBreak in tools/city-history/stats.js): mean difference, 95th percentile of the absolute
//     difference, and how often the two agreed that a year passed its own one-in-five level.
// Words shared by the page and llms-full.txt are T below. Nothing here is a price, a quote or advice.
"use strict";
const fs = require("fs"), path = require("path");
const ROOT = path.join(__dirname, ".."), DIR = path.join(ROOT, "data", "city-history");
const BASE = [1991, 2020], RECENT = [2021, 2025], LEVELS = [2, 5, 10], MIN_YEARS = { 2: 10, 5: 15, 10: 25 };
const r1 = x => x == null ? null : Math.round(x * 10) / 10;

// return level for T years from annual maxima (Weibull: T = (n + 1) / rank), interpolated between ranks
function returnLevel(maxima, T) {
  const x = maxima.filter(v => typeof v === "number").sort((a, b) => b - a), n = x.length;
  if (n < (MIN_YEARS[T] || 25)) return null;
  const rank = (n + 1) / T; if (rank < 1 || rank > n) return null;
  const lo = Math.floor(rank), hi = Math.ceil(rank);
  return lo === hi ? x[lo - 1] : x[lo - 1] + (x[hi - 1] - x[lo - 1]) * (rank - lo);
}
const inYears = (years, [a, b]) => years.filter(y => y.year >= a && y.year <= b && typeof y.hottest === "number");
// nearest-rank percentile
const pct = (v, p) => { const s = v.slice().sort((a, b) => a - b); return s.length ? s[Math.min(s.length - 1, Math.ceil(p / 100 * s.length) - 1)] : null; };

function levels(years) {
  const base = inYears(years, BASE), out = { years: base.length };
  for (const T of LEVELS) out[`in${T}`] = r1(returnLevel(base.map(y => y.hottest), T));
  const recent = inYears(years, RECENT);
  out.recent = { valid: recent.length, passed: out.in5 == null ? null : recent.filter(y => y.hottest > out.in5).length, years: out.in5 == null ? [] : recent.filter(y => y.hottest > out.in5).map(y => y.year) };
  return out;
}

function cityRecord(d, meta) {
  const grid = d.background, st = d.station;
  const rec = { id: d.city, name: d.name, country: meta.country || "", lat: meta.lat, lon: meta.lon,
    grid: { source: grid.source.name, licence: grid.source.licence, model: grid.model, lat: r1(grid.grid.lat), lon: r1(grid.grid.lon), levels: levels(grid.years) },
    station: null, basis: null, why_no_basis: "" };
  if (!st) { rec.why_no_basis = "No nearby station passed the completeness rules, so only the grid record is shown."; return rec; }
  const broken = st.change && st.change.tmax && st.change.tmax.broken;
  rec.station = { id: st.id, name: st.name, km: st.km_from_centre, valid_years: st.valid_years, of: st.of, completeness_pct: r1(100 * st.valid_years / st.of), source: st.source.name, licence: st.source.licence,
    daytime_break: broken ? st.change.tmax.year : null, levels: broken ? null : levels(st.years) };
  if (broken) { rec.why_no_basis = `The station's daytime record shows a step change around ${st.change.tmax.year}, so its hottest days are not compared with the grid or used for levels.`; return rec; }
  const G = Object.fromEntries(grid.years.filter(y => typeof y.hottest === "number").map(y => [y.year, y.hottest]));
  const pairs = st.years.filter(y => typeof y.hottest === "number" && G[y.year] != null).map(y => ({ year: y.year, s: y.hottest, g: G[y.year] }));
  const diff = pairs.map(p => p.s - p.g), sL = rec.station.levels.in5, gL = rec.grid.levels.in5;
  const either = sL == null || gL == null ? [] : pairs.filter(p => p.s > sL || p.g > gL), both = either.filter(p => p.s > sL && p.g > gL);
  rec.basis = { pairs: pairs.length, mean_diff_c: r1(diff.reduce((a, b) => a + b, 0) / (diff.length || 1)), p95_abs_diff_c: r1(pct(diff.map(Math.abs), 95)),
    agree: { either: either.length, both: both.length, station_only: either.filter(p => p.s > sL && !(p.g > gL)).length, grid_only: either.filter(p => p.g > gL && !(p.s > sL)).length } };
  return rec;
}

function load() {
  const meta = Object.fromEntries(require("../data/core/LIVE_CITIES.json").map(c => [c.id, c]));
  return fs.readdirSync(DIR).filter(f => f.endsWith(".json")).map(f => JSON.parse(fs.readFileSync(path.join(DIR, f), "utf8")))
    .map(d => cityRecord(d, meta[d.city] || {})).sort((a, b) => a.country.localeCompare(b.country) || a.name.localeCompare(b.name));
}

const T = {
  title: "Trigger levels and basis risk, city by city",
  lede: "How often each city's hottest day has passed a given level since 1991, how recent years compare, and how far a nearby weather station and a modelled grid disagree. For learning how a heat trigger behaves, not for pricing.",
  disclaimer: "Exploratory open-data figures only. Not actuarial pricing, not insurance or financial advice, and not an offer or a quote. A real contract is designed and priced by its insurer with its own data and review.",
  what: [
    "A heat insurance contract pays when a measured value passes a level written into it. Two questions come first: how often has that level been passed before, and does the measurement match what people lived through?",
    "Each city here has two records of its hottest day each year: a modelled grid (ERA5-Land, about 9 km across) and, where one passed the completeness rules, a NOAA weather station within 35 km of the centre. The grid is not a measurement; the station is a single point, often an airport."
  ],
  terms: [
    ["Return level (one in 5 years)", "The hottest-day temperature passed, on average, once every five years in 1991 to 2020, read from that period's yearly hottest days. In a climate that was not changing, about one year in five would pass it."],
    ["Recent years passing it", "How many of the valid years from 2021 to 2025 passed the 1991 to 2020 one-in-five level. More than one of five suggests the old level is now passed more often."],
    ["Basis risk", "The gap between what the trigger measures and what people experience. Here only one part of it is shown: how far the station and the grid disagree on the same years."],
    ["Agreement", "Of the years in which either the station or the grid passed its own one-in-five level, how many both did. A year one passed and the other did not is a year a contract on one source would pay and a contract on the other would not."]
  ],
  limits: [
    "Both sources miss heat inside homes and workplaces, and much of the extra heat of dense neighbourhoods and tin roofs; neither is the heat a worker or household felt.",
    "Levels come from about 30 yearly values, so they are rough, and the one-in-ten level rests on the top three or four years. No level is extrapolated past the record.",
    "A station whose daytime record shows a step change (a move, new instruments or new surroundings) is left out of the levels and the comparison, as on the city pages.",
    "These use the single hottest day of each year. Contracts often use several days in a row, a heat index or wet-bulb temperature, or a season total; those are not computed here.",
    "Station years with missing days are left out rather than filled in; each station's completeness is shown."
  ],
  sources: "NOAA Global Historical Climatology Network Daily or Global Summary of the Day (public domain), through the NCEI Access Data Service; ERA5-Land reanalysis (Copernicus Climate Change Service) through the Open-Meteo Historical Weather API (CC BY 4.0). Processed by Common Shade; the yearly values are on each city's page under Heat over time.",
  licence: "The derived figures are shared under CC BY 4.0, with the licences of their sources."
};

const fmt = v => v == null ? "needs a longer record" : `${v.toFixed(1)} °C`;
function line(c) {
  const g = c.grid.levels, s = c.station && c.station.levels;
  const rec = L => L.in5 == null ? "" : ` Recent years passing the one-in-five level: ${L.recent.passed} of ${L.recent.valid}${L.recent.years.length ? ` (${L.recent.years.join(", ")})` : ""}.`;
  return [`${c.name} (${c.country}). Grid: one in 2 years ${fmt(g.in2)}, one in 5 ${fmt(g.in5)}, one in 10 ${fmt(g.in10)} (${g.years} years).${rec(g)}`,
    c.station ? (s ? `Station ${c.station.name}, ${c.station.km} km from the centre, ${c.station.valid_years} of ${c.station.of} years complete: one in 2 years ${fmt(s.in2)}, one in 5 ${fmt(s.in5)}, one in 10 ${fmt(s.in10)} (${s.years} years).${rec(s)}` : `Station ${c.station.name}: ${c.why_no_basis}`) : c.why_no_basis,
    c.basis ? `Station minus grid on the hottest day: mean ${c.basis.mean_diff_c > 0 ? "+" : ""}${c.basis.mean_diff_c.toFixed(1)} °C, 95th percentile of the gap ${c.basis.p95_abs_diff_c.toFixed(1)} °C (${c.basis.pairs} years). Of ${c.basis.agree.either} years in which either passed its one-in-five level, both did in ${c.basis.agree.both}.` : ""].filter(Boolean).join(" ");
}
function md(SITE) {
  const L = load();
  return [`### ${T.title}`, "", `${SITE}/paying-when-heat-strikes/insurance/city-records/ · data ${SITE}/paying-when-heat-strikes/insurance/city-records.json and .csv`, "", T.lede, "", T.disclaimer, "",
    ...T.terms.map(([k, v]) => `- ${k}: ${v}`), "", ...T.limits.map(x => `- Limit: ${x}`), "", ...L.map(c => `- ${line(c)}`), "", `Sources: ${T.sources}`, ""].join("\n");
}
function csv(L) {
  const head = ["city_id", "city", "country", "lat", "lon", "grid_years_1991_2020", "grid_1in2_c", "grid_1in5_c", "grid_1in10_c", "grid_recent_valid", "grid_recent_passed_1in5",
    "station_id", "station_name", "station_km", "station_completeness_pct", "station_daytime_break_year", "station_years_1991_2020", "station_1in2_c", "station_1in5_c", "station_1in10_c", "station_recent_valid", "station_recent_passed_1in5",
    "basis_years", "mean_station_minus_grid_c", "p95_abs_gap_c", "years_either_passed_1in5", "years_both_passed_1in5", "note"];
  const q = v => v == null ? "" : /[",\n]/.test(String(v)) ? `"${String(v).replace(/"/g, '""')}"` : String(v);
  const rows = L.map(c => { const g = c.grid.levels, st = c.station || {}, s = st.levels || {}, b = c.basis || { agree: {} };
    return [c.id, c.name, c.country, c.lat, c.lon, g.years, g.in2, g.in5, g.in10, g.recent.valid, g.recent.passed, st.id, st.name, st.km, st.completeness_pct, st.daytime_break, s.years, s.in2, s.in5, s.in10, (s.recent || {}).valid, (s.recent || {}).passed,
      b.pairs, b.mean_diff_c, b.p95_abs_diff_c, b.agree.either, b.agree.both, c.why_no_basis].map(q).join(","); });
  return [head.join(","), ...rows].join("\r\n") + "\r\n";
}

module.exports = { load, returnLevel, levels, cityRecord, pct, md, csv, line, T, BASE, RECENT, LEVELS, MIN_YEARS };
