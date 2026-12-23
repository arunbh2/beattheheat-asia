// Builds data/taxonomy/ (Phase 6.0, Prompt 02, under the 6.0A.1 amendment) from the research outputs, never by hand:
//   research/2026-12/heat-taxonomy/  concepts.json, ids.json, approvals.json   (Prompt 01, D-0013)
//   research/2026-12/india-cft/      provisions, classifications, delta, cases, safeguards (6.0A.1)
//   research/2026-10/... and wave files                                          (the end-to-end slice, through adapters.js)
// Approved and candidate concepts are written to different folders; nothing in the site build reads data/taxonomy/
// while config.json says integration: false, and _config.yml keeps the folder off GitHub Pages. Output is deterministic:
// no clock, sorted keys and lists. Rerun: node tools/taxonomy/build.js   (then node tools/taxonomy/test.js)
"use strict";
const fs = require("fs"), path = require("path");
const L = require("./lib.js"), A = require("./adapters.js");
const G = require(path.join(L.ROOT, "tools", "source-gate.js"));
const R = p => L.readJSON(path.join(L.ROOT, p));
const OUT = process.argv.includes("--out") ? path.resolve(process.argv[process.argv.indexOf("--out") + 1]) : L.DATA;
const write = (p, v) => { const f = path.join(OUT, p); fs.mkdirSync(path.dirname(f), { recursive: true }); fs.writeFileSync(f, L.ser(v)); };
const HT = "research/2026-12/heat-taxonomy/", CFT = "research/2026-12/india-cft/";
const VERSION = "0.2.0", CHECKED = "2026-12-18";
const fail = m => { console.error("build: " + m); process.exit(1); };

// ---------- concepts and the id registry ----------
const C = R(HT + "concepts.json").concepts.map(c => ({ ...c, uri: L.conceptUri(c.id) }));
const ids = R(HT + "ids.json"), keyOf = Object.fromEntries(Object.entries(ids.keys).map(([k, v]) => [v, k]));
// D-0002 allocated the first edition's ids on 17 December 2026; D-0015 added four drafts under the 6.0A.1 amendment.
// D-0068 added three approved terms on 23 December 2026.
const AMEND = new Set(["CS-C-000235", "CS-C-000236", "CS-C-000237", "CS-C-000238"]), D68 = new Set(["CS-C-000239", "CS-C-000240", "CS-C-000241"]);
const registry = { _meta: { what: "Append-only register of Common Shade concept ids. An id is allocated once and never reused or renumbered; a retired id stays as a tombstone naming its successors. Dimension is stored here as well as on the concept, and the two must agree.", uriPattern: L.conceptUri("CS-C-000000").replace("000000", "{id}") },
  next: ids.next, ids: C.map(c => ({ id: c.id, key: keyOf[c.id] || fail("no working key for " + c.id), dimension: c.dimension, state: c.status === "retired" ? "retired" : "active", successors: c.replacedBy,
    uri: L.conceptUri(c.id), events: [D68.has(c.id) ? { date: "2026-12-23", kind: "created", decision: "D-0068" } : AMEND.has(c.id) ? { date: "2026-12-18", kind: "created", decision: "D-0015" } : { date: "2026-12-17", kind: "created", decision: "D-0002" }] })) };
const approvals = R(HT + "approvals.json");
const approved = C.filter(c => c.status === "approved"), candidates = C.filter(c => c.status !== "approved");

// ---------- sources: every reference resolves to a staged, checked source or a named site file ----------
const SRC = new Map();
const addSource = id => {
  if (SRC.has(id)) return;
  if (id.startsWith("site:")) { const file = id.slice(5); SRC.set(id, { id, kind: "site-file", title: file, file, checked: "site file" }); return; }
  const g = G.get(id); if (!g) fail(`reference ${id} is not a staged source`);
  const y = parseInt(g.year, 10);
  SRC.set(id, { id, kind: "staged", title: g.title, ...(g.publisher ? { publisher: g.publisher } : {}), year: Number.isFinite(y) ? y : null, url: g.url, batch: g.batch, checked: g.ok ? "passed" : "not passed" });
};

// ---------- the end-to-end slice: a market measure, a finance scheme and a study ----------
const SLICE = [["solution", "passive_public_shade_structures"], ["insurance-product", "prod-vimosewa-heat-v2"], ["study", "src-mh-jareemit"]];
const N = Object.fromEntries(SLICE.map(([col, id]) => [col, A.normalise(col, id)]));
const entities = SLICE.map(([col]) => N[col].entity);
const siteRef = (col, locator) => { const id = "site:" + N[col].file; return { sourceId: id, locator }; };
// Explicit tags. Each rests on words found in the record's own field (or a checked term of the study); the builder refuses otherwise.
const TAGS = [
  ["solution", "name", "Public shade structures", "CS-C-000112", "The record's name is a shade structure."],
  ["solution", "mechanism.text", "blocks direct solar radiation", "CS-C-000097", "The mechanism the record states."],
  ["solution", "places", "markets", "CS-C-000034", "The record lists markets among the places it serves."],
  ["solution", "suits.reason", "actual hours of use", "CS-C-000028", "The record ties protection to the hours people are there."],
  ["insurance-product", "name", "parametric", "CS-C-000160", "The record's name says parametric insurance."],
  ["insurance-product", "target_group", "Women from the informal sector", "CS-C-000056", "The target group the record names."],
  ["insurance-product", "target_group", "informal sector", "CS-C-000050", "The target group the record names."],
  ["study", "terms", "street market", "CS-C-000034", "A term the source check found in the study."]
];
const assignments = TAGS.map(([col, field, quote, concept, reason], i) => {
  if (!A.quoteIn(col, N[col].rec, field, quote)) fail(`tag ${col} ${field} "${quote}" is not in the record`);
  const ref = col === "study" ? { sourceId: N.study.rec.id, locator: "checked term: " + quote } : siteRef(col, `id=${N[col].rec.id}; field=${field}`);
  return { id: `assignment:slice-${String(i + 1).padStart(2, "0")}`, record: N[col].entity.id, concept, field, method: "direct", reason, status: "draft", refs: [ref], version: VERSION, reviewRef: null, quote, collection: col };
});
// Deliberately not tagged: the product's trigger and its risk carrier ("not disclosed" and "not found" in the record). An
// unknown stays unknown; it is never filled with the nearest concept.
const S = N.solution.entity.id;
const REL = [
  [S, "studiedIn", N.study.entity.id, "The record's mechanism and effect cite the study's address.", "documented", "One study, one place and season; not a general result.", siteRef("solution", "id=passive_public_shade_structures; field=mechanism.sources")],
  [S, "usesMechanism", "CS-C-000097", "Blocks direct solar radiation.", "documented", "How much space stays shaded depends on material, height and sun angle, as the record says.", siteRef("solution", "id=passive_public_shade_structures; field=mechanism.text")],
  [S, "reducesExposureTo", "CS-C-000010", "Cover blocks direct sun on people under it.", "documented", "Air-temperature reductions in the record are not a health or all-day comfort guarantee.", siteRef("solution", "id=passive_public_shade_structures; field=effect[0].result")]
];
const assertions = REL.map(([subject, predicate, object, claim, certainty, limitation, ref], i) => ({ id: `assertion:slice-${String(i + 1).padStart(2, "0")}`, subject, predicate, object,
  scope: "The record as published in the solutions research file.", period: "As of the record's sources", claim, certainty, limitation, status: "draft", refs: [ref], version: VERSION, reviewRef: null }));

// ---------- SKOS mappings to external vocabularies (validity periods; candidate, never approved here) ----------
const IPCC = G.get("tx-ipcc-ar6-wg2-gloss"), AH = G.get("tx-ah-what-is-aa");
const MAP = [
  ["CS-C-000058", IPCC, "IPCC AR6 WGII Annex II: Glossary", "2022", "closeMatch", "The propensity or predisposition to be adversely affected", "Vulnerability: the glossary's definition is broader than heat; the local concept names its heat drivers."],
  ["CS-C-000008", IPCC, "IPCC AR6 WGII Annex II: Glossary", "2022", "closeMatch", "Urban heat island", "Same phenomenon; the local concept adds how it reaches people."],
  ["CS-C-000107", IPCC, "IPCC AR6 WGII Annex II: Glossary", "2022", "relatedMatch", "Residual risk", "Transferring residual risk is an action on what the glossary calls residual risk, not the risk itself."],
  ["CS-C-000122", IPCC, "IPCC AR6 WGII Annex II: Glossary", "2022", "broadMatch", "Early warning system", "The glossary's term covers every hazard; the local concept is the heat service."],
  ["CS-C-000238", IPCC, "IPCC AR6 WGII Annex II: Glossary", "2022", "closeMatch", "Maladaptation", "Draft concept under 6.0A.1; the mapping is a candidate with it."],
  ["CS-C-000136", AH, "Anticipation Hub: What is anticipatory action", "2026", "closeMatch", "acting ahead of a predicted hazardous event", "The checked page also says it is no substitute for other measures."]
];
const mappings = MAP.map(([concept, src, scheme, ver, match, term, reason]) => {
  if (!G.found(src.id, [term])) fail(`mapping term "${term}" was not found in ${src.id}`);
  return { id: `mapping:${concept}-${src.id}`, concept, externalScheme: scheme, externalVersion: ver, externalURI: src.url, match, reason, status: "draft", refs: [{ sourceId: src.id, locator: "term: " + term }], version: VERSION, reviewRef: null, validFrom: "2026-12-18", validTo: null };
});

// ---------- Phase 6.0A.1: framework registry, mappings, screening criteria ----------
const PROV = R("data/taxonomy/frameworks/india/icft-2026-12/provisions.json").provisions, P = new Map(PROV.map(p => [p.id, p]));
const loc = id => { const p = P.get(id) || fail("unknown provision " + id); return [p.section && `section ${p.section}`, p.printedPage != null && `printed page ${p.printedPage}`, p.pdfPage != null && `PDF page ${p.pdfPage}`].filter(Boolean).join(", ") || "press release"; };
const STCS = ["Power", "Mobility", "Buildings", "Agriculture, food and water security", "Hard-to-abate sectors (iron, steel and cement)"];
const frameworks = [
  { id: "icft-2026-12", title: "India's Climate Finance Taxonomy: Framework", jurisdiction: "IN", authority: "Department of Economic Affairs, Ministry of Finance, Government of India", published: "2026-12-17", version: "First version (framework)", effective: null,
    legalStatus: "voluntary guide", url: G.get("icft-fw-2026").url, sourceId: "icft-fw-2026", sectors: STCS,
    categories: [{ id: "tier-1", label: "Climate supportive, Tier 1", provision: "icft-p-tier1" }, { id: "tier-2", label: "Climate supportive, Tier 2", provision: "icft-p-tier2" },
      { id: "transition-supportive", label: "Transition supportive", provision: "icft-p-transition" }, { id: "enabling", label: "Enabling activities, including R&D", provision: "icft-p-enabling" }],
    annexStatus: "Sectoral annexes and technical screening criteria not published as read on 2026-12-18", reviewDue: null, revisionCycle: "Preferably once in three years (section 8.1(iii))",
    supersedes: ["icft-draft-2025-05"], supersededBy: null, currentStatus: "current", verification: G.passed("icft-fw-2026") ? "content check passed" : "content check not passed", checked: CHECKED,
    notes: ["A voluntary guide (section 6.15); it classifies activities, not projects, and Common Shade never states a project's classification.", "Heat appears in the text only as 'waste heat recovery'.", "NIC and ISIC are named without a version (section 6.4); codes here are read from NIC-2025 and ISIC Rev. 5 and the version is always stated."] },
  { id: "icft-draft-2025-05", title: "Draft Framework of India's Climate Finance Taxonomy (May 2025)", jurisdiction: "IN", authority: "Department of Economic Affairs, Ministry of Finance, Government of India", published: null, version: "Draft for consultation, May 2025", effective: null,
    legalStatus: "draft for consultation", url: G.get("icft-draft-2025").url, sourceId: "icft-draft-2025", sectors: [], categories: [], annexStatus: "Not applicable: superseded draft", reviewDue: null,
    supersedes: [], supersededBy: "icft-2026-12", currentStatus: "superseded", verification: G.passed("icft-draft-2025") ? "content check passed" : "content check not passed", checked: CHECKED,
    notes: ["Kept only to record what changed; never used for a current mapping. Its exact publication day was not read."] }
];
const FPRED = [
  ["hasPotentialFrameworkRelevance", "A concept or record touches a framework provision; no classification follows."],
  ["supportedByOfficialProvision", "A provision's own words support the concept's scope, partly or wholly."],
  ["requiresTechnicalScreening", "The framework leaves the answer to technical screening criteria not yet published."],
  ["hasEconomicActivity", "A project, implementer, supplier or beneficiary role links to an official NIC or ISIC code, version stated."],
  ["subjectToSafeguard", "A record is read against an official DNSH objective or a Common Shade safeguard, kept apart."],
  ["mayCreateMaladaptationRisk", "A measure could raise risk elsewhere, for others or later; a reading, not a finding."]
].map(([id, note]) => ({ id, note, from: ["concept", "record"], to: ["provision", "activity", "criterion"], decision: "D-0020", skos: false }));

// Framework mappings from the delta reconciliation: rows naming a concept and a framework relationship. A relatedMatch
// row stays a contextual reading here (the SKOS word is recorded in the interpretation, never an exactMatch).
const csv = t => { const rows = []; let row = [], f = "", q = false; for (let i = 0; i < t.length; i++) { const ch = t[i];
  if (q) { if (ch === '"') { if (t[i + 1] === '"') { f += '"'; i++; } else q = false; } else f += ch; }
  else if (ch === '"') q = true; else if (ch === ",") { row.push(f); f = ""; } else if (ch === "\n") { row.push(f); rows.push(row); row = []; f = ""; } else f += ch; }
  if (f || row.length) { row.push(f); rows.push(row); } const h = rows.shift(); return rows.filter(r => r.length > 1).map(r => Object.fromEntries(h.map((k, i) => [k, r[i]]))); };
const STATE = { contextual: "potentially relevant", partial: "apparent correspondence with framework principles", conditional: "conditional correspondence", none: "insufficient information", categorical: "potentially relevant", structural: "potentially relevant" };
const SIX = new Set(FPRED.map(p => p.id));
const fmaps = [];
for (const r of csv(fs.readFileSync(path.join(L.ROOT, CFT + "delta.csv"), "utf8"))) {
  const concepts = r.concepts.split(/\s+/).filter(Boolean), provs = r.provisions.split(/\s+/).filter(Boolean);
  if (!concepts.length || !provs.length || r.relationship === "none") continue;
  const rel = SIX.has(r.relationship) ? r.relationship : "hasPotentialFrameworkRelevance";
  const assessment = r.relationship === "mayCreateMaladaptationRisk" ? "potential significant harm" : r.relationship === "requiresTechnicalScreening" ? "sectoral guidance required" : STATE[r.degree] || "insufficient information";
  for (const concept of concepts) fmaps.push({ id: `fmap:icft-2026-12-d${String(r.row).padStart(2, "0")}-${concept}`, concept, framework: "icft-2026-12", frameworkVersion: frameworks[0].version, jurisdiction: "IN",
    activities: {}, provisions: provs.map(id => ({ id, locator: loc(id) })), relationship: rel, assessment, officialClassification: null,
    interpretation: (rel !== r.relationship ? `Vocabulary reading: ${r.relationship} (a contextual reading, never an equivalence). ` : "") + r.implications,
    conditions: r.required_amendment ? [r.required_amendment] : [], evidenceRequired: [], unresolved: r.evidence_limitations ? [r.evidence_limitations] : [],
    reviewerStatus: "not reviewed", reviewRef: null, lastReviewed: null, current: true, deltaClass: r.class });
}
// Screening criteria: the official committees (criteria not published as read), official DNSH, Common Shade safeguards.
const SG = R(CFT + "safeguards.json").safeguards;
const criteria = [
  ...STCS.map((s, i) => ({ id: `criteria:icft-stc-${i + 1}`, label: `${s}: technical screening criteria`, origin: "official", framework: "icft-2026-12", committee: s, provisions: ["icft-p-sectors", "icft-p-stc-tor"], status: "not published as read", checked: CHECKED,
    note: "The committee is named in the framework; its criteria were not in the documents read. Until they are, no activity in this sector carries a tier here." })),
  ...SG.map(g => g.provisions && g.provisions.length && /^official/i.test(g.origin)
    ? { id: "criteria:" + g.id, label: g.label, origin: "official", framework: "icft-2026-12", provisions: g.provisions, status: "not published as read", checked: CHECKED, note: g.note }
    : { id: "criteria:" + g.id, label: g.label, origin: "common-shade", status: "Common Shade safeguard", note: g.note })
];

// ---------- homonyms (the inventory's two, the framework's own use of "enabling", and "exposure" (D-0067)) ----------
const homonyms = { _meta: { what: "Terms with more than one sense. A lookup returns every sense and never picks one." }, terms: [
  { term: "trigger", senses: [{ concept: "CS-C-000170", sense: "Payment trigger: what releases money under a contract or plan" }, { concept: "CS-C-000171", sense: "Index trigger: a measured index crossing a contract threshold" }, { concept: "CS-C-000136", sense: "Anticipatory action: a forecast threshold that starts action before the hazard" }] },
  { term: "protection", senses: [{ concept: "CS-C-000126", sense: "Social and financial protection measure" }, { concept: "CS-C-000096", sense: "Protection mechanism: how a measure keeps heat from harming a person" }] },
  { term: "enabling", senses: [{ concept: "CS-C-000182", sense: "Enabling capability (Common Shade)" }, { framework: "icft-2026-12", sense: "Enabling activities, including R&D, in India's Climate Finance Taxonomy (a framework category, not a concept)" }] },
  // D-0067: the money sense has no term, so it is named and never matched
  { term: "exposure", senses: [{ concept: "CS-C-000028", sense: "Heat exposure: time a person spends in heat" }, { concept: "CS-C-000029", sense: "Exposure setting: the kind of place where people meet heat" }, { framework: "none", sense: "Financial exposure: money at risk in a portfolio or contract (no term here)" }] }
] };

// ---------- sources referenced anywhere ----------
for (const x of [...C, ...assignments, ...assertions, ...mappings]) for (const r of x.refs) addSource(r.sourceId);
for (const f of frameworks) addSource(f.sourceId);
for (const p of PROV) addSource(p.sourceId);
const sources = [...SRC.values()].sort((a, b) => a.id < b.id ? -1 : 1);

// ---------- write ----------
const by = k => (a, b) => a[k] < b[k] ? -1 : a[k] > b[k] ? 1 : 0;
write("config.json", { integration: false, version: VERSION, note: "The reversible switch. With integration: false no site builder reads data/taxonomy/ and every page is exactly as before. Turning it on is a Prompt 03 decision with its own review; nothing here publishes a concept." });
write("registry/ids.json", registry);
write("registry/approvals.json", approvals);
write("concepts/approved.json", { _meta: { what: "Approved concepts only (D-0013, D-0067 to D-0069, each bound to its content). The only concept input a public artefact may ever read." }, version: "0.1.0", concepts: approved });
write("candidates/concepts.json", { _meta: { what: "Draft, review and quarantined concepts. Kept physically apart from approved ones; never read by a public artefact." }, concepts: candidates });
write("sources.json", { _meta: { what: "Every source a taxonomy record cites: staged batches (with their content check) and named site files." }, sources });
write("entities.json", { _meta: { what: "Records outside the vocabulary that tags and relationships attach to. Ids are <collection>:<original id>; the original records are untouched." }, entities: entities.sort(by("id")) });
write("assignments/slice.json", { _meta: { what: "Explicit tags for the Prompt 02 slice. Drafts; inferred ancestors are computed, never stored." }, records: assignments });
write("assertions/slice.json", { _meta: { what: "Relationships for the Prompt 02 slice, with the kit's predicate signatures. Drafts." }, records: assertions });
write("mappings/external.json", { _meta: { what: "Candidate SKOS mappings to external vocabularies whose terms passed the source check. Each has a validity period so a later change keeps the history." }, records: mappings });
write("frameworks/registry.json", { _meta: { what: "External financial frameworks, by jurisdiction and version. A framework is never a Common Shade dimension." }, frameworks });
write("frameworks/predicates.json", { _meta: { what: "The six framework relationships (D-0020), apart from the kit's eighteen graph predicates. None is a SKOS equivalence." }, predicates: FPRED });
write("framework-mappings/india-icft-2026-12.json", { _meta: { what: "How Common Shade concepts sit against India's Climate Finance Taxonomy, from the 6.0A.1 delta. Contextual readings, not classifications: officialClassification stays null and nothing here says a project is approved, certified, compliant, eligible, guaranteed or verified." }, records: fmaps.sort(by("id")) });
write("screening-criteria/india-icft-2026-12.json", { _meta: { what: "Official screening (sectoral criteria not published as read; DNSH on other climate objectives) kept apart from Common Shade safeguards." }, records: criteria });
write("homonyms.json", homonyms);
write("predicates.json", { _meta: { what: "The kit's eighteen predicates, copied unchanged from data/schema/taxonomy/kit/predicates.json." }, predicates: R("data/schema/taxonomy/kit/predicates.json") });
console.log(`taxonomy: ${approved.length} approved, ${candidates.length} candidates, ${sources.length} sources, ${entities.length} entities, ${assignments.length} tags, ${assertions.length} relationships, ${mappings.length} mappings, ${frameworks.length} frameworks, ${fmaps.length} framework mappings, ${criteria.length} criteria -> ${path.relative(L.ROOT, OUT) || "."}`);
