# Four playbooks and the funding case review: crosswalk

For maintainers. Batch `data/inbox/2026-12-investment-review/` (staged by `stage.js` from `terms.js`, checked with `verify-sources.yml`, `month: 2026-12-investment-review`). A page cites a playbook only once `found()` confirms the terms named here. The PDFs, checklists, graphics, logos, worked examples and company names are not published or copied. People named in acknowledgements are not named anywhere.

All four are written for investors or corporate finance teams. Using them for public budgets, grants, company giving (CSR), schools and community organisations is Common Shade's adaptation, and the review says so.

| Source | Page | Idea | Terms (`terms.js`) | Use in the review | Limitation | Existing feature | What changed | Test |
|---|---|---|---|---|---|---|---|---|
| Climate Investment Playbook (BII, June 2024) | pp. 5-6 | Scope: private equity and venture capital, also debt | `cip.scope` | Method row; adaptation labelled | Not written for public budgets | Method page | New row | 09.6 gate |
| | p. 19 | Five dimensions of impact | `cip.dims` | The five questions about the change (05), written as an interview | Checklist not reproduced | Gender review (A) asks who can use it | "Who experiences it" reuses A, adds "who may be left out" | Synthesis renders only entered clauses |
| | p. 20 | Proportion of an investment; turnover kept apart | `cip.proportion`, `cip.turnover` | Documented share of the entered budget (06); turnover in its own fold | Not a climate finance classification | None | `traceCosts` | 09.2, 09.3 |
| | pp. 22-24 | Contribution and enabling others to adapt; impact risk | `cip.contribution`, `cip.enable`, `cip.risk` | "What this support adds"; enabling versus own operations on each claim | Contribution is not attribution | Comparison (C) | Claims carry `kind` | 09B.1 |
| | p. 16 | Gender | `cip.gender` | Reference to A | | A | None | |
| ARIC PCR Playbook (UNEP FI, BII Plus, October 2024) | p. 4 | Corporate finance; physical risk only | `aric.scope` | Bounded screen for heat, labelled not climate due diligence | No transition risk | None | Limits text | Method row |
| | p. 6 | Hazard, exposure and vulnerability | `aric.equation` | Asked separately; never multiplied | A framework, not a loss model | Sector workbooks (B) keep them apart | None to B | `routeRisk` uses no score |
| | pp. 7, 10-13 | Four steps; proportionate rating | `aric.steps`, `aric.proportion` | Quick check, then detail; routing to Verify locally, Review in depth, Monitor | Rating bands not used | None | `routeRisk` | 05A Monitor cases |
| | p. 15 | Distributed assets | `aric.distributed` | Sites assessed and not assessed; high-consequence exception | A sample is not coverage | None | `boundaryFlags` | 09A.8 |
| | pp. 16-17 | Adaptation action plan; soft measures; monitoring | `aric.plan`, `aric.soft`, `aric.monitor` | Action plan with statuses; drills and events | | Warning to action (D) | Actions need their records | 09A.7, 09B.8 |
| Climate Impact Investing IMM Playbook (Prime Coalition for Climate SMILE, updated 27 February 2026) | p. 8 | Impact objectives | `imm.scope` | Claims | Much is about emissions | Indicators (E) | Claims link to E by name | |
| | p. 27 | Harm; enabling or adapted; outputs or outcomes | `imm.harm`, `imm.enabling` | Harms (07); output-only claims named | | E | `claimRead.outputOnly` | 09B.1 |
| | p. 22 | Ex ante and ex post; counterfactual | `imm.lookback`, `imm.counterfactual` | Expected and observed kept apart | No avoided-emissions formula applied to heat | E | `claimChange` like with like | 09B.2, 09B.3 |
| CFO Playbook for Resilience Capital (WEF with KPMG, November 2026) | p. 6 | Mandate to funding ladder; a risk owner | `wef.ladder`, `wef.owner` | Prepare for the budget meeting (06B) | Corporate framework | Note's next action | New section | Method row |
| | pp. 17-18 | When losses start | `wef.timing` | Timing questions | No loss, discount rate or return | None | `timingFlags` | 09B.5 |
| | p. 20 | Traits that narrow funding | `wef.traits` | Five yes, no, uncertain questions; at most two conversations | Not an eligibility finding | /fund/ routes | `fundingTalks` | 09B.6, 09B.7 |
| | pp. 24-25, 29 | Where the cost lands; dependencies beyond the fence | `wef.lands`, `wef.fenceline` | Accounting left to the finance team; "Who needs to agree?" | | Plan funding reviews | Snapshot copy only, never "financed" | 09B.8 |

## No duplicate tools

The review uses the assessment's own store, bar, import, export, delete and note. It does not repeat the comparison (C): routing never changes weights (test 09A.4). It reads the plan's funding reviews as a dated snapshot and never writes the plan. It adds no capability to `capabilities.json`.
