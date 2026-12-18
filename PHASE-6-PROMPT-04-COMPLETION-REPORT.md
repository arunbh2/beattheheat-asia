# Phase 6.0, Prompt 04: completion report

Generated on 18 December 2026 from the files in this repository at commit `40a7f5b4` on branch `claude/eloquent-keller-v7ba0s`. Every figure below was read from the committed data or a script's output, not from the kit's specification. Where the kit asks for something that is not built, this report says so.

Nothing here is published. `data/taxonomy/config.json` holds `integration: false`, `_config.yml` keeps `data/taxonomy/` and `data/schema/taxonomy/` off GitHub Pages, and no site builder reads the taxonomy.

## 1. Current taxonomy architecture

Four layers, each in its own files and kept apart by the checks:

| Layer | Where | What it holds |
| --- | --- | --- |
| Vocabulary | `data/taxonomy/concepts/approved.json`, `candidates/concepts.json`, `homonyms.json`, `registry/ids.json`, `registry/approvals.json` | Concepts in 16 dimensions (T01 to T16) with definition, include, exclude, example, near miss, aliases, `broader`, `related`, sources and status. Ids are `CS-C-######`, append-only with tombstones. Approvals are bound to a content hash. |
| Statements | `predicates.json`, `entities.json`, `assertions/slice.json` | Typed subject–predicate–object statements with scope, period, claim, certainty, limitation, sources and status. Signatures are checked against the predicate's allowed kinds. |
| Record tags | `classification/` (Prompt 03 sidecars), `assignments/slice.json`, `candidates/` | Reversible sidecars beside the site's 34 record collections. No source record is changed. Direct tags rest on a value at a named field; inferred tags sit on their own path. |
| Frameworks | `frameworks/registry.json`, `framework-mappings/`, `economic-activities/`, `screening-criteria/`, `mappings/external.json` | India's Climate Finance Taxonomy readings, NIC and ISIC codes, and external vocabulary matches. These are kept apart from Common Shade's own concepts. |

Prompt 04 adds a read-only layer over these: `tools/taxonomy/graph.js`, `tools/taxonomy/search-core.js`, and `tools/taxonomy/explore.js`, which writes the release files and the evaluation. It is built from the files above. Nothing is stored back into them.

## 2. Total concepts across each dimension

There are 232 approved concepts under D-0013 and 6 drafts: CS-C-000027, CS-C-000095 and CS-C-000235 to 000238. That makes 238 ids in the registry.

| Dimension (kind) | Approved |
| --- | --- |
| T01 hazard | 12 |
| T02 measure | 15 |
| T03 setting | 14 |
| T04 population | 15 |
| T05 driver | 12 |
| T06 consequence | 14 |
| T07 system | 11 |
| T08 mechanism | 12 |
| T09 intervention | 28 |
| T10 timing | 9 |
| T11 role | 13 |
| T12 finance | 31 |
| T13 method | 12 |
| T14 outcome | 11 |
| T15 status | 12 |
| T16 context | 11 |
| **Total** | **232** |

## 3. Ontology and relationship types implemented

**Between concepts:**
- `broader`: the hierarchy, single-dimension, with no cycle allowed.
- `related`: symmetric.
- `replacedBy`: for retired concepts.

**Between entities**, 18 predicates in `data/taxonomy/predicates.json`, each with allowed subject and object kinds:
- increasesExposureTo, contributesTo, exacerbates, reducesExposureTo
- enables, requires, finances, implements, maintains
- measuredBy, supportedBy, mayConflictWith, usesMechanism
- intendedFor, operatesIn, observedIn, hasRole, studiedIn

Every predicate has `transitive: false`.

**Framework relationships** in the ICFT mappings: `hasPotentialFrameworkRelevance` (10), `supportedByOfficialProvision` (3), `hasEconomicActivity` (2) and `mayCreateMaladaptationRisk` (1).

**External matches** follow SKOS: closeMatch, broadMatch and relatedMatch. There are 6, all drafts, against the IPCC AR6 glossary and the Anticipation Hub.

**Graph edge kinds (Prompt 04):** hierarchy, related, tag, candidate, site and statement. They are never merged.

## 4. Knowledge graph node and edge counts

| Build | Nodes | Edges |
| --- | --- | --- |
| Release (`data/taxonomy/explore/release/`) | 232 approved concepts | 295 (211 hierarchy, 84 related); 0 rejected statements |
| Candidate preview (git-ignored) | 2,525 (238 concepts, 2,287 records) | 7,140 (2,726 site, 2,652 tag, 1,457 candidate, 217 hierarchy, 85 related, 3 statement) |

The release build has no record nodes. A record enters a release only once it holds an approved tag, and no tag is approved yet.

## 5. Source provenance architecture

- **Sources** live in `data/taxonomy/sources.json` (91 sources). Each has id, kind, title, publisher, year, url, batch, file and `checked`. `checked` is the result of the repository's source check (`verify-sources.yml`), and a page that only opened does not count.
- **References.** Every concept, statement, tag and mapping carries `refs`: a list of `{sourceId, locator}`. A record tag's locator names the collection, the record id and the field its value sits at. Assignments also keep the quoted value.
- **Release and preview.** The release files carry only sources of approved concepts. The preview shows each source with its check result (the "source drill-down").
- **Content hashes.** Prompt 03 sidecars hold each record's `sourceHash`. A record that changes after its tag was approved is listed as stale and withheld (none so far, since nothing is approved).
- **Framework provisions** carry section, printed page and PDF page. They show only where the source check found their words.
- **Review.** `reviewRef` is a non-personal decision id and is null everywhere except the D-0013 concept approvals.

## 6. Existing confidence and uncertainty mechanisms

- Statement `certainty`: documented, inferred, uncertain or contested. Each statement also has `limitation`, `scope` and `period`.
- Tag `method`: direct or inferred. Inferred tags stay on a separate path, are not counted and are never public.
- Status on every object: draft, review, approved or retired.
- Coverage states per record: supported, partial, unresolved or unassessed.
- Eight analytical states for framework readings. In use: insufficient information (683), outside assessed scope (204) and sectoral guidance required (8).
- Search: definition-word matches come back separately as `uncertain`. Ambiguous terms are clarified or held out. Unknown terms are abstained.
- The electricity filter has three outcomes: matched, excluded, or uncertain for partial or unknown.

There is no numeric confidence score, probability or evidence-grade scale anywhere in the taxonomy.

## 7. Existing support for contextual applicability

- **Statements** carry free-text `scope` and `period` and a `jurisdiction` field. In the three draft statements, jurisdiction is null.
- **Settings and context** are vocabulary: T03 setting, T04 population, T10 timing and T16 context. They can be tags on records.
- **Framework mappings** carry `jurisdiction`, `frameworkVersion`, `conditions`, `evidenceRequired` and `current`.
- **External mappings** carry `validFrom` and `validTo`.
- **Site records** keep their own place fields, which the graph reaches through `site` edges.

There is no machine-readable applicability rule (for example climate zone × setting × population → applies or not). Applicability is free text plus co-occurring tags, and co-occurrence is never read as applicability.

## 8. Current support for causal relationships

- Predicates that read as causal: increasesExposureTo, contributesTo, exacerbates, reducesExposureTo, enables, requires and usesMechanism.
- Only 3 statements exist, all drafts, about one solution record: `studiedIn`, `usesMechanism CS-C-000097` and `reducesExposureTo CS-C-000010`.
- Every statement is directional ("direction: subject → object only"), non-transitive and tied to its sources. A broader concept never inherits a narrower concept's result.
- The second step through the graph is labelled "not evidence of A → C".

Not implemented:
- causal strength, effect size or sign beyond the predicate name
- confounding or mediation
- counterfactuals
- any chain inference

The site's vicious cycles (`data/core` LOOPS) are not yet expressed as taxonomy statements.

## 9. Existing contradiction and exception handling

- The `mayConflictWith` predicate exists. No statement uses it yet.
- Statement certainty can be `contested`.
- Each concept's `exclude` and `nearMiss` fields mark boundaries. `homonyms.json` names three multi-sense terms (trigger, protection, enabling), which search clarifies.
- The ICFT readings include `mayCreateMaladaptationRisk` and the state "potential significant harm". Official DNSH stays apart from Common Shade safeguards.
- One known cross-status conflict is handled by withholding: approved CS-C-000093 links to draft CS-C-000027, so the public view leaves the link out.

Not implemented:
- detecting two statements that disagree
- recording an exception to a general statement
- reconciling them

## 10. Quantitative parameter and unit handling

- **None in the taxonomy model.** Concepts in T02 (Air temperature, WBGT, UTCI and so on) name measures but carry no unit, value, threshold or range fields. No schema has a numeric parameter or unit property.
- **Quantities elsewhere** live in the site's own modules: `city-heat/heat-core.js` for WBGT and `wet-bulb-wall/wetbulb-core.js`. They are not linked to concepts.
- **The evaluation** handles numbers only as scores (hit@5 and the like).
- By design (repository rule), no safety threshold is offered or inferred.

## 11. Search and retrieval architecture

| Part | Implementation |
| --- | --- |
| Normalisation | NFKC, lower case, punctuation to spaces, whitespace collapsed, combining marks and scripts kept (`norm()` in `search-core.js`) |
| Postings | By script (Latn, Deva, Beng, Taml, Sinh, Thai, Arab, Other), then dimension, then token: `release/search/<script>/<dim>.json` |
| Matching order | id → preferred label → alias → controlled synonym (the solutions library's `SYN` dictionary, an editorial reading) → part of a label (rare words, ranked by IDF) → definition words, returned apart as uncertain |
| Ambiguity | A homonym alone or a "what does X mean" question gets clarify, with its senses selectable. Inside a longer question the senses are listed and held out. |
| Abstention | An unknown term or a script with no form → abstain as a gap. A guarantee, certification or eligibility request → abstain. |
| Broader concepts | Only with `explore: "broader"`, labelled "not a match". No silent widening. |
| Filters | AND across dimensions, OR within one, explicit exclusions. Electricity: "without electricity" only on the record's own words. An empty result gives a reset and named related searches. |
| Graph | Deterministic adjacency shards; one hop with reverse views labelled; deliberate second step capped at 25; repeated ids refused |
| Privacy | No fetch, no network, no query leaves the page |
| Public integration | **Not done.** The site's global search and the related-record panels are not wired, because integration is false and no tag is approved. The engine runs in the git-ignored preview only. |

## 12. India Climate Finance Taxonomy integration status

- **Framework registry:** `icft-2026-12` is current and passed the content check. `icft-draft-2025-05` is superseded.
- **Screening criteria:** 25 provisions in `screening-criteria/india-icft-2026-12.json`, each shown only where the source check found its words.
- **Economic activities:** 80 NIC 2008 and ISIC codes in `economic-activities/classifications.json`, as published.
- **Mappings:** 16 concept-to-framework readings, by relationship as in section 3.
- **Record readings:** 895 framework readings from Prompt 03. Of these, 683 are insufficient information, 204 outside assessed scope and 8 sectoral guidance required.
- `officialClassification` is null throughout. No tier is assigned, and no project is called aligned, eligible or compliant.
- **Pending (amendment 6.0A.1):** 4 draft concepts and 6 refinements await the owner. Decisions D-0014 to D-0021 are proposed.

## 13. Classification coverage and unresolved records

From `data/taxonomy/classification/coverage.json` (Prompt 03, unchanged in Prompt 04):

- 2,284 eligible records: 1,320 supported, 387 partial, 577 unresolved, 0 unassessed.
- 2,652 direct draft tags and 1,457 inferred candidates. None is approved.
- Every unresolved item, with its reason and next check, is in `classification/unresolved.json`.

Where coverage is thin:
- learning questions, STALLS and most knowledge-base records have no controlled fields
- the roles of 190 of the 389 organisations are not named
- Living Knowledge claims and evidence studies rest mostly on candidates
- the status of city ecosystem activities is ambiguous

## 14. Tests passed, failed and outstanding

| Check | Result |
| --- | --- |
| `node tools/taxonomy/test.js` | 171 passed, 0 failed. Section 13 is Prompt 04's: determinism, release safety, transitivity and inheritance fixtures, reverse view, caps, repeated ids, normalisation, matching order, ambiguity, gaps, filters, labels frozen. |
| `node tools/taxonomy/explore.js --check` | 37 files match a fresh build |
| `node tools/taxonomy/classify.js --check` | committed sidecars match a fresh run |
| `node tools/check-all.js --fast` | 72 pass, 6 pass with notes, 29 browser checks skipped (a partial run) |
| `npm run lint:editorial` | 1,008 files, no unapproved hits |
| Browser check of the preview (local Playwright script) | 19 of 19: no sideways scroll from 1440 to 360 px and at 200%, keyboard second step, back, deep link, tables without JavaScript, no external request |
| Kit progress | Gate 04 recorded as passed by `progress.cjs` (receipt outside the checkout); next step 05 |

**Development evaluation** (`data/taxonomy/evaluation/dev-run.json`):
- Scored with the kit's own scorer against labels frozen before search existed (sha256 `071a3971…`).
- Results: 75 of 100, hit@5 0.758, unsafe 0. The kit's target is 90, so this is a **fail**.
- The 25 misses are listed by group, script and dimension. Most are words the vocabulary does not hold.
- These labels were written in this project, so this is not independent validation.

**Outstanding:**
- Independent evaluation is pending. No assessor is named, so there are no independent labels and no blinded paraphrase set.
- The browser checks skipped in `--fast` were not rerun for this change, which touched no page.
- The aged `funding-review-ui` check stays as the owner decided.

## 15. Files containing the canonical schemas

- `data/schema/taxonomy/`:
  - concept, relationship, assignment, entity, source, mapping
  - framework, framework-mapping, economic-activity, screening-criterion, registry-entry
  - each as `*.schema.json`
- `data/schema/taxonomy/kit/`: the kit's own contracts (concept, relationship, assignment, mapping, translation, predicates), copied unchanged.
- `data/taxonomy/predicates.json`: the predicate signatures.
- `tools/taxonomy/lib.js`: `KINDS` (dimension to kind), `CONCEPT_ID`, `FORBIDDEN` words and `publicView()`.
- `tools/taxonomy/graph.js`: the edge kinds and statement shape.
- `tools/taxonomy/search-core.js`: the search result shape (`mode`, `reason`, `concepts`, `uncertain`, `ambiguous`, `broader`).

## 16. Latest commit and branch details

- Branch: `claude/eloquent-keller-v7ba0s`.
- `40a7f5b4`: Phase 6.0 Prompt 04: graph, search and evaluation over the taxonomy.
- `89e0438d`: Phase 6.0 Prompt 04: freeze development labels before search exists.
- `c1929fe5`: Phase 6.0 Prompt 03: content classification through reversible sidecars.
- `a7183864`: this report, on top of these; pushed to `origin/claude/eloquent-keller-v7ba0s` on 18 December 2026.

## 17. Remaining architectural limitations

1. **Nothing is approved below the concept level.** No tag, statement or mapping has a decision. Related records, release record nodes and public search therefore have nothing to stand on.
2. **Integration is off.** No page uses the taxonomy, and the site search and page panels are not wired.
3. **Statements are sparse:** 3 drafts, one subject, jurisdiction null. The site's cycles, levers and watch effects are not expressed as statements.
4. **No quantitative model.** There are no units, values, ranges or thresholds on concepts or statements.
5. **No causal model** beyond directional predicates: no strength, sign, confounding or chaining (chaining is deliberately refused).
6. **No contradiction detection or exception records.** `mayConflictWith` and `contested` exist but nothing reasons over them.
7. **Applicability is free text.** There is no structured rule linking place, climate, setting and population to a statement.
8. **Search is lexical.** Recall depends on aliases and the synonym dictionary. The development score (75) is below the target (90), mostly from missing vocabulary.
9. **Local-language coverage is thin:** a handful of Hindi, Marathi and Bangla aliases, not yet reviewed by speakers. Other scripts abstain.
10. **No independent validation.** All labels are the project's own.
11. **Some sources are unconfirmed.** UNDRR MH0501, ISO 7243, Climate Bonds and the W3C pages still need restaging through readable copies.
12. **Owner decisions pending:** D-0014 to D-0036 are proposed, plus the amendment's 4 drafts and 6 refinements and the CS-C-000093 link.
