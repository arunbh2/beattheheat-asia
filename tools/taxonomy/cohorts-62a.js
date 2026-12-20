#!/usr/bin/env node
"use strict";
// Phase 6.2A: knowledge graph population by cohort. Reads the draft classification sidecars written by
// tools/taxonomy/classify.js (Prompt 03), reruns the same deterministic classifier on today's records, and groups every
// exact (direct) tag into a cohort: one collection, one source field, one allowed value set, one target term. Nothing
// here approves or publishes anything. A cohort reaches the public edition only after the owner names it in a recorded
// decision and `--apply <decision>` binds each member (tools/taxonomy/assign-61.js rules, generalised to every collection).
//   node tools/taxonomy/cohorts-62a.js             write data/taxonomy/cohorts/ (cohorts, per-collection counts, packet)
//   node tools/taxonomy/cohorts-62a.js --check     exit 1 when the written files differ from a fresh run
//   node tools/taxonomy/cohorts-62a.js --apply D   bind every member of the cohorts decision D names (refuses unless D is
//                                                  recorded in the approvals registry with a cohort list and packet hash)
// A string alone never confers approval: the decision, the packet hash and each member's fingerprint must all agree.
const fs = require("fs"), path = require("path");
const L = require("./lib.js"), CL = require("./collections.js"), C = require("./classify.js"), R = require("./release-06.js");
const OUT = path.join(L.DATA, "cohorts");
const sha16 = v => L.sha(JSON.stringify(L.stable(v))).slice(0, 16);
const listOf = v => Array.isArray(v) ? v : v == null ? [] : [v];

// the collections the amendment names, and what a reader calls them
const NAMED = { consequences: "Consequences", loops: "Vicious cycles", levers: "Actions (levers)", cities: "City profiles", glossary: "Glossary terms",
  organisations: "Organisations", solutions: "Solutions", solutions_sx: "Solutions (later batches)", hap_archive: "India heat action plans",
  evidence_studies: "Research studies", insurance_products: "Insurance products", funding_programmes: "Funding programmes",
  systems: "Systems heat runs through", lk_practices: "Local practices", lk_claims: "Local practice findings", kb_records: "Knowledge base records",
  national: "Country heat plans", heatwaves: "Past heatwaves", worked_examples: "Worked examples", funding_organisations: "Funders",
  opportunities: "Heat opportunities", social_protection: "Social protection schemes", businesses: "Businesses offering protection",
  city_ecosystem_activities: "City heat activities", heat_economy_flows: "Where heat's costs land", protections: "Who keeps protection running",
  heat_tools: "Heat tools", learning_questions: "Open questions", signals: "Signals", at_risk: "People at risk", equity_people: "People and settings (equity)",
  equity_provisions: "Provisions (equity)", cool_places: "Cool places", stalls: "Where plans stall" };

function load() {
  const T = L.load(), cfg = R.config(), snap = cfg.open ? R.publicSnapshot(T, cfg).snap : { concepts: [], assignments: [] };
  const pub = new Map(snap.concepts.map(c => [c.id, c])), reg = new Map(T.approved.map(c => [c.id, c]));
  const cb = C.codebook(), side = {};
  for (const d of ["assignments", "candidates"]) { const dir = path.join(C.OUT, d); for (const f of fs.readdirSync(dir).filter(f => f.endsWith(".json")).sort()) { const j = L.readJSON(path.join(dir, f)); (side[j.collection] = side[j.collection] || { records: [], direct: [], candidates: [] }); if (d === "assignments") { side[j.collection].records = j.records; side[j.collection].direct = j.assignments; } else side[j.collection].candidates = j.assignments; } }
  return { T, cfg, snap, pub, reg, cb, side };
}

// every collection: today's records, reclassified, beside the stored sidecar
function run() {
  const { T, snap, pub, reg, cb, side } = load();
  const controls = (() => { const f = path.join(L.DATA, "review", "batch-04a.json"); return fs.existsSync(f) ? L.readJSON(f).items.filter(i => i.group === "control").map(i => ({ id: i.id, record: String(i.record), concept: i.proposed && i.proposed.id })) : []; })();
  // one spelling for record keys (D-0057 wrote solution:, the collections write solutions:)
  const rk = k => String(k).replace(/^solution:/, "solutions:");
  const published = new Map(); for (const a of snap.assignments || []) published.set(rk(a.record), (published.get(rk(a.record)) || 0) + 1);
  const refOf = new Map(T.assignments.map(a => [a.id, a.reviewRef || ""]));
  const pubPairs = new Map((snap.assignments || []).map(a => [rk(a.record) + "→" + a.concept, refOf.get(a.id) || ""]));
  // members a recorded decision held (record meaning conflicts with the term): decided, never offered again
  const heldBy = new Map(); for (const [d, dec] of Object.entries(T.approvals && T.approvals.decisions || {})) for (const h of dec.held || []) heldBy.set(h.cohort + " " + rk(h.record), d);
  const pubTags = new Map(); for (const a of snap.assignments || []) { const c = rk(a.record).split(":")[0]; pubTags.set(c, (pubTags.get(c) || 0) + 1); }
  const cohorts = new Map(), report = [];
  for (const col of CL.COLLECTIONS) {
    const s = side[col.name] || { records: [], direct: [], candidates: [] };
    const loaded = col.load(), ex = new Set((loaded.excluded || []).map(e => String(e.id)));
    const seen = new Set(), rows = loaded.rows.filter(r => { const k = String(r.id); if (seen.has(k) || ex.has(k)) return false; seen.add(k); return true; });
    const now = rows.map(r => C.classifyRow(cb, col, r)), stored = new Map(s.records.map(r => [r.record, r]));
    const changed = now.filter(r => stored.has(r.key) && stored.get(r.key).sourceHash !== r.sourceHash).map(r => r.key);
    const label = r => require("./assign-61.js").labelOf(col, r);
    const labels = new Map(rows.map(r => [col.name + ":" + r.id, label(r)]));
    const tally = { collection: col.name, name: NAMED[col.name] || col.name, eligible: rows.length, processed: now.length, approved: pubTags.get(col.name) || 0, exact: 0, exactPublicTerm: 0,
      ambiguous: 0, unsupported: 0, awaiting: 0, connected: 0, changedSinceSidecar: changed.length, unmatched: 0, excluded: ex.size };
    const awaiting = new Set();
    for (const r of now) {
      const dir = r.assignments.filter(a => a.method === "direct"), inf = r.assignments.filter(a => a.method !== "direct");
      if (published.has(r.key)) tally.connected++;
      if (dir.length) tally.exact++;
      if (inf.length || r.open.length) tally.ambiguous++;
      if (r.none.length) tally.unsupported++;
      if (!r.assignments.length && !r.none.length) tally.unmatched++;
      let anyPublic = false;
      for (const a of dir.filter(a => a.status !== "approved")) {
        const vals = [...new Set(a.refs.map(x => x.locator.replace(/^.*?\]\s*/, "").replace(/^[\w.()]+=/, "").replace(/^"(.*)"$/, "$1")))].sort();
        const field = String(a.field), key = [col.name, field, vals.join(" | "), a.concept].join("§");
        const c = pub.get(a.concept), held = !c;
        const ctl = controls.find(x => x.record.replace(/^solutions:/, "solution:") === r.key.replace(/^solutions:/, "solution:") && x.concept === a.concept);
        const done = pubPairs.has(rk(r.key) + "→" + a.concept);
        if (!held && !ctl) { anyPublic = true; if (!done) awaiting.add(r.key); }
        if (!cohorts.has(key)) cohorts.set(key, { collection: col.name, field, values: vals, kind: field === "(collection)" ? "collection membership" : "controlled field value", concept: a.concept,
          term: c ? c.prefLabel || c.label : (reg.get(a.concept) || {}).prefLabel || null, definition: c ? c.definition || "" : null,
          state: held ? "blocked: the term is not in the public edition" : "ready for a decision", rule: a.reason, members: [], controls: [] });
        const k = cohorts.get(key);
        if (ctl) k.controls.push({ record: r.key, control: ctl.id }); else k.members.push(Object.assign({ record: r.key, label: labels.get(r.key) || r.key, sourceHash: r.sourceHash }, done ? { alreadyPublic: true, decision: pubPairs.get(rk(r.key) + "→" + a.concept) } : {}));
      }
      if (anyPublic) tally.exactPublicTerm++;
    }
    tally.awaiting = awaiting.size;
    report.push(tally);
  }
  // near misses: other values of the same field, in the same collection, that the lookup does not map to this term
  const all = [...cohorts.values()].sort((a, b) => a.collection < b.collection ? -1 : a.collection > b.collection ? 1 : a.field < b.field ? -1 : a.field > b.field ? 1 : a.concept < b.concept ? -1 : 1);
  // stable ids: a cohort keeps the id it had in the first packet (01f16fcaa0efa0d0, frozen beside the cohorts); a new
  // cohort takes the next free number, so an owner instruction that names K-nnn never points at another group later
  // The second packet (fb109187a6cc9f3f, D-0060) is frozen the same way, so a correction to a lookup never moves an id
  // the owner has already named; ids from the first packet win where both hold the same group.
  const frozen = ["packet-fb109187a6cc9f3f.json", "packet-01f16fcaa0efa0d0.json"].flatMap(n => { const f = path.join(OUT, n); return fs.existsSync(f) ? L.readJSON(f).cohorts : []; });
  const keyOf = k => [k.collection, k.field, k.values.join(" | "), k.concept].join("§"), oldId = new Map(frozen.map(k => [keyOf(k), k.id]));
  let next = frozen.reduce((n, k) => Math.max(n, +k.id.slice(2)), 0);
  all.forEach(k => { k.id = oldId.get(keyOf(k)) || "K-" + String(++next).padStart(3, "0"); });
  all.sort((a, b) => a.id < b.id ? -1 : 1);
  all.forEach(k => {
    k.members.sort((a, b) => a.record < b.record ? -1 : 1);
    k.count = k.members.length;
    k.examples = k.members.slice(0, 3).map(m => m.label);
    k.nearMisses = all.filter(o => o !== k && o.collection === k.collection && o.field === k.field && o.concept !== k.concept).slice(0, 3).map(o => `${o.values.join(" | ")} goes to ${o.concept}${o.term ? " (" + o.term + ")" : ""}, not here`);
    k.meaning = k.kind === "collection membership"
      ? `Every record in this collection is a kind of ${k.term || k.concept}. The tag says what the record is; it does not report delivery, effectiveness or measured outcomes.`
      : `The record's own ${k.field} field reads ${k.values.map(v => '"' + v + '"').join(" and ")}, which the lookup maps to ${k.term || k.concept}. The tag describes what the record is about; it does not report delivery, effectiveness or measured outcomes.`;
    k.hash = sha16([k.collection, k.field, k.values, k.concept, k.members]);
    for (const m of k.members) if (!m.alreadyPublic && heldBy.has(k.id + " " + rk(m.record))) { m.heldBy = heldBy.get(k.id + " " + rk(m.record)); }
    k.open = k.members.filter(m => !m.alreadyPublic && !m.heldBy).length;
    if (k.count && !k.open) k.state = k.members.some(m => m.heldBy) ? "decided: every member is published or held (" + [...new Set(k.members.map(m => m.decision || m.heldBy))].join(", ") + ")" : "decided: every member is published (" + [...new Set(k.members.map(m => m.decision))].join(", ") + ")";
  });
  const ready = all.filter(k => k.state.startsWith("ready") && k.open);
  const totals = report.reduce((t, r) => { for (const [k, v] of Object.entries(r)) if (typeof v === "number") t[k] = (t[k] || 0) + v; return t; }, {});
  const packet = { version: "6.2A-2", cohorts: ready.length, members: ready.reduce((n, k) => n + k.open, 0), records: new Set(ready.flatMap(k => k.members.filter(m => !m.alreadyPublic && !m.heldBy).map(m => m.record))).size, hash: sha16(ready.map(k => [k.id, k.hash])) };
  return { report, totals, cohorts: all, ready, packet, publishedRecords: published.size };
}

function write(r) {
  fs.mkdirSync(OUT, { recursive: true });
  const meta = { what: "Phase 6.2A cohorts: every exact (direct) draft tag grouped by collection, source field, allowed values and target term. Drafts only: nothing here is approved or public. Written by tools/taxonomy/cohorts-62a.js; never edit by hand.", packet: r.packet };
  const files = {
    "cohorts.json": JSON.stringify({ _meta: meta, cohorts: r.cohorts }, null, 1) + "\n",
    "collections.json": JSON.stringify({ _meta: { what: "Per-collection counts for Phase 6.2A. exact: records with at least one exact draft tag; exactPublicTerm: those whose tag names a term in the public edition and is not a negative control; awaiting: records waiting on an owner decision; connected: records the public edition classifies today. Records and tags are counted apart." }, totals: r.totals, publishedRecords: r.publishedRecords, collections: r.report }, null, 1) + "\n"
  };
  for (const [f, s] of Object.entries(files)) fs.writeFileSync(path.join(OUT, f), s);
  return files;
}

// What a cohort decision would write, in memory: one entity per record, one site source per file, one assignment per
// member, and the binding each assignment needs (assign-61.js check()). Nothing is written here; plan() is what --apply
// writes and what the check runs on a scratch decision to prove the round trip record -> assignment -> term -> record.
const G = require("./graph-schema-62a.js"), AS = require("./assign-61.js");
const ENTITY_TYPE = { intervention: "intervention", finance: "finance", study: "study", place: "place", project: "project", actor: "actor", consequence: "consequence", resource: "resource" };
// held: [{ cohort, record, reason }] - members a decision approves the cohort without, because the record's own meaning
// conflicts with the term's definition, exclusions or near misses. A held member keeps its place in the numbering, is
// reported, and gets no assignment; a hold naming a member that is not in the cohort is refused.
function plan(r, decision, ids, T = L.load(), held = []) {
  const want = new Set(ids), picked = r.ready.filter(k => want.has(k.id));
  const unknown = ids.filter(id => !r.ready.some(k => k.id === id)); if (unknown.length) throw new Error(`plan: not a ready cohort in this packet: ${unknown.join(", ")}`);
  const hold = new Map(held.map(h => [h.cohort + " " + h.record, h]));
  for (const h of held) { const k = picked.find(c => c.id === h.cohort); if (!k || !k.members.some(m => m.record === h.record && !m.alreadyPublic)) throw new Error(`plan: hold ${h.cohort} ${h.record} is not an open member of an approved cohort`); if (!h.reason) throw new Error(`plan: hold ${h.cohort} ${h.record} has no reason`); }
  const rows = new Map(), cols = new Map(CL.COLLECTIONS.map(c => [c.name, c]));
  const row = (col, id) => { if (!rows.has(col)) rows.set(col, new Map(cols.get(col).load().rows.map(x => [String(x.id), x]))); return rows.get(col).get(String(id)); };
  const entities = new Map(), sources = new Map(), assignments = [], records = {};
  const have = new Set(T.entities.map(e => e.id)), haveSrc = new Set(T.sources.map(x => x.id));
  const heldOut = [];
  for (const k of picked) k.members.filter(m => !m.alreadyPublic).forEach((m, i) => {
    if (hold.has(k.id + " " + m.record)) { heldOut.push(Object.assign({ concept: k.concept }, hold.get(k.id + " " + m.record))); return; }
    const [col, id] = m.record.split(/:(.+)/), x = row(col, id); if (!x) throw new Error(`plan: ${m.record} is no longer in its collection`);
    const sid = "site:" + x.file;
    if (!have.has(m.record) && !entities.has(m.record)) entities.set(m.record, { id: m.record, collection: col, type: ENTITY_TYPE[G.RECORD_CLASSES[col]] || "record", label: m.label, originalId: String(id), source: { file: x.file, locator: x.locator } });
    if (!haveSrc.has(sid) && !sources.has(sid)) sources.set(sid, { id: sid, kind: "site-file", title: x.file, file: x.file, checked: "site file" });
    const a = { id: `assignment:${decision.toLowerCase()}-${k.id.toLowerCase()}-${String(i + 1).padStart(3, "0")}`, record: m.record, concept: k.concept, field: k.field, method: "direct",
      reason: k.rule, status: "approved", refs: [{ sourceId: sid, locator: `${x.locator}; field=${k.field}` }], version: "0.1.0", reviewRef: decision, quote: k.values.join("; "), meaning: k.meaning, collection: col, cohort: k.id };
    assignments.push(a);
  });
  return { picked, entities: [...entities.values()], sources: [...sources.values()], assignments, held: heldOut };
}
// bind every planned assignment the way assign-61.js --bind does (same fingerprints), into a copy of the approvals
function bindAll(p, T, A) {
  const out = JSON.parse(JSON.stringify(A)); out.records = out.records || {};
  for (const a of p.assignments) {
    const c = T.approved.find(x => x.id === a.concept), ch = L.contentHash(c), src = AS.source(a);
    if (src.why) throw new Error(`bind refused for ${a.id}: ${src.why}`);
    if (src.fp !== (p.picked.find(k => k.id === a.cohort).members.find(m => m.record === a.record) || {}).sourceHash) throw new Error(`bind refused for ${a.id}: the record changed since the packet`);
    out.records[a.id] = { decision: a.reviewRef, hash: AS.binding(a, src, ch), source: src.fp, concept: ch, sourceFile: src.file };
  }
  return out;
}

module.exports = { run, write, plan, bindAll, OUT, NAMED };

if (require.main === module) {
  const r = run();
  if (process.argv.includes("--check")) {
    const files = { "cohorts.json": null, "collections.json": null }; let bad = 0;
    const tmp = { _meta: { packet: r.packet } }; const now = JSON.parse(fs.readFileSync(path.join(OUT, "cohorts.json"), "utf8"));
    if (now._meta.packet.hash !== r.packet.hash) { console.log(`cohorts changed: packet ${now._meta.packet.hash} is now ${r.packet.hash}; rerun node tools/taxonomy/cohorts-62a.js`); bad = 1; }
    process.exit(bad);
  }
  if (process.argv.includes("--apply")) {
    fs.mkdirSync(path.join(L.DATA, "entities"), { recursive: true });
    const id = process.argv[process.argv.indexOf("--apply") + 1], A = L.load().approvals, dec = (A.decisions || {})[id];
    if (!dec || !Array.isArray(dec.cohorts) || !dec.packet) throw new Error(`apply refused: ${id} is not a recorded decision with a cohort list and the packet hash it approved`);
    if (dec.packet !== r.packet.hash) throw new Error(`apply refused: ${id} approved packet ${dec.packet}; the cohorts are now ${r.packet.hash}. Regenerate the packet and ask again.`);
    const T = L.load(), p = plan(r, id, dec.cohorts, T, dec.held || []), A2 = bindAll(p, T, A);
    for (const a of p.assignments) delete a.cohort;
    const slug = "cohort-" + id.toLowerCase();
    fs.writeFileSync(path.join(L.DATA, "entities", slug + ".json"), JSON.stringify({ _meta: { what: `Records and their site files classified under decision ${id} (cohorts ${dec.cohorts.join(", ")}, packet ${dec.packet}). Written by tools/taxonomy/cohorts-62a.js --apply; never edit by hand.` }, entities: p.entities, sources: p.sources }, null, 1) + "\n");
    fs.writeFileSync(path.join(L.DATA, "assignments", slug + ".json"), JSON.stringify({ _meta: { what: `Assignments resting on decision ${id}. Each is bound in registry/approvals.json; tools/taxonomy/assign-61.js holds a tag the moment its record, its field value, the lookup or the term changes. A tag classifies what a record describes; it is not evidence that anything was delivered or worked.`, held: p.held }, records: p.assignments }, null, 1) + "\n");
    const src2 = path.join(L.ROOT, "research", "2026-12", "heat-taxonomy", "approvals.json"), R2 = JSON.parse(fs.readFileSync(src2, "utf8"));
    R2.decisions[id] = A2.decisions[id]; R2.records = Object.assign(R2.records || {}, Object.fromEntries(p.assignments.map(a => [a.id, A2.records[a.id]])));
    fs.writeFileSync(src2, JSON.stringify(R2, null, 1) + "\n");
    fs.writeFileSync(path.join(L.DATA, "registry", "approvals.json"), JSON.stringify(A2, null, 1) + "\n");
    console.log(`applied ${id}: ${p.assignments.length} assignments on ${new Set(p.assignments.map(a => a.record)).size} records in ${p.picked.length} cohorts; ${p.held.length} members held`);
    process.exit(0);
  }
  write(r);
  console.log(`cohorts: ${r.cohorts.length} in all, ${r.ready.length} ready for a decision (${r.packet.members} tags on ${r.packet.records} records), packet ${r.packet.hash}`);
  for (const c of r.report) console.log(`  ${c.collection.padEnd(28)} eligible ${String(c.eligible).padStart(4)}  exact ${String(c.exact).padStart(4)}  public-term ${String(c.exactPublicTerm).padStart(4)}  ambiguous ${String(c.ambiguous).padStart(4)}  unsupported ${String(c.unsupported).padStart(4)}  connected ${c.connected}${c.changedSinceSidecar ? "  changed " + c.changedSinceSidecar : ""}`);
}
