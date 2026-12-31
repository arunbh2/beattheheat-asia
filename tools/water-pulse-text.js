// The water pulse: words shared by the city card ("Compound heat and water stress in X", #water-pulse), the city page's
// Markdown twin, llms-full.txt, the collector (tools/water-pulse/run.js) and the partner API (the Worker reads the same
// /v1/water/pulse.json). Figures only: no tier, score or ranking (the owner's decision, 6 December 2026). null always
// reads "Not available", never 0. A licence is named only once the source check found it (batch 2026-12-water-pulse).
"use strict";
const ORIGIN = require("./site-origin.js");
const fs = require("fs"), path = require("path");
const FILE = path.join(__dirname, "..", "v1", "water", "pulse.json");
let G; try { G = require("./source-gate.js"); } catch (e) { G = { found: () => false }; }

const CITATION = "Common Shade (" + ORIGIN.HOST + "), water pulse, CC BY 4.0";
const W = {
  title: "Common Shade water pulse: modelled water figures for covered cities",
  h: n => `Compound heat and water stress in ${n}`,
  lede: n => `Heat and dry spells often arrive together: rain stops, the air draws more water from soil and plants, and rivers run low. These modelled figures show how wet or dry the land around ${n} has been lately, beside any local report of water supply.`,
  not: "Modelled figures for one grid point near the city centre, not measurements, and not a reading of water supply in any ward or home. They describe the weather and the land, not access to water, and they are not a stress level, a forecast of shortage or a ranking of cities.",
  notLabel: "What these figures are not",
  na: "Not available",
  stale: d => `The last read failed; these figures were read for ${d}.`,
  liveH: "Modelled figures",
  asOf: (w, s, r) => `Weather to ${w}; soil moisture for ${s} (it is published a few days behind); river flow for ${r}.`,
  baseH: "Longer-term water picture",
  baseNone: "Not yet added. The planned sources are WRI Aqueduct 4.0 (water stress by river basin), the JRC Global Surface Water Explorer and the WHO/UNICEF Joint Monitoring Programme. Where no city figure exists, the district or province figure will be used and named as such.",
  localH: "Local reports",
  localNone: "No local report yet. Groups and offices that track water supply hours, tanker prices or clinic water alerts during heat can send a report through the join form; a report is shown once its source is confirmed.",
  active: (d, ttl) => `Reported ${d}; shown as current for ${ttl} days.`,
  historical: (d, ttl) => `Historical reference: reported ${d}, more than ${ttl} days ago.`,
  credit: "Data credits",
  json: "The figures as JSON",
  more: "Every open data source Common Shade reads"
};
// each figure: its field, label, unit and what it is not
const FIELDS = [
  { id: "precip_30d_mm", label: "Rain in the last 30 days", unit: "mm", note: "Modelled for one point; showers vary from street to street." },
  { id: "et0_7d_mm", label: "Reference evapotranspiration, last 7 days", unit: "mm", note: "How much water the air could draw from a well-watered grass surface; a measure of drying power, not of water used." },
  { id: "vpd_max_kpa", label: "Highest vapour pressure deficit, last 7 days", unit: "kPa", note: "How dry the air was at its driest hour; higher means faster drying of soil and plants." },
  { id: "soil_moisture_0_100cm", label: "Soil moisture in the top metre", unit: "m³/m³", note: "Share of the soil volume holding water, from a reanalysis grid cell; not a well or groundwater level." },
  { id: "glofas_discharge_m3s", label: "River flow at the nearest model river cell", unit: "m³/s", note: "The nearest cell in a global river model, which may not be the river a city draws its water from." }
];
const ATTR = [
  { id: "open-meteo", text: "Weather data by Open-Meteo.com", url: "https://open-meteo.com/", licence: "CC BY 4.0", gate: ["wp-openmeteo-licence", ["CC BY 4.0"]] },
  { id: "era5-land", text: "Soil moisture: ERA5-Land reanalysis, Copernicus Climate Change Service, read through Open-Meteo", url: "https://open-meteo.com/en/docs/historical-weather-api", gate: ["wp-openmeteo-historical", ["ERA5-Land"]] },
  { id: "glofas", text: "River flow: GloFAS, Copernicus Emergency Management Service, read through the Open-Meteo Flood API", url: "https://open-meteo.com/en/docs/flood-api", gate: ["wp-openmeteo-flood", ["GloFAS"]] }
];
const TERMS = "https://open-meteo.com/en/license";
// a licence name shows only once the check found it; otherwise the entry points to the terms page
const ATTRIBUTION = ATTR.map(a => ({ id: a.id, text: a.text, url: a.url, licence: a.licence && G.found(a.gate[0], a.gate[1]) ? a.licence : null, terms: TERMS }));

function load() { try { return JSON.parse(fs.readFileSync(FILE, "utf8")); } catch (e) { return null; } }
const MONTHS = ["January", "February", "March", "April", "May", "June", "July", "August", "September", "October", "November", "December"];
const day = s => { if (!s) return "a date not recorded"; const d = new Date(s.slice(0, 10) + "T00:00:00Z"); return `${d.getUTCDate()} ${MONTHS[d.getUTCMonth()]} ${d.getUTCFullYear()}`; };
const num = v => v == null || !Number.isFinite(Number(v)) ? null : Number(v).toLocaleString("en-GB", { maximumFractionDigits: 3 });
// a report's state is recomputed on the day the page or answer is made
function report(r, today = new Date().toISOString().slice(0, 10)) {
  if (!r || r.status === "no_report" || !r.last_verified) return { state: "no_report" };
  const age = Math.floor((Date.parse(today) - Date.parse(r.last_verified)) / 864e5);
  return Object.assign({}, r, { age_days: age, state: age > r.ttl_days ? "historical_reference" : "active" });
}
const LOCAL = [["intermittent_supply_hrs_day", "Hours of piped supply a day", "hours"], ["tanker_price_local_per_kl", "Tanker water price", "per kilolitre"], ["tanker_wait_hrs", "Wait for a tanker", "hours"], ["clinic_wash_alert", "Clinic water and sanitation alert", ""]];

function model(c, P = load()) {
  const r = P && (P.cities || []).find(x => x.city_id === c.id);
  return { c, r, P, attribution: (P && P.attribution) || ATTRIBUTION, local: report(r && r.local_ground_truth) };
}

function html(c, esc, P) {
  const m = model(c, P), ext = (u, t) => `<a href="${esc(u)}" rel="noopener" target="_blank">${esc(t)}<span class="visually-hidden"> (opens in a new tab)</span></a>`;
  const lp = m.r && m.r.live_pulse, stale = lp && ["weather", "soil", "river"].filter(k => lp[k].stale && lp[k].as_of);
  const figs = lp ? `<ul class="wp-figs dz-kpis">${FIELDS.map(f => { const v = num(lp[f.id]); return `<li class="dz-kpi"><span class="dz-kpi__l">${esc(f.label)}</span><span class="dz-kpi__v">${v == null ? `<span class="wp-na">${esc(W.na)}</span>` : `<span class="wp-num">${esc(v)}</span> <span class="dz-kpi__u">${esc(f.unit)}</span>`}</span><span class="dz-kpi__c">${esc(f.note)}</span></li>`; }).join("")}</ul>
<p class="meta">${esc(W.asOf(day(lp.weather.as_of), day(lp.soil.as_of), day(lp.river.as_of)))}${stale.length ? " " + esc(W.stale(day(lp[stale[0]].as_of))) : ""}</p>` : `<p>${esc(W.na)}.</p>`;
  const sb = m.r && m.r.structural_baseline;
  const base = sb && Array.isArray(sb.figures) && sb.figures.length ? `<ul class="sol-ul">${sb.figures.map(f => `<li>${esc(f.label)}: ${f.value == null ? esc(W.na) : `<span class="wp-num">${esc(num(f.value))}</span> ${esc(f.unit || "")}`} <span class="hx-src">(${esc(f.area || "")}, ${esc(String(f.year || ""))}; ${esc(f.source || "")})</span></li>`).join("")}</ul>` : `<p>${esc(W.baseNone)}</p>`;
  const L = m.local, loc = L.state === "no_report" ? `<p>${esc(W.localNone)} <a href="/join/">Join Common Shade</a>.</p>`
    : `<div class="cs-note${L.state === "active" ? "" : " cs-note--watch"}"><p class="cs-note__label">${L.state === "active" ? "Active report" : "Historical reference"}</p><p>${esc(L.state === "active" ? W.active(day(L.last_verified), L.ttl_days) : W.historical(day(L.last_verified), L.ttl_days))}${L.spatial_scope ? ` Area: ${esc(String(L.spatial_scope).replace(/_/g, " "))}.` : ""}</p>
<ul class="sol-ul">${LOCAL.map(([k, t, u]) => `<li>${esc(t)}: ${L[k] == null ? esc(W.na) : `<span class="wp-num">${esc(String(L[k]))}</span>${k === "tanker_price_local_per_kl" ? ` ${esc(L.tanker_currency || "")}` : ""} ${esc(u)}`}</li>`).join("")}</ul>
${L.note ? `<p>${esc(L.note)}</p>` : ""}<p class="meta">${L.partner_org ? `Reported by ${esc(L.partner_org)}. ` : ""}${L.source_url ? ext(L.source_url, "Source") : ""}</p></div>`;
  return `<section class="cs-card" id="water-pulse" aria-labelledby="water-pulse-h"><h2 id="water-pulse-h">${esc(W.h(c.name))}</h2><p>${esc(W.lede(c.name))}</p>
<h3>${esc(W.liveH)}</h3>${figs}<div class="cs-note cs-note--limit"><p class="cs-note__label">${esc(W.notLabel)}</p><p>${esc(W.not)}</p></div>
<h3>${esc(W.baseH)}</h3>${base}<h3>${esc(W.localH)}</h3>${loc}
<p class="meta">${esc(W.credit)}: ${m.attribution.map(a => `${ext(a.url, a.text)}${a.licence ? ` (${esc(a.licence)})` : ` (${ext(a.terms, "terms")})`}`).join("; ")}. <a href="/v1/water/pulse.json">${esc(W.json)}</a> · <a href="/sources/open-data/">${esc(W.more)}</a>.</p></section>`;
}

function md(c, P) {
  const m = model(c, P), lp = m.r && m.r.live_pulse;
  return [`#### ${W.h(c.name)}`, W.lede(c.name),
    ...(lp ? [...FIELDS.map(f => `- ${f.label}: ${num(lp[f.id]) == null ? W.na : `${num(lp[f.id])} ${f.unit}`} (${f.note})`), W.asOf(day(lp.weather.as_of), day(lp.soil.as_of), day(lp.river.as_of))] : [W.na + "."]),
    `${W.notLabel}: ${W.not}`, `${W.baseH}: ${m.r && m.r.structural_baseline ? "see /v1/water/pulse.json" : W.baseNone}`,
    `${W.localH}: ${m.local.state === "no_report" ? W.localNone : m.local.state === "active" ? W.active(day(m.local.last_verified), m.local.ttl_days) : W.historical(day(m.local.last_verified), m.local.ttl_days)}`,
    `${W.credit}: ${m.attribution.map(a => `${a.text} (${a.licence || "terms: " + a.terms})`).join("; ")}. Data: ${ORIGIN.SITE}/v1/water/pulse.json`];
}

module.exports = { W, FIELDS, ATTRIBUTION, CITATION, LOCAL, load, model, report, html, md };
