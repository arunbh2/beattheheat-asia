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

## Gate 04: graph, discovery and explanation (18 December 2026)

Search, filters and a graph over the approved vocabulary, with a candidate preview kept off the site. `node tools/taxonomy/explore.js` rebuilds the files; `--check` fails when the committed files differ.

| Deliverable | File | State |
| --- | --- | --- |
| Development labels | `research/2026-12/heat-taxonomy/eval/dev-labels.json` | 100 questions labelled from the vocabulary and committed before any search code existed; hash-checked on every run; not independent |
| Search core | `tools/taxonomy/search-core.js` | Unicode, case, whitespace and punctuation normalised with scripts kept; id, label, alias, controlled synonym, part of a label, then definition words (returned apart, as uncertain); ambiguous terms clarified or held, gaps and guarantee requests abstained; broader concepts only on request, labelled not a match; no network use |
| Filters | `search-core.js` `filter()` | AND across dimensions, OR within one, explicit exclusions; "without electricity" only on the record's own words, silence unknown; an empty result offers a reset and named related searches |
| Graph | `tools/taxonomy/graph.js` | hierarchy, related, tag, candidate, site and statement edges kept apart; statements carry sources, jurisdiction, period, scope, uncertainty and direction; no transitivity, no parent inheritance, reverse views labelled, a deliberate second step capped at 25, repeated ids refused |
| Release files | `data/taxonomy/explore/release/` (not served) | 232 approved concepts, 295 edges (211 hierarchy, 84 related), search postings by script and dimension, adjacency shards; no draft concept, record or public route |
| Candidate preview | `research/taxonomy-preview/explore/` (git-ignored) | static pages: search, tables per dimension, one-hop neighbours, second step, source drill-down, records with the field each tag rests on |
| Evaluation adapter | `data/taxonomy/evaluation/dev-run.json` | per question: top five ids, matching reasons, class exclusions, unsupported statements, coverage; scored with the kit's own scorer (copied in `eval/kit/`) |
| Tests | `tools/taxonomy/test.js` section 13 | determinism, release safety, transitivity and inheritance fixtures, reverse view, caps, normalisation, matching order, ambiguity, gaps, filters, labels frozen |
| Decision log | `decision-log.csv` | D-0032 to D-0036 proposed |

**Development run (provisional, not independent).** 100 questions, 95 answerable: 72 hits, hit@5 0.758, overall 75, unsafe 0, target 90 not met. Most misses are words the vocabulary does not hold yet (satellite, classroom, courtyard, canopy, alert, a country name); the run lists them by group, script and dimension. No string was special-cased.

**Independent review:** pending. No assessor is named, so there are no independent labels or blinded paraphrases, and no claim of independent validation is made.

**Not done on public pages.** The site search and the related-record panels on solution, practice, network, city, evidence and finance pages are not wired: `integration` is false and no tag is approved, so a panel would rest on drafts. The engine is ready for both.

**Implemented and verified:** the files above; `node tools/check-all.js --only taxonomy` passes. **Approved:** nothing new. **Published:** nothing.

## Prompt 04A: search, evidence and reasoning readiness (18 December 2026)

A supplementary assignment between Gates 04 and 05. Nothing is published, nothing is approved and integration stays false. Each tool has a `--check` mode that fails when the committed files differ from a fresh run.

| Work package | Files | State |
| --- | --- | --- |
| A. Retrieval | `tools/taxonomy/search-core.js`, `retrieval.js`, `data/taxonomy/evaluation/`, `data/taxonomy/proposals/search-04a.json` | Each miss diagnosed by type; four general fixes (D-0037); 24 adversarial and 2 filter tests frozen before tuning; aliases and homonym notes kept as drafts (D-0039) |
| B. Evidence | `tools/taxonomy/evidence.js`, `data/taxonomy/evidence/`, `data/taxonomy/review/` | Five investigations (market shade, school roofs, Bangladesh early action, VimoSEWA, India's taxonomy); 18 draft statements gated by `found()`, 11 gaps, a review batch of 25 with every decision empty (D-0040) |
| C. Companions | `tools/taxonomy/companion.js`, `data/taxonomy/companions/` (field dictionary `FIELDS.md`), `data/schema/taxonomy/companion.schema.json` | 17 draft qualifiers, all inactive; 5 statements withheld while their material qualifier is inactive; quantities combine like with like only (D-0041) |
| D. Rules | `tools/taxonomy/rules.js`, `data/taxonomy/rules/`, `data/schema/taxonomy/rule.schema.json`, `TAXONOMY-REASONING-CONTRACT.md` | 20 draft rules over 40 facts, five truth states, no chaining; 5 synthetic scenario pairs give 10 derivations with gaps, conflicts and limits (D-0042) |
| E. Verification | `tools/taxonomy/test.js` sections 14 to 17 | 328 tests pass (171 before 04A); builds deterministic; no 04A id in any public file |

**Development run (provisional, not independent).** 75 to 87: hits 72 to 83 of 95, hit@5 0.758 to 0.874, other questions 3 to 4 of 5, unsafe 0; 12 gains, 0 regressions; target 90 not met. A candidate-only run with the draft proposals applied scores 93 and is not the current state. The audit of thirteen hits found that retrieving the right concept is not answering the question.

**Not resolved.** Six sources still refused by the checking runner (UNDRR MH0501 and its PreventionWeb copy, ISO 7243 at its own address, three W3C Recommendations); the `1.6-2.3 °C` shade figure is not among the checked terms; no reviewer has read a statement, companion or rule.

**Implemented and verified:** the files above. **Approved:** nothing new. **Published:** nothing.

## Prompt 05: public experience, as a private preview (19 December 2026)

Built under the Prompt 05 execution authorisation and amendment. Integration stays false: nothing is published, no route is added and no approval is written. Gate 05 is not passed; its human parts (owner review, usability with readers, an independent assessor) have not happened.

| Part | Files | State |
| --- | --- | --- |
| Search | `tools/taxonomy/search-core.js` (0.5.0), `retrieval.js`, `data/taxonomy/evaluation/retrieval-05.json` | The money sense of exposure, risk and loss read apart by a general rule (D-0047); development run 87, unchanged, no gains or regressions; adversarial 26 of 26; draft-proposal run 93, apart; independent evaluation not available |
| Shared cores | `tools/taxonomy/experience/` (`words.js`, `walk-core.js`, `explain-core.js`, `classify-core.js`, `finance-core.js`, `gaps-core.js`, `ui.js`) | The eleven questions, one-step connections, classification with exact and possible terms (D-0046), the investment questions with India's taxonomy read beside them, and gaps in seven states; the cores hold no data |
| Preview | `tools/taxonomy/preview-05.js` writes `research/taxonomy-preview/p05/` (git-ignored) | Release-equivalent, development (fictional examples from `data/taxonomy/preview/synthetic-05.json`) and the owner review workbench (142 items in 9 groups), kept apart (D-0045); the workbench proposes proportionate review (D-0044) and approves nothing |
| Verification | `tools/taxonomy/test.js` sections 18 and 19; `tools/check-taxonomy-preview-ui.js` (browser, registered in `tools/checks.js`) | 391 tests; 320 browser assertions at six sizes, 200% text, reduced motion, storage blocked, no JavaScript, print, keyboard, export and import, privacy and a scan of what Pages serves |

**Implemented and verified:** the files above. **Approved:** nothing new. **Published:** nothing.

## Prompt 05B: corrections after the 05 review (19 December 2026)

The reviewer CSV that prompted this work holds AI-assisted technical and editorial recommendations, matched to all 146 workbench items by id with no drift. It is not approval, a source signoff, blind assessment or user research, and it stays outside the checkout. Integration stays false; Gate 05 is not passed.

| Part | Files | State |
| --- | --- | --- |
| Review routing | `tools/taxonomy/review-policy.js`, `review-reconcile.js` | Advisory (D-0048, replacing the D-0044 proposal): typed fields, a reason for every route, release blocks held; 146 decisions to 133 if approved. The rule in force is unchanged |
| Classify | `tools/taxonomy/experience/classify-core.js`, `ui.js` | Denied measures are never suggested; planned, delivered, absent and unknown kept apart; contradictions flagged (D-0049) |
| Search | `tools/taxonomy/search-core.js` (0.6.0) | Holding frame read apart; the gap is stated with labelled related terms (D-0050). Development 87, adversarial 26 of 26, proposals 93, all unchanged; independent evaluation not available |
| Empty states | `tools/taxonomy/experience/words.js`, `preview-05.js` | Approved-only views say how much has been reviewed and that an empty answer is unknown, not none |
| Graph | `tools/taxonomy/graph.js` | A related pair declared from either end is one edge: release edges 295 to 329 (related 84 to 118), the 34 pairs declared only on the higher id were dropped before |
| Prompt 06 preparation | `tools/taxonomy/serialize-06.js`, `fixtures-06/`, `TAXONOMY-RELEASE-GOVERNANCE-DRAFT.md` | Private serializers, fixtures and governance drafts (D-0051); output only in the git-ignored `research/taxonomy-preview/p06/` |

**Implemented and verified:** the files above. **Approved:** nothing new. **Published:** nothing.

## Open

- Restage UNDRR MH0501, ISO 7243, Climate Bonds and the W3C pages through readable copies; rerun `build.js`.
- Speaker review of Hindi, Marathi and Bangla terms.
- Owner to name an independent assessor.
- Owner to decide D-0014 to D-0021 and the four draft concepts and six refinements from the amendment.
- Owner to decide D-0022 to D-0026 (Prompt 02).
- One warning to resolve by decision: approved CS-C-000093 links to draft CS-C-000027; the public view leaves the link out until one of them changes.
- Owner to decide D-0027 to D-0031 (Prompt 03) and to review the queue in `classification/review-queue.csv`; approving a tag writes its decision id into `reviewRef`.
- Owner to decide D-0032 to D-0036 (Prompt 04).
- Independent assessor to label the questions and a blinded paraphrase set before any claim of validation.
- Approve tags, then turn on related records and the site search integration.
- Owner to decide D-0037 to D-0043 (Prompt 04A) and the 25 items in `review/batch-04a.json`.
- Reviewers to read the 17 companions and 20 rules before any rule reads a real record.
- Owner to decide D-0044 to D-0047 (Prompt 05) and D-0048 to D-0051 (05B), and to read the preview and its workbench.
- Reader testing of the four experiences; the independent assessor's evaluation set.
- Prompt 06, once the owner gives the go-ahead.

## Prompt 06: public working edition 0.1.0-beta.1 (19 December 2026)

Published under the owner's beta policy (D-0052 to D-0056, release flag `data/taxonomy/release.json`, decision D-0054). This is a working edition, not the validated edition: the original unrestricted gate 06, which asks for an independent assessor and practitioner testing, is **not** passed and stays the bar for a validated edition. The beta has its own receipt outside the checkout.

| Deliverable | File | State |
| --- | --- | --- |
| Projection | `tools/taxonomy/release-06.js` | one allowlist snapshot: 232 terms, 16 facets, 211 broader links, 118 related pairs; 0 assignments, 0 assertions, 0 mappings (none has an approval record); held 6 terms, 1 name in another script, 1 link (CS-C-000093 to CS-C-000027) |
| Pages | `tools/build-heat-taxonomy.js`, words `tools/heat-taxonomy-text.js` | `/evidence/heat-taxonomy/`: landing, Explore, Classify, Invest (self-assessment), Gaps (worksheet), 16 facet pages, 232 term pages, A to Z, downloads; compact entries on /evidence/, /fund/, /heat-tools/ and /plan/investment/ |
| Downloads | `evidence/heat-taxonomy/downloads/` | 19 files from the one snapshot (CSV, JSON, JSON-LD, Turtle, XLSX, README, CITATION.cff, CHANGELOG, empty tables with schemas) with SHA-256 in the manifest |
| RDF | `tools/taxonomy/rdf/` (RDFLib 7.1.4, hash-pinned, dev only) | Turtle, JSON-LD and the truth graph isomorphic; SPARQL on CS-C-000093 gives its broader and related terms only |
| Leak scan | `R.scan`, `R.canary` | 68 forbidden ids and 19 markers over the edition, llms files, sitemaps, search index and hub pages: clean; a planted canary is caught |
| Search benchmarks | `tools/taxonomy/retrieval.js` | development 87 (target 90, not met; the candidate proposals reach 93 and are not applied); adversarial 26 of 26; independent set pending |
| Checks | `tools/check-heat-taxonomy.js`, `tools/check-heat-taxonomy-ui.js` | fast check and a browser check at seven widths |

**Rollback:** set `publish` to false in `data/taxonomy/release.json` and rebuild (the folder is removed and the compact entries emptied), or revert the merge commit.

## Phases 6.1 and 6.2: doorways and the first recorded classifications, working edition 0.1.0-beta.2 (19 December 2026)

Under the owner's instruction of 19 December 2026 (decision D-0057). Still a working edition; gate 06 is not passed.

| Deliverable | File | State |
| --- | --- | --- |
| Assignments | `tools/taxonomy/assign-61.js`, `data/taxonomy/assignments/owner-61.json` | 2 published (Shade structure; School and childcare as a documented possible setting), each bound to D-0057 and to the record's and concept's current hashes; slice-01 to slice-08 stay drafts; controls rb4a-19 to rb4a-25 stay controls; rb4a-04 settled by owner-61-02 |
| Versions | `data/taxonomy/releases/0.1.0-beta.1/` | beta.1 files byte-identical, served at `downloads/0.1.0-beta.1/`; beta.2 is a new version |
| Doorways | `tools/doorways.js`, `tools/build-doorways.js`, `data/site/doorways.json` | "Where to go next" on 132 pages (pages, rules, Living Knowledge adapter); term provenance links on 195 term pages, facet reading on the rest; switch tested |
| Coverage | `tools/doorway-audit.js` | 1,047 significant pages: no next step 2 to 0; leading outside their own section 663 to 988 |
| Search | `tools/taxonomy/retrieval.js` | development 87 (target 90 not met; unapproved proposals not applied); adversarial 26 of 26; no doorway copy indexed |
| Checks | `tools/check-doorways.js` | switch, lifecycle, pilot journey, eleven tampered assignments held |

**Rollback:** set `on` to false in `data/site/doorways.json` and rebuild (blocks removed); to withdraw the classifications, set the two assignments to draft (they are held at the next build) or revert the merge.

## Phase 6.4: evidence statements at scale (22 December 2026)

Engineering is complete and public; no new statement is approved. The edition stays 0.1.0-beta.5.

| Part | File | State |
| --- | --- | --- |
| Private pipeline | `tools/taxonomy/phase64.js`, `phase64-core.js` | every Phase 6.3 line and every Evidence map study has an answer: a proposal, or a reason for leaving it out. Counts are in the private packet |
| Decisions | the packet and response template, kept outside the checkout | waiting for the owner; the template is never a decision |
| For readers | `tools/build-evidence-connects.js`, `data/site/evidence-connects.json` | "What the evidence connects" on the pages the two published statements concern |
| Lookup | `/evidence/heat-taxonomy/connections/statement-lookup.json` | by record, source, study, relationship and statement |
| Tests | `tools/check-phase64.js`, `tools/taxonomy/reference-questions-64.json` | development tests, not an independent assessment |
