# Phase 6.0A.1: India's Climate Finance Taxonomy (architectural amendment)

Recorded 18 December 2026. This amendment changes how Prompts 02 to 06 of the Phase 6.0 kit are carried out. It does not restart Prompt 01, does not edit the kit's files (their checksums are untouched) and does not add a gate: the six-gate sequence stays as it is, and the amendment has its own receipt (decision D-0021).

## 1. What was read

| Document | Issuer and date | Staged id | Use |
| --- | --- | --- | --- |
| Framework of India's Climate Finance Taxonomy (57 PDF pages, read in full) | Department of Economic Affairs, Ministry of Finance; released 17 December 2026 | `icft-fw-2026` | The current framework |
| Press release PRID 2351143 | Press Information Bureau, 17 December 2026 | `icft-pib-2026` | Release date and the government's summary only |
| Draft Framework (May 2025) | Department of Economic Affairs | `icft-draft-2025` | Superseded; staged only to record what changed |
| Press communique on the draft | Department of Economic Affairs, 7 May 2025 | `icft-dea-pc-2025` | Dates the draft |
| National Industrial Classification 2025 (322 pages) | Ministry of Statistics and Programme Implementation, November 2025 | `nic-2025` | Activity codes and the NIC-2008 concordance |
| ISIC Rev. 5 structure file and introduction | United Nations Statistics Division | `isic-rev5-structure`, `isic-rev5-intro` | International activity codes |

All seven sources passed the content check (batch `2026-12-india-cft`, `verify-sources.yml`): every one of their 136 terms was found. As of 18 December 2026 no sectoral technical annex, technical screening criteria or quantitative thresholds are published; the framework says the five Sectoral Technical Committees will recommend them. No amendment or regulatory guidance issued under it was found. Commentary was not used.

Kinds of statement are kept apart in every record: the framework text, the draft, the press release, the classifications, and Common Shade's paraphrases and readings (each labelled).

## 2. Provision register

`research/2026-12/india-cft/provisions.js` holds 48 provisions covering the 25 review topics, each with source, section, printed page, PDF page, a Common Shade paraphrase, scope, qualification, heat implication, Common Shade implication and uncertainty. Its anchors were checked against the local PDF text (`--check`) and by the content check. Written out as `PROVISIONS.md` and `data/taxonomy/frameworks/india/icft-2026-12/provisions.json`. Notes on the document: paragraph 1.19 appears twice and 1.18 is missing; footnote 39 reads "TThe"; the framework uses "heat" only in "waste heat recovery".

## 3. Delta with Prompt 01

`delta.js` writes `delta.csv` and `DELTA.md`: 33 findings classed A to G (A 4, B 6, C 4, D 4, E 8, F 6, G 1).

- **New draft concepts (D-0015):** Heat-resilience design modification (CS-C-000235, T09), Physical heat risk screening (CS-C-000236, T13), Third-party verification (CS-C-000237, T13), Maladaptive outcome (CS-C-000238, T14). Each rests on checked terms; none is approved.
- **Proposed refinements (D-0016):** six notes on approved concepts in `proposed-revisions.json`, not applied. The 232 concepts approved under D-0013 are unchanged and stay approved.
- **External only:** baskets, tiers, the decision tree, governance and the superseded draft are framework categories in the framework record, never concepts.
- **The 16 dimensions are unchanged (D-0014).** T01, T05, T08, T09, T11, T12, T13, T14, T15 and T16 are strengthened through the new concepts, the homonym notes, the activity roles, the analytical states and the Adaptation First questions.

## 4. Architecture for Prompt 02 onward

- **Framework registry** (`data/taxonomy/frameworks/`): one record per framework version with identifier, official title, jurisdiction, issuing authority, publication date, version, effective date, legal or voluntary status, official URL, sectors, categories, technical annex status, review date, superseded versions, current status and source verification status. India's draft is `superseded`.
- **Framework mappings** (`data/taxonomy/framework-mappings/`): concept, framework and version, economic activity, official provision, locator, relationship, interpretation, conditions, evidence requirements, unresolved questions, reviewer status and last reviewed date. The relationship is one of the six framework relationships (D-0020); the assessment is one of the eight analytical states. A contextual financial assessment is never written as a SKOS equivalence: framework mappings carry no `exactMatch`.
- **Economic activities** (`data/taxonomy/economic-activities/`): NIC-2025 and ISIC Rev. 5 codes from the official files only, with section, division, group, class, subclass, official title, locator and the NIC-2008 concordance (D-0017). An assessment records the activity of the project, the implementer, the supplier and the beneficiary separately.
- **Screening criteria** (`data/taxonomy/screening-criteria/`): each committee's criteria marked "not published as read" with the date; official DNSH apart from Common Shade's 18 safeguards (D-0019).
- **Jurisdictions:** a mapping applies only within its framework's jurisdiction. ASEAN, Indonesia, Singapore-Asia, Bangladesh, MDB methods and Climate Bonds can be added as framework records without changing the concept registry; none is implemented now.
- **Kept apart:** scientific classification (T01), intervention classification (T09), economic activity, financial instrument (T12), national taxonomy interpretation, regulatory eligibility and evidence of outcomes (T14).
- **Adaptation First** (`adaptation-first.json`): eight questions on any assessment, in context A (adaptation is the purpose) or B (another purpose needing protection). A mitigation objective never fills an adaptation answer.
- **Integrity (D-0018):** Common Shade never declares a project government approved, certified, compliant, eligible, guaranteed or verified. `officialClassification` stays null unless a checked official annex says otherwise. No tier follows from an adaptation objective alone.

## 5. Tests added

- 15 illustrative cases (`cases.json`), marked `illustrative: true, public: false`, each with provisions, activity codes by role, evidence requirements, adverse consequences, uncertainties and what cannot yet be determined.
- 24 India competency questions (`competency-questions-india.json`), separate from the kit's 100, which stay unchanged.
- 10 negative cases (`negative-cases.json`), each an invalid fixture the taxonomy validator rejects.

## 6. How the remaining prompts read this amendment

- **Prompt 02:** implement the framework registry, versioned mappings, economic activity references and screening criteria, with validation of every rule above.
- **Prompt 03:** assess existing financial and intervention records for India framework relevance; unresolved mappings stay unresolved.
- **Prompt 04:** join the six framework relationships to the graph, reconciled with the kit's predicates and endpoints.
- **Prompt 05:** the explorer and finance screening show frameworks by jurisdiction and never produce a formal eligibility decision.
- **Prompt 06:** validate framework provenance, classification versions, codes, external mappings and disclosures, and that unapproved mappings never reach public data or pages.

## 7. Open

The owner to decide D-0014 to D-0021 (proposed), approve or decline the four draft concepts and six refinements, and name an independent assessor (D-0011). Sectoral criteria to be re-checked when the committees publish them.
