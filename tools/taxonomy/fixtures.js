// Writes data/taxonomy/fixtures/: patches over the real registries that the validator must reject, each with the rule it
// must fail on, and the fifteen illustrative India cases as framework mappings that must pass. A fixture is a patch, not a
// copy, so it stays small and follows the real data: { expect: [rule, id], add: { <registry>: [records] }, set: [...] }.
// Rerun: node tools/taxonomy/fixtures.js   (tools/taxonomy/test.js applies them)
"use strict";
const fs = require("fs"), path = require("path");
const L = require("./lib.js");
const R = p => L.readJSON(path.join(L.ROOT, p));
const OUT = path.join(L.DATA, "fixtures");
const T = L.load();
const base = T.approved.find(c => c.id === "CS-C-000001");
const concept = (id, over = {}) => ({ ...JSON.parse(JSON.stringify(base)), id, uri: L.conceptUri(id), label: "Fixture " + id, aliases: [], broader: [], related: [], status: "draft", reviewRef: null, ...over });
const reg = id => ({ id, key: "fixture-" + id, dimension: "T01", state: "active", successors: [], uri: L.conceptUri(id), events: [{ date: "2026-12-18", kind: "created", decision: null }] });
const fm = T.fmaps[0];
const fmap = over => ({ ...JSON.parse(JSON.stringify(fm)), id: "fmap:fixture", ...over });
const tag = over => ({ id: "assignment:fixture", record: "solution:passive_public_shade_structures", concept: "CS-C-000112", field: "name", method: "direct", reason: "Fixture.", status: "draft",
  refs: [{ sourceId: "site:research/2026-10/passive_solutions.json", locator: "id=passive_public_shade_structures" }], version: "0.2.0", reviewRef: null, ...over });
const skos = over => ({ ...JSON.parse(JSON.stringify(T.mappings[0])), id: "mapping:fixture", ...over });

const NEG = {
  "neg-01-fabricated-code": ["N01 Fabricated NIC code", ["activity", "fmap:fixture"], { fmaps: [fmap({ activities: { project: ["nic-2025:9999"] } })] }],
  "neg-02-official-classification": ["N02 Unsupported official classification", ["official", "fmap:fixture"], { fmaps: [fmap({ officialClassification: "Tier 1" })] }],
  "neg-03-unverified-provision": ["N03 Unverified external reference", ["unverified", "fmap:fixture"], {
    provisions: [{ id: "icft-p-fixture", framework: "icft-2026-12", sourceId: "icft-fw-2026", section: "0", printedPage: 1, pdfPage: 15, term: "words the source check never found in the framework", kind: "framework text" }],
    fmaps: [fmap({ provisions: [{ id: "icft-p-fixture", locator: "section 0" }] })] }],
  "neg-04-superseded": ["N04 Superseded framework version", ["superseded", "fmap:fixture"], { fmaps: [fmap({ framework: "icft-draft-2025-05", frameworkVersion: "Draft for consultation, May 2025", current: true })] }],
  "neg-05-exact-tier": ["N05 Incorrect equivalence mapping", ["equivalence", "mapping:fixture"], { mappings: [skos({ concept: "CS-C-000181", externalScheme: "India's Climate Finance Taxonomy: Framework", externalVersion: "First version (framework)",
    externalURI: T.frameworks[0].url, match: "exactMatch", reason: "Tier 1 is the same as adaptation.", refs: [{ sourceId: "icft-fw-2026", locator: "section 6.9" }] })] }],
  "neg-06-no-locator": ["N06 Missing source locator", ["locator", "mapping:fixture"], { mappings: [skos({ refs: [{ sourceId: "tx-ipcc-ar6-wg2-gloss", locator: " " }] })] }],
  "neg-07-jurisdiction": ["N07 Indian requirement in another jurisdiction", ["jurisdiction", "fmap:fixture"], { fmaps: [fmap({ jurisdiction: "BD" })] }],
  "neg-08-illustrative-public": ["N08 Illustrative case as a real investment", ["official", "fmap:fixture"], { fmaps: [fmap({ illustrative: true, officialClassification: "Tier 1" })] }],
  "neg-09-missing-guidance": ["N09 Missing technical guidance read as approval", ["state", "fmap:fixture"], { fmaps: [fmap({ assessment: "taxonomy-compliant", interpretation: "The school retrofit is eligible." })] }],
  "neg-10-safeguard-origin": ["N10 Common Shade safeguard as a government requirement", ["origin", "criteria:fixture"], { criteria: [{ id: "criteria:fixture", label: "Shade for outdoor workers", origin: "official", framework: "icft-2026-12", provisions: [], status: "published" }] }]
};
const CORE = {
  "core-broader-cycle": ["A broader cycle", ["cycle", "CS-C-000901"], { registry: [reg("CS-C-000901"), reg("CS-C-000902")], candidates: [concept("CS-C-000901", { broader: ["CS-C-000902"] }), concept("CS-C-000902", { broader: ["CS-C-000901"] })] }],
  "core-self-link": ["A concept related to itself", ["self-link", "CS-C-000901"], { registry: [reg("CS-C-000901")], candidates: [concept("CS-C-000901", { related: ["CS-C-000901"] })] }],
  "core-mixed": ["Broader and related to the same concept", ["mixed", "CS-C-000901"], { registry: [reg("CS-C-000901")], candidates: [concept("CS-C-000901", { broader: ["CS-C-000002"], related: ["CS-C-000002"] })] }],
  "core-deprecated-target": ["An active concept pointing at a retired one", ["deprecated", "CS-C-000902"], { registry: [{ ...reg("CS-C-000901"), state: "retired", successors: ["CS-C-000002"] }, reg("CS-C-000902")],
    candidates: [concept("CS-C-000901", { status: "retired", replacedBy: ["CS-C-000002"] }), concept("CS-C-000902", { related: ["CS-C-000901"] })] }],
  "core-duplicate-tag": ["The same record, concept and field tagged twice", ["duplicate", "assignment:fixture-2"], { assignments: [tag({ id: "assignment:fixture-1" }), tag({ id: "assignment:fixture-2" })] }],
  "core-orphan-tag": ["A tag on a record that is not an entity", ["orphan", "assignment:fixture"], { assignments: [tag({ record: "solution:does-not-exist" })] }],
  "core-string-approval": ["Approved by a string alone", ["approval", "CS-C-000901"], { registry: [reg("CS-C-000901")], candidates: [concept("CS-C-000901", { status: "approved", reviewRef: "D-9999" })] }],
  "core-bad-language": ["A malformed language tag", ["language", "CS-C-000901"], { registry: [reg("CS-C-000901")], candidates: [concept("CS-C-000901", { labels: { "Hindi": "गर्मी" } })] }],
  "core-missing-locator": ["A concept reference with no locator", ["locator", "CS-C-000901"], { registry: [reg("CS-C-000901")], candidates: [concept("CS-C-000901", { refs: [{ sourceId: "tx-ipcc-ar6-wg2-gloss", locator: "" }] })] }],
  "core-split-auto-pick": ["A tag left on a split concept", ["deprecated", "assignment:fixture"], { registry: [{ ...reg("CS-C-000901"), state: "retired", successors: ["CS-C-000002", "CS-C-000003"] }],
    candidates: [concept("CS-C-000901", { status: "retired", replacedBy: ["CS-C-000002", "CS-C-000003"] })], assignments: [tag({ concept: "CS-C-000901" })] }],
  "core-bad-successor": ["A tombstone pointing at an id never allocated", ["successor", "CS-C-000901"], { registry: [{ ...reg("CS-C-000901"), state: "retired", successors: ["CS-C-000999"] }], candidates: [concept("CS-C-000901", { status: "retired", replacedBy: ["CS-C-000002"] })] }],
  "core-signature": ["A predicate between the wrong kinds", ["signature", "assertion:fixture"], { assertions: [{ ...JSON.parse(JSON.stringify(T.assertions[0])), id: "assertion:fixture", predicate: "usesMechanism", object: "CS-C-000034" }] }],
  "core-unknown-predicate": ["A predicate outside the kit's list", ["schema", "assertion:fixture"], { assertions: [{ ...JSON.parse(JSON.stringify(T.assertions[0])), id: "assertion:fixture", predicate: "causes" }] }],
  "core-stored-expansion": ["An inferred ancestor stored as a tag", ["expansion", "assignment:fixture"], { assignments: [tag({ expanded: true })] }],
  "core-dates": ["A mapping that ends before it starts", ["dates", "mapping:fixture"], { mappings: [skos({ validFrom: "2026-12-18", validTo: "2026-01-01" })] }],
  "core-duplicate-id": ["One id used in two registries", ["unique", "mapping:slice-01"], { mappings: [skos({ id: "assignment:slice-01" })] }],
  "core-approved-in-candidates": ["An approved concept kept in the candidate file", ["separation", "CS-C-000901"], { registry: [reg("CS-C-000901")], candidates: [concept("CS-C-000901", { status: "approved", reviewRef: "D-0013" })] }],
  "core-dimension-moved-silently": ["A concept whose dimension differs from the registry", ["dimension", "CS-C-000901"], { registry: [{ ...reg("CS-C-000901"), dimension: "T02" }], candidates: [concept("CS-C-000901")] }]
};
// the core-duplicate-id fixture expects the id the second registry repeats
CORE["core-duplicate-id"][1] = ["unique", "assignment:slice-01"];

fs.rmSync(OUT, { recursive: true, force: true });
const put = (dir, name, [title, expect, add]) => { const f = path.join(OUT, dir, name + ".json"); fs.mkdirSync(path.dirname(f), { recursive: true }); fs.writeFileSync(f, L.ser({ title, expect: { rule: expect[0], id: expect[1] }, add })); };
for (const [n, v] of Object.entries(NEG)) put("invalid", n, v);
for (const [n, v] of Object.entries(CORE)) put("invalid", n, v);

// The fifteen illustrative cases (6.0A.1), as framework mappings: never public, officialClassification null, one per case and concept.
const CASES = R("research/2026-12/india-cft/cases.json").cases, P = new Map(T.provisions.map(p => [p.id, p]));
const loc = id => { const p = P.get(id); return [`section ${p.section}`, p.printedPage != null && `printed page ${p.printedPage}`, p.pdfPage != null && `PDF page ${p.pdfPage}`].filter(Boolean).join(", "); };
const records = CASES.flatMap(c => c.concepts.map(concept => ({ id: `fmap:${c.id.toLowerCase()}-${concept}`, concept, framework: "icft-2026-12", frameworkVersion: T.frameworks[0].version, jurisdiction: "IN",
  activities: c.activities, provisions: c.provisions.map(id => ({ id, locator: loc(id) })), relationship: "hasPotentialFrameworkRelevance", assessment: c.analyticalState, officialClassification: null,
  interpretation: `${c.title}. ${c.notice}`, conditions: c.uncertainties, evidenceRequired: c.evidenceRequired, unresolved: c.cannotYetDetermine, reviewerStatus: "not reviewed", reviewRef: null, lastReviewed: null,
  current: true, illustrative: true })));
fs.mkdirSync(path.join(OUT, "valid"), { recursive: true });
fs.writeFileSync(path.join(OUT, "valid", "india-illustrative-cases.json"), L.ser({ title: "The fifteen illustrative India cases (not real projects; never public)", expect: { rule: null }, add: { fmaps: records } }));
console.log(`fixtures: ${Object.keys(NEG).length} India negative cases, ${Object.keys(CORE).length} core invalid, ${records.length} illustrative case mappings`);
