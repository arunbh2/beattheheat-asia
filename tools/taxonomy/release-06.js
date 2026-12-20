// The public working edition of the heat taxonomy (Phase 6.0, Prompt 06; decisions D-0052 to D-0056).
//
// One allowlist projection feeds every public output: the pages (tools/build-heat-taxonomy.js), the downloads and the
// machine-readable files. Nothing is copied from the private preview, and nothing that is not on the allowlist can
// reach a page or a file.
//
//   config()            the switch, data/taxonomy/release.json. Closed unless every field is valid: a missing,
//                       unreadable or invalid file publishes nothing.
//   publicSnapshot(T)   { snap, audit }. A concept is public only when it is approved AND its approvals.json entry names
//                       a recorded decision AND the entry's hash equals the concept's content hash now: a status string
//                       alone never confers approval. Links only between public concepts; labels in another script are
//                       held (English only, D-0055); assignments, assertions and mappings stay empty unless approved the
//                       same way, and a statement whose material qualifier is not active is held with its parent. The
//                       audit (every exclusion, with its reason) is private: write it outside the checkout.
//   files(snap)         the download files, built by serialize-06.js from the same snapshot, plus truth.nt.
//   rdf(dir, id)        parses the RDF with RDFLib (pinned, development only; tools/taxonomy/rdf/) and reports graph
//                       isomorphism and a SPARQL answer, or { available: false } when the parser is not installed.
//   scan(paths, T)      the leak scan: draft ids, the withheld link, private notes, fixtures and local paths, in pages,
//                       archives (OOXML parts included), RDF, JSON, CSV, comments, inline data, scripts, sitemap, llms
//                       and search. canary() plants a draft and proves the scan and the projection both catch it.
"use strict";
const fs = require("fs"), path = require("path"), cp = require("child_process");
const L = require("./lib.js");
const S = require("./serialize-06.js");

const VERSION = "1.0.0";
const FILE = path.join(L.DATA, "release.json");
const BASE = "/evidence/heat-taxonomy/";
const SITE = L.ORIGIN;
const LOG = path.join(L.ROOT, "research", "2026-12", "heat-taxonomy", "decision-log.csv");

// ---------- the switch ----------
function config(file = FILE) {
  let c;
  try { c = JSON.parse(fs.readFileSync(file, "utf8")); } catch (e) { return { open: false, why: "no readable release.json" }; }
  const bad = [];
  if (c.publish !== true) bad.push("publish is not true");
  if (!/^\d+\.\d+\.\d+-beta\.\d+$/.test(c.version || "")) bad.push("version is not a prerelease version");
  if (!/^\d{4}-\d{2}-\d{2}$/.test(c.releaseDate || "") || isNaN(Date.parse(c.releaseDate))) bad.push("releaseDate is not a date");
  for (const k of ["label", "licence", "rights", "corrections"]) if (typeof c[k] !== "string" || !c[k].trim()) bad.push(k + " is missing");
  const log = fs.existsSync(LOG) ? fs.readFileSync(LOG, "utf8") : "";
  if (!new RegExp(`^"?${String(c.decision || "x").replace(/[^A-Z0-9-]/g, "")}"?,.*"adopted"`, "m").test(log)) bad.push("decision is not an adopted row of the decision log");
  return bad.length ? { open: false, why: bad.join("; ") } : Object.assign({ open: true }, c);
}

// ---------- the projection ----------
// held: any letter of another script (South and Southeast Asian scripts, Arabic, CJK); currency signs and punctuation are fine
const ENGLISH = s => S.guessLang(s) === "en" && !/[\u0590-\u08FF\u0900-\u0DFF\u0E00-\u0EFF\u1000-\u109F\u1780-\u17FF\u3040-\u9FFF\uAC00-\uD7AF]/.test(s);
// a Common Shade file cited as a source: its page address when it is a page, otherwise the file in the public repository
function siteSource(id) {
  const f = id.slice(5);
  if (/(^|\/)index\.html$/.test(f)) return { title: "Common Shade page: " + f.replace(/\/?index\.html$/, "/").replace(/^\/?/, "/"), url: SITE + "/" + f.replace(/index\.html$/, "") };
  return { title: "Common Shade data file: " + path.basename(f), url: "https://github.com/arunbh2/beattheheat-asia/blob/main/" + f };
}
function qualifierBlocks() {
  // a statement (evidence, assertion) whose material qualifier is not active is held everywhere, with its parent
  const st = L.readJSON(path.join(L.DATA, "companions", "state-04a.json"));
  return new Set(st.records.filter(r => r.material && r.state !== "active").map(r => r.statement));
}
function publicSnapshot(T, cfg = config()) {
  if (!cfg.open) throw new Error("release-06: the release switch is closed (" + cfg.why + ")");
  const A = T.approvals || L.readJSON(path.join(L.DATA, "registry", "approvals.json"));
  const audit = { at: cfg.releaseDate, version: cfg.version, concepts: { public: [], held: [] }, labels: [], links: [], locators: [], assignments: [], assertions: [], mappings: [], qualifierBlocked: [] };
  const ok = c => {
    const a = (A.concepts || {})[c.id];
    if (c.status !== "approved") return "not approved";
    if (!a) return "no approval record";
    if (!(A.decisions || {})[a.decision]) return "approval names no recorded decision";
    if (a.hash !== L.contentHash(c)) return "content changed since approval";
    return null;
  };
  const pub = [];
  for (const c of T.approved.concat(T.candidates || [])) { const why = ok(c); if (why) audit.concepts.held.push({ id: c.id, why }); else { pub.push(c); audit.concepts.public.push(c.id); } }
  const ids = new Set(pub.map(c => c.id));
  const proj = pub.map(c => {
    const keep = (c.aliases || []).filter(a => { if (ENGLISH(a)) return true; audit.labels.push({ id: c.id, label: a, why: "label in another script, held until a speaker confirms it (D-0055)" }); return false; });
    const refs = (c.refs || []).map(r => { const loc = r.locator || ""; if (loc && !ENGLISH(loc)) { audit.locators.push({ id: c.id, locator: loc }); return { sourceId: r.sourceId, locator: "a term in the source's own language" }; } return r; });
    for (const b of c.broader || []) if (!ids.has(b)) audit.links.push({ from: c.id, kind: "broader", to: b, why: "target not public" });
    for (const r of c.related || []) if (!ids.has(r)) audit.links.push({ from: c.id, kind: "related", to: r, why: "target not public" });
    return Object.assign({}, c, { aliases: keep, refs, broader: (c.broader || []).filter(x => ids.has(x)), related: (c.related || []).filter(x => ids.has(x)), status: "approved" });
  });
  const blocks = qualifierBlocks();
  const approvedLike = r => { const a = (A.records || {})[r.id]; return a && (A.decisions || {})[a.decision] && a.decision === r.reviewRef && (a.kind === "statement" ? a.hash === L.statementHash(r) : a.hash === L.contentHash(r)) ? r : null; };
  // an assignment is checked against its decision, its record's fields and its concept (tools/taxonomy/assign-61.js);
  // assertions and mappings keep the record-hash rule until one of them has an approval of its own
  const AS = require("./assign-61.js");
  const pick = (list, kind) => (list || []).filter(r => {
    if (blocks.has(r.id)) { audit.qualifierBlocked.push({ id: r.id, kind }); return false; }
    if (kind === "assignments") { const why = AS.check(r, { approved: T.approved }, A, ids); if (!why) return true; audit[kind].push({ id: r.id, why }); return false; }
    if (r.status === "approved" && approvedLike(r)) return true;
    audit[kind].push({ id: r.id, why: r.status === "approved" ? "status says approved but no matching approval record" : "not approved" }); return false;
  }).map(r => Object.assign({}, r, { status: "approved" }));
  const t = { approved: proj, candidates: [], sources: T.sources, assignments: pick(T.assignments, "assignments"), assertions: pick(T.assertions, "assertions"), mappingsFlat: pick(T.mappingsFlat, "mappings") };
  // qualifiers (Phase 6.2B): only beside a statement published in this edition, with their sources found by the source check
  const Q = require("./qualifiers-62b.js"), SG = require("../source-gate.js");
  const qg = Q.gate(T.qualifiers || Q.load(), { statements: new Map((T.assertions || []).map(a => [a.id, a])), publicIds: new Set(t.assertions.map(a => a.id)), approvals: A, found: (id, terms) => SG.found(id, terms) });
  audit.qualifiers = qg.held;
  t.qualifiers = qg.public.map(q => ({ id: q.id, kind: q.kind, statement: q.statement, about: q.about || "statement", note: q.note || "", items: q.items, refs: q.refs.map(r => ({ sourceId: r.sourceId, locator: r.locator || "" })) }));
  const known = new Set(t.sources.map(x => x.id));
  for (const r of t.qualifiers.flatMap(q => q.refs)) if (!known.has(r.sourceId)) { const g = SG.get(r.sourceId) || {}; known.add(r.sourceId);
    t.sources = t.sources.concat([{ id: r.sourceId, title: g.title || "", publisher: g.publisher || "", year: g.year || null, url: g.url || "", checked: SG.passed(r.sourceId) ? "passed" : "not passed" }]); }
  // one collection name for solutions (Phase 6.2B): stored records keep the id they were approved under; the edition shows the canonical one
  const canon = id => typeof id === "string" ? id.replace(/^solution:/, "solutions:") : id;
  t.assignments = t.assignments.map(r => Object.assign({}, r, { record: canon(r.record) }));
  t.assertions = t.assertions.map(r => Object.assign({}, r, { subject: canon(r.subject), object: canon(r.object) }));
  const snap = S.snapshot(t);
  snap.aliases = [...new Set((T.assignments || []).map(r => r.record).concat((T.assertions || []).flatMap(r => [r.subject, r.object])).filter(x => /^solution:/.test(x || "")))].sort().map(x => ({ alias: x, canonical: canon(x) }));
  // the explicit guard for the withheld link (CS-C-000093 to CS-C-000027), whatever the data says
  const bad = snap.related.concat(snap.hierarchy.map(h => ({ from: h.narrower, to: h.broader }))).filter(r => [r.from, r.to].sort().join(" ") === "CS-C-000027 CS-C-000093");
  if (bad.length || snap.concepts.some(c => c.id === "CS-C-000027")) throw new Error("release-06: the withheld link reached the public snapshot");
  delete snap.excluded;
  snap.sources = snap.sources.map(s => /^site:/.test(s.id) ? Object.assign({}, s, siteSource(s.id), { publisher: "Common Shade", checked: "site file" }) : s);
  snap.scheme = { uri: SITE + BASE, title: "Common Shade heat taxonomy", fiction: false, version: cfg.version, releaseDate: cfg.releaseDate, licence: cfg.licence, status: `${cfg.label.toLowerCase()} ${cfg.version}, published ${cfg.releaseDate}` };
  snap.release = release(snap, cfg);
  return { snap, audit };
}
function release(snap, cfg) {
  const data = L.readJSON(path.join(L.DATA, "config.json"));
  return { label: cfg.label, version: cfg.version, releaseDate: cfg.releaseDate, contentVersion: `${data.version}+${snap.snapshotHash.slice(0, 12)}`,
    previous: Array.isArray(cfg.previous) ? cfg.previous : [], software: `serializer ${S.VERSION}, release projection ${VERSION}`, licence: cfg.licence, rights: cfg.rights, corrections: cfg.corrections,
    cite: `Common Shade (${cfg.releaseDate.slice(0, 4)}). Common Shade heat taxonomy, ${cfg.label.toLowerCase()} ${cfg.version} (${cfg.releaseDate}). ${SITE + BASE}`,
    changes: cfg.changes ? cfg.changes.replace(/\{(\w+)\}/g, (m, k) => String((snap[k] || []).length)) : `First public ${cfg.label.toLowerCase()}: ${snap.concepts.length} terms in ${snap.facets.length} facets, ${snap.hierarchy.length} broader links and ${snap.related.length} related pairs. Assignments, assertions and external mappings are empty tables with their schemas: none has been reviewed yet. Labels in other scripts are held until a speaker confirms them.` };
}

// ---------- files ----------
const ntTerm = o => o.iri ? `<${o.iri}>` : JSON.stringify(o.lit).replace(/\\u([0-9a-f]{4})/gi, (m, h) => m) + (o.lang ? "@" + o.lang : "");
const nt = snap => S.triples(snap).map(t => `<${t[0]}> <${t[1]}> ${ntTerm(t[2])} .`).sort().join("\n") + "\n";
function files(snap) { const f = S.build(snap); f["truth.nt"] = Buffer.from(nt(snap), "utf8"); return f; }

// ---------- RDF, with a standards-aware parser ----------
function python() {
  const cand = [process.env.TAXONOMY_RDF_PYTHON, path.join(__dirname, "rdf", ".venv", "bin", "python")].filter(Boolean);
  for (const p of cand) if (fs.existsSync(p)) return p;
  return null;
}
function rdf(dir, conceptId) {
  const py = python();
  if (!py) return { available: false, why: "RDFLib is not installed here (tools/taxonomy/rdf/requirements.txt); CI runs it" };
  const r = cp.spawnSync(py, ["-I", path.join(__dirname, "rdf", "check.py"), dir, conceptId], { encoding: "utf8" });
  if (r.status !== 0) return { available: true, ok: false, error: (r.stderr || r.stdout).slice(-2000) };
  const out = JSON.parse(r.stdout);
  return Object.assign({ available: true }, out);
}

// ---------- the leak scan ----------
// strings that must never appear in anything served: draft and held ids, the withheld link, private note keys,
// fixture markers and local paths
function forbidden(T, audit) {
  const ids = new Set();
  (audit ? audit.concepts.held.map(h => h.id) : (T.candidates || []).map(c => c.id)).forEach(x => ids.add(x));
  (T.assignments || []).concat(T.assertions || []).forEach(r => { if (!audit || !(r.status === "approved")) ids.add(r.id); });
  (T.fmaps || []).forEach(m => ids.add(m.id));
  // a review-batch statement stays forbidden unless an owner decision published it (as assertion:<id>) and the snapshot kept it
  const heldA = new Set(audit ? (audit.assertions || []).map(h => h.id) : []);
  const publicA = new Set(audit ? (T.assertions || []).filter(r => r.status === "approved" && !heldA.has(r.id)).map(r => r.id) : []);
  try { L.readJSON(path.join(L.DATA, "evidence", "drafts-04a.json")).investigations.forEach(i => i.statements.forEach(s => { if (!publicA.has("assertion:" + s.id)) ids.add(s.id); })); } catch (e) { /* none */ }
  try { L.readJSON(path.join(L.DATA, "companions", "state-04a.json")).records.forEach(r => ids.add(r.id)); } catch (e) { /* none */ }
  const words = ["withheldLinks", "draftConcepts", "assignmentsNotApproved", "assertionsNotApproved", "mappingsNotApproved", "\"excluded\"", "phase6-state", "/home/user", "/root/", "/tmp/claude",
    "taxonomy-preview", "fixtures-06", "synthetic-05", "FX-C-", "Fictional heat taxonomy", "reviewRef", "contentHash", "CANARY-TAXONOMY-DRAFT"];
  (audit ? audit.labels.map(l => l.label) : []).forEach(x => words.push(x));
  return { ids: [...ids].filter(Boolean), words };
}
// text of a file, with stored ZIP parts (XLSX, the download archive) read as text too
function textOf(buf) {
  let s = buf.toString("utf8");
  if (buf.length > 4 && buf.readUInt32LE(0) === 0x04034b50) s += "\n" + buf.toString("latin1");
  return s;
}
function scan(paths, T, audit) {
  const F = forbidden(T, audit), hits = [];
  const idRe = new RegExp("(?<![A-Za-z0-9])(" + F.ids.map(x => x.replace(/[.*+?^${}()|[\]\\]/g, "\\$&")).join("|") + ")(?![A-Za-z0-9])");
  const pair = /CS-C-000093[^\n]{0,200}CS-C-000027|CS-C-000027[^\n]{0,200}CS-C-000093/;
  const walk = p => { const st = fs.statSync(p); if (st.isDirectory()) fs.readdirSync(p).forEach(n => walk(path.join(p, n))); else if (st.size < 40e6) check(p); };
  const check = p => {
    const s = textOf(fs.readFileSync(p)), m = F.ids.length ? idRe.exec(s) : null;
    if (m) hits.push({ file: p, what: "held id " + m[1] });
    if (pair.test(s)) hits.push({ file: p, what: "the withheld link" });
    for (const w of F.words) if (s.includes(w)) hits.push({ file: p, what: "private marker " + JSON.stringify(w.length > 40 ? w.slice(0, 40) + "…" : w) });
  };
  for (const p of paths) if (fs.existsSync(p)) walk(p);
  return { scanned: paths.length, forbidden: { ids: F.ids.length, words: F.words.length }, hits };
}
// The canary: a planted draft (and a draft that only says "approved") linked from a public concept never reaches the
// snapshot, and a file that does hold the canary is caught by the scan.
function canary(T, tmpDir) {
  const C = JSON.parse(JSON.stringify(T)), host = C.approved[0];
  const planted = { id: "CS-C-999999", dimension: host.dimension, label: "CANARY-TAXONOMY-DRAFT", definition: "Planted draft.", include: "", exclude: "", example: "", nearMiss: "", aliases: [], broader: [], related: [host.id], status: "draft", refs: [], version: "0.0.1" };
  const pretender = Object.assign({}, planted, { id: "CS-C-999998", label: "CANARY-TAXONOMY-DRAFT approved by string", status: "approved" });
  C.candidates = (C.candidates || []).concat([planted, pretender]);
  const { snap, audit } = publicSnapshot(C);
  const leakedIntoSnap = JSON.stringify(snap).includes("CANARY-TAXONOMY-DRAFT") || JSON.stringify(snap).includes("CS-C-99999");
  fs.mkdirSync(tmpDir, { recursive: true });
  const clean = path.join(tmpDir, "clean.json"), dirty = path.join(tmpDir, "dirty.json");
  fs.writeFileSync(clean, JSON.stringify(snap)); fs.writeFileSync(dirty, JSON.stringify({ x: "CS-C-999999 CANARY-TAXONOMY-DRAFT" }));
  const sClean = scan([clean], C, audit), sDirty = scan([dirty], C, audit);
  return { leakedIntoSnap, pretenderHeld: audit.concepts.held.some(h => h.id === "CS-C-999998" && /no approval record/.test(h.why)), cleanHits: sClean.hits.length, dirtyCaught: sDirty.hits.length > 0 };
}

module.exports = { VERSION, BASE, FILE, config, publicSnapshot, files, nt, rdf, scan, canary, forbidden, siteSource, ENGLISH };
