# The national heat plan workbook, 100x: from a worksheet to a budget submission

The owner's request (11 December 2026): read, plan, think and write a prompt, with deep research, to make `/plan/national/` a hundred times more useful. This brief is that prompt. Read all of it before starting, and run Phase 0 before changing any page.

## 0. How this brief was written

Four questions came first, and the brief answers each one.

1. **What would a top professional do that the request does not ask for?** A public finance specialist who has helped a city turn a heat action plan into money would not start from the plan. They would start from the **budget cycle**:
   - when the call circular goes out
   - which budget codes a heat action can sit under
   - which fund can legally pay for it
   - what the item actually costs in that country's awarded contracts
   - who has the legal authority to spend
   - when the money has to be released so it arrives before the hot season

   Then they would test the output against the form the finance department already uses. Today's workbook asks the team to type all of this in themselves. The 100x version brings in what the public record already shows. Each entry stays labelled as the record's, never as advice, and the team keeps control of its own figures.
2. **The rawest material, not the digested kind.** Budget documents and charts of accounts, not reports about budgets. Disaster fund rules and spending norms as published, not summaries. Awarded contracts with quantities and prices, not cost estimates in reports. Heat action plan trigger tables and budget annexes as printed, not reviews of them. Audit and budget execution reports, read only for what they report. Section 3 lists them.
3. **The methods and tools.** Each takes the method of a professional field and makes it reproducible within the site's rules (Section 4):
   - functional and programme classification (COFOG and each country's chart of accounts)
   - the climate budget tagging methods governments already use
   - the PEFA climate-responsive public financial management framework, read as questions, never as a score
   - bottom-up costing from quantities and unit costs
   - low, central and high ranges, with sensitivity on the team's own figures
   - a cash-flow calendar keyed to the budget year and the heat season
   - mapping each action's legal basis from statute
4. **What, other than Claude or the owner, shows the result is right?** These outside tests (Section 7):
   - **A replay.** The workbook reproduces the line items and totals of a published heat action plan budget from that plan's own figures.
   - **A conformance test.** Each export matches the official budget template field by field.
   - **A rerun.** Anyone running the unit-cost script gets the same numbers from the same contracts.
   - **A legal check.** The gate confirms every legal-basis line against the statute's own words.
   - **A practitioner review.** A route to a finance or disaster management officer is prepared, and sent only with the owner's approval.

## 1. The question beneath the request

The question is not "how do we add more fields". It is: **what stands between a heat action plan and money that arrives before the heat, and which of those gaps can public records close for the team, without Common Shade deciding anything for them?**

A plan that is not in the budget is a hope. Records the site already holds suggest four places where heat plans meet money and stall. These are the hypotheses this brief tests:
- **No code.** The action has no budget line it fits, so it competes with nothing and is funded by nothing.
- **No pot.** Nobody knows which fund can legally pay. Examples: a disaster response fund, a local development grant, a sector budget.
- **No price.** The team cannot cost it credibly, so the finance department discounts it.
- **No continuation.** It is funded once, by a grant, and stops when the grant ends. The workbook already asks who funds running costs after a grant, but nothing helps the team answer it.

The workbook already gives each action a type, a readiness stage, roles, a budget checklist, capital and running costs, lifecycle cost and cost per person covered, with exports for three audiences. That is a good scaffold. The 100x step is to fill it from the public record and to test it against reality.

## 2. What exists today (verify in Phase 0, never from this list)

- `/plan/national/` is built by `tools/build-national-scaffold.js`, with rules in `plan/national/national-core.js` (UMD, shared with the check), the page script in `plan/national/national.js`, words in `tools/national-text.js` and the model in `tools/national-model.js` (five stages, 14 levers).
- Country records exist for India and Bangladesh only (`data/national/`), each lever read as found, announced, not found in the sources read, or not yet examined.
- Entries stay in the browser (`cs-national-workbook`). There are Markdown and JSON downloads, an outline for a budget office, a donor or a lender, and the line "A prospectus does not guarantee funding".
- The owner's decisions of 9 December 2026 still hold:
  - the seven covered countries, on a schema that works for any country
  - keyless data only
  - written first for the city or county team turning a heat plan into budget lines
  - no NPV, IRR, payback or DSCR: these are named as what lenders will ask for
- Related records to reuse, not rebuild:
  - the India heat action plan archive and its text in `research/hap-text/`
  - the CSR workbook's "Which pot pays for what" (`POTS` in `tools/csr-words.js`)
  - the heat economy tools (`heat-economy/tools-core.js`)
  - the public finance lens (`/fund/public-finance/`)
  - the climate budget Signals records for Bangladesh and Mumbai
  - the funding records in `data/funding/`
  - the social protection files
  - `COOL_FX` (converted figures always show their rate and date)

## 3. The raw material (leads to check, never facts from this list)

Every item below is a lead. It reaches a page only after it is staged in `data/inbox/2026-12-national-100x-<cc>/` and `verify-sources.yml` has found every term a line rests on. Countries are read one at a time and alphabetically, and never set side by side.

**A. Where an action can sit in the budget**
- Each country's chart of accounts and budget classification (functional and programme codes) as published by its finance ministry or controller of accounts.
- Budget call circulars and the budget calendar (when departments submit, when the legislature votes, when funds are released).
- Climate budget tagging manuals and the latest tagged budget reports, where a government publishes them: the codes and the definitions it uses for adaptation.

**B. Which fund can legally pay**
- Disaster management laws and the rules of the funds they create (national and state or provincial response and mitigation funds, local disaster funds and quick response shares). Read the list of items each fund may pay for, and whether heat is named.
- Spending norms and rates as published (for example, the items and rates a state disaster response fund may pay, where heat is listed as a notified disaster).
- Fiscal transfer rules for local governments (finance commission grants, village and local development funds, unforeseen-expenditure lines), read for what they allow.
- Social protection programme rules, already partly read in `data/social-protection/`.

**C. What things cost**
- Awarded contracts with quantities and unit prices, from open contracting data (the OCDS data registry and national e-procurement portals that publish open data, keyless only). Example items:
  - cool roof coating per square metre
  - drinking water points
  - shade structures
  - oral rehydration salts
  - cooling centre operation per day
  - training per health worker
- Budget annexes printed in heat action plans (the India archive first), read as the plan prints them.
- Costed appraisals of heat interventions in peer-reviewed studies (PMC and Frontiers, through the existing scan pattern), read for their cost per unit and its context.
- Development bank procurement plans published with projects (World Bank projects API, keyless), read for item costs only.

**D. Who has authority, and what happens in practice**
- The statute sections that give a body the mandate for each lever (for example, a disaster management act's sections on plans, funds and district authorities), quoted at 30 words or fewer.
- Heat action plan trigger tables and standard operating procedures: which warning level releases which action and which money.
- Supreme audit institution reports and budget execution reports, read only for what they report about disaster or heat spending: allocation, release and use as reported, never a judgement of any body.

**Not raw material:** consultancy summaries, slide decks, aggregator pages, social posts and news reports. These are discovery only, as in `data/funding/README.md`.

## 4. Methods and tools

All within the hard rules: plain Node scripts in `tools/` and `research/`, keyless fetches run on GitHub, no new dependencies, entries kept in the reader's browser, and nothing scored or ranked.

1. **Code mapping.** Map each of the 14 levers to:
   - its COFOG function (two and three digits)
   - the country's own chart-of-accounts heads, where the published chart shows a fit
   - the country's climate tagging category, where one exists

   Each mapping is "Common Shade's reading of the published chart", with the chart cited; a blank says "No fit found in the published chart". Where a government's own tagged budget already places a heat action, that placement leads and the reading follows.
2. **The money map.** For each country, a table of funds with:
   - what each fund's rules allow
   - whether heat is named or not found in the rules read
   - who authorises spending
   - capital or recurrent use
   - when in the year money moves

   Kept as a build-only block (`NATIONAL_FUNDS`, schema in `data/national/README.md`), gated line by line. This extends the CSR workbook's `POTS` idea to public money and links to it rather than repeating it.
3. **The unit-cost library.** `research/2026-12/national-100x/costs/harvest.js` reads open contracting releases (OCDS JSON) and heat action plan annexes. It keeps:
   - item, unit, quantity and unit price
   - currency and award date
   - the buyer's level of government (never a person)
   - the source link

   It normalises units (per square metre, per person-day, per site-season) and never converts currencies or adjusts for inflation. A converted figure, where one is ever shown, keeps its rate and date as `COOL_FX` does. It writes `data/static/heat-unit-costs-<cc>.json` (under 100 KB each), with the median, range and count per item within one country and one year band. No cross-country table and no "cheapest". A cost with fewer than three awards shows each award, not a median. `reproduce.js` reruns the harvest from cached releases and fails if a number changes.
4. **Bottom-up costing in the workbook.** For each action, the team builds the cost from lines of quantity, unit and unit cost, for a number of months of the season. A unit cost from the library can be offered beside the field, labelled "Awarded contracts in [country], [years], [n] awards", for the team to accept, change or ignore. The team's figure always wins and is never filled in for them. The workbook then shows:
   - low, central and high totals from the team's own ranges
   - which of the team's figures moves the total most (sensitivity on their own numbers, labelled as such)
5. **The cash-flow calendar.** A month-by-month view joining:
   - the country's budget calendar (from source A)
   - the heat season months the team enters, or those the country page already shows from checked sources
   - each action's procurement lead time, entered by the team (the existing "Procurement route" check)

   It shows when money would have to be approved and released for the action to be in place by the first hot month. It is arithmetic on dates, labelled as such, and never a forecast.
6. **The legal basis line.** Under the roles fields, the statute line that names a body's mandate for that lever, quoted and gated, labelled "As the law reads". The team's own roles stay their own; the workbook never assigns a person.
7. **Continuation.** A "running costs after year one" view:
   - lifecycle cost split into the years a grant covers and the years it does not, on the team's figures
   - the funds from the money map whose rules allow recurrent use

   This shows the maintenance cliff the existing check asks about.
8. **Exports a finance department can take as they are.** Where a country publishes a budget proposal template or form, add a CSV export whose columns follow that template field by field, with the template cited. Keep Markdown, JSON and print. Add JSON import, so a team can carry a workbook between devices without an account. Optionally, share through the address for a single action, if the state fits.
9. **PEFA's climate-responsive framework as questions.** Turn its indicators on budget preparation, tagging, investment management and reporting into plain questions in the workbook's "Budget and planning integration" fieldset. The framework is cited, with no score, no completeness percentage and no traffic lights.
10. **User testing.** A think-aloud walkthrough script for five officers (finance, disaster management, urban local body, health, met service). Tasks: cost one action, place it in a budget line, export it. Kept in `research/2026-12/national-100x/testing/`, prepared and not run, since running it needs people the owner recruits.

## 5. What it is not

- Not a budget, a costing on anyone's behalf, a procurement recommendation, an eligibility verdict on any fund, or financial, legal or investment advice. The page says so beside each export.
- No figure is filled in for the team. A unit cost from the library is a reference beside the field, never a default.
- No ranking or comparison of countries, states, cities, funds, buyers or suppliers. Countries stay alphabetical and one at a time. A low count describes the records read, not the place.
- No NPV, IRR, payback or DSCR (the owner's decision of 9 December 2026). If the owner later allows option (b) from the scaffold brief, it is a separate phase.
- No named individuals. Buyers appear as a level of government; suppliers are not named.
- Nothing about any person is asked, and entries never leave the browser.

## 6. Phases

Each phase merges on its own once its checks pass (subject to the owner's go).

0. **Baseline and decisions.** `research/2026-12/national-100x/baseline.js` writes `BASELINE.md`, counted and never typed. For each covered country it records:
   - which of sources A to D are publicly reachable without an account
   - which open contracting feeds exist and their licences
   - which heat action plans in the India archive print a budget annex
   - what the workbook does today, field by field

   Stop and put Section 8 to the owner.
1. **The money map and the codes.** Research batches by country, starting with India and Bangladesh (the scaffold's pilot), then the other five. Stage, check, then write `NATIONAL_FUNDS` and the code mapping through a script that refuses unfound terms.
2. **The unit-cost library.** Harvest, reproduce script, files under 100 KB, gated per source. Start with the items the levers name most often in the India archive's annexes.
3. **Workbook v2.** Bottom-up lines, ranges and sensitivity, the calendar, the legal basis line, continuation, template CSV, JSON import, and the PEFA questions. Everything in `national-core.js`, shared with the check, with a browser check (`tools/check-national-workbook-ui.js`) covering:
   - keyboard use
   - 390px and 320px with text at 200%
   - private-window storage failure
   - no network
   - an empty library
4. **Replay and conformance.** The outside tests in Section 7, written as checks that fail with a message naming what to fix.
5. **Reach.** The page and llms-full.txt from one text module, a two-page print sheet per country, the partner API (extend `/v1/country-scaffold`, with an MCP tool for the unit-cost library), a State of the field hook, learning agenda questions, share text, and growth entries.

## 7. How we will know it is right (none of these is Claude's or the owner's opinion)

1. **Replay a published budget.** Take every heat action plan in the India archive whose printed budget annex gives quantities and unit costs. The workbook, fed only that plan's figures, reproduces its line items and totals, or the check names the line that differs and why (rounding, a missing quantity, a printed arithmetic slip, reported as found and never "an error by" anyone).
2. **Template conformance.** For each country with a published budget proposal template, the CSV export's columns match the template's fields in order and name, checked against the staged template.
3. **Reproducibility.** `reproduce.js` reruns the unit-cost harvest from cached releases on GitHub and fails on any change. Another person with the same inputs gets the same file.
4. **The gate.** Every fund rule, legal-basis line, code mapping and unit cost rests on terms `verify-sources.yml` found. The build stops, naming the source, otherwise.
5. **Fixtures for edge cases:**
   - a fund whose rules do not name heat
   - a cost with one award
   - a template with merged fields
   - a team figure far outside the library range (shown, never blocked)
   - a currency with no decimals
   - a season that crosses the budget year
6. **A practitioner review route.** `research/2026-12/national-100x/review-route.md` names the kinds of reviewers (a finance department officer, a state or district disaster management authority officer, a public financial management specialist) and what each is asked to try. It is prepared and not sent: the owner decides whether and to whom.
7. **The site's own checks.** `tools/check-national-scaffold.js` extended, plus check-all, voice, editorial lint, contrast, targets, layout shift and site.

## 8. Decisions for the owner before Phase 1

1. **Unit costs from awarded contracts.** May the workbook show a reference range from awarded contracts beside a cost field (never filled in, within one country, with the count of awards)? The recommendation is yes, with a minimum of three awards for a median.
2. **Spending norms.** Where a disaster fund publishes rates per item, may the workbook show them beside the matching field, as "the fund's published rate"? The recommendation is yes, quoted as published, with the year.
3. **Which countries first.** India and Bangladesh (the scaffold's pilot), or add the Philippines third? Its local disaster fund rules and open procurement data may make it a strong test of a different system; Phase 0 confirms that.
4. **Template exports.** A CSV in each country's published template where one exists, or Markdown and JSON only? The recommendation is CSV where a template is published, since a spreadsheet is what a finance department opens.
5. **Sharing.** Keep JSON import and export only, or also share one action through the address? The recommendation is JSON first, with the address only if the state stays short.
6. **The practitioner review.** Prepare the route only (recommended), or also draft an invitation for the owner to send?

**The owner's decisions (11 December 2026).** All six as recommended, and question 3 widened:
1. Yes: a reference range from awarded contracts beside a cost field, never filled in, within one country, with the count of awards and a median only from three awards.
2. Yes: a fund's published rate per item, quoted as published with its year, where a checked source gives one.
3. All seven covered countries, read one at a time, alphabetical and never compared.
4. CSV in a country's published template where one is checked; otherwise Common Shade's own layout, named as such.
5. JSON import and export first; one action in the address only while it stays short.
6. The practitioner review route prepared only, with no invitation drafted.

## 9. Quality bar

- UX, DX and AX at once. Works without JavaScript (the blank worksheet and every country's money map readable as HTML), fast on 3G, AA contrast, 24px targets, and no sideways scroll at 320px with text at 200%.
- Voice:
  - no should or must, and no em dashes
  - no blame words about any fund, government or body
  - a gap is "not found in the rules read"
  - readings are labelled "Common Shade's reading"
- Each failing check says what to fix, and the page and llms-full.txt never differ.
- End each phase by listing the files changed, the checks run, and every inconsistency found between documentation and code.
