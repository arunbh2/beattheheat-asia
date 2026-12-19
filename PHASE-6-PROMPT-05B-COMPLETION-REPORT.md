# Phase 6.0, Prompt 05B: completion report

Built under the 05B brief on branch `claude/eloquent-keller-v7ba0s`, after the AI-assisted review of the 146 Prompt 05 workbench items. Gates 01 to 04, the 6.0A.1 amendment, Prompt 04A and Prompt 05 are unchanged. **Nothing is published, nothing is approved, no receipt is recorded and `integration` stays `false`.** The reviewer CSV is AI-assisted technical and editorial feedback: it is not an approval, a blind assessment, a source sign-off or user research, and it is kept outside the checkout.

| Status | Where it stands | What it rests on |
| --- | --- | --- |
| Engineering | **Passed** (apart from one failure on a page outside this work: the funding review browser check, `funding-review-ui`, kept separate as asked) | 451 taxonomy tests (391 at Prompt 05), 332 preview browser assertions (320), every `--check` matches, full site checks (section 7) |
| Human authorisation | **Not given** | D-0044 to D-0051 are proposals; the rule in force stays one recorded human decision per item |
| Independent validation | **Blocked** | No assessor named; no reader has tested any experience |
| Publication | **Not started, by design** | Preview and serializer output are git-ignored; nothing new is reachable on Pages |

## 1. What changed

| Area | Correction | Decision |
| --- | --- | --- |
| Review routing | Advisory routing from typed fields only (`tools/taxonomy/review-policy.js`, `IN_FORCE = false`): sensitivity before directness, unknown metadata goes to individual review, groups bound to member ids and content hashes, cohorts read through a reproducible sample of at least five with controls apart, any failure escalates the cohort, release blocks hold whatever the reading | D-0048 (revises D-0044) |
| Classify | Each clause is read: a measure named and denied is never suggested and goes to "To clarify" with the whole clause; planned, delivered, absent and unknown stay apart through JSON, CSV, print and import; a manual choice the words contradict is flagged | D-0049 (revises D-0046) |
| Search | A general holding frame (portfolio, loan book, balance sheet, collateral near risk or exposure words): a concept matched only inside the frame is a qualified sense, not a match; with nothing else matching, the search says the vocabulary has no term for it. No alias, no promoted draft, no query text in code | D-0050 (revises D-0047) |
| Empty states | Unknown is never shown as none; "Not yet reviewed" kept apart from "No records found"; the leak scan widened; workbench sections sized for screenshots | D-0045 (unchanged text, implementation tightened) |
| Graph | A related pair declared on either end is now kept: 34 pairs declared only on the higher id were dropped before. Release graph edges 295 to 329 (related 84 to 118) | Part of D-0051 |
| Prompt 06 preparation | Independent serializers, fictional fixtures, governance draft (section 5) | D-0051 |
| Reviewer reconciliation | 146 rows matched by id against the 150-item workbench: 143 matched, 3 changed since review (their text held the word "undefined", now fixed), 4 new (D-0048 to D-0051), none missing | Private output only |

## 2. Before and after, the two reproductions

| Reproduction | Before (Prompt 05) | After (05B) |
| --- | --- | --- |
| Classify: "We will not install cool roofs. The project does not provide shade structures." | Shade structure suggested as a positive | No suggestion. Cool roof and Shade structure listed under To clarify, status absent, with the clause that denies each |
| Search: "physical heat risk exposure of a bank's loan portfolio" | Concessional loan and Heat-exposed workers ranked first as matches | No match claimed. The search says the vocabulary has no term for portfolio exposure, offers the qualified senses by facet, and lists Guarantee, Reinsurance, Private and philanthropic finance and Claim payout as related terms, labelled not matches |

Search evaluations, unchanged by the fix: development 87 (target 90, still not met), adversarial 26 of 26, proposals 93, unsafe 0. The independent evaluation is unavailable, and A05 can no longer be blind because its failure has now been read.

## 3. Review routes by ID (advisory, not in force)

Risk tiers did not change for any item (medium 78, high 43, low 22, control 7). What changed is the proposed route.

| Route | Count | IDs |
| --- | --- | --- |
| One decision per item | 123 | D-0001 to D-0004, D-0014 to D-0051; aliases P-A01 to P-A09; tags rb4a-01, 05 to 07, 09 to 18; statements ev4a-m04, s01 to s03, b02 to b04, v01 to v03, i01 to i04; material qualifiers cmp-s03-quantity, cmp-s03-conditions, cmp-b03-quantity, cmp-v01-evidence, cmp-v01-coverage, cmp-i02-conditions, cmp-i02-evidence; rules R-01 to R-20; all 16 India readings (fmap); the withheld link |
| Group decision (members bound by hash) | 16 | P-H01, P-H02, ev4a-m01 to m03, ev4a-b01, cmp-s01-evidence, cmp-s01-applicability, cmp-s01-time, cmp-s03-assumption, cmp-s03-disagreement, cmp-b01-conditions, cmp-b01-time, cmp-v01-payout, cmp-v01-time, cmp-i02-disagreement |
| Cohort, read through a sample | 4 | rb4a-02, rb4a-03, rb4a-04, rb4a-08 |
| Control, inspected apart, never batched | 7 | rb4a-19 to rb4a-25 |

Decisions needed fall from 146 under the current rule to 133 under the proposal (119 individual, 10 groups, 4 cohort items, 7 controls). Held for release whatever the reading: ev4a-b03, ev4a-v01, ev4a-v02 and ev4a-i02 (a material qualifier not active) and CS-C-000093 related CS-C-000027 (withheld).

## 4. The Chennai packet and four exceptions

Prepared privately (`<checkout>.phase6-state/05b/chennai-packet.md`), because it quotes a news page and names its source in full.

- **Chennai school roofs** (one source, a news report dated 20 June 2026, source check passed with all 7 terms found): the 55 schools are a plan ("will be expanded to"); the 5 government schools are reported as completed. Neither establishes classroom cooling during occupied hours. Linked path: the story, School and childcare, Cool roof, the source, its uncertainty, and the missing outcomes (roof surface temperature, occupied-hours indoor temperature, learning).
- **Observation for a person:** statement ev4a-s01 says "reported as extended to 55 schools" where the source says "will be expanded". A rewording is suggested in the packet and not applied, because it changes the statement's hash.
- **Exceptions:** market shade, none; Bangladesh, ev4a-b03 waits on its material quantity qualifier; VimoSEWA, ev4a-v01 and ev4a-v02 wait on their evidence and coverage qualifiers; India, ev4a-i02 waits on its conditions and evidence qualifiers.
- Counts: 18 statements, 17 companions (7 material, none active), 20 rules on synthetic cases only, 16 India readings with `officialClassification` null on every one.

## 5. Prompt 06 preparation (independent work only)

`node tools/taxonomy/serialize-06.js --check` writes to the git-ignored `research/taxonomy-preview/p06/` and refuses any other path inside the checkout.

| Output | Real snapshot | Fictional fixture |
| --- | --- | --- |
| Concepts | 232 approved (6 drafts excluded, CS-C-000236 absent) | 3 (one draft excluded) |
| Assignments, assertions | 0 and 0 (8 and 3 drafts excluded; empty tables with schemas) | 2 and 1 (the assertion on an unavailable source is held and named) |
| Files | 19: 10 CSV tables with keys and a schema, canonical JSON, SKOS JSON-LD, SKOS Turtle, .xlsx with a read-me, a dictionary and linked sheets, README, draft CITATION.cff and CHANGELOG, manifest with SHA-256 hashes | same set |
| Triples | 2,880, identical across Turtle, JSON-LD, CSV and XLSX | 65 |

Checks that pass: triple parity across four formats, the same concept ids in each, schema per table, dictionary, no orphans, mapping targets only concepts, manifest hashes, snapshot hash in every file, no release date, version or published flag, formula injection guard (round-trip), UTF-8 with no BOM, multilingual labels (Hindi, Thai, Vietnamese, Bengali, Tamil in the fixture), byte-identical determinism, XLSX reopened by openpyxl (12 sheets, 233 rows) and by LibreOffice, a synthetic join that answers "unknown" when nothing is reviewed, and tamper detection.

**Unavailable:** a standards-aware RDF parse (no RDF library is installed, and adding one needs your approval). The strict reader written here is not a substitute; it is reported as unavailable. The SPARQL query is shown as text, not run.

Scheme address (proposed `https://beattheheat.asia/evidence/heat-taxonomy/`), licence (proposed CC BY 4.0), version and release date are all left empty for you. `docs/architecture/TAXONOMY-RELEASE-GOVERNANCE-DRAFT.md` drafts the four statuses (drafted, release-eligible, published, verified live), the roles still unassigned, corrections through /corrections/ and /join/, versioning, rollback and reproducibility.

## 6. Files

- New: `tools/taxonomy/review-policy.js`, `review-reconcile.js`, `serialize-06.js`, `fixtures-06/fiction.json`; `docs/architecture/TAXONOMY-RELEASE-GOVERNANCE-DRAFT.md`; this report.
- Changed: `tools/taxonomy/experience/classify-core.js`, `ui.js`, `words.js`; `search-core.js`; `graph.js`; `preview-05.js`; `test.js`; `tools/check-taxonomy-preview-ui.js`; `data/taxonomy/explore/release/*` and `data/taxonomy/review/unlock-04a.json` (regenerated); the decision log (CSV and Markdown) and `TAXONOMY-IMPLEMENTATION-STATUS.md`.
- Private, untracked: the reviewer CSV, the reconciliation, the Chennai packet.

## 7. Tests

| Check | Result |
| --- | --- |
| `node tools/taxonomy/test.js` | 451 passed, 0 failed (391 at Prompt 05) |
| `node tools/check-taxonomy-preview-ui.js` | 332 assertions passed, 0 failed (320 at Prompt 05) |
| `--check` on retrieval, explore, evidence, classify, companion, rules | all match |
| `node tools/taxonomy/serialize-06.js --check` | all pass on real and fiction; RDF standards parse unavailable |
| `migrate.js --dry-run` | nothing written |
| `node tools/build-static.js` | exit 0 |
| Editorial lint, voice | 0 hits; clean |
| `node tools/check-all.js` | 99 pass, 8 with notes, 1 known failure (below) |

Full suite (`node tools/check-all.js`, 2,566 s): 99 pass, 8 pass with notes, 1 fail. The one failure is `funding-review-ui` (the APCRDA listing's action at 1440 and 390 px), on a page outside this work, left as it is at the owner's instruction. Among the passes: taxonomy 451/0, taxonomy preview UI 332/0, site 799 pages with 0 problems, contrast 799 pages at WCAG AA, touch targets 799 pages, voice 958 pages, editorial 1,008 files with 0 hits, weight 913 pages within budget.

## 8. Owner decision sheet (one page)

Only decisions that need human judgement. Nothing below takes effect until you record it.

1. **Adopt proportionate review (D-0048, revising D-0044)?** Revised text: *"Routing is advisory and reads typed fields only. Sensitivity is checked before directness, and unknown or missing metadata goes to individual review. One decision per item for edits that change an approved concept, every alias, the withheld link, governance decisions, finance and status claims, India readings, material qualifiers, demographic, safety and causal claims, rules, conflicts and unresolved sources. Medium-risk items take one decision per group; the decision lists its members by id and content hash and never covers a record added later. Low-risk items are read only as cohorts of identical exact controlled-field matches, through a reproducible sample of at least five (or all); control items are inspected apart and never batched, and any failure sends the whole cohort to individual review. Release blocks hold whatever the reading. Approvals bind to content and source versions."* Effect: 146 decisions become 133. Until then, one recorded decision per item.
2. **Approve or reject D-0049, D-0050 and D-0051** (Classify sentence scope, the search holding frame, the Prompt 06 serializers), with the earlier proposals D-0014 to D-0047.
3. **Statement ev4a-s01:** keep "reported as extended to 55 schools", or reword to the source's "will be expanded"?
4. **Material qualifiers:** activate, revise or reject the seven inactive ones holding ev4a-b03, v01, v02 and i02.
5. **CS-C-000093 related CS-C-000027:** keep withheld, or decide it.
6. **Scheme address and licence** for a future release (proposed: `https://beattheheat.asia/evidence/heat-taxonomy/`, CC BY 4.0).
7. **Name an independent assessor** (brief in section 9) and **recruit real readers** (protocol in section 10).
8. **A standards-aware RDF parser** as a development dependency: allow, or accept the check as unavailable.
9. **Translated labels:** who reviews them; they stay marked unreviewed until a speaker does.

## 9. Independent assessor brief

**Purpose.** An independent check of whether the vocabulary finds, separates and declines what a reader asks, by someone who has not seen the development set, the adversarial set or the failures.

**Independence.** The assessor writes, holds and scores their own unseen questions. The development team does not see them before scoring, does not tune against them, and receives only the aggregate result with the failures the assessor chooses to share. A05 can no longer be blind and is not used.

**What to test.** At least 40 questions of the assessor's own, in plain words a city official, health worker, union, funder or researcher would type, including questions the vocabulary has no term for, negated or planned measures, money words with two senses (shade, cover, exposure, guarantee) and questions in a language other than English. For each: the expected concepts, the expected "no term" answer where it applies, and whether a related-but-not-matching term is acceptable.

**Material provided.** The release preview (approved concepts only, run locally from the branch), the method in `TAXONOMY-IMPLEMENTATION-STATUS.md`, the scoring rubric in `data/taxonomy/evaluation/`. Not provided: development or adversarial questions, review worksheets, reviewer feedback.

**What they return.** Their scores by question kind, unsafe answers (a match claimed where none exists, a denied measure suggested, a draft shown), and their judgement in their own words. Their name and affiliation stay private unless they choose otherwise.

**Not asked of them.** Approval of content, a certification of any kind, or a view on any country, city or organisation.

## 10. Real-reader protocol

No participants exist yet and none are invented. Three readers, one session each, about 45 minutes, recruited by the owner with consent recorded outside the repository. No names, roles at named organisations, or quotes that identify anyone are written into the repository.

| Reader | Task | Watch for |
| --- | --- | --- |
| A municipal practitioner (city heat or health team) | Classify a heat project they know, then find what evidence exists for one measure in it | Whether a denied or planned measure reads correctly; whether "Not yet reviewed" is understood as different from "none" |
| A finance analyst (public budget, lender or funder) | Ask the finance taxonomy whether a heat investment protects people, then search for portfolio exposure | Whether the result is read as a verdict or rating (it is neither); whether the "no term" answer is clear |
| An evidence reviewer | Open three concepts, follow two connections, and check one source path | Whether a two-step path is read as cause; whether sources and uncertainty are findable |

Method: think aloud, no help unless stuck for two minutes, then three questions: what did you expect to find, what surprised you, what would you not trust. Notes are kept privately by the facilitator; only issues (no people) reach the repository. Nothing from a session counts as approval or validation of content.

## 11. Next legal gate command

Gate 05 has not passed: its human parts (the owner's decisions above and a named assessor) are outstanding. Once they are recorded and the gate file is filled from the kit's template with real logs:

    node "$KIT/scripts/progress.cjs" "$REPO" pass 05 /home/user/beattheheat-asia.phase6-state/gate-05.md

`progress.cjs status` currently lists gates 01 to 04. No Prompt 06 release step has been taken.

## 12. Commit

05B commits on `claude/eloquent-keller-v7ba0s`: 40d45807, a3d97521, 38915e64, and the one recording these check results.
