// Phase 6.0, prompt 01: turns codebook.js into checked research files. Nothing here is read by the site build.
// Writes, beside this file: ids.json (stable CS-C ids, never renumbered), concepts.json (kit concept-schema records,
// all status "draft"), dispositions.json and dispositions.csv (every one of the kit's 160 candidates), review-queue.csv
// (quarantined concepts and refs), coverage.csv (from inventory.json) and CODEBOOK.md (readable listing).
// Usage: node research/2026-12/heat-taxonomy/build.js [--kit <path to Common-Shade-Phase-6.0>]
"use strict";
const fs = require("fs"), path = require("path"), crypto = require("crypto");
const HERE = __dirname, ROOT = path.resolve(HERE, "../../..");
const G = require(path.join(ROOT, "tools/source-gate.js"));
const { C, REJECTED } = require("./codebook.js");
const argKit = process.argv.indexOf("--kit");
const KIT = argKit > 0 ? process.argv[argKit + 1] : path.resolve(ROOT, "../common-shade-phase-6.0-kit/Common-Shade-Phase-6.0-Implementation-Kit/Common-Shade-Phase-6.0");
const VERSION = "0.1.0";
const fail = [];

// ---------- stable ids ----------
const idsFile = path.join(HERE, "ids.json");
const ids = fs.existsSync(idsFile) ? JSON.parse(fs.readFileSync(idsFile, "utf8")) : { next: 1, keys: {} };
for (const c of C) if (!ids.keys[c.key]) ids.keys[c.key] = "CS-C-" + String(ids.next++).padStart(6, "0");
const keys = new Set(C.map(c => c.key));
const seenKey = new Set();
for (const c of C) { if (seenKey.has(c.key)) fail.push("duplicate key " + c.key); seenKey.add(c.key); }

// ---------- reference resolution ----------
const fileCache = {};
const readSite = p => (fileCache[p] ??= fs.existsSync(path.join(ROOT, p)) ? fs.readFileSync(path.join(ROOT, p), "utf8") : null);
// References a later source check opened after the concepts citing them were approved. Taking one in would change approved
// content, so each waits in the review queue until an owner decision approves the concept with the added reference.
const LATE = { "tx-cbi-resilience-2024": "found by a later source check, after the concept was approved (D-0013); adding the reference needs a new approval" };
function resolve([src, loc]) {
  if (LATE[src]) return { ok: false, why: LATE[src] };
  if (src.startsWith("site:")) {
    const p = src.slice(5), txt = readSite(p);
    if (txt == null) return { ok: false, why: "site file not found: " + p };
    const m = /^id=(.+)$/.exec(loc);
    if (m && !txt.includes('"' + m[1] + '"') && !txt.includes(m[1] + ":")) return { ok: false, why: `id ${m[1]} not found in ${p}` };
    return { ok: true, kind: "structural" };
  }
  const t = /^term: "(.*)"$/.exec(loc);
  if (!G.get(src)) return { ok: false, why: "not a staged source: " + src };
  if (t) return G.found(src, [t[1]]) ? { ok: true, kind: "checked" } : { ok: false, why: `term not found by the source check: "${t[1]}"` };
  return G.passed(src) ? { ok: true, kind: "checked" } : { ok: false, why: "source did not pass the check" };
}

// ---------- concept records ----------
const concepts = [], queue = [], byKey = {};
for (const c of C) {
  for (const k of [...c.b, ...c.r]) if (!keys.has(k)) fail.push(`${c.key}: unknown link ${k}`);
  for (const k of c.b) { const o = C.find(x => x.key === k); if (o && o.facet !== c.facet) fail.push(`${c.key}: broader ${k} is in another facet`); }
  const res = c.s.map(r => ({ r, v: resolve(r) }));
  const good = res.filter(x => x.v.ok), bad = res.filter(x => !x.v.ok);
  for (const x of bad) queue.push({ record_id: ids.keys[c.key], facet: c.facet, proposed_id: c.key, field_locator: "refs", method: "source check (verify-sources.yml) or site file", reason: x.v.why, contrary_evidence: "", source_refs: x.r[0], state: "quarantined-ref", decision_ref: "D-0005", next_check: "restage or replace the source, then rerun build.js" });
  const quarantined = !good.length || !!c.q;
  if (quarantined) queue.push({ record_id: ids.keys[c.key], facet: c.facet, proposed_id: c.key, field_locator: "concept", method: "codebook review", reason: c.q || "no reference resolved", contrary_evidence: "", source_refs: c.s.map(r => r[0]).join(" "), state: "quarantined-concept", decision_ref: "D-0005", next_check: "find a checked source or a structural definition in site material" });
  const rec = {
    id: ids.keys[c.key], dimension: c.facet, label: c.label, definition: c.d, include: c.i, exclude: c.x, example: c.e, nearMiss: c.n,
    aliases: [...new Set(c.a)], broader: c.b.map(k => ids.keys[k]), related: [...new Set(c.r)].filter(k => !c.b.includes(k)).map(k => ids.keys[k]),
    replacedBy: [], status: "draft", refs: good.map(x => ({ sourceId: x.r[0], locator: x.r[1] })), version: VERSION, reviewRef: null
  };
  if (!rec.refs.length) rec.refs = c.s.map(r => ({ sourceId: r[0], locator: r[1] })); // kept for the queue; the record stays out of release
  byKey[c.key] = { rec, quarantined, checked: good.some(x => x.v.kind === "checked"), structural: good.some(x => x.v.kind === "structural") };
  concepts.push(rec);
}

// ---------- approvals: a person's recorded decision, bound to each concept's exact content ----------
// approvals.json lists, per concept id, the fingerprint of the content approved and the decision id (D-nnnn).
// A concept is approved only while its content still matches; any later edit returns it to draft (and to the review queue).
const contentHash = r => crypto.createHash("sha256").update(JSON.stringify([r.dimension, r.label, r.definition, r.include, r.exclude, r.example, r.nearMiss, r.aliases, r.broader, r.related, r.refs])).digest("hex");
const apFile = path.join(HERE, "approvals.json");
const approvals = fs.existsSync(apFile) ? JSON.parse(fs.readFileSync(apFile, "utf8")) : { decisions: {}, concepts: {} };
for (const c of C) {
  const x = byKey[c.key], r = x.rec, a = approvals.concepts[r.id];
  if (!a) continue;
  if (!approvals.decisions[a.decision]) fail.push(`${r.id}: approval names unknown decision ${a.decision}`);
  if (x.quarantined) { queue.push({ record_id: r.id, facet: c.facet, proposed_id: c.key, field_locator: "status", method: "approval check", reason: "approved concept is now quarantined; kept as draft", contrary_evidence: "", source_refs: "", state: "approval-lapsed", decision_ref: a.decision, next_check: "re-approve after its references resolve" }); continue; }
  if (a.hash !== contentHash(r)) { queue.push({ record_id: r.id, facet: c.facet, proposed_id: c.key, field_locator: "status", method: "approval check", reason: "content changed since approval; returned to draft", contrary_evidence: "", source_refs: "", state: "approval-lapsed", decision_ref: a.decision, next_check: "owner re-approves the changed text" }); continue; }
  r.status = "approved"; r.reviewRef = a.decision;
}
if (process.argv.includes("--record-approval")) {
  // Used only to record a decision a person has made: node build.js --record-approval D-nnnn "<date>" "<scope>"
  const i = process.argv.indexOf("--record-approval"), [dec, date, scope] = process.argv.slice(i + 1, i + 4);
  if (!/^D-\d{4}$/.test(dec || "") || !date || !scope) { console.error("usage: --record-approval D-nnnn <date> <scope>"); process.exit(1); }
  approvals.decisions[dec] = { date, scope, by: "the site owner (non-personal record)" };
  for (const c of C) { const x = byKey[c.key]; if (!x.quarantined) approvals.concepts[x.rec.id] = { decision: dec, hash: contentHash(x.rec) }; }
  fs.writeFileSync(apFile, JSON.stringify(approvals, null, 1) + "\n");
  console.log(`recorded ${dec} for ${Object.values(approvals.concepts).filter(a => a.decision === dec).length} concepts; rerun build.js`);
  process.exit(0);
}

// ---------- schema validation (kit concept-schema.json, written out by hand: no dependency) ----------
const schema = JSON.parse(fs.readFileSync(path.join(KIT, "specifications/concept-schema.json"), "utf8"));
const req = schema.required, allowed = Object.keys(schema.properties);
for (const r of concepts) {
  for (const k of req) if (!(k in r)) fail.push(`${r.id}: missing ${k}`);
  for (const k of Object.keys(r)) if (!allowed.includes(k)) fail.push(`${r.id}: extra field ${k}`);
  if (!/^CS-C-[0-9]{6}$/.test(r.id)) fail.push(`${r.id}: bad id`);
  for (const k of ["label", "definition", "include", "exclude", "example", "nearMiss"]) if (!/\S/.test(r[k] || "")) fail.push(`${r.id}: empty ${k}`);
  if (!r.refs.length) fail.push(`${r.id}: no refs`);
  if (r.status === "approved" && !(r.reviewRef || "").trim()) fail.push(`${r.id}: approved without reviewRef`);
  if (!["draft", "approved"].includes(r.status)) fail.push(`${r.id}: unexpected status ${r.status}`);
  if (r.status === "approved" && !/^D-\d{4}$/.test(r.reviewRef)) fail.push(`${r.id}: reviewRef is not a decision id`);
}
// graph rules: the kit's own checker, with every cited source id declared
const check = require(path.join(KIT, "scripts/check-graph.cjs"));
const sources = [...new Set(concepts.flatMap(r => r.refs.map(x => x.sourceId)))];
try { check({ concepts, entities: [], assignments: [], relationships: [], sources }); } catch (e) { fail.push("check-graph: " + e.message); }

// ---------- voice ----------
const banned = /\b(should|must|needs to|failed|ignores|neglect|merely|battle|best practice|proven)\b|\u2014/i;
for (const r of concepts) for (const k of ["label", "definition", "include", "exclude", "example", "nearMiss"]) if (banned.test(r[k])) fail.push(`${r.id} ${k}: voice "${r[k].match(banned)[0]}"`);

// ---------- dispositions for the kit's 160 candidates ----------
const dims = JSON.parse(fs.readFileSync(path.join(KIT, "specifications/dimensions.json"), "utf8"));
const cands = [];
for (const d of dims) for (const name of d.candidates) cands.push({ facet: d.id, name });
const disp = [];
for (const { facet, name } of cands) {
  const hits = C.filter(c => c.facet === facet && [].concat(c.cand || []).includes(name));
  const rej = REJECTED.find(r => r.facet === facet && r.cand === name);
  if (rej) { disp.push({ facet, candidate: name, disposition: "reject", concepts: [], reason: rej.reason }); continue; }
  if (!hits.length) { fail.push(`candidate not reviewed: ${facet} ${name}`); continue; }
  if (hits.length > 1) fail.push(`candidate mapped twice: ${facet} ${name}`);
  const c = hits[0], others = [].concat(c.cand).filter(x => x !== name), q = byKey[c.key].quarantined;
  let disposition, reason;
  if (others.length) { disposition = "merge"; reason = `Merged with ${others.join(", ")}: the site and the sources read do not separate them in a way a reader could apply consistently.`; }
  else if (c.label.toLowerCase() === name.toLowerCase()) { disposition = "map"; reason = "Kept as proposed."; }
  else { disposition = "map"; reason = `Relabelled "${c.label}" (aliases keep the candidate wording where used): ${c.a.length ? "label follows site and source usage" : "clearer plain-language label"}.`; }
  const kids = C.filter(x => x.b.includes(c.key));
  if (/Unsafe housing|Building typology/.test(name)) { disposition = "split"; reason = name === "Unsafe housing" ? "Split: heat-trapping housing is kept here (T05); structural danger is outside the heat vocabulary; informal or self-built housing is context (T16)." : "Split: building type is an attribute of an entity; the one value the site acts on, informal or self-built housing, is kept as context."; }
  if (name === "Modelled") { disposition = "merge"; reason = "Rejected as a status (a method, T13 simulation or economic modelling); a modelled scenario that is not built is merged into Designed."; }
  if (name === "Status unknown") reason = "Kept as a missing-data flag: never counted as any stage (classification rules).";
  disp.push({ facet, candidate: name, disposition, concepts: [c.key, ...(/Unsafe housing/.test(name) ? ["t16-informal"] : [])].map(k => ids.keys[k]), reason: reason + (q ? " Concept quarantined until a reference resolves." : "") + (kids.length ? ` Narrower terms: ${kids.map(k => k.label).join("; ")}.` : "") });
}
const added = C.filter(c => !c.cand);

// ---------- coverage from the inventory ----------
const inv = JSON.parse(fs.readFileSync(path.join(HERE, "inventory.json"), "utf8"));
const cov = [];
for (const [name, x] of Object.entries(inv.collections || {})) {
  const raw = x.n ?? 0, uniq = x.unique_ids ?? raw;
  cov.push({ collection: name, raw, duplicate_aliases: raw - uniq, unique_entities: uniq, excluded: 0, eligible: uniq, supported: 0, partial: 0, unresolved: 0, unassessed: uniq, direct_tags: 0, inferred_tags: 0, source_hash: x.file && fs.existsSync(path.join(ROOT, x.file)) ? crypto.createHash("sha256").update(fs.readFileSync(path.join(ROOT, x.file))).digest("hex").slice(0, 16) : "" });
}

// ---------- write ----------
const csv = (rows, cols) => [cols.join(","), ...rows.map(r => cols.map(k => { const v = Array.isArray(r[k]) ? r[k].join(" ") : String(r[k] ?? ""); return /[",\n]/.test(v) ? '"' + v.replace(/"/g, '""') + '"' : v; }).join(","))].join("\n") + "\n";
const tpl = n => fs.readFileSync(path.join(KIT, "templates", n), "utf8").split("\n")[0].trim().split(",");
if (fail.length) { console.error("build.js stopped:\n  " + fail.join("\n  ")); process.exit(1); }
fs.writeFileSync(idsFile, JSON.stringify(ids, null, 1) + "\n");
fs.writeFileSync(path.join(HERE, "concepts.json"), JSON.stringify({ version: VERSION, status: "approved concepts carry a decision id in reviewRef; drafts are unreviewed; nothing here is yet a public page", concepts }, null, 1) + "\n");
fs.writeFileSync(path.join(HERE, "dispositions.json"), JSON.stringify({ candidates: disp, added: added.map(c => ({ id: ids.keys[c.key], facet: c.facet, label: c.label })) }, null, 1) + "\n");
fs.writeFileSync(path.join(HERE, "dispositions.csv"), csv(disp, ["facet", "candidate", "disposition", "concepts", "reason"]));
fs.writeFileSync(path.join(HERE, "review-queue.csv"), csv(queue, tpl("review-queue.csv")));
fs.writeFileSync(path.join(HERE, "coverage.csv"), csv(cov, tpl("coverage.csv")));
let md = `# Heat vocabulary codebook, working edition ${VERSION}\n\nGenerated by \`build.js\` from \`codebook.js\`. A concept marked *approved* carries the decision id of a person's approval (D-0013: the site owner, as drafted, 18 December 2026); an edit returns it to draft. A concept marked *quarantined* has no reference that resolved and stays out of any release.\n`;
for (const d of dims) {
  md += `\n## ${d.id} ${d.name}\n`;
  for (const c of C.filter(x => x.facet === d.id)) {
    const r = byKey[c.key].rec, b = c.b.map(k => C.find(x => x.key === k).label);
    md += `\n### ${r.label} (${r.id})${byKey[c.key].quarantined ? " *quarantined*" : r.status === "approved" ? " *approved, " + r.reviewRef + "*" : ""}\n\n${r.definition}\n\n- Include: ${r.include}\n- Exclude: ${r.exclude}\n- Example: ${r.example}\n- Near miss: ${r.nearMiss}\n` + (r.aliases.length ? `- Aliases: ${r.aliases.join("; ")}\n` : "") + (b.length ? `- Broader: ${b.join("; ")}\n` : "") + `- References: ${r.refs.map(x => x.sourceId + " (" + x.locator + ")").join("; ")}\n`;
  }
}
fs.writeFileSync(path.join(HERE, "CODEBOOK.md"), md);
const nq = Object.values(byKey).filter(x => x.quarantined).length;
const tally = disp.reduce((a, d) => (a[d.disposition] = (a[d.disposition] || 0) + 1, a), {});
console.log(`approved ${concepts.filter(r => r.status === "approved").length}, draft ${concepts.filter(r => r.status === "draft").length}`);
console.log(`concepts ${concepts.length} (release candidates ${concepts.length - nq}, quarantined ${nq}); checked-source refs on ${Object.values(byKey).filter(x => x.checked).length}; structural only ${Object.values(byKey).filter(x => !x.checked && x.structural).length}`);
console.log(`candidates ${disp.length}/${cands.length}: ${JSON.stringify(tally)}; concepts added beyond the candidates ${added.length}; refs quarantined ${queue.filter(q => q.state === "quarantined-ref").length}`);
