# India's heat, district by district: an atlas done the way a climate services team would do it

The owner's request (11 December 2026): read the Telangana Climate Atlas (telanganaclimateatlas.in, Bharti Institute of Public Policy, Indian School of Business, Version 1.0, December 2026) and an outside summary of it, then plan, think and design the same kind of atlas for every state in India. The owner asked for a deeper version of the task, not a bigger one. This brief is the prompt for that work. Read all of it, and run Phase 0 before writing any page.

## 0. How this brief was written

Four questions came first.

1. **What would a top professional do that the request does not ask for?** A climate services team (the kind at a national meteorological service, or a group that supplies risk information to disaster managers) would not start from maps. They would do six things the request leaves out.
   - **Start from a decision.** They would name the decisions a district heat atlas changes:
     - where a district heat action plan targets cooling spaces, water points and work-hour rules
     - which months a state's call circular has to fund
     - where a heatwave alert needs a second language or a different channel

     Then they would choose indicators that serve those decisions, not every layer that can be computed.
   - **Match the unit to the data.** Projections come on a grid of about 25 km. A sub-district smaller than a grid cell gets a number the data cannot tell apart from its neighbour's. The Telangana atlas says so itself: "Projections have a 27 km grid. They show broad patterns and not differences between neighbouring mandals. CURE holds only two grid points." A professional publishes projections at the unit the grid supports (districts, or groups of sub-districts), and observed fields finer only where the observation grid is finer.
   - **Validate before publishing.** Reanalysis-derived heat indices are compared with station records and India's own gridded observations, state by state. An indicator that fails the test in a state is held there, with the reason stated.
   - **Keep uncertainty in view.** Show the model median with its spread and how many models agree on the sign of the change, never the median alone. Show warming levels (1.5 °C, 2 °C) beside fixed periods, as the IPCC's Sixth Assessment Report does, so the choice of scenario does not carry the whole message.
   - **Weight by area and people.** Each polygon's value comes from every grid cell that touches it, weighted by the share of the cell inside it, and where relevant by the people living there. It never comes from the single nearest grid point, which is the Telangana atlas's stated method ("Mandals take the nearest grid point").
   - **Question the economic model before reusing it.** The atlas's own limits call its Ghosh input-output spillover "an upper bound". The supply-driven Ghosh model is also contested in the input-output literature as a model of quantities. Applying national elasticities to each state assumes each state's sectors respond like India's average. A professional would examine this before publishing a single rupee figure, or leave it out.
2. **The rawest material, not the digested kind.**
   - Gridded daily and hourly fields, not the atlas's charts:
     - ERA5 and ERA5-Land hourly temperature, dewpoint, wind and radiation
     - the NEX-GDDP-CMIP6 daily files for each model
     - the India Meteorological Department's gridded daily rainfall and temperature
   - Station records (NOAA GSOD and ISD, already read by the city history pipeline).
   - Boundaries with their official codes:
     - the Local Government Directory's codes for states, districts and sub-districts
     - the Census 2011 sub-district polygons
     - a crosswalk between the two
   - Population counts:
     - Census 2011 Primary Census Abstract tables
     - WorldPop grids for the distribution within a district
   - District survey and administrative tables as published: NFHS-5 district fact sheets, RBI branch lists, PMGSY road records, Central Ground Water Board well levels. Never secondary indices built from them.
   - The Telangana atlas itself, but only as a benchmark to compare against. It states no licence for its code or data, so nothing from it is copied.
3. **The methods and tools** (Section 4):
   - area-weighted and population-weighted zonal statistics
   - heat indices computed by the Liljegren method and the UTCI polynomial (the repo already holds a tested port of ECMWF's thermofeel in `city-heat/heat-indices-core.js`)
   - ensemble statistics:
     - median and spread
     - sign agreement, after the IPCC AR6 approach to robust signals
     - warming levels
   - trend tests that allow for autocorrelation (Theil-Sen with a modified Mann-Kendall test)
   - validation scores against observations: bias, correlation of yearly counts, and hit rate of hot days
   - topology-preserving simplification and integer quantization, so neighbouring districts keep one shared border
   - build-time SVG drawn by the repo's own Node builders, with a table for every figure
4. **What, other than Claude or the owner, shows the result is right?** (Section 7)
   - **Observations.** India Meteorological Department gridded data and station records agree with the reanalysis-derived indicators, within stated tolerances, state by state.
   - **An independent benchmark.** For Telangana, the Telangana atlas's own published figures, and the reason for every difference.
   - **Conservation.** District populations add up exactly to the Census state totals. Polygon areas agree with official areas within a stated tolerance. Zonal weights add up to one.
   - **Agreement with figures the site already holds.** State aggregates of the projections agree with the World Bank CCKP national averages in `data/site/national-futures.json`.
   - **Published studies.** Trends agree in sign and order of size with checked, peer-reviewed India heat stress studies.
   - **A rerun.** Anyone rerunning the pipeline from the cached raw files gets byte-identical bundles.
   - **People who use such numbers.** A review route to a climate scientist, a district disaster management officer and a reviewer with a disability for accessibility, prepared and sent only with the owner's approval.

## 1. The question beneath the request

The request is not "a map of every state". The question underneath it is: **for each district in India, what does the record show about how hot the hot season has become, how much hotter it may get, and who lives where that heat lands, said with the precision the data supports and no more, so that a district team can act on it?**

Three tensions follow, and they shape the work:
- **Precision against honesty.** Finer maps look more useful, but past the data's resolution they show noise. Depth here means publishing each indicator at the unit the data supports and saying why.
- **Comparison against the site's rules.** Hard rule 5 forbids ranking or scoring places. A map coloured by a value, or a "worst third", orders places. Section 8 asks the owner where the line falls.
- **Coverage against weight.** Every state means about 780 districts and more than 6,000 sub-districts. On a low-end phone, a reader loads one state at a time and never downloads the whole country.

## 2. What exists today (verify in Phase 0; never trust this list)

- **City-level heat:**
  - `/atlas/` ("Atlas of Asia's heat") maps heatwaves and cities.
  - City pages carry heat today, history, districts (WorldPop, marked above or below the middle district, never ranked), water pulse and open maps.
- **National scaffold:** "Heat resilience, stage by stage" on country pages. `data/site/national-futures.json` holds CCKP country averages. `data/site/heat-indices-cities.json` holds afternoon WBGT and UTCI for covered cities, computed with the thermofeel port.
- **Heat futures:** CCKP CMIP6 projections for the grid cell nearest each city (`research/2026-11/heat-futures/extract.py`, netCDF4, a one-off Python step the owner allowed).
- **Maharashtra:** Akola, Nanded and Jalgaon pages show regional ERA5-Land background, since no station passed the history rules for them.
- **The India heat action plan archive** (`/resources/heat-action-plans/india/`): plans by state, district and city, with an automated equity review of selected plans.
- **The partner API** (`workers/api/`): prepared and not yet live. Pages come first; tools follow only once pages pass.

Phase 0 confirms each of these from the code and counts what exists, never from this list.

## 3. The raw material (leads to check; none is a fact until staged and checked)

Each source needs four things settled in Phase 0: keyless access, its licence, its size, and how it will be cited. A source that needs an account, a key or a paid tier is out unless the owner approves it in Section 8. That includes Google Earth Engine and the Copernicus Climate Data Store, which CLAUDE.md lists as not built because they need accounts.

| Purpose | Raw source (lead) | Keyless route to test | Notes |
|---|---|---|---|
| Observed heat, hourly | ERA5 and ERA5-Land hourly | ERA5: the public analysis-ready copy on Google Cloud (ARCO-ERA5, anonymous read). ERA5-Land: Open-Meteo's archive (already used, rate-limited) | Phase 0 measures requests, time and GitHub Actions minutes for every district point or grid cell |
| Observed temperature and rain, India's own record | India Meteorological Department gridded daily data (rain 0.25°, temperature 1° or finer, as published) | Direct download from IMD Pune's data pages | The validation reference. Licence and terms checked and quoted |
| Stations | NOAA GSOD and ISD | Already read by `tools/city-history/` | Station rules as in city history: 80% of years, 15 missing days a year at most |
| Projections | NASA NEX-GDDP-CMIP6, daily, per model, SSP2-4.5 and SSP5-8.5 (and SSP1-2.6 where available) | The public AWS Open Data bucket (anonymous) | Bias-corrected against a global observation product. Check it against IMD before trusting it |
| Boundaries and codes | Local Government Directory (codes); Census 2011 sub-district polygons; community-maintained boundary files (licence to check) | Direct download | Districts created since 2011 need a crosswalk with area shares. Every boundary carries "indicative" wording |
| People | Census 2011 PCA; WorldPop (CC BY 4.0) | Direct download | No projection of 2011 counts without a stated method. The Telangana atlas grew every mandal at its district's rate and said so |
| Vulnerability, district | NFHS-5 district fact sheets; RBI branch lists; PMGSY; Central Ground Water Board well levels; VIIRS night lights | Direct download each; licence checked | Each indicator states what it is a sign of and what it is not ("night lights are indirect signs", in the Telangana atlas's words) |
| Benchmark | Telangana Climate Atlas pages and key messages | Read only | No code or data copied (no licence stated). Credited as the inspiration on the method page |
| Economy (only if Section 8 allows) | MoSPI state GSVA; the India MRIO table for 32 states (Zheng et al. 2026, Scientific Data, doi:10.1038/s41597-026-07227-x); Jain, O'Sullivan and Taraz 2020 (doi:10.1080/21606544.2020.1727776) | Staged and checked like any source | The atlas reports elasticities of 8.0%, 1.8% and 1.7% per 1 °C by sector group. Confirm them from the paper's own words before any use |

Every source is staged in one batch, `data/inbox/2026-12-india-heat-atlas/` (`research/2026-12/india-heat-atlas/stage.js`, `month: 2026-12-india-heat-atlas`), with the terms each line rests on. A line reaches a page only when `found()` confirms them.

## 4. Methods and tools

**Pipeline shape (offline, not at page load).** One-off extraction scripts live in `research/2026-12/india-heat-atlas/`, following the precedent of `heat-futures/extract.py`. They read raw files, cache them where the licence allows, and write small per-state JSON under `data/atlas-india/<state>.json`. The builders read those files; nothing fetches at page load. Python with xarray, zarr, netCDF4, geopandas and exactextract, and mapshaper from npm, are new dependencies. They need the owner's approval (Section 8). Without it, Phase 0 reports what plain Node can do and what is lost.

**Unit of analysis, decided per indicator.** For each indicator and state, compute the ratio of grid cells to polygons. Publish at sub-district level only where the median sub-district holds at least one whole cell of the indicator's grid, or the indicator comes from a finer source. Otherwise publish at district level, and say on the page why the finer unit is not shown. The rule is written in `atlas-core.js` and tested.

**Zonal statistics.** Each value is weighted by the share of each grid cell's area inside the polygon. Hazards that people feel are also given population-weighted (WorldPop) beside the area-weighted value, both labelled. A district never takes the nearest grid point. A state value is computed from the grid cells, never by averaging district values.

**Indicators (a short list chosen for decisions, not every layer).**
- Observed, 1981 to the latest full year:
  - days over 40 °C from March to May
  - nights with a minimum above 26 °C and above 30 °C (two fixed lines, each with its source)
  - hours of afternoon WBGT above 28 °C and above 32 °C, by the Liljegren method from hourly fields, using the repo's port. WBGT is calculated in the sun with the hourly radiation, not by the fixed-sun approximation the Telangana atlas uses, which "can overstate heat stress" on cloudy or windy days in its own words
  - UTCI in the afternoon
  - the longest run of hot days
- Projected (2021 to 2040 and 2041 to 2060, plus warming levels of 1.5 °C and 2 °C):
  - days over 40 °C
  - warm nights
  - the hottest day

  Each comes as the ensemble median, 10th and 90th percentiles, and the number of models agreeing on the sign. Every projected value names its model reference period. Observed and projected lines are never joined, as the Telangana atlas also says ("They should not be joined into one line").
- Who lives there (district): people (Census 2011 and WorldPop), and a short set of conditions that decide whether protection can be used, with its NFHS-5 or administrative source:
  - households with electricity
  - drinking water on premises
  - clean cooking fuel
  - women's schooling
  - older persons' share

  No composite index is built. The Telangana atlas made the same choice: "Combining the measures would need weights that have not been agreed."

**Trends.** Theil-Sen slopes with a modified Mann-Kendall test that allows for autocorrelation. A trend is shown only when its record passes the city-history completeness rules, and always with its period.

**Validation.** For each state and observed indicator:
- bias and correlation of yearly counts against IMD gridded data and every GSOD station that passes the station rules
- the hit rate of hot days

Thresholds are set in Phase 0 and written into `atlas-core.js` before any result is seen, so they cannot be tuned to pass. An indicator that fails in a state is held there, with "Not shown here: the record and the observations disagree by more than the test allows", and the scores are shown on the method page.

**Geometry.** Simplify with shared borders kept, using mapshaper or an equivalent topology-aware step. Quantize to integers on a fixed viewBox for each state. Emit relative SVG path strings. Budget: under 60 KB for a state's district paths and under 150 KB for its sub-district paths, both gzipped. The whole country is never sent to a reader. An all-India outline at district level is drawn once, if Section 8 allows a national map.

**Rendering.** The Node builders draw every map and chart as SVG at build time. Each figure has:
- a data table that is visible without JavaScript
- a CSV beside it
- its source and period in its caption

A small page script (an IIFE with "use strict") adds the place picker, `?state=&district=&ind=&scn=` in the address, and keyboard focus on polygons. It loads a state's JSON only when a reader asks for it, and handles the loading, no-network, error and empty states. Colours come from the site's tokens: a sequential heat scale from `colour-rules.js`, with `--ev-*` kept for evidence strength. The colour values quoted in the outside summary are not the site's and are not used.

**Words.** One text module, `tools/atlas-india-text.js`, holds the page and llms-full.txt words. Every claim is either a checked line or a computed figure with its source and period. Readings are labelled "Common Shade's reading".

## 5. What it is not

- Not a ranking of states, districts or sub-districts. Nothing is listed in order of a value, and nothing is scored.
- Not a forecast, a warning or a safety threshold. A fixed line such as 40 °C or WBGT 32 °C is a counting line with its source, never a medical limit.
- Not a measure of protection, preparedness or performance. Vulnerability layers describe conditions in the sources, never a government's work.
- Not finer than the data. No sub-district projections where the grid cannot tell sub-districts apart.
- Not an economic loss estimate, unless Section 8 allows one under the conditions there.
- Not a copy of the Telangana atlas. That atlas is credited as the inspiration and used as a benchmark only.

## 6. Phases (each merges once its checks pass)

**Phase 0: feasibility, baseline and the rules written down.** Verify every source in Section 3:
- keyless route
- licence, quoted
- size
- time and Actions minutes for one state

Then:
- Count boundaries: districts in the Local Government Directory against Census 2011, and new districts needing the crosswalk.
- Fix the unit rule, the validation thresholds and the size budgets in `atlas-core.js`, with fixtures, before any result is computed.
- Reproduce three Telangana figures from raw data as a dry run: days over 40 °C, rainy days and a projected change.

The outputs are `research/2026-12/india-heat-atlas/BASELINE.md` (counted by `baseline.js`, never typed) and `feasibility.md`. **Stop and report to the owner if any core source needs an account or if one state takes more than a day of Actions minutes.**

**Phase 1: the spine for all of India.**
- Boundaries with codes, the 2011-to-current crosswalk with area shares, and geometry for every state at district level.
- WorldPop and Census population joined.
- Conservation checks: population sums, areas and zonal weights.

No hazard is published yet. The only output is the spine and its check.

**Phase 2: observed heat, validated.** Compute the observed indicators for every state at the unit the rule allows, then run validation. Publish only what passes, state by state. Write the validation report with its scores. Compare Telangana's figures with the Telangana atlas's and explain every difference (nearest point against area weighting, the WBGT method, periods).

**Phase 3: projections with their uncertainty.** NEX-GDDP-CMIP6, every model available for both scenarios, area-weighted by district: median, spread, agreement and warming levels. Then the consistency test against the CCKP national averages the site already holds.

**Phase 4: the pages.**
- An India atlas section. Phase 0 decides between `/atlas/india/` beside the existing atlas and a new address, after reading `/atlas/`.
- One page per state, with every district's panel in no-JavaScript tables, and one printable two-page sheet per state.
- A district's panel on the pages that already cover a place in it: the Akola, Nanded and Jalgaon pages first, replacing their regional background where the district record passes.
- Links from each district to its plans in the India heat action plan archive, and to the plan's equity review where one exists.
- A method and limits section on every page.

**Phase 5: who lives there, and where heat and conditions meet.** Add the district conditions from NFHS-5 and administrative sources, each with what it is and is not a sign of. Add the overlap view only in the form the owner chooses in Section 8.

**Phase 6: reach.**
- llms-full.txt through the text module, and open data in `data/static/atlas-india/` (each file under 100 KB).
- Partner API tools (`get_district_heat`, and a listing that is alphabetical with no filter on a value), added only once the pages pass.
- Learning agenda questions, share text, growth entries, and a State of the field hook where an edition's argument uses the atlas.

**Phase 7 (only if Section 8 allows): the economy, examined.** A method note first:
- what the Ghosh model assumes, and the critique of it
- the elasticities as their paper reports them, and whether they transfer to a state
- a sensitivity range

Publication follows only if the owner approves after reading the note.

## 7. How we will know it is right (none of these is Claude's or the owner's opinion)

1. **Observation agreement.** Every published observed indicator passes the validation test fixed in Phase 0, state by state, against IMD gridded data and passing stations. The scores are on the method page, and a failing state is held with the reason.
2. **The Telangana benchmark.** For Telangana, the observed hot days, rainy days and projected changes agree with the Telangana atlas within the stated tolerance, or the difference is explained by a named method choice. The comparison is published on the method page with credit.
3. **Conservation.** Each state's district populations add up exactly to the Census 2011 state total. Polygon areas agree with official areas within the tolerance set in Phase 0. Every polygon's zonal weights add up to 1, within a stated tolerance.
4. **Consistency with what the site already shows.** Each state's projected change, averaged up to India, agrees with the CCKP national figures in `national-futures.json` within the stated tolerance, or the difference is explained (model set, grid, period).
5. **Published studies.** At least three checked peer-reviewed studies of observed heat or heat stress trends in India are staged. The atlas's trends agree with them in sign and order of size, or the difference is named.
6. **A rerun.** `reproduce.js` reruns the pipeline from cached raw files and gets byte-identical bundles. It also runs on GitHub.
7. **Fixtures:**
   - a district split since 2011
   - a sub-district smaller than one grid cell, published at district level with the reason
   - a state whose WBGT fails validation and is held
   - a year with too many missing days
   - a model missing a scenario
   - a reader with no network
   - a state with no plan in the archive ("Not found in the archive", describing the archive)
8. **People.** `review-route.md` names the kinds of reviewers (a climate scientist at a national or state research institution, a district disaster management officer, a reviewer with a disability for the maps and tables) and what each is asked to try. It is prepared and sent only with the owner's approval.
9. **The site's own checks.** A new `tools/check-atlas-india.js` and `tools/check-atlas-india-ui.js` (browser), plus check-all, voice, editorial lint, contrast, targets, weight, layout shift and the 320px reflow at 200% text.

## 8. Decisions for the owner before Phase 1

1. **New dependencies for the offline pipeline.** May the one-off extraction scripts use Python with xarray, zarr, netCDF4, geopandas and exactextract, and may mapshaper be added as a development dependency? The recommendation is yes, for `research/` scripts only, with nothing added to pages. Without them, sub-district work is limited and area weighting is approximated in Node.
2. **Accounts.** Keep to keyless sources only, which rules out Earth Engine and the Climate Data Store, or allow one free research account? The recommendation is keyless only, as now. Phase 0 reports anything lost.
3. **How far to show comparison between places.**
   - (a) State at a time only, with no national map.
   - (b) A national district map on a continuous colour scale, with no ordered lists and no classes named "worst".
   - (c) As (b), plus the overlap view.

   The recommendation is (b), with the overlap redesigned as fixed lines only: "districts where days over 40 °C rose by at least N and fewer than M% of households have water on premises", each line with its source and no terciles. Within-state terciles, as the Telangana atlas uses, order places and conflict with hard rule 5.
4. **Sub-district level.** Publish sub-districts only where the unit rule passes (recommended), or districts everywhere for now?
5. **The economy.** (a) Leave it out (recommended for now). (b) A method note only. (c) Publish state figures with ranges after the note is approved.
6. **Pilot order.** Maharashtra first, since its three city pages are waiting on district records (recommended); Telangana first as the benchmark; or all states at once after Phase 2's validation passes.
7. **The Telangana atlas.** Credit it on the method page as the inspiration and benchmark (recommended). Prepare, and do not send, a note asking its publisher about a data licence and a comparison, for the owner to decide on.

### The owner's decisions (12 December 2026)

The owner accepted every recommendation above: "Agree with your recommendations, design it like a top professional in this field would do here."

1. **Dependencies.**
   - Python with xarray, zarr, netCDF4, geopandas and exactextract is allowed, for the one-off scripts in `research/2026-12/india-heat-atlas/` only.
   - mapshaper may be a development dependency.
   - Nothing is added to pages.
2. **Accounts.** Keyless sources only. No Earth Engine and no Climate Data Store. What is lost is in `research/2026-12/india-heat-atlas/feasibility.md`.
3. **Comparison: option (b).**
   - A national district map on a continuous colour scale, with no ordered lists and no classes named "worst".
   - The overlap view is fixed lines only, each with its source and no terciles: the observed days over 40 °C rose by at least 5 a year, and fewer than 50% of households have drinking water on premises. Both values are fixed in `atlas-core.js`.
4. **Sub-districts** are shown only where the unit rule passes.
5. **The economy is left out.** Phase 7 is not done.
6. **Pilot order:** Maharashtra first.
7. **The Telangana atlas** is credited on the method page as the inspiration and benchmark. `research/2026-12/india-heat-atlas/telangana-note.md` is prepared and not sent.

## 9. Quality bar

- UX, DX and AX at once.
  - Every map has its table, visible without JavaScript.
  - It is fast on 3G: a state's data loads only when a reader asks for it, and the weight budget is recorded.
  - Contrast is AA, targets are at least 24px, and nothing scrolls sideways at 390px, or at 320px with text at 200%.
  - Polygons can be reached with the keyboard.
  - Each failing check says what to fix.
  - The page and llms-full.txt never differ.
- Voice:
  - no should or must, and no em dashes
  - no blame words about any government, department or district
  - a gap is "not found in the sources read", describing the sources
  - every reading is labelled Common Shade's
  - every fixed line names its source
  - no individual is named
  - boundaries are called indicative
- Counts come from the build, never typed. This brief's own figures (about 780 districts, more than 6,000 sub-districts) are estimates for planning only, replaced by Phase 0's counts.
- End each phase by listing the files changed, the checks run, and every inconsistency found between this brief, CLAUDE.md and the code.
