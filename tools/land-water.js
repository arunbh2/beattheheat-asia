// Common Shade: the records behind the land, water and heat guide, loaded, validated and gated.
//   data/land-water-heat/{resources,layers,places,journeys}.json   records, joined by id
//   research/2026-12/land-water-heat/claims.js                      the lines and the exact words each rests on
// A line shows only when found() confirms its words; a tool shows only while its own page passed the source check; a
// layer goes when its tool goes. problems() lists every broken reference, so a bad record stops the build.
"use strict";
const fs = require("fs"), path = require("path");
const ROOT = path.join(__dirname, ".."), DIR = path.join(ROOT, "data", "land-water-heat");
const G = require("./source-gate.js"), CL = require("../research/2026-12/land-water-heat/claims.js"), CORE = require("../cities/land-water-and-heat/core.js");
const read = f => JSON.parse(fs.readFileSync(path.join(DIR, f + ".json"), "utf8"));
const records = () => ({ resources: read("resources").resources, layers: read("layers").layers, places: read("places").places, candidates: read("places").candidates, journeys: read("journeys").journeys });
const DAY = /^\d{4}-\d{2}-\d{2}$/;

// every fault in a set of records, as a sentence that says what to fix. cities: LIVE_CITIES; sols: published solution ids
function problems(R, { cities, sols }) {
  const bad = [], ids = l => new Set(l.map(x => x.id)), dup = (l, w) => { const s = new Set(); l.forEach(x => { if (s.has(x.id)) bad.push(`${w} id ${x.id} is used twice`); s.add(x.id); }); };
  [["resources", "resource"], ["layers", "layer"], ["places", "place"], ["journeys", "journey"]].forEach(([k, w]) => dup(R[k], w));
  const rs = ids(R.resources), ls = ids(R.layers), js = ids(R.journeys), city = new Map(cities.map(c => [c.id, c])), lines = new Map(CL.LINES.map(l => [l.key, l]));
  const claim = (k, at) => { if (!lines.has(k)) bad.push(`${at}: no line "${k}" in claims.js`); };
  for (const r of R.resources) {
    if (!Array.isArray(r.countries)) bad.push(`${r.id}: say which countries it covers (countries, [] for a method that needs no map)`);
    if (/^https?:/.test(r.url) && !(r.countries || []).length) bad.push(`${r.id}: an outside tool with no country named would be offered everywhere`);
    if (!DAY.test(r.checked || "") || !r.tested) bad.push(`${r.id}: needs the day it was opened (checked) and what worked (tested)`);
    if (r.source && !CL.SOURCES.some(s => s.id === r.source)) bad.push(`${r.id}: source ${r.source} is not staged in claims.js`);
    r.claims.forEach(k => claim(k, r.id));
  }
  for (const l of R.layers) {
    if (!rs.has(l.resource)) bad.push(`${l.id}: tool ${l.resource} does not exist`);
    for (const k of ["unit", "period", "can", "cannot", "bring"]) if (!l[k]) bad.push(`${l.id}: "${k}" is empty`);
    [...l.claims, ...(l.more || [])].forEach(k => claim(k, l.id));
  }
  for (const p of R.places) {
    const c = city.get(p.id), e = p.explorer || {};
    if (!c) bad.push(`${p.id}: not a city on the site (LIVE_CITIES)`);
    else if (c.country !== p.country) bad.push(`${p.id}: country differs from LIVE_CITIES`);
    if (p.country !== "India") bad.push(`${p.id}: this record is for Indian cities only`);
    if (e.listed === true && !(e.state && e.district && e.tehsils && e.tehsils.length)) bad.push(`${p.id}: listed on the map, but without the provider's exact labels`);
    if (e.listed !== true && e.listed !== false) bad.push(`${p.id}: say whether the map lists the place (explorer.listed)`);
    if (!DAY.test(e.tested || "")) bad.push(`${p.id}: explorer.tested needs a date`);
    if (!js.has(p.journey)) bad.push(`${p.id}: journey ${p.journey} does not exist`);
    p.supply.forEach(k => { claim(k, p.id); const l = lines.get(k); if (l && l.city !== p.id) bad.push(`${p.id}: "${k}" is about ${l.city || "no city"}, so it cannot describe this one`); if (l && !["record", "press"].includes(l.kind)) bad.push(`${p.id}: "${k}" is ${l.kind}; a supply line needs a record or a news report`); });
  }
  for (const c of R.candidates) if (cities.some(x => x.name === c.name)) bad.push(`${c.name}: has a city page now, so move it from candidates to places`);
  for (const j of R.journeys) {
    j.layers.forEach(l => { if (!ls.has(l)) bad.push(`${j.id}: layer ${l} does not exist`); });
    if (j.layers.length > 2) bad.push(`${j.id}: at most two maps for one question`);
    j.solutions.forEach(s => { if (!sols.has(s.id)) bad.push(`${j.id}: solution ${s.id} is not published`); });
    if (!j.measure.top || !j.measure.bottom || !j.measure.not) bad.push(`${j.id}: a measure needs what is counted, out of what, and what it does not show`);
    if (j.options.map(o => o[0]).join("|") !== "Investigate first|Consider a reversible trial|Reconsider the option") bad.push(`${j.id}: the three ways to go are fixed`);
    j.next.forEach(([u]) => { if (!/^\//.test(u) || !fs.existsSync(path.join(ROOT, u.split("#")[0], "index.html"))) bad.push(`${j.id}: ${u} is not a page here`); });
  }
  return bad;
}
const line = k => { const l = CL.line(k); return l && G.found(l.src, l.terms) ? l : null; };
const lines = ks => (ks || []).map(line).filter(Boolean);
const heldKeys = () => CL.LINES.filter(l => !line(l.key)).map(l => l.key);
// a tool from outside shows only while its own page passed
const usable = r => !r.source || G.passed(r.source);
function shown(R) {
  const resources = R.resources.filter(usable), ok = new Set(resources.map(r => r.id));
  return { resources, layers: R.layers.filter(l => ok.has(l.resource) && (!l.claims.length || lines(l.claims).length)) };
}
module.exports = { records, problems, line, lines, heldKeys, shown, usable, source: CL.source, eligible: CORE.eligible, CORE };
