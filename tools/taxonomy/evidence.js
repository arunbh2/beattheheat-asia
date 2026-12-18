// Heat taxonomy, Prompt 04A work package B: draft evidence statements and a bounded review batch. Node only, no network.
//
//   node tools/taxonomy/evidence.js           write the gated drafts, the review batch and its unlock preview
//   node tools/taxonomy/evidence.js --check   fail if a written file differs from what the inputs give
//
// Rules this module keeps (tested in tools/taxonomy/test.js):
//  - A statement is "supported (draft)" only when every reference passes: a staged source through source-gate found()
//    with every term, or a site file whose named field holds the exact anchor. Otherwise it is "held", naming what is
//    missing. Nothing here is approved: status stays draft and reviewRef null, and none of it reaches the release graph.
//  - Every subject is a real record id (an eligible record, a framework mapping or the framework itself) and every
//    concept object exists; a predicate is one of the kit's eighteen, or the mapping's own relationship, named as such.
//  - A gap is recorded where the sources read do not carry a fact. A gap draws no edge.
//  - The review batch is chosen by rule from the existing queue (data/taxonomy/classification/review-queue.csv); the
//    unlock preview says what approving one item would add to the release graph, computed, never typed.
"use strict";
const fs = require("fs"), path = require("path");
const L = require("./lib.js"), G = require("./graph.js"), E = require("./explore.js");
const SG = require("../source-gate.js");

const DIR = path.join(L.DATA, "evidence"), RDIR = path.join(L.DATA, "review");
const SRC = path.join(DIR, "drafts-04a.src.json");
const OUT = { drafts: path.join(DIR, "drafts-04a.json"), batch: path.join(RDIR, "batch-04a.json"), unlock: path.join(RDIR, "unlock-04a.json") };
const KINDS = ["association", "causal estimate", "mechanistic hypothesis", "implementation record", "simulation", "projection", "recommendation", "formal requirement"];

// a site field path such as effect[0].place, read without eval
function field(rec, p) {
  let v = rec;
  for (const part of p.split(".")) {
    const m = /^([A-Za-z_]+)(?:\[(\d+)\])?$/.exec(part); if (!m || v == null) return undefined;
    if (typeof v !== "object" || !Object.prototype.hasOwnProperty.call(v, m[1])) return undefined;
    v = v[m[1]]; if (m[2] !== undefined) v = Array.isArray(v) ? v[+m[2]] : undefined;
  }
  return v;
}
function siteRef(ref) {
  const file = ref.sourceId.slice(5), m = /^id=([^;]+); field=(.+)$/.exec(ref.locator || "");
  if (!m || !fs.existsSync(path.join(L.ROOT, file))) return { ok: false, why: "site file or locator not found" };
  const j = L.readJSON(path.join(L.ROOT, file)), list = Array.isArray(j) ? j : Object.values(j).find(Array.isArray) || [];
  const rec = list.find(x => x && x.id === m[1]); if (!rec) return { ok: false, why: "record not in the site file" };
  const v = field(rec, m[2]); if (typeof v !== "string") return { ok: false, why: "field is not text" };
  return v.includes(ref.anchor) ? { ok: true } : { ok: false, why: "anchor not in the field" };
}
function gateRef(ref) {
  if (ref.sourceId.startsWith("site:")) return siteRef(ref);
  const r = SG.get(ref.sourceId); if (!r) return { ok: false, why: "source not staged" };
  const missing = (ref.terms || []).filter(t => !(r.terms || {})[t]);
  if (!ref.terms || !ref.terms.length) return { ok: false, why: "no terms named" };
  return SG.found(ref.sourceId, ref.terms) ? { ok: true } : { ok: false, why: missing.length ? "terms not found: " + missing.join("; ") : "source did not pass" };
}

function build() {
  const src = L.readJSON(SRC), { T, records } = E.snapshot();
  const recIds = new Set(records.map(r => r.id)), concepts = new Set(T.approved.map(c => c.id));
  const fmaps = new Map(L.readJSON(path.join(L.DATA, "framework-mappings", "india-icft-2026-12.json")).records.map(r => [r.id, r]));
  const preds = new Set(L.readJSON(path.join(L.DATA, "predicates.json")).predicates.map(p => p.id));
  const errors = [], ids = new Set();
  const subjOk = s => recIds.has(s) || fmaps.has(s) || s === "framework:icft-2026-12";
  const objOk = o => concepts.has(o) || /^study:src-/.test(o) || /^icft-p-/.test(o);
  const out = { _meta: { what: "Prompt 04A draft evidence statements, gated by tools/taxonomy/evidence.js. Drafts only: status draft, reviewRef null, not in the release graph, not public.", version: src._meta.version, source: "data/taxonomy/evidence/drafts-04a.src.json" }, investigations: [], counts: {} };
  let shown = 0, held = 0, gaps = 0;
  for (const inv of src.investigations) {
    for (const r of inv.records) if (!subjOk(r)) errors.push(`${inv.id}: unknown record ${r}`);
    const st = [];
    for (const s of inv.statements) {
      if (ids.has(s.id)) errors.push("duplicate id " + s.id); ids.add(s.id);
      if (!subjOk(s.subject)) errors.push(`${s.id}: unknown subject ${s.subject}`);
      if (!objOk(s.object)) errors.push(`${s.id}: unknown object ${s.object}`);
      if (!s.edgeFamily && !preds.has(s.predicate)) errors.push(`${s.id}: predicate ${s.predicate} is not one of the kit's`);
      if (s.edgeFamily === "framework-mapping" && fmaps.get(s.subject)?.assessment !== s.predicate) errors.push(`${s.id}: the mapping's own relationship is ${fmaps.get(s.subject)?.assessment}`);
      if (!KINDS.includes(s.evidenceKind)) errors.push(`${s.id}: evidence kind ${s.evidenceKind}`);
      if (!s.refs?.length) errors.push(`${s.id}: no reference`);
      const refs = s.refs.map(ref => ({ ...ref, gate: gateRef(ref) }));
      const ok = refs.every(r => r.gate.ok); ok ? shown++ : held++;
      st.push({ ...s, refs, status: "draft", reviewRef: null, gate: ok ? "supported (draft)" : "held" });
    }
    if (st.length < 2 || st.length > 4) errors.push(`${inv.id}: ${st.length} statements (2 to 4 asked)`);
    const gp = inv.gaps.map(g => {
      gaps++;
      const x = { ...g, edge: null };
      if (g.kind === "documented absence") x.gate = SG.found(g.searched[0], g.terms) ? "documented absence (draft)" : "held";
      return x;
    });
    out.investigations.push({ ...inv, statements: st, gaps: gp });
  }
  out.counts = { investigations: out.investigations.length, statements: shown + held, supported: shown, held, gaps };
  return { out, errors, T, records };
}

// ---------- review batch ----------
const PICK = {
  direct: [["loops:school", "CS-C-000077"], ["loops:school", "CS-C-000092"], ["loops:school", "CS-C-000203"], ["solutions:passive_public_shade_structures", "CS-C-000040"], ["insurance_products:prod-vimosewa-heat-v2", "CS-C-000159"], ["insurance_products:prod-vimosewa_heat_2024", "CS-C-000159"], ["insurance_products:prod-vimosewa_heat_2024", "CS-C-000217"], ["glossary:anticipatory", "CS-C-000136"]],
  ambiguous: [["consequences:schoolclose", "CS-C-000040"], ["consequences:schoolclose", "CS-C-000002"], ["levers:keepinschool", "CS-C-000040"], ["levers:keepinschool", "CS-C-000044"], ["levers:keepinschool", "CS-C-000203"], ["city_ecosystem_activities:chennai/che-school-roofs", "CS-C-000040"], ["insurance_products:prod-vimosewa_heat_2024", "CS-C-000050"], ["insurance_products:prod-vimosewa_heat_2024", "CS-C-000056"], ["insurance_products:prod-vimosewa-heat-v2", "CS-C-000056"], ["insurance_products:prod-vimosewa-heat-v2", "CS-C-000152"]],
  control: [["solutions:passive_public_shade_structures", "CS-C-000110", "CS-C-000112"], ["solutions:passive_public_shade_structures", "CS-C-000111", "CS-C-000112"], ["solutions:passive_public_shade_structures", "CS-C-000112", null], ["levers:keepinschool", "CS-C-000134", "CS-C-000137"], ["levers:keepinschool", "CS-C-000137", "CS-C-000134"], ["city_ecosystem_activities:chennai/che-school-roofs", "CS-C-000213", "CS-C-000214"], ["city_ecosystem_activities:chennai/che-school-roofs", "CS-C-000214", "CS-C-000213"]]
};
function csv(text) {
  const rows = []; let row = [], cell = "", q = false;
  for (let i = 0; i < text.length; i++) { const c = text[i];
    if (q) { if (c === '"' && text[i + 1] === '"') { cell += '"'; i++; } else if (c === '"') q = false; else cell += c; }
    else if (c === '"') q = true; else if (c === ",") { row.push(cell); cell = ""; } else if (c === "\n") { row.push(cell); rows.push(row); row = []; cell = ""; } else cell += c; }
  if (cell || row.length) { row.push(cell); rows.push(row); }
  const [h, ...b] = rows; return b.filter(r => r.length === h.length).map(r => Object.fromEntries(h.map((k, i) => [k, r[i]])));
}
function batch(T, records) {
  const q = csv(fs.readFileSync(path.join(L.DATA, "classification", "review-queue.csv"), "utf8"));
  const byC = new Map(T.approved.map(c => [c.id, c])), hash = new Map();
  for (const f of fs.readdirSync(path.join(L.DATA, "classification", "assignments")).filter(f => f.endsWith(".json")))
    for (const r of L.readJSON(path.join(L.DATA, "classification", "assignments", f)).records) hash.set(r.record, r.sourceHash);
  const base = G.counts(G.build(T, { mode: "release", records }));
  const items = [], unlock = [], errors = [];
  const add = (group, rec, concept, rival) => {
    const row = q.find(x => x.record_id === rec && x.proposed_id === concept);
    if (!row) { errors.push(`queue has no row for ${rec} ${concept}`); return; }
    const c = byC.get(concept), id = `rb4a-${String(items.length + 1).padStart(2, "0")}`;
    // what approving this one item would add to the release graph, computed on a copy
    const copy = records.map(r => r.id !== rec ? r : { ...r,
      tags: r.tags.map(t => t.concept === concept ? { ...t, status: "approved" } : t).concat(r.tags.some(t => t.concept === concept) ? [] : r.candidates.filter(t => t.concept === concept).map(t => ({ ...t, status: "approved" }))),
      candidates: r.candidates.filter(t => t.concept !== concept) });
    const Ga = G.build(T, { mode: "release", records: copy }), after = G.counts(Ga);
    const newEdges = Ga.edges.filter(e => e.from === rec || e.to === rec).map(e => `${e.from} -[${e.kind}]-> ${e.to}`).sort();
    unlock.push({ item: id, record: rec, concept, before: base, after, adds: { nodes: after.nodes - base.nodes, edges: after.edges - base.edges }, edges: newEdges, note: "Approving the item alone; no statement, inherited effect or second hop is added." });
    const ctl = group === "control";
    items.push({
      id, group, record: rec, sourceHash: hash.get(rec) || null, source: row.source_refs, field: row.field_locator, method: row.method, queueState: row.state,
      proposed: { id: concept, label: c ? c.label : null, dimension: c ? c.dimension : null },
      whyItFits: row.reason,
      nearMiss: rival ? `${rival} ${byC.get(rival)?.label}: the same field supports this alternative, and at most one of the two can be right` : (c?.nearMiss || c?.exclude || "None recorded in the concept."),
      reviewQuestion: ctl ? `Read the field: does it say ${c?.label}, or ${rival ? byC.get(rival)?.label : "something narrower"}? Accept at most one of the paired alternatives.` : group === "direct" ? `Does the field's exact value mean ${c?.label} as the concept defines it?` : `The match is on a word, not a definition. Does the record as a whole concern ${c?.label}?`,
      consequences: `Accepting adds ${rec} to the release graph with one tag to ${concept} (see the unlock preview); rejecting leaves the record out of the release build. No other record changes.`,
      controlNote: ctl ? "Negative control: paired alternatives read from one field. A batch that accepts both members of a pair shows the review is not reading the field." : null,
      decision: null, reviewRef: null
    });
  };
  for (const g of ["direct", "ambiguous", "control"]) for (const [r, c, rival] of PICK[g]) add(g, r, c, rival);
  return { batch: { _meta: { what: "Prompt 04A review batch: items chosen by rule from the existing review queue, each with the field it rests on, its near miss and the question for a reviewer. Every decision and reviewRef is empty: a person fills them, never this tool. No mass approval: one decision per item.", queue: "data/taxonomy/classification/review-queue.csv", decisionLog: "docs/architecture/TAXONOMY-DECISION-LOG.md" }, counts: { items: items.length, direct: PICK.direct.length, ambiguous: PICK.ambiguous.length, controls: PICK.control.length }, items },
    unlock: { _meta: { what: "Local preview of what approving each batch item alone would add to the release graph (graph.js, mode release). Computed on a copy; nothing is approved." }, releaseNow: base, items: unlock }, errors };
}

function run() {
  const b = build(), r = batch(b.T, b.records);
  return { files: { [OUT.drafts]: L.ser(b.out), [OUT.batch]: L.ser(r.batch), [OUT.unlock]: L.ser(r.unlock) }, errors: b.errors.concat(r.errors), drafts: b.out, batch: r.batch, unlock: r.unlock };
}
module.exports = { run, gateRef, field, KINDS, OUT };

if (require.main === module) {
  const x = run();
  if (x.errors.length) { console.error("evidence: " + x.errors.join("\n  ")); process.exit(1); }
  if (process.argv.includes("--check")) {
    const bad = Object.entries(x.files).filter(([f, v]) => !fs.existsSync(f) || fs.readFileSync(f, "utf8") !== v).map(([f]) => path.relative(L.ROOT, f));
    if (bad.length) { console.error("evidence --check: differs: " + bad.join(", ")); process.exit(1); }
    console.log(`evidence --check: match (${JSON.stringify(x.drafts.counts)}; batch ${x.batch.counts.items})`);
  } else {
    for (const [f, v] of Object.entries(x.files)) { fs.mkdirSync(path.dirname(f), { recursive: true }); fs.writeFileSync(f, v); }
    console.log(`evidence: ${JSON.stringify(x.drafts.counts)}; review batch ${x.batch.counts.items} items`);
  }
}
