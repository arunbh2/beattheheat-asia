// Common Shade Phase 6.0A.1: reconciles India's Climate Finance Taxonomy framework (December 2026) with the heat
// vocabulary completed in Prompt 01. One finding per row, classed A-G as the amendment asks:
//   A already represented, B needs metadata, C definition needs refinement, D new concept justified,
//   E external mapping only, F future requirement awaiting sectoral guidance, G outside present scope.
// Refinements (C) are written to proposed-revisions.json and NOT applied: the 232 approved concepts keep the exact
// content approved under D-0013 until the owner re-approves. New concepts (D) are drafts in codebook.js.
// Writes delta.csv, DELTA.md and proposed-revisions.json. Fails if a provision or concept id does not exist.
// Rerun: node research/2026-12/india-cft/delta.js
"use strict";
const fs = require("fs"), path = require("path");
const ROOT = path.join(__dirname, "..", "..", "..");
const { PROVISIONS } = require("./provisions.js");
const concepts = require(path.join(ROOT, "research/2026-12/heat-taxonomy/concepts.json")).concepts;
const byId = Object.fromEntries(concepts.map(c => [c.id, c]));
const prov = new Set(PROVISIONS.map(p => p.id));

const CLASSES = { A: "Already adequately represented", B: "Existing concept requires additional metadata", C: "Existing definition requires refinement", D: "New concept is justified", E: "External mapping only", F: "Future requirement awaiting sectoral guidance", G: "Outside present scope" };
// R(class, concepts, framework concept, provisions, relationship, degree, amendment, limits, implications)
const R = (cls, cs, fw, ps, rel, degree, amend, limits, impl) => ({ cls, cs, fw, ps, rel, degree, amend, limits, impl });
const ROWS = [
  R("E", ["CS-C-000145", "CS-C-000146"], "Intended users (financial institutions, regulators, investors, government)", ["icft-p-objectives", "icft-p-users"], "hasPotentialFrameworkRelevance", "contextual",
    "Record the framework's users in the framework record, not as concepts.", "The framework lists users; it does not assign them duties.", "Funder and Regulator roles stay Common Shade's; a framework user is a field on the framework record."),
  R("D", ["CS-C-000235"], "Adaptation First approach", ["icft-p-adaptation-first", "icft-p-pib-adaptation-first"], "supportedByOfficialProvision", "partial",
    "Draft concept Heat-resilience design modification (T09) and the cross-cutting Adaptation First question set on assessments.", "Adaptation First is a principle; the framework gives no heat-specific design list.", "A project of any purpose can carry the eight Adaptation First answers; a mitigation purpose never fills them."),
  R("E", [], "Climate mitigation objective", ["icft-p-mitigation", "icft-p-mitigation-def"], "hasPotentialFrameworkRelevance", "none",
    "Objective recorded as a framework category only.", "Common Shade covers protection from heat, not emission reduction.", "A mitigation objective never implies an adaptation benefit (negative case N06)."),
  R("C", ["CS-C-000181"], "Climate adaptation objective (primary objective of enhancing adaptive capacity)", ["icft-p-adaptation", "icft-p-adaptation-primary", "icft-p-adaptation-def"], "relatedMatch", "partial",
    "Proposed scope note on Direct protection: a national taxonomy's adaptation objective or tier is not this contribution axis.", "The framework's 'primary objective' is a statement of intent; Common Shade's contribution axis reads what the spending does.", "Objective and contribution are stored apart; neither fills the other."),
  R("A", ["CS-C-000105"], "Climate resilience", ["icft-p-resilience-def"], "relatedMatch", "partial",
    "None; Keep services running and the T14 outcomes already carry it.", "The IPCC-derived definition is broader than heat.", "Mapped as related, never exact."),
  R("E", [], "Baskets: Climate Supportive and Transition Supportive", ["icft-p-cs-activities", "icft-p-baskets"], "hasPotentialFrameworkRelevance", "categorical",
    "Framework categories in the framework record; no concept.", "Categories are the government's to assign.", "officialClassification stays null on every Common Shade record."),
  R("E", ["CS-C-000181"], "Climate Supportive Tier 1 (includes adaptation-focused activities)", ["icft-p-tier1"], "hasPotentialFrameworkRelevance", "conditional",
    "Mapping only, analytical state at most 'conditional correspondence'.", "No technical screening criteria are published; a stated adaptation objective is not a tier.", "Never assign Tier 1 because a project names adaptation (negative case N09)."),
  R("F", [], "Climate Supportive Tier 2 (defined pathway, verification encouraged)", ["icft-p-tier2", "icft-p-tier2-examples"], "requiresTechnicalScreening", "conditional",
    "Wait for sectoral criteria.", "Examples are mitigation technologies.", "Recorded as 'sectoral guidance required'."),
  R("G", [], "Transition Supportive Activities", ["icft-p-transition", "icft-p-transition-policy"], "hasPotentialFrameworkRelevance", "none",
    "None.", "Concerns activities with no feasible low-emission alternative.", "Outside heat protection; listed for completeness."),
  R("B", ["CS-C-000182"], "Enabling activities", ["icft-p-enabling"], "relatedMatch", "partial",
    "Homonym note: the framework's 'Enabling Activities' and Common Shade's 'Enabling capability' are kept apart (proposed exclude note).", "Same word, different scheme.", "Mapped related, never exact; listed in the homonym register."),
  R("E", ["CS-C-000185"], "Research and development", ["icft-p-rd"], "hasPotentialFrameworkRelevance", "partial",
    "Mapping only.", "R&D is an activity; Common Shade's T13 holds methods of evidence.", "A study's method is not the framework's R&D activity."),
  R("C", ["CS-C-000190"], "Technologies developed in the country", ["icft-p-indigenous"], "relatedMatch", "none",
    "Proposed exclude note on Community and local knowledge: domestic R&D technology is not community knowledge.", "Wording risks a false equivalence.", "No mapping beyond the note."),
  R("D", ["CS-C-000238"], "Do No Significant Harm (other climate objectives)", ["icft-p-dnsh"], "mayCreateMaladaptationRisk", "partial",
    "Draft concept Maladaptive outcome (T14) and a screening-criteria registry that separates official DNSH from Common Shade safeguards.", "Official DNSH covers other climate objectives only, with no carve-outs; thresholds are sectoral.", "A Common Shade safeguard is never shown as government-mandated (negative case N10)."),
  R("F", [], "DNSH thresholds", ["icft-p-dnsh-threshold"], "requiresTechnicalScreening", "none",
    "Wait for sectoral thresholds.", "Not published.", "State 'sectoral guidance required'; missing thresholds are never a pass."),
  R("B", [], "No separate environmental and social provisions", ["icft-p-no-social"], "subjectToSafeguard", "none",
    "Safeguard records carry their origin (official or Common Shade).", "The framework leaves social safeguards to other rules.", "Affordability, gender, care, displacement and worker safety are Common Shade safeguards, labelled so."),
  R("B", ["CS-C-000147"], "Proportionality and MSME criteria", ["icft-p-proportionality-def", "icft-p-msme"], "hasPotentialFrameworkRelevance", "contextual",
    "Entity metadata: enterprise size where a source states it.", "Simplified MSME criteria are not yet published.", "Size is never guessed."),
  R("B", ["CS-C-000147", "CS-C-000148"], "Principal entity", ["icft-p-principal-entity"], "hasEconomicActivity", "contextual",
    "Economic activity recorded separately for project, implementer, supplier and beneficiary.", "The framework's principal-entity rule is general.", "Four activity roles on each assessment."),
  R("F", [], "Technological and economic feasibility", ["icft-p-feasible-tech", "icft-p-feasible-econ"], "requiresTechnicalScreening", "none",
    "None until sectoral criteria.", "Feasibility is decided in the sectoral context.", "Recorded as 'sectoral guidance required'."),
  R("D", ["CS-C-000236"], "Physical climate risk assessment (resilient or not exposed)", ["icft-p-not-exposed", "icft-p-resilience-all"], "supportedByOfficialProvision", "partial",
    "Draft concept Physical heat risk screening (T13).", "The framework does not say how exposure is to be shown.", "A screening is evidence to record, never a pass."),
  R("C", ["CS-C-000105"], "Adaptation of mitigation investments", ["icft-p-resilience-table", "icft-p-mitigation-resilience"], "relatedMatch", "partial",
    "Proposed related link from Keep services running to Heat-resilience design modification.", "Table 2 lists generic measures, none heat-specific.", "Mitigation projects are read with the Adaptation First questions."),
  R("E", [], "Decision tree", ["icft-p-decision-tree"], "hasPotentialFrameworkRelevance", "categorical",
    "Framework structure in the framework record.", "The tree ends in 'Not eligible' for some paths; Common Shade states no eligibility.", "Common Shade never runs the tree to an outcome."),
  R("F", [], "Sectoral pathways", ["icft-p-sectoral-pathways"], "requiresTechnicalScreening", "none",
    "Wait for pathways.", "Not published.", "Kept as 'sectoral guidance required'."),
  R("F", [], "Five Sectoral Technical Committees (power, mobility, buildings; agriculture, food and water; hard-to-abate)", ["icft-p-sectors", "icft-p-stc-tor"], "requiresTechnicalScreening", "partial",
    "Sector coverage recorded per committee; health, education, labour and social protection have no committee.", "Coverage may grow.", "Cases in uncovered sectors read 'outside present sectoral coverage'."),
  R("B", [], "NIC and ISIC mapping", ["icft-p-nic-isic"], "hasEconomicActivity", "structural",
    "Economic-activity registry with version-specific codes from official files only.", "The framework names no version; NIC-2025 aligns with ISIC Rev. 5 at the class.", "A code absent from the official files is refused (negative case N01)."),
  R("D", ["CS-C-000237"], "Verification and assurance", ["icft-p-verification", "icft-p-verification-fn"], "supportedByOfficialProvision", "partial",
    "Draft concept Third-party verification (T13).", "Verification is encouraged, not required; accreditation rules are not published.", "Common Shade never says a project is verified."),
  R("E", [], "Governance (inter-ministerial committee, joint committee, review cycle)", ["icft-p-imc", "icft-p-revision", "icft-p-joint"], "hasPotentialFrameworkRelevance", "categorical",
    "Framework record fields: issuing authority, review date, revision cycle.", "Revision preferably every three years.", "Review date drives re-checks; a revision supersedes, never edits, a version."),
  R("F", [], "Future technical screening criteria and quantitative thresholds", ["icft-p-future-tsc", "icft-p-quant"], "requiresTechnicalScreening", "none",
    "Screening-criteria registry entries marked 'not published as read'.", "Status checked 18 December 2026.", "Missing criteria are never approval (negative case N09)."),
  R("B", [], "Voluntary status, first version, phases", ["icft-p-voluntary", "icft-p-first-version", "icft-p-phases"], "hasPotentialFrameworkRelevance", "structural",
    "Framework record: legal status 'voluntary guide', version, phase.", "Regulators may later adopt it.", "Shown as voluntary until a regulator's own text says otherwise."),
  R("E", [], "May 2025 draft (Tier 2(c) adaptation with unmitigated emissions)", ["icft-p-draft-tier2"], "hasPotentialFrameworkRelevance", "none",
    "Superseded version in the framework registry.", "Draft for consultation.", "Never used for current classification (negative case N04)."),
  R("A", ["CS-C-000107", "CS-C-000159", "CS-C-000160"], "Insurance (not named in the framework)", [], "none", "none",
    "None; Transfer residual risk already says insurance does not lower exposure. Proposed exclude note makes it explicit.", "The framework does not mention insurance.", "Parametric insurance reads 'outside present sectoral coverage'."),
  R("A", ["CS-C-000208"], "Implementation status (not in the framework)", [], "none", "none",
    "None.", "A framework category is not a stage of delivery.", "T15 status and framework category are separate fields."),
  R("A", ["CS-C-000058"], "Drivers of vulnerability (not in the framework)", [], "none", "none",
    "None.", "The framework does not describe vulnerability.", "Common Shade's T05 stays its own; the Adaptation First questions ask for vulnerability."),
  R("C", ["CS-C-000012"], "'Waste heat recovery' (energy efficiency, 3.1(d))", [], "none", "none",
    "Proposed near-miss note on Occupational process heat: waste heat recovery is an energy measure, not a heat hazard.", "The only use of 'heat' in the framework.", "Listed in the homonym register."),
];

for (const r of ROWS) {
  for (const p of r.ps) if (!prov.has(p)) throw new Error("unknown provision " + p);
  for (const c of r.cs) if (!byId[c]) throw new Error("unknown concept " + c);
  if (!CLASSES[r.cls]) throw new Error("bad class " + r.cls);
}
const REVISIONS = [
  { concept: "CS-C-000181", field: "exclude", add: "A national taxonomy's adaptation objective or tier (a separate field, never this axis)." },
  { concept: "CS-C-000182", field: "exclude", add: "The 'Enabling Activities' category of India's Climate Finance Taxonomy (an external category, mapped as related)." },
  { concept: "CS-C-000190", field: "exclude", add: "Technologies developed in the country through research and development." },
  { concept: "CS-C-000105", field: "related", add: "CS-C-000235" },
  { concept: "CS-C-000107", field: "exclude", add: "A lower physical exposure to heat (insurance and transfers do not lower exposure)." },
  { concept: "CS-C-000012", field: "nearMiss", add: "Waste heat recovery in energy-efficiency finance (an energy measure, not a heat hazard)." },
].map((r, i) => ({ id: `PR-${String(i + 1).padStart(3, "0")}`, ...r, label: byId[r.concept].label, status: "proposed", reason: "Phase 6.0A.1 delta (India's Climate Finance Taxonomy)", decision: "D-0016", applied: false }));
for (const r of REVISIONS) if (!byId[r.concept]) throw new Error("unknown concept " + r.concept);

const q = s => `"${String(s).replace(/"/g, '""')}"`;
const csv = ["row,class,class_name,concepts,concept_labels,framework_concept,provisions,relationship,degree,required_amendment,evidence_limitations,implications"]
  .concat(ROWS.map((r, i) => [i + 1, r.cls, CLASSES[r.cls], r.cs.join(" "), r.cs.map(c => byId[c].label).join("; "), r.fw, r.ps.join(" "), r.rel, r.degree, r.amend, r.limits, r.impl].map(q).join(",")));
fs.writeFileSync(path.join(__dirname, "delta.csv"), csv.join("\n") + "\n");
fs.writeFileSync(path.join(__dirname, "proposed-revisions.json"), JSON.stringify({ _meta: { what: "Refinements the India framework delta suggests for approved concepts. Not applied: the approved text stays as approved under D-0013 until the owner re-approves.", decision: "D-0016 (proposed)" }, revisions: REVISIONS }, null, 1) + "\n");
const count = Object.fromEntries(Object.keys(CLASSES).map(k => [k, ROWS.filter(r => r.cls === k).length]));
let md = `# Delta: India's Climate Finance Taxonomy and the heat vocabulary\n\nGenerated by \`delta.js\`. ${ROWS.length} findings: ${Object.entries(count).map(([k, n]) => `${k} ${n}`).join(", ")}. New concepts are drafts; refinements are proposals in \`proposed-revisions.json\`, not applied. The 16 dimensions are unchanged. Relationship names are the proposed predicates, reconciled in \`data/taxonomy/frameworks/predicates.json\`.\n\n| # | Class | Common Shade concept | Framework concept | Provisions | Relationship | Degree | Amendment | Limits | Implications |\n|---|---|---|---|---|---|---|---|---|---|\n`;
ROWS.forEach((r, i) => md += `| ${i + 1} | ${r.cls} | ${r.cs.map(c => `${byId[c].label} (${c})`).join("; ") || "-"} | ${r.fw} | ${r.ps.join(", ") || "-"} | ${r.rel} | ${r.degree} | ${r.amend} | ${r.limits} | ${r.impl} |\n`);
md += `\n## Proposed refinements (not applied)\n\n` + REVISIONS.map(r => `- ${r.id}: ${r.label} (${r.concept}), ${r.field}: ${r.add}`).join("\n") + "\n";
fs.writeFileSync(path.join(__dirname, "DELTA.md"), md);
console.log("delta rows", ROWS.length, JSON.stringify(count), "revisions proposed", REVISIONS.length);
