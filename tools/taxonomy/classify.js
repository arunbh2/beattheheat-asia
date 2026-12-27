// Phase 6.0, prompt 03: classify every eligible record through reversible sidecars.
//   node tools/taxonomy/classify.js           write data/taxonomy/classification/ (sidecars; no source record is touched)
//   node tools/taxonomy/classify.js --check   rebuild in memory and fail if the committed files differ
//
// What it reads: the collections in tools/taxonomy/collections.js (through the site's own loaders) and the lookup tables
// in research/2026-12/heat-taxonomy/lookups.js (proposed, D-0027). What it writes, each on its own path:
//   assignments/<collection>.json  direct tags from exact controlled values, with each record's state, answers and links
//   candidates/<collection>.json   inferred tags (ambiguous values, label matches in a title): never public, never counted
//   coverage.csv, coverage.json    raw, duplicate aliases, unique, excluded, eligible, supported, partial, unresolved,
//                                  unassessed per collection, tags apart from records, questions answered
//   unresolved.json                every open item outside the assignment records: record, facet, reason, next check
//   framework-relevance.json       India's Climate Finance Taxonomy: one analytical state per finance or intervention
//                                  record; officialClassification is always null; nothing assigns a tier
//   review-queue.csv               every inferred or consequential tag, every conflict, every framework reading and a
//                                  stratified sample of direct tags
//   ledger.json                    batches of 25, completed ids and source hashes; approved tags whose source changed are
//                                  listed as stale and withheld from any release until reconciled
//   register.json                  one disposition for every tracked data file
// Nothing here approves anything: every tag is a draft or awaits review (reviewRef null). The approval of a tag is a
// person's decision recorded by a non-personal decision id.
"use strict";
const fs = require("fs"), path = require("path"), cp = require("child_process");
const lib = require("./lib.js");
const CL = require("./collections.js");
const LK = require(path.join(lib.ROOT, "research/2026-12/heat-taxonomy/lookups.js"));
const OUT = path.join(lib.DATA, "classification");
const VERSION = "0.1.0", BATCH = 25, FRAMEWORK = "icft-2026-12";

// ---------- the codebook ----------
function codebook() {
  const T = lib.load(), all = [...T.approved, ...T.candidates].filter(c => c.status !== "retired");
  const byId = new Map(all.map(c => [c.id, c]));
  // the codebook's own references to site vocabularies: "site:<file>" + "id=<value>" names the concept for that record
  const refIndex = {};
  for (const c of all) for (const r of c.refs || []) {
    const m = /^site:(data\/.+)$/.exec(r.sourceId), k = /^id=([^;,\s]+)/.exec(r.locator || "");
    if (m && k) ((refIndex[m[1]] = refIndex[m[1]] || {})[k[1]] = refIndex[m[1]][k[1]] || []).push(c.id);
  }
  // free-text candidates: labels and aliases of non-root concepts, never a homonym, a status or a kind of amount
  const homonyms = new Set([...T.homonyms.map(h => h.term.toLowerCase()), "exposure", "protection", "risk", "cooling", "status", "trigger",
    "enabling", "heat", "concept", "pilot", "announced", "adopted", "designed", "operational", "commitment", "premium", "outcome", "insurance"]);
  const terms = [];
  for (const c of all) {
    if (!c.broader.length || c.id === "CS-C-000001" || ["T12", "T15"].includes(c.dimension)) continue;
    for (const t of [c.label, ...(c.aliases || [])]) {
      const s = String(t).trim().toLowerCase();
      if (s.length < 5 || homonyms.has(s)) continue;
      terms.push({ concept: c.id, term: s, re: new RegExp("(^|[^\\p{L}\\p{N}])" + s.replace(/[.*+?^${}()|[\]\\]/g, "\\$&") + "($|[^\\p{L}\\p{N}])", "iu") });
    }
  }
  for (const [w, e] of Object.entries(LK.CUES)) for (const c of e.concepts) terms.push({ concept: c, term: w, cue: e.why, re: new RegExp("(^|[^\\p{L}\\p{N}])" + w + "($|[^\\p{L}\\p{N}])", "iu") });
  const mapped = new Set(T.fmaps.map(f => f.concept));
  return { T, byId, refIndex, terms, mapped, fmaps: T.fmaps };
}
const dim = (cb, id) => cb.byId.get(id)?.dimension || "?";
const anc = (cb, id) => lib.ancestors(cb.byId, id);

// ---------- one record ----------
const sha16 = v => lib.sha(JSON.stringify(lib.stable(v))).slice(0, 16);
// a record's own hash is taken with the site's address written as the permanent one, so moving the site is not a change to
// the record and an approved tag stays approved (docs/site-origin.md)
const ORIGIN = require("../site-origin.js"), recordHash = v => lib.sha(JSON.stringify(lib.stable(v)).split(ORIGIN.HOST).join(ORIGIN.ID_HOST)).slice(0, 16);
const NEGATIVE = /\b(no (significant|clear|measurable) (effect|difference|change|reduction)|did not (reduce|improve|change|lower)|not associated|inconclusive|mixed (results|evidence|findings)|no evidence)\b/i;

function classifyRow(cb, col, row) {
  const rec = row.rec, src = "site:" + row.file.split(" ")[0], key = col.name + ":" + row.id;
  const tags = [], open = [], flags = [], none = [], notes = [], links = [];
  const add = (concept, field, value, method, why) => tags.push({ concept, field, value, method, why });
  const apply = (entry, field, value) => {
    if (!entry) { open.push({ facet: "?", field, value, reason: "value not in the lookup table", next: "add the value to research/2026-12/heat-taxonomy/lookups.js as D, C, N, O or F" }); return; }
    if (entry.kind === "direct") entry.concepts.forEach(c => add(c, field, value, "direct", entry.why || "exact controlled value"));
    else if (entry.kind === "candidate") entry.concepts.forEach(c => tags.push({ concept: c, field, value, method: "inferred", why: "ambiguous controlled value: " + entry.why, ambiguous: true }));
    else if (entry.kind === "none") none.push({ field, value, why: entry.why });
    else if (entry.kind === "open") open.push({ facet: "?", field, value, reason: entry.why, next: "a person decides which concept, if any, the value names" });
    else if (entry.kind === "flag") flags.push({ field, value, why: entry.why });
  };
  for (const t of col.type || []) add(LK.id(t.n), "(collection)", col.name, "direct", t.why);
  if (col.byId) { const raw = LK.BY_ID[col.byId] || col.byId, tbl = typeof raw === "string" ? LK.LOOKUPS[raw] : raw, e = tbl[row.id]; if (e) apply(e, "id", row.id); else if (!(col.refs && cb.refIndex[col.refs]?.[row.id])) none.push({ field: "id", value: row.id, why: "no lookup entry for this record's own id; its fields decide" }); }
  if (col.refs) {
    const not = (LK.REF_NOT || {})[col.refs]?.[row.id] || {};
    for (const [c, why] of Object.entries(not)) none.push({ field: "id", value: row.id, why: "cited by " + c + " but not an identity: " + why });
    const hits = (cb.refIndex[col.refs]?.[row.id] || []).filter(c => !not[c]);
    // several concepts in one facet: an ancestor gives way to its descendant; two that remain need a person
    const facets = {}; for (const c of hits) (facets[dim(cb, c)] = facets[dim(cb, c)] || []).push(c);
    for (const cs of Object.values(facets)) {
      const keep = cs.filter(c => !cs.some(o => o !== c && anc(cb, o).has(c)));
      keep.forEach(c => add(c, "id", row.id, keep.length === 1 ? "direct" : "inferred", keep.length === 1 ? "the codebook cites this record (" + col.refs + ", id=" + row.id + ")" : "the codebook cites this record for several concepts in one facet"));
    }
  }
  for (const f of col.fields || []) for (const v of CL.vals(rec, f.path)) {
    if (typeof v !== "string" || CL.EMPTY.test(v) && !LK.LOOKUPS[f.vocab][v]) { if (typeof v === "string") flags.push({ field: f.path, value: v, why: "not documented in the record" }); continue; }
    apply(LK.LOOKUPS[f.vocab][v], f.path, v);
  }
  for (const l of col.links || []) for (const v of CL.vals(rec, l.path)) if (typeof v === "string") links.push(l.to + ":" + v);
  if (col.roles && rec[col.roles]) for (const [role, who] of Object.entries(rec[col.roles])) for (const w of [].concat(who || [])) if (typeof w === "string") links.push("role:" + role + "=" + w);
  // title-like fields only: a passing mention in a description never becomes a tag
  for (const p of [...(col.subject || []), ...(col.targets || [])]) {
    const s = CL.text(rec, p); if (!s) continue;
    for (const t of cb.terms) if (t.re.test(s)) add(t.concept, p, t.term, "inferred", (col.targets || []).includes(p)
      ? "label match in the intended beneficiaries (" + p + "): a target, not observed participants" : (t.cue ? "cue word in " + p + ": '" + t.term + "' (" + t.cue + ")" : "label match in " + p + ": '" + t.term + "'"));
  }
  if (col.name === "lk_claims" && NEGATIVE.test(rec.text || "")) notes.push("possible negative or inconclusive finding: kept in its own words, never recast");

  // merge by concept: a direct tag wins over a candidate for the same concept; an ancestor gives way to a descendant
  const by = new Map();
  // An exact tag rests only on exact values: an ambiguous value that also suggests the concept (neighbourhoods beside
  // markets, D-0060 section 02) is never added to its evidence, and is kept apart as alsoSuggested.
  for (const t of tags) {
    const p = by.get(t.concept);
    if (!p) { by.set(t.concept, { ...t, fields: t.ambiguous ? [] : [[t.field, t.value]], also: t.ambiguous ? [[t.field, t.value]] : [], all: [[t.field, t.value]] }); continue; }
    if (t.method === "direct" && p.method !== "direct") Object.assign(p, { method: "direct", field: t.field, value: t.value, why: t.why });
    (t.ambiguous ? p.also : p.fields).push([t.field, t.value]); p.all.push([t.field, t.value]);
  }
  // a tag with no exact or label evidence rests on its ambiguous values, as before
  for (const p of by.values()) if (!p.fields.length) { p.fields = p.also; p.also = []; }
  // an exact tag never carries an ambiguous value as evidence
  // (in the order the values were read, so a field list reads the same as before this rule)
  for (const p of by.values()) if (p.method !== "direct" && p.also.length) { p.fields = p.all; p.also = []; }
  let list = [...by.values()];
  const direct = list.filter(t => t.method === "direct");
  list = list.filter(t => !direct.some(o => o !== t && anc(cb, o.concept).has(t.concept) && (t.method !== "direct" || dim(cb, o.concept) === dim(cb, t.concept))));
  const d15 = list.filter(t => t.method === "direct" && dim(cb, t.concept) === "T15");
  if (d15.length > 1) open.push({ facet: "T15", field: d15.map(t => t.field).join("+"), value: d15.map(t => t.concept).join(" vs "), reason: "conflicting implementation statuses", next: "a person reads the record and keeps one", contested: true });
  const nd = list.filter(t => t.method === "direct").length, ni = list.length - nd;
  const state = nd && !open.length ? "supported" : nd || ni ? "partial" : "unresolved";
  const assign = t => {
    const refs = []; for (const [f, v] of t.fields) { const r = { sourceId: src, locator: row.locator + " " + f + "=" + JSON.stringify(v) }; if (!refs.some(x => x.locator === r.locator)) refs.push(r); }
    return Object.assign({ id: "assignment:" + key + "/" + t.concept, record: key, concept: t.concept, field: t.field, method: t.method, reason: t.why,
      status: t.method === "direct" ? "draft" : "review", refs, version: VERSION, reviewRef: null, collection: col.name },
      t.also && t.also.length ? { alsoSuggested: t.also.map(([f, v]) => f + "=" + JSON.stringify(v)) } : {});
  };
  return { key, id: row.id, file: row.file, locator: row.locator, sourceHash: recordHash(rec), state, assignments: list.map(assign).sort((a, b) => a.id < b.id ? -1 : 1),
    open, flags, none, notes, links: [...new Set(links)].sort() };
}

// ---------- India's Climate Finance Taxonomy (6.0A.1): an analytical state, never a classification ----------
const TYPE_LEVEL = new Set(["solutions", "solutions_sx", "lk_practices", "protections", "levers"]);
function frameworkReading(cb, col, row, r) {
  const countries = (col.country ? col.country(row.rec) : CL.vals(row.rec, "countries").concat(CL.vals(row.rec, "country"))).map(String).filter(Boolean);
  const india = countries.some(c => /^(india|in|ind)$/i.test(c.trim())), regional = countries.some(c => /asia|global|any|world|multi|region/i.test(c));
  let assessment, reason, basis = [];
  if (TYPE_LEVEL.has(col.name)) { assessment = "insufficient information"; reason = "a kind of measure, not a project or activity: the framework reads activities with their place, purpose and evidence"; }
  else if (!india && countries.length && !regional) { assessment = "outside assessed scope"; reason = "the record names " + countries.slice(0, 3).join(", ") + ", not India"; }
  else if (!india) { assessment = "insufficient information"; reason = countries.length ? "regional or global scope: India is not named on its own" : "no country stated in the record"; }
  else {
    const direct = r.assignments.filter(a => a.method === "direct").map(a => a.concept);
    const hit = cb.fmaps.filter(f => direct.some(c => c === f.concept || anc(cb, c).has(f.concept)));
    if (hit.length) { assessment = "sectoral guidance required"; basis = [...new Set(hit.map(f => f.id))].sort(); reason = "an India record whose tags meet concepts read against the framework; how the activity sits needs the framework's sectoral guidance"; }
    else { assessment = "insufficient information"; reason = "an India record whose tags meet no concept read against the framework"; }
  }
  const out = { id: "frel:" + r.key, record: r.key, framework: FRAMEWORK, jurisdiction: "IN", assessment, basis, reason, officialClassification: null, reviewerStatus: "not reviewed", status: "draft" };
  if (!lib.STATES.includes(out.assessment) || lib.FORBIDDEN.test(JSON.stringify(out))) throw new Error("framework reading breaks the rules: " + out.id);
  return out;
}

// ---------- the run ----------
const csv = rows => rows.map(r => r.map(v => { const s = v == null ? "" : String(v); return /[",\n]/.test(s) ? '"' + s.replace(/"/g, '""') + '"' : s; }).join(",")).join("\n") + "\n";
// the evidence reconciliation records (data/reconcile/) are the weekly job's own state: files come and go there, and none is content to classify
const tracked = () => cp.execFileSync("git", ["ls-files", "data", "research/2026-10", "research/india-hap-archive", "research/2026-12/heat-businesses", "research/2026-12/heat-insurance"], { cwd: lib.ROOT, encoding: "utf8", maxBuffer: 1 << 26 }).split("\n").filter(f => !/^data\/reconcile\//.test(f) && /\.(json|csv|md)$/.test(f) && !f.startsWith("data/taxonomy/"));

function run(opts = {}) {
  const cb = codebook(), prior = opts.prior || readPrior();
  const files = {}, coverage = [], unresolved = [], frel = [], queue = [], ledger = { version: VERSION, batchSize: BATCH, note: "Each batch lists its first and last id and a hash of its records' source hashes. stale lists approved tags whose record changed since approval: they keep their approval and stay out of any release until a person reconciles them.", collections: {}, stale: [] };
  const known = {};
  const loaded = CL.COLLECTIONS.map(col => { const L = col.load(); return { col, rows: L.rows, excluded: L.excluded || [], aliases: L.aliases || [] }; });
  for (const { col, rows } of loaded) known[col.name] = new Set(rows.map(r => String(r.id)));
  for (const { col, rows, excluded, aliases } of loaded) {
    const seen = new Set(), unique = [], dups = [];
    for (const r of rows) { if (seen.has(String(r.id))) dups.push(r.id); else { seen.add(String(r.id)); unique.push(r); } }
    const ex = new Set(excluded.map(e => String(e.id)));
    const eligible = unique.filter(r => !ex.has(String(r.id))).sort((a, b) => String(a.id) < String(b.id) ? -1 : 1);
    const recs = eligible.map(r => classifyRow(cb, col, r));
    // approved tags survive a rerun; a changed source marks them stale
    for (const r of recs) for (const p of (prior[r.key]?.assignments || []).filter(a => a.status === "approved")) {
      const i = r.assignments.findIndex(a => a.id === p.id); if (i >= 0) r.assignments[i] = p; else r.assignments.push(p);
      if (prior[r.key].sourceHash !== r.sourceHash) ledger.stale.push({ assignment: p.id, was: prior[r.key].sourceHash, now: r.sourceHash });
    }
    for (const r of recs) r.links = r.links.map(l => { const [to, v] = [l.slice(0, l.indexOf(":")), l.slice(l.indexOf(":") + 1)]; return known[to] && !known[to].has(v) ? l + " (not found)" : l; });
    const dir = recs.flatMap(r => r.assignments.filter(a => a.method === "direct")), inf = recs.flatMap(r => r.assignments.filter(a => a.method === "inferred"));
    files["assignments/" + col.name + ".json"] = { collection: col.name, source: col.file, version: VERSION, note: "Direct tags from exact controlled values, all drafts under D-0027. Candidates are kept in ../candidates/. A record's state: supported (a direct tag, nothing open), partial (direct tags with an open item, or candidates only), unresolved (no tag).",
      records: recs.map(r => ({ record: r.key, sourceHash: r.sourceHash, state: r.state, answers: r.answers, links: r.links, flags: r.flags, none: r.none, notes: r.notes })), assignments: dir };
    files["candidates/" + col.name + ".json"] = { collection: col.name, version: VERSION, note: "Inferred tags: unapproved suggestions for a person to read. Never counted as support and never in a public artefact.", assignments: inf };
    const answers = Object.keys(CL.Q[col.questions.group]).map(k => [k, recs.filter(r => col.questions.fns[k] && col.questions.fns[k](eligible.find(e => e.id === r.id).rec)).length]);
    recs.forEach(r => { const e = eligible.find(x => x.id === r.id).rec; r.answers = Object.fromEntries(Object.keys(CL.Q[col.questions.group]).map(k => [k, !!(col.questions.fns[k] && col.questions.fns[k](e))])); });
    files["assignments/" + col.name + ".json"].records.forEach((x, i) => { x.answers = recs[i].answers; });
    const n = s => recs.filter(r => r.state === s).length;
    const dirRecs = recs.filter(r => r.assignments.some(a => a.method === "direct")).length;
    coverage.push({ collection: col.name, raw: rows.length + aliases.length, duplicate_aliases: dups.length + aliases.length, unique_entities: unique.length, excluded: unique.length - eligible.length,
      eligible: eligible.length, supported: n("supported"), partial: n("partial"), unresolved: n("unresolved"), unassessed: eligible.length - recs.length,
      direct_tags: dir.length, inferred_tags: inf.length, source_hash: sha16(recs.map(r => [r.key, r.sourceHash])),
      direct_share: dir.length + inf.length ? +(dir.length / (dir.length + inf.length)).toFixed(3) : null, records_with_direct_tag: dirRecs,
      questions: { group: col.questions.group, answered: Object.fromEntries(answers), not_in_any_record: answers.filter(([, v]) => v === 0).map(([k]) => k) },
      exclusions: excluded.filter(e => seen.has(String(e.id))).map(e => ({ id: String(e.id), reason: e.reason })).sort((a, b) => a.id < b.id ? -1 : 1),
      aliases: aliases.map(a => a.alias).sort() });
    ledger.collections[col.name] = { batches: [], records: Object.fromEntries(recs.map(r => [r.id, r.sourceHash])) };
    for (let i = 0; i < recs.length; i += BATCH) { const b = recs.slice(i, i + BATCH); ledger.collections[col.name].batches.push({ n: i / BATCH + 1, first: b[0].id, last: b[b.length - 1].id, count: b.length, hash: sha16(b.map(r => r.sourceHash)) }); }
    for (const r of recs) {
      for (const o of r.open) unresolved.push({ record: r.key, facet: o.facet, field: o.field, value: o.value, reason: o.reason, next: o.next });
      if (r.state === "unresolved" && !r.open.length) unresolved.push({ record: r.key, facet: "*", field: "", value: "", reason: r.none.length || r.flags.length ? "every controlled value maps to no concept or is not documented" : "no controlled field and no label in a title", next: "read the record and choose concepts, or record that none applies" });
      if (r.state === "partial" && !r.open.length) unresolved.push({ record: r.key, facet: "*", field: "", value: "", reason: "candidate tags only", next: "a person accepts or rejects the candidates" });
      const cons = a => ["T12", "T15"].includes(dim(cb, a.concept));
      for (const a of r.assignments) if (a.method === "inferred" || cons(a)) queue.push([r.key, dim(cb, a.concept), a.concept, a.refs.map(x => x.locator).join(" | "), a.method, a.reason, "", a.refs.map(x => x.sourceId).join(" "), a.method === "inferred" ? "candidate" : "consequential", "D-0027", "a person reads the record and accepts or rejects the tag"]);
      for (const o of r.open.filter(o => o.contested)) queue.push([r.key, o.facet, o.value, o.field, "direct", o.reason, "two statuses in one record", "", "contested", "D-0027", o.next]);
    }
    // a stratified sample of direct tags: up to two per facet in each collection, chosen by hash so a rerun picks the same
    const byFacet = {}; for (const a of dir) (byFacet[dim(cb, a.concept)] = byFacet[dim(cb, a.concept)] || []).push(a);
    for (const [f, as] of Object.entries(byFacet).sort()) for (const a of as.filter(a => !["T12", "T15"].includes(f)).sort((x, y) => lib.sha(x.id) < lib.sha(y.id) ? -1 : 1).slice(0, 2))
      queue.push([a.record, f, a.concept, a.refs.map(x => x.locator).join(" | "), "direct", a.reason, "", a.refs.map(x => x.sourceId).join(" "), "sample", "D-0027", "a second reading of a direct tag"]);
    if (col.framework) for (const r of recs) {
      const fr = frameworkReading(cb, col, eligible.find(e => e.id === r.id), r); fr.kind = col.framework; frel.push(fr);
      if (fr.assessment === "insufficient information" && /India record/.test(fr.reason)) unresolved.push({ record: r.key, facet: "framework", field: "", value: FRAMEWORK, reason: fr.reason, next: "read the activity against the framework's sectoral guidance; the mapping stays unresolved until then" });
      queue.push([r.key, "framework", fr.assessment, r.locator, "reading", fr.reason, "", fr.basis.join(" "), "framework reading", "D-0027", "a person reads the record against the framework"]);
    }
  }
  // the register: one disposition for every tracked data file
  const reg = tracked().map(f => { const m = CL.REGISTER.find(([re]) => re.test(f)); return m ? { file: f, disposition: m[1], reason: m[2] || null } : /^research\//.test(f) ? null : { file: f, disposition: "unregistered", reason: null }; }).filter(Boolean);
  files["register.json"] = { note: "Every tracked file under data/ (the taxonomy's own folder and the reconciliation job's records in data/reconcile/ aside) and every research file a collection reads: a collection (read by its loader in tools/taxonomy/collections.js) or a bounded exclusion with its reason.", files: reg };
  const tot = k => coverage.reduce((s, c) => s + (c[k] || 0), 0);
  files["coverage.json"] = { version: VERSION, note: "Records and tags are counted apart. Assessment is not classification: an unresolved record was read and holds no tag. direct_share is the proportion of tags that rest directly on an exact controlled value.",
    totals: Object.fromEntries(["raw", "duplicate_aliases", "unique_entities", "excluded", "eligible", "supported", "partial", "unresolved", "unassessed", "direct_tags", "inferred_tags"].map(k => [k, tot(k)])), collections: coverage };
  files["coverage.csv"] = csv([["collection", "raw", "duplicate_aliases", "unique_entities", "excluded", "eligible", "supported", "partial", "unresolved", "unassessed", "direct_tags", "inferred_tags", "source_hash"],
    ...coverage.map(c => [c.collection, c.raw, c.duplicate_aliases, c.unique_entities, c.excluded, c.eligible, c.supported, c.partial, c.unresolved, c.unassessed, c.direct_tags, c.inferred_tags, c.source_hash])]);
  files["unresolved.json"] = { note: "Open items, kept outside the assignment records. Nothing here is decided.", items: unresolved };
  const fc = {}; for (const f of frel) fc[f.assessment] = (fc[f.assessment] || 0) + 1;
  files["framework-relevance.json"] = { framework: FRAMEWORK, note: "Analytical readings against India's Climate Finance Taxonomy, never an official classification: officialClassification is null and no tier is assigned. A reading says nothing about approval, compliance or eligibility.", counts: fc, readings: frel };
  files["review-queue.csv"] = csv([["record_id", "facet", "proposed_id", "field_locator", "method", "reason", "contrary_evidence", "source_refs", "state", "decision_ref", "next_check"], ...queue]);
  files["ledger.json"] = ledger;
  files["lookups.json"] = { note: "The lookup tables as proposed (D-0027), exported from research/2026-12/heat-taxonomy/lookups.js.", lookups: LK.LOOKUPS, byId: LK.BY_ID, cues: LK.CUES };
  return files;
}

function readPrior() {
  const out = {}, d = path.join(OUT, "assignments"); if (!fs.existsSync(d)) return out;
  for (const f of fs.readdirSync(d)) { const j = JSON.parse(fs.readFileSync(path.join(d, f), "utf8")); for (const r of j.records) out[r.record] = { sourceHash: r.sourceHash, assignments: j.assignments.filter(a => a.record === r.record) }; }
  return out;
}
const serial = (name, v) => typeof v === "string" ? v : lib.ser(v);
// publicView(): what a release may read. Approved, direct, not stale; candidates never.
function publicView(files) {
  const stale = new Set((files["ledger.json"].stale || []).map(s => s.assignment));
  return Object.entries(files).filter(([k]) => k.startsWith("assignments/")).flatMap(([, v]) => v.assignments).filter(a => a.status === "approved" && a.method === "direct" && !stale.has(a.id));
}

if (require.main === module) {
  const files = run(), check = process.argv.includes("--check"), diffs = [];
  for (const [name, v] of Object.entries(files)) {
    const p = path.join(OUT, name), s = serial(name, v);
    if (check) { if (!fs.existsSync(p) || fs.readFileSync(p, "utf8") !== s) diffs.push(name); }
    else { fs.mkdirSync(path.dirname(p), { recursive: true }); fs.writeFileSync(p, s); }
  }
  if (check) { if (diffs.length) { console.error("classification differs from the committed files: " + diffs.join(", ") + "\nRun node tools/taxonomy/classify.js and commit the result."); process.exit(1); } console.log("classification: committed files match a fresh run"); }
  const c = files["coverage.json"].totals; console.log(`classification: eligible ${c.eligible}: supported ${c.supported}, partial ${c.partial}, unresolved ${c.unresolved}, unassessed ${c.unassessed}; direct tags ${c.direct_tags}, candidates ${c.inferred_tags}`);
}
module.exports = { run, classifyRow, codebook, frameworkReading, publicView, readPrior, OUT, VERSION };
