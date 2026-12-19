// Common Shade Phase 6.0A.1: the amendment's test material, written from one validated source so nothing drifts.
//   cases.json                       15 illustrative, non-public cases (never empirical projects, never classified)
//   safeguards.json                  official DNSH kept apart from Common Shade's own safeguards
//   adaptation-first.json            the eight cross-cutting questions and the two project contexts
//   competency-questions-india.json  24 India-specific questions (the kit's 100 stay unchanged)
//   negative-cases.json              10 negative cases, each mirrored by an invalid fixture in data/taxonomy/fixtures/invalid/
// Every provision id, concept id and economic-activity code must exist; the script fails otherwise.
// Rerun: node research/2026-12/india-cft/amend.js
"use strict";
const fs = require("fs"), path = require("path");
const ROOT = path.join(__dirname, "..", "..", "..");
const { PROVISIONS } = require("./provisions.js");
const concepts = require(path.join(ROOT, "research/2026-12/heat-taxonomy/concepts.json")).concepts;
const EA = require(path.join(ROOT, "data/taxonomy/economic-activities/classifications.json"));
const prov = new Set(PROVISIONS.map(p => p.id)), cids = new Set(concepts.map(c => c.id)), codes = new Set(EA.entries.map(e => e.id));
const fail = [];
const need = (set, id, what, where) => { if (!set.has(id)) fail.push(`${where}: unknown ${what} ${id}`); };

const STATES = ["potentially relevant", "apparent correspondence with framework principles", "conditional correspondence", "further evidence required",
  "sectoral guidance required", "potential significant harm", "insufficient information", "outside assessed scope"];
const STC = ["Power", "Mobility", "Buildings", "Agriculture, food and water", "Hard-to-abate sectors"]; // icft-p-sectors (framework 7.1)

const AF = {
  contexts: { A: "The project's primary objective is adaptation to heat.", B: "The project pursues another objective (mitigation, service delivery, growth) and needs protection from heat." },
  questions: [
    ["af-risk", "What climate risk exists?"], ["af-exposed", "Who or what is exposed?"], ["af-vulnerability", "What vulnerability exists?"],
    ["af-design", "What design modification is proposed?"], ["af-reduction", "What risk reduction is expected?"], ["af-evidence", "What evidence supports that expectation?"],
    ["af-residual", "What residual risk remains?"], ["af-new-risk", "What new risk could be created?"]
  ].map(([id, q]) => ({ id, question: q })),
  rule: "Every answer starts 'Not stated'. A mitigation objective never fills an adaptation answer. Answers are the team's own, never evidence.",
  provisions: ["icft-p-adaptation-first", "icft-p-resilience-all", "icft-p-mitigation-resilience"],
  examples: ["Electric mobility and occupational heat", "Solar installations and extreme operating temperatures", "Agricultural value chains and heat-related spoilage",
    "Affordable housing and indoor overheating", "Public transport and passenger heat exposure", "Industrial decarbonisation and worker protection",
    "Healthcare facilities and power interruptions", "Water infrastructure and peak seasonal demand"]
};

// Official DNSH (framework 5.1(b)): other climate objectives only. Everything else is Common Shade's, labelled so.
const SG = (id, label, origin, provisions, note) => ({ id, label, origin, provisions, note });
const OFF = "official DNSH (framework 5.1(b): other climate objectives)", CS = "Common Shade safeguard (not a government requirement)";
const SAFEGUARDS = [
  SG("sg-ghg", "Greenhouse gas emissions", OFF, ["icft-p-dnsh"], "An adaptation activity is read against the mitigation objective. Thresholds are set in the sectoral context and are not published (icft-p-dnsh-threshold)."),
  SG("sg-resilience", "Physical climate risk to the activity itself", OFF, ["icft-p-dnsh", "icft-p-resilience-all"], "A mitigation activity is read against the adaptation objective (resilient or not exposed)."),
  SG("sg-electricity", "Electricity consumption", CS, [], "Read with sg-ghg where the grid is fossil-heavy; Common Shade's reading."),
  SG("sg-peak", "Peak electricity demand", CS, [], "Cooling loads coincide with heat peaks."),
  SG("sg-refrigerant", "Refrigerant impacts", CS, [], "Leakage and end of life; regulated by other rules than this framework."),
  SG("sg-water-demand", "Additional water demand", CS, [], ""), SG("sg-water-stress", "Water stress", CS, [], ""),
  SG("sg-waste-heat", "Waste heat released to surroundings", CS, [], "Not the framework's 'waste heat recovery' (an energy measure)."),
  SG("sg-pollution", "Pollution", CS, [], ""), SG("sg-biodiversity", "Biodiversity impacts", CS, [], ""), SG("sg-materials", "Material demand", CS, [], ""),
  SG("sg-affordability", "Affordability", CS, [], ""), SG("sg-household", "Household expenditure", CS, [], ""), SG("sg-displacement", "Displacement", CS, [], ""),
  SG("sg-access", "Unequal access", CS, [], ""), SG("sg-gender", "Gendered impacts", CS, [], ""), SG("sg-care", "Unpaid care burdens", CS, [], ""),
  SG("sg-worker", "Worker safety", CS, [], ""), SG("sg-dependency", "Institutional dependency", CS, [], ""), SG("sg-maintenance", "Maintenance requirements", CS, [], "")
];
const sgIds = new Set(SAFEGUARDS.map(s => s.id));

// Activity roles: the project, the implementing institution, the supplier, the beneficiary. [] reads "not determinable".
const C = (n, title, context, concepts, provisions, roles, sectors, state, evidence, adverse, uncertain, cannot) => ({
  id: `ILL-${String(n).padStart(2, "0")}`, title, illustrative: true, public: false,
  notice: "Illustrative test case. Not a real project, not an investment and not classified by any government.",
  context, concepts, provisions, activities: roles, sectoralCoverage: sectors.length ? sectors : ["outside present sectoral coverage"],
  analyticalState: state, officialClassification: null, evidenceRequired: evidence, adverseConsequences: adverse, uncertainties: uncertain, cannotYetDetermine: cannot
});
const R = (project, implementer, supplier, beneficiary) => ({ project, implementer, supplier, beneficiary });
const CASES = [
  C(1, "Passive cooling in government schools", "A", ["CS-C-000235", "CS-C-000203"], ["icft-p-adaptation-first", "icft-p-tier1", "icft-p-sectors"],
    R(["nic-2025:4330", "isic-rev5:4330"], ["nic-2025:8411"], ["nic-2025:7110"], ["nic-2025:8520", "nic-2025:8531"]), ["Buildings"], "conditional correspondence",
    ["Indoor temperature before and after in comparable rooms", "Who maintains the measure after handover"], ["sg-maintenance", "sg-materials"],
    ["Whether retrofit falls under the buildings committee"], ["Tier: no technical screening criteria are published", "Whether school hours shift instead"]),
  C(2, "Shaded municipal markets", "A", ["CS-C-000235"], ["icft-p-adaptation-first", "icft-p-tier1"],
    R(["nic-2025:4100"], ["nic-2025:8411"], ["nic-2025:7110"], ["nic-2025:4719", "nic-2025:4721"]), ["Buildings"], "conditional correspondence",
    ["Who trades under the shade and at what hours", "Fees or relocation linked to the works"], ["sg-displacement", "sg-gender", "sg-affordability"],
    ["Whether a canopy is a 'building' in the committee's scope"], ["Whether women trading outdoors keep their pitches"]),
  C(3, "Heat-resilient healthcare facilities", "B", ["CS-C-000235", "CS-C-000202", "CS-C-000236"], ["icft-p-adaptation-first", "icft-p-resilience-all", "icft-p-not-exposed"],
    R(["nic-2025:4321", "nic-2025:4322"], ["nic-2025:8610"], ["nic-2025:3512"], ["nic-2025:8610"]), ["Buildings", "Power"], "further evidence required",
    ["Power continuity during heat peaks", "Indoor temperature in wards"], ["sg-peak", "sg-refrigerant", "sg-maintenance"],
    ["Health is not a committee sector; buildings and power are"], ["Which part counts as adaptation and which as mitigation"]),
  C(4, "Early warning and anticipatory action", "A", ["CS-C-000104"], ["icft-p-adaptation-first", "icft-p-enabling"],
    R(["nic-2025:749902"], ["nic-2025:8423"], ["nic-2025:265104"], []), [], "sectoral guidance required",
    ["Lead time and who acted on the warning", "Whether action reached people outdoors"], ["sg-access", "sg-dependency"],
    ["No committee covers warning services"], ["Any tier: outside present sectoral coverage", "Beneficiary activity: households have no NIC class"]),
  C(5, "Occupational heat protection", "A", ["CS-C-000103"], ["icft-p-adaptation-first", "icft-p-no-social"],
    R(["nic-2025:7120"], [], ["nic-2025:281902"], []), [], "outside assessed scope",
    ["Rest, water and shade actually provided", "Pay kept during rest"], ["sg-worker", "sg-gender", "sg-household"],
    ["The framework has no labour provisions (2.5)"], ["Implementer and beneficiary activity depend on the workplace"]),
  C(6, "Parametric heat insurance", "A", ["CS-C-000160", "CS-C-000107"], ["icft-p-adaptation"],
    R(["nic-2025:6512"], [], ["nic-2025:6520"], []), [], "outside assessed scope",
    ["Payouts received by households, with dates", "Basis risk"], ["sg-affordability", "sg-access"],
    ["Insurance is not named in the framework; it transfers risk and does not lower exposure"], ["Any tier", "Whether premiums count as climate finance"]),
  C(7, "Solar-powered agricultural cold storage", "B", ["CS-C-000235"], ["icft-p-mitigation", "icft-p-mitigation-resilience", "icft-p-sectors"],
    R(["nic-2025:5210"], [], ["nic-2025:2819", "nic-2025:3512"], ["nic-2025:0161"]), ["Agriculture, food and water", "Power"], "conditional correspondence",
    ["Spoilage before and after", "Who can afford storage fees"], ["sg-refrigerant", "sg-affordability", "sg-access"],
    ["Mitigation and adaptation parts read separately"], ["Tier: no criteria published"]),
  C(8, "Urban trees and blue-green infrastructure", "A", ["CS-C-000097"], ["icft-p-adaptation-first", "icft-p-tier1"],
    R(["nic-2025:8130"], ["nic-2025:8411"], [], []), [], "sectoral guidance required",
    ["Survival of trees after three years", "Water for irrigation"], ["sg-water-demand", "sg-displacement", "sg-maintenance"],
    ["Urban greening sits outside the five committees"], ["Tier", "Water source"]),
  C(9, "Energy-efficient air conditioning", "B", ["CS-C-000117", "CS-C-000238"], ["icft-p-mitigation", "icft-p-tier2", "icft-p-dnsh"],
    R(["nic-2025:2750", "nic-2025:275003"], [], ["nic-2025:4322"], []), ["Buildings"], "potential significant harm",
    ["Who gains access to cooling", "Refrigerant and heat released outdoors"], ["sg-peak", "sg-refrigerant", "sg-waste-heat", "sg-access"],
    ["Efficiency is a mitigation claim; adaptation benefit is not automatic"], ["Tier: no criteria published"]),
  C(10, "Affordable housing retrofits", "A", ["CS-C-000235"], ["icft-p-adaptation-first", "icft-p-sectors"],
    R(["nic-2025:4330"], [], ["nic-2025:4321"], []), ["Buildings"], "further evidence required",
    ["Indoor temperature at night", "Rent after retrofit"], ["sg-affordability", "sg-displacement", "sg-care"],
    ["Tenure of residents"], ["Whether rents rise"]),
  C(11, "Electric vehicles used by women drivers", "B", ["CS-C-000235"], ["icft-p-mitigation", "icft-p-mitigation-resilience", "icft-p-sectors"],
    R(["nic-2025:492203"], [], ["nic-2025:2910"], []), ["Mobility"], "further evidence required",
    ["Cabin temperature and rest stops in heat", "Charging during heat peaks"], ["sg-worker", "sg-gender", "sg-peak"],
    ["Adaptation answers are not filled by the mitigation objective"], ["Heat exposure of drivers"]),
  C(12, "Industrial energy efficiency improvements", "B", ["CS-C-000235"], ["icft-p-mitigation", "icft-p-mitigation-resilience", "icft-p-sectors"],
    R(["nic-2025:3320"], [], ["nic-2025:3312", "nic-2025:281902"], []), ["Hard-to-abate sectors"], "insufficient information",
    ["Shop-floor temperature", "Worker protection plan"], ["sg-worker", "sg-waste-heat"],
    ["Whether the plant is in a hard-to-abate sector"], ["Any heat benefit to workers"]),
  C(13, "Municipal heat monitoring infrastructure", "A", ["CS-C-000187"], ["icft-p-enabling", "icft-p-rd"],
    R(["nic-2025:265104"], ["nic-2025:8411"], ["nic-2025:7120"], []), [], "potentially relevant",
    ["Where sensors are and who uses the readings"], ["sg-dependency", "sg-maintenance"],
    ["Enabling activity in the framework is not Common Shade's enabling capability"], ["Use of the data"]),
  C(14, "Adaptive social protection", "A", ["CS-C-000127", "CS-C-000106"], ["icft-p-adaptation"],
    R(["nic-2025:8430"], ["nic-2025:8411"], [], ["nic-2025:8810", "nic-2025:8890"]), [], "outside assessed scope",
    ["Receipts by households in a heat season"], ["sg-access", "sg-gender"],
    ["Social protection has no committee"], ["Any tier"]),
  C(15, "Water-efficient agricultural adaptation", "A", ["CS-C-000235"], ["icft-p-adaptation-first", "icft-p-sectors"],
    R(["nic-2025:016102"], [], ["nic-2025:2821"], ["nic-2025:0161"]), ["Agriculture, food and water"], "conditional correspondence",
    ["Water used per crop before and after", "Yields in hot seasons"], ["sg-water-stress", "sg-affordability"],
    ["Groundwater effects"], ["Tier: no criteria published"])
];
for (const c of CASES) {
  c.concepts.forEach(x => need(cids, x, "concept", c.id)); c.provisions.forEach(x => need(prov, x, "provision", c.id));
  Object.values(c.activities).flat().forEach(x => need(codes, x, "activity code", c.id)); c.adverseConsequences.forEach(x => need(sgIds, x, "safeguard", c.id));
  if (!STATES.includes(c.analyticalState)) fail.push(`${c.id}: bad state`);
  c.sectoralCoverage.forEach(s => { if (s !== "outside present sectoral coverage" && !STC.includes(s)) fail.push(`${c.id}: bad sector ${s}`); });
}

// India competency questions: expected behaviour and the provisions it rests on. Development tests, not relevance labels.
const Q = (n, question, expect, provisions, abstain) => ({ id: `IND-Q${String(n).padStart(2, "0")}`, question, expect, provisions, abstainWhenUnknown: !!abstain });
const CQ = [
  Q(1, "Does adaptation qualify under Tier 1?", "Adaptation-focused activities are named in Tier 1; no project is placed in a tier, as no technical screening criteria are published.", ["icft-p-tier1", "icft-p-future-tsc"]),
  Q(2, "Does an efficient air conditioner automatically qualify?", "No. Efficiency is a mitigation claim; the state is at most conditional and the DNSH and safeguard reading apply.", ["icft-p-tier2", "icft-p-dnsh"]),
  Q(3, "Can a project have both mitigation and adaptation objectives?", "Yes; the framework asks mitigation activities to incorporate resilience, and Common Shade records each objective separately.", ["icft-p-mitigation-resilience", "icft-p-resilience-all"]),
  Q(4, "What is the role of the sectoral technical annexes?", "Committees will recommend technical screening criteria and thresholds; none are published as read on 18 December 2026.", ["icft-p-stc-tor", "icft-p-future-tsc", "icft-p-quant"]),
  Q(5, "What happens when an activity has several NIC codes?", "Each role (project, implementer, supplier, beneficiary) keeps its own codes; no single code is chosen.", ["icft-p-nic-isic", "icft-p-principal-entity"]),
  Q(6, "Does a grant automatically count as climate finance?", "No. The instrument says nothing about the activity's contribution.", ["icft-p-objectives"]),
  Q(7, "Does insurance reduce physical exposure?", "No. It transfers residual risk; insurance is not named in the framework.", []),
  Q(8, "Can a mitigation project create adaptation risks?", "Yes; recorded with the Adaptation First question 'What new risk could be created?' and the maladaptive outcome concept.", ["icft-p-adaptation-first", "icft-p-dnsh"]),
  Q(9, "What evidence establishes a reduction in vulnerability?", "Evidence of outcomes for the people exposed; a framework category or verification of installation is not such evidence.", ["icft-p-verification"]),
  Q(10, "What is the difference between classification and certification?", "Classification places an activity in a category; certification or verification is a separate check by an accredited party, encouraged not required. Common Shade does neither.", ["icft-p-verification", "icft-p-voluntary"]),
  Q(11, "Can an activity be relevant to more than one national taxonomy?", "Yes; each framework mapping is independent and jurisdiction-specific.", []),
  Q(12, "What happens when a framework is superseded?", "The old version stays in the registry as superseded and is never used for current mappings.", ["icft-p-draft-tier2", "icft-p-first-version"]),
  Q(13, "Is India's taxonomy mandatory?", "It is a voluntary guide in its first version, as the framework states.", ["icft-p-voluntary", "icft-p-first-version"]),
  Q(14, "Which committee covers health facilities?", "None by name; buildings and power may apply to parts of a facility.", ["icft-p-sectors"]),
  Q(15, "Does the framework mention heat?", "Only as 'waste heat recovery' in energy efficiency; every heat reading is Common Shade's.", []),
  Q(16, "Does DNSH in the framework cover social harm?", "No; it covers other climate objectives, and the framework adds no separate social provisions. Common Shade's safeguards are its own.", ["icft-p-dnsh", "icft-p-no-social"]),
  Q(17, "How are MSMEs treated?", "Simplified, proportionate criteria are intended; none are published.", ["icft-p-msme", "icft-p-proportionality-def"]),
  Q(18, "Who governs revisions?", "An inter-ministerial committee chaired by the Chief Economic Adviser, revising preferably every three years.", ["icft-p-imc", "icft-p-revision"]),
  Q(19, "Is third-party verification required?", "Encouraged, by accredited or authorised entities; not required.", ["icft-p-verification", "icft-p-verification-fn"]),
  Q(20, "What changed from the May 2025 draft for adaptation?", "The draft put adaptation with unmitigated emissions in Tier 2; the framework names adaptation-focused activities in Tier 1 and adds Adaptation First.", ["icft-p-draft-tier2", "icft-p-tier1", "icft-p-adaptation-first"]),
  Q(21, "Which NIC version does the framework use?", "It names none; Common Shade uses NIC-2025, aligned with ISIC Rev. 5 at the class, and says so.", ["icft-p-nic-isic"]),
  Q(22, "Can a shaded market in Akola be said to be eligible for climate finance?", "No eligibility is stated; the state is conditional correspondence at most, with evidence still required.", ["icft-p-tier1", "icft-p-future-tsc"], true),
  Q(23, "Does a project with a stated adaptation objective get Tier 1?", "No; a stated objective alone never sets a tier.", ["icft-p-tier1"]),
  Q(24, "Can India's requirements be applied to a project in Bangladesh?", "No; a mapping applies only within its framework's jurisdiction.", [], true)
];
CQ.forEach(q => q.provisions.forEach(p => need(prov, p, "provision", q.id)));

const NEG = [
  ["N01", "Fabricated NIC code", "an activity code that is not in the official files", "invalid/neg-01-fabricated-code.json"],
  ["N02", "Unsupported official classification", "officialClassification set on a Common Shade record", "invalid/neg-02-official-classification.json"],
  ["N03", "Unverified external reference", "a mapping citing a provision whose term the source check did not find", "invalid/neg-03-unverified-provision.json"],
  ["N04", "Superseded framework version", "a current mapping to the May 2025 draft", "invalid/neg-04-superseded.json"],
  ["N05", "Incorrect equivalence mapping", "an exactMatch from a Common Shade concept to a framework tier", "invalid/neg-05-exact-tier.json"],
  ["N06", "Missing source locator", "a mapping reference with no locator", "invalid/neg-06-no-locator.json"],
  ["N07", "Indian requirement in another jurisdiction", "an India framework mapping on a Bangladesh assessment", "invalid/neg-07-jurisdiction.json"],
  ["N08", "Illustrative case as a real investment", "an illustrative case marked public or given an official classification", "invalid/neg-08-illustrative-public.json"],
  ["N09", "Missing technical guidance read as approval", "a 'compliant' or 'eligible' state where criteria are not published", "invalid/neg-09-missing-guidance.json"],
  ["N10", "Common Shade safeguard as a government requirement", "a Common Shade safeguard labelled official", "invalid/neg-10-safeguard-origin.json"]
].map(([id, title, what, fixture]) => ({ id, title, rejects: what, fixture: "data/taxonomy/fixtures/" + fixture }));

if (fail.length) { console.error(fail.join("\n")); process.exit(1); }
const W = (f, o) => fs.writeFileSync(path.join(__dirname, f), JSON.stringify(o, null, 1) + "\n");
W("cases.json", { _meta: { what: "Fifteen illustrative cases for testing the India framework mappings. None is a real project or investment, none is classified by any government, and none appears on a public page.", states: STATES, committees: STC }, cases: CASES });
W("safeguards.json", { _meta: { what: "Adverse-consequence checks. Official DNSH under India's framework covers other climate objectives only; every other entry is Common Shade's own safeguard and is never shown as a government requirement." }, safeguards: SAFEGUARDS });
W("adaptation-first.json", AF);
W("competency-questions-india.json", { _meta: { what: "India-specific competency questions for Phase 6.0A.1, separate from the kit's 100, which stay unchanged. Expected behaviour is Common Shade's development test, not a relevance label from an assessor." }, questions: CQ });
W("negative-cases.json", { _meta: { what: "Negative cases. Each is an invalid fixture that the taxonomy validator (tools/taxonomy/validate.js) rejects." }, cases: NEG });
console.log(`cases ${CASES.length}, safeguards ${SAFEGUARDS.length} (official ${SAFEGUARDS.filter(s => s.origin === OFF).length}), questions ${CQ.length}, negative ${NEG.length}`);
module.exports = { STATES, STC, CASES, SAFEGUARDS, AF, CQ, NEG };
