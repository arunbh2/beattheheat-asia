// Heat taxonomy, Phase 6.2B: coverage across every collection read, the earlier edition beside this one. Node only, no network.
//
//   node tools/taxonomy/coverage-62b.js                 print the report
//   node tools/taxonomy/coverage-62b.js --json FILE     also write it as JSON
//   node tools/taxonomy/coverage-62b.js --queue         write the compact queue of undecided cohorts outside the checkout
//
// Every figure is counted from data: data/taxonomy/cohorts/collections.json (records read and still awaiting a decision),
// the frozen snapshot of the earlier edition (data/taxonomy/releases/<previous>/snapshot.json) and the public snapshot
// this edition would publish (tools/taxonomy/release-06.js). Records and classifications are counted apart, so a
// collection with many tags on few records never reads as broad. "solution:" counts as "solutions:", one collection.
// Nothing here proposes, approves or links anything: the queue names what is still undecided, nothing more.
"use strict";
const fs = require("fs"), path = require("path");
const L = require("./lib.js"), R = require("./release-06.js");

const STATE = process.env.PHASE61_STATE || path.join(L.ROOT, "..", "beattheheat-asia.phase61-62-state");
const col = r => String(r).split(":")[0].replace(/^solution$/, "solutions");

function side(assignments, concepts) {
  const recs = new Map(), byCol = {}, conceptsUsed = new Set(), facetsUsed = new Set();
  const facetOf = new Map((concepts || []).map(c => [c.id, c.facet]));
  for (const a of assignments) {
    const k = col(a.record), rec = String(a.record).replace(/^solution:/, "solutions:");
    const c = byCol[k] = byCol[k] || { records: new Set(), classifications: 0 };
    c.records.add(rec); c.classifications++; recs.set(rec, true); conceptsUsed.add(a.concept);
    if (facetOf.get(a.concept)) facetsUsed.add(facetOf.get(a.concept));
  }
  return { byCol, records: recs.size, classifications: assignments.length, concepts: conceptsUsed, facets: facetsUsed };
}

function report() {
  const cfg = R.config(), T = L.load(), { snap, audit } = R.publicSnapshot(T, cfg);
  const prev = (cfg.previous || [])[0];
  const pf = prev && path.join(L.DATA, "releases", prev.version, "snapshot.json");
  const before = pf && fs.existsSync(pf) ? L.readJSON(pf) : { assignments: [], assertions: [], mappings: [], concepts: [] };
  const cols = L.readJSON(path.join(L.DATA, "cohorts", "collections.json")).collections;
  const A = side(before.assignments || [], before.concepts), B = side(snap.assignments, snap.concepts);
  const heldBy = {}; for (const h of audit.assignments || []) { const a = T.assignments.find(x => x.id === h.id); if (a) heldBy[col(a.record)] = (heldBy[col(a.record)] || 0) + 1; }
  const rows = cols.map(c => {
    const a = A.byCol[c.collection] || { records: new Set(), classifications: 0 }, b = B.byCol[c.collection] || { records: new Set(), classifications: 0 };
    return { collection: c.collection, name: c.name, processed: c.processed, classifiedBefore: a.records.size, classified: b.records.size, classificationsBefore: a.classifications, classifications: b.classifications,
      pending: c.awaiting, held: heldBy[c.collection] || 0, state: b.records.size ? "classified" : "not yet classified" };
  }).sort((x, y) => x.name < y.name ? -1 : 1);
  const total = snap.concepts.length;
  return {
    edition: { before: prev ? prev.version : null, now: cfg.version },
    collections: rows.length,
    totals: { processed: rows.reduce((n, r) => n + r.processed, 0), classifiedRecords: B.records, classifiedRecordsBefore: A.records, classifications: B.classifications, classificationsBefore: A.classifications,
      pending: rows.reduce((n, r) => n + r.pending, 0), held: (audit.assignments || []).length, assertions: snap.assertions.length, assertionsBefore: (before.assertions || []).length,
      qualifiers: (snap.qualifiers || []).length, mappings: snap.mappings.length, mappingsBefore: (before.mappings || []).length,
      collectionsClassified: rows.filter(r => r.classified).length, collectionsClassifiedBefore: rows.filter(r => r.classifiedBefore).length },
    breadth: { terms: total, termsWithRecords: B.concepts.size, termsWithRecordsBefore: A.concepts.size, termsWithoutRecords: total - B.concepts.size,
      facets: snap.facets.length, facetsWithRecords: B.facets.size, facetsWithRecordsBefore: A.facets.size,
      newTerms: [...B.concepts].filter(x => !A.concepts.has(x)).sort() },
    rows
  };
}

// the compact queue: what is still undecided, by cohort, outside the checkout (never served, never a proposal)
function queue() {
  const dir = path.join(L.DATA, "cohorts"), out = [];
  const A = L.readJSON(path.join(L.DATA, "registry", "approvals.json"));
  const decided = new Set(Object.values(A.decisions || {}).flatMap(d => [].concat(d.cohorts || [], d.rejected || [])));
  for (const f of fs.readdirSync(dir).filter(x => /^packet-.*\.json$/.test(x)).sort()) {
    const p = L.readJSON(path.join(dir, f));
    for (const k of p.cohorts || []) if (!decided.has(k.id)) out.push({ packet: f.replace(/^packet-|\.json$/g, ""), id: k.id, collection: k.collection, concept: k.concept, term: k.term, members: (k.members || []).length, state: k.state });
  }
  return { what: "Cohorts in a frozen packet that no recorded decision names. A queue, not a proposal: nothing here is approved, and a new approval exercise is not started from it unless the owner asks.", at: new Date().toISOString().slice(0, 10), count: out.length, cohorts: out };
}

module.exports = { report, queue };

if (require.main === module) {
  const r = report(), t = r.totals, b = r.breadth;
  console.log(`coverage ${r.edition.before} -> ${r.edition.now} across ${r.collections} collections (${t.processed} records read)`);
  console.log(`  classified records ${t.classifiedRecordsBefore} -> ${t.classifiedRecords}; classifications ${t.classificationsBefore} -> ${t.classifications}; collections classified ${t.collectionsClassifiedBefore} -> ${t.collectionsClassified}`);
  console.log(`  terms with records ${b.termsWithRecordsBefore} -> ${b.termsWithRecords} of ${b.terms} (${b.termsWithoutRecords} without); facets with records ${b.facetsWithRecordsBefore} -> ${b.facetsWithRecords} of ${b.facets}`);
  console.log(`  assertions ${t.assertionsBefore} -> ${t.assertions} (+${t.qualifiers} qualifier${t.qualifiers === 1 ? "" : "s"}); mappings ${t.mappingsBefore} -> ${t.mappings}; pending ${t.pending}; held ${t.held}`);
  for (const x of r.rows) console.log(`  ${x.name.padEnd(42)} read ${String(x.processed).padStart(4)}  records ${String(x.classifiedBefore).padStart(4)} -> ${String(x.classified).padStart(4)}  tags ${String(x.classificationsBefore).padStart(4)} -> ${String(x.classifications).padStart(4)}  pending ${String(x.pending).padStart(4)}  held ${x.held}`);
  const j = process.argv.indexOf("--json"); if (j > 0) fs.writeFileSync(process.argv[j + 1], JSON.stringify(r, null, 1) + "\n");
  if (process.argv.includes("--queue")) { const q = queue(); fs.mkdirSync(STATE, { recursive: true }); const f = path.join(STATE, "queue-62b.json"); fs.writeFileSync(f, JSON.stringify(q) + "\n"); console.log(`queue: ${q.count} undecided cohorts written outside the checkout (${f})`); }
}
