// Common Shade: the heat economy model (briefs/heat-economy-1000x-prompt.md, Phase 1). Loads data/heat-economy/flows.json,
// gates every flow on evidence the site has already confirmed, and validates the numbers discipline:
//   - a flow cites { claim: "<batch>/<id>" }, a claim in research/2026-11/<batch>/confirmed.json (written by that batch's
//     gate), or { source, terms, text }, a staged source in data/inbox/<batch>/ whose every quoted term verify-sources.yml
//     found (tools/source-gate.js finds the batch); anything else is held back and named
//   - every figure carries its frame (value, unit, year, scope, method) and its value appears word for word in the cited
//     text, so a figure cannot drift from its checked wording; figures are never added, averaged or ranked
//   - channels, actors, methods and visibility come from the lists below; "first", "lands" and "visibility" are Common
//     Shade's editorial reading of the cited claim, labelled as such wherever they show
// Used by tools/build-heat-economy.js (the page, llms text) and tools/check-heat-economy.js.
"use strict";
const fs = require("fs"), path = require("path");
const ROOT = path.join(__dirname, ".."), FILE = path.join(ROOT, "data", "heat-economy", "flows.json");

// the 13 channels of the brief's model (section 3.2), in its order
const CHANNEL = {
  work: { label: "Work and earnings", short: "Work" }, health: { label: "Health and care", short: "Health and care" },
  household: { label: "Household budgets", short: "Households" }, energy: { label: "Energy", short: "Energy" },
  water: { label: "Water", short: "Water" }, food: { label: "Food, farming and livestock", short: "Food and farming" },
  firms: { label: "Firms and value chains", short: "Firms" }, markets: { label: "Markets and vending", short: "Markets" },
  infrastructure: { label: "Infrastructure and buildings", short: "Infrastructure" }, public: { label: "Public budgets", short: "Public budgets" },
  finance: { label: "Finance and insurance", short: "Finance" }, macro: { label: "The wider economy", short: "Wider economy" },
  protection: { label: "The market for protection", short: "Protection market" } };
// who carries or controls a cost; tax maps to the equity taxonomy's people groups where one exists
const ACTOR = {
  workers: { label: "Workers", tax: "p-informal" }, women: { label: "Women workers", tax: "p-gender" }, farmers: { label: "Farmers and farm workers", tax: null },
  vendors: { label: "Street vendors", tax: "p-informal" }, carers: { label: "Unpaid carers", tax: "p-carers" }, households: { label: "Households", tax: null },
  children: { label: "Children", tax: "p-children" }, employers: { label: "Employers", tax: null }, providers: { label: "Service providers", tax: null },
  cities: { label: "City governments", tax: null }, national: { label: "National governments", tax: null }, funders: { label: "Funders and development partners", tax: null },
  tenants: { label: "Tenants", tax: "p-tenants" }, landlords: { label: "Landlords", tax: null } };
const METHOD = { observed: "Observed or measured in a setting", reported: "Reported by the people affected or a report", administrative: "From budgets, plans or programme records",
  modelled: "Modelled or projected", estimate: "An author's estimate", guidance: "Official or expert guidance" };
const VISIBILITY = {
  routine: { label: "Counted in a budget, plan or programme", note: "A public document puts a figure or a line on it." },
  studied: { label: "Documented in a study or report, not routinely counted", note: "A study or report describes it; no routine public count was found in the sources read." },
  uncovered: { label: "Outside records or protection", note: "The source says no one covers or records this cost, or that the people carrying it are outside the schemes that would." } };
const PLACE = { ASIA: "Several countries in Asia", WORLD: "Worldwide", LAB: "Not place-specific (a controlled-environment study)" };

let _m = null;
function confirmedClaim(ref) {
  const [batch, id] = String(ref).split("/"); const f = path.join(ROOT, "research", "2026-11", batch || "", "confirmed.json");
  if (!batch || !id || !fs.existsSync(f)) return null;
  const c = JSON.parse(fs.readFileSync(f, "utf8")).find(x => x.id === id);
  return c ? { text: c.text, sources: (c.sources || []).map(s => ({ label: s.label, url: s.url })), via: `research/2026-11/${batch}/confirmed.json` } : null;
}
function checkedSource(ref) {
  const G = require("./source-gate.js"), s = G.get(ref.source); if (!s) return null;
  const lf = path.join(ROOT, "data", "inbox", s.batch, "link-check.json"); if (!fs.existsSync(lf)) return null;
  const T = (JSON.parse(fs.readFileSync(lf, "utf8"))._terms || {})[s.url] || {};
  if (!(ref.terms || []).length || !ref.terms.every(t => (s.expect || []).includes(t) && T[t] === true)) return null;
  return { text: ref.text, sources: [{ label: [s.publisher, s.title].filter(Boolean).join(": "), url: s.url }], via: `data/inbox/${s.batch}` };
}
function load() {
  if (_m) return _m;
  const raw = JSON.parse(fs.readFileSync(FILE, "utf8"));
  // each research wave adds its own file, data/heat-economy/flows-<wave>.json ({ "wave": ..., "flows": [...] })
  const dir = path.dirname(FILE), more = fs.readdirSync(dir).filter(n => /^flows-[a-z0-9-]+\.json$/.test(n)).sort().flatMap(n => JSON.parse(fs.readFileSync(path.join(dir, n), "utf8")).flows.map(f => Object.assign({ file: n }, f)));
  const flows = [...raw.flows, ...more].map(f => { const ev = f.ref.claim ? confirmedClaim(f.ref.claim) : checkedSource(f.ref); return Object.assign({}, f, { evidence: ev, public: !!ev }); });
  _m = { about: raw.about, flows, public: flows.filter(f => f.public), held: flows.filter(f => !f.public) };
  return _m;
}
const placeLabel = p => { const C = require("../living-knowledge/lk-core.js").COUNTRY; return PLACE[p.country] || ([p.area, C[p.country]].filter(Boolean).join(", ")) || p.country; };
// the views the page and llms text share
function views(P) {
  P = P || load().public;
  const byChannel = Object.keys(CHANNEL).map(id => ({ id, label: CHANNEL[id].label, flows: P.filter(f => f.channel === id) }));
  const byVisibility = Object.keys(VISIBILITY).map(id => ({ id, label: VISIBILITY[id].label, note: VISIBILITY[id].note, flows: P.filter(f => f.visibility === id) }));
  const links = {}; P.forEach(f => { const k = `${f.first}|${f.channel}|${f.lands || "unstated"}`; links[k] = (links[k] || 0) + 1; });
  const actorsFirst = Object.keys(ACTOR).filter(a => P.some(f => f.first === a)), actorsLand = [...Object.keys(ACTOR).filter(a => P.some(f => f.lands === a)), ...(P.some(f => !f.lands) ? ["unstated"] : [])];
  const channels = Object.keys(CHANNEL).filter(c => P.some(f => f.channel === c));
  return { byChannel, byVisibility, links, actorsFirst, actorsLand, channels, empty: byChannel.filter(c => !c.flows.length).map(c => c.label) };
}
// the role ledger (Phase 3): data/heat-economy/protections.json. A protection is public when it has evidence and every
// piece of it is confirmed: a public flow, a claim in a batch's confirmed.json, or a confirmed Living Knowledge claim.
const ROLE = { decides: "Decides", acts: "Acts", pays_build: "Pays to build", pays_running: "Pays to keep it running", maintains: "Maintains", benefits: "Benefits" };
const RUNNING = { named: "A payer for the running costs is named", partly: "Running costs are named only in part", "not-named": "No payer for the running costs is named in the sources read" };
let _p = null;
function lkClaim(id) { try { const L = require("./living-knowledge.js").load(), c = L.byClaim[id]; return c && c.confirmed ? { text: c.text, sources: [] } : null; } catch (e) { return null; } }
function protections() {
  if (_p) return _p;
  const m = load(), byFlow = Object.fromEntries(m.public.map(f => [f.id, f]));
  const raw = JSON.parse(fs.readFileSync(path.join(path.dirname(FILE), "protections.json"), "utf8"));
  const all = raw.protections.map(p => { const ev = (p.evidence || []).map(e => e.flow ? (byFlow[e.flow] ? { kind: "flow", id: e.flow, text: byFlow[e.flow].evidence.text } : null)
    : e.claim ? (x => x && { kind: "claim", id: e.claim, text: x.text, sources: x.sources })(confirmedClaim(e.claim)) : e.lk ? (x => x && { kind: "lk", id: e.lk, text: x.text })(lkClaim(e.lk)) : null);
    return Object.assign({}, p, { ev, public: ev.length > 0 && ev.every(Boolean) }); });
  _p = { about: raw.about, all, public: all.filter(p => p.public), held: all.filter(p => !p.public) };
  return _p;
}
function checkProtections(list) {
  const bad = [], ids = new Set();
  list.forEach(p => {
    if (ids.has(p.id)) bad.push(`duplicate protection ${p.id}`); ids.add(p.id);
    if (!/^p-[a-z0-9-]+$/.test(p.id)) bad.push(`${p.id}: id must start p-`);
    if (!p.label || !p.reading) bad.push(`${p.id}: label and reading are required`);
    Object.keys(ROLE).forEach(r => { if (!Array.isArray((p.roles || {})[r])) bad.push(`${p.id}: role ${r} must be a list (empty when no one is named)`); else p.roles[r].forEach(a => { if (!ACTOR[a]) bad.push(`${p.id}: role ${r} names unknown actor ${a}`); }); });
    if (!RUNNING[p.running_payer]) bad.push(`${p.id}: running_payer ${p.running_payer}`);
    if (p.recurring && p.running_payer === "named" && !(p.roles.pays_running || []).length) bad.push(`${p.id}: running costs said to have a named payer, but pays_running is empty`);
    if (p.running_payer === "not-named" && (p.roles.pays_running || []).length) bad.push(`${p.id}: no named payer for running costs, but pays_running names one`);
    if (!(p.evidence || []).length) bad.push(`${p.id}: no evidence`);
    (p.na || []).forEach(r => { if (!ROLE[r] || (p.roles[r] || []).length) bad.push(`${p.id}: role ${r} marked not applicable must be a known role with no one named`); });
  });
  return bad;
}
// refuses broken references, unknown labels and figures outside their frame
function validate() { return check(load().flows); }
// the rules on any list of flows (each with .evidence attached, or null), so fixtures can test them
function check(flows) {
  const bad = [], ids = new Set();
  flows.forEach(f => {
    if (ids.has(f.id)) bad.push(`duplicate flow ${f.id}`); ids.add(f.id);
    if (!/^f-[a-z0-9-]+$/.test(f.id)) bad.push(`${f.id}: id must start f- and use lowercase letters, digits and hyphens`);
    if (!CHANNEL[f.channel]) bad.push(`${f.id}: channel ${f.channel}`);
    if (!ACTOR[f.first]) bad.push(`${f.id}: first ${f.first}`);
    if (f.lands !== null && !ACTOR[f.lands]) bad.push(`${f.id}: lands ${f.lands} (an actor, or null when the source does not say)`);
    if (!METHOD[f.method]) bad.push(`${f.id}: method ${f.method}`);
    if (!VISIBILITY[f.visibility]) bad.push(`${f.id}: visibility ${f.visibility}`);
    if (!f.reading) bad.push(`${f.id}: reading missing (the editorial sentence on where the cost lands)`);
    if (!f.place || !f.place.country) bad.push(`${f.id}: place missing`);
    if (!f.ref || !(f.ref.claim || (f.ref.source && f.ref.text))) bad.push(`${f.id}: ref needs a claim, or a source with terms and text`);
    const text = f.evidence ? f.evidence.text : (f.ref && f.ref.text) || "";
    (f.figures || []).forEach((g, i) => {
      ["value", "unit", "year", "scope", "method"].forEach(k => { if (!g[k]) bad.push(`${f.id}: figure ${i + 1} has no ${k} (every figure keeps its frame)`); });
      if (g.method && !METHOD[g.method]) bad.push(`${f.id}: figure ${i + 1} method ${g.method}`);
      if (f.evidence && g.value && !text.includes(g.value)) bad.push(`${f.id}: figure "${g.value}" is not in the cited text word for word`);
      if (/^(total|sum|average)/i.test(g.unit || "")) bad.push(`${f.id}: figure ${i + 1} looks like a total Common Shade made`);
    });
  });
  return bad;
}
module.exports = { load, validate, check, views, protections, checkProtections, ROLE, RUNNING, placeLabel, CHANNEL, ACTOR, METHOD, VISIBILITY, PLACE, FILE };
