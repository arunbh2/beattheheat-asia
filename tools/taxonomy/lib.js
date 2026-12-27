// Common Shade heat taxonomy (Phase 6.0, Prompt 02): shared rules for the registries in data/taxonomy/.
// No dependencies. Three layers:
//   1. schema(): a small JSON Schema (2020-12) interpreter for the keywords the taxonomy schemas use, so the files in
//      data/schema/taxonomy/ are what is enforced, not a paraphrase of them;
//   2. explicit cross-record rules (validateAll) the schemas cannot express: joins, approvals, lifecycle, graph shape,
//      framework integrity (Phase 6.0A.1);
//   3. lifecycle and lookup helpers (registry events, merge redirects, split choices, homonyms, aliases, unknowns).
// Every failure names the record and the rule, and says what to fix.
"use strict";
const fs = require("fs"), path = require("path"), crypto = require("crypto");
const ROOT = path.join(__dirname, "..", "..");
const DATA = path.join(ROOT, "data", "taxonomy");
const SCHEMA = path.join(ROOT, "data", "schema", "taxonomy");
const readJSON = p => JSON.parse(fs.readFileSync(p, "utf8"));

// ---------- identity ----------
// Concept URIs sit under the published namespace (data/site/origin.json, "identifiers"), in the proposed public root /evidence/heat-taxonomy/ with a trailing
// slash, matching the site's folder-and-index.html pages. Machine id, URI path segment and (future) page folder agree.
const ORIGIN = require("../site-origin.js").ID;   // the namespace of published ids; it stays when the site moves (docs/site-origin.md)
const ROOT_PATH = "/evidence/heat-taxonomy/";
const conceptUri = id => `${ORIGIN}${ROOT_PATH}concept/${id}/`;
const CONCEPT_ID = /^CS-C-[0-9]{6}$/;
// Typed, collection-qualified ids: "<collection>:<original id>". Concepts keep the kit's bare CS-C form.
const COLLECTIONS = ["solution", "insurance-product", "funding-programme", "study", "place", "source", "assignment", "mapping", "assertion",
  "framework", "provision", "fmap", "safeguard", "criteria", "nic-2025", "isic-rev5", "illustrative", "site",
  // D-0062: a documented, pre-established protocol or plan that an institution activates (an Early Action Protocol)
  "instruments",
  // Phase 6.2A: every content collection classify.js reads (tools/taxonomy/collections.js), so a cohort decision can bind its records
  ...require("./collections.js").COLLECTIONS.map(c => c.name)];
const collectionOf = id => CONCEPT_ID.test(id) ? "concept" : String(id).split(":")[0];
// dimension -> the kind the kit's predicate signatures use (kit scripts/check-graph.cjs, same order)
const KINDS = "hazard measure setting population driver consequence system mechanism intervention timing role finance method outcome status context".split(" ");
const kindOf = dim => KINDS[+String(dim).slice(1) - 1];

const sha = s => crypto.createHash("sha256").update(s).digest("hex");
// The same fingerprint research/2026-12/heat-taxonomy/build.js binds an approval to.
const contentHash = r => sha(JSON.stringify([r.dimension, r.label, r.definition, r.include, r.exclude, r.example, r.nearMiss, r.aliases, r.broader, r.related, r.refs]));
// a relationship (assertion) is bound by every field that carries meaning, so a changed claim, limit or source is held
// an activation's own fields (D-0062) join the fingerprint only when present, so every earlier statement keeps its hash
const statementHash = r => sha(JSON.stringify([r.subject, r.predicate, r.object, r.scope, r.period, r.claim, r.certainty, r.limitation, r.refs, r.reviewRef].concat(r.activation ? [stable(r.activation)] : [])));
const stable = v => Array.isArray(v) ? v.map(stable) : v && typeof v === "object" ? Object.fromEntries(Object.keys(v).sort().map(k => [k, stable(v[k])])) : v;
const ser = v => JSON.stringify(v, null, 1) + "\n";

// ---------- 1. JSON Schema subset ----------
function schema(s, v, at = "$", root = s, out = []) {
  if (s === true || s == null) return out;
  if (s.$ref) { const p = s.$ref.replace(/^#\//, "").split("/"); return schema(p.reduce((o, k) => o[k], root), v, at, root, out); }
  const type = v === null ? "null" : Array.isArray(v) ? "array" : Number.isInteger(v) ? "integer" : typeof v;
  if (s.type) { const ts = [].concat(s.type); if (!ts.includes(type) && !(type === "integer" && ts.includes("number"))) { out.push(`${at}: expected ${ts.join(" or ")}, got ${type}`); return out; } }
  if ("const" in s && JSON.stringify(v) !== JSON.stringify(s.const)) out.push(`${at}: must be ${JSON.stringify(s.const)}`);
  if (s.enum && !s.enum.some(e => JSON.stringify(e) === JSON.stringify(v))) out.push(`${at}: ${JSON.stringify(v)} is not one of ${s.enum.join(", ")}`);
  if (type === "string") {
    if (s.minLength != null && v.length < s.minLength) out.push(`${at}: shorter than ${s.minLength}`);
    if (s.pattern && !new RegExp(s.pattern, "u").test(v)) out.push(`${at}: does not match ${s.pattern}`);
    if (s.format === "uri" && !/^https?:\/\/\S+$/.test(v)) out.push(`${at}: not an http(s) URI`);
    if (s.format === "date" && !(/^\d{4}-\d{2}-\d{2}$/.test(v) && !isNaN(Date.parse(v + "T00:00:00Z")))) out.push(`${at}: not a date (YYYY-MM-DD)`);
  }
  if (type === "array") {
    if (s.minItems != null && v.length < s.minItems) out.push(`${at}: fewer than ${s.minItems} items`);
    if (s.uniqueItems && new Set(v.map(x => JSON.stringify(stable(x)))).size !== v.length) out.push(`${at}: items repeat`);
    if (s.items) v.forEach((x, i) => schema(s.items, x, `${at}[${i}]`, root, out));
  }
  if (type === "object") {
    for (const k of s.required || []) if (!(k in v)) out.push(`${at}: missing ${k}`);
    const props = s.properties || {};
    for (const [k, x] of Object.entries(v)) {
      if (props[k]) schema(props[k], x, `${at}.${k}`, root, out);
      else if (s.additionalProperties === false) out.push(`${at}: unexpected field ${k}`);
      else if (typeof s.additionalProperties === "object") schema(s.additionalProperties, x, `${at}.${k}`, root, out);
    }
  }
  if (s.allOf) s.allOf.forEach(x => schema(x, v, at, root, out));
  if (s.anyOf && !s.anyOf.some(x => !schema(x, v, at, root, []).length)) out.push(`${at}: matches none of the allowed shapes`);
  if (s.not && !schema(s.not, v, at, root, []).length) out.push(`${at}: matches a forbidden shape`);
  if (s.if && !schema(s.if, v, at, root, []).length && s.then) schema(s.then, v, at, root, out);
  else if (s.if && s.else && schema(s.if, v, at, root, []).length) schema(s.else, v, at, root, out);
  return out;
}
const SCHEMAS = {};
const loadSchema = name => SCHEMAS[name] ??= readJSON(path.join(SCHEMA, name + ".schema.json"));
const check = (name, v, at) => schema(loadSchema(name), v, at);

// ---------- 2. load everything ----------
function load(dir = DATA) {
  const r = p => { const f = path.join(dir, p); return fs.existsSync(f) ? readJSON(f) : null; };
  const list = sub => fs.existsSync(path.join(dir, sub)) ? fs.readdirSync(path.join(dir, sub)).filter(f => f.endsWith(".json")).sort().flatMap(f => r(path.join(sub, f)).records || []) : [];
  return {
    dir, config: r("config.json"), registry: r("registry/ids.json"), approvals: r("registry/approvals.json"),
    approved: (r("concepts/approved.json") || {}).concepts || [], candidates: (r("candidates/concepts.json") || {}).concepts || [],
    sources: ((r("sources.json") || {}).sources || []).concat(fs.existsSync(path.join(dir, "entities")) ? fs.readdirSync(path.join(dir, "entities")).filter(f => f.endsWith(".json")).sort().flatMap(f => r(path.join("entities", f)).sources || []) : []), entities: ((r("entities.json") || {}).entities || []).concat(fs.existsSync(path.join(dir, "entities")) ? fs.readdirSync(path.join(dir, "entities")).filter(f => f.endsWith(".json")).sort().flatMap(f => r(path.join("entities", f)).entities || []) : []),
    mappings: list("mappings"), assignments: list("assignments"), assertions: list("assertions"),
    frameworks: (r("frameworks/registry.json") || {}).frameworks || [], frameworkPredicates: (r("frameworks/predicates.json") || {}).predicates || [],
    provisions: fs.existsSync(path.join(dir, "frameworks/india")) ? fs.readdirSync(path.join(dir, "frameworks/india")).flatMap(v => (r(`frameworks/india/${v}/provisions.json`) || {}).provisions || []) : [],
    fmaps: list("framework-mappings"), activities: (r("economic-activities/classifications.json") || {}).entries || [],
    criteria: list("screening-criteria"), homonyms: (r("homonyms.json") || {}).terms || [], predicates: ((r("predicates.json") || {}).predicates || []).concat((r("predicates-ext.json") || {}).predicates || [])
  };
}

// ---------- 3. cross-record rules ----------
const STATES = ["potentially relevant", "apparent correspondence with framework principles", "conditional correspondence", "further evidence required",
  "sectoral guidance required", "potential significant harm", "insufficient information", "outside assessed scope"];
// Words a record may never say about a project (D-0018). Checked in every string of a framework mapping or case.
const FORBIDDEN = /\b(government[- ]approved|officially certified|taxonomy[- ]compliant|is eligible|are eligible|guaranteed to receive|independently verified)\b/i;

function validateAll(T, opts = {}) {
  const E = [], err = (rule, id, msg) => E.push(`${rule} | ${id} | ${msg}`), warn = (rule, id, msg) => opts.warnings && opts.warnings.push(`${rule} | ${id} | ${msg}`);
  const all = [...T.approved, ...T.candidates];
  const byId = new Map();
  for (const c of all) { if (byId.has(c.id)) err("unique", c.id, "concept id appears twice (approved and candidate files are disjoint)"); byId.set(c.id, c); }
  const pub = new Set(T.approved.map(c => c.id));
  const reg = new Map((T.registry?.ids || []).map(x => [x.id, x]));
  const sourceIds = new Set(T.sources.map(s => s.id));
  const seen = new Set(), claim = (id, what) => { if (!id) err("unique", "?", `${what} without id`); else if (seen.has(id)) err("unique", id, `${what} id is not unique across registries`); else seen.add(id); };
  const refs = (rec, what) => {
    if (!Array.isArray(rec.refs) || !rec.refs.length) return err("locator", rec.id, `${what} has no reference`);
    for (const x of rec.refs) {
      if (!sourceIds.has(x.sourceId)) err("source", rec.id, `${what} cites ${x.sourceId}, which is not in sources.json`);
      if (!String(x.locator || "").trim()) err("locator", rec.id, `${what} reference to ${x.sourceId} has no locator`);
    }
  };
  // registry: append-only, tombstones, dimension stored apart
  for (const x of T.registry?.ids || []) {
    for (const e of check("registry-entry", x, x.id)) err("schema", x.id, e);
    if (x.uri !== conceptUri(x.id)) err("uri", x.id, `uri must be ${conceptUri(x.id)}`);
    if (x.state === "active" && !byId.has(x.id)) err("registry", x.id, "active id has no concept record");
    if (x.state === "retired" && !x.successors.length && !x.tombstoneReason) err("registry", x.id, "a tombstone names its successors or a reason");
    for (const s of x.successors) if (!reg.has(s) || reg.get(s).state !== "active") err("successor", x.id, `successor ${s} is not an active id`);
  }
  for (const id of byId.keys()) if (!reg.has(id)) err("registry", id, "concept id was never allocated in registry/ids.json");
  if (T.registry && T.registry.next <= Math.max(0, ...[...reg.keys()].map(i => +i.slice(5)))) err("registry", "next", "next id is not above every allocated id");
  // concepts
  for (const c of all) {
    claim(c.id, "concept");
    for (const e of check("concept", c, c.id)) err("schema", c.id, e);
    refs(c, "concept");
    const r = reg.get(c.id);
    if (r && r.dimension !== c.dimension) err("dimension", c.id, `record says ${c.dimension}, registry says ${r.dimension}`);
    if (c.status === "approved") {
      const a = T.approvals?.concepts?.[c.id], d = a && T.approvals.decisions[a.decision];
      if (!a || !d) err("approval", c.id, "approved without a recorded decision in registry/approvals.json (a string alone never approves)");
      else { if (a.decision !== c.reviewRef) err("approval", c.id, `reviewRef ${c.reviewRef} differs from the recorded decision ${a.decision}`); if (a.hash !== contentHash(c)) err("approval", c.id, "content changed since approval; return it to draft"); }
      if (!pub.has(c.id)) err("separation", c.id, "approved concept is missing from concepts/approved.json");
    } else if (pub.has(c.id)) err("separation", c.id, `a ${c.status} concept is in the public input; move it to candidates/`);
    if (c.status === "retired" && !c.replacedBy.length && !reg.get(c.id)?.tombstoneReason) err("successor", c.id, "retired without a successor or reason");
    for (const k of ["broader", "related", "replacedBy"]) for (const o of c[k]) {
      if (o === c.id) err("self-link", c.id, `${k} points to itself`);
      const t = byId.get(o);
      if (!t) { err("join", c.id, `${k} target ${o} does not exist`); continue; }
      if (k !== "replacedBy" && c.status !== "retired" && t.status === "retired") err("deprecated", c.id, `${k} target ${o} is retired; point to its successor`);
      if (k === "broader" && t.dimension !== c.dimension) err("broader", c.id, `broader ${o} is in another dimension`);
      if (k === "replacedBy" && t.status === "retired") err("successor", c.id, `successor ${o} is itself retired`);
    }
    const both = c.broader.filter(o => c.related.includes(o)); if (both.length) err("mixed", c.id, `${both.join(", ")} is both broader and related`);
    const lang = c.labels || {}; for (const [l, v] of Object.entries(lang)) { if (!/^[a-z]{2,3}(-[A-Za-z0-9]{2,8})*$/.test(l)) err("language", c.id, `bad language tag ${l}`); if (!String(v).trim()) err("language", c.id, `empty ${l} label`); }
    // An approved concept may point at a draft (approval is hash-bound, so the link cannot be cut without a new decision).
    // That is a warning, and publicView() drops the link, so no public artefact ever names an unapproved concept.
    if (pub.has(c.id)) for (const o of [...c.broader, ...c.related]) if (!pub.has(o) && byId.has(o)) warn("pending-link", c.id, `links to unapproved ${o}; publicView() leaves the link out until ${o} is approved`);
  }
  // broader cycles (declared hierarchy only); related may cycle (feedback is legitimate there)
  const visiting = new Set(), done = new Set();
  const walk = id => { if (done.has(id)) return; if (visiting.has(id)) { err("cycle", id, "broader hierarchy has a cycle"); return; } visiting.add(id); for (const o of byId.get(id)?.broader || []) if (byId.has(o)) walk(o); visiting.delete(id); done.add(id); };
  for (const id of byId.keys()) walk(id);
  for (const c of all) { const anc = ancestors(byId, c.id); for (const o of c.related) if (anc.has(o) || ancestors(byId, o).has(c.id)) err("mixed", c.id, `related ${o} is also an ancestor or descendant`); }
  // sources and entities
  for (const s of T.sources) { claim(s.id, "source"); for (const e of check("source", s, s.id)) err("schema", s.id, e); }
  const ents = new Map();
  for (const e of T.entities) { claim(e.id, "entity"); for (const x of check("entity", e, e.id)) err("schema", e.id, x); if (collectionOf(e.id) !== e.collection) err("typed-id", e.id, `id prefix must be its collection ${e.collection}`); if (e.originalId && !e.id.endsWith(":" + e.originalId)) err("original-id", e.id, "id must end with the original record id"); ents.set(e.id, e); }
  const kindOfNode = id => byId.has(id) ? kindOf(byId.get(id).dimension) : ents.get(id)?.type;
  // assignments: explicit tags only; transitive expansion is never stored
  const pairs = new Set();
  for (const a of T.assignments) {
    claim(a.id, "assignment"); for (const e of check("assignment", a, a.id)) err("schema", a.id, e); refs(a, "assignment");
    if (!ents.has(a.record)) err("orphan", a.id, `record ${a.record} is not in entities.json`);
    const c = byId.get(a.concept); if (!c) err("join", a.id, `concept ${a.concept} does not exist`); else if (c.status === "retired") err("deprecated", a.id, `concept ${a.concept} is retired; use its successor or queue for review`);
    const key = [a.record, a.concept, a.field].join("|"); if (pairs.has(key)) err("duplicate", a.id, "the same record, concept and field are tagged twice"); pairs.add(key);
    if (a.status === "approved") { const why = require("./assign-61.js").check(a, T, T.approvals || {}, null); if (why) err("approval", a.id, `an approved assignment must rest on a bound decision: ${why}`); }
    if (a.expanded) err("expansion", a.id, "inferred ancestors are computed (expand()), never stored as tags");
  }
  // assertions (relationships): predicate signature from the kit
  const P = new Map(T.predicates.map(p => [p.id, p]));
  for (const r of T.assertions) {
    claim(r.id, "assertion"); for (const e of check("relationship", r, r.id)) err("schema", r.id, e); refs(r, "assertion");
    const p = P.get(r.predicate); if (!p) { err("predicate", r.id, `unknown predicate ${r.predicate}`); continue; }
    if (r.subject === r.object) err("self-link", r.id, "subject and object are the same");
    const ks = kindOfNode(r.subject), ko = kindOfNode(r.object);
    if (!p.from.includes(ks) || !p.to.includes(ko)) err("signature", r.id, `${r.predicate} takes ${p.from.join("/")} -> ${p.to.join("/")}, got ${ks} -> ${ko}`);
    for (const n of [r.subject, r.object]) if (byId.get(n)?.status === "retired") err("deprecated", r.id, `${n} is retired`);
    // D-0062: an activation's timing is a timing term (T10) kept beside the event, never the thing activated
    if (r.activation && r.activation.timing && !(byId.has(r.activation.timing) && kindOf(byId.get(r.activation.timing).dimension) === "timing")) err("activation", r.id, `activation timing ${r.activation.timing} is not a timing term (T10)`);
    if (r.predicate === "activates") for (const x of require("./graph-schema-62a.js").activationRules({ claim: r.claim, limitation: r.limitation, activation: r.activation, facetOf: id => byId.get(id)?.dimension || null })) err("activation", r.id, x);
  }
  // SKOS mappings with validity periods
  for (const m of T.mappings) {
    claim(m.id, "mapping"); for (const e of check("mapping", m, m.id)) err("schema", m.id, e); refs(m, "mapping");
    if (!byId.has(m.concept)) err("join", m.id, `concept ${m.concept} does not exist`);
    if (m.validTo && m.validFrom && m.validTo < m.validFrom) err("dates", m.id, "validTo is before validFrom");
    if (!m.validTo && byId.get(m.concept)?.status === "retired") err("deprecated", m.id, "a current mapping on a retired concept; close it with validTo");
    // A financial framework is not a vocabulary: a contextual assessment is never written as a SKOS equivalence (6.0A.1).
    if (T.frameworks.some(f => f.url === m.externalURI || f.title === m.externalScheme)) err("equivalence", m.id, "framework categories are linked through framework-mappings/ with a framework relationship, never as a SKOS match");
  }
  // ---------- Phase 6.0A.1: frameworks, activities, framework mappings, criteria ----------
  const FW = new Map(), FP = new Map(T.frameworkPredicates.map(p => [p.id, p])), PROV = new Map(T.provisions.map(p => [p.id, p])), ACT = new Map(T.activities.map(a => [a.id, a]));
  for (const f of T.frameworks) { claim(f.id, "framework"); for (const e of check("framework", f, f.id)) err("schema", f.id, e); FW.set(f.id, f); if (!sourceIds.has(f.sourceId)) err("source", f.id, `framework source ${f.sourceId} is not in sources.json`); }
  for (const f of T.frameworks) for (const s of f.supersedes) { const o = FW.get(s); if (!o) err("join", f.id, `supersedes unknown ${s}`); else if (o.currentStatus !== "superseded") err("superseded", s, `superseded by ${f.id} but marked ${o.currentStatus}`); }
  for (const a of T.activities) { claim(a.id, "activity"); for (const e of check("economic-activity", a, a.id)) err("schema", a.id, e); }
  for (const p of T.provisions) { claim("provision:" + p.id, "provision"); if (!FW.has(p.framework)) err("join", p.id, `provision names unknown framework ${p.framework}`); if (!p.pdfPage && p.kind === "framework text") err("locator", p.id, "framework provision without a PDF page"); }
  const gate = opts.found || (() => true);
  for (const m of T.fmaps) {
    claim(m.id, "framework mapping"); for (const e of check("framework-mapping", m, m.id)) err("schema", m.id, e);
    const f = FW.get(m.framework);
    if (!f) err("join", m.id, `framework ${m.framework} does not exist`);
    else {
      if (f.version !== m.frameworkVersion) err("version", m.id, `framework version ${m.frameworkVersion} differs from the registry's ${f.version}`);
      if (f.currentStatus === "superseded" && m.current) err("superseded", m.id, `current mapping to superseded framework ${f.id}; map to its successor`);
      if (m.jurisdiction !== f.jurisdiction) err("jurisdiction", m.id, `mapping for ${m.jurisdiction} cannot use ${f.id} (${f.jurisdiction})`);
    }
    if (!byId.has(m.concept)) err("join", m.id, `concept ${m.concept} does not exist`);
    if (!FP.has(m.relationship)) err("predicate", m.id, `unknown framework relationship ${m.relationship}`);
    for (const p of m.provisions) {
      const pr = PROV.get(p.id);
      if (!pr) { err("join", m.id, `provision ${p.id} does not exist`); continue; }
      if (pr.framework !== m.framework) err("join", m.id, `provision ${p.id} belongs to ${pr.framework}`);
      if (!String(p.locator || "").trim()) err("locator", m.id, `provision ${p.id} has no locator`);
      if (!gate(pr.sourceId, [pr.term])) err("unverified", m.id, `provision ${p.id} rests on words the source check did not find`);
    }
    for (const a of Object.values(m.activities || {}).flat()) if (!ACT.has(a)) err("activity", m.id, `activity code ${a} is not in the official files read`);
    if (m.officialClassification !== null) err("official", m.id, "officialClassification stays null unless a checked official annex classifies the activity");
    if (!STATES.includes(m.assessment)) err("state", m.id, `assessment must be one of the eight analytical states`);
    if (FORBIDDEN.test(JSON.stringify(m))) err("integrity", m.id, "a mapping never says approved, certified, compliant, eligible, guaranteed or verified");
    if (m.reviewerStatus === "approved" && !(T.approvals?.decisions || {})[m.reviewRef]) err("approval", m.id, "approved without a recorded decision");
  }
  for (const c of T.criteria) {
    claim(c.id, "criteria"); for (const e of check("screening-criterion", c, c.id)) err("schema", c.id, e);
    if (c.origin === "official" && !(c.provisions || []).length) err("origin", c.id, "an official criterion names its provision");
    if (c.origin === "official") for (const p of c.provisions) if (!PROV.has(p)) err("join", c.id, `provision ${p} does not exist`);
    if (c.origin === "common-shade" && /government|mandat|required by/i.test(c.label + " " + (c.note || ""))) err("origin", c.id, "a Common Shade safeguard is never described as a government requirement");
    if (c.framework && !FW.has(c.framework)) err("join", c.id, `framework ${c.framework} does not exist`);
  }
  // homonyms: every sense points at something real
  for (const h of T.homonyms) for (const s of h.senses) if (s.concept && !byId.has(s.concept)) err("join", "homonym:" + h.term, `sense names unknown ${s.concept}`);
  return E;
}
function ancestors(byId, id, out = new Set()) { for (const o of byId.get(id)?.broader || []) if (!out.has(o)) { out.add(o); ancestors(byId, o, out); } return out; }

// publicView(): what a public artefact may read. Approved concepts only, with links to anything unapproved left out.
function publicView(T) {
  const pub = new Set(T.approved.map(c => c.id));
  return T.approved.filter(c => c.status === "approved").map(c => ({ ...c, broader: c.broader.filter(o => pub.has(o)), related: c.related.filter(o => pub.has(o)), replacedBy: c.replacedBy.filter(o => pub.has(o)) }));
}

// ---------- 4. lifecycle (pure functions over a registry and its concepts; callers write the result) ----------
const today = () => new Date().toISOString().slice(0, 10);
function allocate(reg, key, dimension, decision, date = today()) {
  const id = "CS-C-" + String(reg.next).padStart(6, "0");
  reg.next++; reg.ids.push({ id, key, dimension, state: "active", successors: [], uri: conceptUri(id), events: [{ date, kind: "created", decision }] });
  return id;
}
const entry = (reg, id) => { const e = reg.ids.find(x => x.id === id); if (!e) throw new Error("unknown id " + id); return e; };
function relabel(reg, concepts, id, label, decision, date = today()) { const c = concepts.find(x => x.id === id); entry(reg, id).events.push({ date, kind: "label", from: c.label, to: label, decision }); c.label = label; c.status = "draft"; c.reviewRef = null; }
function move(reg, concepts, id, dimension, decision, date = today()) { const c = concepts.find(x => x.id === id), e = entry(reg, id); e.events.push({ date, kind: "dimension", from: e.dimension, to: dimension, decision }); e.dimension = dimension; c.dimension = dimension; c.broader = []; c.status = "draft"; c.reviewRef = null; }
function merge(reg, concepts, from, into, decision, date = today()) {
  const e = entry(reg, from); e.state = "retired"; e.successors = [into]; e.events.push({ date, kind: "merge", to: [into], decision });
  const c = concepts.find(x => x.id === from); c.status = "retired"; c.replacedBy = [into]; c.reviewRef = decision;
}
function split(reg, concepts, from, into, decision, date = today()) {
  if (into.length < 2) throw new Error("a split needs at least two successors");
  const e = entry(reg, from); e.state = "retired"; e.successors = [...into]; e.events.push({ date, kind: "split", to: [...into], decision });
  const c = concepts.find(x => x.id === from); c.status = "retired"; c.replacedBy = [...into]; c.reviewRef = decision;
}
// resolve(): an active id is itself; a merged id redirects to its one successor; a split id returns a choice, never a pick.
function resolve(reg, id) {
  const e = reg.ids.find(x => x.id === id); if (!e) return { state: "unknown", id };
  if (e.state === "active") return { state: "active", id };
  if (e.successors.length === 1) { const r = resolve(reg, e.successors[0]); return { ...r, redirectedFrom: id }; }
  return { state: "choice", id, choices: e.successors.map(s => resolve(reg, s).id), note: "split: a person chooses; assignments are queued for review" };
}
// What happens to assignments when their concept is retired: merges are rewritten, splits are queued, never picked.
function reconcileAssignments(reg, assignments) {
  const kept = [], queue = [];
  for (const a of assignments) {
    const r = resolve(reg, a.concept);
    if (r.state === "active" && !r.redirectedFrom) kept.push(a);
    else if (r.state === "active") kept.push({ ...a, concept: r.id, reason: a.reason + ` (moved from ${a.concept}, merged)`, status: "review" });
    else queue.push({ assignment: a.id, from: a.concept, choices: r.choices || [], state: "needs a person's choice" });
  }
  return { kept, queue };
}
// expand(): transitive closure over the declared broader hierarchy only, kept apart from explicit tags.
function expand(concepts, ids) { const byId = new Map(concepts.map(c => [c.id, c])); const out = new Set(); for (const id of ids) for (const a of ancestors(byId, id)) if (!ids.includes(a)) out.add(a); return [...out].sort(); }
// lookup(): label, alias and homonym aware; never guesses.
function lookup(T, term) {
  const t = String(term).trim().toLowerCase();
  const h = T.homonyms.find(x => x.term.toLowerCase() === t);
  if (h) return { state: "homonym", term, senses: h.senses };
  const hits = [...T.approved, ...T.candidates].filter(c => c.status !== "retired" && [c.label, ...c.aliases].some(a => a.toLowerCase() === t));
  if (hits.length === 1) return { state: hits[0].label.toLowerCase() === t ? "label" : "alias", concept: hits[0].id, status: hits[0].status };
  if (hits.length > 1) return { state: "homonym", term, senses: hits.map(c => ({ concept: c.id, sense: c.label })) };
  return { state: "unknown", term, note: "Not in the vocabulary. Recorded as not assessed; never mapped to the nearest concept." };
}

// ---------- 5. kit interchange (the crosswalk): repo records carry fields the kit contracts do not ----------
const KIT_FIELDS = {
  concept: ["id", "dimension", "label", "definition", "include", "exclude", "example", "nearMiss", "aliases", "broader", "related", "replacedBy", "status", "refs", "version", "reviewRef"],
  mapping: ["id", "concept", "externalScheme", "externalVersion", "externalURI", "match", "reason", "status", "refs", "version", "reviewRef"],
  assignment: ["id", "record", "concept", "field", "method", "reason", "status", "refs", "version", "reviewRef"],
  relationship: ["id", "subject", "predicate", "object", "scope", "period", "claim", "certainty", "limitation", "status", "refs", "version", "reviewRef"]
};
const toKit = (kind, r) => Object.fromEntries(KIT_FIELDS[kind].map(k => [k, r[k]]));
const extras = (kind, r) => Object.fromEntries(Object.entries(r).filter(([k]) => !KIT_FIELDS[kind].includes(k)));
const fromKit = (kind, k, x) => { const o = { ...k, ...x }; return Object.fromEntries(Object.keys(o).sort((a, b) => order(kind, a) - order(kind, b)).map(f => [f, o[f]])); };
const order = (kind, f) => { const i = KIT_FIELDS[kind].indexOf(f); return i < 0 ? 100 : i; };

module.exports = { ROOT, DATA, SCHEMA, ORIGIN, ROOT_PATH, conceptUri, CONCEPT_ID, COLLECTIONS, collectionOf, KINDS, kindOf, sha, contentHash, statementHash, stable, ser, readJSON,
  schema, check, loadSchema, load, validateAll, publicView, STATES, FORBIDDEN, allocate, relabel, move, merge, split, resolve, reconcileAssignments, expand, lookup,
  KIT_FIELDS, toKit, extras, fromKit, ancestors };
