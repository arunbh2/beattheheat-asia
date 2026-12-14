# Phase 5A handoff: the heat investment capabilities

Written for the Phase 5A homepage work. Phase 5.2 did not change the homepage. This file names what a visitor can now do, so a homepage entry can point at it without re-reading the code. The machine-readable copy is `/plan/investment/capabilities.json`, written by `tools/build-heat-investment.js` from `CAPS` in `tools/heat-investment-text.js`; if the two ever differ, the JSON is right.

## Five visitor questions

- A. **Who would struggle to use this investment?** Check who can use it: `/plan/investment/gender/`
- B. **What needs to keep working in my sector?** Open a sector workbook: `/plan/investment/sectors/`
- C. **Which option holds up when priorities change?** Compare options: `/plan/investment/compare/`
- D. **Can people act on a warning?** Review the warning chain: `/plan/investment/warnings/`
- E. **How will we know whether it helped?** Choose what to measure: `/plan/investment/indicators/`

Each question is also reachable through the opening of `/plan/investment/` ("What needs to keep working during extreme heat?") and its three quick questions: "Can people act on a warning?", "Who can change the design?", "Will the service hold up?".

## Capability manifest

| Id | Route | Question | Primary action | Output | Hub | Owns (in `cs-heat-assessment-v1`) | Reads |
|---|---|---|---|---|---|---|---|
| A | `/plan/investment/gender/` | Who would struggle to use this investment? | Check who can use it | Design changes to consider, each with who it affects, its evidence and who decides | act | assessment.domains, groups, periods, changes | bth-plan-v1 investChecks (read only) |
| B | `/plan/investment/sectors/` | What needs to keep working in my sector? | Open a sector workbook | A climate, sector and gender assessment for one service or livelihood | act | assessment.sectorData | bth-plan-v1 investChecks (read only) |
| C | `/plan/investment/compare/` | Which option holds up when priorities change? | Compare options | A comparison across eleven criteria, with conditions checked first and the tests that could change the order | fund | assessment.options, compare | sessionStorage cs-solution-shortlist-v1 (solution ids); assessment.changes (accepted) |
| D | `/plan/investment/warnings/` | Can people act on a warning? | Review the warning chain | The earliest open step from warning to protection, with roles, fallbacks and a draft action protocol | act | assessment.warning | bth-plan-v1 investChecks (read only) |
| E | `/plan/investment/indicators/` | How will we know whether it helped? | Choose what to measure | A small measurement plan with a baseline, owner, review date and what would change the design | evidence | assessment.indicators | assessment.sector |

Search aliases (each capability is found by these words in site search):

- A: gender assessment, gender responsive, who benefits, access barriers, time use, women workers, inclusion
- B: sector workbook, agriculture heat, water service heat, clinic heat, transport heat, energy heat, urban heat investment
- C: multi-criteria, mcda, compare options, prioritise investment, sensitivity, swing weights, option appraisal
- D: early warning, early action, heat alert, warning chain, action protocol, heat health warning
- E: indicators, monitoring, evaluation, MEL, measurement plan, results framework

## Where each is linked today

- /act/ (tier 2 in nav.json), /plan/ (each action's Check a heat investment: "Assess this investment further", `?action=<lever id>`), /solutions/ comparison ("Compare as investment options", `?solutions=<ids>`), /fund/ (beside the tasks), /heat-tools/ (after the workflows), /my/ (resumes the last page saved), site search and llms.txt.
- The address only ever carries the site's own ids (`action`, `sector`, `solutions`). Nothing a visitor types goes into a link.

## Constraints for a homepage entry

- The homepage byte budget and its six task labels stay as they are unless the owner decides otherwise.
- Never show a sample or prefilled assessment as an example; the brief rules out worked examples, demo data and impact claims.
- Usability testing with real participants is pending: say so if a homepage line describes the tool.

## Phase 5.25: the solutions library at scale

Phase 5.25 did not change the homepage either. What a visitor can now do in the solutions library, for a Phase 5A entry to point at:

| Question | Route | What the reader gets | Works without JavaScript |
|---|---|---|---|
| What are you trying to protect? | `/solutions/` | The landing: the question, shortcut chips, filters, the first 24 summaries and the A to Z list of every record | Yes: summaries and the A to Z list are in the HTML |
| What exactly is this measure, and what is the evidence? | `/solutions/<id>/` | One record: its card, sources, limits and "Can people actually use this?" where assessed | Yes |
| What is in the library, page by page? | `/solutions/all/` and `/solutions/all/<n>/` | A crawlable directory, 24 a page, with previous and next links | Yes |
| Which measures can sit side by side in a school? | `/solutions/together/#schools` | Measures grouped by what each does in one setting, labelled an editorial reading, never counted, and not tested as a package | Yes |
| Which options does the evidence for my city point to? | `/solutions/?city=<id>` | The city view from Phase 3 (unchanged) | Summaries show; the city filter needs the script |

Notes for a homepage entry:

- Counts come from `data/site/counts.json` (`solutions`), never typed. The figure includes only records whose sources passed the source check; batches waiting for the check are not counted anywhere.
- Old addresses keep working: `/solutions/#<id>` has a real anchor in the A to Z list and the script sends it on to `/solutions/<id>/`, keeping `?city=` and `?loop=`; `#<id>-use` anchors remain for the October records.
- The landing loads `/solutions/index.json` only when a reader searches or filters, and `/solutions/equity.json` only for the equity filter. Budgets and the 650 and 1,000 record fixtures are in `tools/check-solutions-scale.js`.
- Pathways live in `tools/solution-pathways.js`. Schools come first; a new setting is one entry there, and the check fails if it names a record the library does not publish.

## Phase 5.3: the funding case review

Phase 5.3 did not change the homepage and added no sixth capability. The review is an optional part of the existing assessment:

| Question | Route | What the reader gets | Works without JavaScript |
|---|---|---|---|
| What will this money change? | `/plan/investment/review/` | Three questions, the heat case, whether the service keeps working through the heat, the impact claim, the costs traced to heat protection, a budget meeting, harms, actions and who needs to agree | The questions and blank worksheets print; entering answers needs the script |
| The funding case, on one page | `/plan/investment/note/#funding-case` | Built from the review, with annexes | The blank state only |

For a later homepage entry (Phase 5A.1), see `docs/phase-5a1-recommendations.md`. The capability registry (`capabilities.json`, five entries) is unchanged, so the homepage's routes lede and task count do not move.
