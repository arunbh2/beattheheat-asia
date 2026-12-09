# A national heat resilience scaffold

**Implementation brief, written for the agent that will carry it out. Status: drafted on 9 December 2026 from a consultancy's workflow slide the owner shared ("Helping countries put in place national heat resilience plans"). Not started: it waits for the owner's go and the decisions in section 8.**

---

## 1. The question beneath the request

The slide shows a three-stage workflow that a consultancy sells to one country at a time:
- **Stage 1**: assess current and future heat at regional level. Global climate models are downscaled to national grids.
- **Stage 2**: understand heat at building and personnel level, through microclimate models and an urban digital twin. Impact on infrastructure is read through air temperature, radiation, humidity, wind and the urban heat island. Impact on people is read through UTCI, PET and WBGT.
- **Stage 3**: deliver infrastructure solutions (planning, active and passive cooling) and personnel solutions (conductive and convective cooling garments, ventilation, recovery shelters).

Policy levers sit under each stage: climate in urban planning, research funding, design guidelines, cool-surface and green-roof standards, efficiency certification, greenery grants, heat stress advisories, workplace heat-stress management and cooling centres.

The real question is not how to copy the slide. It is **how a national team in any covered country can walk the same chain of reasoning in the open, without a consultancy, a supercomputer or a budget**. That team might be a met service, a disaster authority, an urban, health or labour ministry, or the civil society around them. The chain also has to reach the people the slide's engineering frame leaves out.

Four things the slide does not carry decide whether a plan protects anyone in South and Southeast Asia:
1. **Warning and response.** Alerts people actually receive, and a health system that knows a heatwave has begun.
2. **Income and care.** Rest that does not cost a day's pay, social protection, insurance, and care for older persons, persons with disabilities and children.
3. **People without an employer.** Street vendors, home-based workers and farm workers are not reached by cooling vests or recovery shelters.
4. **Who holds each step, who pays, and whether it worked.** These are the relational and learning layers.

Common Shade already covers much of this on separate pages. The scaffold connects them per country in the order a plan is made, and says plainly where the records are thin.

## 2. What exists today (verify in Phase 0, never from this list)

| Stage | Already built | Gap |
|---|---|---|
| Know: climate now and ahead | `/heat-futures/` (World Bank CCKP CMIP6, p10, median and p90, SSP1-2.6, SSP2-4.5 and SSP3-7.0, per city grid cell); city station history (NOAA, with ERA5-Land as background, `tools/city-history/`); the El Niño outlook (`data/site/enso-outlook.json`); NASA POWER (`tools/open-data/`) | City cells only; no national view; no downscaled spread below about 25 km |
| See: places | City districts (WorldPop), `osm-places`, water pulse, Tool Finder records (DUCT, heat vulnerability methods) | No surface heat or urban heat island layer; no settlement or building form; no local climate zones |
| See: people | Wet-bulb wall (`wetbulb-core.js`, tested against CoolProp); estimated WBGT (Bureau of Meteorology approximation, `city-heat/heat-core.js`); ILOSTAT, World Bank and WHO country figures; disability, equity and setting guides | No UTCI; WBGT by approximation only; few subnational people figures |
| Protect (not on the slide) | WMO CAP warnings, `/social-protection/`, insurance hub, `/community-cooling-spaces/`, `/rest-without-losing-income/`, `/heat-and-disability/`, health and equity pages | Not assembled per country in plan order |
| Act: levers | Solutions library, cooling-trap tiers, setting guides, `/act/workplace-heat-law/` (with its decision tool), Signals, India heat action plan archive, `/heat-risk-assessment/` | No per-country map of levers, recording found or not found, the holder and the source |
| Fund | `/fund/public-finance/`, the two other Fund lenses, `/heat-economy/`, funding records, `/opportunities/` | No per-country money view |
| Learn | Signals milestones (`implementation-observed`, `evaluated`), the learning agenda, State of the field | Not tied to a plan's levers |
| Plan | `/plan/` workbook (city scale, browser-only, printable) | No national scope |

## 3. The design: five stages, one country record

```
 KNOW            SEE              PROTECT                  ACT & FUND             LEARN
 climate now  →  where and who →  warn · care · income  →  levers · holders · $ →  did it work?
 and ahead       places, people   (missing on the slide)   (the slide's stage 3)   (the loop back)
```

The rules are the site's own:
- One canonical record per country is read by every view, the text twin and the partner API.
- Each figure keeps its source, year and what it is not.
- Countries are alphabetical and never compared side by side, scored or ranked. There is no national "vulnerability index".
- An empty stage reads "Not found in the sources read" and describes the records, not the country.
- Microclimate models (ENVI-met, DUCT, WRF runs) are linked, never run. Where a country has such a study, the scaffold names it and who holds it.

### Stage 1, Know
- A national grid view built from the same CCKP indices `/heat-futures/` already reads: hot days, hot nights and the hottest day, with p10, median and p90 for each period and scenario. A one-off extraction writes a small file per country (aggregated to admin-1 where the boundaries are open, otherwise a coarse grid). Never edit it by hand. A reproduce script spot-checks it.
- Observed records: station history where a station passes the existing rules, regional background otherwise, exactly as on city pages.
- El Niño context through `facts()`, never as a trigger.
- A slot for **the national figure, where one is published**. The met service's own projections and thresholds are named first and credited, and Common Shade's figures sit beside them as context. Legitimacy comes before completeness.

### Stage 2, See
- **Places:** settlement extent (JRC GHSL), local climate zones (the global LCZ map), building footprints (Overture, or the Microsoft or Google open sets), and the `osm-places` counts. All of these are pre-processed once per city. Surface temperature (MODIS, Landsat or ECOSTRESS) comes only if the owner approves an account (section 8), labelled "land surface temperature, not air temperature".
- **People:** age structure (WorldPop), informal work by sex (ILOSTAT), electricity access, urban share, and subnational survey indicators (DHS) where open. Disability appears only as the sources describe it.
- **Indices for people, with stated methods.** Both go in one shared core file, tested against reference values written by a one-off Python script (the `reference.py` pattern of the wet-bulb wall), with the method and its limits on the page:
  - WBGT by the Liljegren method, from Open-Meteo hourly inputs (temperature, humidity, wind, shortwave radiation)
  - UTCI from its published polynomial, with mean radiant temperature approximated and labelled

  PET is not built (it needs a full body-heat model): say so. No heat-stress category is shown beside an estimate, as with Heat today.

### Stage 3, Protect (the stage the slide leaves out)
- Warning: the CAP feed from the WMO register, who issues alerts, and whether thresholds are published (found or not found).
- Health: surveillance and hospital preparedness, from checked sources only.
- Cooling spaces, social protection, insurance and rest without losing income: the country's records from the existing pages, in plan order.
- Groups: older persons, persons with disabilities, children, outdoor and home-based workers, each only where a source describes them.

### Stage 4, Act and fund
- **The lever map.** The slide's levers plus the missing ones become a fixed checklist (kept stable so the page reads the same over time):
  - planning and design guidelines
  - cool-surface and green-roof standards
  - appliance efficiency standards
  - building codes
  - workplace heat rules
  - heat action plans (national and city)
  - advisories and warning thresholds
  - cooling centres
  - social protection and insurance
  - research funding

  For each country, each lever reads one of three states:
  - **found**: a document checked through `verify-sources.yml`, with its own words
  - **announced**: a Signals milestone
  - **not found in the sources read**: with what was searched

  Never "missing", "failed" or "lagging".
- **Holders.** Each lever names the institution its source names (met service, urban ministry, labour, health, finance, utility, city). This uses the role-ledger pattern of `/heat-economy/who-keeps-it-running/`: an empty role means no one is named in the sources read. This is the relational layer: a plan moves at the speed of the handoffs between these holders.
- **Money.** It comes from the Fund lenses, funding records and open aid data (OECD CRS by purpose code, World Bank projects), kept in each source's own currency and frame, and never summed.
- Each lever links to the solutions library, setting guides and the workplace law tool, so a gap leads to options, never to a verdict.

### Stage 5, Learn
- What each lever is expected to change (from its own source), and any evaluation found (Signals `evaluated`). An evaluation is not proof of cause.
- Open questions go to `data/site/learning.json`. Each State of the field edition can say what moved.

### The national workbook
`/plan/` gains a national scope:
- The same five stages as fill-in steps, pre-filled only with the country's checked records.
- Owners and dates are the team's own.
- It stays in the browser (localStorage or the address), prints as a plan skeleton, and exports as JSON or Markdown.
- No score, no completeness percentage, nothing about any person.

## 4. Data and open APIs

Fetching runs on GitHub (the `tools/open-data/` pattern: plain fetch, last good copy kept and marked stale, written only on change). The browser reads only same-origin files and the approved live services. Every † item is checked in Phase 0 (terms, licence, keyless access, rate limits) before any code relies on it.

**Keyless (fits hard rules 1 and 3)**

| Need | Source | Notes |
|---|---|---|
| Projections | World Bank CCKP (in use) | Extend from city cells to the national grid or admin-1 |
| Downscaled projections | Open-Meteo Climate API† (HighResMIP, about 10 km) | Same provider as live heat; check non-commercial terms and attribution |
| Raw downscaled CMIP6 | NASA NEX-GDDP-CMIP6 on AWS Open Data† | One-off Python extraction (netCDF4, as `extract.py`) |
| Observed | NOAA GHCN and GSOD, Open-Meteo archive (ERA5), NASA POWER (all in use) | Existing station rules apply |
| Hourly inputs for WBGT and UTCI | Open-Meteo forecast and archive (in use) | Mean radiant temperature approximated, labelled |
| Settlements and form | JRC GHSL†, global LCZ map†, Overture Maps† or the Microsoft or Google building sets† | Static; pre-aggregate per city; each file under 100 KB |
| Places | OpenStreetMap Overpass (in use) | ODbL credit travels |
| People | WorldPop, ILOSTAT, World Bank, WHO GHO (in use); DHS Program API† | Subnational where open |
| Boundaries | geoBoundaries† (open, CC BY) | Admin-1 only |
| Warnings | WMO CAP register (in use) | — |
| Policies and laws | Climate Policy Radar open data†, ILO NATLEX pages, CLASP policy data† | Leads only; every record passes `verify-sources.yml` |
| Aid flows | OECD CRS SDMX API†, World Bank projects API† | Purpose codes; never summed |

**Needs a free account or key (the owner decides; not built without a yes)**
- Copernicus Climate Data Store: ERA5-HEAT (UTCI and mean radiant temperature, ready-made) and CORDEX South Asia and Southeast Asia
- NASA Earthdata and Copernicus Data Space: land surface temperature
- Google Earth Engine
- IATI Datastore, EM-DAT, Global Data Lab subnational HDI

**Linked, never run:** ENVI-met, DUCT, WRF, PET.

## 5. Phases

0. **Baseline and source check.** Done by a script, counted, never typed (`research/2026-12/national-scaffold/BASELINE.md`):
   - for each covered country, which of the five stages have records today
   - every † source checked for terms, licence and keyless access
   - the country record schema, with its README
   - the lever checklist fixed

   Stop and ask before Phase 1 if a source's terms do not fit.
1. **Know and See: places.** National grid and admin-1 projections and form layers, through a workflow, with each file under 100 KB and a reproduce script.
2. **See: people.** `heat-indices-core.js` (WBGT by Liljegren, UTCI) with reference tests, a fast check and a browser check. The existing WBGT approximation stays wherever it is shown today, unless the owner chooses otherwise.
3. **Protect, Act and fund.** The heaviest stage: research batches by country (`data/inbox/2026-12-national-<cc>/`), levers found or not found with holders, and Signals records only through the refusing script.
4. **The country views and the national workbook.** Pages, llms-full.txt through one text module, the partner API (`/v1/country-scaffold`, an MCP tool), share text, search, menu tier 2 and the hub.
5. **Learn and reach.** Learning agenda entries, a printable two-page sheet per country, and a State of the field hook.

Each phase merges on its own once its checks pass (subject to the owner's go).

## 6. Quality bar

- Every line passes the gate (`found()`). Readings are labelled "Common Shade's reading"; proposals are labelled.
- No ranking, scoring, "best", "lagging" or cross-country tables. Countries are alphabetical, one at a time.
- Voice: no should or must, no em dashes, no wrongdoing words, no named people.
- Each index says what it is not ("an estimate for a place, not a person's exposure"; "surface temperature, not air temperature").
- Fast on 3G, works without JavaScript (every stage readable as HTML), AA contrast, 24px targets, no sideways scroll at 320px with text at 200%.
- UX, DX and AX at once. Each failing check names the fix, and the page and llms-full.txt never differ.
- `tools/check-national-scaffold.js` checks:
  - schema
  - gate
  - lever states
  - no ranking words
  - files under 100 KB
  - stage order
  - workbook export
  - page and twin agree

## 7. What this is not

- Not a consultancy product, a certification or a readiness score.
- Not a forecast or a personal warning.
- Not legal, investment or medical advice.
- Not a substitute for a country's met service, ministries or their own studies. It is a scaffold that credits them and shows where the records are thin.

## 8. Decisions for the owner before Phase 1

1. **Scope of "any country".** The countries Common Shade covers first, with a schema that works anywhere, or open to any country from the start (which stretches the "South and Southeast Asia" positioning)?
2. **Where it lives.** A "Heat resilience, stage by stage" section on each existing country page plus `/plan/national/`, or its own section such as `/national-heat-plans/<country>/`? Both are tier 2 in Act.
3. **Accounts.** May a free Copernicus or Earthdata account be used for surface temperature and ERA5-HEAT? Without one, Stage 2 has no heat island layer and UTCI is computed with approximations.
4. **The pilot.** One country first (India has the most records, through the heat action plan archive; a smaller country tests thin records honestly), or two side by side?
5. **The pen-holder.** Who the workbook is written for first: the met service (Stages 1 and 2) or the disaster or urban ministry (Stages 3 to 5). This sets the order of the views and the wording of the workbook.
