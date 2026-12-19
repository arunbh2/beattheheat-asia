# Phase 6.0, Prompt 04A: completion report

Supplementary assignment between Gates 04 and 05 (revised Prompt 04A, version 2). Branch `claude/eloquent-keller-v7ba0s`. Gates 01 to 04 and the 6.0A.1 amendment are unchanged. Nothing is published, nothing is approved and `integration` stays false. This report is kept off GitHub Pages (`_config.yml`).

## The decision that matters most

**Whether to accept the draft search aliases on approved concepts (D-0039).** The development run is at 87 against a target of 90. The only route found to the target that adds no special case is new aliases and homonym notes on approved concepts: applied together in a separate candidate-only run, they score 93 with no regression. Each alias changes an approved concept's content, so under D-0013 that concept returns to draft until it is approved again. The proposals are in `data/taxonomy/proposals/search-04a.json`, one by one, each with the misses it would answer and any caution.

Next in weight: naming an independent assessor (no claim of validation is possible without one), and deciding the 25 items in `data/taxonomy/review/batch-04a.json`.

## Outcomes by category

| Category | Outcome | What it rests on |
| --- | --- | --- |
| Engineering | **Passed** | 328 taxonomy tests pass (171 before), every `--check` matches, two deterministic builds, negative controls hold |
| Retrieval | **Failed** against the target of 90 | Development run 75 to 87, 12 gains, 0 regressions, unsafe 0; adversarial 25 of 26 |
| Content readiness | **Pending human review** | 18 draft statements, 17 draft companions, 20 draft rules; no reviewer has read them |
| Independent validation | **Blocked** | No assessor named; the 100 questions are development labels, not independent |
| Publication | **Not started, by design** | `integration: false`; no route, link, search entry or export carries 04A material |

## Reproducible commands

```
node tools/taxonomy/test.js
node tools/taxonomy/classify.js --check
node tools/taxonomy/explore.js --check
node tools/taxonomy/retrieval.js --check
node tools/taxonomy/evidence.js --check
node tools/taxonomy/companion.js --check
node tools/taxonomy/rules.js --check
node tools/check-all.js --only taxonomy
npm run build          # run twice; the second leaves no diff
npm run lint:editorial
node tools/check-all.js
```

## Before and after

| Measure | Before 04A (c8e311a9) | After 04A |
| --- | --- | --- |
| Taxonomy tests | 171 passed | 328 passed, 0 failed |
| Development run, overall | 75 | 87 |
| Answerable hits (of 95) | 72 | 83 |
| Hit@5 | 0.758 | 0.874 |
| Other questions correct (of 5) | 3 | 4 |
| Unsafe answers | 0 | 0 |
| Adversarial tests (frozen before tuning) | not run | 25 of 26 |
| Release graph | 232 nodes, 295 edges | 232 nodes, 295 edges (unchanged) |
| Draft statements | 0 | 18 (11 gaps recorded) |
| Companion records | 0 | 17, all inactive; 5 statements withheld |
| Draft rules / derivations | 0 | 20 / 10 |
| Full check suite | 99 pass, 7 pass with notes, 1 fail | 99 pass, 7 pass with notes, 1 fail (the same known `funding-review-ui` listing) |

Numbers are read from `data/taxonomy/evaluation/retrieval-04a.json`, `adversarial-run.json`, `proposals-run.json`, `review/unlock-04a.json` and the test output, never typed into code.

## Misses and regressions

No regressions. Gains: Q012, Q016, Q030, Q032, Q042, Q058, Q061, Q078, Q086, Q088, Q091, Q099. Thirteen misses remain:

| Question | Kind of miss | What would answer it | Why it is not applied |
| --- | --- | --- | --- |
| Q006 | missing synonym, ranking | alias "satellite" (P-A01) | changes an approved concept; ranking include notes higher lost four other questions |
| Q031 | missing synonym | P-A02 | changes an approved concept |
| Q033 | missing synonym | P-A03 | changes an approved concept |
| Q044 | missing concept | new vocabulary (irrigation) | new vocabulary needs review; the question is also causal |
| Q049 | missing synonym | none proposed | candidate words (patient, sun) are broad and would pull many questions |
| Q054 | ranking | none | reaching a consequence from a setting is an inference the search does not make (D-0035) |
| Q056 | missing synonym | P-A04 | waits for review; "courtyard" is not matched to "court" by design |
| Q062 | unsupported constraint | P-A08 for the concept | the constraint needs record evidence (activation records), not a concept |
| Q064 | missing synonym | P-A05, P-A06 | waits for review |
| Q068 | unsupported constraint | none | a place filter over records is Prompt 05 scope |
| Q075 | ambiguity | P-H02, P-A09 | waits for review; the timing part needs record evidence |
| Q083 | missing synonym | P-A07 | waits for review, with the caution in P-A07 |
| Q096 | ambiguity | P-H01 | waits for review |

Adversarial failure: A05 ("a portfolio's financial exposure to heat") returns two concepts the test excludes. It is kept failing rather than tuned away. The audit of thirteen hits found that retrieving the right concept is not answering the question: six miss a facet, four ignore a place or status constraint, two are edge placements, and the scorer counts all of them as hits.

## What each work package added

- **A. Retrieval.** Words of reviewed aliases and of approved include notes, regular word forms and stated absence (D-0037). Three slice entities reconciled by sameAs (D-0038). Proposals scored apart (D-0039).
- **B. Evidence.** Five investigations: market shade, school roofs, Bangladesh early action, VimoSEWA, India's Climate Finance Taxonomy. Each statement shows only when `found()` confirms its terms in a checked source. Gaps are recorded as gaps, a documented absence (no payout in the pilot year) is kept apart from "not found", and the market shade statement was narrowed to the trial's own setting. Review batch of 25 (8 direct, 10 ambiguous, 7 controls) with a computed preview of what approving each item alone would add; every decision is empty (D-0040).
- **C. Companions.** Evidence, applicability, time, quantity, conditions, assumption and disagreement records, bound to a statement's hash and version. A changed hash makes a companion stale; a statement whose material qualifier is not active is withheld. Quantities combine like with like only: air temperature never with WBGT, surface or wet-bulb; coverage never with payouts; commitments never with spending; people never with person-days or households; currencies and price years never mixed (D-0041). Field dictionary: `data/taxonomy/companions/FIELDS.md`.
- **D. Rules.** Twenty declarative draft rules over 40 registered facts under `docs/architecture/TAXONOMY-REASONING-CONTRACT.md`: five truth states, explicit exceptions and conflicts, no chaining, and no favourable result from an unknown or contested fact. Five synthetic scenario pairs give ten derivations; each incomplete variant names its gaps, and the incomplete insurance variant shows a withheld statement turning a fact unknown (D-0042).
- **E. Verification.** Below.

## Verification and negative controls

- Two builds: after the first build converges on the day's date stamps, the next is byte-identical. The date churn (deadline countdowns, build dates) predates 04A and was not committed.
- No 04A identifier (`ev4a-`, `cmp-`, rule or scenario ids, review batch ids, `fixture:`) appears in any public tracked file, search index, print sheet, llms file, open export or API bundle; no builder, text module, lint or Worker source reads `data/taxonomy`.
- Draft tags never enter the release graph; reversed links state no fact; a two-step path establishes no causation; a changed hash invalidates dependent companions and derivations; contradictions are listed, never dropped; missing evidence never activates a favourable result. Each is a test in `tools/taxonomy/test.js` sections 13 to 17.
- Candidate preview (git-ignored, local): 21 of 21 browser checks at 1440 and 390 px, 320 px at 200% with no sideways scroll, keyboard search and open, back keeps the search, works with JavaScript off and offline after load, no external request.
- No new public route and no homepage weight. Skipped: none of the taxonomy tests; the known `funding-review-ui` failure (an aged listing, left as the owner asked) is outside 04A.

## Sources not resolved

Six sources are still refused by the checking runner: UNDRR MH0501 and its PreventionWeb copy (`tx-undrr-mh0501`, `tx-pw-mh0501`), ISO 7243 at its own address (`tx-iso-7243`; it passed earlier on a third-party host, a provenance caveat), and three W3C Recommendations (`tx-w3c-skos`, `tx-w3c-jsonld11`, `tx-w3c-provo`). An editor's draft of JSON-LD passed and supports wording only. Climate Bonds' resilience taxonomy passed on recheck. The shade study's 1.6 to 2.3 °C range is not among the checked terms, so the statement that would carry it stays withheld.

## Approval references

D-0013 (the owner's approval of 232 concepts) is the only approval. No decision status was changed and no `reviewRef` was written. CS-C-000093 to CS-C-000027 stays withheld. D-0014 to D-0036 stay proposals.

## New proposed decisions

D-0037 search fixes; D-0038 sameAs reconciliation; D-0039 search proposals; D-0040 evidence statements and review batch; D-0041 companions; D-0042 rules contract; D-0043 integration stays off and the amendment below. All `proposed`, in `research/2026-12/heat-taxonomy/decision-log.csv` and `docs/architecture/TAXONOMY-DECISION-LOG.md`.

## Amendment to Prompts 05 and 06

- **Prompt 05** reads only approved statements, active companions and approved rules. A record-level question (Q062, Q068) is answered from records with their own evidence, never from a concept. A rule reads no real record until a reviewer has read that rule, and a derivation shown anywhere carries its gaps, conflicts and limits beside its finding.
- **Prompt 06** keeps the independent assessor, blinded paraphrases and the owner's decisions on D-0014 to D-0043 as preconditions. A retrieval result is reported with the hit audit beside it, so a hit is never read as an answer.
- The six-step progress helper, gate order and kit checksums are unchanged.

## Limitations

- The development labels were written from the vocabulary; scores above them are not independent.
- Thresholds: only the relative comparison in R-07; no rule yet uses a fixed numeric threshold, which would need its own checked source.
- The scenarios are synthetic; no rule has been run against a real record.
- Companions and rules are drafts, so every statement that depends on them is withheld or inactive, and nothing can be shown.
- Six standards and Recommendations are not readable by the checking runner.

## Commit and branch

Branch `claude/eloquent-keller-v7ba0s`. Work package commits: 3536f490 (A), 296c3015 (frozen adversarial tests), a4b83164 (sources), c519b2b7 (B), 5856cba7 (C), 536ee62e (D), 8ecc0313 (register), then this report's commit. The source revision and hashes are in the 04A receipt kept outside the checkout.
