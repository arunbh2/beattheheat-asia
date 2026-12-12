#!/usr/bin/env node
// India, district by district: judge the observed series by the fixed rules and write what may be published.
//
// Reads data/atlas-india/series/<state>.json (observed.py) and applies atlas/india/atlas-core.js, the only place the
// rules live:
//   - the unit rule (RULES.unit): district values show only where the median district holds a whole 0.5-degree cell;
//     otherwise the state's value only, with the reason
//   - validation (RULES.validation), state by state and indicator by indicator, against IMD's gridded record and the
//     GSOD stations that pass completeness; an indicator that does not pass publishes no value in that state
//   - trends (RULES.trend): Theil-Sen with the modified Mann-Kendall test
// and writes data/atlas-india/observed/<state>.json. tools/check-atlas-india.js recomputes every verdict from the
// stored series and fails if one differs.
//
// Figures per district and indicator (area-weighted, with the people-weighted figure beside it):
//   normal   the average a year, 1991-2020 (the WMO standard period), from complete years only
//   recent   the average a year over the last ten years of the record
//   base     the average over the projections' reference period, 1995-2014, every year complete (for projectedCheck)
//   change   the Theil-Sen change across the whole record, in days a year (or degrees), with the test's p value;
//            the overlap line reads this figure for days over 40 C (RULES.overlap.hotDaysRiseAtLeast)
"use strict";
const fs = require("fs"), path = require("path");
const ROOT = path.join(__dirname, "..", "..", "..");
const A = require(path.join(ROOT, "atlas/india/atlas-core.js"));
const SER = path.join(ROOT, "data/atlas-india/series"), OUT = process.env.IHA_OUT ? path.join(process.env.IHA_OUT, "observed") : path.join(ROOT, "data/atlas-india/observed");  // IHA_OUT: reproduce.js writes elsewhere and compares
const SIDE = process.env.IHA_OUT || __dirname;
const spine = JSON.parse(fs.readFileSync(path.join(ROOT, "data/atlas-india/spine.json"), "utf8"));
const W = JSON.parse(fs.readFileSync(path.join(ROOT, "data/atlas-india/weights/cpc050.json"), "utf8")).districts;
const UNITS = require("./units.js")("cpc050");
const NORMAL = [1991, 2020], RECENT = 10, BASE = A.RULES.projections.baseline, HITS = { hot40: true };
const num = (a) => (a || []).map((x) => (x == null ? NaN : x));
const r2 = (x, d = 2) => (isFinite(x) ? +x.toFixed(d) : null);

function summary(years, vals) {
  const v = num(vals), last = years[years.length - 1];
  const pick = (a, b) => v.filter((x, i) => years[i] >= a && years[i] <= b && isFinite(x));
  const nn = pick(NORMAL[0], NORMAL[1]), rc = pick(last - RECENT + 1, last), bs = pick(BASE[0], BASE[1]), t = A.trend(years, v);
  const span = years[years.length - 1] - years[0];
  return {
    normal: nn.length >= 20 ? r2(A.mean(nn)) : null, normalYears: nn.length,
    recent: rc.length >= 7 ? r2(A.mean(rc)) : null, recentYears: rc.length,
    base: bs.length === BASE[1] - BASE[0] + 1 ? r2(A.mean(bs)) : null,
    change: t.n >= 20 && isFinite(t.slope) ? r2(t.slope * span) : null, perDecade: r2(t.perDecade, 3), p: r2(t.p, 4), significant: !!t.significant, n: t.n
  };
}

function main() {
  if (!fs.existsSync(SER)) { console.error("observed.js: no series; run observed.py first"); process.exit(1); }
  fs.mkdirSync(OUT, { recursive: true });
  const report = [];
  spine.states.forEach((st) => {
    const f = path.join(SER, st.id + ".json");
    if (!fs.existsSync(f)) return;
    const S = JSON.parse(fs.readFileSync(f, "utf8")), years = S.years;
    const unit = UNITS[st.id];
    const validation = {}, stateOut = {};
    A.IND.forEach((ind) => {
      const cand = num(S.stateSeries && S.stateSeries.area[ind]), ref = num(S.imd && S.imd[ind]);
      const hits = HITS[ind] && S.hits && S.hits[ind] ? { refHot: S.hits[ind].refHot, bothHot: S.hits[ind].bothHot } : null;
      const stationScores = S.stations.map((s) => ({ id: s.id, r: s.ind[ind].r == null ? NaN : s.ind[ind].r, years: s.ind[ind].years })).filter((s) => isFinite(s.r));
      const v = A.validate(cand, ref, hits, stationScores);
      if (!HITS[ind]) v.tests.forEach((t) => { if (t.name === "hit-rate") t.note = "not tested for this indicator: the day-by-day comparison was kept for days over 40 °C only"; });
      validation[ind] = Object.assign({}, v, {
        bias: r2(v.bias), biasTolerance: r2(v.biasTolerance), meanRef: r2(v.meanRef), meanCand: r2(v.meanCand), r: v.r == null ? undefined : r2(v.r, 4),
        hitRate: v.hitRate == null ? undefined : r2(v.hitRate, 4), stationR: v.stationR == null ? undefined : r2(v.stationR, 4),
        tests: v.tests.map((t) => Object.assign({}, t, { value: t.value == null ? null : r2(t.value, 4), limit: r2(t.limit, 4) })),
        series: { cand: cand.map((x) => (isFinite(x) ? x : null)), ref: ref.map((x) => (isFinite(x) ? x : null)) },
        hits, stationScores: stationScores.map((s) => ({ id: s.id, r: s.r, years: s.years }))
      });
      if (v.pass && S.stateSeries) stateOut[ind] = { area: summary(years, S.stateSeries.area[ind]), people: S.stateSeries.people ? summary(years, S.stateSeries.people[ind]) : null };
      report.push({ state: st.id, ind, pass: v.pass, held: v.held || null, years: v.years });
    });
    const districts = S.districts.map((d) => {
      const meta = st.districts.find((x) => x.id === d.id), o = { id: d.id, name: meta.name };
      if (unit.unit !== "district") return o;
      if (d.noCells) return Object.assign(o, { noCells: true });
      // the grid's land cells hold too little of the district (a coast the record's land mask left out): no figure, with the reason
      if (d.inGrid != null && d.inGrid < A.RULES.conservation.areaShareOfDistricts) return Object.assign(o, { partGrid: true, inGrid: d.inGrid });
      A.IND.forEach((ind) => {
        if (!validation[ind].pass) return;
        const a = summary(years, d.area[ind]), p = d.people ? summary(years, d.people[ind]) : null;
        o[ind] = { value: a.normal, recent: a.recent, change: a.change, perDecade: a.perDecade, p: a.p, significant: a.significant, n: a.n, people: p && { value: p.normal, recent: p.recent, change: p.change } };
      });
      return o;
    });
    const rec = {
      state: st.id, name: st.name, source: "NOAA CPC Global Unified Temperature, 0.5 degree", firstYear: years[0], lastYear: years[years.length - 1],
      normal: NORMAL, recent: [years[years.length - 1] - RECENT + 1, years[years.length - 1]],
      unit: { unit: unit.unit, cellKm2: r2(unit.cellKm2, 0), cellsPerMedianDistrict: r2(unit.cells.district, 2), reason: unit.reason || null },
      imdMissingYears: S.imdMissingYears, stations: S.stations.map((s) => ({ id: s.id, name: s.name, lat: s.lat, lon: s.lon })),
      validation, stateValues: stateOut, districts
    };
    fs.writeFileSync(path.join(OUT, st.id + ".json"), JSON.stringify(rec) + "\n");
  });
  fs.writeFileSync(path.join(SIDE, "validation.json"), JSON.stringify(report, null, 1) + "\n");
  const pass = report.filter((r) => r.pass).length;
  console.log(`observed.js: ${report.length} state-indicator pairs judged, ${pass} pass`);
}
main();
