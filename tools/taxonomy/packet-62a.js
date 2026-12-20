#!/usr/bin/env node
"use strict";
// Phase 6.2A: one decision-ready approval packet for the owner. It covers every ready cohort of exact classifications
// (tools/taxonomy/cohorts-62a.js) and every evidence statement of the five investigations (data/taxonomy/evidence/
// drafts-04a.json), each statement read against the public application schema (tools/taxonomy/graph-schema-62a.js).
// The first packet (01f16fcaa0efa0d0) is frozen in docs/architecture/phase-6.2a/packet-01f16fcaa0efa0d0/; the owner
// decided it as D-0058 and D-0059. This script now writes the compact second packet to docs/architecture/phase-6.2a/
// packet-2/ (kept off the site by _config.yml): only what is still undecided, grouped by meaning through the screen in
// tools/taxonomy/screen-62a2.js, with corrected forms of the four evidence statements D-0059 left as drafts. It approves
// nothing.
//   node tools/taxonomy/packet-62a.js          write the packet
//   node tools/taxonomy/packet-62a.js --check  exit 1 when the written packet differs from a fresh run
const fs = require("fs"), path = require("path");
const L = require("./lib.js"), K = require("./cohorts-62a.js"), G = require("./graph-schema-62a.js"), R = require("./release-06.js");
const OUT = path.join(L.ROOT, "docs", "architecture", "phase-6.2a", "packet-2");
const FROZEN = path.join(L.ROOT, "docs", "architecture", "phase-6.2a", "packet-01f16fcaa0efa0d0");
const SC = require("./screen-62a2.js");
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

// D-0059 approved ev4a-m01 and left m04, b01, b02 and b03 as drafts, asking for corrected versions for the next packet.
// Each correction is read only from words the source check already holds (no new research); a term the corrected text
// relies on that the check has not yet confirmed is named in `recheck`, and the statement cannot be applied until a
// re-run of verify-sources.yml finds it.
const CORRECTED = {
  "ev4a-m01": { state: "approved (D-0059)", note: "Published as assertion:ev4a-m01 with its setting, location, measurement conditions and limitations." },
  "ev4a-m04": { state: "corrected: fold into ev4a-m01 as a finding", note: "Same article as ev4a-m01 (one MDPI paper, staged twice). The checked words show what was measured: roof sheet surface temperature by a sensor attached to each roofing material, air temperature and mean radiant temperature beneath each shade, and physiological equivalent temperature calculated with RayMan 1.2 (a modelled comfort index). They do not say which of these the finding \"cooler\" refers to. Reading it as reduced exposure to Radiant heat load would overstate it. Proposed: no reducesExposureTo edge; record the materials comparison as a finding of ev4a-m01, naming the variable once a re-check of the same source confirms the findings sentence's own words.",
    form: { subject: "solution:passive_public_shade_structures", predicate: "studiedIn", object: "study:src-mh-jareemit" },
    claim: "In the same field trial, flat shades of three roofing materials (polycarbonate, galvanized steel and HDPE tarpaulin) and two tree canopies were compared; the study reports the polycarbonate shade warmer than the other two materials and the space under a sparse canopy the warmest, for the variable its findings sentence names.",
    limitation: "One trial on a parking area built to imitate market shelters. Roof surface temperature, air temperature, mean radiant temperature and a modelled comfort index are different variables; none is a health outcome.",
    recheck: ["the findings sentence's variable (surface temperature, air temperature, mean radiant temperature or physiological equivalent temperature)"] },
  "ev4a-b01": { state: "corrected: a protocol requirement, kept apart from implementation", note: "A protocol states when action would start; it is neither an activation nor delivery, and implements would read it as implementation. The checked words also show two triggers, not one, and that the activation trigger needs the national meteorological department's forecast. Proposed: keep it as the trigger qualifier of the protocol (the form ev4a-v01 took), not a graph edge; ev4a-b02 carries the implementation.",
    form: null,
    claim: "Early action protocol EAP2023BD05 for heatwaves in Dhaka sets a pre-activation trigger (a forecast from ECMWF and/or GFS of at least 38 degrees Celsius for 2 consecutive days or more, with a heat index of 38 or more) and an activation trigger (a forecast from the Bangladesh Meteorological Department and either ECMWF or GFS of 38 degrees Celsius for 2 consecutive days or more, with a heat index of 38), with an expected lead time of 2-3 days for activation.",
    limitation: "A documented requirement of the protocol: when action is set to start. It is not an activation, not delivery and not a measured warning time.",
    recheck: ["5-7 days (the pre-activation lead time, in the checked text but not a checked term)"] },
  "ev4a-b02": { state: "corrected: event, date, actor and source confirmed from the checked document", note: "Event: activation of early action protocol EAP2023BD05 for Dhaka city. Date: trigger date 21/04/2024 (a checked term). Actor: the Bangladesh Red Crescent Society, which the activation document says has activated its protocol (the document also names IFRC support in the protocol). Source: the IFRC operation MDRBD032 activation document, with a news item that gives the same date. The object becomes Anticipatory action (an intervention), which implements allows; Enable early action is a mechanism.",
    form: { subject: "organisations:bdrcs", predicate: "implements", object: "CS-C-000136" },
    claim: "The Bangladesh Red Crescent Society activated its heatwave early action protocol (EAP2023BD05) for Dhaka city; the IFRC operation document MDRBD032 records the trigger date as 21 April 2024.",
    limitation: "An activation on one date. It does not report what was delivered, to whom or with what effect; the lead time in the document is the protocol's, not a measured warning time.",
    recheck: ["has activated its Early Action Protocol (the actor sentence, in the checked text but not a checked term)"] },
  "ev4a-b03": { state: "corrected: roles, units, amount and period kept apart", note: "The final report presents the grants as the society's key achievements under the protocol (delivery), paid through a financial service provider by mobile money transfer (the payment channel). Who financed them is not established in the checked words: the activation document gives the operation's budget (CHF 499,930), not its source, so no finances edge is proposed. Units: the report counts 4,000 slum dwellers (18,000 people) and says each household received BDT 5,000, about 50 per cent of the minimum expenditure basket; 243 households received a further BDT 2,500. Proposed: no separate edge; a delivery qualifier of ev4a-b02 with these figures as the report states them, and Household receipt as receipt the report records, not verified independently.",
    form: { subject: "organisations:bdrcs", predicate: "implements", object: "CS-C-000136" },
    claim: "The final report of operation MDRBD032 records multipurpose cash grants in Dhaka after the 21 April 2024 activation: 4,000 slum dwellers (18,000 people) received support, each household BDT 5,000 (about 50 per cent of the minimum expenditure basket), and 243 households a further BDT 2,500, paid through a financial service provider by mobile money transfer.",
    limitation: "Receipt as the society's own report records it. The report counts slum dwellers and people for the same grants and pays per household, so the unit is the report's; no payment date is given in the checked words; it does not show how the money was used or what it changed.",
    recheck: ["Each household received BDT 5,000", "243 households", "mobile money transfers"] }
};

function run() {
  const r = K.run(), { snap } = R.publicSnapshot(L.load(), R.config());
  const con = new Map(snap.concepts.map(c => [c.id, c])), fo = id => (con.get(id) || {}).facet;
  const ev = L.readJSON(path.join(L.DATA, "evidence", "drafts-04a.json"));
  const stmts = ev.investigations.flatMap(i => i.statements.map(s => Object.assign({ investigation: i.id, title: i.title }, s)));
  const check = (st, ov = {}) => { const s = Object.assign({}, st, ov); return G.validate({ subject: { id: s.subject, classes: G.classesOf(s.subject, fo) }, predicate: s.predicate, object: { id: s.object, classes: G.classesOf(s.object, fo) }, refs: s.refs, evidenceKind: s.evidenceKind, certainty: s.certainty, limitation: s.limitation }); };
  const rows = stmts.map(s => { const d = DISPOSITION[s.id] || { state: "not read", note: "" }; const now = check(s); const re = d.restate ? check(s, d.restate) : null;
    return { id: s.id, investigation: s.investigation, subject: s.subject, predicate: s.predicate, object: s.object, objectLabel: (con.get(s.object) || {}).prefLabel || "", claim: s.claim, evidenceKind: s.evidenceKind, certainty: s.certainty, limitation: s.limitation,
      sourcesPassed: s.refs.every(x => x.gate && x.gate.ok), asWritten: now.length ? now.join("; ") : "valid", state: d.state, note: d.note, restate: d.restate || null, restateCheck: re ? (re.length ? re.join("; ") : "valid") : "", correctedCheck: CORRECTED[s.id] && CORRECTED[s.id].form ? ((v => v.length ? v.join("; ") : "valid")(check(s, CORRECTED[s.id].form))) : "" }; });
  const badC = rows.filter(x => x.correctedCheck && x.correctedCheck !== "valid"); if (badC.length) throw new Error("packet: a corrected form does not validate: " + badC.map(x => x.id + " " + x.correctedCheck).join(" | "));
  const missing = stmts.filter(s => !DISPOSITION[s.id]); if (missing.length) throw new Error("packet: no disposition for " + missing.map(s => s.id).join(", "));
  const badRe = rows.filter(x => x.restate && x.restateCheck !== "valid"); if (badRe.length) throw new Error("packet: a proposed restatement does not validate: " + badRe.map(x => x.id + " " + x.restateCheck).join(" | "));
  return { r, rows, con };
}

function render({ r, rows, con }) {
  const P = r.packet, ready = r.ready, S = SC.screen(ready);
  if (S.missing.length || S.stale.length) throw new Error(`packet: the screen does not match the ready cohorts (missing ${S.missing.join(", ") || "none"}; not ready ${S.stale.join(", ") || "none"})`);
  const tot = r.report.reduce((t, c) => { for (const k of ["eligible", "approved", "awaiting", "connected"]) t[k] = (t[k] || 0) + c[k]; return t; }, {});
  const sum = scr => S.groups.filter(g => g.screen === scr).reduce((a, g) => ({ cohorts: a.cohorts + g.meets.cohorts, tags: a.tags + g.meets.tags }), { cohorts: 0, tags: 0 });
  const meets = sum("meets"), sep = sum("separate"), held = S.groups.reduce((a, g) => ({ cohorts: a.cohorts + g.held.cohorts, tags: a.tags + g.held.tags }), { cohorts: 0, tags: 0 });
  const list = ks => ks.map(k => k.id).join(", ");
  const ex = k => md(k.examples.slice(0, 2).join("; "));
  const L1 = [];
  L1.push(`# Phase 6.2A second approval packet ${P.hash}`, "",
    `What is still undecided after D-0058 and D-0059, and nothing else: ${P.cohorts} ready cohorts (${P.members} tags on ${P.records} records), grouped by what a tag would mean, and corrected forms of the four evidence statements D-0059 left as drafts. Nothing here is approved. Packet version ${P.version}; written by \`node tools/taxonomy/packet-62a.js\` from \`tools/taxonomy/cohorts-62a.js\` and the screen in \`tools/taxonomy/screen-62a2.js\`, never by hand. Cohort identifiers are those of the first packet (01f16fcaa0efa0d0, kept unchanged in \`../packet-01f16fcaa0efa0d0/\`).`, "",
    "## What D-0058 and D-0059 changed", "",
    `- ${tot.approved} tags are public on ${r.publishedRecords} of ${tot.eligible} eligible records. The 23 approved cohorts are decided and left out; ${P.records} records have at least one tag waiting in this packet.`,
    "- K-023 and K-290 were rejected and are gone: a settings value of summer is a season of use, and the lookup now leaves it unmapped. The same settings table serves solutions and businesses, so one correction covers both; the one other season lookup, an action's when field (season), is a candidate on a timing field, never a direct tag, so it was left as it is.",
    "- ev4a-m01 is published as a statement. m04, b01, b02 and b03 have corrected forms below.", "",
    "## The screen, in one table", "",
    "Every ready cohort was read against the conditions set on 19 December 2026: an explicit controlled field with an exact semantic match, stable fingerprints, no causal inference, inferred mandate, implementation status, financial eligibility or sensitive demographic inference, no promotion of a control record, and no conflict with the term's exclusions or near misses. Common Shade's reading, for the owner's decision.", "",
    "| Group | Screen | Cohorts | Tags | Records | Held inside the group |", "|---|---|---:|---:|---:|---|");
  const word = { meets: "meets the conditions", separate: "meets them; decide separately", held: "held" };
  for (const g of S.groups) L1.push(`| ${md(g.title)} | ${word[g.screen]} | ${g.count.cohorts} | ${g.count.tags} | ${g.count.records} | ${g.screen === "held" ? "all" : g.exc.length ? `${g.exc.length} (${g.held.tags} tags)` : "none"} |`);
  L1.push("", `Meets the conditions: **${meets.cohorts} cohorts, ${meets.tags} tags**. Meets them, decide separately: **${sep.cohorts} cohorts, ${sep.tags} tags**. Held: **${held.cohorts} cohorts, ${held.tags} tags**. Fingerprints: every member carries its record's content fingerprint (\`cohort-members.csv\`), and \`--apply\` refuses any that changed.`, "",
    "## How to decide in one instruction", "",
    `- "I approve the cohorts that meet the conditions in packet ${P.hash}, as decision D-0060." (${meets.cohorts} cohorts; the held exceptions inside those groups are not included)`,
    `- "I also approve the population groups" or "the financial instruments" in packet ${P.hash}, as part of the same decision or a later one.`,
    `- "I approve the corrected forms of ev4a-b02 and ev4a-b03 once their re-check passes, as decision D-0061." A corrected statement is applied only after the re-check confirms the terms it names.`,
    "- Or hold any group, or reject a cohort and name the lookup to correct.", "",
    "## Groups that meet the conditions", "");
  for (const g of S.groups.filter(g => g.screen !== "held")) {
    L1.push(`### ${md(g.title)}${g.screen === "separate" ? " (decide separately)" : ""}`, "", md(g.why), "",
      `- **Cohorts (${g.inn.length}, ${g.meets.tags} tags on ${g.meets.records} records):** ${list(g.inn)}`,
      `- **Examples:** ${g.inn.slice(0, 3).map(k => `${k.id} ${md(k.values.join(" | "))} → ${md(k.term)} (${ex(k)})`).join("; ")}`);
    if (g.watch) L1.push(`- **Watch:** ${md(g.watch)}`);
    if (g.exc.length) { L1.push(`- **Held inside this group (${g.exc.length}):**`); for (const k of g.exc) L1.push(`  - ${k.id} ${md(k.values.join(" | "))} → ${md(k.term)}: ${md(g.except[k.id])}`); }
    L1.push("");
  }
  L1.push("## Held groups, and what would settle each", "");
  for (const g of S.groups.filter(g => g.screen === "held")) L1.push(`### ${md(g.title)} (${g.count.cohorts} cohorts, ${g.count.tags} tags)`, "", md(g.why), "", `- **Cohorts:** ${list(g.ks)}`, `- **Would settle it:** ${md(g.settle)}`, "");
  L1.push("## Evidence statements left as drafts by D-0059, corrected", "",
    "Each corrected form uses only words the source check already holds; nothing new was researched. A term a correction relies on that the check has not yet confirmed is listed, and the statement waits for a re-run of the check before it can be applied. Every limitation of the drafts is kept.", "",
    "| Statement | State | Proposed form | Corrected claim | Limitation | Waits for |", "|---|---|---|---|---|---|");
  for (const x of rows.filter(x => CORRECTED[x.id] && x.id !== "ev4a-m01")) { const c = CORRECTED[x.id]; L1.push(`| ${x.id} | ${md(c.state)} | ${c.form ? `\`${c.form.subject} ${c.form.predicate} ${c.form.object}\` (${x.correctedCheck})` : "no edge: a qualifier"} | ${md(c.claim)} | ${md(c.limitation)} | ${md((c.recheck || []).join("; ")) || "nothing"} |`); }
  L1.push("", "Why each changed:", "");
  for (const x of rows.filter(x => CORRECTED[x.id] && x.id !== "ev4a-m01")) L1.push(`- **${x.id}:** ${md(CORRECTED[x.id].note)}`);
  L1.push("", `The other ${rows.filter(x => !CORRECTED[x.id]).length} statements keep the state the first packet gave them (\`evidence-statements.csv\`).`, "",
    "## What approval would and would not mean", "",
    "- A classification says what a record describes: a setting, a climate, a measure, a kind of measure, a method, a group or an instrument. It never reports delivery, effectiveness, measured outcomes, endorsement or eligibility, and the page says so beside every one.",
    "- A tag is held the moment its record, field value, lookup or term changes. Navigation links are never counted as evidence.",
    "- Approving is reversible: removing a cohort from the decision holds its tags at the next build; earlier editions stay downloadable as they were.", "");
  const D = [`# Cohort details, packet ${P.hash}`, "", "One section per ready cohort, with its screen group. Members with fingerprints are in `cohort-members.csv`.", ""];
  const gOf = new Map(); for (const g of S.groups) for (const k of g.ks) gOf.set(k.id, g);
  for (const k of ready) {
    const c = con.get(k.concept) || {}, g = gOf.get(k.id), held = g.screen === "held" || (g.except && g.except[k.id]);
    D.push(`## ${k.id}: ${md(k.collection)} → ${md(k.term)} (${k.open})`, "",
      `- **Screen:** ${md(g.title)}; ${held ? `held: ${md((g.except && g.except[k.id]) || g.settle)}` : word[g.screen]}`,
      `- **Rule:** ${md(k.kind === "collection membership" ? `every record of the ${k.collection} collection` : `the record's \`${k.field}\` field holds ${k.values.map(v => `"${v}"`).join(" or ")}`)} → \`${k.concept}\``,
      `- **Target:** ${md(k.term)}: ${md(c.definition || "")}${c.exclude ? ` Excludes: ${md([].concat(c.exclude).join("; "))}.` : ""}`,
      `- **Examples:** ${md(k.examples.join("; "))}`,
      `- **Near misses:** ${k.nearMisses.length ? md(k.nearMisses.join("; ")) : "none in this field"}`,
      `- **Negative controls held back:** ${k.controls.length ? k.controls.map(x => `${x.record} (${x.control})`).join("; ") : "none"}`,
      `- **Cohort hash:** \`${k.hash}\``, "");
  }
  return { packet: L1.join("\n"), details: D.join("\n"), screen: S };
}

function write(x) {
  const doc = render(x), gOf = new Map(); for (const g of doc.screen.groups) for (const k of g.ks) gOf.set(k.id, g);
  const members = [["cohort", "cohort_hash", "screen_group", "screen", "collection", "field", "values", "concept", "term", "record", "label", "source_hash"]];
  for (const k of x.r.ready) { const g = gOf.get(k.id), sc = g.screen === "held" || (g.except && g.except[k.id]) ? "held" : g.screen; for (const m of k.members.filter(m => !m.alreadyPublic)) members.push([k.id, k.hash, g.key, sc, k.collection, k.field, k.values.join(" | "), k.concept, k.term, m.record, m.label, m.sourceHash]); }
  const ev = [["id", "investigation", "subject", "predicate", "object", "claim", "evidence_kind", "certainty", "limitation", "sources_passed", "state", "what_it_needs", "corrected_subject", "corrected_predicate", "corrected_object", "corrected_check", "corrected_claim", "corrected_limitation", "waits_for"]];
  for (const s of x.rows) { const c = CORRECTED[s.id]; ev.push([s.id, s.investigation, s.subject, s.predicate, s.object, s.claim, s.evidenceKind, s.certainty, s.limitation, s.sourcesPassed ? "yes" : "no", c ? c.state : s.state, c ? c.note : s.note, ...(c && c.form ? [c.form.subject, c.form.predicate, c.form.object, s.correctedCheck] : ["", "", "", ""]), c && c.claim || "", c && c.limitation || "", c ? (c.recheck || []).join("; ") : ""]); }
  return { "approval-packet.md": doc.packet, "cohort-details.md": doc.details, "cohort-members.csv": csv(members), "evidence-statements.csv": csv(ev) };
}

module.exports = { run, write, DISPOSITION, CORRECTED, OUT, FROZEN };

// The second packet (fb109187a6cc9f3f) is frozen: the owner decided it as D-0060 and D-0061 on 2026-12-19, so its four
// files are kept exactly as approved. What is still undecided after those decisions is a compact queue kept outside the
// repository (tools/taxonomy/coverage-62b.js), not a new approval exercise.
const FROZEN_2 = { "approval-packet.md": "be535076babe401d", "cohort-details.md": "c1eb597acc9615ac", "cohort-members.csv": "9a7d14c31c146236", "evidence-statements.csv": "bc2d4b0d5657afc7" };
module.exports.FROZEN_2 = FROZEN_2;

if (require.main === module) {
  const sha = f => require("crypto").createHash("sha256").update(fs.readFileSync(f)).digest("hex").slice(0, 16);
  const changed = Object.entries(FROZEN_2).filter(([f, h]) => !fs.existsSync(path.join(OUT, f)) || sha(path.join(OUT, f)) !== h).map(([f]) => f);
  if (process.argv.includes("--check")) {
    if (changed.length) { console.log(`the frozen second packet changed (${changed.join(", ")}); restore it from git: it is the record of what D-0060 and D-0061 approved`); process.exit(1); }
    console.log("the second packet is frozen and unchanged"); process.exit(0);
  }
  console.log("the second packet is frozen (decided as D-0060 and D-0061); nothing written. The remaining queue: node tools/taxonomy/coverage-62b.js");
}
