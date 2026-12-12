// Common Shade: India, district by district. The rules the atlas keeps, written down before any result was computed
// (briefs/india-heat-atlas-prompt.md, Phase 0, 12 December 2026) and shared by the pipeline's checks, the builder, the
// page script and tools/check-atlas-india.js, so a threshold cannot be tuned after the figures are seen.
//   unitFor(...)        the unit an indicator is published at in a state: sub-district, district or state
//   validate(...)       an observed indicator against India's own gridded record and the stations that pass
//   projectedCheck(...) whether the models' own baseline is close enough to the record to show absolute values
//   cckpCheck(...)      agreement with the World Bank CCKP national averages the site already holds
//   ensemble(...)       median, 10th and 90th percentiles and sign agreement across models
//   theilSen, mannKendall  trend and its test, with the variance corrected for autocorrelation (Hamed and Rao 1998)
//   yearCounts(...)     whether a year's record is complete enough to count (the city history rules)
//   largestRemainder    integer shares that add up exactly to a total (population conservation)
//   overlap(...)        the fixed-line overlap view: two lines, each with its source, no classes, no order
//   colour(...)         a continuous colour for a value on the page's own scale (no classes); diverge(...) for a change
// Nothing here ranks a place. Fixed lines (40 °C, 26 °C, 30 °C) are counting lines with their sources, not medical limits.
(function (root, make) { if (typeof module === "object" && module.exports) module.exports = make(); else root.CSAtlasIndia = make(); })(this, function () {
  "use strict";
  var KM_PER_DEG = 111.32;

  // ---- The rules, fixed 12 December 2026 -------------------------------------------------------------------------
  var RULES = {
    fixed: "2026-12-12",
    unit: {
      // A finer unit is published only where its median polygon holds at least one whole cell of the indicator's grid.
      minCellsPerMedianPolygon: 1,
      order: ["sub-district", "district", "state"]
    },
    completeness: { maxMissingDaysYear: 15, maxMissingDaysMonth: 3 },
    validation: {
      // against India Meteorological Department gridded data, state by state, yearly counts over the common years
      imd: { minYears: 20, biasDaysFloor: 3, biasShare: 0.25, minR: 0.7, minHitRate: 0.6, minHotCellDays: 30, rareMean: 1 },
      // against every NOAA GSOD station in the state that passes the completeness rules, station against its cell
      stations: { minYears: 20, minR: 0.5, minStations: 2 }
    },
    projections: {
      // the models' own 1995-2014 baseline against the observed record for the same years, before absolute values show
      baseline: [1995, 2014], periods: [[2021, 2040], [2041, 2060]], warmingLevels: [1.5, 2],
      absBiasDaysFloor: 5, absBiasShare: 0.3,
      robustShare: 0.8,             // sign agreement: IPCC AR6 Atlas "simple approach", 80% of models
      minModels: 5
    },
    cckp: { daysFloor: 5, daysShare: 0.25, hottestDayC: 0.5 },
    conservation: { populationExact: true, areaShareTolerance: 0.1, areaShareOfDistricts: 0.9, stateAreaTolerance: 0.03, weightTolerance: 1e-6 },
    budgets: { districtPathsGzip: 60 * 1024, subDistrictPathsGzip: 150 * 1024, openDataFile: 100 * 1024, stateBundleGzip: 100 * 1024 },
    overlap: { hotDaysRiseAtLeast: 5, waterOnPremisesBelowPct: 50 },
    trend: { alpha: 0.05 }
  };

  // ---- Units --------------------------------------------------------------------------------------------------------
  function cellAreaKm2(resDeg, lat) { return (resDeg * KM_PER_DEG) * (resDeg * KM_PER_DEG * Math.cos(lat * Math.PI / 180)); }
  function median(a) { var s = a.filter(isFinite).slice().sort(function (x, y) { return x - y; }); var n = s.length; if (!n) return NaN; return n % 2 ? s[(n - 1) / 2] : (s[n / 2 - 1] + s[n / 2]) / 2; }
  // levels: { "sub-district": [areas km2] | null, "district": [areas km2] }; returns { unit, reason, cells: {level: cells per median polygon} }
  function unitFor(resDeg, lat, levels) {
    var cell = cellAreaKm2(resDeg, lat), cells = {}, i, lv;
    for (i = 0; i < RULES.unit.order.length - 1; i++) {
      lv = RULES.unit.order[i];
      if (!levels[lv] || !levels[lv].length) continue;
      cells[lv] = median(levels[lv]) / cell;
      if (cells[lv] >= RULES.unit.minCellsPerMedianPolygon) return { unit: lv, cells: cells, cellKm2: cell, reason: i === 0 ? null : finerReason(cells, cell) };
    }
    return { unit: "state", cells: cells, cellKm2: cell, reason: finerReason(cells, cell) };
  }
  function finerReason(cells, cell) {
    var held = Object.keys(cells).filter(function (k) { return cells[k] < RULES.unit.minCellsPerMedianPolygon; });
    return held.map(function (k) { return "The median " + k + " holds " + cells[k].toFixed(2) + " of one grid cell (about " + Math.round(cell) + " km²), so the data cannot tell neighbouring " + k + "s apart."; }).join(" ");
  }

  // ---- Completeness -------------------------------------------------------------------------------------------------
  // missingByMonth: 12 numbers; returns true when the year counts
  function yearCounts(missingByMonth) {
    var c = RULES.completeness, t = 0;
    for (var m = 0; m < 12; m++) { if ((missingByMonth[m] || 0) > c.maxMissingDaysMonth) return false; t += missingByMonth[m] || 0; }
    return t <= c.maxMissingDaysYear;
  }

  // ---- Statistics ---------------------------------------------------------------------------------------------------
  function mean(a) { var s = 0, n = 0; a.forEach(function (v) { if (isFinite(v)) { s += v; n++; } }); return n ? s / n : NaN; }
  function pearson(x, y) {
    var mx = mean(x), my = mean(y), sxy = 0, sxx = 0, syy = 0;
    for (var i = 0; i < x.length; i++) { var dx = x[i] - mx, dy = y[i] - my; sxy += dx * dy; sxx += dx * dx; syy += dy * dy; }
    return sxx > 0 && syy > 0 ? sxy / Math.sqrt(sxx * syy) : NaN;
  }
  // percentile, linear interpolation between order statistics (numpy's default, Hyndman and Fan type 7)
  function percentile(a, p) {
    var s = a.filter(isFinite).slice().sort(function (x, y) { return x - y; }); if (!s.length) return NaN;
    var h = (s.length - 1) * p, lo = Math.floor(h), hi = Math.ceil(h); return s[lo] + (h - lo) * (s[hi] - s[lo]);
  }
  // values: one change per model (NaN for a model missing the scenario, which is left out, never filled)
  function ensemble(values) {
    var v = values.filter(isFinite), n = v.length, up = v.filter(function (x) { return x > 0; }).length, down = v.filter(function (x) { return x < 0; }).length;
    var agree = Math.max(up, down), sign = up > down ? 1 : down > up ? -1 : 0;
    return { n: n, median: median(v), p10: percentile(v, 0.1), p90: percentile(v, 0.9), sign: sign, agree: agree,
      robust: n >= RULES.projections.minModels && agree / n >= RULES.projections.robustShare, enough: n >= RULES.projections.minModels };
  }
  function theilSen(years, vals) {
    var s = [];
    for (var i = 0; i < years.length; i++) for (var j = i + 1; j < years.length; j++) if (years[j] !== years[i] && isFinite(vals[i]) && isFinite(vals[j])) s.push((vals[j] - vals[i]) / (years[j] - years[i]));
    var slope = median(s), iy = [], k;
    for (k = 0; k < years.length; k++) if (isFinite(vals[k])) iy.push(vals[k] - slope * years[k]);
    return { slope: slope, intercept: median(iy) };
  }
  function normCdf(z) { var t = 1 / (1 + 0.2316419 * Math.abs(z)), d = 0.3989422804014327 * Math.exp(-z * z / 2), p = d * t * (0.3193815 + t * (-0.3565638 + t * (1.781478 + t * (-1.821256 + t * 1.330274)))); return z > 0 ? 1 - p : p; }
  function ranks(a) { var idx = a.map(function (v, i) { return i; }).sort(function (x, y) { return a[x] - a[y]; }), r = new Array(a.length), i = 0; while (i < idx.length) { var j = i; while (j + 1 < idx.length && a[idx[j + 1]] === a[idx[i]]) j++; for (var k = i; k <= j; k++) r[idx[k]] = (i + j) / 2 + 1; i = j + 1; } return r; }
  // Modified Mann-Kendall (Hamed and Rao 1998): the variance of S is inflated by the significant lag autocorrelations of
  // the ranks of the detrended series. Returns { s, z, p, ratio }.
  function mannKendall(years, vals) {
    var y = [], v = []; years.forEach(function (yr, i) { if (isFinite(vals[i])) { y.push(yr); v.push(vals[i]); } });
    var n = v.length, s = 0, i, j;
    for (i = 0; i < n; i++) for (j = i + 1; j < n; j++) s += Math.sign(v[j] - v[i]);
    var ties = {}; v.forEach(function (x) { ties[x] = (ties[x] || 0) + 1; });
    var tieSum = 0; Object.keys(ties).forEach(function (k) { var t = ties[k]; tieSum += t * (t - 1) * (2 * t + 5); });
    var varS = (n * (n - 1) * (2 * n + 5) - tieSum) / 18;
    var ts = theilSen(y, v), det = v.map(function (x, k) { return x - ts.slope * y[k]; }), r = ranks(det), mr = mean(r), den = 0, sum = 0;
    r.forEach(function (x) { den += (x - mr) * (x - mr); });
    var bound = 1.96 / Math.sqrt(n);
    for (var lag = 1; lag < n - 1; lag++) {
      var num = 0; for (i = 0; i < n - lag; i++) num += (r[i] - mr) * (r[i + lag] - mr);
      var rho = den > 0 ? num / den : 0;
      if (Math.abs(rho) > bound) sum += (n - lag) * (n - lag - 1) * (n - lag - 2) * rho;
    }
    var ratio = 1 + 2 / (n * (n - 1) * (n - 2)) * sum; if (!(ratio > 0)) ratio = 1;
    var vs = varS * ratio, z = s > 0 ? (s - 1) / Math.sqrt(vs) : s < 0 ? (s + 1) / Math.sqrt(vs) : 0;
    return { s: s, z: z, p: 2 * (1 - normCdf(Math.abs(z))), ratio: ratio, n: n };
  }
  function trend(years, vals) { var ts = theilSen(years, vals), mk = mannKendall(years, vals); return { slope: ts.slope, perDecade: ts.slope * 10, p: mk.p, significant: mk.p < RULES.trend.alpha, n: mk.n }; }

  // ---- Validation ---------------------------------------------------------------------------------------------------
  // cand, ref: yearly counts for the same years (NaN for a year that does not count). hits: { refHot, bothHot } cell-days.
  // stations: [{ id, r, years }] for stations that passed completeness, each against its own cell.
  function validate(cand, ref, hits, stations) {
    var V = RULES.validation, out = { tests: [] }, pairs = [], i;
    // a year counts only when both records hold a number (a null is a missing year, never zero)
    for (i = 0; i < cand.length; i++) if (typeof cand[i] === "number" && isFinite(cand[i]) && typeof ref[i] === "number" && isFinite(ref[i])) pairs.push([cand[i], ref[i]]);
    var c = pairs.map(function (p) { return p[0]; }), r = pairs.map(function (p) { return p[1]; });
    var mc = mean(c), mr = mean(r), bias = mc - mr, tol = Math.max(V.imd.biasDaysFloor, V.imd.biasShare * mr);
    out.years = pairs.length; out.bias = bias; out.biasTolerance = tol; out.meanRef = mr; out.meanCand = mc;
    if (pairs.length < V.imd.minYears) { out.pass = false; out.held = "too-few-years"; return out; }
    out.tests.push({ name: "bias", value: bias, limit: tol, pass: Math.abs(bias) <= tol });
    if (mr < V.imd.rareMean && mc < V.imd.rareMean) {
      out.rare = true; out.tests.push({ name: "rare", value: mr, limit: V.imd.rareMean, pass: true });
    } else {
      out.r = pearson(c, r); out.tests.push({ name: "correlation", value: out.r, limit: V.imd.minR, pass: out.r >= V.imd.minR });
      if (hits && hits.refHot >= V.imd.minHotCellDays) { out.hitRate = hits.bothHot / hits.refHot; out.tests.push({ name: "hit-rate", value: out.hitRate, limit: V.imd.minHitRate, pass: out.hitRate >= V.imd.minHitRate }); }
      else out.tests.push({ name: "hit-rate", value: null, limit: V.imd.minHitRate, pass: true, note: "too few hot cell-days in the reference to test" });
    }
    var st = (stations || []).filter(function (s) { return s.years >= V.stations.minYears && isFinite(s.r); });
    out.stations = st.length;
    if (st.length >= V.stations.minStations && !out.rare) { out.stationR = median(st.map(function (s) { return s.r; })); out.tests.push({ name: "stations", value: out.stationR, limit: V.stations.minR, pass: out.stationR >= V.stations.minR }); }
    out.pass = out.tests.every(function (t) { return t.pass; });
    if (!out.pass) out.held = out.tests.filter(function (t) { return !t.pass; }).map(function (t) { return t.name; }).join(", ");
    return out;
  }
  // the models' own baseline (ensemble median of 1995-2014) against the observed record for the same years
  function projectedCheck(modelBaseline, observed) {
    var P = RULES.projections, tol = Math.max(P.absBiasDaysFloor, P.absBiasShare * observed), d = modelBaseline - observed;
    return { diff: d, tolerance: tol, showAbsolute: Math.abs(d) <= tol };
  }
  function cckpCheck(ours, cckp, kind) {
    var C = RULES.cckp, tol = kind === "hottest" ? C.hottestDayC : Math.max(C.daysFloor, C.daysShare * Math.abs(cckp)), d = ours - cckp;
    return { diff: d, tolerance: tol, pass: Math.abs(d) <= tol };
  }

  // ---- Conservation -------------------------------------------------------------------------------------------------
  // integer shares of a total in proportion to weights, adding up exactly (largest remainder; ties to the earlier index)
  function largestRemainder(total, weights) {
    var w = weights.map(function (x) { return x > 0 ? x : 0; }), s = w.reduce(function (a, b) { return a + b; }, 0);
    if (!(s > 0)) { w = weights.map(function () { return 1; }); s = w.length; }
    var raw = w.map(function (x) { return total * x / s; }), base = raw.map(Math.floor), left = total - base.reduce(function (a, b) { return a + b; }, 0);
    var order = raw.map(function (x, i) { return i; }).sort(function (a, b) { return (raw[b] - base[b]) - (raw[a] - base[a]) || a - b; });
    for (var k = 0; k < left; k++) base[order[k]]++;
    return base;
  }
  function weightsAddUp(ws) { return Math.abs(ws.reduce(function (a, b) { return a + b; }, 0) - 1) <= RULES.conservation.weightTolerance; }

  // ---- The overlap view: two fixed lines, each with its source; a district meets both or it does not -----------------
  // d: { hotRise (days a year, observed), waterPct (% of households with drinking water on premises) }
  function overlap(d) {
    var O = RULES.overlap;
    if (!isFinite(d.hotRise) || !isFinite(d.waterPct)) return { meets: null, reason: "not-in-both-records" };
    return { meets: d.hotRise >= O.hotDaysRiseAtLeast && d.waterPct < O.waterOnPremisesBelowPct };
  }

  // ---- Colour: a continuous scale between the page's two ends; never classes ----------------------------------------
  var SCALE = ["#fbf3e9", "#f6d7b0", "#ef9a5a", "#d4582a", "#8f2d14"];
  function hexRgb(h) { return [parseInt(h.slice(1, 3), 16), parseInt(h.slice(3, 5), 16), parseInt(h.slice(5, 7), 16)]; }
  function colour(v, lo, hi) {
    if (!isFinite(v)) return null;
    var t = hi > lo ? Math.min(1, Math.max(0, (v - lo) / (hi - lo))) : 0.5, x = t * (SCALE.length - 1), i = Math.min(SCALE.length - 2, Math.floor(x)), f = x - i;
    var a = hexRgb(SCALE[i]), b = hexRgb(SCALE[i + 1]);
    return "#" + [0, 1, 2].map(function (k) { return ("0" + Math.round(a[k] + (b[k] - a[k]) * f).toString(16)).slice(-2); }).join("");
  }
  // a change: fewer (the site's --blue) through a pale neutral at zero to more (--ember-deep); the same both ways
  var DIVERGE = ["#2e6f95", "#9cbdd0", "#f4f1ec", "#ef9a5a", "#8f3212"];
  function diverge(v, maxAbs) {
    if (!isFinite(v)) return null;
    var t = maxAbs > 0 ? Math.min(1, Math.max(-1, v / maxAbs)) : 0, x = (t + 1) / 2 * (DIVERGE.length - 1), i = Math.min(DIVERGE.length - 2, Math.floor(x)), f = x - i;
    var a = hexRgb(DIVERGE[i]), b = hexRgb(DIVERGE[i + 1]);
    return "#" + [0, 1, 2].map(function (k) { return ("0" + Math.round(a[k] + (b[k] - a[k]) * f).toString(16)).slice(-2); }).join("");
  }
  // ink that stays AA on the fill
  function inkOn(hex) { var c = hexRgb(hex).map(function (x) { x /= 255; return x <= 0.03928 ? x / 12.92 : Math.pow((x + 0.055) / 1.055, 2.4); }); var L = 0.2126 * c[0] + 0.7152 * c[1] + 0.0722 * c[2]; return L > 0.18 ? "#1a1a1a" : "#ffffff"; }

  // ---- Address ------------------------------------------------------------------------------------------------------
  var IND = ["hot40", "night26", "night30", "run", "hottest"], SCN = ["ssp245", "ssp585"];
  function parseAddress(search, states) {
    var q = {}; String(search || "").replace(/^\?/, "").split("&").forEach(function (kv) { if (!kv) return; var p = kv.split("="); q[decodeURIComponent(p[0])] = decodeURIComponent((p[1] || "").replace(/\+/g, " ")); });
    return { state: states && states.indexOf(q.state) >= 0 ? q.state : null, district: /^[a-z0-9-]{1,60}$/.test(q.district || "") ? q.district : null,
      ind: IND.indexOf(q.ind) >= 0 ? q.ind : "hot40", scn: SCN.indexOf(q.scn) >= 0 ? q.scn : "ssp245" };
  }

  return { RULES: RULES, cellAreaKm2: cellAreaKm2, unitFor: unitFor, yearCounts: yearCounts, median: median, mean: mean, pearson: pearson, percentile: percentile,
    ensemble: ensemble, theilSen: theilSen, mannKendall: mannKendall, trend: trend, validate: validate, projectedCheck: projectedCheck, cckpCheck: cckpCheck,
    largestRemainder: largestRemainder, weightsAddUp: weightsAddUp, overlap: overlap, colour: colour, diverge: diverge, DIVERGE: DIVERGE, inkOn: inkOn, SCALE: SCALE, IND: IND, SCN: SCN, parseAddress: parseAddress };
});
