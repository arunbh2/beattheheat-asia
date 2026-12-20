// Heat taxonomy, Phase 6.2B: qualifiers beside published evidence statements. Node only, no network.
//
//   node tools/taxonomy/qualifiers-62b.js            report every qualifier and why each is public or held
//   node tools/taxonomy/qualifiers-62b.js --bind ID  write the approval record of an approved qualifier (after its decision)
//
// A qualifier says what a published statement measured, under which conditions, and where its sources disagree.
// It never changes the statement it qualifies: it is keyed to that statement's id and its fingerprint
// (tools/taxonomy/companion.js hashStatement), so a changed statement leaves the qualifier held, not silently re-attached.
// A qualifier is public only when
//  - its status is approved and a bound approval record (kind "qualifier") names a recorded decision equal to its reviewRef,
//  - its own fingerprint matches that approval,
//  - the statement it qualifies is public in the same edition and still has the fingerprint the qualifier was written for,
//  - every term each source reference rests on was found by the source check (tools/source-gate.js found()).
// Disagreeing figures are kept side by side as items; nothing here picks one, adds them up or converts them.
"use strict";
const fs = require("fs"), path = require("path");
const L = require("./lib.js");
const C = require("./companion.js");

const DIR = path.join(L.DATA, "qualifiers");
const ROLES = ["outcome", "finding", "condition", "unit", "corroborated", "disagreement", "reader", "not", "limitation"];
const KINDS = ["finding", "conditions", "delivery"];

const hash = q => L.sha(JSON.stringify(L.stable([q.id, q.kind, q.statement, q.statementHash, q.note || "", (q.items || []).map(i => [i.role, i.text]),
  (q.refs || []).map(r => [r.sourceId, r.locator || "", r.terms || []]), q.version || "0.1.0"])));

function load(dir = DIR) {
  if (!fs.existsSync(dir)) return [];
  return fs.readdirSync(dir).filter(f => f.endsWith(".json")).sort().flatMap(f => L.readJSON(path.join(dir, f)).records || []);
}
// the shape rules, kept apart from the gate so a fixture can test them without sources
function shape(q) {
  const bad = [];
  if (!/^qualifier:[a-z0-9-]+$/.test(q.id || "")) bad.push("id is qualifier:<lowercase id>");
  if (!KINDS.includes(q.kind)) bad.push("kind is one of " + KINDS.join(", "));
  if (!/^assertion:[a-z0-9-]+$/.test(q.statement || "")) bad.push("statement names an assertion");
  if (!/^[0-9a-f]{64}$/.test(q.statementHash || "")) bad.push("statementHash is the statement's fingerprint");
  if (!Array.isArray(q.items) || !q.items.length) bad.push("at least one item");
  for (const i of q.items || []) { if (!ROLES.includes(i.role)) bad.push("item role " + i.role); if (typeof i.text !== "string" || !i.text.trim()) bad.push("item text empty"); }
  if (!Array.isArray(q.refs) || !q.refs.length) bad.push("at least one source reference");
  for (const r of q.refs || []) { if (typeof r.sourceId !== "string" || !r.sourceId) bad.push("source id"); if (!Array.isArray(r.terms) || !r.terms.length) bad.push("each reference names the terms it rests on"); }
  if ((q.items || []).some(i => i.role === "disagreement") && !(q.items || []).some(i => i.role === "reader")) bad.push("a disagreement carries a reader's explanation");
  return bad;
}
// statements: Map id -> the stored record (as approved); publicIds: ids public in this edition
function gate(list, { statements, publicIds, approvals, found }) {
  const out = [], held = [];
  for (const q of list) {
    const why = [];
    why.push(...shape(q));
    if (q.status !== "approved") why.push(q.holdReason ? "held: " + q.holdReason : "not approved");
    else {
      const a = ((approvals || {}).records || {})[q.id];
      if (!a || a.kind !== "qualifier") why.push("no approval record");
      else if (!((approvals.decisions || {})[a.decision]) || a.decision !== q.reviewRef) why.push("approval names no matching recorded decision");
      else if (a.hash !== hash(q)) why.push("changed since approval");
    }
    const st = statements.get(q.statement);
    if (!st) why.push("qualifies no known statement");
    else if (C.hashStatement(st) !== q.statementHash) why.push("the statement changed since the qualifier was written");
    if (!publicIds.has(q.statement)) why.push("the statement it qualifies is not public in this edition");
    for (const r of q.refs || []) if (!found(r.sourceId, r.terms || [])) why.push(`source ${r.sourceId}: not every term was found`);
    if (why.length) held.push({ id: q.id, statement: q.statement, why: [...new Set(why)] }); else out.push(q);
  }
  return { public: out.sort((a, b) => a.id < b.id ? -1 : 1), held };
}

if (require.main === module) {
  const SG = require("../source-gate.js"), T = L.load(), list = load();
  const statements = new Map(T.assertions.map(a => [a.id, a]));
  const pub = new Set(T.assertions.filter(a => a.status === "approved").map(a => a.id));
  const i = process.argv.indexOf("--bind");
  if (i > 0) {
    const id = process.argv[i + 1], q = list.find(x => x.id === id);
    if (!q) { console.error("no qualifier " + id); process.exit(1); }
    if (q.status !== "approved" || !q.reviewRef) { console.error(id + " is not approved by a decision"); process.exit(1); }
    for (const f of [path.join(L.DATA, "registry", "approvals.json"), path.join(L.ROOT, "research", "2026-12", "heat-taxonomy", "approvals.json")]) {
      const A = L.readJSON(f);
      if (!(A.decisions || {})[q.reviewRef]) { console.error(`decision ${q.reviewRef} is not recorded in ${path.relative(L.ROOT, f)}`); process.exit(1); }
      A.records[id] = { decision: q.reviewRef, kind: "qualifier", hash: hash(q) };
      fs.writeFileSync(f, JSON.stringify(A, null, 1) + "\n");
    }
    console.log(`bound ${id} to ${q.reviewRef}`);
    process.exit(0);
  }
  const r = gate(list, { statements, publicIds: pub, approvals: T.approvals, found: (id, t) => SG.found(id, t) });
  console.log(`qualifiers: ${list.length} read, ${r.public.length} public, ${r.held.length} held`);
  for (const q of r.public) console.log("  public " + q.id + " -> " + q.statement);
  for (const h of r.held) console.log("  held   " + h.id + " -> " + h.statement + ": " + h.why.join("; "));
}

module.exports = { DIR, ROLES, KINDS, hash, load, shape, gate };
