#!/usr/bin/env node
// Common Shade: checks India, district by district (briefs/india-heat-atlas-prompt.md). First the rules in
// atlas/india/atlas-core.js on fixtures (the brief's section 7 list), so a rule cannot drift once figures exist; then,
// for whatever the pipeline has written (data/atlas-india/), the conservation tests, the validation records, the
// projections' agreement figures, the geometry budgets and, once pages exist, the pages themselves. Each failure says
// what to fix.
//   node tools/check-atlas-india.js
"use strict";
const fs = require("fs"), path = require("path"), zlib = require("zlib");
const ROOT = path.join(__dirname, ".."), A = require(path.join(ROOT, "atlas", "india", "atlas-core.js"));
const fails = [], ok = [];
const fail = (m) => fails.push(m), pass = (m) => ok.push(m);
const near = (a, b, t) => Math.abs(a - b) <= (t || 1e-9);
const rd = (p) => JSON.parse(fs.readFileSync(path.join(ROOT, p), "utf8")), ex = (p) => fs.existsSync(path.join(ROOT, p));

// ---- 1. Rules on fixtures -------------------------------------------------------------------------------------------
(function rules() {
  const R = A.RULES;
  if (R.fixed !== "2026-12-12") fail("atlas-core.js: RULES.fixed changed. The rules were fixed before any result; a change needs a dated note in research/2026-12/india-heat-atlas/feasibility.md and a new fixed date.");
  // a sub-district smaller than one grid cell is published at district level, with the reason
  const u = A.unitFor(0.25, 19, { "sub-district": [300, 420, 510, 380, 260], district: [7600, 9100, 8800] });
  if (u.unit !== "district" || !/cannot tell neighbouring sub-districts apart/.test(u.reason || "")) fail("unitFor: sub-districts smaller than one 0.25° cell went out at " + u.unit + " (expected district, with the reason)");
  const u2 = A.unitFor(0.05, 19, { "sub-district": [300, 420, 510], district: [7600] });
  if (u2.unit !== "sub-district" || u2.reason) fail("unitFor: a 0.05° grid (about 30 km²) over 400 km² sub-districts went out at " + u2.unit + " (expected sub-district)");
  const u3 = A.unitFor(1, 19, { district: [4000, 5000, 6000] });
  if (u3.unit !== "state") fail("unitFor: a 1° grid over 5,000 km² districts went out at " + u3.unit + " (expected state)");
  // a year with too many missing days does not count
  if (A.yearCounts([0, 0, 4, 0, 0, 0, 0, 0, 0, 0, 0, 0])) fail("yearCounts: four missing days in one month counted (limit three)");
  if (A.yearCounts([2, 2, 2, 2, 2, 2, 2, 2, 0, 0, 0, 0])) fail("yearCounts: sixteen missing days in a year counted (limit fifteen)");
  if (!A.yearCounts([1, 2, 3, 0, 0, 0, 0, 0, 3, 3, 3, 0])) fail("yearCounts: fifteen missing days, none over three a month, did not count");
  // a model missing a scenario is left out, never filled
  const e = A.ensemble([3, 5, NaN, 7, 9, 11, 2, 4, 6, 8]);
  if (e.n !== 9 || e.median !== 6 || e.agree !== 9 || !e.robust) fail("ensemble: a model with no value for the scenario was not left out cleanly (n " + e.n + ", median " + e.median + ")");
  if (!near(A.percentile([1, 2, 3, 4, 5, 6, 7, 8, 9, 10], 0.1), 1.9)) fail("percentile: not numpy's linear interpolation (expected 1.9)");
  const e2 = A.ensemble([1, 2, -1, -2, 3, 1, -1, 2, 1, 1]);
  if (e2.robust || e2.agree !== 7) fail("ensemble: 7 of 10 models agreeing was called robust (the line is 80%)");
  if (A.ensemble([1, 2, 3, 4]).enough) fail("ensemble: four models were enough (minimum five)");
  // trend: the modified Mann-Kendall test against pymannkendall's hamed_rao_modification_test on the same series
  const y = [0.52, 1.03, -1.52, 0.49, 2.9, -3.61, 1.57, 1.73, 0.01, 4.98, 3.29, 0.02, 2.98, 3.35, 2.09, 4.83, 2.29, 3.6, 3.54, -1.68, -1.46, -2.73, -2.52, -4.58, -2.9, -2.02, -2.05, -1.8, -6.48, -5.01, -3.36, -8.81, -6.43, -6.21, -2.14, -3.79, -5.55, -4.45, -4.5, -0.76];
  const mk = A.mannKendall(y.map((_, i) => 1981 + i), y);
  if (mk.s !== -344 || !near(mk.z, -2.823613357663749, 1e-9) || !near(mk.p, 0.004748563053433852, 1e-6)) fail(`mannKendall: s ${mk.s}, z ${mk.z}, p ${mk.p}; pymannkendall gives s -344, z -2.8236134, p 0.0047486`);
  if (!near(A.theilSen(y.map((_, i) => i), y).slope, -0.19072944297082228, 1e-12)) fail("theilSen: slope differs from pymannkendall's");
  // validation: a state whose indicator agrees passes; one that does not is held, with the failing test named
  const yrs = 30, ref = Array.from({ length: yrs }, (_, i) => 20 + 8 * Math.sin(i)), good = ref.map((v, i) => v + 1 + (i % 3) - 1), bad = ref.map((v, i) => 12 + ((i * 7) % 11));
  const vg = A.validate(good, ref, { refHot: 400, bothHot: 330 }, [{ id: "a", r: 0.8, years: 25 }, { id: "b", r: 0.7, years: 28 }]);
  if (!vg.pass) fail("validate: an agreeing record was held (" + vg.held + ")");
  const vb = A.validate(bad, ref, { refHot: 400, bothHot: 150 }, []);
  if (vb.pass || !/correlation/.test(vb.held) || !/hit-rate/.test(vb.held)) fail("validate: a disagreeing record was not held for correlation and hit rate (" + vb.held + ")");
  // a state whose WBGT fails validation is held: same test, a stand-in series with a 9-hour bias
  const wref = Array.from({ length: 25 }, (_, i) => 30 + (i % 5)), wcand = wref.map((v) => v + 12);
  const vw = A.validate(wcand, wref, { refHot: 300, bothHot: 280 }, []);
  if (vw.pass || !/bias/.test(vw.held)) fail("validate: a WBGT stand-in record biased by 12 against a mean of 32 (tolerance 8) was not held for bias");
  const vr = A.validate(Array(25).fill(0.2), Array(25).fill(0.1), null, []);
  if (!vr.pass || !vr.rare) fail("validate: a count under one a year in both records was not passed as rare in both");
  if (A.validate(good.slice(0, 15), ref.slice(0, 15), null, []).held !== "too-few-years") fail("validate: 15 common years were enough (minimum 20)");
  if (!A.projectedCheck(24, 26.7).showAbsolute || A.projectedCheck(14, 26.7).showAbsolute) fail("projectedCheck: tolerance is max(5 days, 30%)");
  if (!A.cckpCheck(10.2, 7.9, "days").pass || A.cckpCheck(1.1, 0.4, "hottest").pass) fail("cckpCheck: tolerance is max(5 days, 25%) for counts and 0.5 °C for the hottest day");
  // conservation: integer shares add up exactly
  const lr = A.largestRemainder(1000003, [0.2, 0.3, 0.5]);
  if (lr.reduce((a, b) => a + b, 0) !== 1000003) fail("largestRemainder: shares do not add up to the total");
  if (A.largestRemainder(10, [0, 0]).reduce((a, b) => a + b, 0) !== 10) fail("largestRemainder: all-zero weights lost the total");
  if (!A.weightsAddUp([0.25, 0.25, 0.5 + 5e-7]) || A.weightsAddUp([0.3, 0.3, 0.3])) fail("weightsAddUp: tolerance is 1e-6");
  // overlap: fixed lines only; a district missing from either record is neither in nor out
  if (!A.overlap({ hotRise: 6, waterPct: 40 }).meets || A.overlap({ hotRise: 4, waterPct: 40 }).meets || A.overlap({ hotRise: 6, waterPct: NaN }).meets !== null) fail("overlap: the two fixed lines (a rise of at least 5 days, under 50% on premises) are not applied as written");
  // colour: continuous, ends fixed, ink stays readable
  if (A.colour(0, 0, 10) !== A.SCALE[0].toLowerCase() || A.colour(10, 0, 10) !== A.SCALE[A.SCALE.length - 1].toLowerCase() || A.colour(NaN, 0, 1) !== null) fail("colour: the scale's ends or the no-data case changed");
  if (A.inkOn(A.SCALE[4]) !== "#ffffff" || A.inkOn(A.SCALE[0]) !== "#1a1a1a") fail("inkOn: ink on the darkest or lightest fill is unreadable");
  const ad = A.parseAddress("?state=maharashtra&district=akola&ind=bad&scn=ssp585", ["maharashtra"]);
  if (ad.state !== "maharashtra" || ad.district !== "akola" || ad.ind !== "hot40" || ad.scn !== "ssp585") fail("parseAddress: the address is not read safely");
  if (A.parseAddress("?state=<x>&district=a/b", ["maharashtra"]).state !== null) fail("parseAddress: an unknown state was accepted");
  if (!fails.length) pass("rules on fixtures");
})();

// ---- 2. Pipeline outputs, when present -------------------------------------------------------------------------------
const DIR = "data/atlas-india";
const feasText = () => fs.readFileSync(path.join(ROOT, "research/2026-12/india-heat-atlas/feasibility.md"), "utf8");
if (ex(DIR + "/spine.json")) (function spine() {
  const S = rd(DIR + "/spine.json"), C = A.RULES.conservation;
  // district populations add up exactly to the Census 2011 state totals
  S.states.forEach((st) => {
    const sum = st.districts.reduce((a, d) => a + d.pop2011, 0);
    if (sum !== st.census.pop2011) fail(`spine: ${st.name}: district populations add up to ${sum}, Census 2011 state total ${st.census.pop2011}. Rerun spine.py; shares are integers by largest remainder.`);
    const area = st.districts.reduce((a, d) => a + d.areaKm2, 0), off = st.census.areaKm2;
    // a state outside the tolerance is recorded, never tuned away: feasibility.md names it with both areas
    if (off && Math.abs(area - off) / off > C.stateAreaTolerance) {
      const rec = `State area, ${st.name}: ${Math.round(area)} km² against ${off} km²`;
      if (!feasText().includes(rec)) fail(`spine: ${st.name}: polygon area ${Math.round(area)} km² against the Census ${off} km² (tolerance ${C.stateAreaTolerance * 100}%). Record "${rec}" with its reason in research/2026-12/india-heat-atlas/feasibility.md; never move the line.`);
    }
    st.districts.forEach((d) => { if (d.from && !A.weightsAddUp(d.from.map((f) => f.w)) && d.from.length) { /* shares from 2011 districts need not add to 1 */ } });
  });
  // the 2011 districts' parts add up to 1 (every 2011 district is wholly placed)
  (S.crosswalk || []).forEach((c) => { if (!A.weightsAddUp(c.to.map((t) => t.share))) fail(`spine: 2011 district ${c.census} (${c.name}): its parts' area shares add up to ${c.to.reduce((a, t) => a + t.share, 0).toFixed(6)}, not 1`); });
  // the area test is fixed; a failure is not hidden or tuned away: it is recorded in feasibility.md with its figure, and
  // every state made from a 2011 district outside the tolerance names it (the pages show it beside the population)
  const ar = S.areaCheck;
  if (ar && ar.shareWithin < C.areaShareOfDistricts) {
    const pct = (ar.shareWithin * 100).toFixed(1), feas = fs.readFileSync(path.join(ROOT, "research/2026-12/india-heat-atlas/feasibility.md"), "utf8");
    if (ar.pass !== false) fail("spine: areaCheck.pass is not false although the share is under the line");
    if (!feas.includes(`Area test: ${pct}%`)) fail(`spine: ${pct}% of 2011 districts are within ${C.areaShareTolerance * 100}% of the Census area (line ${C.areaShareOfDistricts * 100}%). Record "Area test: ${pct}%" and its consequence in research/2026-12/india-heat-atlas/feasibility.md; never move the line.`);
    const named = new Set(S.states.flatMap((s) => s.census.areaOutside || []));
    ar.outside.forEach((o) => { if (!named.has(o.name)) fail(`spine: 2011 district ${o.name} is outside the area tolerance but no state names it in census.areaOutside`); });
  }
  // a district split since 2011 carries its parent and its share
  const split = S.states.flatMap((s) => s.districts).filter((d) => d.from && d.from.length && d.from[0].share < 1);
  if (!split.length) fail("spine: no district split since 2011 found; the crosswalk is missing its area shares");
  if (!fails.length) pass(`spine: ${S.states.length} states, ${S.states.reduce((a, s) => a + s.districts.length, 0)} districts, conservation holds`);
})();

// sub-districts exist exactly where the unit rule allows them on some grid (decision 4 of 12 December 2026)
if (ex(DIR + "/subdistricts.json")) (function subs() {
  const U = require(path.join(ROOT, "research/2026-12/india-heat-atlas/units.js")), want = new Set();
  ["cpc050", "nex025"].forEach((g) => Object.entries(U(g)).forEach(([s, u]) => { if (u.unit === "sub-district") want.add(s); }));
  const have = new Set(Object.keys(rd(DIR + "/subdistricts.json").states));
  [...want].filter((s) => !have.has(s)).forEach((s) => fail(`sub-districts: the unit rule allows them in ${s} but none were built. Run spine.py --sub.`));
  [...have].filter((s) => !want.has(s)).forEach((s) => fail(`sub-districts: built for ${s}, where the unit rule does not allow them`));
  if (!fails.length) pass(`sub-districts in ${have.size} states, as the rule allows`);
})();

if (ex(DIR + "/geometry")) (function geometry() {
  fs.readdirSync(path.join(ROOT, DIR, "geometry")).filter((f) => f.endsWith(".json")).forEach((f) => {
    const raw = fs.readFileSync(path.join(ROOT, DIR, "geometry", f)), gz = zlib.gzipSync(raw, { level: 9 }).length;
    const lim = f.includes(".sub.") ? A.RULES.budgets.subDistrictPathsGzip : A.RULES.budgets.districtPathsGzip;
    if (gz > lim) fail(`geometry: ${f} is ${(gz / 1024).toFixed(1)} KB gzipped (budget ${lim / 1024} KB). Simplify further in spine.py (mapshaper -simplify).`);
  });
})();

if (ex(DIR + "/observed")) (function observed() {
  fs.readdirSync(path.join(ROOT, DIR, "observed")).filter((f) => f.endsWith(".json")).forEach((f) => {
    const O = rd(`${DIR}/observed/${f}`);
    Object.entries(O.validation || {}).forEach(([ind, v]) => {
      const again = A.validate(v.series.cand, v.series.ref, v.hits, v.stationScores);
      if (again.pass !== v.pass) fail(`observed ${f}: ${ind}: the stored verdict (${v.pass}) differs from the rules (${again.pass}). Rerun observed.py; never edit a verdict.`);
      if (!v.pass && O.districts && O.districts.some((d) => d[ind] && d[ind].value != null)) fail(`observed ${f}: ${ind} failed validation but district values are published`);
    });
  });
})();

for (const p of ["data/static/atlas-india"]) if (ex(p)) fs.readdirSync(path.join(ROOT, p)).forEach((f) => { const n = fs.statSync(path.join(ROOT, p, f)).size; if (n > A.RULES.budgets.openDataFile) fail(`open data: ${p}/${f} is ${(n / 1024).toFixed(1)} KB (each file under 100 KB)`); });

// pages: delegated to a second block that grows with Phase 4 (see below)
try { require(path.join(ROOT, "tools", "check-atlas-india-pages.js"))(fail, pass); } catch (e) { if (e.code !== "MODULE_NOT_FOUND" || !/check-atlas-india-pages/.test(e.message)) throw e; }

if (fails.length) { console.error("check-atlas-india: " + fails.length + " problem(s)\n  - " + fails.join("\n  - ")); process.exit(1); }
console.log("check-atlas-india: ok (" + ok.join("; ") + ")");
