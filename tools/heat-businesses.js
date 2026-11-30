// Common Shade: the businesses offering protection from heat (/heat-economy/businesses/). One model for the page,
// the per-business pages, the downloads, llms-full.txt, country and city pages and tools/check-heat-businesses.js.
//   load()      { base, waves, public, held, bySeg, byCountry }
//               base: the October 2026 research (research/2026-10/economy/businesses.json, kept as it is)
//               waves: research/2026-12/heat-businesses/wave-*/records.json, merged at build time
//               public: base + every wave record whose staged sources all passed verify-sources.yml
//               held: wave records not shown, each with the reason
//   validate()  problems with the merged records (ids, duplicates, required fields, price, reach, equity passages)
// Being listed is not a recommendation; companies describe their own products and nothing is tested by Common Shade.
"use strict";
const fs = require("fs"), path = require("path"), G = require("./source-gate.js");
const ROOT = path.join(__dirname, "..");
const BASE = path.join(ROOT, "research", "2026-10", "economy", "businesses.json");
const WAVES = path.join(ROOT, "research", "2026-12", "heat-businesses");
const SEGMENTS = ["cool-roofs", "passive-buildings", "shade-greening", "efficient-fans", "evaporative-cooling", "efficient-ac", "refrigerant-services", "district-cooling", "cold-chains", "personal-cooling", "heat-sensing", "heat-data-warnings", "heat-insurance", "cooling-access-finance", "heat-water-services", "workplace-heat-services", "heat-resilient-agriculture", "heat-ready-healthcare", "cooling-power-flexibility"];
const KINDS = ["startup", "sme", "social-enterprise", "cooperative", "nonprofit", "corporate-line"];
const PAYERS = ["household", "employer", "city", "programme", "mixed"];
const SERVES = ["low-income households", "women", "persons with disabilities", "informal workers", "farmers", "schools", "clinics"];
// the countries the brief puts in scope, so the page can say where nothing was found yet
const SCOPE = ["IN", "BD", "PK", "NP", "LK", "BT", "MV", "ID", "VN", "TH", "PH", "KH", "MY", "SG", "MM", "LA", "TL", "BN"];
const ASIA = new Set(SCOPE);
let cache = null;
function load() {
  if (cache) return cache;
  const base = JSON.parse(fs.readFileSync(BASE, "utf8")).map(b => Object.assign({ wave: null }, b));
  const waves = [], held = [];
  if (fs.existsSync(WAVES)) for (const d of fs.readdirSync(WAVES).filter(x => /^wave-[a-z]$/.test(x)).sort()) {
    const f = path.join(WAVES, d, "records.json"); if (!fs.existsSync(f)) continue;
    for (const r of JSON.parse(fs.readFileSync(f, "utf8"))) {
      waves.push(r);
      const bad = (r.sources || []).filter(id => !G.passed(id));
      if (!(r.sources || []).length) held.push({ id: r.id, name: r.name, wave: r.wave, reason: "no staged source" });
      else if (bad.length) held.push({ id: r.id, name: r.name, wave: r.wave, reason: `source not confirmed by the content check (${bad.join(", ")})` });
    }
  }
  const heldIds = new Set(held.map(h => h.id));
  const pub = base.concat(waves.filter(r => !heldIds.has(r.id)));
  const bySeg = Object.fromEntries(SEGMENTS.map(s => [s, pub.filter(b => b.segment === s)]));
  const byCountry = {}; pub.forEach(b => countries(b).forEach(c => (byCountry[c] = byCountry[c] || []).push(b)));
  cache = { base, waves, public: pub, held, bySeg, byCountry };
  return cache;
}
const countries = b => [...new Set((b.countries || []).concat(b.hq_country || []).filter(Boolean))];
const inAsia = b => countries(b).some(c => ASIA.has(c));
// a record "reaches low-income users, as the source shows" only when a source passage says so
const reachesLow = b => b.reaches_poorest === "yes" || (b.serves || []).some(s => s.group === "low-income households" && s.passage);
const norm = s => String(s || "").toLowerCase().replace(/^the /, "").replace(/[^a-z0-9]/g, "");
const urlKey = u => { try { const x = new URL(u); return (x.hostname.replace(/^www\./, "") + x.pathname.replace(/\/$/, "")).toLowerCase(); } catch (e) { return String(u); } };
function validate(recs) {
  const L = recs || load().public.concat(load().held.map(h => load().waves.find(w => w.id === h.id))), out = [];
  const ids = new Set(), urls = new Map(), names = new Map();
  for (const b of L) {
    const w = b.wave ? `wave ${b.wave} ` : "";
    if (ids.has(b.id)) out.push(`${w}${b.id}: duplicate id`); ids.add(b.id);
    if (!SEGMENTS.includes(b.segment)) out.push(`${w}${b.id}: unknown segment "${b.segment}"`);
    if (b.wave && !countries(b).length) out.push(`${w}${b.id}: no country`); // the October records are kept as they are
    if (b.kind && !KINDS.includes(b.kind)) out.push(`${w}${b.id}: unknown kind "${b.kind}"`);
    if (b.wave) {
      if (b.payer && !PAYERS.includes(b.payer)) out.push(`${w}${b.id}: unknown payer "${b.payer}"`);
      if (!(b.sources || []).length) out.push(`${w}${b.id}: no staged source`);
      const k = urlKey(b.url); if (urls.has(k)) out.push(`${w}${b.id}: same page as ${urls.get(k)}`); urls.set(k, b.id);
      for (const s of b.serves || []) { if (!SERVES.includes(s.group)) out.push(`${w}${b.id}: unknown group served "${s.group}"`); if (!s.passage) out.push(`${w}${b.id}: "${s.group}" served with no source passage`); }
      if (b.founder_led_by && !b.founder_passage) out.push(`${w}${b.id}: founder_led_by with no source passage`);
      if (b.evaluation && !(b.evaluation.source && b.evaluation.measured)) out.push(`${w}${b.id}: evaluation needs a source and what it measured`);
    }
    const n = norm(b.name); if (b.wave && names.has(n) && names.get(n) !== b.id) out.push(`${w}${b.id}: same name as ${names.get(n)}`); if (!names.has(n)) names.set(n, b.id);
    const p = b.price || {}; if (p.local != null && !(p.currency && p.year)) out.push(`${w}${b.id}: price without currency and year`);
    const r = b.reach || {}; if (b.wave && r.text && !/^Not found/.test(r.text) && !(r.source && r.date)) out.push(`${w}${b.id}: reach without a source and date`);
  }
  return out;
}
module.exports = { load, validate, countries, inAsia, reachesLow, SEGMENTS, KINDS, PAYERS, SERVES, SCOPE, urlKey };
