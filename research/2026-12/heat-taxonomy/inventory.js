// Common Shade Phase 6.0 (prompt 01, step 1): inventory of every structured collection the taxonomy will classify,
// the classifiers already in use, and the homonyms that could be confused. Reads repository files only; writes
// inventory.json beside this script. Counts are computed here, never typed. Rerun: node research/2026-12/heat-taxonomy/inventory.js
"use strict";
const fs = require("fs"), path = require("path"), crypto = require("crypto");
const ROOT = path.join(__dirname, "..", "..", ".."), J = f => JSON.parse(fs.readFileSync(path.join(ROOT, f), "utf8"));
const H = f => crypto.createHash("sha256").update(fs.readFileSync(path.join(ROOT, f))).digest("hex").slice(0, 16);
const arr = (f, k) => { const j = J(f); return k ? k.split(".").reduce((o, x) => o[x], j) : j; };
// collection: name, file, key path to the array, id field, the route a record renders on (checked against the build below)
const C = [
  ["systems", "data/core/SYSTEMS.json", "", "id", "/story/#explore"],
  ["consequences", "data/core/CONSEQUENCES.json", "", "id", "/story/#explore"],
  ["loops", "data/core/LOOPS.json", "", "id", "/loops/"],
  ["levers", "data/core/LEVERS.json", "", "id", "/actions/"],
  ["at_risk", "data/core/AT_RISK.json", "", "id", "/who-is-at-risk/"],
  ["glossary", "data/core/GLOSSARY.json", "", "id", "/glossary/"],
  ["heatwaves", "data/core/HEATWAVES.json", "", "id", "/heatwaves/"],
  ["city_profiles", "data/core/CITY_PROFILES.json", "", "id", "/cities/<id>/"],
  ["live_cities", "data/core/LIVE_CITIES.json", "", "id", "/cities/<id>/"],
  ["organisations", "data/core/ORGANISATIONS.json", "", "id", "/heat-network/"],
  ["institutions", "data/core/INSTITUTIONS.json", "", "id", "/story/"],
  ["worked_examples", "data/core/WORKED_EXAMPLES.json", "", "id", "/plan/"],
  ["stalls", "data/core/STALLS.json", "", "id", "/stalls/"],
  ["cool_places", "data/core/COOL_PLACES.json", "", "id", "/cooling/"],
  ["solutions_passive", "research/2026-10/passive_solutions.json", "passive_solutions", "id", "/solutions/<id>/"],
  ["solutions_active", "research/2026-10/active_solutions.json", "active_solutions", "id", "/solutions/<id>/"],
  ["solutions_policy", "research/2026-10/policy_and_finance_solutions.json", "policy_and_finance_solutions", "id", "/solutions/<id>/"],
  ["lk_practices", "data/living-knowledge/practices.json", "records", "id", "/living-knowledge/<id>/"],
  ["lk_claims", "data/living-knowledge/claims.json", "records", "id", "/living-knowledge/<practice>/"],
  ["funding_programmes", "data/funding/programmes.json", "records", "id", "/heat-economy/money/#programmes"],
  ["opportunities", "data/funding/opportunities.json", "records", "id", "/opportunities/<id>/"],
  ["careers", "data/funding/careers.json", "records", "id", "/opportunities/<id>/"],
  ["signals", "data/site/signals.json", "signals", "id", "/signals/#<id>"],
  ["learning_questions", "data/site/learning.json", "questions", "id", "/learning/"],
  ["kb_sources", "data/kb/source.json", "", "id", "/sources/"],
  ["heat_economy_flows", "data/heat-economy/flows.json", "flows", "id", "/heat-economy/where-costs-land/"],
  ["heat_economy_protections", "data/heat-economy/protections.json", "protections", "id", "/heat-economy/who-keeps-it-running/"],
  ["businesses_oct", "research/2026-10/economy/businesses.json", "", "id", "/heat-economy/businesses/<id>/"],
  ["equity_people", "data/site/equity-taxonomy.json", "people", "id", "/heat-health-and-equity/#taxonomy"],
  ["equity_provisions", "data/site/equity-taxonomy.json", "provisions", "id", "/heat-health-and-equity/#taxonomy"],
  ["equity_status", "data/site/equity-taxonomy.json", "status", "id", "/heat-health-and-equity/#taxonomy"]
];
const CLASSIFIER = /^(type|kind|family|category|category_basis|settings|systems|levers|loops|domain|topics|activities|instruments|status|role|group|segment|side|stage|relevance|access|climates|heat_type|region|sys|edge|who|when|channel|visibility|method|places|research_domain|evidence|scale|operating_status|purpose|geography)$/;
const isEmpty = v => v == null || v === "" || (Array.isArray(v) && !v.length) || (typeof v === "object" && !Array.isArray(v) && !Object.keys(v).length);
const out = { generated_from: {}, collections: {}, totals: {} };
for (const [name, file, key, idf, route] of C) {
  if (!fs.existsSync(path.join(ROOT, file))) { out.collections[name] = { file, missing: true }; continue; }
  const rows = arr(file, key); out.generated_from[file] = H(file);
  const ids = rows.map(r => r && r[idf]), fields = {};
  for (const r of rows) for (const [k, v] of Object.entries(r || {})) {
    const f = fields[k] || (fields[k] = { present: 0, empty: 0, types: {}, card: [], values: {} });
    f.present++; if (isEmpty(v)) f.empty++;
    const t = Array.isArray(v) ? "array" : v === null ? "null" : typeof v; f.types[t] = (f.types[t] || 0) + 1;
    if (Array.isArray(v)) f.card.push(v.length);
    const vals = Array.isArray(v) ? v : [v];
    for (const x of vals) if (typeof x === "string" && x.length <= 60) f.values[x] = (f.values[x] || 0) + 1;
  }
  const prof = {};
  for (const [k, f] of Object.entries(fields)) {
    const distinct = Object.keys(f.values).length, card = f.card.sort((a, b) => a - b);
    prof[k] = { present: f.present, empty: f.empty, missing: rows.length - f.present, types: f.types };
    if (card.length) prof[k].cardinality = { min: card[0], median: card[card.length >> 1], max: card[card.length - 1] };
    if (CLASSIFIER.test(k) && distinct && distinct <= 60) prof[k].vocabulary = Object.fromEntries(Object.entries(f.values).sort((a, b) => b[1] - a[1]));
    else if (CLASSIFIER.test(k)) prof[k].distinct = distinct;
  }
  out.collections[name] = { file, key, id_field: idf, route, n: rows.length, unique_ids: new Set(ids).size, missing_ids: ids.filter(x => !x).length, fields: prof };
}
// the sx500 additions to the solutions library (records keyed by batch)
const SX = J("data/solutions/sx500.json"); out.generated_from["data/solutions/sx500.json"] = H("data/solutions/sx500.json");
const sxr = Array.isArray(SX.records) ? SX.records : Object.values(SX.records || {}).flat();
out.collections.solutions_sx500 = { file: "data/solutions/sx500.json", n: sxr.length, route: "/solutions/<id>/", note: "batch additions; a record shows only the claims found() confirms" };
// heat businesses waves, insurance waves, city ecosystems, national records
const glob = (dir, re) => fs.existsSync(path.join(ROOT, dir)) ? fs.readdirSync(path.join(ROOT, dir), { recursive: true }).filter(f => re.test(f)).map(f => path.join(dir, f)) : [];
const count = files => files.reduce((n, f) => { try { const j = J(f); return n + (Array.isArray(j) ? j.length : Array.isArray(j.records) ? j.records.length : Array.isArray(j.products) ? j.products.length : 0); } catch (e) { return n; } }, 0);
out.collections.businesses_waves = { files: glob("research/2026-12/heat-businesses", /wave-[a-z]\/records\.json$/), route: "/heat-economy/businesses/<id>/" }; out.collections.businesses_waves.n = count(out.collections.businesses_waves.files);
out.collections.insurance_waves = { files: glob("research/2026-12/heat-insurance", /wave-[a-z]\/records\.json$/), route: "/paying-when-heat-strikes/insurance/products/" }; out.collections.insurance_waves.n = count(out.collections.insurance_waves.files);
out.collections.city_ecosystems = { files: glob("data/city-ecosystems", /\.json$/).filter(f => !/README/.test(f)), route: "/cities/<id>/who-is-doing-what/" }; out.collections.city_ecosystems.n = out.collections.city_ecosystems.files.length;
out.collections.national = { files: glob("data/national", /^(?!money)[a-z-]+\.json$/), route: "/<country>/#stage-by-stage" }; out.collections.national.n = out.collections.national.files.length;
// evidence map: accepted studies across weekly batches
let studies = 0, accepted = 0; for (const f of glob("data/evidence/inbox", /\.json$/)) { const j = J(f); for (const c of j.candidates || []) { studies++; if (c.decision === "accept") accepted++; } }
out.collections.evidence_candidates = { n: studies, accepted, route: "/evidence-map/" };
// staged sources across every research batch (the source gate)
const G = require(path.join(ROOT, "tools", "source-gate.js")).all();
out.collections.staged_sources = { n: G.length, passed: G.filter(r => r.ok).length, opened: G.filter(r => r.opened).length, route: "none (cited by id)" };
// homonyms: occurrences of each ambiguous word across data and text modules, with the senses to keep apart
const HOMONYMS = {
  exposure: ["physical exposure to heat (T01/T03)", "financial exposure of a lender or insurer (T12)"],
  protection: ["social protection programme (T09)", "physical protection such as shade (T08)", "financial protection, insurance (T12)"],
  "heat index": ["a measure combining temperature and humidity (T02)", "used loosely for a warning level (T09)"],
  "heat warning": ["an issued warning, an event (entity)", "a warning service as an intervention type (T09)"],
  trigger: ["parametric contract term (T12)", "action threshold in a heat action plan (T10)"],
  risk: ["IPCC risk = hazard x exposure x vulnerability", "credit or underwriting risk (T12)"],
  resilience: ["capacity of a system to keep working", "a finance label (resilience bonds)"],
  shelter: ["a cooling place people go to", "housing"],
  cooling: ["active mechanical cooling (T09)", "passive design (T08)", "body cooling (T08 support recovery)"],
  status: ["implementation status (T15)", "evidence strength (EVIDENCE_STATUS)", "application status of a funding call"],
  vulnerability: ["IPCC propensity to be adversely affected (T05)", "vulnerable groups as a population label (T04)"]
};
const SCAN = ["data/core", "data/site", "data/funding", "data/living-knowledge", "research/2026-10", "data/heat-economy"].flatMap(d => glob(d, /\.json$/)).concat(glob("tools", /-text\.js$/));
const hom = {}; for (const [w, senses] of Object.entries(HOMONYMS)) { const re = new RegExp("\\b" + w.replace(" ", "\\s+") + "\\b", "gi"); let n = 0; const files = {}; for (const f of SCAN) { const m = fs.readFileSync(path.join(ROOT, f), "utf8").match(re); if (m) { n += m.length; files[f] = m.length; } } hom[w] = { senses, occurrences: n, files: Object.keys(files).length, top: Object.entries(files).sort((a, b) => b[1] - a[1]).slice(0, 5) }; }
out.homonyms = hom;
// classifier vocabularies already in use (named lists the site reads)
const vocab = {};
vocab.glossary_groups = J("data/core/GLOSSARY_GROUPS.json").map(g => g.id);
vocab.loop_groups = J("data/core/LOOP_GROUPS.json").map(g => g.id);
vocab.org_roles = J("data/core/ORG_ROLES.json").map(g => g.id);
vocab.org_sides = J("data/core/ORG_SIDES.json").map(g => g.id);
vocab.systems = J("data/core/SYSTEMS.json").map(g => g.id);
vocab.evidence_status = Object.keys(J("data/core/EVIDENCE_STATUS.json"));
vocab.plan_phases = J("data/core/PLAN_PHASES.json").map(g => g.id);
vocab.action_horizons = J("data/core/ACTION_HORIZONS.json").map(g => g.id);
vocab.action_settings = J("data/core/ACTION_SETTINGS.json").map(g => g.id);
vocab.plan_groups = J("data/core/PLAN_GROUPS.json").map(g => g.id);
vocab.plan_trigger_bases = J("data/core/PLAN_TRIGGER_BASES.json").map(g => g.id);
vocab.equity_people = J("data/site/equity-taxonomy.json").people.map(g => g.id);
vocab.equity_provisions = J("data/site/equity-taxonomy.json").provisions.map(g => g.id);
vocab.equity_status = J("data/site/equity-taxonomy.json").status.map(g => g.id);
vocab.signals_ladder = (J("data/site/signals.json").ladder || []).map(g => g.id || g);
vocab.signals_kinds = (J("data/site/signals.json").kinds || []).map(g => g.id || g);
const LKC = fs.readFileSync(path.join(ROOT, "living-knowledge/lk-core.js"), "utf8").match(/CONDITION\s*=\s*\{([\s\S]*?)\};/);
vocab.lk_conditions = LKC ? [...LKC[1].matchAll(/(?:^|[{,])\s*([a-z_]+): \{ label/g)].map(m => m[1]) : [];
const HE = fs.readFileSync(path.join(ROOT, "tools/heat-economy.js"), "utf8").match(/const CHANNEL\s*=\s*\{([\s\S]*?)\};/);
vocab.heat_economy_channels = HE ? [...HE[1].matchAll(/(?:^|[{,])\s*([a-z_]+): \{ label/g)].map(m => m[1]) : [];
const SG = fs.readFileSync(path.join(ROOT, "tools/signals-text.js"), "utf8").match(/const TOPICS = \{([^}]*)\}/);
vocab.signals_topics = SG ? [...SG[1].matchAll(/(\w+):/g)].map(m => m[1]) : [];
out.vocabularies = vocab;
for (const [k, c] of Object.entries(out.collections)) out.totals[k] = c.n;
fs.writeFileSync(path.join(__dirname, "inventory.json"), JSON.stringify(out, null, 1) + "\n");
console.log(JSON.stringify({ collections: Object.keys(out.collections).length, totals: out.totals, vocabularies: Object.fromEntries(Object.entries(vocab).map(([k, v]) => [k, v.length])), homonyms: Object.fromEntries(Object.entries(hom).map(([k, v]) => [k, v.occurrences])) }));
