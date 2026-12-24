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
      // stored nulls are missing years: back to NaN, as observed.js passes them (isFinite(null) is true in JavaScript)
      const nan = (a) => a.map((x) => (x == null ? NaN : x));
      const again = A.validate(nan(v.series.cand), nan(v.series.ref), v.hits, v.stationScores);
      if (again.pass !== v.pass) fail(`observed ${f}: ${ind}: the stored verdict (${v.pass}) differs from the rules (${again.pass}). Rerun observed.py; never edit a verdict.`);
      if (!v.pass && O.districts && O.districts.some((d) => d[ind] && d[ind].value != null)) fail(`observed ${f}: ${ind} failed validation but district values are published`);
    });
  });
})();

for (const p of ["data/static/atlas-india"]) if (ex(p)) fs.readdirSync(path.join(ROOT, p)).forEach((f) => { const n = fs.statSync(path.join(ROOT, p, f)).size; if (n > A.RULES.budgets.openDataFile) fail(`open data: ${p}/${f} is ${(n / 1024).toFixed(1)} KB (each file under 100 KB)`); });

// ---- 3. Pages, once built (Phase 4) ---------------------------------------------------------------------------------
if (ex("atlas/india/index.html")) (function pages() {
  const B = require(path.join(ROOT, "tools", "build-atlas-india.js")), T = require(path.join(ROOT, "tools", "atlas-india-text.js"));
  const L = B.load(); if (!L) return fail("pages: atlas/india/ exists but data/atlas-india/observed/ does not; rebuild with node tools/build-static.js");
  if (L.fixture) fail("pages: built from a development fixture (data/atlas-india/*/... \"fixture\": true); rerun observed.js and ensemble.js");
  const html = (p) => fs.readFileSync(path.join(ROOT, p), "utf8"), text = (h) => h.replace(/<script[\s\S]*?<\/script>|<style[\s\S]*?<\/style>/g, "").replace(/<[^>]+>/g, " ").replace(/&[a-z]+;/g, " ");
  const hap = new Set(rd("research/india-hap-archive/India_HAP_Combined_Verified.json").map((r) => r.id)), eq = new Set((rd("data/site/hap-equity-review.json").plans || []).map((x) => x.id));
  const NO = /\b(worst|best|ranks?|ranked|ranking|top \d+|tercile|hotspots?|most vulnerable|index score)\b|\b(should|must)\b|\u2014/i;
  const one = (p, needs) => {
    if (!ex(p)) return fail(`pages: ${p} is missing; rebuild with node tools/build-static.js`);
    const h = html(p), t = text(h);
    // an id names one place on the page: the first table's row carries it, the other tables' rows only data-row
    { const seen = new Set(), twice = (h.replace(/<script[\s\S]*?<\/script>/g, "").match(/\sid="[^"]+"/g) || []).filter(x => seen.size === seen.add(x).size); if (twice.length) fail(`pages: ${p} uses an id twice (${twice[0].trim()}); give only the first one the id`); }
    for (const id of needs) if (!h.includes(`id="${id}"`)) fail(`pages: ${p} has no #${id} section (method and limits stay on every page)`);
    if (!t.includes(T.INDICATIVE)) fail(`pages: ${p} lacks the indicative boundaries note`);
    const m = T.LIMITS.reduce((a, l) => a.split(l).join(" "), t).match(NO); if (m) fail(`pages: ${p} says "${m[0]}" (no ranking, no ordered lists, no should, must or em dash in the site's voice)`);
    if (!/<table/.test(h)) fail(`pages: ${p} has no table; the figures work without JavaScript`);
    if (h.includes("data-iha-controls") && !h.includes("data-iha-controls hidden")) fail(`pages: ${p}: the map controls show before the script runs`);
    (h.match(/heat-action-plans\/india\/#review-([a-z0-9_-]+)/gi) || []).forEach((a) => { const id = a.split("#review-")[1]; if (!eq.has(id)) fail(`pages: ${p} links the equity review of ${id}, which has none`); });
    (h.match(/heat-action-plans\/india\/#(?!review-)([A-Za-z0-9_-]+)/g) || []).forEach((a) => { const id = a.split("#")[1]; if (!hap.has(id)) fail(`pages: ${p} links plan ${id}, not in the archive`); });
    return h;
  };
  one("atlas/india/index.html", ["map", "states", "check", "method", "limits", "sources", "open-question"]);
  const mj = "atlas/india/map.json"; if (!ex(mj)) fail("pages: atlas/india/map.json is missing"); else if (zlib.gzipSync(fs.readFileSync(path.join(ROOT, mj))).length > 61440) fail("pages: map.json is over 60 KB gzipped");
  let shown = 0, held = 0;
  L.states.forEach((S) => {
    const p = `atlas/india/${S.st.id}/index.html`, h = one(p, ["map", "tables", "check", "plans", "method", "limits"]); if (!h) return;
    if (!ex(`atlas/india/${S.st.id}/districts.csv`)) fail(`pages: atlas/india/${S.st.id}/districts.csv is missing`);
    if (!ex(`print/atlas-india-${S.st.id}/index.html`)) fail(`pages: the two-page sheet print/atlas-india-${S.st.id}/ is missing`);
    // a figure is on the page exactly when its check passed, and it is the stored figure
    const obsD = S.O && S.O.unit.unit === "district";
    (obsD || (S.P && S.P.unit.unit !== "state") ? S.st.districts : [{ id: null }]).forEach((d) => A.IND.forEach((ind) => {
      const o = B.obsOf(S, d.id, ind), row = (h.match(new RegExp(`<tr[^>]* data-row="${d.id ? "d-" + d.id : "d-state"}">[\\s\\S]*?</tr>`, "g")) || []);
      if (!row.length) return fail(`pages: ${p} has no row for ${d.id || "the state"}`);
      if (o && o.normal != null) { shown++; if (!row.some((r) => r.includes(T.fig(o.normal, ind)))) fail(`pages: ${p}: ${d.id || S.st.id} ${ind}: the stored figure ${T.fig(o.normal, ind)} is not on the page`); }
      else held++;
    }));
    Object.entries((S.O && S.O.validation) || {}).forEach(([ind, v]) => { if (!v.pass && obsD && S.O.districts.some((d) => d[ind] && d[ind].value != null)) fail(`pages: ${S.st.id} ${ind} failed the check but carries figures`); });
  });
  pass(`pages: ${L.states.length + 1} pages, ${shown} figures shown, ${held} held back`);
  // the city panels
  Object.entries(T.CITY.cities).forEach(([c, at]) => { const f = `cities/${c}/index.html`; if (!ex(f)) return; const h = html(f);
    if (!h.includes("<!--iha-->")) fail(`pages: ${f} has no district panel (tools/build-atlas-india.js context())`);
    else if (!h.includes(`/atlas/india/${at.state}/?district=${at.district}#map`)) fail(`pages: ${f}: the panel does not open ${at.district} on the ${at.state} map`); });
  // llms-full.txt carries the atlas words
  if (ex("llms-full.txt") && !html("llms-full.txt").includes(`## ${T.TITLE}`)) fail("pages: llms-full.txt has no atlas section (tools/atlas-india-text.js llms())");
})();

// ---- 4. Who lives there and the two fixed lines (Phase 5) -----------------------------------------------------------
(function conditions() {
  // the overlap rule on fixed cases: both lines met, each line just missed, and a district missing from one record
  const O = A.RULES.overlap;
  if (O.hotDaysRiseAtLeast !== 5 || O.waterOnPremisesBelowPct !== 50) fail("overlap: the owner fixed the lines at a rise of at least 5 days a year and fewer than 50% of households with water on premises (12 December 2026)");
  if (A.overlap({ hotRise: 5, waterPct: 49.9 }).meets !== true) fail("overlap: a rise of 5 days and 49.9% with water on premises did not meet both lines");
  if (A.overlap({ hotRise: 4.9, waterPct: 10 }).meets !== false) fail("overlap: a rise of 4.9 days met the heat line (at least 5)");
  if (A.overlap({ hotRise: 20, waterPct: 50 }).meets !== false) fail("overlap: exactly 50% with water on premises met the water line (fewer than 50%)");
  if (A.overlap({ hotRise: NaN, waterPct: 10 }).meets !== null) fail("overlap: a district missing from the heat record was placed on one side of the line");
  const f = "data/atlas-india/conditions.json"; if (!ex(f)) return pass("conditions: rules ok; conditions.json not written yet (research/2026-12/india-heat-atlas/conditions.py)");
  const C = rd(f), B = require(path.join(ROOT, "tools", "build-atlas-india.js")), T = require(path.join(ROOT, "tools", "atlas-india-text.js")), G = require(path.join(ROOT, "tools", "source-gate.js"));
  if (C.year !== 2011) fail(`conditions: year ${C.year}; the figures are Census 2011 and say so`);
  Object.entries(C.sources || {}).forEach(([k, id]) => { if (!G.get(id)) fail(`conditions: ${k} names source ${id}, which is not staged in data/inbox/2026-12-india-heat-atlas/`); });
  let n = 0;
  Object.entries(C.states).forEach(([st, ds]) => Object.entries(ds).forEach(([d, v]) => Object.keys(B.CKEY).forEach((k) => { const x = v[B.CKEY[k]]; if (x == null) return; n++;
    if (!(x >= 0 && x <= 100)) fail(`conditions: ${st}/${d} ${k} is ${x}, not a percentage`); })));
  const shownKeys = B.condShown();
  Object.keys(T.COND).forEach((k) => { if (!shownKeys.includes(k) && G.passed(T.COND[k].src)) fail(`conditions: ${k} passed its source check but is not shown`); });
  const L = B.load(); if (!L || !ex("atlas/india/index.html")) return pass(`conditions: ${n} figures; pages not built yet`);
  let rows = 0, meets = 0;
  L.states.forEach((S) => {
    const p = `atlas/india/${S.st.id}/index.html`; if (!ex(p)) return; const h = fs.readFileSync(path.join(ROOT, p), "utf8");
    if (!S.C || !shownKeys.length) { if (h.includes('id="conditions"')) fail(`conditions: ${p} shows conditions whose sources have not passed the check`); return; }
    for (const id of ["conditions", "overlap"]) if (!h.includes(`id="${id}"`)) fail(`conditions: ${p} has no #${id} section`);
    shownKeys.forEach((k) => { if (!h.includes(T.COND[k].not)) fail(`conditions: ${p} shows ${k} without what it is not a sign of`); });
    if (!h.includes(T.OVERLAP.not)) fail(`conditions: ${p}: the overlap view lacks "${T.W.overlapLimit}"`);
    const list = [];
    S.st.districts.forEach((d) => {
      const m = h.match(new RegExp(`<tr id="c-${d.id}">([\\s\\S]*?)</tr>`)); if (!m) return fail(`conditions: ${p} has no row for ${d.name}`); rows++;
      shownKeys.forEach((k) => { const x = B.condOf(S, d.id, k); if (x != null && !m[1].includes(`${(+x).toFixed(1)}%`)) fail(`conditions: ${p} ${d.name} ${k}: ${x} is not in its row`); });
      const r = B.overlapOf(S, d.id); if (r && r.meets) { meets++; list.push(d.name); if (!m[1].includes(T.OVERLAP.meets)) fail(`conditions: ${p} ${d.name} meets both lines but its row does not say so`); }
      else if (r && m[1].includes(T.OVERLAP.meets)) fail(`conditions: ${p} ${d.name} is marked as meeting both lines but does not`);
    });
    const said = (h.match(/Meets both lines<\/b>, in alphabetical order: (.*?)\.<\/p>/) || [, ""])[1].replace(/<[^>]+>/g, "").split(", ").filter(Boolean);
    const want = list.slice().sort((a, b) => a.localeCompare(b));
    if (said.join("|") !== want.join("|")) fail(`conditions: ${p}: the list meeting both lines reads "${said.join(", ")}", expected "${want.join(", ")}" in alphabetical order`);
  });
  pass(`conditions: ${n} figures, ${rows} district rows, ${meets} districts meeting both fixed lines`);
})();

if (fails.length) { console.error("check-atlas-india: " + fails.length + " problem(s)\n  - " + fails.join("\n  - ")); process.exit(1); }
console.log("check-atlas-india: ok (" + ok.join("; ") + ")");
