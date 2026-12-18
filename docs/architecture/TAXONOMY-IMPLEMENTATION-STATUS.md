# Heat vocabulary: implementation status

Updated at each gate. Counts come from the scripts' own output.

## Gate 01: vocabulary established (17 December 2026)

| Deliverable | File | State |
| --- | --- | --- |
| Inventory | `INVENTORY.md`, `inventory.json` | 38 collections counted; one record traced per single-file collection |
| Framework comparison | `FRAMEWORKS.md` | 7 families, 5 contradictions recorded |
| Reference ledger | `research-ledger.csv` | 26 frameworks: 9 adopted, 9 adapted, 8 declined for now (source check did not pass) |
| Inclusion decisions | `dispositions.csv` | 160 of 160 candidates reviewed: 151 mapped, 2 split, 6 merged, 1 rejected |
| Codebook | `concepts.json`, `CODEBOOK.md` | 234 concepts in 16 facets: 232 approved by the owner (D-0013), 2 quarantined drafts |
| Coverage report | `coverage.csv` | every record unassessed (classification starts in prompt 03) |
| Empty-state rules | `EMPTY-STATES.md` | 10 rules |
| Pilot | `pilot.md` | 34 real records, 7 stories, all 16 facets touched |
| Evaluation allocation | `EVALUATION.md` | independent assessor pending (owner's choice) |
| Decision log | `decision-log.csv` | 13 decisions: 12 proposed, 1 approved (D-0013) |

**Implemented and verified:** the files above, rebuilt by the scripts, with schema and graph checks passing. **Approved (18 December 2026, decision D-0013):** the site owner approved the 232 release candidates as drafted, without an item-by-item review. Each carries `reviewRef: D-0013`; the approval is bound to the concept's content in `approvals.json`, so an edit returns it to draft. The 2 quarantined concepts stay drafts. D-0001 to D-0012 remain proposed. **Published:** nothing on the site; the research files are committed to the session branch.

## Phase 6.0A.1: India's Climate Finance Taxonomy amendment (18 December 2026)

Not a gate; recorded by its own receipt. Details in `INDIA-CLIMATE-FINANCE-TAXONOMY-AMENDMENT.md`; files in `research/2026-12/india-cft/`.

| Deliverable | File | State |
| --- | --- | --- |
| Sources | batch `data/inbox/2026-12-india-cft/` | 7 sources, 136 terms, all found by the content check |
| Provision register | `PROVISIONS.md`, `provisions.js` | 48 provisions, 25 topics, section and printed and PDF page each |
| Economic activities | `data/taxonomy/economic-activities/classifications.json` | 43 codes (80 entries) from the official NIC-2025 and ISIC Rev. 5 files |
| Delta | `DELTA.md`, `delta.csv` | 33 findings: A 4, B 6, C 4, D 4, E 8, F 6, G 1 |
| Concepts | `codebook.js` | 4 new drafts (CS-C-000235 to CS-C-000238); 6 refinements proposed, not applied; 232 approved concepts unchanged |
| Tests | `cases.json`, `competency-questions-india.json`, `negative-cases.json` | 15 illustrative cases, 24 India questions, 10 negative cases |
| Decision log | `decision-log.csv` | D-0014 to D-0021 proposed |

## Gate 02: data architecture (18 December 2026)

Built under the 6.0A.1 amendment. Details in `TAXONOMY-DATA-ARCHITECTURE.md` and `TAXONOMY-ID-LIFECYCLE.md`.

| Deliverable | File | State |
| --- | --- | --- |
| Contracts | `data/schema/taxonomy/` | 11 repository schemas; 6 kit contracts copied unchanged, hashes match the kit |
| Registries | `data/taxonomy/` | 232 approved and 6 candidate concepts stored apart; 91 sources; append-only id register with URIs |
| Frameworks | `frameworks/`, `framework-mappings/`, `screening-criteria/` | India's framework (current) and the May 2025 draft (superseded); 16 framework mappings, all "not reviewed", no official classification; 25 criteria (official apart from Common Shade's) |
| Slice | `extracts/slice.json` | shade structures, VimoSEWA's revised policy and the Pathum Thani study: 8 draft tags, 3 draft relationships, 6 draft SKOS mappings |
| Validator and tests | `tools/taxonomy/`, `tools/check-taxonomy.js` | 76 tests: 28 invalid fixtures each failing on its rule, the 15 India cases passing, kit round trip, lifecycle, two identical builds |
| Switch | `config.json` | `integration: false`; no site builder reads the taxonomy; migration is a dry run |
| Decision log | `decision-log.csv` | D-0022 to D-0026 proposed |

**Implemented and verified:** the files above, rebuilt by the scripts; `node tools/check-all.js --only taxonomy` passes. **Approved:** nothing new; the 232 concepts approved under D-0013 are unchanged and still hash-bound. **Published:** nothing; the folders are not served.

## Gate 03: content classification (18 December 2026)

Every eligible record in 34 collections was read through reversible sidecars in `data/taxonomy/classification/` (not served). `node tools/taxonomy/classify.js` rebuilds them; `--check` fails when the committed files differ. No source record changed.

| Deliverable | File | State |
| --- | --- | --- |
| Collections and register | `tools/taxonomy/collections.js`, `classification/register.json` | 34 collections with their loaders, controlled fields, question checks and framework kind; every tracked data file is a collection or a bounded exclusion with its reason |
| Lookup tables | `research/2026-12/heat-taxonomy/lookups.js`, `classification/lookups.json` | exact controlled values only; cue words propose candidates in titles; proposed (D-0027) |
| Direct tags | `classification/assignments/` | 2,652 drafts, each with the field and value it rests on |
| Candidates | `classification/candidates/` | 1,457 inferred tags, on their own path, never counted or public |
| Coverage | `classification/coverage.csv`, `coverage.json` | 2,284 eligible: 1,320 supported, 387 partial, 577 unresolved, 0 unassessed; records and tags counted apart |
| Unresolved | `classification/unresolved.json` | every open item: record, facet, reason, next check |
| Framework readings | `classification/framework-relevance.json` | 895 readings: 683 insufficient information, 204 outside assessed scope, 8 sectoral guidance required; no official classification, no tier |
| Review queue | `classification/review-queue.csv` | every inferred, finance, status, contested and framework reading, and a stratified sample of direct tags |
| Ledger | `classification/ledger.json` | batches of 25, completed ids and source hashes; stale approved tags listed (none: nothing is approved) |
| Tests | `tools/taxonomy/test.js` section 12 | partition, provenance, schema, separate paths, no population from a place, the proposal fixture, stale tags, framework rules, register, two identical runs, Prompt 01 files unchanged |
| Decision log | `decision-log.csv` | D-0027 to D-0031 proposed |

**Where coverage is thin.** Assessment is not classification: an unresolved record was read and holds no tag.
- Learning questions (62), STALLS (7), the two national records and most knowledge-base records hold no controlled field a lookup can read; they are unresolved, not tagged from their words.
- Organisations: 190 of 389 are in list groups that name no role (geography or topic groups), and every list role is undated.
- Living Knowledge claims and evidence studies rest mostly on candidates (direct share 0.21 and 0.14): how a claim was established is often "reported", which may be interviews, a survey or local knowledge.
- City ecosystem activities: "underway" and "completed" may be a pilot, a service or a finished study, so status stays a candidate (direct share 0.14).
- No solutions record states rights; no Signals record's sources carry a publication date apart from the event date; who bears the risk is recorded only for insurance products and heat economy flows.

**Implemented and verified:** the files above; `node tools/check-all.js --only taxonomy` passes. **Approved:** nothing; every tag is a draft or awaits review, and `reviewRef` is null throughout. **Published:** nothing; `integration` stays false.

## Open

- Restage UNDRR MH0501, ISO 7243, Climate Bonds and the W3C pages through readable copies; rerun `build.js`.
- Speaker review of Hindi, Marathi and Bangla terms.
- Owner to name an independent assessor.
- Owner to decide D-0014 to D-0021 and the four draft concepts and six refinements from the amendment.
- Owner to decide D-0022 to D-0026 (Prompt 02).
- One warning to resolve by decision: approved CS-C-000093 links to draft CS-C-000027; the public view leaves the link out until one of them changes.
- Owner to decide D-0027 to D-0031 (Prompt 03) and to review the queue in `classification/review-queue.csv`; approving a tag writes its decision id into `reviewRef`.
- Prompt 04 onward: the reviewed public view under `/evidence/heat-taxonomy/`.
