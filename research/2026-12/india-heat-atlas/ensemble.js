#!/usr/bin/env node
// India, district by district: the projections, judged by the fixed rules.
//
// Reads every model's period averages (ensemble_prep.py → data/atlas-india/proj-prep/<model>.json), the observed
// records (observed.js → data/atlas-india/observed/<state>.json) and the site's CCKP record (data/site/national-
// futures.json), and applies atlas/india/atlas-core.js:
//   - change per model = window average − the model's own 1995-2014 average (the reference period, named everywhere)
//   - ensemble(): median, 10th and 90th percentiles, and how many models agree on the sign (robust at 80% of 5+)
//   - projectedCheck(): absolute values show in a state only where the models' own 1995-2014 median is close enough to
//     the observed record for the same years, and only for an indicator that passed observed validation there
//   - the unit rule on the 0.25-degree grid (units.js): sub-districts, districts or the state only
//   - cckpCheck(): India's average against the World Bank CCKP figures the site already shows
// Writes data/atlas-india/projections/<state>.json, research/2026-12/india-heat-atlas/cckp-check.json and the
// Telangana benchmark figures in telangana-benchmark.json.
"use strict";
const fs = require("fs"), path = require("path");
const ROOT = path.join(__dirname, "..", "..", "..");
const A = require(path.join(ROOT, "atlas/india/atlas-core.js"));
const UNITS = require("./units.js")("nex025");
const PREP = path.join(ROOT, "data/atlas-india/proj-prep"), OUT = process.env.IHA_OUT ? path.join(process.env.IHA_OUT, "projections") : path.join(ROOT, "data/atlas-india/projections");  // IHA_OUT: reproduce.js writes elsewhere and compares
const SIDE = process.env.IHA_OUT || __dirname;
const OBS = path.join(ROOT, "data/atlas-india/observed");
const spine = JSON.parse(fs.readFileSync(path.join(ROOT, "data/atlas-india/spine.json"), "utf8"));
const subs = fs.existsSync(path.join(ROOT, "data/atlas-india/subdistricts.json")) ? JSON.parse(fs.readFileSync(path.join(ROOT, "data/atlas-india/subdistricts.json"), "utf8")).states : {};
const SHOWN = ["hot40", "night26", "night30", "hottest"];
const WIN = ["ssp245|2021-2040", "ssp245|2041-2060", "ssp585|2021-2040", "ssp585|2041-2060", "gwl:1.5", "gwl:2"];
const r1 = (x, d = 1) => (isFinite(x) ? +x.toFixed(d) : null);

function load() {
  if (!fs.existsSync(PREP)) { console.error("ensemble.js: no model averages; run ensemble_prep.py first"); process.exit(1); }
  return fs.readdirSync(PREP).filter((f) => f.endsWith(".json")).sort().map((f) => JSON.parse(fs.readFileSync(path.join(PREP, f), "utf8")));
}

// one unit, one indicator, one weighting: the ensemble of changes for every window, and the models' own baseline
function judge(models, unit, ind, w) {
  const key = `${ind}|${w}`, base = models.map((m) => { const v = (m.units[unit] || {})[key]; return v && isFinite(v.base) ? v.base : NaN; });
  const out = { base: summary(A.ensemble(base)) };
  WIN.forEach((win) => {
    const ch = models.map((m, i) => { const v = (m.units[unit] || {})[key]; return v && isFinite(v[win]) && isFinite(base[i]) ? v[win] - base[i] : NaN; });
    const abs = models.map((m) => { const v = (m.units[unit] || {})[key]; return v && isFinite(v[win]) ? v[win] : NaN; });
    out[win] = Object.assign(summary(A.ensemble(ch)), { absMedian: r1(A.median(abs)) });
  });
  return out;
}
function summary(e) { return { n: e.n, median: r1(e.median), p10: r1(e.p10), p90: r1(e.p90), agree: e.agree, sign: e.sign, robust: e.robust }; }

function main() {
  const models = load();
  if (models.length < A.RULES.projections.minModels) { console.error(`ensemble.js: ${models.length} models; the rules need at least ${A.RULES.projections.minModels}`); process.exit(1); }
  fs.mkdirSync(OUT, { recursive: true });
  const modelList = models.map((m) => ({ model: m.model, member: m.member, scenarios: m.scenarios, gwlRow: m.gwlRow, gwlCentres: m.gwlCentres }));
  spine.states.forEach((st) => {
    const unit = UNITS[st.id], obs = fs.existsSync(path.join(OBS, st.id + ".json")) ? JSON.parse(fs.readFileSync(path.join(OBS, st.id + ".json"), "utf8")) : null;
    const rec = { state: st.id, name: st.name, models: models.length, reference: [1995, 2014], windows: WIN,
      unit: { unit: unit.unit, cellKm2: r1(unit.cellKm2, 0), cells: Object.fromEntries(Object.entries(unit.cells).map(([k, v]) => [k, r1(v, 2)])), reason: unit.reason || null },
      absolute: {}, state: {}, units: [] };
    SHOWN.forEach((ind) => {
      rec.state[ind] = { area: judge(models, "state:" + st.id, ind, "area"), people: judge(models, "state:" + st.id, ind, "people") };
      // absolute values: the indicator passed observed validation here, and the models' own baseline is close enough
      const ob = obs && obs.validation[ind] && obs.validation[ind].pass && obs.stateValues[ind] ? obs.stateValues[ind].area.base : null;
      const mb = rec.state[ind].area.base.median;
      const pc = ob == null || mb == null ? null : A.projectedCheck(mb, ob);
      rec.absolute[ind] = pc ? { observedBase: r1(ob), modelBase: mb, diff: r1(pc.diff), tolerance: r1(pc.tolerance), show: pc.showAbsolute }
        : { show: false, reason: ob == null ? "no observed figure passed validation in this state" : "no model baseline" };
    });
    const list = unit.unit === "sub-district" ? (subs[st.id] || []).map((s) => ({ key: `sub:${st.id}/${s.id}`, id: s.id, name: s.name, district: s.district }))
      : unit.unit === "district" ? st.districts.map((d) => ({ key: `${st.id}/${d.id}`, id: d.id, name: d.name })) : [];
    list.forEach((u) => {
      const o = { id: u.id, name: u.name }; if (u.district) o.district = u.district;
      SHOWN.forEach((ind) => { o[ind] = { area: judge(models, u.key, ind, "area"), people: judge(models, u.key, ind, "people") }; });
      rec.units.push(o);
    });
    // where the finest unit is the sub-district, the districts too, so the national map and the district tables stay whole
    if (unit.unit === "sub-district") rec.districts = st.districts.map((d) => {
      const o = { id: d.id, name: d.name };
      SHOWN.forEach((ind) => { o[ind] = { area: judge(models, `${st.id}/${d.id}`, ind, "area"), people: judge(models, `${st.id}/${d.id}`, ind, "people") }; });
      return o;
    });
    fs.writeFileSync(path.join(OUT, st.id + ".json"), JSON.stringify(rec) + "\n");
  });

  // CCKP consistency. The brief's test is the projected change (each model's future minus its own 1995-2014), averaged
  // up to India, against CCKP's change; absolute levels are recorded beside it, since the two model sets are bias-corrected
  // to different observed references and a level offset is a named method difference, not disagreement about the future.
  const nf = JSON.parse(fs.readFileSync(path.join(ROOT, "data/site/national-futures.json"), "utf8")).countries.IND.values;
  const cck = [];
  [["hd35", "hd35"], ["night26", "tr26"], ["hottest", "txx"]].forEach(([ind, ck]) => {
    if (!nf[ck]) return;
    [["base", "historical|1995-2014"], ["ssp245|cckp:2020-2039", "ssp245|2020-2039"], ["ssp245|cckp:2040-2059", "ssp245|2040-2059"]].forEach(([win, ckey]) => {
      const ours = A.median(models.map((m) => { const v = (m.units.india || {})[`${ind}|area`]; return v && isFinite(v[win]) ? v[win] : NaN; }));
      const theirs = nf[ck][ckey + "|median"];
      if (!isFinite(ours) || theirs == null) return;
      const c = A.cckpCheck(ours, theirs, ind === "hottest" ? "hottest" : "days");
      cck.push({ test: "level", indicator: ind, cckp: ck, period: ckey, ours: r1(ours), cckpMedian: theirs, diff: r1(c.diff), tolerance: r1(c.tolerance), pass: c.pass });
      if (win === "base") return;
      const theirsBase = nf[ck]["historical|1995-2014|median"];
      const oursCh = A.median(models.map((m) => { const v = (m.units.india || {})[`${ind}|area`]; return v && isFinite(v[win]) && isFinite(v.base) ? v[win] - v.base : NaN; }));
      if (!isFinite(oursCh) || theirsBase == null) return;
      const ch = A.cckpCheck(oursCh, theirs - theirsBase, ind === "hottest" ? "hottest" : "days");
      cck.push({ test: "change", indicator: ind, cckp: ck, period: ckey + " against 1995-2014", ours: r1(oursCh), cckpMedian: r1(theirs - theirsBase), diff: r1(ch.diff), tolerance: r1(ch.tolerance), pass: ch.pass });
    });
  });
  fs.writeFileSync(path.join(SIDE, "cckp-check.json"), JSON.stringify({ about: "India's average from this atlas's models against the World Bank CCKP figures in data/site/national-futures.json (ensemble_prep.py, ensemble.js). The two use different model sets, grids and bias-correction references; the brief's test is the change (rows with test 'change'), judged by the rule in atlas-core RULES.cckp; rows with test 'level' record the absolute offset, a named method difference.", models: modelList, rows: cck }, null, 1) + "\n");

  // the Telangana benchmark, by this atlas's method on the benchmark's periods
  const tg = "state:telangana", bench = {};
  [["hot40", "area"], ["night30", "area"]].forEach(([ind, w]) => {
    const vals = (win) => models.map((m) => { const v = (m.units[tg] || {})[`${ind}|${w}`]; return v && isFinite(v[win]) ? v[win] : NaN; });
    bench[ind] = { tcaBase: summary(A.ensemble(vals("tcaBase"))), ssp245: summary(A.ensemble(vals("ssp245|tca:2027-2047"))), ssp585: summary(A.ensemble(vals("ssp585|tca:2027-2047"))) };
  });
  fs.writeFileSync(path.join(SIDE, "telangana-benchmark.json"), JSON.stringify({ about: "Telangana, every model, area-weighted, on the Telangana atlas's periods (1985-2014 and 2027-2047). Compare with telangana-comparison.md.", models: models.length, figures: bench }, null, 1) + "\n");
  console.log(`ensemble.js: ${models.length} models, ${spine.states.length} states; CCKP change rows ${cck.filter((r) => r.test === "change" && r.pass).length}/${cck.filter((r) => r.test === "change").length} within the rule (levels ${cck.filter((r) => r.test === "level" && r.pass).length}/${cck.filter((r) => r.test === "level").length}, recorded)`);
}
main();
