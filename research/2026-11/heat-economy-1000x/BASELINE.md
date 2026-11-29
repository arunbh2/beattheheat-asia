# The heat economy, 1000x: Phase 0 baseline

29 November 2026. Phase 0 of `briefs/heat-economy-1000x-prompt.md`: an inventory of the economic content Common Shade already holds, read from the built Markdown twins and the data blocks by `audit.js` (results in `audit.json`). No new claims. Figures below are counts of what the site holds, from the audit run, not evidence about heat.

## 1. Where economic content lives

22 pages carry economic content. The audit read each page's `index.md` twin.

| Page | Builder | Figures found in text |
|---|---|---|
| `/heat-economy/` (hub) | `tools/build-economy.js` | 35 |
| `/heat-economy/flows/` | `build-economy.js` | 3 |
| `/heat-economy/conditions/` | `build-economy.js` | 18 |
| `/heat-economy/businesses/` | `build-economy.js` | 72 |
| `/heat-economy/opportunities/` | `build-economy.js` | 40 |
| `/heat-economy/money/`, plus `opportunities/` and `careers/` | `tools/build-funding.js` | 152, 16, 31 |
| `/paying-for-protection/` | `build-static.js` (FINANCE) | 13 |
| `/paying-when-heat-strikes/` | its own builder | 145 |
| `/social-protection/` | `tools/build-social-protection.js` | 135 |
| `/rest-without-losing-income/`, `/home-is-also-the-workplace/`, `/care-through-heat/` | `tools/build-health-equity.js` | 11, 7, 10 |
| `/factory-heat/`, `/market-heat/`, `/cotton-and-heat/` | the playbook builders | 92, 50, 149 |
| `/cooling-options/` | `build-static.js` (COOL_* blocks) | 170 |
| `/worked-plans/` | `build-static.js` | 16 |
| `/finance/`, `/fund/`, `/who-holds-it/` | hub and short pages | 1, 0, 0 |

A "figure" here is any money amount, percentage or work-time figure in a line. The audit matched 1,166 such figures; 392 of them carry a currency. 803 lines with a figure show no year in the same line. That is a prompt to check frames, not proof that a frame is missing: many pages give the year in a source line nearby.

Data blocks with economic content:
- **`LOOP_STAKES`:** one figure per vicious cycle, 20 in all. The kinds of figure are mixed, among them:
  - money (US$1.78 billion, Bangladesh)
  - energy (14 TWh)
  - water (109 km³)
  - counts of people
  - percentages
  - a comparison of counts (48,385 vs 185)

  Each has a source and a place.
- **`FINANCE`:** how protection is paid for, with 5 needs, 3 triggers, 6 survival tests, 3 cases and lenders. It feeds `/paying-for-protection/`.
- **`COOL_FX`:** one exchange rate, 95 Indian rupees to the US dollar ("mid-2026", one cited source). It shows rupee costs in dollars on `/cooling-options/`, the printable sheets and 10 solution records.
- **`COOL_REGION`:** 4 prices from elsewhere in the region.
- **`PLAN_PAYERS`:** 8 payer options for the plan workbook. "Not decided yet" is always allowed.
- **`CITY_PROFILES`:** a checked cost figure for 1 city of 22 (Bangkok, through its "reactive" loop). The other 21 read "No checked estimate found yet".

## 2. The solutions library's economic fields

131 solution records sit in `research/2026-10/*_solutions.json`.

| Field | Records with it | Note |
|---|---|---|
| `cost` | 131 | Structured as upfront, running and upkeep, with currency, year and USD |
| `cost.upfront` with a value | 9 | |
| `cost.running` with a value | 2 | |
| `cost.upkeep` with a value | 0 | |
| `cost` with a year | 10 | |
| `cost` converted to USD | 10 | |
| `who_acts`, `who_pays` | 131 | Text with sources. Payers are worded as possible ("no commitment inferred") |
| `lifespan_and_upkeep` | 131 | Text. Service life is often "not verified" |
| `affordability_for_poorest`, `energy`, `cooling_trap` | 37 | |
| Decides, maintains, benefits as fields | 0 | Upkeep text covers who maintains in part |

Reading: the model has places for a full cost structure but few figures. The running and maintenance costs that decide whether protection lasts are nearly empty. This is the largest single gap for Phase 3 (who pays, and the maintenance orphan register).

## 3. Channel coverage

The audit tested each figure's line for words naming a channel and a covered country. The grid is approximate: a line can mention a word without being about that channel. Counts are figures in lines, not records.

| Channel | India | Bangladesh | Pakistan | Nepal | Sri Lanka | Indonesia | Philippines | Thailand | Viet Nam | Malaysia | Singapore | Cambodia |
|---|---|---|---|---|---|---|---|---|---|---|---|---|
| Work and earnings | 12 | 4 | 3 | 1 | 0 | 1 | 1 | 1 | 0 | 0 | 1 | 0 |
| Health and care | 29 | 3 | 0 | 0 | 0 | 0 | 0 | 4 | 1 | 0 | 9 | 0 |
| Household budgets | 1 | 2 | 0 | 0 | 0 | 1 | 1 | 2 | 0 | 0 | 0 | 0 |
| Energy | 2 | 0 | 0 | 0 | 0 | 0 | 0 | 0 | 0 | 0 | 0 | 0 |
| Water | 37 | 0 | 0 | 0 | 0 | 1 | 0 | 1 | 1 | 0 | 0 | 0 |
| Food and farming | 11 | 0 | 2 | 0 | 0 | 0 | 0 | 4 | 1 | 0 | 0 | 0 |
| Firms and value chains | 1 | 0 | 1 | 0 | 0 | 0 | 0 | 1 | 0 | 0 | 0 | 3 |
| Markets and vending | 12 | 0 | 0 | 0 | 0 | 0 | 1 | 1 | 0 | 0 | 0 | 0 |
| Infrastructure | 6 | 0 | 0 | 0 | 0 | 1 | 0 | 0 | 0 | 0 | 0 | 0 |
| Public finance | 7 | 0 | 0 | 0 | 0 | 0 | 0 | 0 | 0 | 0 | 0 | 0 |
| Finance and insurance | 3 | 0 | 1 | 0 | 0 | 4 | 7 | 2 | 0 | 0 | 0 | 0 |
| Macro and mobility | 0 | 0 | 0 | 0 | 0 | 0 | 0 | 0 | 0 | 0 | 0 | 0 |
| The protection economy | 0 | 0 | 0 | 0 | 0 | 0 | 0 | 0 | 0 | 0 | 0 | 0 |

**What the grid shows:**
- **India dominates** most channels.
- **Thin everywhere:** household budgets, energy, public finance, and macro and mobility have few figures in any country.
- **Outside India:** Sri Lanka, Malaysia and Viet Nam have almost no economic figures.
- **Visible in another form:** the protection economy exists on the site as a business directory (91 businesses, 13 kinds), not as figures. Its zero describes the matcher, not the site.

## 4. Figures repeated across pages

| Figure | Pages | Reading |
|---|---|---|
| USD 75 million | money; open calls | The same IUCN and UNEP call, from one record. Consistent |
| US$2 million | paying for protection; paying when heat strikes | The same payout to Lao PDR. One page said "six days after the figures were finalised", the other "6 business days after receipt". Fixed in this pass: `FINANCE` now reads "six business days after the government's impact figures were received", as the source states |
| S$21 | social protection; worked plans; who is at risk; a week in the heat | The same Singapore estimate, worded two ways. The source (NUS Project HeatSafe, read by the social protection batch) says reduced productivity "translates into a median income loss of S$21 per worker", an estimate. Three blocks said the study "found each hot day cost" S$21; the social protection record says it "is not observed wage loss". Fixed in this pass: `AT_RISK`, `WORKED_EXAMPLES` and `HEAT_WEEK` now say the study "estimated that reduced productivity on each hot day meant a median S$21 in lost income per worker" |
| Percentages repeated across pages (16) | various | Coincidental values on different subjects; none is a conflicting figure |

## 5. Inconsistencies and issues found

1. **Currency conversion.** The brief (section 2, item 4) says Common Shade does no currency conversion without the owner's approval. The site already converts rupees to dollars with `COOL_FX` (one rate, mid-2026, one source) on `/cooling-options/`, the printable sheets and 10 solution records. It is kept as it is; whether to keep, date-stamp per figure or retire it is an owner decision (brief section 13).
2. **Research markers in page text.** `/social-protection/` shows the coding label "INFERRED:" in capitals 31 times, for example "INFERRED: resources could help meet hot-season household costs; heat outcomes were not evaluated." The meaning is right, since it marks an inference. A reader-facing label in the house style ("Common Shade's inference") would serve better. Left for the phase that touches that builder.
3. **One figure, two wordings:** the Lao PDR payout and the Singapore S$21 estimate (section 4), both fixed in this pass. Neither changes a number; each restores the source's own frame (business days; an estimate from lost productivity). The pattern shows why Phase 1 makes one record per figure.
4. **No running costs.** Plans and solutions name capital costs far more often than recurring ones. This matches `research/2026-11/heat-plan-running-costs/` ("plans name costs and potential funders, but not budgets that recur each season").
5. **Role ledger incomplete.** `who_pays` exists on all 131 solutions, but decides, maintains and benefits are not separate fields. The playbooks (factory, market, cotton) and Living Knowledge have their own role fields (Living Knowledge's `who`: decides, pays, maintains, benefits). One shared shape across all four is Phase 3 work.
6. **City costs.** 21 of 22 city pages read "No checked estimate found yet" under "What heat costs here". The rule is honest; the gap is large.

## 6. What to fix first (Phase 1 entry list)

1. Move figures used on more than one page (the Lao PDR payout, the S$21 estimate) into single records that every page reads, so their wording cannot drift again.
2. Build the shared model (`data/heat-economy/`, `tools/heat-economy.js`) so the 20 `LOOP_STAKES` figures, `FINANCE` cases, solution costs and playbook roles can be read through one validator. That validator enforces the brief's frame rules (section 2) on new records first, then on existing ones as each is touched.
3. Do not rewrite existing figures in this pass; record their frames as they are read.
4. Ask the owner about `COOL_FX` before any new conversion.

## 7. Files

- `research/2026-11/heat-economy-1000x/audit.js`, the inventory script (rerun with `node research/2026-11/heat-economy-1000x/audit.js`)
- `research/2026-11/heat-economy-1000x/audit.json`, its output: every figure with page, line and text; blocks; solution fields; the channel grid; repeated figures
