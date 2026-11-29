# The heat economy, 1000x: the brief for following heat's costs and paying for protection

Written 29 November 2026, as a prompt Common Shade's maintainer (human or AI) gives itself. It covers how heat moves through economies in South and Southeast Asia: where its costs land, who carries them, what protection costs, who pays for it, and why protection that works on paper so often fails in practice.

## How to use this file

- Read it in full before starting. Then work phase by phase, one pull request per phase or research wave, in the repository's normal cycle: research, stage, `verify-sources.yml`, gate, build, `node tools/check-all.js`, PR, merge, Growing entry.
- These instructions authorise research, implementation and verification. They do not authorise contacting people or organisations, paying for anything, collecting new data from people, or deploying without the owner's approval. The owner may grant standing approval to merge (as for Living Knowledge, November 2026); record it in section 13 when given.
- CLAUDE.md overrides this file wherever they differ. Record every difference in the final report.
- Before acting on any number in this file, check it. This brief deliberately contains no statistics.

## 0. The mission, translated for this work

Common Shade exists to help humanity adapt to and survive climate change while protecting health, dignity, livelihoods and the conditions for a liveable future. Extreme heat is the organising focus because it connects health, housing, work, food, water, energy, care, inequality and institutional capacity.

For the economics of heat, that mission becomes seven questions. Every page, record and tool this brief produces answers at least one of them, and says which:

| The mission's question | What it means in economic terms |
|---|---|
| What is changing? | Which costs heat creates or raises, in which channels, at what time scale, and how projections change them |
| Who is exposed, and why? | Where costs land first and where they land last (incidence), and the conditions that pass costs down: informality, piece rates, tenancy, debt, gender, caste, migration status |
| What can reduce harm? | Protections and their full cost structure: what it takes to build, run and maintain each, and what evidence exists for what they prevent |
| What makes protection usable? | The economic conditions of use: pay that continues during rest, affordable energy, a toilet within reach, tenure, time free from care work |
| Who decides, acts, pays and maintains? | The ledger of roles for every protection, including who benefits, and where those roles do not line up |
| Where are existing responses insufficient? | Gaps between costs and money: recurring budgets missing, harms that trigger no payment, protections nobody is paid to maintain |
| What do we learn or change next? | Decisions that need evidence, evaluations not yet done, and the instruments that could close a gap |

### The question beneath the request

"Enhance the economic aspects 1000x" does not mean more pages of figures. The real question is: **why does protection from heat, which so often costs less than the harm it prevents, still not reach the people who need it?** The working answer, to be tested rather than assumed:

1. **The costs are scattered and many are not counted.** Heat's costs fall on bodies, hours, household budgets and care work, not on assets with insurance values. Harm without damaged property, and deaths not attributed to heat, rarely trigger payment, budget lines or political attention.
2. **The people who pay are not the people who benefit.** A landlord could fit a cool roof, but a tenant benefits. An employer could pay for rest, but a piece-rate worker loses the output. A brand could share the cost, but a supplier carries it. A city could build a cooling centre, but no one budgets the staff to run it next year.
3. **Money arrives once and the costs recur.** Plans name capital costs and hoped-for funders. They rarely name a budget line that returns every hot season.
4. **The cheapest private response can raise the shared cost.** Air conditioning protects one household while adding to peak demand, emissions and outdoor heat. That is the cooling trap on the systems map.

The value Common Shade can add is to make these flows visible, place by place and channel by channel, with checked evidence, so the people who decide, pay and maintain can see their part of the system and others' parts as well.

## 1. What "1000x" means here

It is measured by usefulness to decisions, not by volume. A thousandfold gain means:

- **Coverage.** Every channel in section 3 is traced for every covered country, with checked figures where they exist and an explicit "No checked estimate found yet" where they do not. The question asked is never silently skipped.
- **Incidence.** Every protection in the solutions library, the factory, market and cotton playbooks, and Living Knowledge carries a role ledger: who decides, acts, pays, maintains and benefits. Every mismatch between those roles is named.
- **The full cost of protection.** Capital, running, maintenance and replacement costs are kept apart, with the season and the payer for each. Where the recurring cost has no named payer, that is shown.
- **Decision tools.** A worker organisation, a city official, an employer, a lender, an insurer and a funder can each answer a real decision on their own data, in the browser, on a low-end phone.
- **Integration.** Economic evidence appears where decisions are made: city and country pages, the plan workbook, Signals, State of the field, Living Knowledge's conditions page, the systems map's levers and llms-full.txt. It is written once in a shared module.
- **Honesty.** Limits, residual risks and the relationship with mitigation are visible wherever money is discussed.

## 2. Non-negotiables

Inherited from CLAUDE.md; never relax them:
- zero budget
- no new dependencies without asking
- privacy first
- every claim with a checked source
- humble voice: no "should" or "must" and no em dashes in site copy
- no named individuals
- never rank or score countries, cities, governments, organisations or tools
- accessibility and speed on low-end Android phones
- keep existing content and stable ids
- one text module for page and llms-full.txt

Added for economic evidence, the numbers discipline:

1. **Every figure carries its frame:**
   - value, unit and currency
   - price year, and whether it is nominal or real; PPP or market exchange rate
   - period and geography
   - population or sector covered
   - method
   - source id and the exact terms the check found
2. **Method labels, kept apart on every page:**
   - observed (measured in a setting)
   - reported (people's own accounts)
   - administrative (budgets, claims, payouts, tariffs)
   - modelled (projections and macro estimates)
   - author's estimate
   - Common Shade's illustration, labelled "illustrative" and never mixed with the others
3. **Never sum, average or rank figures** from different methods, years, currencies, scopes or sources. A comparison table shows each figure in its own frame. No "total cost of heat in Asia" unless a single checked source makes that estimate, and then quoted as that source's estimate with its scope.
4. **No conversion of currencies or price years by Common Shade,** unless the owner approves a documented method. Show figures as published.
5. **Benefit-cost ratios and returns** appear only as a source states them, with the method, the costs counted, the benefits counted, the discount rate if given, and what was left out. A benefit-cost ratio is never presented as proof that a protection pays for every payer.
6. **Attribution:** a cost rising during a heatwave is not a cost caused by heat unless the source attributes it. Correlation, attribution and projection are labelled separately.
7. **Distribution before totals.** Where a source gives both, lead with who carries the cost (by income, gender, work type, tenure), then the total.
8. **No blame.** A missing budget line is "not found in the documents read", never a failure. Gaps describe records, not places or people.
9. **Proposals are labelled.** Common Shade's suggested instruments and roles are editorial, marked as proposals, never presented as findings.

## 3. The model: how heat flows through the economy

Build one canonical model, used by every page and tool. It has four layers.

### 3.1 Where heat meets the economy (exposure)

Heat reaches people's bodies, hours and homes; firms' workers, machines and stock; infrastructure such as grids, roads, rail and water; and public systems such as clinics, schools and budgets. Exposure depends on climate and also on work arrangements, housing, energy access and the timing of the working day.

### 3.2 Transmission channels

For each channel, research and record:
- mechanism
- who bears the cost first, and who bears it last
- whether the cost is counted, and by whom
- timing (hours, a season, years)
- the evidence types that exist
- indicators that could be tracked
- protections and instruments
- the existing Common Shade pages it connects to

| # | Channel | First hit | Where it often ends up | Usually counted? |
|---|---|---|---|---|
| 1 | **Work and earnings:** hours lost, slower work, piece-rate and daily-wage losses, unpaid rest, job loss | Workers' bodies and hours | Workers' income; household savings and debt | Partly (hours-lost models); informal earnings rarely |
| 2 | **Health and care:** heat illness, chronic disease worsening, pregnancy outcomes, mental health, out-of-pocket spending, clinic overload | Bodies; clinics | Households (out of pocket), unpaid carers (mostly women), health budgets | Partly; deaths often not attributed |
| 3 | **Household budgets:** cooling energy, fans, water bought from vendors, food prices, spoilage, coping purchases, borrowing | Household cash | Lowest-income households, renters, women managing budgets | Rarely |
| 4 | **Energy:** peak demand, outages, tariff and subsidy costs, power plant derating, grid investment, diesel back-up | Utilities and grids | Consumers, public budgets, emissions | Yes for utilities; household outage costs rarely |
| 5 | **Water:** pumping, tanker markets, groundwater, quality | Utilities and households | Households without piped supply | Partly |
| 6 | **Food, farming and livestock:** yields, animal heat stress, post-harvest loss, cold chain gaps, prices, farm work timing | Farmers and farm workers | Consumers through prices; landless labourers through lost days | Crops yes; farm labour and livestock partly |
| 7 | **Firms and value chains:** output, defects, absenteeism, turnover, machine failure, buyer penalties, supplier margins | Workplaces | Suppliers and workers, depending on contracts | Inside firms, rarely published |
| 8 | **Markets and vending:** spoilage, lost trading hours, ice and water costs, fees | Vendors and porters | Vendors' margins and debt | Rarely |
| 9 | **Infrastructure and buildings:** road and rail damage, building stock that overheats, retrofit needs, asset lifetimes | Asset owners | Public budgets; tenants | Partly |
| 10 | **Public finance:** emergency spending, recurring running costs, social protection, lost revenue, contingent liabilities | Ministries and cities | Future budgets, or nobody when the line does not exist | Emergency spending sometimes; recurring needs rarely |
| 11 | **Finance and insurance:** loan repayment stress (including microfinance), parametric cover and basis risk, insurer losses, sovereign and credit ratings | Lenders, insurers | Borrowers, policyholders, taxpayers | Partly; heat is often not separated from drought |
| 12 | **Macro and mobility:** productivity and growth, prices, migration, remittances, trade | Whole economies | Uneven by region and group | Modelled |
| 13 | **The protection economy:** markets for cooling, cool roofs, shade, water, warnings, insurance, maintenance services and jobs | Buyers and providers | Depends on who can pay; risk of protection only for those who can afford it | Partly (market reports) |

### 3.3 Amplifiers: conditions that pass costs downward

Name them on every channel where a source documents them:
- informality and lack of contracts
- piece rates and quotas
- daily wages without paid leave
- tenancy and insecure tenure
- debt and advance-wage systems
- gendered care and household work
- caste and migration status
- legal status
- disability and age
- energy poverty
- distance to water and toilets
- clothing norms

Several of these are already conditions on `/living-knowledge/conditions/`; link them rather than redefining them.

### 3.4 Feedback loops and limits

- **Cooling trap:** private cooling, then peak demand and emissions, then more outdoor heat. Link the existing loop and show the mitigation relationship: efficiency, passive design, clean power and refrigerant management.
- **Poverty and heat trap:** lost earnings lead to debt, then to worse housing and work, then to more exposure.
- **Fiscal trap:** no recurring line means protection lapses, leading to emergency spending, which leaves no recurring line again.
- **Credit trap:** a heat season brings repayment stress, then tighter lending, then less ability to adapt.
- **Clinic trap:** overload delays care, which brings worse outcomes and higher costs.
- **Limits:** some heat exceeds what any protection makes safe for outdoor work. Adaptation reduces harm without eliminating it. Residual losses connect to social protection and to loss and damage. Mitigation decides how large the residual becomes. Pages say this plainly where money is discussed, using existing wording from `/wet-bulb-wall/` and `/heat-futures/` where it applies.

## 4. Phase 0: baseline and audit (before building)

Inventory everything economic the site already holds, from code and data, not from memory:
- **The heat economy hub:** `/heat-economy/` and its pages flows, conditions, businesses, opportunities and money, including open calls and careers.
- **Paying for protection:** `/paying-for-protection/`, `/paying-when-heat-strikes/` and `/social-protection/`.
- **Work and income pages:** `/rest-without-losing-income/`, `/home-is-also-the-workplace/`, `/care-through-heat/`.
- **Playbooks:** `/factory-heat/`, `/market-heat/`, `/cotton-and-heat/`.
- **City page costs:** "What heat costs here" in `cityBrief()`.
- **Cooling data:** the `COOL_*`, `FINANCE`, `PLAN_PAYERS`, `PLAN_MECHANISMS` and `PACKAGES` blocks.
- **Research batches:** `research/2026-11/heat-plan-running-costs/`, `bangkok-heat-finance/`, `oxfam-heat-work/`, `ph-labor-advisories/`, `cotton-heat/`, `agri-heat/`, `funding-opportunities/`.
- **Records:** Signals funding milestones, equity reach on funding cards, and Living Knowledge's income and rest conditions.

Produce `research/2026-11/heat-economy-1000x/BASELINE.md` with:
- every economic figure on the site, its frame, source and check status, and any figure typed into a page rather than read from data
- channel coverage, a channel by country grid of what exists
- duplicated or conflicting figures across pages
- protections without a role ledger
- places where the site sums or compares figures in different frames, to fix first
- the inconsistencies between documentation and code

No new claims in Phase 0.

## 5. Phase 1: the data model and the flow map

### 5.1 One build-only model

Add `data/heat-economy/` with a README, a loader and validator in `tools/heat-economy.js`, and words in `tools/heat-economy-text.js`.

- **actors:** the taxonomy of who carries or controls costs:
  - workers, by work type
  - households, by tenure and income where sourced
  - unpaid carers
  - employers and suppliers
  - buyers and brands
  - landlords
  - utilities
  - cities, states and national ministries
  - health systems
  - lenders and microfinance institutions
  - insurers and reinsurers
  - development banks and funders
  - providers of protection

  Map to the equity taxonomy's `p-*` groups where one exists.
- **flows:** one record per checked statement that a cost moves or lands. Fields:
  - `id`, `channel`, `from`, `to`, `place` (country and area as named)
  - `what`, the sentence
  - `figure` (optional, with the full frame from section 2, item 1)
  - `method`, `attribution`
  - `source`, `terms`, `limits`
  - `counted_by` (who records it, or "not counted in the sources read")
- **protections:** the cost structure of each protection already on the site. Fields:
  - `capex`, `opex`, `maintenance`, `replacement`, each with sourced figures or "not found"
  - `season`
  - the role ledger: `decides`, `acts`, `pays`, `maintains`, `benefits`
  - `mismatch` (derived: where payer and beneficiary differ)
  - `orphan` (derived: a recurring cost with no named payer)
- **instruments:** paid heat leave, wage protection, heat-stress standards, procurement and buyer clauses, building codes, tariff design, subsidies, cash transfers, parametric cover, catastrophe bonds, contingency funds, budget tagging, results-based finance, green and adaptation credit lines. Fields: who pays, who benefits, enforcement, evidence, limits, where in use (as sourced).

Validation refuses:
- a figure without its frame
- a sum across frames
- an unconfirmed source
- an actor or channel not in the taxonomy
- an orphan or mismatch typed by hand instead of derived

Every claim is gated by `verify-sources.yml` batches: `2026-12-heat-economy-<wave>`.

### 5.2 "Where heat's costs land": the flow page

A new page, `/heat-economy/where-costs-land/`, at the centre of the hub:

- **A flow diagram** built at build time as plain SVG, with no library: channels in the middle, first payers on the left, final payers on the right. Line thickness never encodes a summed figure; it encodes the number of checked flows, labelled as such. Each line opens its records.
- **Views:**
  - by channel
  - by place (a country or city filter; only places with records)
  - by actor ("Where costs reach workers"; "What lands on city budgets")
  - "Counted or not counted": the visibility layer that shows which costs no source records
- **The text twin** lists every flow with its sentence and source, so the page works without JavaScript and matches llms-full.txt.
- **Loading on phones:** the page loads its records as JSON only on interaction beyond the first view, the Signals pattern.

## 6. Phase 2: research waves by channel

One wave per pull request, each with its own batch, protocol and logged searches in `research/2026-12/heat-economy-v1/wave<n>/`. Prefer sources with distributional detail and from covered places.

1. **Work and earnings:**
   - hours and output lost, piece-rate and daily-wage losses, paid and unpaid rest
   - employer costs: absenteeism, turnover, defects
   - pay protection that exists in law or agreements
   - Builds on `oxfam-heat-work`, factory, market and cotton.
2. **Household budgets, energy and water:**
   - cooling spend, fan and AC ownership by income, outage costs, water purchases
   - energy poverty and tariffs during heat
   - the mitigation link: efficient cooling, passive design, peak demand
3. **Health and care costs:**
   - out-of-pocket spending, clinic overload, unpaid care hours
   - pregnancy and older people's costs where sourced
   - attribution limits
4. **Food, farming, livestock and value chains:**
   - farm labour days, livestock losses, post-harvest and cold chain
   - prices; vendor spoilage
   - Value-chain pages, prioritised by documented exposure and covered places: garments, construction, brick kilns, salt pans, sugarcane, delivery and platform work, domestic work, waste picking, fisheries and drying yards, plus the existing markets and cotton. Each follows the factory and market playbook pattern (zones, hours, measures, evidence, who pays).
5. **Public finance:**
   - recurring running costs of heat plans
   - emergency spending, budget tagging, contingency funds
   - fiscal risk statements that name heat
   - social protection triggered by heat
   - Builds on `heat-plan-running-costs`.
6. **Finance and insurance:**
   - parametric products and their payouts and basis risk
   - microfinance repayment and heat
   - lenders' and central banks' climate risk work that names heat
   - catastrophe and adaptation finance flows to heat
   - Builds on `/paying-when-heat-strikes/` and `bangkok-heat-finance`.
7. **Macro and mobility:**
   - productivity and growth estimates, prices, migration and remittances
   - always labelled modelled, with scope and assumptions
8. **The protection economy:**
   - markets, jobs and maintenance services
   - who can afford protection, and the risk of protection only for those who can pay
   - Builds on `/heat-economy/businesses/`.

**Sources to search, all free:**
- **Literature indexes:** Europe PMC, PMC, Frontiers through Crossref, OpenAlex, RePEc and IDEAS, SSRN abstracts, NBER working papers, and Google Scholar leads read at their open copy.
- **Agencies:**
  - Labour: ILO and ILOSTAT
  - Development banks: World Bank and its CCKP, ADB, IMF Article IV and fiscal risk papers, AfDB for the learning-from-elsewhere analogues
  - UN agencies: UNDP, UNEP's Cool Coalition, IEA (open reports), FAO
  - Global health: WHO, Lancet Countdown
  - Worker organisations: WIEGO, SEWA and other worker organisations' published reports
- **Utilities and regulators:** load and tariff publications.
- **Country sources:** national labour force surveys, central banks, national disaster management and finance ministries' budget documents.
- **Insurers:** published product documents.

Aggregators and press are leads only.

## 7. Phase 3: who pays, and the gaps

- **A role ledger on every protection** across the solutions library, the playbooks and Living Knowledge, derived from the model. Show mismatches as plain sentences, for example "Paid by the landlord; benefits the tenant; no instrument found that shares the cost".
- **The maintenance orphan register** (`/heat-economy/who-keeps-it-running/`): protections whose recurring cost has no named payer in the documents read, by place. Each entry says what was searched.
- **"Harm without payment"**: harms documented in a place that trigger no payment under any scheme found (lost informal earnings on hot days, care hours, uncounted deaths), set beside the instruments that exist elsewhere. Facts and gaps only, never blame.
- **Split incentives across value chains:** buyer, supplier and worker roles, using contracts and codes of conduct only where a source documents them.

## 8. Phase 4: decision tools

All run in the browser, with state in the address or localStorage, no accounts, and every input labelled. Each produces a printable sheet and states its limits. Illustrative defaults are labelled illustrative and come from sourced ranges.

1. **Rest and earnings** (worker organisations, employers): for piece-rate, daily-wage and salaried work, what rest costs the worker today, and what paid rest, rate adjustment or shifted hours would cost the employer. It shows who carries the cost under each arrangement and never recommends one.
2. **A household's hot season** (community groups, social protection teams): an illustrative budget of cooling, water, lost earnings, health and borrowing across a season, with sourced ranges for a covered place. No personal data is stored, no prediction is made, and it is labelled illustrative.
3. **What a heat plan costs to run** (city officials): a worksheet that separates one-time from recurring costs for each measure in `/plan/`, asks who pays each line every season, and flags lines with no payer. It extends the plan workbook rather than duplicating it.
4. **The employer's ledger** (employers, unions, buyers): costs of heat already carried (absence, turnover, defects, overtime) set beside costs of measures, from the employer's own figures. Evidence labels on every default. No return-on-investment claim beyond sourced ones.
5. **Ways to pay** (funders, finance ministries, insurers, lenders): for a chosen protection and place, the routes money could take:
   - a budget line, social protection, insurance, credit, a results-based grant, philanthropy, or a buyer cost share
   - for each route: what it needs, who carries the risk, timing, examples in use as sourced, and limits

   No fit score.

## 9. Phase 5: integration (once, everywhere)

- **City and country pages:** "What heat costs here" expands from one figure to a short channel list, with checked figures or "No checked estimate found yet", plus where costs land and the gaps found.
- **The systems map:** levers show "Who pays, who keeps it running" from the role ledger. Loops (cooling trap, poverty trap) link to the flow page.
- **The plan workbook:** step 5 or 6 gains the running-cost check. The plan file exports it.
- **Signals:** economic milestones (budget lines announced, adopted, disbursed; payouts made) use the existing funding milestones. Never sum money.
- **State of the field:** an economics thread, a "promised and lived" row on money where checked.
- **Living Knowledge:** income, rest and household conditions link to channel pages and instruments.
- **Machine-readable:** llms-full.txt, `/packs/` (a heat economy pack per country) and `/heat-economy/data/` downloads of flows, protections and instruments as CSV and JSON, with frames.
- **Monthly upkeep:** a workflow that repeats the logged searches and opens a review pull request with new figures as leads. Nothing is published automatically.

## 10. The relational layer

Treat relationships as part of the problem:
- **Power, not just roles.** Who sets prices and quotas (buyers, contractors), who sets budgets (finance ministries), who sets rules (labour departments, building authorities), who carries risk (workers, small suppliers, tenants).
- **Trust and legitimacy.** Which channels people use to claim support (unions, cooperatives, self-help groups, local councils), and where people mistrust or cannot reach schemes. Link `/social-protection/`'s steps of access.
- **Coalitions that have moved money.** Documented cases where worker organisations, cities, insurers or buyers aligned to fund protection. Describe what made them possible, with sources, never as a template that travels by itself.
- **Incentives that keep gaps open.** Name the incentive structure, never a culprit.

## 11. Product, experience and access requirements

- **Readers:** city officials, health workers, unions, NGOs, funders, researchers, employers and lenders on low-end phones. Every page answers "what can I do with this?" for at least one of them.
- **Plain language first;** economic terms are defined in the glossary on first use.
- **No charting library.** Build-time SVG; tables with scrolling wrappers. Pages stay within their weight budgets: large data loads on interaction.
- **Shared site patterns:** the card, note, row and panel shapes, type roles and colour meanings: ember for harm and cost, break for protection, amber for caution and uncertainty.
- **Every widget** handles loading, offline, error and empty states.
- **One text module per feature,** shared with llms-full.txt.

## 12. Acceptance criteria

**For each phase or wave:**
- Every new claim passes `verify-sources.yml`. Nothing unconfirmed appears; held items are listed.
- No figure appears without its full frame, and the validator proves no sum crosses frames.
- Every channel touched shows its counted and not-counted status for each place it names.
- Limits, residual risk and the mitigation relationship are visible wherever protection or money is discussed.
- The full `node tools/check-all.js` passes. A new `tools/check-heat-economy.js` covers:
  - the model's rules
  - derived mismatches and orphans
  - text twins matching llms-full.txt
  - no typed counts
  - the flow page working without JavaScript
  - the tools' calculations on fixtures
- Inspected at 390px and at 320px with text at 200%.
- A Growing entry and a progress note.

**For the whole brief:** each of the seven mission questions has at least one page, tool or record per covered country that answers it. Where it cannot, the gap is stated.

## 13. Stop and ask the owner

- Any currency or price-year conversion method.
- Any new external call from pages, such as a live data feed, which also requires an update to `/privacy/`.
- Presenting an estimate of total regional losses, even from a single source, as a headline.
- New page sections in the menu beyond the heat economy hub.
- Naming companies or buyers in value-chain gaps.
- Publishing proposals that assign responsibilities to named public bodies.
- Standing approval to merge each wave, recorded here once given.
  - Granted by the owner, 29 November 2026: merge each phase once its source check and the full checks pass, with a Growing entry.
- Decided by the owner, 29 November 2026: `COOL_FX` stays, with the rate and its date shown beside every converted figure; no new conversions elsewhere.

## 14. The final report for each wave

Write it in plain language. It covers:
- what was added, with counts from the build output
- what was held back and why
- the channels and places covered
- the gaps that remain, and what was searched for each
- the inconsistencies found between docs and code
- the checks run, with their results
- one question for the owner about the next decision

## 15. Self-check before each merge

Score the work against each test. Where any answer is no, fix it before merging.

1. **Clarity:** could a city official, a union organiser and a lender each say what to do next?
2. **Accuracy:** does every figure carry its frame and a confirmed source? Is no sum crossing frames?
3. **Incidence:** does it show who pays first and who pays last, not only totals?
4. **Usability:** does it name the economic conditions that decide whether protection is used?
5. **Honesty:** are limits, residual risk and mitigation visible? Are proposals labelled?
6. **Relational depth:** are power, incentives and trust described without blame?
7. **Craft:** is it light on a phone, accessible, consistent with the site, and the same in llms-full.txt?
