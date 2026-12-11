// Common Shade: the national heat resilience scaffold, one model for every view (country pages, /plan/national/,
// llms-full.txt, the partner API and the check). The brief is briefs/national-heat-scaffold-prompt.md.
//   STAGES     the five stages (know, see, protect, act, learn), fixed so the section reads the same over time
//   TYPES      SEforALL's four intervention types, as the guide groups them
//   LEVERS     the fixed lever checklist; each lever has a stage, its types and where Common Shade covers it
//   FQ         SEforALL's five questions on the finance architecture
//   country(slug)  the country's record from data/national/<slug>.json, with every entry gated through
//              tools/source-gate.js found(): an entry shows only when every source it names had every term found
//   examined(slug) true for a country whose levers were read (the pilot); others read "not yet examined"
// An entry never says a lever is missing or failed: a lever with no shown entry reads "Not found in the sources read"
// (with what was read) in an examined country, and "Not yet examined" elsewhere.
"use strict";
const fs = require("fs"), path = require("path");
const G = require("./source-gate.js");
const ROOT = path.join(__dirname, "..");
const DIR = path.join(ROOT, "data", "national");

const STAGES = [
  { id: "know", name: "Know", q: "How hot is it, and how hot could it get?" },
  { id: "see", name: "See", q: "Where, and who, does heat reach?" },
  { id: "protect", name: "Protect", q: "Who is warned, cared for and kept in income?" },
  { id: "act", name: "Act and fund", q: "Which levers exist, who holds them, and how does money reach them?" },
  { id: "learn", name: "Learn", q: "What is expected to change, and what was found?" }
];

const TYPES = {
  reg: "Regulatory or institutional",
  com: "Commercial, revenue-generating or cost-saving",
  infra: "Public infrastructure",
  good: "Public good or social protection"
};

// Ids are stable and never renumbered. `go` is where Common Shade covers the lever, so a gap leads to options.
const LEVERS = [
  { id: "warning", stage: "protect", name: "Heat warnings and thresholds", types: ["good"], go: [["/el-nino/", "El Niño and the season ahead"], ["/sources/open-data/", "Official heat warnings (open data)"]] },
  { id: "health", stage: "protect", name: "Health system preparedness", types: ["good", "reg"], go: [["/heat-health-and-equity/", "Heat, health and equity"]] },
  { id: "cooling-centres", stage: "protect", name: "Cooling centres and spaces", types: ["infra", "good"], go: [["/community-cooling-spaces/", "Community cooling spaces"]] },
  { id: "social-protection", stage: "protect", name: "Cash and social protection in heat", types: ["good"], go: [["/social-protection/", "Who could help a household through a hot season"], ["/rest-without-losing-income/", "Rest without losing income"]] },
  { id: "insurance", stage: "protect", name: "Heat insurance and risk finance", types: ["com", "good"], go: [["/paying-when-heat-strikes/insurance/", "Heat insurance"]] },
  { id: "plan-national", stage: "act", name: "National heat plan or guideline", types: ["reg"], go: [["/plan/", "Plan a response"]] },
  { id: "plan-city", stage: "act", name: "City and district heat action plans", types: ["reg", "good"], go: [["/resources/heat-action-plans/india/", "India heat action plan archive"], ["/plan/", "Plan a response"]] },
  { id: "work", stage: "act", name: "Workplace heat rules", types: ["reg"], go: [["/act/workplace-heat-law/", "Workplace heat law in Asia"]] },
  { id: "cooling-plan", stage: "act", name: "National cooling plan", types: ["reg"], go: [["/understand/cooling-trap/", "The cooling trap"]] },
  { id: "appliances", stage: "act", name: "Appliance efficiency standards", types: ["reg", "com"], go: [["/understand/cooling-trap/", "The cooling trap"]] },
  { id: "building-code", stage: "act", name: "Building codes", types: ["reg"], go: [["/solutions/", "Solutions library"]] },
  { id: "cool-surfaces", stage: "act", name: "Cool-surface, shade and greening standards", types: ["reg", "infra"], go: [["/solutions/", "Solutions library"]] },
  { id: "budget", stage: "act", name: "Heat in public budgets and disaster funds", types: ["reg"], go: [["/fund/public-finance/", "Public finance and heat"]] },
  { id: "research", stage: "act", name: "Research funding on heat", types: ["good"], go: [["/opportunities/", "Heat Opportunities"]] }
];
const LEVER = Object.fromEntries(LEVERS.map(l => [l.id, l]));

// SEforALL's five questions, in the guide's order; `q` is Common Shade's short form, `terms` the guide's words it rests on.
const FQ = [
  { id: "instruments", q: "What dedicated finance instruments exist, nationally and below?", terms: ["What dedicated finance instruments exist at national and subnational level"] },
  { id: "share", q: "Is funding earmarked for adaptation, and does heat qualify?", terms: ["do heat and cooling investments qualify"] },
  { id: "approval", q: "Which approval routes and preparation standards apply?", terms: ["Through which governance and approval processes must investments be routed"] },
  { id: "external", q: "Which external sources are open, and on what conditions?", terms: ["What external sources of financial resources"] },
  { id: "statutory", q: "Which planning and budget steps come before public money is committed?", terms: ["What statutory planning and budgeting processes must an intervention pass"] }
];

// The guide's own words the workbook and the section rest on (staged as nhs-se-prospectus).
const GUIDE = "nhs-se-prospectus";
const GUIDE_TERMS = {
  questions: ["five key questions"],
  types: ["regulatory or institutional; commercial or revenue-generating or cost-saving; public infrastructure; and public good or social protection"],
  readiness: ["Confirm Project Readiness", "concept, defined project or finance-ready"],
  checklist: ["Budget and planning integration checklist", "Post-grant OPEX", "Who funds operations once grant/donor funding ends?"],
  public: ["cost per person covered", "should not be treated as cash available to repay debt"]
};
const guideSays = k => G.found(GUIDE, GUIDE_TERMS[k]);

const STATE = {
  found: "Found",
  announced: "Announced",
  none: "Not found in the sources read",
  unexamined: "Not yet examined"
};

const files = () => fs.existsSync(DIR) ? fs.readdirSync(DIR).filter(f => /^[a-z-]+\.json$/.test(f) && f !== "money.json") : [];
const raw = slug => { const f = path.join(DIR, slug + ".json"); return fs.existsSync(f) ? JSON.parse(fs.readFileSync(f, "utf8")) : null; };
const shown = e => (e.sources || []).length > 0 && e.sources.every(s => G.found(s.id, s.terms || []));
const examined = slug => !!(raw(slug) || {}).examined;

// The country's record, gated. Returns { slug, examined, read, levers: {id: {state, entries}}, fq: {id: {state, entries}}, held: [] }
function country(slug) {
  const r = raw(slug) || {};
  const held = [];
  const gate = (list, where) => (list || []).filter(e => { const ok = shown(e); if (!ok) held.push(`${slug}/${where}: ${e.text.slice(0, 60)}`); return ok; });
  const levers = {}, fq = {};
  for (const l of LEVERS) {
    const entries = gate((r.levers || {})[l.id], l.id);
    levers[l.id] = { state: !r.examined ? "unexamined" : entries.length ? (entries.every(e => e.state === "announced") ? "announced" : "found") : "none", entries };
  }
  for (const q of FQ) {
    const entries = gate((r.finance || {})[q.id], "finance/" + q.id);
    fq[q.id] = { state: !r.examined ? "unexamined" : entries.length ? "found" : "none", entries };
  }
  return { slug, examined: !!r.examined, read: r.read || "", date: r.examined || null, levers, fq, held };
}

// Every source id a record cites (for the documents list and the API).
const sourcesOf = c => {
  const ids = new Set();
  for (const v of Object.values(c.levers).concat(Object.values(c.fq))) for (const e of v.entries) for (const s of e.sources) ids.add(s.id);
  return [...ids].map(id => G.get(id)).filter(Boolean);
};

// Terms each nhs- source needs, for research/2026-12/national-scaffold/stage.js.
function termsBySource() {
  const need = {};
  const add = (id, t) => { if (!/^nhs-/.test(id)) return; (need[id] = need[id] || new Set()); t.forEach(x => need[id].add(x)); };
  for (const f of files()) {
    const r = JSON.parse(fs.readFileSync(path.join(DIR, f), "utf8"));
    for (const list of Object.values(r.levers || {}).concat(Object.values(r.finance || {}))) for (const e of list) for (const s of e.sources) add(s.id, s.terms || []);
  }
  add(GUIDE, Object.values(GUIDE_TERMS).flat().concat(FQ.flatMap(q => q.terms)));
  return Object.fromEntries(Object.entries(need).map(([k, v]) => [k, [...v]]));
}

// Validation for the check: ids known, states known, every entry cites a source with terms, no ranking words.
function validate() {
  const errs = [];
  for (const f of files()) {
    const slug = f.replace(/\.json$/, ""), r = JSON.parse(fs.readFileSync(path.join(DIR, f), "utf8"));
    if (r.slug !== slug) errs.push(`${f}: slug ${r.slug} does not match the file name`);
    for (const [id, list] of Object.entries(r.levers || {})) {
      if (!LEVER[id]) errs.push(`${f}: unknown lever ${id}`);
      for (const e of list) {
        if (!["found", "announced"].includes(e.state)) errs.push(`${f}/${id}: state ${e.state} is not found or announced`);
        if (!e.text || !(e.sources || []).length || e.sources.some(s => !(s.terms || []).length)) errs.push(`${f}/${id}: an entry needs text and sources with terms`);
        if (!G.get((e.sources[0] || {}).id)) errs.push(`${f}/${id}: source ${(e.sources[0] || {}).id} is not staged`);
      }
    }
    for (const [id, list] of Object.entries(r.finance || {})) {
      if (!FQ.find(q => q.id === id)) errs.push(`${f}: unknown finance question ${id}`);
      for (const e of list) if (!e.text || !(e.sources || []).length) errs.push(`${f}/finance/${id}: an entry needs text and sources`);
    }
  }
  return errs;
}

module.exports = { STAGES, TYPES, LEVERS, LEVER, FQ, STATE, GUIDE, GUIDE_TERMS, guideSays, country, examined, sourcesOf, termsBySource, validate, files };
