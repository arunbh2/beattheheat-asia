#!/usr/bin/env node
"use strict";
// Phase 6.2A: one decision-ready approval packet for the owner. It covers every ready cohort of exact classifications
// (tools/taxonomy/cohorts-62a.js) and every evidence statement of the five investigations (data/taxonomy/evidence/
// drafts-04a.json), each statement read against the public application schema (tools/taxonomy/graph-schema-62a.js).
// It writes docs/architecture/phase-6.2a/ (kept off the site by _config.yml): approval-packet.md, cohort-members.csv
// (every member id with its content fingerprint) and evidence-statements.csv. It approves nothing.
//   node tools/taxonomy/packet-62a.js          write the packet
//   node tools/taxonomy/packet-62a.js --check  exit 1 when the written packet differs from a fresh run
const fs = require("fs"), path = require("path");
const L = require("./lib.js"), K = require("./cohorts-62a.js"), G = require("./graph-schema-62a.js"), R = require("./release-06.js");
const OUT = path.join(L.ROOT, "docs", "architecture", "phase-6.2a");
const csvCell = v => /[",\n]/.test(String(v)) ? `"${String(v).replace(/"/g, '""')}"` : String(v);
const csv = rows => rows.map(r => r.map(csvCell).join(",")).join("\n") + "\n";
const md = s => String(s == null ? "" : s).replace(/\|/g, "\\|").replace(/\n/g, " ");

// cohorts the owner may want to look at before approving everything (Common Shade's reading, not a decision)
const FLAGS = {
  "K-290": "The solutions' settings field reads \"summer\", a season of use, which the lookup maps to Pre-season preparedness, a phase of action. Recommended: reject, and correct the lookup.",
  "K-286": "Contains the one record already public under D-0057 (passive_public_shade_structures); approving adds the other members only."
};
const flagSystems = k => k.field === "systems" ? "The systems field says which systems a record touches. The tag reads as \"relates to\", the weakest kind in this packet; approve only if \"about\" is meant that broadly." : null;

// the 18 statements: what each needs before it can be published (hand-read; every proposed form is validated below)
const DISPOSITION = {
  "ev4a-m01": { state: "ready for a decision", note: "Valid as written." },
  "ev4a-m02": { state: "recoverable: fold into ev4a-m01", note: "The study measured air temperature beneath each structure. The schema has no study-measures predicate, and measuredBy starts from a hazard, outcome or consequence, not an intervention. Proposed: carry \"measures: Air temperature (CS-C-000014)\" as a qualifier of ev4a-m01 (the studiedIn statement), with this limitation.", fold: "ev4a-m01" },
  "ev4a-m03": { state: "recoverable: fold into ev4a-m01", note: "Thermal comfort was calculated (PET, RayMan 1.2), not measured, and Thermal comfort is an outcome, not a measure. Proposed: a qualifier of ev4a-m01, \"assessed: Thermal comfort (CS-C-000199) as a calculated index (simulation)\".", fold: "ev4a-m01" },
  "ev4a-m04": { state: "ready for a decision", note: "Valid as written. The claim compares materials at one site; the limitation says so." },
  "ev4a-s01": { state: "recoverable by restatement", note: "implements starts from an actor; the subject is a project. Proposed: the city corporation (organisations:greaterchennaicorp, the record's lead) implements the project. The actor's name is in the project record, not yet in the checked words of the news report, so the report's words need one more source check first.", restate: { subject: "organisations:greaterchennaicorp", predicate: "implements", object: "city_ecosystem_activities:chennai/che-school-roofs" } },
  "ev4a-s02": { state: "recoverable by restatement", note: "As ev4a-s01: the same actor implements the same project, with completion at five schools as its period qualifier.", restate: { subject: "organisations:greaterchennaicorp", predicate: "implements", object: "city_ecosystem_activities:chennai/che-school-roofs" } },
  "ev4a-s03": { state: "move to record classification", note: "intendedFor ends at a population, and School and childcare is a setting. Proposed: classify the project record with School and childcare (CS-C-000040) as a record classification resting on its place field (\"55 schools\"), not as an evidence statement. No cohort covers it yet; it would be a single-record classification." },
  "ev4a-b01": { state: "ready for a decision", note: "Valid as written. A protocol is not an activation; the limitation says so." },
  "ev4a-b02": { state: "ready for a decision", note: "Valid as written." },
  "ev4a-b03": { state: "recoverable by restatement", note: "implements cannot end at Household receipt, a finance term. Proposed: the society finances Anticipatory action (CS-C-000136) through multipurpose cash grants, with Household receipt kept as the mode of payment in the claim.", restate: { subject: "organisations:bdrcs", predicate: "finances", object: "CS-C-000136" } },
  "ev4a-b04": { state: "needs a vocabulary decision", note: "contributesTo starts from a hazard, driver or consequence, not an actor. The finding (households said they took protective action after the warnings) is a participant-reported behaviour; no published result term names it (the nearest, Reduced exposure, would overstate it). Options: add a result term for reported protective action, or hold." },
  "ev4a-v01": { state: "move to a qualifier", note: "measuredBy starts from a hazard, outcome or consequence; the trigger is a contract term of the product. Proposed: keep it as the product's trigger qualifier (companion record cmp-v01-evidence already holds it), not a graph statement." },
  "ev4a-v02": { state: "needs a schema decision", note: "intendedFor starts from a project or an intervention; an insurance product is a finance record. Options: allow intendedFor from finance (a one-line change to the eighteen predicates' domains), or hold. Coverage is not payout; the limitation says so." },
  "ev4a-v03": { state: "needs a schema decision", note: "As ev4a-v02." },
  "ev4a-i01": { state: "framework layer, not the graph", note: "statesProvision is a framework-mapping relation (data/taxonomy/framework-mappings), outside the eighteen predicates. It stays in that layer." },
  "ev4a-i02": { state: "framework layer, not the graph", note: "A proposed correspondence by Common Shade, kept in the framework-mapping layer; no tier is assigned." },
  "ev4a-i03": { state: "framework layer, not the graph", note: "As ev4a-i01." },
  "ev4a-i04": { state: "framework layer, not the graph", note: "As ev4a-i01." }
};

function run() {
  const r = K.run(), { snap } = R.publicSnapshot(L.load(), R.config());
  const con = new Map(snap.concepts.map(c => [c.id, c])), fo = id => (con.get(id) || {}).facet;
  const ev = L.readJSON(path.join(L.DATA, "evidence", "drafts-04a.json"));
  const stmts = ev.investigations.flatMap(i => i.statements.map(s => Object.assign({ investigation: i.id, title: i.title }, s)));
  const check = (st, ov = {}) => { const s = Object.assign({}, st, ov); return G.validate({ subject: { id: s.subject, classes: G.classesOf(s.subject, fo) }, predicate: s.predicate, object: { id: s.object, classes: G.classesOf(s.object, fo) }, refs: s.refs, evidenceKind: s.evidenceKind, certainty: s.certainty, limitation: s.limitation }); };
  const rows = stmts.map(s => { const d = DISPOSITION[s.id] || { state: "not read", note: "" }; const now = check(s); const re = d.restate ? check(s, d.restate) : null;
    return { id: s.id, investigation: s.investigation, subject: s.subject, predicate: s.predicate, object: s.object, objectLabel: (con.get(s.object) || {}).prefLabel || "", claim: s.claim, evidenceKind: s.evidenceKind, certainty: s.certainty, limitation: s.limitation,
      sourcesPassed: s.refs.every(x => x.gate && x.gate.ok), asWritten: now.length ? now.join("; ") : "valid", state: d.state, note: d.note, restate: d.restate || null, restateCheck: re ? (re.length ? re.join("; ") : "valid") : "" }; });
  const missing = stmts.filter(s => !DISPOSITION[s.id]); if (missing.length) throw new Error("packet: no disposition for " + missing.map(s => s.id).join(", "));
  const badRe = rows.filter(x => x.restate && x.restateCheck !== "valid"); if (badRe.length) throw new Error("packet: a proposed restatement does not validate: " + badRe.map(x => x.id + " " + x.restateCheck).join(" | "));
  return { r, rows, con };
}

function render({ r, rows, con }) {
  const P = r.packet, ready = r.ready, all = r.cohorts;
  const tot = r.report.reduce((t, c) => { for (const k of ["eligible", "processed", "approved", "exact", "exactPublicTerm", "ambiguous", "unsupported", "awaiting", "connected"]) t[k] = (t[k] || 0) + c[k]; return t; }, {});
  const byCol = {}; for (const k of ready) (byCol[k.collection] = byCol[k.collection] || []).push(k);
  const L1 = [];
  L1.push(`# Phase 6.2A approval packet ${P.hash}`, "",
    `One packet for every decision this phase leaves open: ${P.cohorts} ready cohorts of exact classifications (${P.members} tags on ${P.records} records) and ${rows.length} evidence statements from the five investigations. Nothing here is approved. Packet version ${P.version}; written by \`node tools/taxonomy/packet-62a.js\` from \`tools/taxonomy/cohorts-62a.js\`, never by hand.`, "",
    "## How to decide in one instruction", "",
    "Reply with one sentence in any of these forms. A string alone never confers approval: the decision is recorded with this packet's hash, and `--apply` refuses if any cohort, member or fingerprint has changed since.", "",
    `- **All ready cohorts except the flagged one:** "I approve every ready cohort in packet ${P.hash} except K-290, as decision D-0058."`,
    `- **By collection:** "I approve the ready cohorts for consequences, loops, levers and cities in packet ${P.hash}, as decision D-0058."`,
    `- **By list:** "I approve cohorts K-001, K-020 and K-206 in packet ${P.hash}, as decision D-0058."`,
    `- **Evidence statements:** "I approve evidence statements ev4a-m01, ev4a-m04, ev4a-b01 and ev4a-b02 as written, and the restatements of ev4a-b03, as decision D-0059."`,
    `- **Reject or hold:** "Reject K-290 and correct the lookup", "Hold every systems-field cohort", or "Hold everything in packet ${P.hash}".`, "",
    "What happens next, with no further question to you: the decision is recorded in the approvals registry with the cohort list and this packet hash; `node tools/taxonomy/cohorts-62a.js --apply D-0058` writes one entity and one assignment per member and binds each to its record's fingerprint, the term's content hash and the decision; the site is rebuilt and every check runs; the edition, the record index and every term page then list the records. A member whose record changed since this packet is refused by name and stays unclassified.", "",
    "## Where things stand, collection by collection", "",
    "Records and tags are counted apart. *Exact*: records with at least one tag read straight from a controlled field value or the collection itself. *Public term*: those whose tag names a term in the public edition and repeats no negative control. *Ambiguous*: records with an inferred tag or an open question. *Unsupported*: records with a field whose value the lookup does not map. *Awaiting*: records waiting on this decision. *Connected*: records the public edition classifies today.", "",
    "| Collection | Eligible | Processed | Approved | Exact | Public term | Ambiguous | Unsupported | Awaiting | Connected | Ready cohorts |", "|---|---:|---:|---:|---:|---:|---:|---:|---:|---:|---:|");
  for (const c of r.report) L1.push(`| ${md(c.name)} (\`${c.collection}\`) | ${c.eligible} | ${c.processed} | ${c.approved} | ${c.exact} | ${c.exactPublicTerm} | ${c.ambiguous} | ${c.unsupported} | ${c.awaiting} | ${c.connected} | ${(byCol[c.collection] || []).length} |`);
  L1.push(`| **All** | ${tot.eligible} | ${tot.processed} | ${tot.approved} | ${tot.exact} | ${tot.exactPublicTerm} | ${tot.ambiguous} | ${tot.unsupported} | ${tot.awaiting} | ${r.publishedRecords} | ${ready.length} |`, "",
    `Today ${r.publishedRecords} record is publicly classified. Broad semantic integration is **partial**: approving every ready cohort would classify ${P.records} records; the ambiguous and unsupported records stay unclassified until their lookups or a person's review settle them.`, "",
    "## Cohorts to look at first", "");
  for (const k of all) { const f = FLAGS[k.id] || (k.state.startsWith("blocked") ? `Blocked: ${k.state.replace(/^blocked: /, "")}. Not in the packet hash; nothing to decide.` : null) || flagSystems(k); if (f && (FLAGS[k.id] || k.state.startsWith("blocked"))) L1.push(`- **${k.id}** (${k.collection}, ${md(k.field)} = ${md(k.values.join(" | "))} → ${k.concept} ${md(k.term || "")}, ${k.count} records): ${f}`); }
  const sys = ready.filter(k => k.field === "systems"); if (sys.length) L1.push(`- **Systems-field cohorts** (${sys.map(k => k.id).join(", ")}; ${sys.reduce((n, k) => n + k.count, 0)} tags): ${flagSystems(sys[0])}`);
  L1.push("", "## Every ready cohort", "", "Each row is one rule: one collection, one source field, one set of allowed values, one target term. The full member list, with each record's content fingerprint, is in `cohort-members.csv`.", "",
    "| Cohort | Collection | Source field = allowed values | Target term | Records | Cohort hash |", "|---|---|---|---|---:|---|");
  for (const k of ready) L1.push(`| ${k.id} | ${k.collection} | ${md(k.field)} = ${md(k.values.join(" \\| "))} | ${k.concept} ${md(k.term)} | ${k.count} | \`${k.hash}\` |`);
  L1.push("", "Each cohort's rule, target definition, examples, near misses, negative controls and meaning are in `cohort-details.md`.", "");
  const D = [`# Cohort details, packet ${P.hash}`, "", "One section per ready cohort. Written by `node tools/taxonomy/packet-62a.js`; members with fingerprints are in `cohort-members.csv`.", ""];
  for (const k of ready) {
    const c = con.get(k.concept) || {};
    D.push(`## ${k.id}: ${md(k.collection)} → ${md(k.term)} (${k.count})`, "",
      `- **Rule:** ${md(k.kind === "collection membership" ? `every record of the ${k.collection} collection` : `the record's \`${k.field}\` field holds ${k.values.map(v => `"${v}"`).join(" or ")}`)} → \`${k.concept}\`. Classifier reason: ${md(k.rule)}`,
      `- **Target:** ${md(k.term)} (\`${k.concept}\`, facet ${md(c.facet || "")}): ${md(c.definition || "")}${c.include ? ` Includes: ${md([].concat(c.include).join("; "))}.` : ""}${c.exclude ? ` Excludes: ${md([].concat(c.exclude).join("; "))}.` : ""}`,
      `- **Examples:** ${md(k.examples.join("; "))}`,
      `- **Near misses (other values of the same field, sent elsewhere):** ${k.nearMisses.length ? md(k.nearMisses.join("; ")) : "none in this field"}`,
      `- **Negative controls held back:** ${k.controls.length ? k.controls.map(x => `${x.record} (${x.control})`).join("; ") : "none"}`,
      `- **What approval means:** ${md(k.meaning)}`,
      `- **Members (${k.count}):** ${md(k.members.slice(0, 6).map(m => m.record).join(", "))}${k.count > 6 ? `, and ${k.count - 6} more in cohort-members.csv` : ""}. Cohort hash \`${k.hash}\`.`, "");
  }
  L1.push("## Evidence statements from the five investigations", "",
    `Each statement was read against the application schema (the eighteen predicates' domains and ranges, evidence kind, certainty and limitation). Every source behind them passed its check. ${rows.filter(x => x.state === "ready for a decision").length} are ready as written; the others need a restatement, a move to another layer or a decision on the vocabulary or schema. Each proposed restatement below has been validated. The full table is \`evidence-statements.csv\`.`, "",
    "| Statement | Claim | As written | State | What it needs |", "|---|---|---|---|---|");
  for (const x of rows) L1.push(`| ${x.id} | ${md(x.claim)} | ${md(x.asWritten)} | ${md(x.state)} | ${md(x.note)}${x.restate ? ` Proposed: \`${x.restate.subject} ${x.restate.predicate} ${x.restate.object}\` (${x.restateCheck}).` : ""} |`);
  L1.push("", "Material limitations travel with every statement unchanged (see the CSV). The ten documented gaps across the investigations stay gaps: no edge is drawn for income, health outcomes, payouts in the pilot year, roof surface temperature or occupied-hours indoor temperature.", "",
    "## Consequences of approval", "",
    "- Each approved member becomes one assignment in the public edition, listed on its term's page (\"Where this term is used\"), in the record index and in every download; the edition's content version changes.",
    "- A classification says what a record describes. It never reports delivery, effectiveness or measured outcomes, and the page says so beside every one.",
    "- A tag is held automatically the moment its record, the field value, the lookup or the term changes; nothing silently stays public on stale words.",
    "- Approving is reversible: removing a cohort from the decision, or the decision itself, holds its tags at the next build. Downloads of earlier versions stay as they were.",
    "- Evidence statements approved as written appear in the assertions table and on the connections page with their evidence kind, certainty and limitation; none is inferred from another.", "",
    "## Reject options", "",
    "- Reject a cohort, a collection or the whole packet; nothing changes on the site.",
    "- Ask for a rule to be narrowed (for example, a field value dropped); the packet is regenerated with a new hash and asked again.",
    "- Hold a cohort for a person's review of each member; it stays in the review queue.", "");
  return { packet: L1.join("\n"), details: D.join("\n") };
}

function write(x) {
  fs.mkdirSync(OUT, { recursive: true });
  const members = [["cohort", "cohort_hash", "collection", "field", "values", "concept", "term", "record", "label", "source_hash", "already_public"]];
  for (const k of x.r.ready) for (const m of k.members) members.push([k.id, k.hash, k.collection, k.field, k.values.join(" | "), k.concept, k.term, m.record, m.label, m.sourceHash, m.alreadyPublic ? "yes" : ""]);
  const ev = [["id", "investigation", "subject", "predicate", "object", "object_label", "claim", "evidence_kind", "certainty", "limitation", "sources_passed", "as_written", "state", "what_it_needs", "proposed_subject", "proposed_predicate", "proposed_object", "proposed_check"]];
  for (const s of x.rows) ev.push([s.id, s.investigation, s.subject, s.predicate, s.object, s.objectLabel, s.claim, s.evidenceKind, s.certainty, s.limitation, s.sourcesPassed ? "yes" : "no", s.asWritten, s.state, s.note, ...(s.restate ? [s.restate.subject, s.restate.predicate, s.restate.object, s.restateCheck] : ["", "", "", ""])]);
  const doc = render(x);
  const files = { "approval-packet.md": doc.packet, "cohort-details.md": doc.details, "cohort-members.csv": csv(members), "evidence-statements.csv": csv(ev) };
  return files;
}

module.exports = { run, write, DISPOSITION, OUT };

if (require.main === module) {
  const files = write(run());
  if (process.argv.includes("--check")) {
    const stale = Object.entries(files).filter(([f, s]) => !fs.existsSync(path.join(OUT, f)) || fs.readFileSync(path.join(OUT, f), "utf8") !== s).map(([f]) => f);
    if (stale.length) { console.log(`approval packet out of date (${stale.join(", ")}); rerun node tools/taxonomy/packet-62a.js`); process.exit(1); }
    console.log("approval packet up to date"); process.exit(0);
  }
  for (const [f, s] of Object.entries(files)) fs.writeFileSync(path.join(OUT, f), s);
  console.log(`approval packet written to ${path.relative(L.ROOT, OUT)}/ (${Object.keys(files).join(", ")})`);
}
