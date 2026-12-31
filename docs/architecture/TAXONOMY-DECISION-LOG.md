# Heat vocabulary: decision log

The decisions are recorded in `research/2026-12/heat-taxonomy/decision-log.csv` (kit columns). D-0001 to D-0012 and D-0014 to D-0043 are `proposed`; D-0013 is the owner's approval. D-0014 to D-0021 belong to the Phase 6.0A.1 amendment (`INDIA-CLIMATE-FINANCE-TAXONOMY-AMENDMENT.md`). Summary:

| Id | Decision |
| --- | --- |
| D-0001 | Prompt 01 writes research files only; no public output changes. |
| D-0002 | CS-C ids are assigned once (`ids.json`) and never renumbered. |
| D-0003 | A reference is a checked term in a staged source, or a site file and id that exist. |
| D-0004 | Framework sources staged as batch `2026-12-heat-taxonomy`; earlier checked sources reused by id. |
| D-0005 | Unresolved concepts are kept as drafts and quarantined in `review-queue.csv`; release builds exclude them. |
| D-0006 | "Modelled" is a method, not a status; Announced and Adopted added; Status unknown is a non-counting flag. |
| D-0007 | Finance facet split into six subfacets; kinds of amount never added. |
| D-0008 | Two merges, two splits, one rejection among the candidates (see `dispositions.csv`). |
| D-0009 | Local-language aliases only from originals; Marathi heatwave added; Hindi लू and Bangla held. |
| D-0010 | Four agricultural intervention concepts added after the pilot. |
| D-0011 | Independent evaluation pending an assessor chosen by the owner. |
| D-0012 | Staging the batch changes the counted sources at the next build (read from data); no page text changes. |
| D-0013 | 18 December 2026: the site owner approved the 232 release candidates as drafted, without an item-by-item review. Bound to each concept's content: an edit returns it to draft. |
| D-0014 | India's Climate Finance Taxonomy is an external, jurisdiction-specific framework; the 16 dimensions are unchanged. |
| D-0015 | Four draft concepts from the delta: Heat-resilience design modification, Physical heat risk screening, Third-party verification, Maladaptive outcome. |
| D-0016 | Six refinements to approved concepts are proposals (`proposed-revisions.json`), not applied, so D-0013 stays bound. |
| D-0017 | Economic activity codes only from the official NIC-2025 and ISIC Rev. 5 files; four activity roles. |
| D-0018 | Eight analytical states; no eligibility, tier, certification or verification is ever stated; `officialClassification` stays null. |
| D-0019 | Official DNSH kept apart from Common Shade's safeguards, each labelled with its origin. |
| D-0020 | Six framework relationships in their own vocabulary; the kit's predicates are unchanged. |
| D-0021 | The amendment has its own receipt; the six-gate sequence is unchanged. |
| D-0022 | Prompt 02 data lives in `data/taxonomy/`, `data/schema/taxonomy/` and `tools/taxonomy/`; both data folders are kept off GitHub Pages; approved and candidate concepts are stored apart. |
| D-0023 | Concept URIs reserved at `https://<CNAME>/evidence/heat-taxonomy/concept/CS-C-nnnnnn/` (trailing slash); nothing served there before Prompt 03. |
| D-0024 | An approved concept that links to a draft keeps the link (approval is hash-bound); it is a warning, and the public view leaves the link out. |
| D-0025 | `integration: false`: no site builder reads the taxonomy; the migration is a dry run only. |
| D-0026 | Kit contracts copied unchanged; repository schemas add optional fields only, converted round trip. |
| D-0027 | Lookup tables map exact controlled values only (direct, candidate, none, open, flag); a few cue words propose candidates in titles; every tag is a draft. |
| D-0028 | Classification in reversible sidecars (`data/taxonomy/classification/`): direct drafts and candidates on separate paths; supported, partial, unresolved, with nothing unassessed. |
| D-0029 | Records read against India's Climate Finance Taxonomy get an analytical state only; no official classification, no tier; unresolved readings stay unresolved. |
| D-0030 | An approved tag whose record changed keeps its approval, is listed as stale and stays out of a release until reconciled. |
| D-0031 | Every inferred, finance, status, contested and framework reading is queued for a person, with a fixed stratified sample of direct tags. |
| D-0032 | Prompt 04 publishes nothing: a release-safe build from approved concepts only, a git-ignored candidate preview, no public route or link while integration is off. |
| D-0033 | Development labels for the 100 questions frozen before search existed; the run is provisional, not independent validation. |
| D-0034 | Matching order: id, label, alias, controlled synonym, part of a label, then definition words apart; ambiguity clarified or held; gaps explicit; nothing widened silently. |
| D-0035 | Hierarchy, statements and tags kept apart; no transitivity, no parent inheritance, reverse views labelled, a capped deliberate second step, related records only with a stated reason. |
| D-0036 | "Needs no electricity" only on the record's own affirmative words; silence is unknown. |

| D-0037 | Prompt 04A search fixes (alias words, include-note words, word forms, stated absence): development run 75 to 87, no regressions, still below target. |
| D-0038 | Three slice entities reconciled by sameAs (two twins, one study source); counted once. |
| D-0039 | Search aliases and homonym notes kept as draft proposals, scored apart; none applied while D-0013 binds the approved concepts. |
| D-0040 | Eighteen gated draft statements across five investigations, eleven gaps, a review batch of 25; no decision filled. |
| D-0041 | Seventeen draft companion qualifiers; a statement whose material qualifier is not active is withheld. |
| D-0042 | Twenty draft rules under a five-state reasoning contract, no chaining, no favourable result from unknown or contested facts; synthetic scenarios only. |
| D-0043 | Integration stays off after 04A; Prompts 05 and 06 read only approved material, as amended. |
| D-0044 | Proposed proportionate review: batch for low risk after a sample of five or more with every control, one decision per group for medium, per item for high. Until approved, one recorded human decision per item. |
| D-0045 | Prompt 05 preview: release-equivalent, development (fictional examples) and the review workbench, git-ignored and kept off Pages; integration stays false. |
| D-0046 | Classify offers possible terms from a shared word, labelled not a match, never for people, circumstances or place. |
| D-0047 | Search reads the money sense of exposure, risk and loss apart by a general rule; no alias added, development run unchanged at 87. |
| D-0048 | Proposed, replacing D-0044: advisory routing from typed fields, sensitivity before directness, unknown to individual review, groups bound to listed members, cohorts of identical exact matches read through a reproducible sample of five or more, controls apart, release blocks held. Until approved, one recorded human decision per item. |
| D-0049 | Proposed, revising D-0046: Classify never suggests a measure a clause denies; planned, delivered, absent and unknown kept apart; contradictions flagged, choices kept. |
| D-0050 | Proposed, revising D-0047: a holding frame (portfolio, loan book, balance sheet, collateral with risk or exposure) is read apart by a general rule; the gap is stated with labelled related terms; no alias or draft promoted. |
| D-0051 | Proposed: private Prompt 06 serializers (CSV, canonical JSON, JSON-LD, Turtle, XLSX, manifest) from the approved-only snapshot, git-ignored output, fiction apart; scheme address and licence for the owner to decide. |
| D-0052 | Adopted: a public working edition before independent assessment and practitioner testing (owner instruction, 19 December 2026); the original unrestricted gate is not marked passed and stays the bar for a validated edition. |
| D-0053 | Adopted: D-0048 replaces D-0044; routing is in force from 19 December 2026, approves nothing, and a passing sample never promotes. |
| D-0054 | Adopted: a separate public build at /evidence/heat-taxonomy/ from one allowlist projection; D-0049 with corrections (replaces D-0046), D-0050 (replaces D-0047), D-0051. |
| D-0055 | Adopted: scheme address, scheme version 0.1.0-beta.1, CC BY 4.0 for original words with third-party rights kept, RDFLib pinned as a development-only parser, English labels only. |
| D-0056 | Adopted: D-0013 kept for the 232 hash-matching terms; every other proposal and draft is reconciled one by one and stays out of the public edition. |
| D-0057 | Adopted: two classifications of solution passive_public_shade_structures (Shade structure from its name and mechanism; School and childcare as a documented possible setting), each bound to its fields, concept and decision and held on any change; carried by working edition 0.1.0-beta.2, with 0.1.0-beta.1 kept unchanged. |
| D-0058 | Adopted: 23 classification cohorts from packet 01f16fcaa0efa0d0; K-023 and K-290 rejected. |
| D-0059 | Adopted: one evidence statement, ev4a-m01, the shade structure field trial in Pathum Thani, bound to its full content. |
| D-0060 | Adopted: 64 classification cohorts from packet fb109187a6cc9f3f, with conflicting members held. |
| D-0061 | Recorded: qualifiers for the shade trial outcome and the Dhaka protocol; the first form of b02 stays held. |
| D-0062 | Adopted: ev4a-b02 through the focused `activates` relationship; one activation, never a standing service, a delivery or an outcome. |
| D-0063 | Adopted: 29 evidence statements from packet e6390d06c6c3a016; three stay held. Accepting one records its link and limit, not that a measure works. |
| D-0064 | Adopted: the Kolkata indoor heat statement with Dwelling as its subject, limited to the homes studied. |
| D-0065 | Adopted: three missing terms open for term review; none approved. |
| D-0066 | Adopted: the search word list prepared for the owner's review; none applied. |
| D-0067 | Adopted: three search words and the double meaning of "exposure"; seven proposals left out. |
| D-0068 | Adopted: three new terms, CS-C-000239 to CS-C-000241; none classifies a record. |
| D-0069 | Adopted: "excess deaths" leads to Excess death estimate, no longer to Heat-related death. |
| D-0070 | Adopted: three held statements stay held and one study stays pending. |
| D-0071 | Adopted: the Anticipatory action card keeps its tag, approved again after one guide link in it changed. |

Add a decision by appending a row with the next id, then a line here. A decision that replaces another names it in `supersedes`.
