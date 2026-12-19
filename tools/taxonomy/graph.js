// Heat taxonomy graph (Phase 6.0, Prompt 04): statements, a deterministic adjacency index, one-hop neighbours and a
// deliberate, capped second step. Node only; the build turns its output into static previews and JSON.
//
// Rules this module keeps, each tested in tools/taxonomy/test.js:
//  - Two layers never mix. A concept's place in the hierarchy (broader, related) is navigation, not evidence. A
//    statement (an assertion with one of the kit's predicates) is an empirical claim and carries its sources,
//    jurisdiction, period, uncertainty and direction. A tag says a record concerns a concept; it claims nothing else.
//  - No predicate is transitive (data/taxonomy/predicates.json says so for each). A->B and B->C never produce A->C:
//    there is no closure function here, and the second step returns paths, each marked "not evidence of A->C".
//  - A broader concept never inherits a narrower concept's statements or results: statementsAbout() reads the node's
//    own edges only, and narrower concepts are listed for navigation, labelled as such.
//  - An incoming edge is shown from the other end as a reverse view, labelled, never as a new claim.
//  - Repeated ids are refused when the graph is built; traversal is capped and says when it stopped.
"use strict";
const L = require("./lib.js");

const KIND = {
  hierarchy: "Hierarchy: a narrower concept (navigation, not evidence)",
  related: "Related concept (navigation, not evidence)",
  tag: "Tag: the record concerns this concept (no other claim)",
  candidate: "Candidate tag, awaiting review (not a tag)",
  site: "Explicit link in Common Shade's own data",
  statement: "Statement (an empirical claim with its sources)"
};
const CAP = { neighbours: 200, second: 25, examined: 400 };

// mode "release": approved concepts and approved tags only. mode "candidate": drafts and candidates too, each labelled.
function build(T, opts = {}) {
  const mode = opts.mode || "release", cand = mode === "candidate";
  const records = opts.records || [];           // [{ id, label, collection, links, tags: [{concept, status, field}], candidates: [...] }]
  const nodes = new Map(), edges = [], seenEdge = new Set();
  const node = (id, n) => { if (nodes.has(id)) throw new Error("repeated node id " + id); nodes.set(id, { id, ...n }); };
  const pub = new Set(T.approved.filter(c => c.status === "approved").map(c => c.id));
  const concepts = cand ? [...T.approved, ...T.candidates] : T.approved.filter(c => pub.has(c.id));
  for (const c of concepts) node(c.id, { type: "concept", kind: L.kindOf(c.dimension), dimension: c.dimension, label: c.label, status: c.status });
  // a record is in the release graph only once it carries an approved tag; until then it stays in the candidate build
  const shown = r => cand || (r.tags || []).some(t => t.status === "approved");
  if (cand) for (const e of T.entities) if (!nodes.has(e.id)) node(e.id, { type: "record", kind: e.type, label: e.label, collection: e.collection, status: "slice" });
  const seenRec = new Set();
  for (const r of records) { if (seenRec.has(r.id)) throw new Error("repeated node id " + r.id); seenRec.add(r.id); if (nodes.has(r.id) || !shown(r)) continue; node(r.id, { type: "record", label: r.label, collection: r.collection }); }
  const edge = e => {
    if (!nodes.has(e.from) || !nodes.has(e.to) || e.from === e.to) return false;
    const key = [e.from, e.kind, e.predicate || "", e.to].join("|");
    if (seenEdge.has(key)) return false; seenEdge.add(key);
    edges.push({ id: "e" + L.sha(key).slice(0, 12), ...e }); return true;
  };
  for (const c of concepts) {
    for (const p of c.broader) edge({ from: c.id, to: p, kind: "hierarchy", label: "narrower than", status: c.status });
    // related is symmetric: a pair declared from either end is one edge, stored low id to high id (05B: pairs declared
    // only on the higher id were dropped before)
    for (const r of c.related) { const [a, b] = c.id < r ? [c.id, r] : [r, c.id]; edge({ from: a, to: b, kind: "related", label: "related to", status: c.status, symmetric: true }); }
  }
  // statements: the kit's predicates, signature-checked, sources and limits carried with them
  const pred = new Map(T.predicates.map(p => [p.id, p]));
  const kindOfNode = id => { const n = nodes.get(id); return n ? n.kind : null; };
  const rejected = [];
  for (const a of T.assertions) {
    if (!cand && a.status !== "approved") continue;
    const p = pred.get(a.predicate);
    // a statement whose subject or object this graph does not hold (a study, in the concept graph) lies outside it, not rejected
    if (p && !cand && (!nodes.has(a.subject) || !nodes.has(a.object))) continue;
    const sig = p && p.from.includes(kindOfNode(a.subject)) && p.to.includes(kindOfNode(a.object));
    if (!sig) { rejected.push({ id: a.id, why: p ? "subject or object is not of the kind the predicate allows" : "unknown predicate" }); continue; }
    edge({ from: a.subject, to: a.object, kind: "statement", predicate: a.predicate, label: a.predicate, status: a.status, statement: statement(a) });
  }
  for (const r of records) {
    for (const t of r.tags || []) if (cand || t.status === "approved") edge({ from: r.id, to: t.concept, kind: "tag", label: "concerns", status: t.status, field: t.field });
    if (cand) for (const t of r.candidates || []) edge({ from: r.id, to: t.concept, kind: "candidate", label: "may concern", status: "review", field: t.field });
    for (const l of r.links || []) edge({ from: r.id, to: l, kind: "site", label: "linked in Common Shade's data", status: "published site data" });
  }
  edges.sort((a, b) => a.from.localeCompare(b.from) || a.kind.localeCompare(b.kind) || (a.predicate || "").localeCompare(b.predicate || "") || a.to.localeCompare(b.to));
  const adj = new Map([...nodes.keys()].sort().map(id => [id, { out: [], in: [] }]));
  edges.forEach((e, i) => { adj.get(e.from).out.push(i); adj.get(e.to).in.push(i); });
  return { mode, nodes, edges, adj, rejected };
}

function statement(a) {
  return {
    id: a.id, subject: a.subject, predicate: a.predicate, object: a.object, claim: a.claim,
    sources: a.refs, jurisdiction: a.jurisdiction || null, period: a.period || null, scope: a.scope || null,
    uncertainty: { certainty: a.certainty || null, limitation: a.limitation || null },
    direction: "subject to object: " + a.predicate + " is read from " + a.subject + " to " + a.object + " only",
    transitive: false
  };
}

// one hop: outgoing edges as stated; incoming edges as a reverse view, labelled
function neighbours(G, id, opts = {}) {
  const a = G.adj.get(id); if (!a) return null;
  const cap = opts.cap || CAP.neighbours, rows = [];
  for (const i of a.out) { const e = G.edges[i]; rows.push({ edge: e.id, kind: e.kind, other: e.to, direction: "outgoing", label: e.label, view: "as stated", status: e.status, statement: e.statement || null }); }
  for (const i of a.in) {
    const e = G.edges[i];
    rows.push({ edge: e.id, kind: e.kind, other: e.from, direction: "incoming", status: e.status, statement: e.statement || null,
      label: e.symmetric ? e.label : "reverse view of: " + e.from + " " + e.label + " " + id,
      view: e.symmetric ? "as stated" : "reverse view: not a new claim" });
  }
  rows.sort((x, y) => x.kind.localeCompare(y.kind) || x.direction.localeCompare(y.direction) || x.other.localeCompare(y.other));
  return { id, rows: rows.slice(0, cap), truncated: rows.length > cap ? rows.length - cap : 0 };
}

// the deliberate second step: only through one chosen neighbour, capped, never closing a path into a claim
function secondStep(G, id, via, opts = {}) {
  const first = neighbours(G, id); if (!first) return null;
  if (!first.rows.some(r => r.other === via)) return { id, via, rows: [], note: via + " is not a neighbour of " + id + "; nothing is traversed." };
  const cap = opts.cap || CAP.second, seen = new Set([id, via]), rows = [];
  let examined = 0, stopped = false;
  for (const r of neighbours(G, via, { cap: CAP.examined }).rows) {
    if (++examined > CAP.examined) { stopped = true; break; }
    if (seen.has(r.other)) continue;          // repeated id: a node already on the path is never revisited
    seen.add(r.other);
    rows.push({ ...r, path: [id, via, r.other], note: "A path through " + via + ". " + id + " -> " + via + " and " + via + " -> " + r.other + " is not evidence of " + id + " -> " + r.other + "." });
    if (rows.length >= cap) { stopped = true; break; }
  }
  return { id, via, rows, capped: stopped, cap };
}

// a node's own statements; a broader concept never inherits its narrower concepts' statements or results
function statementsAbout(G, id) {
  const a = G.adj.get(id); if (!a) return { id, own: [], narrower: [] };
  const own = [...a.out, ...a.in].map(i => G.edges[i]).filter(e => e.kind === "statement").map(e => ({ ...e.statement, view: e.from === id ? "as stated" : "reverse view: not a new claim" }));
  const narrower = a.in.map(i => G.edges[i]).filter(e => e.kind === "hierarchy").map(e => ({ id: e.from, note: "Narrower concept, for navigation. Its statements and results are its own and are not shown here." }));
  return { id, own, narrower };
}

// the only closure in this module: over the declared hierarchy, for navigation and filters, never over statements
function hierarchyAncestors(G, id) {
  const out = []; const seen = new Set([id]); let frontier = [id];
  while (frontier.length && out.length < CAP.examined) {
    const next = [];
    for (const n of frontier) for (const i of (G.adj.get(n) || { out: [] }).out) { const e = G.edges[i]; if (e.kind === "hierarchy" && !seen.has(e.to)) { seen.add(e.to); out.push(e.to); next.push(e.to); } }
    frontier = next;
  }
  return out.sort();
}

// related records for a record page: explicit site links shared, or a shared approved tag; each with its reason
function relatedRecords(G, id, opts = {}) {
  const a = G.adj.get(id); if (!a) return [];
  const label = x => (G.nodes.get(x) || {}).label || x, roots = opts.roots || new Set();
  const mine = a.out.map(i => G.edges[i]).filter(e => (e.kind === "site" || (e.kind === "tag" && !roots.has(e.to))));
  const by = new Map();
  for (const e of mine) for (const i of G.adj.get(e.to).in) {
    const f = G.edges[i]; if (f.from === id || f.kind !== e.kind) continue;
    const r = by.get(f.from) || { id: f.from, label: label(f.from), because: [] };
    r.because.push(e.kind === "site" ? { kind: "explicit link", via: e.to, text: "Both are linked to " + label(e.to) + " in Common Shade's data", status: f.status } : { kind: "shared concept", via: e.to, text: "Both concern " + label(e.to), status: f.status === "approved" && e.status === "approved" ? "approved" : "draft, not public" });
    by.set(f.from, r);
  }
  return [...by.values()].sort((x, y) => y.because.length - x.because.length || x.id.localeCompare(y.id)).slice(0, opts.cap || 5);
}

function counts(G) {
  const by = {}; for (const e of G.edges) by[e.kind] = (by[e.kind] || 0) + 1;
  const nt = {}; for (const n of G.nodes.values()) nt[n.type] = (nt[n.type] || 0) + 1;
  return { nodes: G.nodes.size, nodeTypes: nt, edges: G.edges.length, edgeKinds: by, rejectedStatements: G.rejected.length };
}

// adjacency as JSON: deterministic, sharded by the id prefix (route) so a page loads only its own shard
function adjacencyShards(G) {
  const shards = {};
  for (const [id, a] of G.adj) {
    const key = L.CONCEPT_ID.test(id) ? "concepts-" + (G.nodes.get(id).dimension || "x") : L.collectionOf(id);
    (shards[key] = shards[key] || {})[id] = { out: a.out.map(i => G.edges[i].id), in: a.in.map(i => G.edges[i].id) };
  }
  return shards;
}

module.exports = { build, statement, neighbours, secondStep, statementsAbout, hierarchyAncestors, relatedRecords, counts, adjacencyShards, KIND, CAP };
