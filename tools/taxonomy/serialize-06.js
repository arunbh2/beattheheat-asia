// Prompt 06 serializers, prepared ahead of Gate 05 (proposed D-0051). PRIVATE OUTPUT ONLY.
//
// Writes one approved-only snapshot of the heat taxonomy in six real formats, side by side, so that a later release
// can be checked for parity before anyone decides to publish it:
//   UTF-8 CSV tables with keys, canonical JSON, JSON-LD (SKOS), SKOS/RDF Turtle, an .xlsx workbook with a data
//   dictionary and linked sheets (written with the project's own ZIP code, no library), a manifest with SHA-256
//   hashes, a draft citation, a draft changelog and a draft read-me.
//
// What it never does: publish, write into a served folder, set a release date, invent a version, record an approval,
// add a draft or candidate, or fill the assignment and assertion tables with anything that is not approved. Today
// the real snapshot has 232 concepts and empty assignment and assertion tables (with their schemas). The fictional
// fixtures (tools/taxonomy/fixtures-06/, ids FX-, addresses under example.org) exist only to exercise the formats.
//
//   node tools/taxonomy/serialize-06.js                 real snapshot -> research/taxonomy-preview/p06/real/ (git-ignored)
//   node tools/taxonomy/serialize-06.js --fiction       fictional fixtures -> research/taxonomy-preview/p06/fiction/
//   node tools/taxonomy/serialize-06.js --check         both, in memory, with every check; prints the results
//   --out <dir>                                         another folder outside the served site
"use strict";
const fs = require("fs"), path = require("path"), crypto = require("crypto"), cp = require("child_process");
const L = require("./lib.js");
const EX = require("../../fund/heat-finance-lab/c2c-export.js");   // the project's own ZIP writer

const VERSION = "0.1.0";
const DEFAULT_OUT = path.join(L.ROOT, "research", "taxonomy-preview", "p06");
const FIXTURE = path.join(__dirname, "fixtures-06", "fiction.json");
const NS = { skos: "http://www.w3.org/2004/02/skos/core#", rdf: "http://www.w3.org/1999/02/22-rdf-syntax-ns#", dct: "http://purl.org/dc/terms/", prov: "http://www.w3.org/ns/prov#", xsd: "http://www.w3.org/2001/XMLSchema#" };
const MAPPING_PREDICATES = new Set(["exactMatch", "closeMatch", "broadMatch", "narrowMatch", "relatedMatch"]);
const FACETS = require("./experience/words.js").FACETS;

const sha = b => crypto.createHash("sha256").update(b).digest("hex");
// canonical JSON: keys sorted at every level, no insignificant whitespace, UTF-8, one final newline
const canon = v => Array.isArray(v) ? "[" + v.map(canon).join(",") + "]"
  : v && typeof v === "object" ? "{" + Object.keys(v).sort().filter(k => v[k] !== undefined).map(k => JSON.stringify(k) + ":" + canon(v[k])).join(",") + "}"
  : JSON.stringify(v === undefined ? null : v);
const byId = (a, b) => a.id < b.id ? -1 : a.id > b.id ? 1 : 0;

// ---------- the snapshot ----------
// One function decides what is in a release: approved concepts; links only between approved concepts; assignments
// and assertions only when approved and resting on sources that passed. Everything left out is counted by reason.
// Provenance stays structured ({ sourceId, locator }) from the record to every format; a locator may hold "; "
// or any other punctuation, so nothing downstream ever splits a joined string. Identical pairs are kept once.
const CTRL = /[\u0000-\u001F\u007F]/;
function normRefs(refs) {
  const out = [], seen = new Set(), invalid = []; let duplicates = 0;
  for (const r of Array.isArray(refs) ? refs : []) {
    const id = r && r.sourceId, loc = r && r.locator == null ? "" : r && r.locator;
    if (typeof id !== "string" || !id.trim() || CTRL.test(id) || /\s@\s/.test(id)) { invalid.push("source id " + JSON.stringify(id)); continue; }
    if (typeof loc !== "string" || CTRL.test(loc)) { invalid.push("locator of " + id + " " + JSON.stringify(loc)); continue; }
    const k = id + "\u0001" + loc.trim(); if (seen.has(k)) { duplicates++; continue; }
    seen.add(k); out.push({ sourceId: id, locator: loc.trim() });
  }
  return { refs: out, invalid, duplicates };
}
// for reading only: a joined form is presentation, never parsed back
const refText = refs => refs.map(r => r.sourceId + (r.locator ? " @ " + r.locator : "")).join(" | ");
function snapshot(T, opt = {}) {
  const fiction = !!opt.fiction, ok = fiction ? "fixture" : "approved";
  const schemeUri = fiction ? opt.schemeUri : `${L.ORIGIN}/evidence/heat-taxonomy/`;
  const uri = fiction ? (id => opt.conceptPattern.replace("{id}", id)) : L.conceptUri;
  const facetName = fiction ? (d => opt.facets[d]) : (d => (FACETS[d] || {}).name);
  const excluded = { draftConcepts: 0, withheldLinks: [], assignmentsNotApproved: 0, assertionsNotApproved: 0, assertionsSourceNotPassed: [], mappingsNotApproved: 0, mappingsToNonConcepts: [] };
  const keep = T.approved.concat(T.candidates || []).filter(c => { if (c.status === ok) return true; excluded.draftConcepts++; return false; });
  const ids = new Set(keep.map(c => c.id));
  const srcOf = id => (T.sources || []).find(s => s.id === id);
  const passed = id => /^site:/.test(id) || ((srcOf(id) || {}).checked === "passed");
  const concepts = keep.map(c => ({ id: c.id, uri: uri(c.id), facet: c.dimension, prefLabel: c.label, altLabels: (c.aliases || []).slice(), definition: c.definition || "",
    include: c.include || "", exclude: c.exclude || "", example: c.example || "", nearMiss: c.nearMiss || "", version: c.version || null,
    refs: (c.refs || []).map(r => ({ sourceId: r.sourceId, locator: r.locator || "" })) })).sort(byId);
  const hierarchy = [], related = [];
  for (const c of keep) {
    for (const b of c.broader || []) (ids.has(b) ? hierarchy.push({ narrower: c.id, broader: b }) : excluded.withheldLinks.push(`${c.id} broader ${b}`));
    for (const r of c.related || []) (ids.has(r) ? related.push({ from: c.id, to: r }) : excluded.withheldLinks.push(`${c.id} related ${r}`));
  }
  // related is symmetric in SKOS: store each pair once, in id order
  const pairs = new Map(); for (const r of related) { const [a, b] = [r.from, r.to].sort(); pairs.set(a + " " + b, { from: a, to: b }); }
  const facets = [...new Set(concepts.map(c => c.facet))].sort().map(f => ({ id: f, uri: schemeUri.replace(/\/?$/, "/") + "facet/" + f, label: facetName(f) || f, members: concepts.filter(c => c.facet === f).map(c => c.id) }));
  const mappings = [];
  for (const m of T.mappingsFlat || []) {
    if (m.status !== ok || !ids.has(m.concept)) { excluded.mappingsNotApproved++; continue; }
    if (!MAPPING_PREDICATES.has(m.predicate) || m.targetKind !== "concept") { excluded.mappingsToNonConcepts.push(m.id); continue; }
    mappings.push({ id: m.id, concept: m.concept, predicate: m.predicate, target: m.target });
  }
  const assignments = [], assertions = [];
  for (const a of T.assignments || []) {
    if (a.status !== ok || !ids.has(a.concept)) { excluded.assignmentsNotApproved++; continue; }
    assignments.push({ id: a.id, record: a.record, concept: a.concept, field: a.field || "", method: a.method || "", quote: a.quote || "", meaning: a.meaning || "", sources: (a.refs || []).map(r => r.sourceId).join(" ") });
  }
  for (const s of T.assertions || []) {
    if (s.status !== ok) { excluded.assertionsNotApproved++; continue; }
    const nr = normRefs(s.refs);
    if (nr.invalid.length) { (excluded.assertionsInvalidRef = excluded.assertionsInvalidRef || []).push(s.id + ": " + nr.invalid.join("; ")); continue; }
    if (nr.duplicates) excluded.duplicateProvenance = (excluded.duplicateProvenance || 0) + nr.duplicates;
    const bad = nr.refs.filter(r => !passed(r.sourceId)).map(r => r.sourceId);
    if (bad.length || !nr.refs.length) { excluded.assertionsSourceNotPassed.push(s.id); continue; }
    assertions.push(Object.assign({ id: s.id, uri: schemeUri.replace(/\/?$/, "/") + "assertion/" + encodeURIComponent(s.id), subject: s.subject, predicate: s.predicate, object: s.object, claim: s.claim || "",
      scope: s.scope || "", period: s.period || "", certainty: s.certainty || "", limitation: s.limitation || "", refs: nr.refs, sources: refText(nr.refs) },
      // D-0062: an activation's own fields (instrument, date, place, timing classification), only on an activates statement
      s.activation ? { activation: { instrument: s.activation.instrument || "", operation: s.activation.operation || "", activatedOn: s.activation.activatedOn || "", geography: s.activation.geography || "", timing: s.activation.timing || "" } } : {}));
  }
  // qualifiers (Phase 6.2B): what a public statement measured, under which conditions, where its sources disagree.
  // Each is addressed on its statement's own address (a fragment), so it never needs an address of its own.
  const qualifiers = [], aUri = new Map(assertions.map(a => [a.id, a.uri]));
  for (const q of T.qualifiers || []) {
    if (!aUri.has(q.statement)) { (excluded.qualifiersNoStatement = excluded.qualifiersNoStatement || []).push(q.id); continue; }
    const nr = normRefs(q.refs);
    if (nr.invalid.length || !nr.refs.length || nr.refs.some(r => !passed(r.sourceId))) { (excluded.qualifiersSourceNotPassed = excluded.qualifiersSourceNotPassed || []).push(q.id); continue; }
    qualifiers.push({ id: q.id, uri: aUri.get(q.statement) + "#" + String(q.id).replace(/:/g, "-"), statement: q.statement, kind: q.kind, about: q.about || "statement", note: q.note || "",
      items: (q.items || []).map((x, i) => ({ n: String(i + 1), role: x.role, text: x.text })), refs: nr.refs, sources: refText(nr.refs) });
  }
  const usedSources = [...new Set(concepts.flatMap(c => c.refs.map(r => r.sourceId)).concat(assertions.flatMap(a => a.refs.map(r => r.sourceId)), qualifiers.flatMap(q => q.refs.map(r => r.sourceId))))].sort();
  const sources = usedSources.map(id => { const s = srcOf(id); return s ? { id, title: s.title || "", publisher: s.publisher || "", year: s.year || null, url: s.url || "", checked: s.checked || null } : { id, title: /^site:/.test(id) ? "Common Shade's own file: " + id.slice(5) : "", publisher: /^site:/.test(id) ? "Common Shade" : "", year: null, url: "", checked: /^site:/.test(id) ? "site file" : null }; });
  const snap = { scheme: { uri: schemeUri, title: fiction ? "Fictional heat taxonomy (test fixture)" : "Common Shade heat taxonomy", fiction, version: null, releaseDate: null,
      licence: fiction ? "Fiction for tests" : "CC-BY-4.0 (proposed: the site's open-data licence; not yet decided for this release)", status: "unreleased draft export, not published" },
    concepts, hierarchy: hierarchy.sort((a, b) => (a.narrower + a.broader).localeCompare(b.narrower + b.broader)), related: [...pairs.values()].sort((a, b) => (a.from + a.to).localeCompare(b.from + b.to)),
    facets, mappings: mappings.sort(byId), assignments: assignments.sort(byId), assertions: assertions.sort(byId), qualifiers: qualifiers.sort(byId), sources, excluded };
  // the qualifier key joins the fingerprint only once there is one, so an edition without any keeps its earlier hash
  snap.snapshotHash = sha(canon(Object.assign({ concepts: snap.concepts, hierarchy: snap.hierarchy, related: snap.related, facets: snap.facets, mappings: snap.mappings, assignments: snap.assignments, assertions: snap.assertions }, snap.qualifiers.length ? { qualifiers: snap.qualifiers } : {})));
  return snap;
}

function fictionT() {
  const F = JSON.parse(fs.readFileSync(FIXTURE, "utf8"));
  return { F, T: { approved: F.concepts, candidates: [], sources: F.sources, assignments: F.assignments, assertions: F.assertions, mappingsFlat: F.mappings },
    opt: { fiction: true, schemeUri: F._meta.scheme, conceptPattern: F._meta.conceptPattern, facets: F.facets } };
}

// ---------- triples: the one model every format is compared against ----------
// [subject, predicate, object] with object {iri} or {lit, lang?}
function triples(snap) {
  const out = [], I = x => ({ iri: x }), S = (x, lang) => ({ lit: String(x), lang: lang || null });
  const S_ = snap.scheme.uri, sk = p => NS.skos + p, lang = "en";
  out.push([S_, NS.rdf + "type", I(sk("ConceptScheme"))], [S_, NS.dct + "title", S(snap.scheme.title, lang)]);
  const u = new Map(snap.concepts.map(c => [c.id, c.uri]));
  for (const c of snap.concepts) {
    out.push([c.uri, NS.rdf + "type", I(sk("Concept"))], [c.uri, sk("inScheme"), I(S_)], [c.uri, sk("notation"), S(c.id)], [c.uri, sk("prefLabel"), S(c.prefLabel, lang)]);
    for (const a of c.altLabels) out.push([c.uri, sk("altLabel"), S(a, guessLang(a))]);
    if (c.definition) out.push([c.uri, sk("definition"), S(c.definition, lang)]);
    if (c.include) out.push([c.uri, sk("scopeNote"), S("Includes: " + c.include, lang)]);
    if (c.exclude) out.push([c.uri, sk("scopeNote"), S("Excludes: " + c.exclude, lang)]);
    if (c.nearMiss) out.push([c.uri, sk("scopeNote"), S("Near miss: " + c.nearMiss, lang)]);
    if (c.example) out.push([c.uri, sk("example"), S(c.example, guessLang(c.example))]);
  }
  for (const f of snap.facets) { out.push([f.uri, NS.rdf + "type", I(sk("Collection"))], [f.uri, sk("prefLabel"), S(f.label, lang)], [f.uri, sk("notation"), S(f.id)]); for (const m of f.members) out.push([f.uri, sk("member"), I(u.get(m))]); }
  const top = new Set(snap.concepts.map(c => c.id)); for (const h of snap.hierarchy) top.delete(h.narrower);
  for (const id of top) out.push([u.get(id), sk("topConceptOf"), I(S_)]);
  for (const h of snap.hierarchy) out.push([u.get(h.narrower), sk("broader"), I(u.get(h.broader))]);
  for (const r of snap.related) out.push([u.get(r.from), sk("related"), I(u.get(r.to))]);
  for (const m of snap.mappings) out.push([u.get(m.concept), sk(m.predicate), I(m.target)]);
  // scoped empirical statements are identified resources with provenance, never SKOS equivalence
  const cs = S_.replace(/\/?$/, "/") + "vocab#";
  for (const a of snap.assertions) {
    out.push([a.uri, NS.rdf + "type", I(cs + "Assertion")], [a.uri, cs + "subjectRecord", S(a.subject)], [a.uri, cs + "predicate", S(a.predicate)],
      [a.uri, cs + "object", u.has(a.object) ? I(u.get(a.object)) : S(a.object)], [a.uri, cs + "claim", S(a.claim, lang)], [a.uri, cs + "scope", S(a.scope, lang)],
      [a.uri, cs + "period", S(a.period)], [a.uri, cs + "certainty", S(a.certainty)], [a.uri, cs + "limitation", S(a.limitation, lang)]);
    const refs = a.refs || [];
    for (const id of [...new Set(refs.map(r => r.sourceId))]) out.push([a.uri, NS.prov + "wasDerivedFrom", S(id)]);
    refs.forEach((r, i) => { const n = a.uri + "#source-" + (i + 1); out.push([a.uri, cs + "sourceReference", I(n)], [n, NS.rdf + "type", I(cs + "SourceReference")], [n, cs + "sourceId", S(r.sourceId)]); if (r.locator) out.push([n, cs + "locator", S(r.locator)]); });
    // D-0062: one activation is an event with its own node; the timing term is a classification of that event, never its object
    const v = a.activation;
    if (v && v.instrument) { const n = a.uri + "#activation"; out.push([a.uri, cs + "activation", I(n)], [n, NS.rdf + "type", I(cs + "Activation")], [n, cs + "instrument", S(v.instrument)], [n, cs + "activatedOn", S(v.activatedOn)], [n, cs + "geography", S(v.geography, lang)]);
      if (v.operation) out.push([n, cs + "operation", S(v.operation)]); if (v.timing) out.push([n, cs + "timing", u.has(v.timing) ? I(u.get(v.timing)) : S(v.timing)]); }
  }
  for (const q of snap.qualifiers || []) {
    const st = snap.assertions.find(a => a.id === q.statement);
    out.push([q.uri, NS.rdf + "type", I(cs + "Qualifier")], [q.uri, cs + "qualifies", I(st.uri)], [q.uri, cs + "qualifierKind", S(q.kind)], [q.uri, cs + "about", S(q.about || "statement")]);
    if (q.note) out.push([q.uri, cs + "note", S(q.note, lang)]);
    for (const x of q.items) { const n = q.uri + "-item-" + x.n; out.push([q.uri, cs + "item", I(n)], [n, NS.rdf + "type", I(cs + "QualifierItem")], [n, cs + "position", S(x.n)], [n, cs + "role", S(x.role)], [n, cs + "text", S(x.text, lang)]); }
    for (const id of [...new Set(q.refs.map(r => r.sourceId))]) out.push([q.uri, NS.prov + "wasDerivedFrom", S(id)]);
    q.refs.forEach((r, i) => { const n = q.uri + "-source-" + (i + 1); out.push([q.uri, cs + "sourceReference", I(n)], [n, NS.rdf + "type", I(cs + "SourceReference")], [n, cs + "sourceId", S(r.sourceId)]); if (r.locator) out.push([n, cs + "locator", S(r.locator)]); });
  }
  for (const a of snap.assignments) { const n = S_.replace(/\/?$/, "/") + "assignment/" + encodeURIComponent(a.id); out.push([n, NS.rdf + "type", I(cs + "Assignment")], [n, cs + "record", S(a.record)], [n, cs + "concept", I(u.get(a.concept))], [n, cs + "field", S(a.field)], [n, cs + "quote", S(a.quote)], [n, cs + "meaning", S(a.meaning)]); }
  // an RDF graph is a set: the count every manifest states is the count a parser finds
  const seen = new Set(); return out.filter(t => { const k = tkey(t); if (seen.has(k)) return false; seen.add(k); return true; });
}
// a language tag from the script, for labels that are not English; never a guess about the people who use them
function guessLang(s) {
  if (/[\u0900-\u097F]/.test(s)) return "hi"; if (/[\u0980-\u09FF]/.test(s)) return "bn"; if (/[\u0B80-\u0BFF]/.test(s)) return "ta"; if (/[\u0E00-\u0E7F]/.test(s)) return "th";
  if (/[ăâđêôơưạảấầẩẫậắằẳẵặẹẻẽếềểễệỉịọỏốồổỗộớờởỡợụủứừửữựỳỵỷỹ]/i.test(s)) return "vi"; return "en";
}
const tkey = t => t[0] + "\u0001" + t[1] + "\u0001" + (t[2].iri ? "<" + t[2].iri + ">" : JSON.stringify(t[2].lit) + "@" + (t[2].lang || ""));

// ---------- formats ----------
function cellText(s) { s = String(s == null ? "" : s); return /^[=+\-@\t\r]/.test(s) ? "'" + s : s; }   // spreadsheet formula guard
function uncell(s) { return /^'[=+\-@\t\r]/.test(s) ? s.slice(1) : s; }
function csvCell(v) { const s = cellText(v == null ? "" : String(v)); return /[",\n\r]/.test(s) ? '"' + s.replace(/"/g, '""') + '"' : s; }
const csv = rows => rows.map(r => r.map(csvCell).join(",")).join("\r\n") + "\r\n";    // no BOM: plain UTF-8, so the bytes hash the same everywhere
const TABLES = {
  "concepts.csv": { key: "id", cols: ["id", "uri", "facet", "prefLabel", "definition", "include", "exclude", "example", "nearMiss", "version"], rows: s => s.concepts },
  "labels.csv": { key: "id+label", cols: ["id", "kind", "label", "lang"], rows: s => s.concepts.flatMap(c => [{ id: c.id, kind: "prefLabel", label: c.prefLabel, lang: "en" }].concat(c.altLabels.map(a => ({ id: c.id, kind: "altLabel", label: a, lang: guessLang(a) })))) },
  "hierarchy.csv": { key: "narrower+broader", cols: ["narrower", "broader"], rows: s => s.hierarchy },
  "related.csv": { key: "from+to (stored once; symmetric)", cols: ["from", "to"], rows: s => s.related },
  "facets.csv": { key: "facet+concept", cols: ["facet", "facetLabel", "concept"], rows: s => s.facets.flatMap(f => f.members.map(m => ({ facet: f.id, facetLabel: f.label, concept: m }))) },
  "concept-sources.csv": { key: "id+sourceId+locator", cols: ["id", "sourceId", "locator"], rows: s => s.concepts.flatMap(c => c.refs.map(r => ({ id: c.id, sourceId: r.sourceId, locator: r.locator }))) },
  "sources.csv": { key: "id", cols: ["id", "title", "publisher", "year", "url", "checked"], rows: s => s.sources },
  "mappings.csv": { key: "id", cols: ["id", "concept", "predicate", "target"], rows: s => s.mappings },
  "assignments.csv": { key: "id", cols: ["id", "record", "concept", "field", "method", "quote", "meaning", "sources"], rows: s => s.assignments },
  "assertions.csv": { key: "id", cols: ["id", "uri", "subject", "predicate", "object", "claim", "scope", "period", "certainty", "limitation", "sources"], rows: s => s.assertions },
  "assertion-sources.csv": { key: "id+sourceId+locator", cols: ["id", "sourceId", "locator"], rows: s => s.assertions.flatMap(a => (a.refs || []).map(r => ({ id: a.id, sourceId: r.sourceId, locator: r.locator }))) },
  "activations.csv": { key: "id", cols: ["id", "instrument", "operation", "activatedOn", "geography", "timing"], rows: s => s.assertions.filter(a => a.activation).map(a => Object.assign({ id: a.id }, a.activation)) },
  "qualifiers.csv": { key: "id", cols: ["id", "uri", "statement", "kind", "about", "note", "sources"], rows: s => s.qualifiers || [] },
  "qualifier-items.csv": { key: "id+n", cols: ["id", "n", "role", "text"], rows: s => (s.qualifiers || []).flatMap(q => q.items.map(x => ({ id: q.id, n: x.n, role: x.role, text: x.text }))) },
  "qualifier-sources.csv": { key: "id+sourceId+locator", cols: ["id", "sourceId", "locator"], rows: s => (s.qualifiers || []).flatMap(q => q.refs.map(r => ({ id: q.id, sourceId: r.sourceId, locator: r.locator }))) }
};
const DICT = {
  id: "Stable concept id (CS-C-nnnnnn). Never reused or renumbered.", uri: "The address that identifies the item.", facet: "The facet (T01 to T16) the concept belongs to.",
  prefLabel: "The preferred English label.", definition: "Common Shade's definition.", include: "What the concept covers.", exclude: "What it does not cover.", example: "An example.", nearMiss: "Something close that is not this concept.",
  version: "The concept's own version.", kind: "prefLabel or altLabel.", label: "The label text, exactly as recorded.", lang: "Language tag read from the script of the label.",
  narrower: "The narrower concept id.", broader: "The broader concept id.", from: "One concept id of a related pair.", to: "The other concept id of the pair.",
  facetLabel: "The facet's plain name.", concept: "A concept id.", sourceId: "The id of a source in sources.csv.", locator: "Where in the source.", title: "Title as recorded.",
  publisher: "Publisher as recorded.", year: "Year as recorded.", url: "Address as recorded.", checked: "Result of the source check.", predicate: "The relation named.", target: "An external concept address (concept targets only).",
  record: "The id of the record tagged or described.", field: "The field the words were read from.", method: "How the tag was found.", quote: "The words read.", meaning: "What the tag says about the record, and what it does not say.", sources: "Source ids and locators, joined for reading; assertion-sources.csv holds them one per row.",
  subject: "The record the statement is about.", object: "What the statement links it to.", claim: "The statement in words.", scope: "Where and to what it applies.", period: "When.", certainty: "How it is known.", limitation: "What it does not show.",
  statement: "The id of the published statement a qualifier belongs to.", note: "What the qualifier is about.", n: "The item's position within its qualifier.",
  instrument: "The identifier of the pre-established protocol or plan that was activated, as the source writes it.", operation: "The operation number the activation was recorded under, where the source gives one.",
  activatedOn: "The date of activation (YYYY-MM-DD).", geography: "The place the activation covers.", timing: "A timing term (facet T10) classifying when the action happens; a classification of the event, not the thing activated.",
  about: "What the qualifier describes: the statement itself, or the instrument the statement names (a protocol's trigger conditions).",
  role: "What the item says: the outcome measured, a finding, a condition, a protocol's pre-activation or activation stage, a unit, a figure stated more than once, a disagreement between sources, why two figures are shown, what it is not, or a limitation.",
  text: "The item in words. Disagreeing figures are kept side by side; none is chosen, added up or converted."
};

function toTurtle(snap) {
  const P = { skos: NS.skos, rdf: NS.rdf, dct: NS.dct, prov: NS.prov }, lit = o => '"' + o.lit.replace(/\\/g, "\\\\").replace(/"/g, '\\"').replace(/\n/g, "\\n").replace(/\r/g, "\\r").replace(/\t/g, "\\t") + '"' + (o.lang ? "@" + o.lang : "");
  const short = iri => { for (const [k, v] of Object.entries(P)) if (iri.startsWith(v) && /^[A-Za-z][A-Za-z0-9]*$/.test(iri.slice(v.length))) return k + ":" + iri.slice(v.length); return "<" + iri + ">"; };
  const T = triples(snap).slice().sort((a, b) => tkey(a) < tkey(b) ? -1 : 1), by = new Map();
  for (const t of T) { if (!by.has(t[0])) by.set(t[0], []); by.get(t[0]).push(t); }
  let s = `# ${snap.scheme.title}. ${snap.scheme.status}. Snapshot ${snap.snapshotHash}.\n` + Object.entries(P).map(([k, v]) => `@prefix ${k}: <${v}> .`).join("\n") + "\n";
  for (const [subj, ts] of by) s += "\n" + short(subj) + "\n" + ts.map((t, i) => "    " + short(t[1]) + " " + (t[2].iri ? short(t[2].iri) : lit(t[2])) + (i === ts.length - 1 ? " ." : " ;")).join("\n") + "\n";
  return s;
}
// A strict reader for the Turtle subset written above (prefixes, IRIs, prefixed names, literals with escapes and
// language tags, ";" and "."). It is not a standards-aware parser: that test is reported as unavailable.
function readTurtle(s) {
  const P = {}, out = []; let i = 0, subj = null; const n = s.length;
  const ws = () => { for (;;) { while (i < n && /\s/.test(s[i])) i++; if (s[i] === "#") { while (i < n && s[i] !== "\n") i++; } else break; } };
  const term = () => {
    ws(); if (s[i] === "<") { const j = s.indexOf(">", i); const v = s.slice(i + 1, j); i = j + 1; return { iri: v }; }
    if (s[i] === '"') { let v = ""; i++; while (s[i] !== '"') { if (s[i] === "\\") { const e = s[++i]; v += { n: "\n", r: "\r", t: "\t", '"': '"', "\\": "\\" }[e]; if (v.endsWith("undefined")) throw new Error("bad escape at " + i); i++; } else v += s[i++]; } i++;
      let lang = null; if (s[i] === "@") { const m = /^@([a-zA-Z]+(-[a-zA-Z0-9]+)*)/.exec(s.slice(i)); lang = m[1]; i += m[0].length; } return { lit: v, lang }; }
    const m = /^([A-Za-z][A-Za-z0-9]*):([A-Za-z][A-Za-z0-9]*)/.exec(s.slice(i)); if (!m || !(m[1] in P)) throw new Error("unknown term at " + i + ": " + s.slice(i, i + 30)); i += m[0].length; return { iri: P[m[1]] + m[2] };
  };
  while (ws(), i < n) {
    if (s.startsWith("@prefix", i)) { const m = /^@prefix\s+([A-Za-z][A-Za-z0-9]*):\s*<([^>]*)>\s*\./.exec(s.slice(i)); if (!m) throw new Error("bad prefix at " + i); P[m[1]] = m[2]; i += m[0].length; continue; }
    subj = term().iri; for (;;) { const p = term().iri, o = term(); out.push([subj, p, o]); ws(); const c = s[i++]; if (c === ".") break; if (c !== ";") throw new Error("expected ; or . at " + (i - 1)); }
  }
  return out;
}

function toJsonld(snap) {
  const ctx = { skos: NS.skos, dct: NS.dct, prov: NS.prov, cs: snap.scheme.uri.replace(/\/?$/, "/") + "vocab#",
    prefLabel: { "@id": "skos:prefLabel", "@container": "@language" }, altLabel: { "@id": "skos:altLabel", "@container": "@language" }, definition: { "@id": "skos:definition", "@container": "@language" },
    scopeNote: { "@id": "skos:scopeNote", "@container": "@language" }, example: { "@id": "skos:example", "@container": "@language" }, notation: "skos:notation",
    inScheme: { "@id": "skos:inScheme", "@type": "@id" }, topConceptOf: { "@id": "skos:topConceptOf", "@type": "@id" }, broader: { "@id": "skos:broader", "@type": "@id" }, related: { "@id": "skos:related", "@type": "@id" }, member: { "@id": "skos:member", "@type": "@id" } };
  // built from the same triples, grouped by subject, so the reader below can expand it back
  const graph = new Map();
  for (const t of triples(snap)) { if (!graph.has(t[0])) graph.set(t[0], { "@id": t[0] }); const g = graph.get(t[0]), p = t[1];
    if (p === NS.rdf + "type") { (g["@type"] = g["@type"] || []).push(t[2].iri); continue; }
    const name = Object.keys(ctx).find(k => typeof ctx[k] === "object" && ctx[k]["@id"] === "skos:" + p.slice(NS.skos.length) && p.startsWith(NS.skos)) || (p === NS.skos + "notation" ? "notation" : null);
    if (name && ctx[name]["@container"] === "@language") { const m = (g[name] = g[name] || {}); (m[t[2].lang] = m[t[2].lang] || []).push(t[2].lit); }
    else if (name && t[2].iri) (g[name] = g[name] || []).push(t[2].iri);
    else if (name === "notation") (g.notation = g.notation || []).push(t[2].lit);
    else (g[p] = g[p] || []).push(t[2].iri ? { "@id": t[2].iri } : t[2].lang ? { "@value": t[2].lit, "@language": t[2].lang } : { "@value": t[2].lit });
  }
  const sorted = [...graph.values()].sort((a, b) => a["@id"] < b["@id"] ? -1 : 1);
  return { "@context": ctx, "@graph": sorted };
}
// Expands the JSON-LD written above back to triples, for this file's own context only. Not a general JSON-LD processor.
function readJsonld(doc) {
  const ctx = doc["@context"], out = [], exp = v => /^[a-z]+:/.test(v) && ctx[v.split(":")[0]] ? ctx[v.split(":")[0]] + v.split(":")[1] : v;
  for (const g of doc["@graph"]) for (const [k, v] of Object.entries(g)) {
    if (k === "@id") continue; if (k === "@type") { for (const t of v) out.push([g["@id"], NS.rdf + "type", { iri: t }]); continue; }
    const d = ctx[k], p = exp(typeof d === "object" ? d["@id"] : typeof d === "string" ? d : k);
    if (d && d["@container"] === "@language") { for (const [lang, arr] of Object.entries(v)) for (const x of arr) out.push([g["@id"], p, { lit: x, lang }]); continue; }
    for (const x of v) out.push([g["@id"], p, typeof x === "string" ? (d && d["@type"] === "@id" ? { iri: x } : { lit: x, lang: null }) : x["@id"] ? { iri: x["@id"] } : { lit: x["@value"], lang: x["@language"] || null }]);
  }
  return out;
}

// ---------- XLSX: real SpreadsheetML in a ZIP, inline strings only (no formulas), internal links between sheets ----------
const X = s => String(s == null ? "" : s).replace(/[&<>"]/g, c => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;" })[c]).replace(/[\u0000-\u0008\u000B\u000C\u000E-\u001F]/g, "");
const col = n => { let s = ""; n++; while (n > 0) { const m = (n - 1) % 26; s = String.fromCharCode(65 + m) + s; n = Math.floor((n - 1) / 26); } return s; };
function sheetXml(rows, links) {
  const body = rows.map((r, ri) => `<row r="${ri + 1}">` + r.map((v, ci) => `<c r="${col(ci)}${ri + 1}" t="inlineStr"${ri === 0 ? ' s="1"' : ""}><is><t xml:space="preserve">${X(v)}</t></is></c>`).join("") + "</row>").join("");
  const hl = links && links.length ? "<hyperlinks>" + links.map(l => `<hyperlink ref="${l.ref}" location="${X(l.location)}" display="${X(l.display)}"/>`).join("") + "</hyperlinks>" : "";
  return '<?xml version="1.0" encoding="UTF-8" standalone="yes"?>\n<worksheet xmlns="http://schemas.openxmlformats.org/spreadsheetml/2006/main"><sheetViews><sheetView workbookViewId="0"><pane ySplit="1" topLeftCell="A2" activePane="bottomLeft" state="frozen"/></sheetView></sheetViews><sheetData>' + body + "</sheetData>" + hl + "</worksheet>";
}
function toXlsx(snap, readme) {
  const sheets = [["Read me", readme.map(x => [x])]], dict = [["sheet", "column", "meaning", "key"]];
  const rowOf = new Map(snap.concepts.map((c, i) => [c.id, i + 2]));
  const linkCols = { "labels.csv": ["id"], "hierarchy.csv": ["narrower", "broader"], "related.csv": ["from", "to"], "facets.csv": ["concept"], "concept-sources.csv": ["id"], "mappings.csv": ["concept"], "assignments.csv": ["concept"] };
  const links = {};
  for (const [file, t] of Object.entries(TABLES)) {
    const name = file.replace(/\.csv$/, ""), rows = [t.cols].concat(t.rows(snap).map(r => t.cols.map(k => r[k] == null ? "" : String(r[k]))));
    sheets.push([name, rows]); for (const c of t.cols) dict.push([name, c, DICT[c] || "", t.key]);
    links[name] = []; (linkCols[file] || []).forEach(k => { const ci = t.cols.indexOf(k); rows.slice(1).forEach((r, ri) => { if (rowOf.has(r[ci])) links[name].push({ ref: col(ci) + (ri + 2), location: `'concepts'!A${rowOf.get(r[ci])}`, display: r[ci] }); }); });
  }
  sheets.splice(1, 0, ["Dictionary", dict]);
  const files = [];
  files.push({ name: "[Content_Types].xml", data: '<?xml version="1.0" encoding="UTF-8" standalone="yes"?>\n<Types xmlns="http://schemas.openxmlformats.org/package/2006/content-types"><Default Extension="rels" ContentType="application/vnd.openxmlformats-package.relationships+xml"/><Default Extension="xml" ContentType="application/xml"/><Override PartName="/xl/workbook.xml" ContentType="application/vnd.openxmlformats-officedocument.spreadsheetml.sheet.main+xml"/><Override PartName="/xl/styles.xml" ContentType="application/vnd.openxmlformats-officedocument.spreadsheetml.styles+xml"/>' + sheets.map((s, i) => `<Override PartName="/xl/worksheets/sheet${i + 1}.xml" ContentType="application/vnd.openxmlformats-officedocument.spreadsheetml.worksheet+xml"/>`).join("") + '<Override PartName="/docProps/core.xml" ContentType="application/vnd.openxmlformats-package.core-properties+xml"/></Types>' });
  files.push({ name: "_rels/.rels", data: '<?xml version="1.0" encoding="UTF-8" standalone="yes"?>\n<Relationships xmlns="http://schemas.openxmlformats.org/package/2006/relationships"><Relationship Id="rId1" Type="http://schemas.openxmlformats.org/officeDocument/2006/relationships/officeDocument" Target="xl/workbook.xml"/><Relationship Id="rId2" Type="http://schemas.openxmlformats.org/package/2006/relationships/metadata/core-properties" Target="docProps/core.xml"/></Relationships>' });
  files.push({ name: "docProps/core.xml", data: `<?xml version="1.0" encoding="UTF-8" standalone="yes"?>\n<cp:coreProperties xmlns:cp="http://schemas.openxmlformats.org/package/2006/metadata/core-properties" xmlns:dc="http://purl.org/dc/elements/1.1/"><dc:title>${X(snap.scheme.title)}</dc:title><dc:creator>Common Shade</dc:creator><dc:description>${X(snap.scheme.status + ". Snapshot " + snap.snapshotHash)}</dc:description></cp:coreProperties>` });
  files.push({ name: "xl/workbook.xml", data: '<?xml version="1.0" encoding="UTF-8" standalone="yes"?>\n<workbook xmlns="http://schemas.openxmlformats.org/spreadsheetml/2006/main" xmlns:r="http://schemas.openxmlformats.org/officeDocument/2006/relationships"><bookViews><workbookView/></bookViews><sheets>' + sheets.map((s, i) => `<sheet name="${X(s[0])}" sheetId="${i + 1}" r:id="rId${i + 1}"/>`).join("") + "</sheets></workbook>" });
  files.push({ name: "xl/_rels/workbook.xml.rels", data: '<?xml version="1.0" encoding="UTF-8" standalone="yes"?>\n<Relationships xmlns="http://schemas.openxmlformats.org/package/2006/relationships">' + sheets.map((s, i) => `<Relationship Id="rId${i + 1}" Type="http://schemas.openxmlformats.org/officeDocument/2006/relationships/worksheet" Target="worksheets/sheet${i + 1}.xml"/>`).join("") + `<Relationship Id="rId${sheets.length + 1}" Type="http://schemas.openxmlformats.org/officeDocument/2006/relationships/styles" Target="styles.xml"/></Relationships>` });
  files.push({ name: "xl/styles.xml", data: '<?xml version="1.0" encoding="UTF-8" standalone="yes"?>\n<styleSheet xmlns="http://schemas.openxmlformats.org/spreadsheetml/2006/main"><fonts count="2"><font><sz val="11"/><name val="Calibri"/></font><font><b/><sz val="11"/><name val="Calibri"/></font></fonts><fills count="2"><fill><patternFill patternType="none"/></fill><fill><patternFill patternType="gray125"/></fill></fills><borders count="1"><border><left/><right/><top/><bottom/><diagonal/></border></borders><cellStyleXfs count="1"><xf numFmtId="0" fontId="0" fillId="0" borderId="0"/></cellStyleXfs><cellXfs count="2"><xf numFmtId="0" fontId="0" fillId="0" borderId="0" xfId="0"/><xf numFmtId="0" fontId="1" fillId="0" borderId="0" xfId="0" applyFont="1"/></cellXfs><cellStyles count="1"><cellStyle name="Normal" xfId="0" builtinId="0"/></cellStyles></styleSheet>' });
  sheets.forEach((s, i) => files.push({ name: `xl/worksheets/sheet${i + 1}.xml`, data: sheetXml(s[1], links[s[0]]) }));
  return Buffer.from(EX.zip(files));
}
// reads back the stored (uncompressed) ZIP written above and the inline strings of each sheet
function readXlsx(buf) {
  const files = {}; let p = 0;
  while (buf.readUInt32LE(p) === 0x04034b50) { const size = buf.readUInt32LE(p + 18), nl = buf.readUInt16LE(p + 26), el = buf.readUInt16LE(p + 28), name = buf.slice(p + 30, p + 30 + nl).toString("utf8"); const start = p + 30 + nl + el; files[name] = buf.slice(start, start + size); if (EX.crc32(new Uint8Array(files[name])) !== buf.readUInt32LE(p + 14)) throw new Error("CRC mismatch in " + name); p = start + size; }
  const wb = files["xl/workbook.xml"].toString("utf8"), names = [...wb.matchAll(/<sheet name="([^"]*)"/g)].map(m => m[1].replace(/&amp;/g, "&").replace(/&quot;/g, '"').replace(/&lt;/g, "<").replace(/&gt;/g, ">"));
  const un = s => s.replace(/&lt;/g, "<").replace(/&gt;/g, ">").replace(/&quot;/g, '"').replace(/&amp;/g, "&");
  const out = {}; names.forEach((nm, i) => { const x = files[`xl/worksheets/sheet${i + 1}.xml`].toString("utf8"); out[nm] = [...x.matchAll(/<row [^>]*>([\s\S]*?)<\/row>/g)].map(r => [...r[1].matchAll(/<t xml:space="preserve">([\s\S]*?)<\/t>/g)].map(m => un(m[1]))); });
  return { sheets: out, parts: Object.keys(files) };
}
function readCsv(s) {
  const rows = []; let row = [], cell = "", q = false;
  for (let i = 0; i < s.length; i++) { const c = s[i];
    if (q) { if (c === '"' && s[i + 1] === '"') { cell += '"'; i++; } else if (c === '"') q = false; else cell += c; }
    else if (c === '"') q = true; else if (c === ",") { row.push(uncell(cell)); cell = ""; } else if (c === "\r" && s[i + 1] === "\n") { row.push(uncell(cell)); rows.push(row); row = []; cell = ""; i++; } else cell += c; }
  return rows;
}

// ---------- the package ----------
function readme(snap) {
  const c = snap.concepts.length, R = snap.release;
  const counts = `Snapshot ${snap.snapshotHash}: ${c} concepts, ${snap.hierarchy.length} broader links, ${snap.related.length} related pairs, ${snap.facets.length} facet collections, ${snap.mappings.length} external mappings, ${snap.assignments.length} assignments, ${snap.assertions.length} sourced assertions${(snap.qualifiers || []).length ? `, ${snap.qualifiers.length} qualifiers` : ""}.`;
  const empty = snap.assignments.length || snap.assertions.length ? "Assignments and assertions are in their own tables." : "The assignment and assertion tables are empty because nothing in them has been reviewed yet. An empty table means not yet reviewed, not that no record concerns a concept.";
  if (R) return [`${snap.scheme.title}, ${R.label} ${R.version}, released ${R.releaseDate}.`,
    `What this is: a shared vocabulary of ${c} terms for talking about extreme heat, the people it affects, the ways to protect them and how protection is paid for, with each term's definition, what it includes and excludes, an example, a near miss and its broader and related terms. It is a working edition: it has not been independently assessed, and the terms may be refined in later versions.`,
    counts, empty, "Related terms are ways to move around the vocabulary. A link between two terms is not evidence that one causes or changes the other.",
    "Every file holds the same snapshot. Concept ids and addresses are stable; labels may change between versions.",
    `Scheme version ${R.version}; content version ${R.contentVersion}; serializer ${R.software}.`,
    `Licence: ${R.licence}. ${R.rights}`, `Cite as: ${R.cite}`,
    `Corrections and proposals: ${R.corrections}. See CHANGELOG.md for how a correction is reissued.`, `Where to find it: ${snap.scheme.uri}`];
  return [`${snap.scheme.title}: export prepared for review, not a release.`, `Status: ${snap.scheme.status}. No release date and no version number are set: both wait for a human decision under the release procedure.`,
    counts, empty,
    "Every file holds the same snapshot. Concept ids and addresses are stable; labels may change between versions.",
    `Licence: ${snap.scheme.licence}.`, "Corrections and proposals: through the site's existing corrections route (/corrections/) once a release exists; see CHANGELOG.md for how a correction is reissued."];
}
function build(snap) {
  const files = {};
  for (const [name, t] of Object.entries(TABLES)) files[name] = Buffer.from(csv([t.cols].concat(t.rows(snap).map(r => t.cols.map(k => r[k])))), "utf8");
  const jsonDoc = { snapshotHash: snap.snapshotHash, scheme: snap.scheme, concepts: snap.concepts, hierarchy: snap.hierarchy, related: snap.related, facets: snap.facets, mappings: snap.mappings, assignments: snap.assignments, assertions: snap.assertions, qualifiers: snap.qualifiers || [], sources: snap.sources };
  files["tables.schema.json"] = Buffer.from(canon({ $schema: "https://json-schema.org/draft/2020-12/schema", title: "Tables of the heat taxonomy export (one object per CSV row; every value a string)",
    $defs: Object.fromEntries(Object.entries(TABLES).map(([f, t]) => [f.replace(/\.csv$/, ""), { type: "object", key: t.key, required: t.cols, additionalProperties: false, properties: Object.fromEntries(t.cols.map(c => [c, { type: "string", description: DICT[c] || "" }])) }])) }) + "\n", "utf8");
  files["snapshot.json"] = Buffer.from(canon(jsonDoc) + "\n", "utf8");
  files["scheme.jsonld"] = Buffer.from(canon(toJsonld(snap)) + "\n", "utf8");
  files["scheme.ttl"] = Buffer.from(toTurtle(snap), "utf8");
  files["heat-taxonomy.xlsx"] = toXlsx(snap, readme(snap));
  files["README.txt"] = Buffer.from(readme(snap).join("\n\n") + "\n", "utf8");
  const R = snap.release;
  if (R) files["CITATION.cff"] = Buffer.from(["cff-version: 1.2.0", 'message: "If you use this vocabulary, please cite it as below."', `title: "${snap.scheme.title}"`, "type: dataset", "authors:", "  - name: Common Shade", `version: "${R.version}"`, `date-released: "${R.releaseDate}"`, `url: "${snap.scheme.uri}"`, `identifiers:\n  - type: url\n    value: "${snap.scheme.uri}"`, "license: CC-BY-4.0", ""].join("\n"), "utf8");
  else files["CITATION.cff"] = Buffer.from(["cff-version: 1.2.0", 'message: "Draft citation, prepared for review. Not valid until a release is approved and dated."', `title: "${snap.scheme.title}"`, "authors:", "  - name: Common Shade", "version: null", "date-released: null", `identifiers:\n  - type: url\n    value: "${snap.scheme.uri}"`, `license: ${snap.scheme.fiction ? "NOASSERTION" : "CC-BY-4.0"}`, ""].join("\n"), "utf8");
  if (R) files["CHANGELOG.md"] = Buffer.from(["# Changelog", "", `## ${R.version} (${R.releaseDate})`, "", R.changes, "", ...(R.previous || []).flatMap(p => [`## ${p.version} (${p.releaseDate})`, "", p.changes, ""]), "## How versions work", "", "Versions follow three steps: a patch for a clarification that changes no meaning, a minor version for additions that keep every earlier id and meaning, and a major version for a change of meaning (a split, a merge, a narrower or wider definition). An id is never reused; a retired id stays as a pointer to what replaced it.", "", "A correction is reissued as a new version with its own date and a line here saying what changed and why; earlier versions stay where they were, so a past citation still resolves to the words it cited.", ""].join("\n"), "utf8");
  else files["CHANGELOG.md"] = Buffer.from(["# Changelog (draft)", "", "No version has been released. The first entry is written when a release is approved.", "", "Versions follow three steps: a patch for a clarification that changes no meaning, a minor version for additions that keep every earlier id and meaning, and a major version for a change of meaning (a split, a merge, a narrower or wider definition). An id is never reused; a retired id stays as a pointer to what replaced it.", "", "A correction is reissued as a new version with its own date and a line here saying what changed and why; earlier versions stay where they were, so a past citation still resolves to the words it cited.", ""].join("\n"), "utf8");
  const counts = { concepts: snap.concepts.length, altLabels: snap.concepts.reduce((n, c) => n + c.altLabels.length, 0), hierarchy: snap.hierarchy.length, related: snap.related.length, facets: snap.facets.length, mappings: snap.mappings.length, assignments: snap.assignments.length, assertions: snap.assertions.length, qualifiers: (snap.qualifiers || []).length, sources: snap.sources.length, triples: triples(snap).length };
  const byFacet = Object.fromEntries(snap.facets.map(f => [f.id, f.members.length]));
  const list = Object.keys(files).sort().map(n => ({ name: n, bytes: files[n].length, sha256: sha(files[n]) }));
  // A public manifest is written from an explicit allowlist of keys: no exclusions, reasons or private ids reach it.
  if (R) files["manifest.json"] = Buffer.from(canon({ what: `Manifest of ${snap.scheme.title}, ${R.label} ${R.version}.`, scheme: snap.scheme, snapshotHash: snap.snapshotHash, counts, byFacet,
    idsHash: sha(snap.concepts.map(c => c.id).join("\n")), versions: { scheme: R.version, content: R.contentVersion, software: R.software }, licence: R.licence, rights: R.rights,
    files: list, retrieval: snap.scheme.uri + "downloads/" }) + "\n", "utf8");
  else files["manifest.json"] = Buffer.from(canon({ what: "Manifest of a draft export. Not a release: releaseDate and version stay null until a release is approved.", serializer: "tools/taxonomy/serialize-06.js " + VERSION, scheme: snap.scheme, snapshotHash: snap.snapshotHash, counts, byFacet,
    idsHash: sha(snap.concepts.map(c => c.id).join("\n")), excluded: snap.excluded,
    files: list,
    retrieval: "Not published. When a release is approved, its address and retrieval instructions are written here by the release procedure." }) + "\n", "utf8");
  return files;
}

// ---------- checks ----------
function checks(snap, files, opt = {}) {
  const R = [], ok = (name, pass, detail) => R.push({ name, pass: pass === null ? null : !!pass, detail });
  const truth = new Set(triples(snap).map(tkey));
  const same = (name, ts) => { const s = new Set(ts.map(tkey)); const miss = [...truth].filter(k => !s.has(k)), extra = [...s].filter(k => !truth.has(k)); ok(name, !miss.length && !extra.length && s.size === truth.size, `${s.size} triples; missing ${miss.length}, extra ${extra.length}${miss.length ? "; e.g. " + miss[0].slice(0, 160) : extra.length ? "; e.g. " + extra[0].slice(0, 160) : ""}`); };
  let ttl = null; try { ttl = readTurtle(files["scheme.ttl"].toString("utf8")); same("Turtle reads back to the same triples (own strict reader)", ttl); } catch (e) { ok("Turtle reads back (own strict reader)", false, e.message); }
  same("JSON-LD expands to the same triples (own reader for this context)", readJsonld(JSON.parse(files["scheme.jsonld"].toString("utf8"))));
  // CSV and XLSX back to triples through the snapshot shape
  const fromTables = get => { const back = { scheme: snap.scheme, snapshotHash: snap.snapshotHash };
    const rows = n => { const r = get(n); const h = r[0]; return r.slice(1).map(x => Object.fromEntries(h.map((k, i) => [k, x[i] == null ? "" : x[i]]))); };
    const labels = rows("labels"), refs = rows("concept-sources");
    back.concepts = rows("concepts").map(c => Object.assign(c, { altLabels: labels.filter(l => l.id === c.id && l.kind === "altLabel").map(l => l.label), refs: refs.filter(r => r.id === c.id) }));
    back.hierarchy = rows("hierarchy"); back.related = rows("related"); const fm = rows("facets");
    back.facets = [...new Set(fm.map(f => f.facet))].map(id => ({ id, uri: snap.scheme.uri.replace(/\/?$/, "/") + "facet/" + id, label: fm.find(f => f.facet === id).facetLabel, members: fm.filter(f => f.facet === id).map(f => f.concept) }));
    back.mappings = rows("mappings"); back.assignments = rows("assignments"); const ar = rows("assertion-sources"); back.assertions = rows("assertions").map(a => Object.assign(a, { refs: ar.filter(r => r.id === a.id).map(r => ({ sourceId: r.sourceId, locator: r.locator })) }));
    const av = rows("activations"); back.assertions.forEach(a => { const v = av.find(x => x.id === a.id); if (v) { const o = Object.assign({}, v); delete o.id; a.activation = o; } });
    const qi = rows("qualifier-items"), qs = rows("qualifier-sources");
    back.qualifiers = rows("qualifiers").map(q => Object.assign(q, { items: qi.filter(x => x.id === q.id).map(x => ({ n: x.n, role: x.role, text: x.text })), refs: qs.filter(r => r.id === q.id).map(r => ({ sourceId: r.sourceId, locator: r.locator })) })); return back; };
  const csvGet = n => readCsv(files[n + ".csv"].toString("utf8"));
  same("CSV tables rebuild the same triples", triples(fromTables(csvGet)));
  let xl = null; try { xl = readXlsx(files["heat-taxonomy.xlsx"]); same("XLSX sheets rebuild the same triples (ZIP and CRC read back)", triples(fromTables(n => xl.sheets[n]))); } catch (e) { ok("XLSX reads back", false, e.message); }
  const sch = JSON.parse(files["tables.schema.json"].toString("utf8")).$defs;
  ok("Every table, empty or not, matches its schema", Object.entries(TABLES).every(([f]) => { const h = csvGet(f.replace(/\.csv$/, ""))[0], d = sch[f.replace(/\.csv$/, "")]; return d && JSON.stringify(h) === JSON.stringify(d.required) && csvGet(f.replace(/\.csv$/, "")).slice(1).every(r => r.length === h.length); }), `${Object.keys(TABLES).length} tables; assignments ${snap.assignments.length} rows, assertions ${snap.assertions.length} rows`);
  ok("XLSX has a data dictionary covering every column", xl && Object.keys(TABLES).every(f => TABLES[f].cols.every(c => xl.sheets.Dictionary.some(r => r[0] === f.replace(/\.csv$/, "") && r[1] === c && r[2]))), "Dictionary sheet");
  ok("XLSX holds no formula and no macro part", files["heat-taxonomy.xlsx"].indexOf("<f>") < 0 && !(xl && xl.parts.some(p => /vba|macro/i.test(p))), "inline strings only");
  const ids = new Set(snap.concepts.map(c => c.id));
  const jsonIds = JSON.parse(files["snapshot.json"].toString("utf8")).concepts.map(c => c.id), csvIds = csvGet("concepts").slice(1).map(r => r[0]), xlIds = xl ? xl.sheets.concepts.slice(1).map(r => r[0]) : [];
  const ttlIds = ttl ? ttl.filter(t => t[1] === NS.skos + "notation" && t[0].indexOf("/facet/") < 0).map(t => t[2].lit) : [];
  ok("The same concept ids in JSON, CSV, XLSX and Turtle", [jsonIds, csvIds, xlIds, ttlIds].every(a => a.length === ids.size && a.every(x => ids.has(x))), `${ids.size} ids in each`);
  // orphans
  const orph = [].concat(snap.hierarchy.filter(h => !ids.has(h.narrower) || !ids.has(h.broader)).map(h => "hierarchy " + h.narrower), snap.related.filter(r => !ids.has(r.from) || !ids.has(r.to)).map(r => "related " + r.from),
    snap.assignments.filter(a => !ids.has(a.concept)).map(a => a.id), snap.facets.flatMap(f => f.members.filter(m => !ids.has(m))), snap.concepts.filter(c => !snap.facets.some(f => f.members.includes(c.id))).map(c => "no facet " + c.id),
    snap.concepts.flatMap(c => c.refs.filter(r => !snap.sources.some(s => s.id === r.sourceId && (s.checked === "passed" || s.checked === "site file"))).map(r => `${c.id} cites ${r.sourceId} (not passed or unknown)`)));
  ok("No orphan link, member, tag or unchecked source", !orph.length, orph.length ? orph.slice(0, 5).join("; ") : "none");
  const exc = snap.excluded || { mappingsToNonConcepts: [] };
  ok("Mappings only to concept targets", snap.mappings.every(m => MAPPING_PREDICATES.has(m.predicate)) && !(exc.mappingsToNonConcepts || []).some(id => snap.mappings.some(m => m.id === id)), `${snap.mappings.length} kept${snap.release ? "" : "; refused " + exc.mappingsToNonConcepts.length}`);
  // stale hashes
  const man = JSON.parse(files["manifest.json"].toString("utf8")); const stale = man.files.filter(f => sha(files[f.name]) !== f.sha256 || files[f.name].length !== f.bytes).map(f => f.name);
  ok("Manifest hashes match every file", !stale.length && man.files.length === Object.keys(files).length - 1, stale.join(", ") || `${man.files.length} files`);
  ok("Every file carries the same snapshot hash", files["scheme.ttl"].toString("utf8").includes(snap.snapshotHash) && files["snapshot.json"].toString("utf8").includes(snap.snapshotHash) && man.snapshotHash === snap.snapshotHash, snap.snapshotHash.slice(0, 16));
  if (snap.release) ok("A public release names its version and date, and its manifest holds no exclusion list", man.scheme.releaseDate === snap.release.releaseDate && man.scheme.version === snap.release.version && !("excluded" in man) && !/withheld|excluded/i.test(files["manifest.json"].toString("utf8")), `${man.scheme.version}, ${man.scheme.releaseDate}`);
  else ok("No release date, no version, nothing marked published", man.scheme.releaseDate === null && man.scheme.version === null && !/"published"\s*:\s*true/.test(files["manifest.json"].toString("utf8")), "releaseDate null, version null");
  // formula guard and text
  const csvText = Object.keys(TABLES).map(n => files[n].toString("utf8")).join("\n");
  ok("No CSV cell starts with = + - @ unguarded", !csvText.split(/\r\n/).some(line => line.split(",").some(c => /^"?[=+@\t]/.test(c) || /^"?-[^\d]/.test(c))), "guarded with a leading apostrophe; readers drop it");
  ok("UTF-8 throughout, no byte order mark, no replacement characters", Object.entries(files).filter(([n]) => !/\.xlsx$/.test(n)).every(([, b]) => b[0] !== 0xEF && b.toString("utf8").indexOf("\uFFFD") < 0 && Buffer.from(b.toString("utf8"), "utf8").equals(b)), "text files");
  // determinism
  const again = build(opt.rebuild ? opt.rebuild() : snapshot(opt.T, opt.sopt)); const diff = Object.keys(files).filter(n => !again[n] || !again[n].equals(files[n]));
  ok("Two builds give identical bytes", !diff.length, diff.join(", ") || "identical");
  return R;
}

// The join a reader would ask: which records carry this concept, and which sourced statements support them? It never
// answers "none" where nothing has been reviewed, and it names a source that could not be opened.
function answer(snap, T, conceptId) {
  const c = snap.concepts.find(x => x.id === conceptId);
  if (!c) return { state: "not-in-snapshot", say: `${conceptId} is not in this snapshot (a draft, a retired id or a typo).` };
  const tags = snap.assignments.filter(a => a.concept === conceptId);
  if (!snap.assignments.length && !snap.assertions.length) return { state: "unknown", concept: c.prefLabel, say: "No assignment or assertion in this snapshot has been reviewed, so the answer is unknown, not none." };
  const rows = tags.map(a => { const st = snap.assertions.filter(s => s.subject === a.record && s.object === conceptId); const held = (T.assertions || []).filter(s => s.subject === a.record && s.object === conceptId && snap.excluded.assertionsSourceNotPassed.includes(s.id));
    return { record: a.record, quote: a.quote, statements: st.map(s => ({ id: s.id, claim: s.claim, sources: s.sources, limitation: s.limitation })), unavailable: held.map(s => ({ id: s.id, why: "Its source has not passed a check (" + (s.refs || []).map(r => r.sourceId).join(", ") + "), so it supports nothing here." })) }; });
  return { state: rows.length ? "answered" : "no-reviewed-tags", concept: c.prefLabel, rows };
}
// The same question written as SPARQL, for a reader with a triple store. Shown, not run: no SPARQL engine is installed.
const SPARQL = `PREFIX skos: <${NS.skos}>
PREFIX prov: <${NS.prov}>
PREFIX cs: <{scheme}vocab#>
SELECT ?record ?quote ?claim ?source WHERE {
  ?concept skos:notation "{id}" .
  ?tag a cs:Assignment ; cs:concept ?concept ; cs:record ?record ; cs:quote ?quote .
  OPTIONAL { ?st a cs:Assertion ; cs:subjectRecord ?record ; cs:object ?concept ; cs:claim ?claim ; prov:wasDerivedFrom ?source . }
}`;

function external(dir) {
  const R = [], run = (cmd, args) => { try { return { ok: true, out: cp.execFileSync(cmd, args, { encoding: "utf8", stdio: ["ignore", "pipe", "pipe"], timeout: 120000 }) }; } catch (e) { return { ok: false, out: String(e.stderr || e.message).slice(0, 300) }; } };
  const py = run("python3", ["-I", "-c", "import openpyxl,sys\nwb=openpyxl.load_workbook(sys.argv[1]);print(len(wb.sheetnames),wb['concepts'].max_row)", path.join(dir, "heat-taxonomy.xlsx")]);
  R.push({ name: "XLSX reopens in openpyxl", pass: py.ok ? true : null, detail: py.ok ? "sheets, concept rows: " + py.out.trim() : "unavailable: " + py.out });
  const tmp = fs.mkdtempSync(path.join(require("os").tmpdir(), "tx06-"));
  const so = run("soffice", ["--headless", "--convert-to", "csv", "--outdir", tmp, path.join(dir, "heat-taxonomy.xlsx")]);
  const out = path.join(tmp, "heat-taxonomy.csv");
  R.push({ name: "XLSX reopens in LibreOffice (first sheet to CSV)", pass: so.ok && fs.existsSync(out) ? true : null, detail: so.ok && fs.existsSync(out) ? fs.readFileSync(out, "utf8").split("\n")[0].slice(0, 80) : "unavailable: " + so.out });
  const rdf = run("python3", ["-I", "-c", "import rdflib"]);
  R.push({ name: "Standards-aware RDF parse (rdflib, Jena riot or Raptor rapper)", pass: null, detail: rdf.ok ? "rdflib present but not used: adding it is a new dependency" : "unavailable: no standards-aware RDF parser is installed and none is added without asking. The own strict readers above are run instead." });
  return R;
}

function main() {
  const a = process.argv.slice(2), fiction = a.includes("--fiction"), check = a.includes("--check"), oi = a.indexOf("--out");
  const base = oi >= 0 ? path.resolve(a[oi + 1]) : DEFAULT_OUT;
  const served = ["research/taxonomy-preview"].map(p => path.join(L.ROOT, p));
  if (base.startsWith(L.ROOT + path.sep) && !served.some(p => base === p || base.startsWith(p + path.sep))) { console.error(`serialize-06: refusing ${base}: inside the checkout only research/taxonomy-preview/ (git-ignored) is allowed.`); process.exit(2); }
  const jobs = check ? ["real", "fiction"] : [fiction ? "fiction" : "real"]; let failed = 0;
  for (const job of jobs) {
    let T, sopt = {};
    if (job === "fiction") { const f = fictionT(); T = f.T; sopt = f.opt; } else { T = L.load(); T.mappingsFlat = []; }
    const snap = snapshot(T, sopt), files = build(snap), dir = path.join(base, job);
    fs.rmSync(dir, { recursive: true, force: true }); fs.mkdirSync(dir, { recursive: true }); for (const [n, b] of Object.entries(files)) fs.writeFileSync(path.join(dir, n), b);
    console.log(`serialize-06 ${job}: ${snap.concepts.length} concepts, ${snap.assignments.length} assignments, ${snap.assertions.length} assertions, ${Object.keys(files).length} files -> ${path.relative(L.ROOT, dir) || dir}`);
    if (check) {
      const R = checks(snap, files, { T, sopt }).concat(external(dir));
      const id = job === "fiction" ? "FX-C-000003" : snap.concepts.find(c => /shade/i.test(c.prefLabel)).id;
      const q = answer(snap, T, id); R.push({ name: `Join query on ${id}: answers, names unavailable sources, never "none" when unreviewed`, pass: job === "fiction" ? q.state === "answered" && q.rows.some(r => r.statements.length) && q.rows.some(r => r.unavailable.length) : (snap.assignments.length || snap.assertions.length ? q.state === "answered" : q.state === "unknown"), detail: JSON.stringify(q).slice(0, 240) });
      for (const r of R) { console.log(`  ${r.pass === true ? "pass" : r.pass === false ? "FAIL" : "n/a "}  ${r.name}: ${r.detail}`); if (r.pass === false) failed++; }
    }
  }
  if (failed) process.exit(1);
}
if (require.main === module) main();
module.exports = { VERSION, normRefs, refText, snapshot, fictionT, triples, build, checks, answer, SPARQL, readTurtle, readJsonld, readXlsx, readCsv, toTurtle, toJsonld, cellText, uncell, canon, guessLang };
