#!/usr/bin/env node
"use strict";
// Assignments that rest on a recorded decision (Phases 6.1 and 6.2). An assignment reaches the public edition only when
// every check below passes at build time; otherwise it is held, with the reason in the private audit:
//   - its status is approved, its reviewRef names a decision recorded in data/taxonomy/registry/approvals.json, and the
//     approval record for this assignment id names the same decision;
//   - the source record is found through its collection's adapter, every quoted word sits in the field it names, and the
//     fingerprint of those fields still matches the one bound at approval (a changed or withdrawn record holds the tag);
//   - the concept is approved, published and unchanged since its own approval, and since this binding;
//   - the binding fingerprint (record, concept, fields, words, meaning, source and concept fingerprints) matches;
//   - it does not repeat a negative-control row of the review batch (a control is never promoted);
//   - its meaning says what the tag does not report.
// A string alone never confers approval: the decision, the binding and the content must all agree.
//   node tools/taxonomy/assign-61.js            report every assignment's state (writes nothing)
//   node tools/taxonomy/assign-61.js --bind ID  bind one approved assignment to its decision (refuses on any failed check)
const fs = require("fs"), path = require("path"), crypto = require("crypto");
const L = require("./lib.js");
const sha = s => crypto.createHash("sha256").update(s).digest("hex");

// collection adapters: where a record lives, its stable key, its public page, and the fields a tag may rest on
const ADAPTERS = {
  solution: {
    files: ["research/2026-10/passive_solutions.json", "research/2026-10/active_solutions.json"],
    find(id) { for (const f of this.files) { const d = L.readJSON(path.join(L.ROOT, f)); const a = Array.isArray(d) ? d : Object.values(d).find(Array.isArray) || []; const r = a.find(x => x.id === id); if (r) return { file: f, rec: r }; } return null; },
    page: id => `/solutions/${id}/`, label: r => r.name,
    fields: ["name", "mechanism.text", "places", "settings"]
  }
};
const get = (o, f) => f.split(".").reduce((v, k) => v == null ? v : v[k], o);
const asText = v => Array.isArray(v) ? v.join(" | ") : v == null ? "" : String(v);
const parts = a => ({ fields: String(a.field).split(";").map(s => s.trim()).filter(Boolean), quotes: String(a.quote || "").split(";").map(s => s.trim()).filter(Boolean) });
// Phase 6.2A: any collection classify.js reads. A cohort tag rests on the record's own field value that the lookup maps
// to the concept; the check reruns the same classifier, so the tag holds the moment the record or the lookup changes.
// The fingerprint is the classifier's own record hash (a change to any field holds the tag).
const PAGES = { solutions: id => `/solutions/${id}/`, solutions_sx: id => `/solutions/${id}/`, heat_tools: id => `/heat-tools/${id}/`,
  lk_practices: id => `/living-knowledge/${id}/`, businesses: id => `/heat-economy/businesses/${id}/`, cities: id => `/cities/${id}/`,
  opportunities: id => `/opportunities/${id}/`, glossary: id => `/glossary/#${id}`, organisations: id => `/heat-network/#${id}`,
  hap_archive: id => `/resources/heat-action-plans/india/#${id}`, funding_programmes: id => `/heat-economy/money/#${id}`, signals: id => `/signals/#${id}`,
  insurance_products: id => `/paying-when-heat-strikes/insurance/products/#${id}`, loops: id => `/loops/#${id}`, levers: id => `/actions/#${id}` };
const pageCache = new Map();
function pageFor(col, id) {
  const f = PAGES[col]; if (!f) return null;
  const u = f(id), [p, frag] = u.split("#"), file = path.join(L.ROOT, p.replace(/^\//, ""), "index.html");
  if (!pageCache.has(file)) pageCache.set(file, fs.existsSync(file) ? fs.readFileSync(file, "utf8") : null);
  const html = pageCache.get(file); if (html == null) return null;
  return !frag || html.includes(`id="${frag}"`) ? u : null;
}
let CLS = null;
// a record's reader-facing name: the collection's subject field, else a common name field, else its id
const labelOf = (c, row) => { const r = row.rec || row; const v = [...(Array.isArray(c.subject) ? c.subject : [c.subject]), "name", "title", "label", "term", "city"].map(f => r && r[f]).find(x => typeof x === "string" && x.trim()); return String(v || row.id).slice(0, 120); };
function cohortSource(a, col, id) {
  if (!CLS) { const CL = require("./collections.js"), C = require("./classify.js"); CLS = { C, cb: C.codebook(), cols: new Map(CL.COLLECTIONS.map(c => [c.name, c])), rows: new Map() }; }
  const c = CLS.cols.get(col); if (!c) return { why: `no adapter for collection ${col}` };
  if (!CLS.rows.has(col)) CLS.rows.set(col, new Map(c.load().rows.map(r => [String(r.id), r])));
  const rec = CLS.rows.get(col).get(String(id)); if (!rec) return { why: `record ${a.record} was not found (withdrawn or renamed)` };
  const r = CLS.C.classifyRow(CLS.cb, c, rec);
  if (!r.assignments.some(t => t.method === "direct" && t.concept === a.concept && String(t.field) === String(a.field))) return { why: `the record's ${a.field} no longer maps to ${a.concept}` };
  const label = labelOf(c, rec);
  return { col, id, file: c.file, rec, fp: r.sourceHash, page: pageFor(col, id), label: String(label) };
}
function source(a) {
  const [col, id] = String(a.record).split(/:(.+)/);
  // "solutions:" is the canonical collection id and "solution:" its alias (Phase 6.2B): a record approved under either resolves
  if (!ADAPTERS[col]) { const r = cohortSource(a, col, id); if (r.why && col === "solutions" && ADAPTERS.solution) { const alt = source(Object.assign({}, a, { record: "solution:" + id })); if (!alt.why) return alt; } return r; }
  const ad = ADAPTERS[col];
  const hit = ad.find(id); if (!hit) return { why: `record ${a.record} was not found (withdrawn or renamed)` };
  const { fields, quotes } = parts(a);
  if (!fields.length || fields.length !== quotes.length) return { why: "each field needs its own quoted words" };
  if (fields.some(f => !ad.fields.includes(f))) return { why: `a field is not one a tag may rest on (${fields.join(", ")})` };
  for (let i = 0; i < fields.length; i++) { const v = get(hit.rec, fields[i]); const words = asText(v); const ok = Array.isArray(v) ? v.includes(quotes[i]) : words.toLowerCase().includes(quotes[i].toLowerCase()); if (!ok) return { why: `"${quotes[i]}" is not in ${fields[i]}` }; }
  const fp = sha(JSON.stringify(fields.map(f => [f, get(hit.rec, f)])));
  return { col, id, file: hit.file, rec: hit.rec, fp, page: ad.page(id), label: ad.label(hit.rec) };
}
function controls() {
  const f = path.join(L.DATA, "review", "batch-04a.json");
  if (!fs.existsSync(f)) return [];
  return L.readJSON(f).items.filter(i => i.group === "control").map(i => ({ id: i.id, record: String(i.record).replace(/^solutions:/, "solution:").replace(/^insurance_products:/, "insurance-product:"), concept: i.proposed && i.proposed.id, field: (String(i.field).match(/\]\s*([\w.]+)=/) || [])[1] }));
}
const binding = (a, src, conceptHash) => sha(JSON.stringify([a.id, a.record, a.concept, a.field, a.quote, a.meaning, a.method, src.fp, conceptHash]));

// one assignment: null when it may be published, otherwise the reason it is held
function check(a, T, A, published) {
  if (a.status !== "approved") return "not approved";
  const rec = (A.records || {})[a.id];
  if (!rec) return "no approval record for this assignment";
  const dec = (A.decisions || {})[rec.decision];
  if (!dec) return "the approval names no recorded decision";
  if (a.reviewRef !== rec.decision) return "reviewRef differs from the recorded decision";
  if (!a.meaning || !/does not report/i.test(a.meaning)) return "its meaning does not say what the tag does not report";
  const c = T.approved.find(x => x.id === a.concept);
  if (!c || c.status !== "approved") return `concept ${a.concept} is not approved`;
  if (published && !published.has(a.concept)) return `concept ${a.concept} is not in the public edition`;
  const ch = L.contentHash(c);
  if (!(A.concepts || {})[c.id] || A.concepts[c.id].hash !== ch) return "the concept changed since its approval";
  if (rec.concept !== ch) return "the concept changed since this binding";
  const src = source(a); if (src.why) return src.why;
  const ctl = controls().find(x => x.record === a.record && x.concept === a.concept && parts(a).fields.includes(x.field));
  if (ctl) return `repeats negative control ${ctl.id}; a control is never promoted`;
  if (rec.source !== src.fp) return "the source record changed since this binding";
  if (rec.hash !== binding(a, src, ch)) return "the binding fingerprint does not match";
  return null;
}
// the published records an assignment points at, for pages (only assignments in the public snapshot)
function targets(assignments) {
  const out = {};
  for (const a of assignments || []) { const s = source(a); if (s.why) continue; (out[a.concept] = out[a.concept] || []).push({ id: a.id, record: a.record, page: s.page, label: s.label, field: a.field, meaning: a.meaning }); }
  return out;
}
module.exports = { ADAPTERS, PAGES, labelOf, pageFor, source, check, controls, binding, targets, sha };

if (require.main === module) {
  const T = L.load(), A = T.approvals;
  const i = process.argv.indexOf("--bind");
  if (i > 0) {
    const id = process.argv[i + 1], a = T.assignments.find(x => x.id === id);
    if (!a) throw new Error("no assignment " + id);
    if (a.status !== "approved" || !(A.decisions || {})[a.reviewRef]) throw new Error("bind refused: the assignment is not approved under a recorded decision");
    const c = T.approved.find(x => x.id === a.concept), ch = L.contentHash(c), src = source(a);
    if (src.why) throw new Error("bind refused: " + src.why);
    A.records = A.records || {};
    A.records[id] = { decision: a.reviewRef, hash: binding(a, src, ch), source: src.fp, concept: ch, sourceFile: src.file };
    const why = check(a, T, A, null); if (why) throw new Error("bind refused: " + why);
    // the research file is the source the registry is built from (tools/taxonomy/build.js); write both so they agree
    const src2 = path.join(L.ROOT, "research", "2026-12", "heat-taxonomy", "approvals.json"), R2 = JSON.parse(fs.readFileSync(src2, "utf8"));
    R2.decisions[a.reviewRef] = A.decisions[a.reviewRef]; R2.records = Object.assign(R2.records || {}, { [id]: A.records[id] });
    fs.writeFileSync(src2, JSON.stringify(R2, null, 1) + "\n");
    fs.writeFileSync(path.join(L.DATA, "registry", "approvals.json"), JSON.stringify(A, null, 1) + "\n");
    console.log(`bound ${id} to ${a.reviewRef}`);
  } else for (const a of T.assignments) console.log(a.id, check(a, T, A, null) || "publishable");
}
