# Open data and open APIs for the newest pages

**Implementation brief, written for the agent that will carry it out. Status: drafted on 6 December 2026, waiting for the owner's go-ahead. Nothing in it is built yet. Every endpoint below is a candidate to verify, not a confirmed fact.**

---

## 1. The question beneath the request

Fourteen pages were first published on 5 and 6 December 2026 (`data/site/page-firsts.json`). Each reads documents in their own checked words. What none of them yet shows is how the situation they describe looks in numbers that update themselves, for the reader's own country.

So the question is: **which open, keyless datasets and APIs would let each page show the current state of what it describes (ratifications, budgets, exposure, prices, power, displacement), for the reader's country, without accounts, keys, paid services or new packages, and without implying a ranking?**

## 2. The pages

| Section | Pages |
|---|---|
| Workplace and corporate | `/act/workplace-heat-law/`, `/understand/corporate-esg/` |
| Money | `/fund/public-finance/`, `/fund/banks-regulators/`, `/fund/private-capital/` |
| Systems | `/understand/cooling-trap/`, `/understand/food-and-agriculture/`, `/heat-and-security/` |
| Reports read for action | `/a-livable-future/`, `/heat-risk-assessment/`, `/heat-health-risks/`, `/cooling-investment-india/`, `/heat-economic-risk/`, `/rising-heat-rising-risk/` |

## 3. Rules that decide what can be used
- **Zero budget, no accounts or keys** (hard rule 1). Sources that need one stay on the "Not built" list, as OpenAQ, Ember, Copernicus CDS and IATI already do on `/sources/open-data/`.
- **No new packages** (hard rule 2). Plain `fetch` in Node, as `tools/open-data/run.js` does.
- **Fetched on GitHub, not in the reader's browser.** Each feed goes into `tools/open-data/feeds.js` (source, licence, cadence, what it misses), is fetched by `open-data.yml` into `data/live/<feed>.json` with the last good copy kept and marked stale, and reaches pages at the next build. No new third-party call from the browser, so /privacy/ changes only if one is added (then in the same pull request).
- **Countries alphabetical, never ranked; each figure keeps its own year and source.** A table may be sorted by the reader, never by default on a value.
- **A figure is never evidence of protection.** A ratification is not enforcement; a budget line is not spending; a price is not hunger.
- **Verification first.** The session has no open internet. For each candidate, a probe workflow (pattern: `.github/workflows/open-data.yml` with a dry-run flag) records whether it answers from GitHub's runners, its licence page, and a sample row. Only candidates that answer go further.

## 4. Candidates, page by page (to verify)

| Page | Candidate open data (keyless unless marked) | What it would add | Watch for |
|---|---|---|---|
| Workplace heat law | ILO NORMLEX ratifications (C155, C187, C184 agriculture, C189 domestic work, C193 platform economy) | "Where this country stands on the conventions behind heat at work", dated, per country | Ratification is not national law or enforcement |
| | ILOSTAT SDMX API (already used): occupational injuries, informal employment, hours, outdoor-heavy sectors' share of jobs | How many workers the rules may not reach | Already a feed; extend, do not duplicate |
| | ~~Open-Meteo archive: hours above a WBGT estimate~~ | Dropped (6 December 2026): counting hours above a level shows a heat-stress level beside an estimate, which the city heat rules exclude, and each city page already carries 35 years of hot days and warm nights from ERA5-Land (`data/city-history/`) | - |
| Corporate ESG | GLEIF LEI API | Which named entities in the page's sources exist as legal entities and where | No company is rated or compared |
| | CDP open data portal (Socrata) | Whether disclosures that mention physical heat risk exist, by country, as published | Self-reported; count disclosures, never score them |
| | World Bank Sovereign ESG data (API) | Country context for the "S" in ESG (labour, health) | Indicators are not ratings of a country |
| Public finance | IMF Climate Change Indicators dashboard (open ArcGIS data, CC BY) | Climate-related government expenditure where reported | Coverage is patchy; say so |
| | Open Budgets India (CKAN, keyless) | Union and state budget lines that name heat, cooling or disaster response | A line is not money spent |
| | World Bank WDI API (already used for some indicators) | Disaster-risk and fiscal context | Already a source; extend |
| Banks and regulators | BIS data portal (SDMX, keyless) | Credit to agriculture and households where reported | Context only |
| | NGFS scenario data (download, CC BY) | Physical-risk scenario paths the regulators cite | Scenarios, not forecasts |
| Private capital | Climate Bonds Initiative public data, if keyless and licensed for reuse | Labelled adaptation and resilience issuance by country | Verify licence first; stop and ask if unclear |
| Cooling trap | Open-Meteo archive: cooling degree days per covered city | How much cooling a city's heat calls for, year by year | Computed, labelled modelled |
| | UNEP Ozone Secretariat data (HFC consumption, Kigali) | Where the refrigerant transition stands, by country | Downloads, not an API; monthly at most |
| | OpenStreetMap via Overpass (ODbL): shaded public places, water points, cooling centres tagged in covered cities | "Places tagged in open maps", with the map's own gaps said | Tagging is uneven; never presented as provision |
| Food and agriculture | FAOSTAT API | Crop production and food price indices by country and year | Annual and national |
| | WFP VAM HungerMap or data APIs (if keyless) | Food price and consumption context | Verify access; stop and ask if a key is needed |
| | NASA POWER (already used) | Growing-season heat days at foodshed points | Already a feed; extend to foodshed coordinates |
| Heat and security | IDMC displacement data (if keyless) | Disaster displacement by country and year, with drought and extreme temperature where coded | Displacement is not caused by heat alone; never frame people as threats |
| | WRI Global Power Plant Database and Aqueduct (downloads, CC BY) | Thermal plants and water stress near covered cities | Static; dated |
| | UCDP or ACLED | Not planned: ACLED needs a key, and conflict data invites framing the site avoids | Stop and ask before any use |
| Reports read for action | World Bank CCKP API (already used for Heat futures) | Each report's projections set beside the reader's country | Same extraction rules as Heat futures |
| | WHO GHO (already used) | Health baselines beside the Lancet review | Already a feed |
| | Lancet Countdown data (downloads, licence to check) | Heat-related indicators by country | Verify licence |
| | JRC GHSL urban centres (CC BY) | Urban population in the hottest grid cells, by city | Modelled; dated |
| | UNDRR Sendai Framework Monitor or DesInventar (if keyless) | Reported disaster losses where heat is coded | Heat is often not coded; say so |

## 5. How each page uses it
- One "In numbers, for your country" panel per page, built from `data/live/*.json` at build time, with a country selector kept in the address (`?country=`), alphabetical options, each figure with its source, year and what it is not.
- The same figures in llms-full.txt (one text module per panel), the partner API bundle (`tools/build-api-bundle.js`) and, where useful, an MCP tool.
- Each panel handles loading (build time, so none), stale data (shown with its date), missing country ("Not reported in this source"), and an empty source.
- A short "Data used here" list under the sources, linking `/sources/open-data/`.

### Thin records first (decided 6 December 2026; the owner left it to judgement)
- Every city-level feed (OpenStreetMap tags, GHSL urban centres, NASA POWER at foodshed points) covers every city in `LIVE_CITIES` from its first run, Akola, Nanded and Jalgaon included, and is built and checked against those three first, because their records are the thinnest.
- On those city pages a panel sits beside the record, never in place of it: an open figure is labelled modelled or tagged and dated, and never fills a "Not found yet" line about what the sources say (a modelled count of hot days is not a finding that heat reaches outdoor workers).
- Open figures are never set beside reported cases (heatstroke counts and deaths) as a pair: side by side reads as cause and effect. Reported cases stay in the city's checked lines; an open figure sits in its own panel with what it is not.
- First step (begun 6 December 2026): `research/2026-12/page-open-data/candidates.json`, `probe.js` and `.github/workflows/open-data-probe.yml` record what each candidate answers from GitHub's runners in `probes.json`. An answer is not a licence.
- Country panels show India's figures on the three city pages with the line "These figures are for India as a whole, not for [city]".
- `tools/check-page-data.js` fails if any covered city is missing from a city-level feed, or if a thin-record line changes because a panel was added.

## 6. Checks
- Extend `tools/check-open-data.js`: each new feed has source, licence, cadence and limits; last-good behaviour on a failed fetch; nothing written when only the time changes.
- A new `tools/check-page-data.js`: each panel shows only feeds that exist, keeps each figure's year, sorts countries alphabetically, and carries the "what it is not" line.
- Probe results recorded in `research/2026-12/page-open-data/probes.json` and summarised in a ledger of what was used, held and not built, and why.

## 7. Stop and ask the owner
- Any source that needs a key, an account, or has unclear reuse terms.
- Any call from the reader's browser to a new third party.
- Any panel that would invite comparison between countries on a single value.
