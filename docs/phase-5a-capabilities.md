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
