# Phase 6.0, Prompt 05: completion report

Built under the Prompt 05 execution authorisation and amendment. Branch `claude/eloquent-keller-v7ba0s`. Gates 01 to 04, the 6.0A.1 amendment and Prompt 04A are unchanged. **Nothing is published, nothing is approved and `integration` stays `false`.** This report keeps three things apart throughout: engineering (built and tested here), content approval (only the owner can give it) and scientific validation (needs an independent assessor, not yet named).

## The decision that matters most

**Whether to adopt the proportionate review mechanism (D-0044).** The workbench lists 142 items waiting on a person. Under the current rule each needs its own recorded decision. The proposal: low-risk items approved as a batch after a sample of at least five that includes every control; medium risk by group; high risk (finance readings, rules, withheld links, anything that changes an approved concept) item by item. Until the owner approves it, the existing rule stands, and the workbench writes nothing.

| Category | Outcome | What it rests on |
| --- | --- | --- |
| Engineering | **Passed** | 391 taxonomy tests, every `--check` matches, 320 browser assertions, full site checks (section 12) |
| Search | **Below target, unchanged** | Development 87 (target 90), adversarial 26 of 26, no regressions |
| Content readiness | **Pending human review** | Release mode shows 232 approved concepts and nothing else; every statement, tag, companion, rule and mapping is still a draft |
| Independent validation | **Blocked** | No assessor named; no reader has tested the experiences |
| Publication | **Not started, by design** | Preview is git-ignored and off Pages; a scan of what Pages serves finds nothing from it |

## 1. Actual functionality

Four experiences and a workbench, each working in a browser with no network request and no new dependency.

- **A. Heat Taxonomy Explorer.** Search the approved vocabulary (alphabetic, aliases, ambiguity said, the money sense of a word read apart); seven ways in (person, place, hazard, intervention, institution, money, outcome); a page per facet as a tree; a permanent page per term answering the eleven questions (two open, nine folded; an unanswered question says "Not yet documented in reviewed content"); connections one step at a time as a strip and as a list, with a capped second step and a note that a two-step path is not a cause; details with aliases, translated names marked unreviewed, version, decision, sources, reserved address, a corrections link. Works without JavaScript.
- **B. Classify Your Project.** Name and description, or "Use the example". Exact suggestions show the triggering words and can be accepted, changed or rejected; possible terms from a shared word are kept apart and labelled not a match (D-0046). Twelve fields, three open. People, circumstances and place are never proposed. Measured results need a source and stay apart from intended ones. "What might we be overlooking?". Evidence and information gaps per chosen term. JSON, CSV (formula-safe), print, import with validation, clear. Nothing is kept unless the reader ticks Keep.
- **C. Heat Resilience Finance Taxonomy.** "Does this investment protect people from heat?": ten questions with reason, evidence, basis, source, scope and next step; a pathway; two harms; money kind by kind, never added. The result reads contribution and assurance with reasons, concerns first, with no verdict, rating, tier or eligibility. India's Climate Finance Taxonomy is read beside it in six separate sections (official words with section and page, Common Shade's interpretation, the reader's assumptions, unresolved criteria, potential significant harm, additional safeguards) plus NIC-2025 and ISIC Rev 5 code search. Links to Assess a heat investment and the Heat Finance Lab; their calculators are not copied.
- **D. Evidence and Financing Gap Explorer.** Two facets side by side, a filter by a third, narrower terms on or off; seven states (records found, not yet assessed, incomplete coverage, insufficient evidence, documented absence, not applicable, no records found) with the denominator and collections read; every cell opens its records; rows alphabetical; the share link holds filters only.
- **Owner review workbench.** 142 items in 9 groups, each with a plain explanation, source, proposed change, why, what approval and rejection would each do, what stays uncertain and a priority; filters by risk, collection and kind; a private worksheet (CSV or JSON) that says it is not an approval record.

## 2. Architecture and files

| Layer | Files |
| --- | --- |
| Search | `tools/taxonomy/search-core.js` (0.5.0), `explore.js`, `retrieval.js` |
| Shared cores (no data) | `tools/taxonomy/experience/words.js`, `walk-core.js`, `explain-core.js`, `classify-core.js`, `finance-core.js`, `gaps-core.js` |
| Page script | `tools/taxonomy/experience/ui.js` (one IIFE, reads `window.TXP`) |
| Preview builder | `tools/taxonomy/preview-05.js` → `research/taxonomy-preview/p05/` (git-ignored) |
| Fictional examples | `data/taxonomy/preview/synthetic-05.json` (under `data/taxonomy`, off Pages) |
| Tests | `tools/taxonomy/test.js` sections 18 and 19; `tools/check-taxonomy-preview-ui.js` (in `tools/checks.js`, browser) |
| Records | D-0044 to D-0047 in `research/2026-12/heat-taxonomy/decision-log.csv` and `docs/architecture/TAXONOMY-DECISION-LOG.md`; `docs/architecture/TAXONOMY-IMPLEMENTATION-STATUS.md` |

The builder refuses to run while `integration` is anything but `false`, refuses a non-approved concept in either mode and refuses a fictional record tagged with a non-approved concept. `tools/taxonomy/migrate.js` lists the new check beside `check-taxonomy.js` as a check, not a site builder.

## 3. Preview instructions

```
node tools/taxonomy/preview-05.js
python3 -m http.server 8765 --bind 127.0.0.1      # from the repository root
open http://127.0.0.1:8765/research/taxonomy-preview/p05/index.html
```

The index links the release-equivalent preview, the development preview, the workbench and the Prompt 04 candidate preview (`../explore/`). Each page carries a band saying which mode it is in.

## 4. Screenshots

Kept outside the checkout, in `/home/user/beattheheat-asia.phase6-state/05/`:
- `screens/`: each experience at 1440 and 390 (16)
- `journeys/`: one per journey (8)
- `smoke/`: 26 earlier captures

## 5. Search before and after

| Run | 04A | 05 |
| --- | --- | --- |
| Development (frozen labels, provisional) | 87 (83 of 95, hit@5 0.874) | 87, identical; no gains, no regressions, no top-five change |
| Adversarial | 25 of 26 | 26 of 26 |
| Draft proposals applied (candidate only) | 93 | 93 |
| Independent | not available | not available |

Remaining misses: Q006, Q031, Q033, Q044, Q049, Q054, Q056, Q062, Q064, Q068, Q075, Q083, Q096. A05 was fixed by a general rule (D-0047), not an override. Two cautions: A05 is no longer blind, and the section 18 probes were written after the fix. Journey 7 shows a remaining weakness: "physical climate risk exposure of a loan book" still lists "Heat-exposed workers" among money terms.

## 6. Adversarial results

26 of 26 pass, including the financial and physical exposure pair. Section 18 adds probes for the qualified sense in both directions.

## 7. Classification and evidence coverage

2,284 eligible records: 1,320 supported, 387 partial, 577 unresolved, 0 unassessed (all drafts). In release mode every record reads "not yet assessed" because no record tag is approved; the gaps explorer says so and shows 34 of 34 collections read. 18 draft statements across 5 investigations and 11 gaps; none shows in release mode. The development mode shows 6 fictional statements and refuses the seventh for missing limitations.

## 8. Financial taxonomy

Release mode shows India's framework metadata, its official words with section, printed page and PDF page (48 passages), and 80 activity codes, with no mapping, no tier and `officialClassification` null. The 16 readings against the framework stay in the workbench. No eligibility, certification or advice anywhere; a check refuses those words in the result.

## 9. Reasoning readiness

The eleven questions are wired for every approved concept. In release mode only "What is it?" and parts of "How does it work?" have content, from the approved definitions; the rest say "Not yet documented in reviewed content". No rule ran against a real record; the 20 draft rules run only on the fixtures from Prompt 04A.

## 10. Approval dependencies

| To show in release mode | Needs |
| --- | --- |
| Records on term pages, real gaps | Record tags: the batch of 25, then the rest (D-0044 once decided) |
| Evidence answers | The 18 statements and their 17 companions |
| ICFT readings | The 16 framework readings and D-0014 to D-0020, D-0029 |
| Better search | Aliases P-A01 to P-A09 (each changes a concept hash, so D-0013 needs a successor) |
| Reasoning | The 20 rules, with a reviewer's reading |
| Withheld link | CS-C-000093 → CS-C-000027 |
| Proposals | D-0014 to D-0047 |

## 11. Workbench instructions

Open `workbench/index.html` in the preview. Filter by risk, collection or kind. For each item choose a reading (not read, agree, disagree, unsure) and add a note. Tick "Keep my notes" to keep them in this browser; download the worksheet to send. A worksheet is a record of reading; decisions are still recorded by the owner in the decision log, as now.

## 12. Tests passed, failed and skipped

See the results section at the end.

## 13. Usability limitations

- No reader has used it; the eight journeys are scripted, not tested with people.
- Release mode is thin by design: the nine evidence questions say not documented until content is approved.
- Possible terms can be noisy (the word "community" offers many terms); the reader filters them.
- The gaps table at 390px scrolls inside its own frame, with 28 columns that all read "not yet assessed" in release mode.
- Translations are unreviewed and shown as such.

## 14. Publication readiness

Not ready, by design. Publishing needs the owner's decisions, an independent evaluation, reader testing and a public route decision under the specification's `/evidence/heat-taxonomy/`. No public file, search entry, sitemap, llms file, export or API bundle carries preview material, and the browser check scans for it.

## 15. Commit and branch

Branch `claude/eloquent-keller-v7ba0s`. Commits for Prompt 05 are listed in the results section.

## 16. Readiness for Prompt 06

Engineering for Prompt 06 can start once the owner gives the go-ahead, but its substance waits on the owner's decisions, an independent assessor and reader testing. Integration stays off.

## The eight journeys

Each records start, actions, what was expected, what happened, evidence, limits and what it waits on. Full records: `/home/user/beattheheat-asia.phase6-state/05/journeys/journeys.json`.

| # | Who | Result | Waits on |
| --- | --- | --- | --- |
| 1 | Municipal officer, shaded markets | No exact term; possible terms from municipality, shaded, water, markets; overlooked questions shown | Record tags for markets |
| 2 | Foundation, passive cooling in schools | School and childcare, Cool roof, Cooling equipment, Cooling place | Tags; statements |
| 3 | Development bank, adaptation investment | Contribution and assurance read with reasons; official words shown; no mapping | ICFT readings; finance decisions |
| 4 | Researcher, women informal workers | Release: 2,284 records, 0 reviewed, every cell not yet assessed; development shows all states | Record tags |
| 5 | Humanitarian, early warning | Heat early warning service, Information and warning, Anticipatory action, Enable early action | Warning statements |
| 6 | NGO, proposal | Older persons, Persons with disabilities, Heatwave from the reader's own words; JSON saved | None to use |
| 7 | Financial institution, physical climate risk | Money terms first, but "Heat-exposed workers" still appears | Aliases; independent evaluation |
| 8 | Too little information | No exact term; one possible term from "heat"; overlooked questions shown | None |

## Results

Checks run on 19 December 2026, in two parts: the first run stopped at the shell's time limit during the contrast check, and the second run covered every check that had not yet run. Together they cover the whole list in `tools/checks.js`.

| Check | Result |
| --- | --- |
| Taxonomy tests (`tools/taxonomy/test.js`) | 391 passed, 0 failed |
| Taxonomy preview in a browser (`taxonomy-preview-ui`) | 320 passed, 0 failed |
| Six `--check` modes (classify, explore, retrieval, evidence, companion, rules) | all match |
| `migrate --dry-run` | no readers |
| Editorial lint | 1,008 files, 0 hits |
| Every other check in check-all | pass (design-ui passes with notes) |
| `funding-review-ui` | fails: "APCRDA listing at 1440: the action is not 'View procurement notice'". This is the known failure in an older listing, left as it is on the owner's instruction; it is not caused by this work. |
| Skipped | none in the combined runs |

Search evaluations, reported separately: development 87 (unchanged from 04A), adversarial 26/26, proposals 93, independent evaluation not available (A05 is no longer blind).

## Commits

| Commit | What |
| --- | --- |
| 0d5f4b52 | Search 0.5.0: the money sense of a cross-cutting word read apart |
| a773a4e5 | Experience cores: walk, explain, classify, finance screen and gaps |
| ce6fef65 | Preview: four experiences in release and development modes, and the review workbench |
| dafed4ee | Browser check at six sizes, leak scan, aligned choices |
| c0277698 | Rebuild: dates and the opportunities search entry |
| b82e3f02 | Decisions D-0044 to D-0047 proposed, status, this report |
