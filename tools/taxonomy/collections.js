// Phase 6.0, prompt 03: every record collection the classifier reads, and a register that gives every tracked data
// file one disposition (a collection, or a bounded exclusion with its reason). Loaders read the site's own files and
// loaders (tools/*.js) without changing them; a record keeps its original id, and the taxonomy id is "<collection>:<id>".
// Each collection names: its controlled fields and the lookup table each goes through (research/.../lookups.js), the
// fields free-text candidates may come from (title-like fields only, so a passing mention never becomes a tag), the
// prompt's minimum questions as checks on the record's own fields, and whether its records are intervention or
// finance records to read against India's Climate Finance Taxonomy (the 6.0A.1 amendment).
"use strict";
const fs = require("fs"), path = require("path");
const ROOT = path.join(__dirname, "..", "..");
const J = f => JSON.parse(fs.readFileSync(path.join(ROOT, f), "utf8"));
const R = m => require(path.join(ROOT, "tools", m));

// ---------- reading fields ----------
// vals(rec, "partners[].role") -> every string at that path, arrays flattened
function vals(rec, p) {
  let cur = [rec];
  for (const part of p.split(".")) {
    const arr = part.endsWith("[]"), k = arr ? part.slice(0, -2) : part, next = [];
    for (const o of cur) { if (o == null) continue; const v = o[k]; if (v == null) continue; if (Array.isArray(v)) next.push(...v); else next.push(v); }
    cur = next;
  }
  return cur.flatMap(v => Array.isArray(v) ? v : [v]).filter(v => v != null && v !== "");
}
const EMPTY = /^\s*(not found|not documented|not documented in the sources read\.?|not stated|not_stated|unknown|unclear|n\/a|none|not assessed|not found yet\.?)\s*$/i;
// has(): the record holds a real value at any of the paths (an explicit "not found" is not an answer)
const has = (rec, ...ps) => ps.some(p => vals(rec, p).some(v => typeof v === "object" ? Object.keys(v).length > 0 : !EMPTY.test(String(v))));
const text = (rec, p) => vals(rec, p).map(v => typeof v === "string" ? v : typeof v === "object" ? (v.text || v.label || v.title || "") : String(v)).join(" ");

// ---------- shared question sets (the prompt's minimum questions) ----------
const LINKS = J("data/core/LINKS.json");
const inLink = new Set(LINKS.map(l => l[1])), outLink = new Set(LINKS.map(l => l[0]));
const Q = {
  system: { drivers: null, outcomes: null, mechanism: null, direction: null, uncertainty: null },
  intervention: { mechanism: null, type: null, setting: null, enabling: null, exclusions: null, rights: null, transfer: null },
  research: { studied: null, unit: null, method: null, population: null, place: null, endpoint: null },
  place: { date: null, jurisdiction: null, scope: null, adoption: null, thresholds: null, implementation: null },
  actor: { role_time: null, geography: null, instrument: null, stage: null, risk_bearer: null, recipient: null },
  learning: { intent: null, scope: null },
  signal: { event_date: null, publication_date: null, claim_status: null, source_family: null },
  other: { definition: null }
};
const q = (group, fns) => ({ group, fns });

// ---------- loaders ----------
const arr = (file, key) => { const j = J(file); return key ? key.split(".").reduce((o, k) => o[k], j) : j; };
const rows = (file, key, locKey) => arr(file, key).map((rec, i) => ({ id: rec.id, rec, file, locator: (locKey || (key ? key + "[id=" : "[id=")) + rec.id + "]" }));
const glob = (dir, re) => fs.readdirSync(path.join(ROOT, dir)).filter(f => re.test(f)).sort().map(f => dir + "/" + f);

const COLLECTIONS = [
  // ---- systems, consequences, feedback loops and levers ----
  { name: "systems", file: "data/core/SYSTEMS.json", load: () => ({ rows: rows("data/core/SYSTEMS.json") }),
    byId: "system", subject: ["label"], questions: q("system", { mechanism: r => has(r, "desc") }) },
  { name: "consequences", file: "data/core/CONSEQUENCES.json", load: () => ({ rows: rows("data/core/CONSEQUENCES.json") }),
    fields: [{ path: "sys", vocab: "system" }], subject: ["label"],
    questions: q("system", { drivers: r => inLink.has(r.id), outcomes: r => outLink.has(r.id), mechanism: r => has(r, "desc"), direction: r => inLink.has(r.id) || outLink.has(r.id), uncertainty: r => has(r, "sources") }) },
  { name: "loops", file: "data/core/LOOPS.json", load: () => ({ rows: rows("data/core/LOOPS.json") }),
    type: [{ n: 92, why: "a record in the site's list of vicious cycles" }], refs: "data/core/LOOPS.json", subject: ["name"],
    questions: q("system", { drivers: r => has(r, "path"), outcomes: r => has(r, "path"), mechanism: r => has(r, "summary"), direction: r => has(r, "path"), uncertainty: r => has(r, "evidence") }) },
  { name: "levers", file: "data/core/LEVERS.json", load: () => ({ rows: rows("data/core/LEVERS.json") }),
    refs: "data/core/LEVERS.json", byId: "levers", fields: [{ path: "when", vocab: "lever_when" }], subject: ["title"], framework: "intervention",
    questions: q("system", { drivers: r => has(r, "edge"), outcomes: r => has(r, "measure"), mechanism: r => has(r, "text"), direction: r => has(r, "edge"), uncertainty: r => has(r, "watch") }) },

  // ---- solutions and Living Knowledge ----
  { name: "solutions", file: "research/2026-10/*_solutions.json", load: () => {
      const SR = R("solution-records.js"), files = Object.fromEntries(SR.LIBS.map(l => [l.type, l]));
      return { rows: SR.all().map(x => ({ id: x.id, rec: x.rec, file: "research/2026-10/" + files[x.type].file, locator: files[x.type].key + "[id=" + x.id + "]" })),
        excluded: SR.all().filter(x => !x.published).map(x => ({ id: x.id, reason: "not published by the library's publication rule" })) };
    },
    fields: [{ path: "family", vocab: "family" }, { path: "settings", vocab: "setting" }, { path: "places", vocab: "place" }, { path: "systems", vocab: "system" }],
    links: [{ path: "levers", to: "levers" }, { path: "loops", to: "loops" }], subject: ["name"], framework: "intervention",
    questions: q("intervention", { mechanism: r => has(r, "mechanism", "mechanism.text"), type: r => has(r, "family", "type"), setting: r => has(r, "settings", "places"),
      enabling: r => has(r, "works_if"), exclusions: r => has(r, "stops_it"), rights: () => false, transfer: r => has(r, "transferability") }) },
  { name: "solutions_sx", file: "data/solutions/sx500.json", load: () => {
      const SR = R("solution-records.js"), pub = new Set(SR.sxPublished().map(x => x.id));
      return { rows: SR.sxAll().map(x => ({ id: x.id, rec: x.rec, file: "data/solutions/sx500.json", locator: "records[id=" + x.id + "]" })),
        excluded: SR.sxAll().filter(x => !pub.has(x.id)).map(x => ({ id: x.id, reason: "no shown claim yet (found() did not confirm one)" })) };
    },
    fields: [{ path: "setting", vocab: "setting" }, { path: "climates", vocab: "climate" }], subject: ["name"], framework: "intervention",
    questions: q("intervention", { mechanism: r => has(r, "mechanism"), type: r => has(r, "mode", "domain"), setting: r => has(r, "setting"), enabling: r => has(r, "needs"),
      exclusions: r => has(r, "limits"), rights: () => false, transfer: r => has(r, "nearest", "distinct") }) },
  { name: "lk_practices", file: "data/living-knowledge/practices.json", load: () => {
      const LK = R("living-knowledge.js").load(), file = "data/living-knowledge/practices.json";
      return { rows: J(file).records.map(rec => ({ id: rec.id, rec, file, locator: "records[id=" + rec.id + "]" })),
        excluded: LK.held.map(h => ({ id: h.id, reason: "held: a claim's source did not pass the content check" })) };
    },
    fields: [{ path: "settings", vocab: "lk_setting" }, { path: "heat_type", vocab: "lk_heat_type" }, { path: "climates", vocab: "climate" }], subject: ["title"], framework: "intervention",
    questions: q("intervention", { mechanism: r => has(r, "mechanism"), type: r => has(r, "category", "family"), setting: r => has(r, "settings"), enabling: r => has(r, "requires"),
      exclusions: r => has(r, "fails_when", "contraindications"), rights: r => has(r, "rights"), transfer: r => has(r, "links", "fit") }) },

  // ---- research and references ----
  { name: "lk_claims", file: "data/living-knowledge/claims.json", load: () => {
      const LK = R("living-knowledge.js").load(), held = new Set(LK.held.map(h => h.id)), file = "data/living-knowledge/claims.json";
      const all = J(file).records;
      return { rows: all.map(rec => ({ id: rec.id, rec, file, locator: "records[id=" + rec.id + "]" })),
        excluded: all.filter(c => held.has(c.practice)).map(c => ({ id: c.id, reason: "claim of a held practice" })) };
    },
    fields: [{ path: "status", vocab: "lk_claim_status" }], subject: [],
    questions: q("research", { studied: r => has(r, "text"), unit: r => has(r, "quant"), method: r => has(r, "status"), population: () => false, place: () => false, endpoint: r => has(r, "outcome") }) },
  { name: "evidence_studies", file: "data/evidence/inbox/*.json", load: () => {
      const out = [], ex = [];
      for (const f of glob("data/evidence/inbox", /\.json$/)) for (const c of J(f).candidates || []) {
        const id = c.id || c.key || (c.doi ? "doi:" + c.doi : "url:" + c.url); out.push({ id, rec: c, file: f, locator: "candidates[id=" + id + "]" });
        if (c.decision !== "accept") ex.push({ id, reason: "not accepted by the weekly review (" + c.decision + ")" });
      }
      return { rows: out, excluded: ex };
    },
    fields: [{ path: "review.result_kind", vocab: "result_kind" }], links: [{ path: "review.cycle", to: "loops" }], subject: ["title"],
    questions: q("research", { studied: r => has(r, "title"), unit: r => has(r, "review.sample_size"), method: r => has(r, "review.result_kind"), population: r => has(r, "review.who", "review.population"),
      place: r => has(r, "review.where"), endpoint: r => has(r, "review.outcome", "review.finding") }) },
  { name: "kb_records", file: "data/kb/*.json", load: () => {
      const out = []; for (const f of ["data/kb/source.json", "data/kb/milestone.json", "data/kb/question.json", "data/kb/funding.json"]) {
        const j = J(f); for (const rec of (Array.isArray(j) ? j : j.records || [])) out.push({ id: rec.id, rec, file: f, locator: "[id=" + rec.id + "]" }); }
      return { rows: out };
    },
    links: [{ path: "levers", to: "levers" }, { path: "cycles", to: "loops" }], subject: ["title"],
    questions: q("research", { studied: r => has(r, "summary"), unit: () => false, method: r => has(r, "kind"), population: () => false, place: r => has(r, "places"), endpoint: () => false }) },

  // ---- cities, countries, heatwave histories and plans ----
  { name: "cities", file: "data/core/LIVE_CITIES.json + CITY_PROFILES.json", load: () => {
      const prof = Object.fromEntries(J("data/core/CITY_PROFILES.json").map(p => [p.id, p]));
      return { rows: J("data/core/LIVE_CITIES.json").map(c => ({ id: c.id, rec: { ...c, profile: prof[c.id] || null }, file: "data/core/LIVE_CITIES.json", locator: "[id=" + c.id + "]" })),
        aliases: Object.keys(prof).map(id => ({ alias: "city_profiles:" + id, of: id, file: "data/core/CITY_PROFILES.json" })) };
    },
    type: [{ n: 224, why: "a city in the site's list of covered cities" }], links: [{ path: "profile.loops", to: "loops" }, { path: "profile.orgs", to: "organisations" }], subject: [],
    questions: q("place", { date: () => false, jurisdiction: r => has(r, "country"), scope: r => has(r, "profile.tagline"), adoption: r => has(r, "profile.hap"), thresholds: r => has(r, "warn"), implementation: r => has(r, "profile.work", "profile.examples") }) },
  { name: "national", file: "data/national/*.json", load: () => ({ rows: glob("data/national", /^(?!money)[a-z-]+\.json$/).map(f => { const rec = J(f); return { id: rec.slug, rec, file: f, locator: "slug=" + rec.slug }; }) }),
    subject: [], questions: q("place", { date: () => false, jurisdiction: r => has(r, "slug"), scope: r => has(r, "examined"), adoption: r => has(r, "levers"), thresholds: () => false, implementation: r => has(r, "levers") }) },
  { name: "heatwaves", file: "data/core/HEATWAVES.json", load: () => ({ rows: rows("data/core/HEATWAVES.json") }),
    type: [{ n: 2, why: "a record in the site's list of heatwaves" }], subject: ["title"],
    questions: q("place", { date: r => has(r, "year", "when"), jurisdiction: r => has(r, "place"), scope: r => has(r, "toll", "deaths"), adoption: () => false, thresholds: r => has(r, "peak"), implementation: r => has(r, "changed") }) },
  { name: "hap_archive", file: "research/india-hap-archive/India_HAP_Combined_Verified.json", load: () => ({ rows: rows("research/india-hap-archive/India_HAP_Combined_Verified.json") }),
    fields: [{ path: "document_type", vocab: "hap_doctype" }], subject: ["title"], framework: "intervention", country: () => ["India"],
    questions: q("place", { date: r => has(r, "year"), jurisdiction: r => has(r, "state", "district_or_city"), scope: r => has(r, "level"), adoption: () => false, thresholds: () => false, implementation: () => false }) },
  { name: "worked_examples", file: "data/core/WORKED_EXAMPLES.json", load: () => ({ rows: rows("data/core/WORKED_EXAMPLES.json") }), subject: ["title"],
    questions: q("place", { date: r => has(r, "year"), jurisdiction: r => has(r, "place"), scope: r => has(r, "group"), adoption: r => has(r, "decision"), thresholds: r => has(r, "trigger", "triggers"), implementation: r => has(r, "result") }) },

  // ---- network, funders and schemes ----
  { name: "organisations", file: "data/core/ORGANISATIONS.json", load: () => ({ rows: rows("data/core/ORGANISATIONS.json") }),
    fields: [{ path: "role", vocab: "org_role", qualifier: "undated list group" }], links: [{ path: "levers", to: "levers" }], subject: [],
    questions: q("actor", { role_time: () => false, geography: r => FACETS(r.id), instrument: () => false, stage: () => false, risk_bearer: () => false, recipient: () => false }) },
  { name: "funding_organisations", file: "data/funding/organisations.json", load: () => ({ rows: rows("data/funding/organisations.json", "records") }),
    type: [{ n: 145, why: "a record in the funder list (a funder is not a call); undated", qualifier: "undated" }], subject: [], framework: "finance",
    questions: q("actor", { role_time: () => false, geography: r => has(r, "geography", "countries"), instrument: r => has(r, "instruments"), stage: () => false, risk_bearer: () => false, recipient: r => has(r, "recipients") }) },
  { name: "funding_programmes", file: "data/funding/programmes.json", load: () => ({ rows: rows("data/funding/programmes.json", "records") }),
    fields: [{ path: "instruments", vocab: "instrument" }], subject: ["name"], framework: "finance", country: r => vals(r, "geography").map(String),
    questions: q("actor", { role_time: r => has(r, "operational"), geography: r => has(r, "geography"), instrument: r => has(r, "instruments"), stage: r => has(r, "operational"), risk_bearer: () => false, recipient: r => has(r, "recipients", "past_support") }) },
  { name: "opportunities", file: "data/funding/opportunities.json", load: () => ({ rows: rows("data/funding/opportunities.json", "records") }),
    fields: [{ path: "instrument", vocab: "instrument" }], subject: ["title"], framework: "finance", country: r => vals(r, "countries").map(String),
    questions: q("actor", { role_time: r => has(r, "deadlines"), geography: r => has(r, "geography", "countries"), instrument: r => has(r, "instrument"), stage: r => has(r, "stated_status"), risk_bearer: () => false, recipient: r => has(r, "eligibility") }) },
  { name: "insurance_products", file: "research/2026-10/riskfin + research/2026-12/heat-insurance/wave-*", load: () => {
      const P = R("heat-insurance.js").load().products;
      return { rows: P.map(p => ({ id: p.id, rec: p, file: p.origin || "research/2026-10/riskfin", locator: "product version " + p.id })),
        aliases: P.flatMap(p => p.aliases.map(a => ({ alias: "insurance_products:" + a, of: p.id }))) };
    },
    fields: [{ path: "status", vocab: "ins_status" }, { path: "partners[].role", vocab: "ins_role" }, { path: "category", vocab: "ins_category" }],
    targets: ["target_group"], subject: ["name"], framework: "finance", country: r => vals(r, "countries").map(String),
    questions: q("actor", { role_time: r => has(r, "partners"), geography: r => has(r, "countries", "area"), instrument: r => has(r, "category"), stage: r => has(r, "status"),
      risk_bearer: r => vals(r, "partners[].role").some(x => /insurer|reinsurer|pool/.test(x)), recipient: r => has(r, "contract.beneficiary") }) },
  { name: "social_protection", file: "data/social-protection/*.json", load: () => {
      const out = []; for (const f of glob("data/social-protection", /\.json$/)) { const j = J(f); for (const s of j.schemes || []) out.push({ id: s.id, rec: { ...s, _country: j.country && (j.country.name || j.country.id) }, file: f, locator: "schemes[id=" + s.id + "]" }); }
      return { rows: out };
    },
    type: [{ n: 127, why: "a scheme in a country's social protection record" }], fields: [{ path: "type", vocab: "sp_type" }], subject: ["name"], framework: "finance", country: r => [String(r._country || "")],
    questions: q("actor", { role_time: r => has(r, "status_as_of"), geography: r => has(r, "_country"), instrument: r => has(r, "type"), stage: r => has(r, "status"), risk_bearer: () => false, recipient: r => has(r, "who") }) },
  { name: "businesses", file: "research/2026-10/economy/businesses.json + research/2026-12/heat-businesses/wave-*", load: () => {
      const B = R("heat-businesses.js").load();
      return { rows: [...B.base.map(r => ({ id: r.id, rec: r, file: "research/2026-10/economy/businesses.json", locator: "[id=" + r.id + "]" })),
        ...B.waves.map(r => ({ id: r.id, rec: r, file: "research/2026-12/heat-businesses/wave-" + r.wave + "/records.json", locator: "records[id=" + r.id + "]" }))],
        excluded: B.held.map(h => ({ id: h.id, reason: h.reason })) };
    },
    fields: [{ path: "segment", vocab: "biz_segment" }, { path: "settings", vocab: "setting" }], links: [{ path: "levers", to: "levers" }, { path: "loops", to: "loops" }],
    subject: ["name"], framework: "intervention", country: r => vals(r, "countries").map(String),
    questions: q("actor", { role_time: r => has(r, "founded"), geography: r => has(r, "countries"), instrument: r => has(r, "business_model"), stage: r => has(r, "stage", "operating_status"), risk_bearer: () => false, recipient: r => has(r, "customer", "payer") }) },
  { name: "city_ecosystem_activities", file: "data/city-ecosystems/*.json", load: () => {
      const out = []; for (const f of glob("data/city-ecosystems", /\.json$/)) { const j = J(f); for (const a of j.activities || []) out.push({ id: j.id + "/" + a.id, rec: { ...a, _city: j.id }, file: f, locator: "activities[id=" + a.id + "]" }); }
      return { rows: out };
    },
    fields: [{ path: "status", vocab: "eco_status" }], subject: ["title"], framework: "intervention", country: r => [r._city === "dhaka" ? "Bangladesh" : r._city === "kathmandu" ? "Nepal" : r._city === "bangkok" ? "Thailand" : r._city === "jakarta" ? "Indonesia" : r._city === "singapore" ? "Singapore" : "India"],
    questions: q("actor", { role_time: r => has(r, "start"), geography: r => has(r, "place"), instrument: () => false, stage: r => has(r, "status"), risk_bearer: () => false, recipient: r => has(r, "equity") }) },
  { name: "heat_economy_flows", file: "data/heat-economy/flows*.json", load: () => {
      const out = []; for (const f of glob("data/heat-economy", /^flows.*\.json$/)) for (const rec of J(f).flows) out.push({ id: rec.id, rec, file: f, locator: "flows[id=" + rec.id + "]" });
      return { rows: out };
    },
    fields: [{ path: "method", vocab: "flow_method" }, { path: "channel", vocab: "flow_channel" }], subject: [],
    questions: q("actor", { role_time: () => false, geography: r => has(r, "place"), instrument: () => false, stage: () => false, risk_bearer: r => has(r, "first", "lands"), recipient: () => false }) },
  { name: "protections", file: "data/heat-economy/protections.json", load: () => ({ rows: rows("data/heat-economy/protections.json", "protections") }),
    subject: ["label"], roles: "roles", framework: "intervention",
    questions: q("actor", { role_time: () => false, geography: () => false, instrument: () => false, stage: () => false, risk_bearer: r => has(r, "running_payer"), recipient: r => has(r, "roles.benefits") }) },

  // ---- planning workbooks, assessment tools and learning ----
  { name: "heat_tools", file: "data/heat-tools/catalogue.json", load: () => ({ rows: rows("data/heat-tools/catalogue.json", "records") }),
    fields: [{ path: "resource_type", vocab: "tool_type" }, { path: "heat_metrics", vocab: "tool_metric" }], subject: ["name"],
    questions: q("learning", { intent: r => has(r, "decision_tags"), scope: r => has(r, "geography", "time_horizons") }) },
  { name: "learning_questions", file: "data/site/learning.json", load: () => ({ rows: rows("data/site/learning.json", "questions") }),
    links: [{ path: "loop", to: "loops" }], subject: [],
    questions: q("learning", { intent: r => has(r, "q"), scope: r => has(r, "scale") }) },

  // ---- signals ----
  { name: "signals", file: "data/site/signals.json", load: () => ({ rows: rows("data/site/signals.json", "signals") }),
    fields: [{ path: "stage", vocab: "sig_stage" }, { path: "populations", vocab: "sig_population" }], links: [{ path: "levers", to: "levers" }], subject: ["title"],
    country: r => vals(r, "places").map(String),
    questions: q("signal", { event_date: r => has(r, "date"), publication_date: r => vals(r, "sources[].date").length > 0 || vals(r, "sources[].published").length > 0,
      claim_status: r => has(r, "stage", "kind"), source_family: r => vals(r, "sources[].type").length > 0 }) },

  // ---- other site vocabularies and narrative records ----
  { name: "at_risk", file: "data/core/AT_RISK.json", load: () => ({ rows: rows("data/core/AT_RISK.json") }), refs: "data/core/AT_RISK.json", byId: "at_risk",
    links: [{ path: "levers", to: "levers" }], subject: ["name"], questions: q("other", { definition: r => has(r, "exposure") }) },
  { name: "glossary", file: "data/core/GLOSSARY.json", load: () => ({ rows: rows("data/core/GLOSSARY.json") }), refs: "data/core/GLOSSARY.json", subject: ["term"],
    questions: q("other", { definition: r => has(r, "text") }) },
  { name: "equity_people", file: "data/site/equity-taxonomy.json", load: () => ({ rows: rows("data/site/equity-taxonomy.json", "people") }), refs: "data/site/equity-taxonomy.json", subject: ["label"],
    questions: q("other", { definition: r => has(r, "definition") }) },
  { name: "equity_provisions", file: "data/site/equity-taxonomy.json", load: () => ({ rows: rows("data/site/equity-taxonomy.json", "provisions") }), refs: "data/site/equity-taxonomy.json", subject: ["label"],
    questions: q("other", { definition: r => has(r, "definition") }) },
  { name: "cool_places", file: "data/core/COOL_PLACES.json", load: () => ({ rows: rows("data/core/COOL_PLACES.json") }), byId: "cool_places",
    links: [{ path: "levers", to: "levers" }], subject: [], questions: q("other", { definition: r => has(r, "protects") }) },
  { name: "stalls", file: "data/core/STALLS.json", load: () => ({ rows: rows("data/core/STALLS.json") }),
    links: [{ path: "levers", to: "levers" }, { path: "loops", to: "loops" }], subject: ["name"], questions: q("other", { definition: r => has(r, "sign") }) }
];

// the heat network's place facets (build-only block) answer "actual geography" for an organisation
let _F; function FACETS(id) { _F = _F || J("data/core/ORG_FACETS.json"); const f = Array.isArray(_F) ? _F.find(x => x.id === id) : _F[id]; return !!(f && (f.places || f.countries || f.where) && JSON.stringify(f.places || f.countries || f.where) !== "[]"); }

// ---------- the register: one disposition for every tracked data file ----------
// First match wins. A file matched by a collection is read by its loader; every other file is a bounded exclusion.
const REGISTER = [
  [/^data\/core\/(SYSTEMS|CONSEQUENCES|LOOPS|LEVERS|AT_RISK|GLOSSARY|HEATWAVES|LIVE_CITIES|CITY_PROFILES|ORGANISATIONS|WORKED_EXAMPLES|STALLS|COOL_PLACES)\.json$/, "collection"],
  [/^data\/core\/LINKS\.json$/, "excluded", "edges between consequences: read as the consequences' relationship direction, not records"],
  [/^data\/core\/INSTITUTIONS\.json$/, "excluded", "actor types (who acts): used as entity references, never tagged as concepts"],
  [/^data\/core\/ORG_(FACETS|ROLES|SIDE|SIDES)\.json$/, "excluded", "heat network facets and list groups: read with the organisations"],
  [/^data\/core\/(CITY_HAP|LIVE_[A-Z_]+|EVIDENCE|EVIDENCE_STATUS|GLOSSARY_GROUPS|LOOP_[A-Z_]+|ACTION_[A-Z_]+|PLAN_[A-Z_0-9]+|COOL_[A-Z_]+|STORIES|PACKAGES|PLAYBOOKS|HOME_[A-Z_]+|HEATWAVE_DAY|HEATWAVES_NOTE|HEAT_WEEK|HEAT_VISIBILITY|FIRST_FIVE|FINANCE|GUIDE|HARM_HOPE|MARKET_EXPLORER|MCR2030|NBS_BOOK|PLACE_SIM|SECTION_[A-Z_]+|SITE_ANALYTICS|STAKES_LABEL|STRAIN|WHO_ELEMENTS(_SOURCES)?|AT_RISK_BARRIERS|CITY_PROFILES)\.json$/, "excluded", "site words, map layout, planner wording or narrative blocks: page text and configuration, not records; their vocabularies are cited by the codebook"],
  [/^data\/core\/[A-Z_]+\.json$/, "excluded", "other map and page blocks (site words or configuration)"],
  [/^data\/core\/manifest\.json$/, "excluded", "build manifest"],
  [/^research\/2026-10\/(passive|active|policy_and_finance)_solutions\.json$|^data\/solutions\/sx500\.json$/, "collection"],
  [/^data\/living-knowledge\/(practices|claims)\.json$/, "collection"],
  [/^data\/living-knowledge\//, "excluded", "Living Knowledge sources, families and links: evidence and structure read with the practices"],
  [/^data\/evidence\/inbox\/.+\.json$/, "collection"],
  [/^data\/evidence\//, "excluded", "evidence review configuration and documentation"],
  [/^data\/kb\/(source|milestone|question|funding)\.json$/, "collection"],
  [/^data\/kb\//, "excluded", "knowledge-base change log"],
  [/^data\/national\/(india|bangladesh)\.json$/, "collection"],
  [/^data\/national\//, "excluded", "national money map and documentation: read on the country pages; a later collection"],
  [/^data\/land-water-heat\//, "excluded", "a guide's steps, map coverage and resources: read on /cities/land-water-and-heat/; its solutions and tools are classified in their own collections"],
  [/^data\/rains-fail\//, "excluded", "a register of places and the orders that name them: read on /when-the-rains-fail/maharashtra/; administrative records, not heat measures"],
  [/^data\/funding\/(organisations|programmes|opportunities)\.json$/, "collection"],
  [/^data\/funding\/careers\.json$/, "excluded", "individual job and consultancy listings: employment offers, not heat measures, places or finance; shown by heat relevance on the hub"],
  [/^data\/funding\/rejected\.json$/, "excluded", "candidates the funding review rejected: never published"],
  [/^data\/funding\/candidates\//, "excluded", "harvest leads awaiting review: never evidence"],
  [/^data\/funding\//, "excluded", "funding harvest registry, coverage ledger and documentation"],
  [/^data\/social-protection\/[a-z-]+\.json$/, "collection"],
  [/^data\/city-ecosystems\/[a-z-]+\.json$/, "collection"],
  [/^data\/heat-economy\/(flows.*|protections)\.json$/, "collection"],
  [/^data\/heat-economy\//, "excluded", "heat economy documentation"],
  [/^data\/heat-tools\/catalogue\.json$/, "collection"],
  [/^data\/heat-tools\//, "excluded", "Tool Finder documentation"],
  [/^data\/site\/(signals|learning|equity-taxonomy)\.json$/, "collection"],
  [/^data\/site\/signals-checks\.json$/, "excluded", "derived evidence states for Signals (signals-sync.js): a generated copy"],
  [/^data\/site\/briefs\//, "excluded", "State of the field editions: release-specific publications, sealed by their own ledger; their claims cite Signals and sources already classified"],
  [/^data\/site\/(hap-equity-review|heat-futures|national-futures|heat-indices-cities|enso-outlook)\.json$/, "excluded", "derived measurements or reviews written by research scripts; a later collection"],
  [/^data\/site\//, "excluded", "site configuration, menus, counts, share words, growth log or page records"],
  [/^data\/inbox\//, "excluded", "staged evidence sources: cited by id through the source gate, not records to classify"],
  [/^data\/(live|city-history|city-districts|atlas-india)\//, "excluded", "measured series and boundaries (open data feeds, station records, district atlas): measurements, not records"],
  [/^data\/static\//, "excluded", "open data written by the builders: generated copies of classified records"],
  [/^data\/taxonomy\//, "excluded", "the taxonomy's own outputs"],
  [/^data\/schema\//, "excluded", "schemas and tone configuration"],
  [/^data\/signals-candidates\//, "excluded", "weekly leads: never evidence; a lead becomes a record only through a research batch"],
  [/^data\/[a-z-]+\/README\.md$/, "excluded", "documentation of a data folder: describes the schema, holds no records"],
  [/^data\/(kg|reports|heat-assembly)\/|^data\/(local_ground_truth|structural_water_baseline)\.json$|^data\/README\.md$/, "excluded", "corpus index, monthly report, scenario or empty partner slots: not heat records (the AIDMI index is read on its own page)"]
];

module.exports = { COLLECTIONS, REGISTER, vals, has, text, EMPTY, Q, ROOT, J };
