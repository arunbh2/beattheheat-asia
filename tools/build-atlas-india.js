// Builds "India, district by district" (the brief: briefs/india-heat-atlas-prompt.md):
//   page()     /atlas/india/ (the national district map, the states, the check, method and limits) and one page per
//              state at /atlas/india/<state>/ (its map, a panel per district, tables that work without JavaScript, the
//              check against India Meteorological Department's record, its heat action plans, method and limits), with
//              /atlas/india/map.json (the national map's values, loaded only when a reader changes the view) and a CSV
//              per state. The page script is atlas/india/atlas.js on atlas/india/atlas-core.js.
//   sheets()   a two-page sheet per state for /print/atlas-india-<state>/ (tools/build-print.js)
//   context()  "Heat in <district>, as the atlas reads it" on the city pages in a district the atlas shows (<!--iha-->)
//   llmsText() the words for llms-full.txt, from tools/atlas-india-text.js
// Inputs, all written by the pipeline in research/2026-12/india-heat-atlas/ (never by hand): data/atlas-india/spine.json,
// geometry/, subdistricts.json, observed/<state>.json (observed.js) and projections/<state>.json (ensemble.js).
// A development fixture (a file with "fixture": true) stops the build unless IHA_FIXTURE=1 is set, so one can never
// be published. Nothing is ranked: tables are alphabetical, and colours show a value on one national scale.
"use strict";
const ORIGIN = require("./site-origin.js");
const fs = require("fs"), path = require("path");
const ROOT = path.join(__dirname, "..");
const A = require(path.join(ROOT, "atlas", "india", "atlas-core.js"));
const T = require("./atlas-india-text.js"), G = require("./source-gate.js");
const D = path.join(ROOT, "data", "atlas-india");
const esc = s => String(s == null ? "" : s).replace(/[&<>"]/g, c => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", "\"": "&quot;" })[c]);
const ext = (u, t) => `<a href="${esc(u)}" target="_blank" rel="noopener">${t}<span class="visually-hidden"> (opens in a new tab)</span></a>`;
const V = () => (fs.readFileSync(path.join(ROOT, "index.html"), "utf8").match(/styles\.css\?v=(\d+)/) || [, "1"])[1];
const J = f => JSON.parse(fs.readFileSync(f, "utf8"));
const OBS_IND = A.IND, PRJ_IND = ["hot40", "night26", "night30", "hottest"];

// ---- data ----------------------------------------------------------------------------------------------------------
let CACHE = null;
function load() {
  if (CACHE) return CACHE;
  if (!fs.existsSync(path.join(D, "spine.json")) || !fs.existsSync(path.join(D, "observed"))) return (CACHE = null);
  const spine = J(path.join(D, "spine.json")), subs = fs.existsSync(path.join(D, "subdistricts.json")) ? J(path.join(D, "subdistricts.json")).states : {};
  const states = spine.states.map(st => {
    const of = path.join(D, "observed", st.id + ".json"), pf = path.join(D, "projections", st.id + ".json");
    const O = fs.existsSync(of) ? J(of) : null, P = fs.existsSync(pf) ? J(pf) : null;
    for (const [f, x] of [[of, O], [pf, P]]) if (x && x.fixture && process.env.IHA_FIXTURE !== "1") throw new Error(`atlas-india: ${path.relative(ROOT, f)} is a development fixture; rerun research/2026-12/india-heat-atlas/observed.js and ensemble.js, or set IHA_FIXTURE=1 to preview locally`);
    return { st, O, P, subs: subs[st.id] || [] };
  }).sort((a, b) => a.st.name.localeCompare(b.st.name));
  const cf = path.join(D, "conditions.json"), C = fs.existsSync(cf) ? J(cf) : null;
  if (C) states.forEach(S => { S.C = C.states[S.st.id] || null; });
  const fixture = states.some(s => (s.O && s.O.fixture) || (s.P && s.P.fixture));
  return (CACHE = { spine, states, fixture, domains: domains(states) });
}

// one district's figures for an indicator, observed and projected, whatever unit the state publishes at
function obsOf(S, did, ind) {
  const O = S.O; if (!O || !O.validation[ind] || !O.validation[ind].pass) return null;
  if (O.unit.unit !== "district") { const v = O.stateValues[ind]; return v ? { normal: v.area.normal, recent: v.area.recent, change: v.area.change, p: v.area.p, significant: v.area.significant, people: v.people, state: true } : null; }
  const d = did ? O.districts.find(x => x.id === did) : null;
  if (!did) { const v = O.stateValues[ind]; return v ? { normal: v.area.normal, recent: v.area.recent, change: v.area.change, p: v.area.p, significant: v.area.significant, people: v.people } : null; }
  return d && d[ind] ? { normal: d[ind].value, recent: d[ind].recent, change: d[ind].change, p: d[ind].p, significant: d[ind].significant, people: d[ind].people } : null;
}
function prjOf(S, did, ind) {
  const P = S.P; if (!P || !PRJ_IND.includes(ind)) return null;
  if (!did || P.unit.unit === "state") return P.state[ind] ? Object.assign({ state: P.unit.unit === "state" && !!did }, P.state[ind]) : null;
  const list = P.unit.unit === "district" ? P.units : (P.districts || []), u = list.find(x => x.id === did);
  return u && u[ind] ? u[ind] : null;
}
// why a district has no observed figure: the record's own reason, never a blank
function why(S, did, ind) {
  const O = S.O; if (!O) return T.W.notComputed;
  if (!O.validation[ind] || !O.validation[ind].pass) return T.W.heldShort;
  const d = did && O.unit.unit === "district" ? O.districts.find(x => x.id === did) : null;
  return d && d.noCells ? T.W.noCells : d && d.partGrid ? T.W.partGrid : T.W.heldShort;
}
// the figures on offer: projected views only once a projection exists
const viewsFor = S => T.VIEWS.filter(v => v.kind !== "projected" || (S ? !!S.P : (load() || { states: [] }).states.some(x => x.P)));
function value(S, did, ind, view) {
  if (view === "normal" || view === "recent" || view === "change") { const o = obsOf(S, did, ind); return o ? o[view] : null; }
  const p = prjOf(S, did, ind); return p && p.area[view] ? p.area[view].median : null;
}

// one national scale per indicator and view, so a colour means the same figure on every page
function nice(x, up) { if (!isFinite(x) || x === 0) return 0; const m = Math.pow(10, Math.floor(Math.log10(Math.abs(x)))), s = [1, 2, 2.5, 5, 10]; const f = Math.abs(x) / m; const k = up ? s.find(v => v >= f - 1e-9) : [...s].reverse().find(v => v <= f + 1e-9); return Math.sign(x) * k * m; }
function domains(states) {
  const out = {};
  OBS_IND.forEach(ind => T.VIEWS.forEach(v => {
    if (v.kind === "projected" && !PRJ_IND.includes(ind)) return;
    const vals = [];
    states.forEach(S => S.st.districts.forEach(d => { const x = value(S, d.id, ind, v.id); if (x != null && isFinite(x)) vals.push(x); }));
    if (!vals.length) return;
    if (v.diverging) { const m = A.percentile(vals.map(Math.abs), 0.98); out[ind + "|" + v.id] = { diverging: true, max: nice(m || 1, true) }; }
    else { const lo = A.percentile(vals, 0.02), hi = A.percentile(vals, 0.98); out[ind + "|" + v.id] = { lo: ind === "hottest" ? Math.floor(lo) : 0, hi: ind === "hottest" ? Math.ceil(hi) : nice(hi || 1, true) }; }
  }));
  return out;
}
// the unit a state's figures are published at, for a view: observed (0.5 degree) or projected (0.25 degree)
const unitOf = (S, view) => { const o = T.VIEWS.find(v => v.id === view).kind === "observed" ? S.O : S.P; return o ? o.unit.unit : null; };
const fill = (dom, v) => v == null || !dom ? null : dom.diverging ? A.diverge(v, dom.max) : A.colour(v, dom.lo, dom.hi);

// ---- words for figures ---------------------------------------------------------------------------------------------
const fmt = (v, ind, sign) => T.fig(v, ind, { sign });
const range = (e, ind) => e && e.p10 != null ? `${fmt(e.p10, ind, true)} to ${fmt(e.p90, ind, true)}` : "";
const isProj = view => T.VIEWS.find(v => v.id === view).kind === "projected";
// the compact form for table cells: median, then the 10th to 90th percentile and agreement on a second line
const num = (v, ind) => v == null ? "" : (v > 0 ? "+" : "") + (+v).toFixed(ind === "hottest" ? 1 : 0);
function projCell(e, ind) { return e && e.median != null ? `<b>${fmt(e.median, ind, true)}</b><br><span class="sol-note">${num(e.p10, ind)} to ${num(e.p90, ind)}; ${e.agree} of ${e.n} agree</span>` : ""; }
function projWords(e, ind) { return e && e.median != null ? `${fmt(e.median, ind, true)} (${range(e, ind)}; ${T.W.agree(e.agree, e.n)})` : "not shown"; }

// ---- the heat action plan archive, by state ------------------------------------------------------------------------
const norm = s => String(s || "").toLowerCase().replace(/&/g, "and").replace(/\bislands?\b/g, "").replace(/[^a-z0-9]+/g, " ").trim();
let HAP = null;
function plans(stateName) {
  if (!HAP) {
    const recs = J(path.join(ROOT, "research", "india-hap-archive", "India_HAP_Combined_Verified.json"));
    const rev = new Set((J(path.join(ROOT, "data", "site", "hap-equity-review.json")).plans || []).map(p => p.id));
    HAP = recs.map(r => ({ id: r.id, title: r.title, level: r.level, state: r.state, place: r.district_or_city, year: r.year, equity: rev.has(r.id) }));
  }
  return HAP.filter(p => norm(p.state) === norm(stateName)).sort((a, b) => (a.level === "state" ? 0 : 1) - (b.level === "state" ? 0 : 1) || String(a.place).localeCompare(String(b.place)) || String(b.year).localeCompare(String(a.year)));
}
const planLi = p => `<li><a href="/resources/heat-action-plans/india/#${esc(p.id)}">${esc(p.title)}</a> <span class="sol-note">${esc([p.place || "State-wide", p.level, p.year].filter(Boolean).join(" · "))}${p.equity ? ` · <a href="/resources/heat-action-plans/india/#review-${esc(p.id)}">${esc(T.W.equity)}</a>` : ""}</span></li>`;

// ---- SVG -----------------------------------------------------------------------------------------------------------
const DEFS = `<defs><pattern id="iha-hatch" width="6" height="6" patternUnits="userSpaceOnUse" patternTransform="rotate(45)"><rect width="6" height="6" fill="#f4f1ec"/><line x1="0" y1="0" x2="0" y2="6" stroke="#c9c2b6" stroke-width="2"/></pattern></defs>`;
function legend(ind, view, dom) {
  const I = T.IND[ind], vw = T.VIEWS.find(v => v.id === view);
  if (!dom) return `<p class="iha-legend sol-note" data-iha-legend>${esc(T.W.empty)}</p>`;
  const stops = dom.diverging ? A.DIVERGE : A.SCALE, grad = `linear-gradient(to right, ${stops.join(", ")})`;
  const ticks = dom.diverging ? [-dom.max, 0, dom.max] : [dom.lo, (dom.lo + dom.hi) / 2, dom.hi];
  const lab = (t, i) => `${dom.diverging && t > 0 ? "+" : ""}${I.unit === "°C" ? t.toFixed(t % 1 ? 1 : 0) : Math.round(t)}${!dom.diverging && i === 2 ? " or more" : ""}`;
  return `<div class="iha-legend" data-iha-legend><p class="iha-legend__h"><b>${esc(I.label)}</b>: ${esc(vw.label.toLowerCase())}, ${esc(I.unit)}</p>
    <div class="iha-legend__bar" style="background:${grad}" aria-hidden="true"></div>
    <div class="iha-legend__ticks" aria-hidden="true">${ticks.map((t, i) => `<span>${esc(lab(t, i))}</span>`).join("")}</div>
    <p class="iha-legend__keys"><span class="iha-key iha-key--held" aria-hidden="true"></span> ${esc(T.W.heldShort)}, or too small for the grid${dom.diverging ? ". Blue: fewer, or cooler; ember: more, or hotter" : ""}.</p></div>`;
}

// the national map: every district, coloured; each state a link to its page
function nationalSVG(L, ind, view) {
  const g = J(path.join(D, "geometry", "india.json")), dom = L.domains[ind + "|" + view], byState = {};
  g.paths.forEach(p => { const [s, d] = p.id.split("/"); (byState[s] = byState[s] || []).push({ d, path: p.d }); });
  const body = L.states.map(S => {
    const ps = byState[S.st.id] || [];
    const whole = unitOf(S, view) !== "district" && unitOf(S, view) !== "sub-district";
    return `<a href="/${T.SLUG}/${S.st.id}/" class="iha-st" data-s="${esc(S.st.id)}"><title>${esc(S.st.name)}</title>${ps.map(p => { const c = fill(dom, value(S, p.d, ind, view)); return `<path data-k="${esc(S.st.id + "/" + p.d)}" d="${p.path}" fill="${c || "url(#iha-hatch)"}"${whole && c ? ` style="stroke:${c}"` : ""}/>`; }).join("")}</a>`;
  }).join("");
  const out = (g.outlines || []).map(o => `<path d="${o.d}"/>`).join("");
  return `<svg class="iha-map iha-map--india" viewBox="${g.viewBox.join(" ")}" aria-labelledby="iha-cap">${DEFS}${body}<g class="iha-outline" aria-hidden="true">${out}</g></svg>`;
}
// a state's map: each district a link to its row (the page script opens its panel instead)
function stateSVG(S, ind, view, dom, sub) {
  const f = path.join(D, "geometry", `${S.st.id}${sub ? ".sub" : ""}.json`); if (!fs.existsSync(f)) return "";
  const g = J(f), name = id => sub ? ((S.subs.find(x => x.id === id) || {}).name || id) : ((S.st.districts.find(x => x.id === id) || {}).name || id);
  const val = id => sub ? (() => { const u = (S.P.units || []).find(x => x.id === id); return u && u[ind] && u[ind].area[view] ? u[ind].area[view].median : null; })() : value(S, id, ind, view);
  return `<svg class="iha-map" viewBox="${g.viewBox.join(" ")}" aria-labelledby="${sub ? "iha-subcap" : "iha-cap"}">${DEFS}${g.paths.map(p => { const v = val(p.id), c = fill(dom, v);
    return `<a href="#${sub ? "s" : "d"}-${esc(p.id)}" class="iha-d" data-d="${esc(p.id)}" aria-label="${esc(name(p.id))}: ${esc(v == null ? (sub ? T.W.heldShort : why(S, p.id, ind)).toLowerCase() : fmt(v, ind, T.VIEWS.find(x => x.id === view).diverging))}"><path d="${p.d}" fill="${c || "url(#iha-hatch)"}"/></a>`; }).join("")}</svg>`;
}
// our yearly record against IMD's, for the state: two lines, never joined to any projection
function checkChart(S, ind) {
  const v = S.O && S.O.validation[ind]; if (!v || !v.series || !v.series.cand.length) return "";
  const c = v.series.cand, r = v.series.ref, n = c.length, y0 = S.O.firstYear, all = c.concat(r).filter(x => x != null);
  if (!all.length) return "";
  const W = 640, H = 200, pad = { l: 40, r: 10, t: 10, b: 26 }, max = Math.max(1, ...all), X = i => pad.l + i * (W - pad.l - pad.r) / Math.max(1, n - 1), Y = x => H - pad.b - x / max * (H - pad.t - pad.b);
  const line = a => a.map((x, i) => x == null ? null : `${X(i).toFixed(1)},${Y(x).toFixed(1)}`).reduce((s, p) => p == null ? s + " M" : s + (s.endsWith("M") || !s ? "" : " L") + p, "M").replace(/M\s*M/g, "M").replace(/^M\s*/, "M");
  const yt = [0, max / 2, max].map(t => `<text x="${pad.l - 6}" y="${Y(t) + 4}" text-anchor="end">${Math.round(t)}</text><line x1="${pad.l}" x2="${W - pad.r}" y1="${Y(t)}" y2="${Y(t)}" stroke="#e6dfd4"/>`).join("");
  const xt = [0, Math.floor((n - 1) / 2), n - 1].map(i => `<text x="${X(i)}" y="${H - 6}" text-anchor="middle">${y0 + i}</text>`).join("");
  const rows = c.map((x, i) => `<tr><th scope="row">${y0 + i}</th><td>${x == null ? "not counted" : x.toFixed(1)}</td><td>${r[i] == null ? "not counted" : r[i].toFixed(1)}</td></tr>`).join("");
  return `<figure class="iha-chart"><svg viewBox="0 0 ${W} ${H}" role="img" aria-label="${esc(S.st.name)}: ${esc(T.IND[ind].label.toLowerCase())} a year, this atlas's record and India Meteorological Department's, ${y0} to ${y0 + n - 1}">${yt}${xt}
    <path d="${line(r)}" fill="none" stroke="#16202b" stroke-width="1.6" stroke-dasharray="4 3"/><path d="${line(c)}" fill="none" stroke="#b8401a" stroke-width="2"/></svg>
    <figcaption><span class="iha-swatch iha-swatch--ours" aria-hidden="true"></span> This atlas (NOAA CPC, 0.5 degree, averaged over the state) <span class="iha-swatch iha-swatch--imd" aria-hidden="true"></span> India Meteorological Department's gridded record (1 degree, cells mostly inside the state). ${esc(T.IND[ind].label)}, ${esc(T.IND[ind].unit)}.</figcaption>
    <details><summary>The figures, year by year</summary><div class="br-tablewrap" role="region" aria-label="${esc(S.st.name)}: yearly figures" tabindex="0"><table class="br-table"><thead><tr><th scope="col">Year</th><th scope="col">This atlas</th><th scope="col">IMD</th></tr></thead><tbody>${rows}</tbody></table></div></details></figure>`;
}

// ---- the check, in words --------------------------------------------------------------------------------------------
const TEST = { bias: "Bias", correlation: "Year-to-year correlation", "hit-rate": "Hot days caught", stations: "Weather stations", rare: "Too rare to correlate" };
function checkRows(S) {
  if (!S.O) return "";
  return OBS_IND.map(ind => { const v = S.O.validation[ind]; if (!v) return "";
    const t = v.tests || [], cell = n => { const x = t.find(z => z.name === n); return x ? `${x.value == null ? "not tested" : (+x.value).toFixed(n === "bias" ? 1 : 2)}${x.value == null ? "" : ` (needs ${n === "bias" ? "within ±" : "at least "}${(+x.limit).toFixed(n === "bias" ? 1 : 2)})`}${x.note ? ` <span class="sol-note">${esc(x.note)}</span>` : ""}` : "not tested"; };
    return `<tr><th scope="row">${esc(T.IND[ind].label)}</th><td>${v.pass ? "Passed" : v.held === "too-few-years" ? "Held: too few years to test" : `Held: ${esc(v.held.split(", ").map(h => (TEST[h] || h).toLowerCase()).join(", "))}`}</td><td>${v.years}</td><td>${cell("bias")}</td><td>${cell("correlation")}</td><td>${cell("hit-rate")}</td><td>${v.stations == null ? 0 : v.stations}</td></tr>`; }).join("");
}
const checkTable = (S, label) => `<div class="br-tablewrap" role="region" aria-label="${esc(label)}" tabindex="0"><table class="br-table"><thead><tr><th scope="col">Measure</th><th scope="col">Result</th><th scope="col">Years compared</th><th scope="col">Bias</th><th scope="col">Correlation</th><th scope="col">Hot days caught</th><th scope="col">Stations used</th></tr></thead><tbody>${checkRows(S)}</tbody></table></div>`;

// ---- a state's summary in words (page lede, llms-full.txt, the national table) -----------------------------------
function summary(S) {
  const o = obsOf(S, null, "hot40"), p = prjOf(S, null, "hot40"), e = p && p.area["ssp245|2041-2060"];
  const bits = [];
  if (o && o.normal != null) bits.push(`days over 40 °C from March to May, averaged over the state: ${fmt(o.normal, "hot40")}, 1991-2020${o.change != null ? `; change across ${S.O.firstYear}-${S.O.lastYear}: ${fmt(o.change, "hot40", true)}, ${o.significant ? T.W.clear : T.W.unclear}` : ""}`);
  else bits.push(`days over 40 °C observed: ${S.O ? T.W.held.toLowerCase().replace(/\.$/, "") : T.W.notComputed.toLowerCase()}`);
  if (e) bits.push(`projected change by 2041-2060 under SSP2-4.5: ${projWords(e, "hot40")}`);
  return bits.join("; ") + ".";
}

// ---- tables --------------------------------------------------------------------------------------------------------
function districtTable(S, ind) {
  const I = T.IND[ind], pj = !I.observedOnly && !!S.P, obsD = S.O && S.O.unit.unit === "district", rows = obsD || (S.P && S.P.unit.unit !== "state") ? S.st.districts.slice().sort((a, b) => a.name.localeCompare(b.name)) : [];
  const head = `<tr><th scope="col">${rows.length ? "District" : "State"}</th><th scope="col">1991-2020, a year</th><th scope="col">Last ten years, a year</th><th scope="col">Change across the record</th>${!pj ? "" : `<th scope="col">By 2041-2060, SSP2-4.5</th><th scope="col">At 2 °C of warming</th>`}</tr>`;
  const row = (id, name) => { const o = obsOf(S, id, ind), p = prjOf(S, id, ind);
    return `<tr${ind === "hot40" ? ` id="${id ? "d-" + esc(id) : "d-state"}"` : ""} data-row="${id ? "d-" + esc(id) : "d-state"}"><th scope="row">${esc(name)}${o && o.state && id ? ` <span class="sol-note">(${esc(T.W.stateOnly.toLowerCase())})</span>` : ""}</th><td>${o ? fmt(o.normal, ind) : esc(why(S, id, ind))}</td><td>${o ? fmt(o.recent, ind) : ""}</td><td>${o && o.change != null ? `${fmt(o.change, ind, true)}${o.significant ? "" : " <span class=\"sol-note\">(not clear)</span>"}` : ""}</td>${!pj ? "" : `<td>${p ? projCell(p.area["ssp245|2041-2060"], ind) : ""}</td><td>${p ? projCell(p.area["gwl:2"], ind) : ""}</td>`}</tr>`; };
  return `<div class="br-tablewrap" role="region" aria-label="${esc(S.st.name)}: ${esc(I.label.toLowerCase())}" tabindex="0"><table class="br-table iha-table"><caption>${esc(I.label)}, ${esc(I.unit)}. Observed: NOAA CPC, ${S.O ? `${S.O.firstYear}-${S.O.lastYear}` : ""}, averaged over the area.${pj ? " Projected: NEX-GDDP-CMIP6, change from the models' own 1995-2014 average, median, with the 10th to 90th percentile across models and how many agree on the direction." : ""}</caption><thead>${head}</thead><tbody>${rows.length ? rows.map(d => row(d.id, d.name)).join("") : row(null, S.st.name)}</tbody></table></div>`;
}
function subTable(S, ind) {
  if (!S.P || S.P.unit.unit !== "sub-district") return "";
  const rows = S.P.units.slice().sort((a, b) => (a.district || "").localeCompare(b.district || "") || a.name.localeCompare(b.name));
  const dn = id => (S.st.districts.find(d => d.id === id) || {}).name || id;
  return `<div class="br-tablewrap" role="region" aria-label="${esc(S.st.name)}: sub-districts" tabindex="0"><table class="br-table iha-table"><caption>${esc(T.IND[ind].label)}: projected change from the models' own 1995-2014 average, by sub-district.</caption><thead><tr><th scope="col">Sub-district</th><th scope="col">District</th><th scope="col">By 2041-2060, SSP2-4.5</th><th scope="col">At 2 °C of warming</th></tr></thead><tbody>${rows.map(u => `<tr${ind === "hot40" ? ` id="s-${esc(u.id)}"` : ""} data-row="s-${esc(u.id)}"><th scope="row">${esc(u.name)}</th><td>${esc(dn(u.district))}</td><td>${projCell(u[ind].area["ssp245|2041-2060"], ind)}</td><td>${projCell(u[ind].area["gwl:2"], ind)}</td></tr>`).join("")}</tbody></table></div>`;
}

// ---- CSV -----------------------------------------------------------------------------------------------------------
function csv(S) {
  const q = v => { const s = v == null ? "" : String(v); return /[",\n]/.test(s) ? `"${s.replace(/"/g, '""')}"` : s; };
  const out = [["state", "district", "unit", "indicator", "figure", "period", "weighting", "value", "p10", "p90", "models_agreeing", "models", "source"].join(",")];
  const add = (r) => out.push(r.map(q).join(","));
  const list = S.st.districts.slice().sort((a, b) => a.name.localeCompare(b.name));
  OBS_IND.forEach(ind => {
    const ob = S.O && S.O.validation[ind] && S.O.validation[ind].pass;
    if (ob) {
      const rows = S.O.unit.unit === "district" ? list.map(d => [d.name, obsOf(S, d.id, ind)]) : [[S.st.name + " (state)", obsOf(S, null, ind)]];
      rows.forEach(([n, o]) => { if (!o) return; [["normal", "1991-2020"], ["recent", `${S.O.recent[0]}-${S.O.recent[1]}`], ["change", `${S.O.firstYear}-${S.O.lastYear}`]].forEach(([k, per]) => {
        add([S.st.name, n, S.O.unit.unit, T.IND[ind].label, k === "change" ? "observed change across the record" : "observed average a year", per, "area", o[k], "", "", "", "", "NOAA CPC Global Unified Temperature"]);
        if (o.people && o.people[k === "normal" ? "value" : k] != null) add([S.st.name, n, S.O.unit.unit, T.IND[ind].label, k === "change" ? "observed change across the record" : "observed average a year", per, "people", o.people[k === "normal" ? "value" : k], "", "", "", "", "NOAA CPC Global Unified Temperature; WorldPop 2020"]); }); });
    }
    if (S.P && PRJ_IND.includes(ind)) {
      const rows = S.P.unit.unit === "state" ? [[S.st.name + " (state)", S.P.state[ind]]] : (S.P.unit.unit === "district" ? S.P.units : S.P.districts || []).slice().sort((a, b) => a.name.localeCompare(b.name)).map(u => [u.name, u[ind]]);
      rows.forEach(([n, p]) => { if (!p) return; T.WINDOWS.forEach(([w, lab]) => { const e = p.area[w]; if (e && e.median != null) add([S.st.name, n, S.P.unit.unit === "sub-district" ? "district" : S.P.unit.unit, T.IND[ind].label, "projected change from the models' own 1995-2014 average", lab, "area", e.median, e.p10, e.p90, e.agree, e.n, "NEX-GDDP-CMIP6"]); }); });
    }
  });
  return out.join("\n") + "\n";
}


// ---- who lives there (Phase 5): conditions from Census 2011, and the two fixed lines ---------------------------------
const CKEY = { electricity: "electricity", water: "waterPremises", fuel: "cleanFuel", schooling: "womenSchool", older: "older" };
const condShown = () => Object.keys(T.COND).filter(k => G.passed(T.COND[k].src));
const condOf = (S, did, k) => S.C && S.C[did] && S.C[did][CKEY[k]] != null ? S.C[did][CKEY[k]] : null;
const pct = v => v == null ? "" : `${(+v).toFixed(1)}%`;
// a district meets both lines, does not, or is not in both records (null when the heat line cannot be read here)
function overlapOf(S, did) {
  if (!S.C || !condShown().includes("water") || !S.O || S.O.unit.unit !== "district" || !S.O.validation.hot40 || !S.O.validation.hot40.pass) return null;
  const o = obsOf(S, did, "hot40");
  return A.overlap({ hotRise: o && o.change != null ? o.change : NaN, waterPct: condOf(S, did, "water") == null ? NaN : condOf(S, did, "water") });
}
const OV = { yes: "#8f3212", no: "#f4f1ec" };
function overlapSVG(S) {
  const f = path.join(D, "geometry", `${S.st.id}.json`); if (!fs.existsSync(f)) return "";
  const g = J(f), name = id => (S.st.districts.find(x => x.id === id) || {}).name || id;
  return `<svg class="iha-map" viewBox="${g.viewBox.join(" ")}" aria-labelledby="iha-ovcap">${DEFS.replace("iha-hatch", "iha-hatch-ov")}${g.paths.map(p => { const r = overlapOf(S, p.id), lab = !r || r.meets == null ? T.OVERLAP.missing : r.meets ? T.OVERLAP.meets : T.OVERLAP.nope;
    return `<a href="#c-${esc(p.id)}" aria-label="${esc(name(p.id))}: ${esc(lab.toLowerCase())}"><path d="${p.d}" fill="${!r || r.meets == null ? "url(#iha-hatch-ov)" : r.meets ? OV.yes : OV.no}"/></a>`; }).join("")}</svg>`;
}
function conditionsHTML(S) {
  const ks = condShown(); if (!S.C || !ks.length) return "";
  const list = S.st.districts.slice().sort((a, b) => a.name.localeCompare(b.name)), ov = list.some(d => overlapOf(S, d.id));
  const rows = list.map(d => { const r = overlapOf(S, d.id);
    return `<tr id="c-${esc(d.id)}"><th scope="row">${esc(d.name)}</th>${ks.map(k => `<td>${condOf(S, d.id, k) == null ? `<span class="sol-note">${esc(T.W.notRead)}</span>` : pct(condOf(S, d.id, k))}</td>`).join("")}${ov ? `<td>${!r || r.meets == null ? `<span class="sol-note">${esc(T.OVERLAP.missing)}</span>` : r.meets ? `<b>${esc(T.OVERLAP.meets)}</b>` : esc(T.OVERLAP.nope)}</td>` : ""}</tr>`; }).join("");
  const meets = list.filter(d => { const r = overlapOf(S, d.id); return r && r.meets; });
  const O = A.RULES.overlap;
  return `<section class="br-s" id="conditions"><h2>${esc(T.W.condH)}</h2>
      <p class="br-lede">${esc(T.W.condLede)}</p>
      <dl class="iha-cond">${ks.map(k => `<dt>${esc(T.COND[k].label)}</dt><dd><b>A sign of</b> ${esc(T.COND[k].is)}. <b>Not a sign of</b> ${esc(T.COND[k].not)}.</dd>`).join("")}</dl>
      <p class="sol-note">${esc(T.COND_YEAR)} Each figure is a percentage: of households, of women 15 and above, or of everyone, as defined above.</p>
      <div class="br-tablewrap" role="region" aria-label="${esc(S.st.name)}: ${esc(T.W.condH.toLowerCase())}" tabindex="0"><table class="br-table iha-table iha-ctable"><caption class="visually-hidden">${esc(S.st.name)}: ${esc(T.W.condH.toLowerCase())}, by district, in alphabetical order</caption><thead><tr><th scope="col">District</th>${ks.map(k => `<th scope="col">${esc(T.COND[k].short)}</th>`).join("")}${ov ? `<th scope="col">${esc(T.OVERLAP.col)}</th>` : ""}</tr></thead><tbody>${rows}</tbody></table></div>
      <p class="sol-note">${esc(T.COND_NOTE)}</p></section>
    <section class="br-s" id="overlap"><h2>${esc(T.OVERLAP.h)}</h2>
      <p class="br-lede">${esc(T.OVERLAP.lede(O.hotDaysRiseAtLeast, O.waterOnPremisesBelowPct))}</p>
      ${ov ? `<div class="iha-grid"><figure class="iha-fig">${overlapSVG(S)}<figcaption id="iha-ovcap">${esc(T.OVERLAP.h)}: ${esc(S.st.name)}. ${esc(T.INDICATIVE)}</figcaption></figure>
        <div><p class="iha-legend__keys"><span class="iha-key" style="background:${OV.yes}" aria-hidden="true"></span> ${esc(T.OVERLAP.meets)} · <span class="iha-key" style="background:${OV.no}" aria-hidden="true"></span> ${esc(T.OVERLAP.nope)} · <span class="iha-key iha-key--held" aria-hidden="true"></span> ${esc(T.OVERLAP.missing)}</p>
        ${meets.length ? `<p><b>${esc(T.OVERLAP.meets)}</b>, in alphabetical order: ${meets.map(d => `<a href="#c-${esc(d.id)}">${esc(d.name)}</a>`).join(", ")}.</p>` : `<p>${esc(T.OVERLAP.none)}</p>`}</div></div>` : `<p>${esc(T.OVERLAP.held)}</p>`}
      <ul class="sol-note"><li>${esc(T.OVERLAP.heat)}</li><li>${esc(T.OVERLAP.water)}</li></ul>
      <div class="cs-note cs-note--limit" role="note"><p class="cs-note__label">${esc(T.W.overlapLimit)}</p><p>${esc(T.OVERLAP.not)}</p></div></section>`;
}

// ---- the page script's data ---------------------------------------------------------------------------------------
function stateData(S) {
  const r1 = x => x == null ? null : +(+x).toFixed(2);
  const pj = p => p ? Object.fromEntries(Object.entries(p.area).map(([w, e]) => [w, e && e.median != null ? [r1(e.median), r1(e.p10), r1(e.p90), e.agree, e.n] : null])) : null;
  const dist = (id, name) => ({ id, name, w: Object.fromEntries(OBS_IND.map(ind => [ind, obsOf(S, id, ind) ? null : why(S, id, ind)])), o: Object.fromEntries(OBS_IND.map(ind => { const o = obsOf(S, id, ind); return [ind, o ? [r1(o.normal), r1(o.recent), r1(o.change), o.significant ? 1 : 0, o.people ? r1(o.people.value != null ? o.people.value : o.people.normal) : null, o.state ? 1 : 0] : null]; })),
    p: Object.fromEntries(PRJ_IND.map(ind => { const p = prjOf(S, id, ind); return [ind, pj(p)]; })), c: id && S.C ? Object.fromEntries(condShown().map(k => [k, condOf(S, id, k)])) : null, ov: id ? (r => r ? r.meets : undefined)(overlapOf(S, id)) : undefined, plans: id ? plans(S.st.name).filter(p => norm(p.place) === norm(name)).map(p => [p.id, p.title, p.year]) : [] });
  return { state: S.st.id, name: S.st.name, districts: S.st.districts.map(d => dist(d.id, d.name)), years: S.O ? [S.O.firstYear, S.O.lastYear] : null };
}
function words(S) { return { IND: Object.fromEntries(Object.entries(T.IND).map(([k, v]) => [k, { label: v.label, short: v.short, unit: v.unit, observedOnly: !!v.observedOnly }])), VIEWS: viewsFor(S), COND: Object.fromEntries(condShown().map(k => [k, T.COND[k].label])), OV: [T.OVERLAP.h, T.OVERLAP.meets, T.OVERLAP.nope, T.OVERLAP.missing], W: Object.fromEntries(Object.entries(T.W).filter(([, v]) => typeof v === "string")) }; }
const json = o => JSON.stringify(o).replace(/</g, "\\u003c");

// ---- shared page parts --------------------------------------------------------------------------------------------
function controls(ind, view, national, S) {
  const opt = (list, cur) => list.map(([v, t]) => `<option value="${esc(v)}"${v === cur ? " selected" : ""}>${esc(t)}</option>`).join("");
  return `<form class="wl-form iha-controls" data-iha-controls hidden action="">
      <label>What to count<select name="ind">${opt(OBS_IND.map(k => [k, T.IND[k].label]), ind)}</select></label>
      <label>Which figure<select name="view">${opt(viewsFor(S).map(v => [v.id, v.label]), view)}</select></label>
    </form><p class="sol-note" data-iha-nojs>${esc(T.W.nojs)}</p><p class="sol-note" data-iha-status role="status" aria-live="polite"></p>`;
}
function benchHTML() {
  const f = path.join(ROOT, "research/2026-12/india-heat-atlas/telangana-benchmark.json");
  if (!fs.existsSync(path.join(D, "projections", "telangana.json")) || !fs.existsSync(f)) return "";
  const B = JSON.parse(fs.readFileSync(f, "utf8")).figures, rows = T.gate(T.BENCH.rows).shown.filter(r => B[r.ind] && B[r.ind][r.win]);
  if (!rows.length) return "";
  const n = v => (+(+v).toFixed(1) || 0).toFixed(1), ours = s => `${n(s.median)} a year (${n(s.p10)} to ${n(s.p90)})`;
  return `<h3>${esc(T.BENCH.h)}</h3><div class="br-tablewrap" role="region" aria-label="${esc(T.BENCH.h)}" tabindex="0"><table class="br-table"><thead><tr>${T.BENCH.cols.map(c => `<th scope="col">${esc(c)}</th>`).join("")}</tr></thead><tbody>${rows.map(r => `<tr><th scope="row">${esc(r.label)}</th><td>${esc(r.theirs)}</td><td>${esc(ours(B[r.ind][r.win]))}</td></tr>`).join("")}</tbody></table></div><p>${esc(T.BENCH.why)} ${esc(T.BENCH.note)}</p>`;
}
// the working files behind the atlas, as published with the site: what each holds, its place, years, limits and format
function filesHTML(all) {
  if (!all) return "";
  const F = T.FILES, dir = "/data/atlas-india/", has = f => fs.existsSync(path.join(D, f)), mb = f => { const k = fs.statSync(path.join(D, f)).size / 1024; return k < 1000 ? Math.max(1, Math.round(k)) + " KB" : (k / 1024).toFixed(1) + " MB"; };
  const names = fs.readdirSync(path.join(D, "geometry")).filter(f => f.endsWith(".json")).map(f => f.slice(0, -5)).sort(), st = k => { const p = path.join(D, "projections", k + ".json"); return fs.existsSync(p) ? JSON.parse(fs.readFileSync(p, "utf8")).name || k : null; };
  return `<details class="iha-files" id="files"><summary>${esc(F.h)}</summary><p>${esc(F.lede)}</p><ul class="he-list">${F.one.filter(r => has(r[0])).map(([f, h, t]) => `<li><a href="${dir}${f}">${esc(h)}</a> (JSON, ${mb(f)}). ${esc(t)}</li>`).join("")}</ul><h3>${esc(F.stateH)}</h3><ul class="he-list">${F.kinds.map(([, h, t]) => `<li><b>${esc(h)}.</b> ${esc(t)}</li>`).join("")}</ul><ul class="he-list">${names.filter(st).map(k => `<li>${esc(st(k))}: ${F.kinds.filter(r => has(`${r[0]}/${k}.json`)).map(r => `<a href="${dir}${r[0]}/${k}.json" aria-label="${esc(st(k))}, ${esc(r[1].toLowerCase())}">${esc(r[1].toLowerCase())}</a>`).join(" · ")}</li>`).join("")}</ul><p>${esc(F.rights)}</p></details>`;
}
function limitsHTML(all) {
  const cr = T.gate([T.CREDIT]).shown, studies = T.gate(T.STUDIES).shown;
  return `<section class="br-s" id="method"><h2>How the figures were made</h2>
      <ol class="iha-method">${T.METHOD.map(([h, t]) => `<li><b>${esc(h)}.</b> ${esc(t)}</li>`).join("")}</ol>
      ${cr.length ? `<div class="cs-note cs-note--example"><p class="cs-note__label">Inspiration and benchmark</p><p>${esc(cr[0].text)} ${ext(T.src(cr[0].id).url, "Telangana Climate Atlas")}</p>${benchHTML()}</div>` : ""}
      ${studies.length ? `<h3>Published studies the trends are read beside</h3><ul class="he-list">${studies.map(s => `<li>${esc(s.text)} ${ext(T.src(s.id).url, "Read the study")}</li>`).join("")}</ul>` : ""}
      ${filesHTML(all)}</section>
    <section class="br-s" id="limits"><h2>Limits</h2><ul>${T.LIMITS.map(t => `<li>${esc(t)}</li>`).join("")}</ul>
      <p class="sol-note">${esc(T.INDICATIVE)} ${esc(T.LINE_NOTE)}</p></section>`;
}
function linesHTML() {
  return `<ul class="he-list">${OBS_IND.map(k => { const I = T.IND[k], sh = T.gate(I.lines).shown; return `<li><b>${esc(I.label)}</b> (${esc(I.unit)})${I.observedOnly ? ", observed only" : ""}.${sh.map(l => ` ${esc(l.text)} ${ext(T.src(l.id).url, "Source")}`).join("")}</li>`; }).join("")}</ul><p class="sol-note">${esc(T.LINE_NOTE)}</p>`;
}
function sourcesHTML(L) {
  const ids = ["iha-cpc-das", "iha-imd-tmax", "iha-imd-tmin", "iha-gsod", "iha-nex-registry", "iha-nex-paper", "iha-ipcc-gwl", "iha-gb-adm2", "iha-gb-adm1", "iha-census-a01", "iha-worldpop", "iha-cckp-docs", "iha-imd-faq"];
  return `<section class="br-s" id="sources"><h2>Sources</h2><ul class="refs__list">${ids.map(id => { const s = G.get(id); if (!s) return ""; const ok = G.passed(id); return `<li>${ok ? ext(s.url, esc(s.title)) : `<q class="hr-t">${esc(s.title)}</q>`} <span class="sol-note">${esc(s.publisher)} · ${esc(String(s.year))} · ${ok ? "checked" : "not yet checked"}</span></li>`; }).join("")}</ul>
    <p class="sol-note">Boundaries: ${esc(L.spine.boundaries)}</p></section>`;
}

// ---- pages ---------------------------------------------------------------------------------------------------------
function page({ page, write }) {
  const L = load();
  if (!L) { console.log("  atlas/india: no observed record yet (data/atlas-india/observed/); pages not built"); return; }
  const v = V(), HEAD = `<link rel="stylesheet" href="/a-livable-future/wb-heat.css?v=${v}"><link rel="stylesheet" href="/${T.SLUG}/atlas-india.css?v=${v}"><script defer src="/${T.SLUG}/atlas-core.js?v=${v}"></script><script defer src="/${T.SLUG}/atlas.js?v=${v}"></script>`;
  const Q = J(path.join(ROOT, "data", "site", "learning.json")).questions.find(x => x.id === T.QUESTION);
  if (!Q) throw new Error(`atlas-india: the open question ${T.QUESTION} is not on the learning agenda (data/site/learning.json)`);
  const ind0 = "hot40", view0 = "normal";

  // the national map's values, for every indicator and view, in the map's path order
  const g = J(path.join(D, "geometry", "india.json")), byId = Object.fromEntries(L.states.map(S => [S.st.id, S]));
  const map = { order: g.paths.map(p => p.id), views: {}, domains: L.domains, units: Object.fromEntries(L.states.map(S => [S.st.id, [S.O ? S.O.unit.unit : null, S.P ? S.P.unit.unit : null]])) };
  OBS_IND.forEach(ind => T.VIEWS.forEach(vw => { if (!L.domains[ind + "|" + vw.id]) return; map.views[ind + "|" + vw.id] = g.paths.map(p => { const [s, d] = p.id.split("/"), x = value(byId[s], d, ind, vw.id); return x == null ? null : +(+x).toFixed(1); }); }));
  fs.mkdirSync(path.join(ROOT, T.SLUG), { recursive: true });
  fs.writeFileSync(path.join(ROOT, T.SLUG, "map.json"), JSON.stringify(map) + "\n");

  const passCount = (ind) => L.states.filter(S => S.O && S.O.validation[ind] && S.O.validation[ind].pass).length;
  const anyP = L.states.some(x => x.P);
  const stRows = L.states.map(S => { const o = obsOf(S, null, "hot40"), p = prjOf(S, null, "hot40"), e = p && p.area["ssp245|2041-2060"];
    return `<tr><th scope="row"><a href="/${T.SLUG}/${S.st.id}/">${esc(S.st.name)}</a></th><td>${S.O ? (S.O.unit.unit === "district" ? "Districts" : "The state as a whole") : esc(T.W.notComputed)}</td><td>${S.P ? ({ "sub-district": "Sub-districts", district: "Districts", state: "The state as a whole" })[S.P.unit.unit] : esc(T.W.notComputed)}</td><td>${o ? fmt(o.normal, "hot40") : esc(T.W.heldShort)}</td><td>${o && o.change != null ? fmt(o.change, "hot40", true) + (o.significant ? "" : " <span class=\"sol-note\">(not clear)</span>") : ""}</td>${anyP ? `<td>${e ? projCell(e, "hot40") : ""}</td>` : ""}<td>${S.O ? OBS_IND.filter(i => S.O.validation[i] && S.O.validation[i].pass).length : 0} of ${OBS_IND.length}</td></tr>`; }).join("");

  const nat = `
  <article class="container br wbh iha">
    <header class="br-head"><p class="eyebrow">Understand · <a href="/atlas/">Atlas</a></p>
      <h1 class="pg-h1">${esc(T.H1)}</h1>
      <p class="pg-lede">${esc(T.LEDE)}</p>
      ${L.fixture ? `<div class="cs-note cs-note--limit" role="note"><p class="cs-note__label">Development preview</p><p>These figures are a fixture for checking the layout, not results.</p></div>` : ""}
    </header>
    <nav class="br-s" aria-label="On this page"><ul class="sol-bar"><li><a href="#map">The map</a></li><li><a href="#states">State by state</a></li><li><a href="#counted">What is counted</a></li><li><a href="#check">The check</a></li><li><a href="#method">Method</a></li><li><a href="#limits">Limits</a></li><li><a href="#sources">Sources</a></li></ul></nav>
    <section class="br-s iha-mapsec" id="map"><h2>The map</h2>
      ${controls(ind0, view0, true)}
      <figure class="iha-fig">${nationalSVG(L, ind0, view0)}
        <figcaption id="iha-cap"><span data-iha-caption>${esc(T.IND[ind0].label)}, ${esc(T.VIEWS[0].label.toLowerCase())}. Districts where the record can tell districts apart; elsewhere the state's figure fills the state.</span> ${esc(T.INDICATIVE)} Open a state for its districts and their figures.</figcaption></figure>
      ${legend(ind0, view0, L.domains[ind0 + "|" + view0])}
      <script>window.IHA=${json({ scope: "india", map: `/${T.SLUG}/map.json`, ind: ind0, view: view0, words: words() })};</script></section>
    <section class="br-s" id="states"><h2>State by state</h2>
      <p class="br-lede">In alphabetical order. Days over 40 °C from March to May, averaged over each state; every measure and district is on the state's own page, with a CSV.</p>
      <div class="br-tablewrap" role="region" aria-label="States and union territories" tabindex="0"><table class="br-table iha-table"><thead><tr><th scope="col">State or union territory</th><th scope="col">Observed figures by</th><th scope="col">Projected figures by</th><th scope="col">Days over 40 °C, 1991-2020</th><th scope="col">Change across the record</th>${anyP ? `<th scope="col">By 2041-2060, SSP2-4.5</th>` : ""}<th scope="col">Measures that passed the check</th></tr></thead><tbody>${stRows}</tbody></table></div></section>
    <section class="br-s" id="counted"><h2>What is counted</h2>${linesHTML()}</section>
    <section class="br-s" id="check"><h2>The check against India's own record</h2>
      <p class="br-lede">Each measure in each state was set against India Meteorological Department's gridded record and the weather stations that pass the completeness rules, with the test fixed before any figure was seen. A measure that did not pass is not shown in that state.</p>
      <ul class="he-list">${OBS_IND.map(i => `<li><b>${esc(T.IND[i].label)}</b>: passed in ${passCount(i)} of ${L.states.length} states and union territories.</li>`).join("")}</ul>
      <p class="sol-note">The scores for each state are on its page, under "The check".</p></section>
    <section class="br-s" id="open-question"><h2>An open question</h2><p class="br-lede">${esc(Q.q)}</p><p class="sol-note">On the <a href="/evidence-map/#${esc(Q.id)}">learning agenda</a>: ${esc(Q.have)}</p></section>
    ${limitsHTML(true)}
    ${sourcesHTML(L)}
  </article>`;
  write(T.SLUG, page(T.SLUG, T.TITLE, T.DESC, nat, HEAD));

  // one page per state
  L.states.forEach(S => {
    const slug = `${T.SLUG}/${S.st.id}`, ind = "hot40", view = "normal", dom = L.domains[ind + "|" + view];
    const pl = plans(S.st.name), sub = S.P && S.P.unit.unit === "sub-district";
    const unitNote = [S.O && S.O.unit.reason ? `Observed: ${S.O.unit.reason}` : "", S.P && S.P.unit.reason ? `Projected: ${S.P.unit.reason}` : ""].filter(Boolean).join(" ");
    const held = S.O ? OBS_IND.filter(i => S.O.validation[i] && !S.O.validation[i].pass) : [];
    const body = `
  <article class="container br wbh iha">
    <header class="br-head"><p class="eyebrow">Understand · <a href="/${T.SLUG}/">India, district by district</a></p>
      <h1 class="pg-h1">${esc(S.st.name)}: how the hot season has changed</h1>
      <p class="pg-lede">${esc(summary(S).replace(/^./, c => c.toUpperCase()))}</p>
      ${L.fixture ? `<div class="cs-note cs-note--limit" role="note"><p class="cs-note__label">Development preview</p><p>These figures are a fixture for checking the layout, not results.</p></div>` : ""}
    </header>
    <nav class="br-s" aria-label="On this page"><ul class="sol-bar"><li><a href="#map">The map</a></li><li><a href="#tables">District by district</a></li>${sub ? `<li><a href="/${slug}/sub-districts/">Sub-districts</a></li>` : ""}<li><a href="#check">The check</a></li>${S.C && condShown().length ? `<li><a href="#conditions">${esc(T.W.condNav)}</a></li><li><a href="#overlap">${esc(T.W.overlapNav)}</a></li>` : ""}<li><a href="#plans">Heat action plans</a></li><li><a href="#method">Method</a></li><li><a href="#limits">Limits</a></li></ul></nav>
    <section class="br-s iha-mapsec" id="map"><h2>The map</h2>
      ${controls(ind, view, false, S)}
      <div class="iha-grid"><figure class="iha-fig">${stateSVG(S, ind, view, dom, false)}
        <figcaption id="iha-cap"><span data-iha-caption>${esc(T.IND[ind].label)}, ${esc(T.VIEWS[0].label.toLowerCase())}.</span> ${esc(T.INDICATIVE)}</figcaption></figure>
        <aside class="cs-card iha-panel" data-iha-panel aria-live="polite"><p class="sol-note">${esc(T.W.pick)}</p></aside></div>
      ${legend(ind, view, dom)}
      ${unitNote ? `<div class="cs-note cs-note--limit"><p class="cs-note__label">Why some figures are for the whole state</p><p>${esc(unitNote)}</p></div>` : ""}
      ${held.length ? `<div class="cs-note cs-note--limit"><p class="cs-note__label">Held back here</p><p>${held.map(i => esc(T.IND[i].label)).join("; ")}. ${esc(T.W.held)}</p></div>` : ""}
      <p class="sol-note"><a href="/${slug}/districts.csv" download>${esc(T.W.csv)}</a> · <a href="/print/atlas-india-${S.st.id}/">${esc(T.W.print)}</a></p>
      <script>window.IHA=${json({ scope: "state", ind, view, domains: L.domains, data: stateData(S), words: words(S) })};</script></section>
    <section class="br-s" id="tables"><h2>District by district</h2>
      <p class="br-lede">In alphabetical order, one table per measure. Observed and projected figures come from different sources and sit in separate columns; they are never joined into one line.</p>
      ${OBS_IND.map((i, k) => `<details class="iha-det"${k === 0 ? " open" : ""}><summary><b>${esc(T.IND[i].label)}</b></summary>${districtTable(S, i)}</details>`).join("")}</section>
    ${sub ? `<section class="br-s" id="sub"><h2>Sub-districts: projected change</h2><p class="br-lede">${esc(T.W.subLede(S.st.name))} <a href="/${slug}/sub-districts/">${esc(T.W.subOpen)}</a></p></section>` : ""}
    <section class="br-s" id="check"><h2>The check against India's own record</h2>
      <p class="br-lede">Each measure is set against India Meteorological Department's gridded record and the weather stations that pass the completeness rules. The test was fixed before any figure was seen.</p>
      ${S.O ? checkTable(S, `${S.st.name}: the check`) + checkChart(S, "hot40") : `<p>${esc(T.W.notComputed)}.</p>`}
      ${S.O && S.O.imdMissingYears && S.O.imdMissingYears.length ? `<p class="sol-note">Years India Meteorological Department's record could not be read for: ${S.O.imdMissingYears.join(", ")}.</p>` : ""}</section>
    ${conditionsHTML(S)}
    <section class="br-s" id="plans"><h2>${esc(T.W.plans)}</h2>
      ${pl.length ? `<ul class="he-list">${pl.map(planLi).join("")}</ul><p class="sol-note">From the <a href="/resources/heat-action-plans/india/">India heat action plan archive</a>, as printed. A plan's presence here says nothing about how it is carried out.</p>` : `<p>${esc(T.W.noPlans)} <a href="/resources/heat-action-plans/india/">The archive</a>.</p>`}</section>
    ${limitsHTML()}
  </article>`;
    write(slug, page(slug, `${S.st.name}: how the hot season has changed`, `${S.st.name}, ${S.O && S.O.unit.unit === "district" ? "district by district" : "as a whole"}: days over 40 °C, warm nights and the hottest day, observed since ${S.O ? S.O.firstYear : 1979}${S.P ? " and projected to 2060" : ""}, each with its source and the check it passed.`, body, HEAD));
    fs.writeFileSync(path.join(ROOT, slug, "districts.csv"), csv(S));
    if (sub) {
      const subBody = `
  <article class="container br wbh iha">
    <header class="br-head"><p class="eyebrow">Understand · <a href="/${T.SLUG}/">India, district by district</a> · <a href="/${slug}/">${esc(S.st.name)}</a></p>
      <h1 class="pg-h1">${esc(T.W.subTitle(S.st.name))}</h1>
      <p class="pg-lede">${esc(T.W.subLede(S.st.name))}</p>
    </header>
    ${`<section class="br-s" id="sub"><h2>The map</h2>
      <figure class="iha-fig">${stateSVG(S, "hot40", "ssp245|2041-2060", L.domains["hot40|ssp245|2041-2060"], true)}<figcaption id="iha-subcap">${esc(T.IND.hot40.label)}: projected change by 2041-2060 under SSP2-4.5, by sub-district. ${esc(T.INDICATIVE)}</figcaption></figure>
      ${legend("hot40", "ssp245|2041-2060", L.domains["hot40|ssp245|2041-2060"]).replace("data-iha-legend", "")}
      ${PRJ_IND.map((i, k) => `<details class="iha-det"${k === 0 ? " open" : ""}><summary><b>${esc(T.IND[i].label)}</b></summary>${subTable(S, i)}</details>`).join("")}</section>`}
    <p class="sol-note"><a href="/${slug}/">${esc(T.W.subBack(S.st.name))}</a> · <a href="/${slug}/#method">Method</a> · <a href="/${slug}/#limits">Limits</a></p>
  </article>`;
      write(slug + "/sub-districts", page(slug + "/sub-districts", T.W.subTitle(S.st.name), T.W.subDesc(S.st.name), subBody, HEAD));
    }
  });
  console.log(`  ${T.SLUG}: ${L.states.length} states${L.fixture ? " (DEVELOPMENT FIXTURE)" : ""}; observed measures passing the check: ${OBS_IND.map(i => `${i} ${passCount(i)}`).join(", ")}`);
}

// the overlap in a few lines, for the sheet and llms-full.txt; empty where it cannot be read
function ovWords(S) {
  const r = S.st.districts.map(d => [d, overlapOf(S, d.id)]).filter(([, r]) => r); if (!r.length) return "";
  const m = r.filter(([, x]) => x.meets).map(([d]) => d.name).sort((a, b) => a.localeCompare(b)), O = A.RULES.overlap;
  return `${T.OVERLAP.lede(O.hotDaysRiseAtLeast, O.waterOnPremisesBelowPct)} ${m.length ? `${T.OVERLAP.meets}: ${m.join(", ")}.` : T.OVERLAP.none} ${T.OVERLAP.not}`;
}
const ovSheet = S => { const w = ovWords(S); return w ? `<h2>${esc(T.OVERLAP.h)}</h2><p style="font-size:9pt">${esc(w)}</p>` : ""; };

// ---- print: two pages per state -------------------------------------------------------------------------------------
function sheets() {
  const L = load(); if (!L) return [];
  return L.states.map(S => {
    const dom = L.domains["hot40|normal"], svg = stateSVG(S, "hot40", "normal", dom, false).replace(/<a [^>]*>/g, "").replace(/<\/a>/g, "").replace(/^<svg /, '<svg style="max-height:115mm" ');   // a tall state (Mizoram, the Andaman and Nicobar Islands) keeps to its two pages
    const rows = (ind) => { const obsD = S.O && S.O.unit.unit === "district"; const list = obsD ? S.st.districts.slice().sort((a, b) => a.name.localeCompare(b.name)) : [{ id: null, name: S.st.name }];
      return list.map(d => { const o = obsOf(S, d.id, ind), p = prjOf(S, d.id, ind), e = p && p.area["ssp245|2041-2060"]; return `<tr><td>${esc(d.name)}</td><td>${o ? fmt(o.normal, ind) : esc(why(S, d.id, ind))}</td><td>${o && o.change != null ? fmt(o.change, ind, true) : ""}</td>${S.P ? `<td>${e ? `${fmt(e.median, ind, true)} (${range(e, ind)})` : ""}</td>` : ""}</tr>`; }).join(""); };
    const pth = (t) => S.P ? `<th>${t}</th>` : "";
    const body = `<h2>Days over 40 °C, March to May, 1991-2020</h2><div style="max-width:60%">${svg}</div>
  <table><thead><tr><th>${S.O && S.O.unit.unit === "district" ? "District" : "State"}</th><th>1991-2020, a year</th><th>Change across the record</th>${pth("By 2041-2060, SSP2-4.5 (10th to 90th percentile)")}</tr></thead><tbody>${rows("hot40")}</tbody></table>
  <h2>Nights above 26 °C</h2><table><thead><tr><th>${S.O && S.O.unit.unit === "district" ? "District" : "State"}</th><th>1991-2020, a year</th><th>Change across the record</th>${pth("By 2041-2060, SSP2-4.5")}</tr></thead><tbody>${rows("night26")}</tbody></table>
  ${ovSheet(S)}
  <div class="box" style="margin-top:6px;break-inside:avoid">Observed: NOAA CPC Global Unified Temperature${S.O ? `, ${S.O.firstYear}-${S.O.lastYear}` : ""}, checked against India Meteorological Department's gridded record.${S.P ? " Projected: NEX-GDDP-CMIP6, change from the models' own 1995-2014 average." : ""} ${esc(T.INDICATIVE)} ${esc(T.LINE_NOTE)} Not a forecast, a warning or advice. Every measure, district and source: ${ORIGIN.HOST}/${T.SLUG}/${S.st.id}/</div>`;
    return { slug: `atlas-india-${S.st.id}`, title: `${S.st.name}: the hot season on two pages`, lede: summary(S).replace(/^./, c => c.toUpperCase()), body, live: `/${T.SLUG}/${S.st.id}/`,
      sources: [G.get("iha-cpc-das"), G.get("iha-imd-tmax"), G.get("iha-nex-registry"), G.get("iha-gb-adm2")].filter(Boolean).map(s => ({ label: `${s.publisher}, ${s.year}`, url: s.url })) };
  });
}

// ---- the district panel on the Akola, Nanded and Jalgaon pages, between <!--iha--> markers before the El Nino section ----
const CTX = /\n?\s*<!--iha-->[\s\S]*?<!--\/iha-->/;
function context() {
  const L = load(); let n = 0;
  for (const [city, at] of Object.entries(T.CITY.cities)) {
    const file = path.join(ROOT, "cities", city, "index.html"); if (!fs.existsSync(file)) continue;
    let h = fs.readFileSync(file, "utf8").replace(CTX, "");
    const S = L && L.states.find(x => x.st.id === at.state), d = S && S.st.districts.find(x => x.id === at.district);
    if (!S || !d) { fs.writeFileSync(file, h); continue; }
    // an empty cell reads as a muted dash with its reason in the footnote; the bars set the 1991-2020 level beside the
    // projected change on one scale per row, never adding the two (the models' change is from their own 1995-2014 average)
    const notes = [], na = why => { why = why && !/[.!?]$/.test(why) ? why + "." : why; if (why && !notes.includes(why)) notes.push(why); return `<span class="iha-na" title="${esc(why || C.blank)}">–</span><span class="visually-hidden"> ${esc(why || C.blank)}</span>`; };
    const bar = (o, e) => { const a = o ? Math.abs(o.normal) : null, b = e && e.median != null ? Math.abs(e.median) : null; if (a == null && b == null) return na(C.blank);
      const mx = Math.max(a || 0, b || 0) || 1, w = v => (v / mx * 96).toFixed(1);
      return `<svg class="iha-bars" viewBox="0 0 100 22" width="100" height="22" aria-hidden="true">${a != null ? `<rect x="0" y="2" width="${w(a)}" height="8" rx="2" fill="#5E6570"/>` : ""}${b != null ? `<rect x="0" y="12" width="${w(b)}" height="8" rx="2" fill="#F26430"/>` : ""}</svg>`; };
    const C = T.CITY, row = ind => { const o = obsOf(S, d.id, ind), p = prjOf(S, d.id, ind), e = p && p.area["ssp245|2041-2060"], pe = T.IND[ind].observedOnly ? null : e;
      return `<tr><th scope="row">${esc(T.IND[ind].label)}${o && o.state ? ` <span class="sol-note">(${esc(T.W.stateOnly.toLowerCase())})</span>` : ""}</th><td class="iha-num">${o ? fmt(o.normal, ind) : na(why(S, d.id, ind))}</td><td class="iha-num">${o && o.change != null ? `${fmt(o.change, ind, true)}${o.significant ? "" : " <span class=\"sol-note\">(not clear)</span>"}` : na(C.blank)}</td>${S.P ? `<td class="iha-num">${pe && pe.median != null ? projCell(pe, ind) : na(T.IND[ind].observedOnly ? C.obsOnly : C.blank)}</td><td class="iha-bar">${bar(o, pe)}</td>` : ""}</tr>`; };
    const rowsHtml = OBS_IND.map(row).join("");
    const block = `<section class="cs-card" id="atlas-district" aria-labelledby="atlas-district-h"><h2 id="atlas-district-h">${esc(C.h(d.name))}</h2>
    <p>${esc(C.lede(d.name, S.st.name, !!S.P))}</p>
    <div class="br-tablewrap" style="overflow-x:auto" role="region" aria-label="${esc(C.h(d.name))}" tabindex="0"><table class="br-table" style="border-collapse:collapse"><thead><tr><th scope="col">Measure</th><th scope="col">${esc(C.observed)}</th><th scope="col">${esc(C.change)}${S.O ? `, ${S.O.firstYear}-${S.O.lastYear}` : ""}</th>${S.P ? `<th scope="col">${esc(C.projected)}</th><th scope="col">${esc(C.barsH)}</th>` : ""}</tr></thead><tbody>${rowsHtml}</tbody></table></div>
    ${S.P ? `<p class="sol-note iha-key"><span class="iha-key__o" aria-hidden="true"></span> ${esc(C.barO)} <span class="iha-key__p" aria-hidden="true"></span> ${esc(C.barP)}</p>` : ""}${notes.length ? `<p class="sol-note">– ${esc(notes.join(" "))}</p>` : ""}
    <p class="sol-note">${esc(T.INDICATIVE)} ${esc(C.note)}</p>
    <p><a href="/${T.SLUG}/${S.st.id}/?district=${esc(d.id)}#map">${esc(C.open(d.name))}</a> · <a href="/${T.SLUG}/#method">How it is made</a></p></section>`;
    const i = h.search(/<section class="cs-panel" id="el-nino"/), j = i >= 0 ? i : h.lastIndexOf("</main>");
    fs.writeFileSync(file, h.slice(0, j) + `<!--iha-->${block}<!--/iha-->\n  ` + h.slice(j)); n++;
  }
  if (n) console.log(`  ${T.SLUG}: district panel on ${n} city pages`);
}


// ---- open data (Phase 6): data/static/atlas-india/<state>.json and index.json, each under 100 KB --------------------
// Only figures shown on the pages: observed where the check passed, the three projected views the map shows, the
// conditions whose source passed and the two fixed lines. Districts in alphabetical order. Read by the partner API.
const OPEN_DIR = path.join(ROOT, "data", "static", "atlas-india"), OPEN_WIN = ["ssp245|2041-2060", "ssp585|2041-2060", "gwl:2"];
function openRecord(S) {
  const r2 = x => x == null ? null : +(+x).toFixed(2), obsD = S.O && S.O.unit.unit === "district";
  const ob = id => Object.fromEntries(OBS_IND.map(ind => { const o = obsOf(S, id, ind); return [ind, o ? [r2(o.normal), r2(o.recent), r2(o.change), o.significant ? 1 : 0] : null]; }));
  const pr = id => Object.fromEntries(PRJ_IND.map(ind => { const p = prjOf(S, id, ind); return [ind, p ? Object.fromEntries(OPEN_WIN.map(w => { const e = p.area[w]; return [w, e && e.median != null ? [r2(e.median), r2(e.p10), r2(e.p90), e.agree, e.n] : null]; })) : null]; }));
  const ck = condShown();
  return {
    columns: { observed: ["average a year, 1991-2020", "average a year, the last ten years", "change across the record", "clear trend at the 5% level (1 yes, 0 no)"], projected: ["median change across models", "10th percentile", "90th percentile", "models agreeing on the direction", "models"] },
    state: S.st.id, name: S.st.name, url: `${ORIGIN.SITE}/${T.SLUG}/${S.st.id}/`,
    observed: S.O ? { source: "NOAA CPC Global Unified Temperature", period: [S.O.firstYear, S.O.lastYear], normal: "1991-2020", recent: S.O.recent, unit: S.O.unit.unit, checked: Object.fromEntries(OBS_IND.map(i => [i, !!(S.O.validation[i] && S.O.validation[i].pass)])) } : null,
    projected: S.P ? { source: "NASA NEX-GDDP-CMIP6", reference: "each model's own 1995-2014 average", unit: S.P.unit.unit === "sub-district" ? "district" : S.P.unit.unit, windows: OPEN_WIN } : null,
    conditions: S.C && ck.length ? { year: 2011, source: "Census of India 2011 (HL-14, C-08, C-14)", measures: Object.fromEntries(ck.map(k => [k, `${T.COND[k].label} (${T.COND[k].unit})`])) } : null,
    overlap_lines: { hot_days_rise_at_least: A.RULES.overlap.hotDaysRiseAtLeast, water_on_premises_below_pct: A.RULES.overlap.waterOnPremisesBelowPct, note: T.OVERLAP.not },
    state_figures: { observed: ob(null), projected: pr(null) },
    districts: S.st.districts.slice().sort((a, b) => a.name.localeCompare(b.name)).map(d => ({ id: d.id, name: d.name,
      observed: obsD ? ob(d.id) : null, projected: S.P && S.P.unit.unit !== "state" ? pr(d.id) : null,
      conditions: S.C && ck.length ? Object.fromEntries(ck.map(k => [k, condOf(S, d.id, k)])) : null,
      meets_both_lines: (r => r ? r.meets : null)(overlapOf(S, d.id)) }))
  };
}
function openData() {
  const L = load(); if (!L || L.fixture) return;
  fs.mkdirSync(OPEN_DIR, { recursive: true });
  const meta = { title: T.TITLE, licence: "CC BY 4.0, Common Shade; each source keeps its own terms", page: `${ORIGIN.SITE}/${T.SLUG}/`, indicators: Object.fromEntries(Object.entries(T.IND).map(([k, v]) => [k, `${v.label} (${v.unit})`])), caveats: [T.INDICATIVE, T.LINE_NOTE, ...T.LIMITS] };
  const index = { _meta: meta, states: [] };
  L.states.forEach(S => { const rec = openRecord(S), txt = JSON.stringify(rec) + "\n";
    fs.writeFileSync(path.join(OPEN_DIR, S.st.id + ".json"), txt); index.states.push({ id: S.st.id, name: S.st.name, file: `${S.st.id}.json`, url: rec.url, districts: rec.districts.map(d => ({ id: d.id, name: d.name })) }); });
  fs.writeFileSync(path.join(OPEN_DIR, "index.json"), JSON.stringify(index, null, 1) + "\n");
}

function llmsText() { const L = load(); return L ? T.llms({ states: L.states.map(S => ({ id: S.st.id, name: S.st.name, summary: summary(S) + (ovWords(S) ? " " + ovWords(S) : "") })) }) : ""; }

module.exports = { openData, openRecord, page, sheets, context, llmsText, load, value, obsOf, prjOf, summary, condShown, condOf, overlapOf, CKEY };
