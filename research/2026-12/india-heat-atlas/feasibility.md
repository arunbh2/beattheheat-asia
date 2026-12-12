# India, district by district: feasibility (Phase 0)

Measured on 12 December 2026 from a cloud container (about 3.5 MB/s to AWS us-west-2) and planned for GitHub Actions, which is free for this public repository (20 jobs at once, 6 hours each). Every source below was reached **without an account or a key**. The brief's two stop conditions were tested:

- **No core source needs an account.** The losses are listed under "What is lost".
- **No state needs more than a day of Actions minutes.** The projections cover all of India in one pass, so their cost is shared across states rather than paid state by state (see the table).

Sources are staged for the content check in `data/inbox/2026-12-india-heat-atlas/` (`stage.js`). A licence or credit reaches a page only once `found()` confirms its words.

## Sources

| Purpose | Source and keyless route | Licence, as the source states it | Size | Cost |
|---|---|---|---|---|
| Projections | NEX-GDDP-CMIP6, AWS Open Data bucket, anonymous HTTPS (`nex-gddp-cmip6.s3-us-west-2.amazonaws.com`) | "all NEX-GDDP-CMIP6 outputs are made available under a blanket Creative Commons Zero license (CC0)" (registry page) | 35 model folders. One file is one model, variable and year, about 250 MB, global, chunked one day at a time, so a file is read whole | All India in one pass: per model, tasmax and tasmin for 1985-2014 and 2015-2100 under two scenarios, 404 files, about 100 GB. Measured here: 59 s for two files on two threads. On Actions: one job per model, 20 at a time. Estimated at 1 to 2 hours a job and 35 to 70 job-hours in all, shared by every state |
| Warming levels | IPCC AR6 WGI Atlas repository, `warming-levels/CMIP6_Atlas_WarmingLevels.csv` (raw.githubusercontent.com) | CC BY 4.0 (`LICENSE.md`) | 34 model runs, with crossing years for 1.5, 2, 3 and 4 °C under four scenarios | Seconds |
| Observed daily temperature | NOAA CPC Global Unified Temperature, 0.5°, 1979 on, through PSL's OPeNDAP server (the India box is read directly, not the global file) | NOAA PSL data, no licence terms on the page that loaded. Cited as the dataset's own attributes state ("CPC GLOBAL TEMP V1.0") | India box about 5.6 MB a year for each variable | About 45 years × 2 variables in minutes, run here |
| India's own record (validation) | India Meteorological Department, Pune: gridded maximum and minimum temperature 1° (1951-2024), rainfall 0.25° (1901-2024), by the form on each data page (a POST with the year) | No licence is stated on the pages. The files are used for validation only and never redistributed. Scores computed from them are published with credit | Temperature 1.4 MB a year, rainfall about 25 MB a year | Minutes |
| Stations | NOAA GSOD, yearly per-station files at ncei.noaa.gov | NOAA public data. Non-US stations carry WMO Resolution 40 conditions on international commercial use, which do not apply to this non-commercial use | 1.8 MB index a year | Minutes |
| Current districts | geoBoundaries gbOpen IND ADM2 (2021, from "Pathways Data Pvt. Ltd., lgdirectory.gov.in"), ADM1 and ADM3 | Open Data Commons Open Database License 1.0. Derived geometry is shared under ODbL with credit | ADM2 48 MB, 735 features (the API says 736). ADM1 36. ADM3 6,820 | Run here |
| 2011 districts | DataMeet maps, `Districts/Census_2011/2011_Dist.shp` | CC BY 4.0 (README) | 641 polygons, 10 MB | Run here |
| People and official areas | Census 2011 table A-01, from the Census NADA catalogue (download 46152, xlsx) | Government of India publication, cited as published | 35 states and union territories, 640 districts, 5,988 sub-districts, each with population and area | Run here |
| Where people live within a district | WorldPop 1 km UN-adjusted 2011 (`ind_ppp_2011_1km_Aggregated_UNadj.tif`) | CC BY 4.0 | 18.3 MB | Run here |
| Benchmark | Telangana Climate Atlas pages, data file and key messages PDF | None stated, so read only: figures compared, nothing copied | | |

## What is lost, and what stands in

1. **Hourly ERA5 at 0.25°, so WBGT and UTCI by district.** The public analysis-ready copy (ARCO-ERA5 on Google Cloud) stores one time step per chunk for the whole globe.
   - Afternoon hours from March to May for 45 years and the seven variables the Liljegren method needs come to an estimated 290 GB at 0.25°. That is not practical without the Climate Data Store's subsetting, which needs an account.
   - The 1° regrid in the same bucket (about 23 GB for the same hours) is practical, but under the unit rule a 1° cell (about 11,700 km² at 20° N) is larger than the median district in every state. It could only be published at state level.
   - Phase 2 therefore publishes **no district WBGT or UTCI**, and says why on the method page. A state-level WBGT from the 1° regrid is the next step, held until it can be validated (fixture: "a state whose WBGT fails validation is held").
2. **The Local Government Directory's current list.** lgdirectory.gov.in loads, but its downloads sit behind a form. District codes come from the 2021 geoBoundaries edition, which was drawn from the directory, and from the Census 2011 codes. Districts created after 2021 are not separated.
3. **NFHS-5 district fact sheets.** rchiips.org timed out from here. They are tried from GitHub in Phase 5 and, failing that, the district tables on data.gov.in that need no key.
4. **The World Bank CCKP API** answers 403 from here. The site already holds its national averages (`data/site/national-futures.json`, read 9 December 2026), which is all the consistency check needs.

## Choices this forces, written down before any figure

- **The observed record is CPC at 0.5°.** It is a station analysis, not a reanalysis. It sits between IMD's own 1° temperature grid and the 0.25° projections, and its median cell (about 3,000 km² at 20° N) is smaller than the median district in most states.
  - It shares many stations with IMD's grid (both draw on the global exchange of station reports), so agreement with IMD partly reflects shared stations. The method page says so.
  - The station test uses only stations that pass the city history rules.
- **Projections are shown as change against each model's own 1995-2014.** NEX-GDDP-CMIP6 is bias-corrected against a global observation product, not IMD.
  - Absolute projected counts show only where the models' own 1995-2014 is within the tolerance of the observed record (`projectedCheck` in `atlas-core.js`).
  - Changes always show, with their spread and agreement.
- **Units.**
  - The 0.5° observed grid is published by district: Census sub-districts (median area well under one cell) fail the unit rule, so no sub-district figure is shown.
  - The 0.25° projections are also published by district.
  - `unitFor()` decides state by state and its reason is printed.

## Rules fixed before results (`atlas/india/atlas-core.js`, `RULES.fixed = 2026-12-12`)

- **Unit.** Publish at the finest level whose median polygon holds at least one whole grid cell.
- **Completeness.** A year counts with at most 15 missing days, and at most 3 in any month.
- **Validation against IMD** (state by state, yearly counts, at least 20 common years):
  - |bias| ≤ max(3 days, 25% of IMD's mean)
  - correlation ≥ 0.7
  - hit rate of hot cell-days ≥ 0.6 where IMD holds at least 30 of them
  - a count under one a year in both records passes as rare in both
- **Validation against stations.** The median correlation, station against its own cell, is at least 0.5 where two or more stations pass.
- **Projections.**
  - Absolute values show where |model baseline − observed| ≤ max(5 days, 30%).
  - A sign is robust when at least 80% of at least five models agree (IPCC AR6 Atlas simple approach).
  - Warming-level windows are 20 years centred on the IPCC Atlas crossing year.
- **CCKP.** Agreement within max(5 days, 25%) for counts, and 0.5 °C for the hottest day.
- **Conservation.**
  - District populations add up exactly to the Census 2011 state totals (largest remainder).
  - Each 2011 district's parts add up to 1 within 1e-6.
  - At least 90% of 2011 districts have a polygon area within 10% of the Census area.
  - State areas agree within 3%.
- **Budgets** (gzipped where stated):
  - district paths under 60 KB a state, gzipped
  - sub-district paths under 150 KB a state, gzipped
  - each open-data file under 100 KB
  - a state's page data under 100 KB, gzipped
- **Overlap lines.**
  - The observed days over 40 °C rose by at least 5 a year.
  - Fewer than 50% of households have drinking water on premises.
- **Trend.** Theil-Sen with the modified Mann-Kendall test (Hamed and Rao 1998), α = 0.05. It matches pymannkendall's `hamed_rao_modification_test` on the fixture in `tools/check-atlas-india.js`.

## Outcome of the spine run (12 December 2026)

The rules above were fixed before the run. Two of them did not pass, and the lines stay where they are.

- **Area test: 88.9%.** 569 of the 640 Census 2011 districts have a polygon area within 10% of the area the Census prints, against a fixed line of 90%. The median gap is under 1%. The 71 districts outside it fall into three groups:
  - Jammu and Kashmir and Ladakh (17): the Census areas and the drawn boundaries do not describe the same ground, and districts carved in 2006-07 (Kishtwar from Doda, Bandipore from Baramula and others) are drawn to the newer lines.
  - Districts split in 2011 or soon after (Ghaziabad and Hapur, Shrawasti and others): the open 2011 boundary set draws some of them to the newer line, so one polygon holds land the Census counted in its neighbour.
  - Coasts and islands (Lakshadweep, Kolkata, South 24 Parganas and others): the polygon takes in lagoon, river or tidal water the Census leaves out.
- **Consequence.** Population is still exact by state: every 2011 state's total is shared out to today's districts by largest remainder. But a 2011 district outside the tolerance may lend a wrong share of its people to the district it was split into. Every page whose state holds one of these districts says so, names them beside the population figures, and treats the figures as approximate there. Heat indicators are area-weighted on today's boundaries, so they are unaffected.
- **State areas outside 3%.** Islands are drawn with their reefs and lagoons, so these two are recorded, not tuned:
  - State area, Andaman & Nicobar: 7426 km² against 8249 km². The open boundary is simplified around many small islands.
  - State area, Lakshadweep: 211 km² against 30 km². The polygon includes the lagoons.
  Heat figures there are read on the drawn polygons, and the unit rule decides whether a district or only the state is shown; the pages for both carry this note.

`tools/check-atlas-india.js` fails if either record is missing or if a district outside the tolerance is not named on its state's record.

## The Telangana dry run (three figures)

The benchmark figures, read from the key messages (staged `iha-tca-km`):

1. Days above 40 °C from March to May: "26.7 a year in 1985–2014", against the models' own baseline (15 models, median grid point).
2. The same: "39.2 in 2027–2047" under SSP2-4.5, so a projected change of 12.5 days.
3. Nights above 30 °C: "0.2 a year" in 1985-2014.

The atlas reproduces each by its own method (area-weighted, every model available, 20-year periods) and by the benchmark's (median grid point, 2027-2047, 1985-2014) as a sensitivity check. The comparison and every difference are written in `telangana-comparison.md` once the projections have run. The two methods are expected to differ for named reasons: weighting by area against taking the median point, the model set, and the periods.
