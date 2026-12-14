# Heat investment assessment: milestone log

Resume from the last open milestone. Each entry records what was done, where, and what is next.

## Baseline (14 December 2026)

- Branch `claude/eloquent-keller-v7ba0s` and `main` at `4276c229` (PR 519 merged). No workflow running.
- Node 22.23.5; `npm run build` = `node tools/build-static.js`; `npm run check` = `node tools/check-all.js`; `npm run lint:editorial`.
- Earlier work this builds on: "Check a heat investment" on /plan/ (`plan/invest-check.js`, `plan.investChecks` in
  `bth-plan-v1`), the institutional batch `2026-12-institutional-heat` (the three ADB documents checked, terms found).

## Capability inventory

| Area | Exists | Decision |
|---|---|---|
| Plan model | `bth-plan-v1` via `script.js` `normalisePlan` (keeps unknown keys), `plan-state.js` read-only classifier, `window.CS_PLAN` | Not extended with the assessment: any non-empty field there makes `plan-state` report work, so an unlinked assessment would create a phantom plan. The assessment gets its own store and links to plan action ids. |
| Quick check | `plan.investChecks` (one per action: keep, chain, design, hold, sector) | Stays the single owner of those answers. The assessment reads it for a linked action and never copies it. |
| Solution shortlist | `cs-solution-shortlist-v1` in sessionStorage (ids, scope) | Read-only handoff: compare opens with the shortlist's ids; it is never written by the assessment. |
| Funding comparison | `cs-funding-compare-v1` (funding terms) | Different question (terms of funders). Not touched. /fund/ links to cost obligations of an option. |
| Funding reviews | `plan.fundingReviews` | Not touched. The note says a programme review is not a funding commitment. |
| Equity check | `plan.equity` (WHO check and Common Shade's supplementary check) | Untouched and separately attributed. Gender module links to it, never copies answers. |
| National workbook | `cs-national-workbook`, shown on /my/ by presence | Pattern followed for /my/: presence and next open task, read-only. |
| /my/ | `my/core.js`, `my/my.js` list of stores | Adds `cs-heat-assessment-v1` to the store list, deletion list and storage listener. |
| City risk guide | `/heat-risk-assessment/` | Not renamed; linked from the climate part of each workbook. |
| Comparing | solutions comparison (/solutions/), funding terms (/opportunities/), investment options (new /plan/investment/compare/) | Three different questions, labelled as such. |

Exclusions (by design): no worked assessments, sample cases, demo data, prefilled answers, invented baselines, named
institutions, scores for gender, or ranking of the solutions library.

## Milestones

- [x] M0 baseline and inventory (this file)
- [x] M1 method sources staged (`stage.js`, batch `2026-12-heat-investment`) and checked. Two did not open on GitHub's runners (UNDRR's checklist, Practical Action's Missing Voices); their method rows show as Common Shade's design choices until a later run confirms them. Green Book: "additive" and "preference independence" not found, so no row rests on them.
- [x] M2 core engine (`plan/investment/core.js`), definitions (`tools/heat-investment-text.js`), oracle check
- [x] M3 routes, pages, page script, print, note, storage (14 pages; `cs-heat-assessment-v1`; resume through `last`)
- [x] M4 integration: /plan/, /solutions/, /fund/, /act/, /heat-tools/, /my/, search, capability manifest, Phase 5A file
- [ ] M5 checks, browser and print, PR, merge, production

## Results (14 December 2026)

- Fast check `tools/check-heat-investment.js`: all cases pass, including the C7 oracle (64 and 66; 65.7143 and 64.2857; switch at 66.67 raw, 62.5 points; the range [58, 70]; the reversed anchor 75).
- Browser check `tools/check-heat-investment-ui.js`: 14 routes at 390, 1440, 320, 768 and 1024, flows, print, no JavaScript.
- Two builds in a row give identical output.
- Usability testing with real participants: pending. No one outside the build has used the pages yet.
