#!/usr/bin/env node
// Common Shade: compiles the read-only data bundle for the partner API and MCP server (workers/api/). It reads the
// site's own files (never typed figures) and writes one compact JSON file, workers/api/src/data/bundle.json, that the
// Worker imports. Every record carries its canonical page URL on beattheheat.asia, so an answer can always be cited.
// Run by `npm run bundle` in workers/api (and before dev, test and deploy). Fails if the bundle passes 2 MB.
"use strict";
const ORIGIN = require("./site-origin.js");
const fs = require("fs"), path = require("path");
const ROOT = path.join(__dirname, ".."), SITE = require("./site-origin.js").SITE;
const read = p => JSON.parse(fs.readFileSync(path.join(ROOT, p), "utf8"));
const list = x => Array.isArray(x) ? x : (x && typeof x === "object" ? Object.values(x).find(Array.isArray) || [] : []);
const urlOf = (s) => (s && typeof s === "object" ? s.url : s) || null;
const src = s => s && typeof s === "object" ? { label: s.label || s.title || null, url: s.url || null } : { label: null, url: s || null };
const txt = x => x == null ? null : (typeof x === "string" ? x : (x.text || null));
const { NO_WATCH } = require("./gap-words.js");

// ---- cities: live list + profiles + basis-risk records ----
const LIVE = read("data/core/LIVE_CITIES.json"), PROF = require("./data-blocks.js")().CITY_PROFILES;
const profById = Object.fromEntries(PROF.map(p => [p.id, p]));
const CR = read("paying-when-heat-strikes/insurance/city-records.json");
const crById = Object.fromEntries(CR.data.map(r => [r.id, r]));
const cityPage = id => fs.existsSync(path.join(ROOT, "cities", id, "index.html")) ? `${SITE}/cities/${id}/` : null;
const ecoPage = id => fs.existsSync(path.join(ROOT, "cities", id, "who-is-doing-what", "index.html")) ? `${SITE}/cities/${id}/who-is-doing-what/` : null;
const cities = LIVE.map(c => {
  const p = profById[c.id] || {};
  return {
    id: c.id, name: c.name, country: c.country, lat: c.lat, lon: c.lon,
    tagline: p.tagline || null, heat: p.heat || null,
    heat_action_plan: p.hap ? { status: p.hap.status || null, text: p.hap.text || null } : null,
    loops: p.loops || [], groups_at_risk: p.risk || [],
    official_warnings: c.warn ? { label: c.warn.label, url: c.warn.url } : null,
    measured_wbgt_available: !!c.wbgt,
    has_trigger_record: !!crById[c.id],
    url: cityPage(c.id), who_is_doing_what: ecoPage(c.id)
  };
});

// ---- solutions ----
const SOL = [["active", "active_solutions"], ["passive", "passive_solutions"], ["policy_and_finance", "policy_and_finance_solutions"]]
  .flatMap(([f, k]) => read(`research/2026-10/${f}_solutions.json`)[k]);
const RANK = ["evaluated", "measured", "guidance", "reported", "test", "concept"];
const solutions = SOL.map(s => {
  const ev = (s.evidence || []).map(e => ({ status: e.status, text: e.text, source: src(e.source) }));
  const best = RANK.find(r => ev.some(e => e.status === r)) || null;
  const c = s.cost || {};
  return {
    id: s.id, name: s.name, type: s.type, family: s.family || null,
    settings: s.settings || [], places: s.places || [], systems: s.systems || [], levers: s.levers || [], loops: s.loops || [],
    how_it_works: txt(s.mechanism), strongest_evidence: best, evidence: ev,
    cost: c.upfront ? {
      upfront: c.upfront.value ?? null, unit: c.upfront.unit || null, scope: c.upfront.scope || null, currency: c.currency || null, year: c.year || null,
      usd: c.usd && c.usd.upfront != null ? { value: c.usd.upfront, unit: c.usd.unit, rate: c.fx ? c.fx.local_currency_per_usd : null, rate_date: c.fx ? c.fx.date : null } : null
    } : null,
    works_if: txt(s.works_if), stops_it: txt(s.stops_it), equity_and_risks: txt(s.equity_and_risks),
    uncertainty: s.uncertainty || null,
    examples: (s.examples || []).slice(0, 4).map(x => ({ place: x.place || null, date: x.date || null, description: x.description || null, status: x.status || null, source: src(x.source) })),
    url: `${SITE}/solutions/${s.id}/`
  };
});
// solutions added by the sx500 programme: only published records, only the claims the source check confirmed
require("./solution-records.js").sxPublished().forEach(x => { const r = x.rec; solutions.push({
  id: r.id, name: r.name, type: r.mode, family: null, domain: r.domain, settings: r.setting || [], people: r.people || [], climates: r.climates || [],
  how_it_works: r.mechanism, action: r.action, protects_against: r.harm, needs: r.needs || null, nearest: r.nearest || [], distinct_from_nearest: r.distinct,
  claims: x.shown.map(c => ({ kind: c.k, text: c.t, basis: c.basis || null, place: c.place || null, design: c.design || null, source: c.source ? { title: c.source.title, url: c.source.url, publisher: c.source.publisher, year: c.source.year } : null })),
  strongest_evidence: x.shown.some(c => c.basis === "measured" && ["outcome", "implemented"].includes(c.k)) ? "measured" : null,
  limits: r.limits, single_source_reason: r.single_source_reason || null, url: `${SITE}/solutions/${r.id}/` }); });
// the card's own words for every field the structured fields above do not already carry in full (tools/api-page-fields.js),
// so a record an AI assistant receives never says less than the card a person reads (tools/check-api-fields.js)
const PF = require("./api-page-fields.js");
const solCards = PF.solutionCards(require("./solution-pages.js").cardsHtml());
solutions.forEach(s => {
  s.page_fields = (solCards[s.id] || []).filter(f => f.text && PF.lost(f.text, s[PF.SOLUTION_FIELD[f.label]]).length).map(f => ({ field: f.field, label: f.label, text: f.text }));
});

// ---- cycles: loops, consequences, levers (break points), institutions, links ----
const LOOPS = read("data/core/LOOPS.json"), CONS = read("data/core/CONSEQUENCES.json"), LEV = read("data/core/LEVERS.json"),
  INST = read("data/core/INSTITUTIONS.json"), LINKS = read("data/core/LINKS.json");
const cycles = LOOPS.map(l => ({
  id: l.id, group: l.group, name: l.name, evidence: l.evidence, path: l.path, summary: l.summary,
  levers: LEV.filter(v => (v.edge || []).every(n => (l.path || []).includes(n))).map(v => v.id),
  url: `${SITE}/loops/#${l.id}`
}));
const consequences = CONS.map(c => ({ id: c.id, system: c.sys, label: c.label, description: c.desc, sources: (c.sources || []).map(src), url: `${SITE}/` }));
const levers = LEV.map(v => ({
  id: v.id, title: v.title, breaks_link: v.edge, who: v.who, when: v.when, measure: v.measure || null, text: v.text,
  example: v.example || null, example_sources: (v.exampleSources || []).map(src),
  watch_for: (v.watch || []).map(w => typeof w === "string" ? { text: w } : { text: w.text || null, sources: (w.sources || []).map(src) }),
  // as on /actions/: an action with no documented side effect says so and names the linked solutions whose cards record their limits
  watch_for_note: (v.watch || []).length ? null : (x => ({ text: NO_WATCH.text, see: x.length ? NO_WATCH.see : null, solutions: x.map(o => ({ id: o.id, name: o.name, url: `${SITE}/solutions/#${o.id}` })) }))(SOL.filter(o => (o.levers || []).includes(v.id))),
  guides: (v.guides || []).map(g => ({ title: g.title || null, by: g.by || null, url: g.url || null })),
  url: `${SITE}/actions/#${v.id}`
}));
const institutions = INST.map(i => ({ id: i.id, name: i.name, description: i.desc }));
const links = LINKS.map(([from, to, why]) => ({ from, to, why }));

// ---- Indian heat action plans ----
const HAP = list(read("research/india-hap-archive/India_HAP_Combined_Verified.json"));
const haps = HAP.map(h => ({
  id: h.id, title: h.title, state: h.state, district_or_city: h.district_or_city || null, level: h.level, year: h.year || null,
  language: h.language || null, document_type: h.document_type || null, status: h.status, publisher: h.publisher_agency || null,
  pdf_url: h.pdf_url || null, landing_page: h.landing_page || null, archive_org_url: h.archive_org_url || null, alternate_url: h.alternate_url || null,
  checked: h.verification_checked || null,
  url: `${SITE}/resources/heat-action-plans/india/#${h.id}`
}));

// ---- Signals (the built rows; the page is the source of the wording) ----
const SG = read("data/site/signals.json"), REC = read("signals/records.json");
const sgById = Object.fromEntries(SG.signals.map(s => [s.id, s]));
const signals = REC.records.map(r => {
  const s = sgById[r.id] || {};
  return {
    id: r.id, title: r.title, kind: (r.kind || "").toLowerCase(), who: r.who || null, where: r.where || null,
    places: String(r.places || "").split(/[;,|\s]+/).filter(Boolean), date: s.date || null, summary: s.summary || null,
    latest_development: r.latest_development || null, furthest_step_with_evidence: r.furthest_step_with_evidence || null,
    evidence_for_that_step: r.evidence_for_that_step || null, next_scheduled_step: r.next_scheduled_step || null,
    review_due: r.review_due || null, url: r.url
  };
});

// ---- basis risk / trigger records ----
const basis_risk = CR.data.map(r => ({
  id: r.id, name: r.name, country: r.country, lat: r.lat, lon: r.lon,
  grid: r.grid ? { source: r.grid.source, licence: r.grid.licence, levels: r.grid.levels } : null,
  station: r.station || null, basis: r.basis || null, why_no_basis: r.why_no_basis || null,
  url: `${SITE}/paying-when-heat-strikes/insurance/city-records/#${r.id}`
}));
const basis_meta = { dataset: CR._meta.dataset, sources: CR._meta.sources, disclaimer: CR._meta.disclaimer, limits: CR._meta.limits || [] };

// ---- practical actions by setting ----
const AS = read("data/core/ACTION_SETTINGS.json");
const actions = AS.map(s => ({
  id: s.id, name: s.name, short: s.short, intro: s.intro,
  problems: (s.problems || []).map(p => ({ question: p.q, cards: p.cards || [], see_setting: p.setting || null })),
  problems_source: s.problemsSource ? src(s.problemsSource) : null,
  cards: (s.cards || []).map(c => ({
    id: c.id, title: c.title, status: c.status, horizon: c.horizon, what: c.what, protects: c.protects || null, suits: c.suits || null,
    who: c.who || [], running_costs: c.running || null, works_if: c.worksIf || null, stops_it: c.stops || null, lever: c.lever || null,
    evidence: [].concat(c.evidence || []).map(e => typeof e === "string" ? { text: e } : { text: e.text || e.label || null, source: e.source ? src(e.source) : (e.url ? src(e) : null) })
  })),
  url: `${SITE}/practical/#practical-${s.id}`
}));

// ---- AIDMI's Southasiadisasters.net heat issues: an index, credited on every record (tools/aidmi-corpus-text.js) ----
const aidmi = require("./aidmi-corpus-text.js").apiRecords();

// ---- documents read on the three Fund lenses: the two open source lists (tools/build-fund-lenses.js writes them) ----
const lens_sources = ["cooling-trap-sources", "food-and-agriculture-sources"].flatMap(f => read(`data/static/${f}.json`).sources.map(s => Object.assign({ list: f }, s)));
const finance_sources = ["finance-and-banking-sources", "public-finance-sources"].flatMap(f => read(`data/static/${f}.json`).sources.map(s => Object.assign({ list: f }, s)));

// ---- the water pulse (tools/water-pulse/run.js): the Worker answers from this copy and refreshes it from the site hourly ----
const water_pulse = fs.existsSync(path.join(ROOT, "v1/water/pulse.json")) ? read("v1/water/pulse.json") : null;

// ---- the national heat resilience scaffold (tools/build-national-scaffold.js writes plan/national/scaffold.json) ----
const country_scaffold = fs.existsSync(path.join(ROOT, "plan/national/scaffold.json")) ? read("plan/national/scaffold.json") : null;
// the national workbook's unit-cost library (research/2026-12/national-100x/costs/harvest.js), only where its registry entries passed
const MO = require("./national-money.js");
const unit_costs = (country_scaffold ? country_scaffold.countries : []).map(c => [c.slug, MO.costs(c.slug)]).filter(([, d]) => d && !d.held).map(([slug, d]) => Object.assign({ slug }, d));

// ---- company giving and heat (tools/build-csr.js writes data/static/csr-rules.json) ----
const csr_rules = fs.existsSync(path.join(ROOT, "data/static/csr-rules.json")) ? read("data/static/csr-rules.json") : null;

// ---- India's heat, district by district (tools/build-atlas-india.js openData() writes data/static/atlas-india/) ----
const AID = path.join(ROOT, "data/static/atlas-india");
// The index (states and their districts by name) is bundled; of the state files only Maharashtra, the pilot, is, so the
// bundle stays under the Worker's limit as the atlas grows. The Worker reads any other state from the site when asked.
const ATLAS_HELD = ["maharashtra"];
const atlas_india = fs.existsSync(path.join(AID, "index.json")) ? (I => ({ _meta: I._meta, base: ORIGIN.SITE + "/data/static/atlas-india/", states: I.states,
  full: Object.fromEntries(I.states.filter(s => ATLAS_HELD.includes(s.id)).map(s => [s.id, read(`data/static/atlas-india/${s.file}`)])) }))(read("data/static/atlas-india/index.json")) : null;

// ---- the heat taxonomy's published edition: approved terms and evidence statements, word for word from its own download ----
// Addresses inside it are published ids (tools/site-origin.js, ID), so they stay as printed; "page" is where to read it now.
const TXS = path.join(ROOT, "evidence/heat-taxonomy/downloads/snapshot.json");
const taxonomy = fs.existsSync(TXS) ? (S => {
  const src = Object.fromEntries(S.sources.map(x => [x.id, { title: x.title, publisher: x.publisher, year: x.year, url: x.url }])), facet = Object.fromEntries(S.facets.map(f => [f.id, f.label]));
  const up = {}, near = {}; S.hierarchy.forEach(h => { (up[h.narrower] = up[h.narrower] || []).push(h.broader); }); (S.related || []).forEach(r => { const [a, b] = [r.a || r.from || r.subject, r.b || r.to || r.object]; if (a && b) { (near[a] = near[a] || []).push(b); } });
  const page = u => SITE + "/" + String(u).replace(/^https?:\/\/[^/]+\//, "");
  return { edition: S.scheme.version, status: S.scheme.status, facets: S.facets.map(f => ({ id: f.id, label: f.label, terms: f.members.length })),
    terms: S.concepts.map(c => ({ id: c.id, label: c.prefLabel, also: c.altLabels, facet: facet[c.facet] || c.facet, definition: c.definition, includes: c.include || null, excludes: c.exclude || null, broader: up[c.id] || [], related: near[c.id] || [], uri: c.uri, url: page(c.uri) })),
    statements: S.assertions.map(a => ({ id: a.id, claim: a.claim, scope: a.scope || null, period: a.period || null, limitation: a.limitation || null, relation: a.predicate, subject: a.subject, object: a.object, sources: a.refs.map(r => Object.assign({ at: r.locator || null }, src[r.sourceId] || { id: r.sourceId })), uri: a.uri, url: `${SITE}/evidence/heat-taxonomy/assertion/${a.id.replace(/^assertion:/, "")}/` })) };
})(JSON.parse(fs.readFileSync(TXS, "utf8"))) : null;

const counts = read("data/site/counts.json");
const git = (() => { try { return require("child_process").execSync("git log -1 --format=%cI", { cwd: ROOT }).toString().trim(); } catch { return new Date().toISOString(); } })();
const bundle = {
  updated_at: git.slice(0, 10),
  platform: (p => ({ descriptor: p.DESCRIPTOR, coverage: p.FOR_MACHINES, no_record: p.NO_RECORD, regions: p.REGIONS }))(require("./platform-text.js")),   // what the platform is and where its evidence is from
  site: ORIGIN.SITE, api: ORIGIN.API,   // the addresses in data/site/origin.json, so the Worker never types one
  // the page the earlier address keeps after a move, for work saved in a reader's browser there (tools/saved-work-page.js)
  earlier: ORIGIN.MOVED ? { host: ORIGIN.ID_HOST, page: require("./saved-work-page.js").html() } : null,
  counts: {
    cities: cities.length, solutions: solutions.length, cycles: cycles.length, consequences: consequences.length,
    break_points: levers.length, institutional_levers: institutions.length, haps: haps.length, signals: signals.length,
    basis_risk_cities: basis_risk.length, action_settings: actions.length, aidmi_issues: aidmi.issues.length, finance_sources: finance_sources.length, lens_sources: lens_sources.length, water_pulse_cities: water_pulse ? water_pulse.cities.length : 0, scaffold_countries: country_scaffold ? country_scaffold.countries.length : 0, unit_cost_countries: unit_costs.length, csr_countries: csr_rules ? csr_rules.countries.length : 0, atlas_india_states: atlas_india ? atlas_india.states.length : 0,
    site: { solutions: counts.solutions, loops: counts.loops, levers: counts.levers, hapVerified: counts.hapVerified, cities: counts.cities }
  },
  cities, solutions, cycles, consequences, levers, institutions, links, haps, signals, signal_kinds: SG.kinds, basis_risk, basis_meta, actions, aidmi, finance_sources, lens_sources, water_pulse, country_scaffold, unit_costs, csr_rules, atlas_india, taxonomy
};
const OUT = path.join(ROOT, "workers/api/src/data/bundle.json");
fs.mkdirSync(path.dirname(OUT), { recursive: true });
const body = JSON.stringify(bundle);
fs.writeFileSync(OUT, body);
const kb = Math.round(Buffer.byteLength(body) / 1024);
console.log(`api bundle: ${kb} KB, ${Object.entries(bundle.counts).filter(([k]) => k !== "site").map(([k, v]) => `${v} ${k}`).join(", ")}`);
if (kb > 2048) { console.error("api bundle is over 2 MB: move it to static assets or R2 (see workers/api/README.md)"); process.exit(1); }
