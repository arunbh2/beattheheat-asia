# Akola, Nanded and Jalgaon, with El Niño preparation, and a heat news section on every city page

**Implementation brief, written for the agent that will carry it out. Status: approved by the owner on 6 December 2026 (decisions in section 7); in progress.**

---

## 1. The question beneath the request

The owner asked for three more Indian cities (Akola, Nanded and Jalgaon) "like every other city", with a specific reading of what each can prepare for El Niño, and for a news section on every city page that follows heat and El Niño in that city, in English or the city's own language.

The visible request is "add three cities". The real question is harder:

**What does a mid-sized city in the dry interior of Maharashtra, with less data, fewer institutions and less press than Delhi or Mumbai, need from Common Shade to prepare a hot season that an El Niño may make worse, and how does the site say so without saying more than the evidence holds?**

Three things follow from that question.
- **These are the cities `/el-nino-and-cities/` was written for.** That page speaks to India's Tier 2 and Tier 3 cities in general. Akola, Nanded and Jalgaon are the first chance to show its advice landing in three real places, each with its own heat season, water source and public spaces.
- **Thin evidence is the normal case here, not a failure.** Many sections will honestly read "Not found yet" or "No checked estimate found yet". The site already has the words for this; the three cities make them visible, and that visibility is itself useful to funders and researchers.
- **A news section is a new kind of city content.** Every other city section rests on checked sources. Headlines are leads, not evidence. The section shows what is being reported and never turns a headline into a claim.

## 2. What exists today (from the code, 6 December 2026)

**Cities.** 22 city profiles in `data/core/CITY_PROFILES.json` (build-only, written to `/cities/profiles.json`). The India cities are Delhi, Mumbai, Ahmedabad, Kolkata, Chennai, Hyderabad, Bengaluru and Bhubaneswar. A city reaches the site through these places (each checked when the three are added):

| Where | Source of truth | How a city joins |
|---|---|---|
| City page `/cities/<id>/` and the cities index | `CITY_PROFILES.json` (tagline, heat, hap, loops, orgs, examples, risk) via `tools/build-static.js` | A profile whose every claim cites a source that passed `data/inbox/2026-11-city-heat/` (`research/2026-11/city-heat/batches.json`, `stage.js`) |
| Heat today (estimated WBGT) and the homepage city view | `data/core/LIVE_CITIES.json` (id, name, country, lat, lon, warn) | One row; the warning link names the official issuer (for India, IMD and the state disaster authority, each checked) |
| What heat costs here | `cityBrief()` | "No checked estimate found yet" unless a checked figure exists |
| Districts (wards) | `cityDistricts()`, `.github/workflows/city-districts.yml` | Boundaries and WorldPop figures, read against known totals before publishing |
| Heat over time | `tools/city-history/stations.json`, `city-history.yml`, `check-city-history.js` | A NOAA station within 35 km meeting the year and decade rules; otherwise the page says no station passed |
| Who is doing what | `data/city-ecosystems/<id>.json`, batch `research/2026-11/city-ecosystems/` | A record per city with claims gated by `confirmed.json`; a thin record says so |
| India heat action plan archive | `research/india-hap-archive/India_HAP_Combined_Verified.json` | Already holds Jalgaon (district plan). Akola and Nanded are to be searched; a replacement catalogue, never appended (see its README) |
| Signals ("What is moving here") | `tools/signals-context.js` | A city shows its country's records |
| Heat network, opportunities, businesses, heat economy, living knowledge, foodshed, open data | `ORG_FACETS`, `<!--op-ctx-->`, `<!--hb-ctx-->`, `<!--hx-ctx-->`, `<!--lk-ctx-->`, `FOODSHED` (`<!--fs-ctx-->`), `<!--od-ctx-->` | Each reads the city id or its country; check each builder for a city list it needs extending |
| Heat pulse (counts only, not shown yet) | `tools/heat-pulse/run.js` | City names and older names |
| Open data by city | NASA POWER (`tools/open-data/feeds.js`, `regions.json`) | One row with coordinates |
| Trigger records | `tools/trigger-records.js` (reads `data/city-history/`) | Follows the station record |
| Share, search, llms, sitemap, menu counts | `data/site/share.json` (family pattern for cities), `search-index.json`, `llms.txt`/`llms-full.txt`, `tools/site-counts.js` | Automatic once the page exists; the cities film keeps its caption "The first twelve cities" on purpose |
| El Niño | `data/site/enso-outlook.json` via `tools/enso-outlook.js`; `/el-nino-and-cities/` words in `tools/el-nino-text.js`, claims in `research/2026-11/el-nino-cities/` | `facts()` gives the only allowed outlook sentences; ENSO is context for months-ahead preparation, never a trigger for local action |
| News | `tools/fetch-news.js` (RSS feeds plus GDELT, every six hours by `heat-news.yml`), `feeds/news.json`, `feeds/archive.json`, `/news/` | `CITIES` maps a city named in a headline to its country; no per-city feed exists yet |

**Not built for these three, and not to be built without asking:** Heat futures and the wet-bulb wall cover six fixed cities each; adding cities there changes a validated extraction (`research/2026-11/heat-futures/extract.py`) and is a separate decision.

## 3. Context to research and verify (nothing below is a claim yet)

Each line is a research question, written so the agent knows where to look. None reaches a page until its source passed `verify-sources.yml` with every term found.

- **Akola** (Vidarbha, Amravati division). Questions: the shape of its pre-monsoon heat season and how dry it is; whether the district or municipal corporation has a heat action plan (IMD and the Maharashtra State Disaster Management Authority pages, the district collectorate site, NIUA and NDMA lists); cotton and farm work in the hottest hours; water supply sources and summer shortages; IMD station records near the city (a NOAA station within 35 km for heat over time).
- **Nanded** (Marathwada, on the Godavari). Questions: drought years and how they line up with hot seasons; water supply from reservoirs and tanker dependence; a pilgrimage and transport hub, so crowds in heat; municipal or district plan; station records.
- **Jalgaon** (Khandesh, Tapi basin). Questions: the district heat action plan already in the archive (edition, what it names, as printed); banana and other horticulture and how heat and water stress reach them; brick kilns and construction work if documented; station records.
- **All three, El Niño.** What the checked record says about how El Niño years have related to India's monsoon and pre-monsoon heat (IMD, the El Niño pages' existing claims in `research/2026-11/enso-asia/` and `enso-update/`); how a weak monsoon reaches each city through water supply, farm income and migration. Every El Niño sentence about the current outlook comes from `facts()`; nothing is averaged, typed or predicted locally.

## 4. What to build

### 4.1 Three city pages, like every other city
1. **Research batch** `data/inbox/2026-12-maharashtra-cities/`, staged by `research/2026-12/maharashtra-cities/stage.js`, checked with `verify-sources.yml` (`month: 2026-12-maharashtra-cities`). Reuse ids already staged elsewhere. Add each city's sources to `research/2026-11/city-heat/batches.json` so the existing city-heat gate admits them.
2. **Profiles** for `akola`, `nanded`, `jalgaon` in `CITY_PROFILES.json` through a patch script that refuses an unconfirmed claim (pattern: `research/2026-12/map-cooling-food/patch.js`), keeping the JSON formatting with `ser()`.
3. **Live heat** rows in `LIVE_CITIES.json` with checked coordinates and the official warning issuer.
4. **Heat over time**: add candidate NOAA stations to `stations.json`, run `city-history.yml`, accept only what passes the rules. A city without a passing station says so.
5. **Districts**: run `city-districts.yml` for the three; publish only if figures read correctly against known totals. If ward boundaries are not open, the section stays out and the page says nothing about it.
6. **Who is doing what**: one `data/city-ecosystems/<id>.json` each, in the existing city-ecosystems batch with `claim_scope`. Expect thin records; leave out sections with nothing checked.
7. **Heat action plans**: search for Akola and Nanded plans; if found, add them through a replacement of the combined catalogue (never an append) and update `expected.json`, then `npm run check:hap`.
8. **Woven in**: heat network places (rerun `research/2026-11/heat-network/apply.js` if organisations are added), foodshed lines where a checked source links the city to a crop or market, NASA POWER rows, the heat pulse name list, Signals context (India records), opportunities, businesses and heat economy blocks (country fallback, said so).

### 4.2 "Preparing for El Niño here", on each of the three city pages
A section that applies `/el-nino-and-cities/` to the city, in four parts, all from checked sources and the shared outlook record:
1. **The outlook, in the site's one wording**: the `facts()` sentences, unchanged, with the issuer and date. A note that ENSO is context for months-ahead preparation, and that IMD district forecasts and warnings decide when to act.
2. **What this city's season looks like**: when its heat usually peaks and how dry it is, from the station record or a checked climatology. No projection, no local predictor.
3. **Where people already have to be in the hottest hours**: the places the city's checked sources name (markets, bus stands, pilgrimage sites, farms, kilns, schools), matched to the existing situations in `tools/el-nino-text.js` ("Find the rows that describe your city").
4. **Questions to settle before March**, from the existing El Niño page's checklist, filtered to the situations that apply. Labelled as Common Shade's suggestions, with no "should" or "must".

Words for this section live in a new `tools/el-nino-city-text.js` (shared with llms-full.txt). The section shows only lines whose claims passed. A matching line on `/el-nino-and-cities/` links to the three cities as worked examples.

### 4.3 A heat and El Niño news section on every city page (all 25 cities)
**Goal:** a reader on a city page sees the latest reporting about heat or El Niño in that city, in English or the city's language, with nothing typed and nothing turned into a claim.

- **Fetching, on GitHub only.** A new `tools/fetch-city-news.js`, run by `heat-news.yml` after `fetch-news.js` (same concurrency group), writes `feeds/cities/<id>.json`. It reads:
  - headlines already in `feeds/news.json` and `feeds/archive.json` that name the city or its older names (the heat pulse already keeps these names);
  - GDELT DOC 2.0, one polite query per run covering every city, in English and in each city's language (`sourcelang:marathi`, `bengali`, `thai`, `vietnamese`, `indonesian`, `tagalog`, `nepali`, `sinhala`, `khmer`, `hindi`, `tamil`, `telugu`, `kannada`, `gujarati`, `odia`), with heat and El Niño terms in that language staged in `tools/city-news-terms.js` and checked by a speaker before use where possible;
  - RSS feeds that regional outlets publish for syndication, in the city's language, added only after a probe workflow shows they answer from GitHub's runners (the agent records each probe; no feed is listed from memory).
- **Filtering.** Same rules as the main feed: heat or El Niño terms present, politics and conflict framing left out (`AVOID`), the city or an older name in the headline or lead, at most about two weeks, deduplicated across languages by link.
- **On the page.** A section "Heat and El Niño in the news here" that loads `feeds/cities/<id>.json` from the site's own origin when it nears the screen (no third-party call from the browser, so no change to /privacy/; if the build serves it from raw.githubusercontent.com as `/news/` does, record that in /privacy/ in the same pull request). Each item: headline as published, outlet, date, language label, link. A headline in another language is shown as published with its language named; no machine translation (no paid API, and the owner keeps translations human-reviewed). States: loading, none in the last two weeks ("No reports found in the feeds read in the last two weeks", describing the feeds, not the city), no network, error. Without JavaScript, a link to `/news/` and to the city's feed file.
- **What it never does.** Rank cities by coverage; show counts as a measure of heat; name journalists; quote beyond the headline; turn a headline into a claim on any other section. The heat pulse stays a separate, counts-only file.
- **Archive.** Every headline shown is also kept in `feeds/archive.json` and listed on /sources/, as the main feed does, so nothing cited disappears.

## 5. Checks
- `tools/check-maharashtra-cities.js`: every claim on the three profiles and El Niño sections passed; the outlook sentences are identical to `facts()`; no local prediction; thin sections say so; the three appear in the cities index, search, llms-full.txt, share records and every context block that lists India cities.
- `tools/check-city-news.js`: fixtures for each filter (heat term, older name, `AVOID`, deduplication, language label), the four widget states, no third-party call from the browser, the archive keeps every item shown.
- Existing checks extended where they list cities (`check-city-heat.js`, `check-city-history.js`, `check-city-ecosystem.js`, `check-enso.js`, `check-heat-pulse.js`, `check-hap`).
- The full `node tools/check-all.js`, browser checks included, before the pull request.

## 6. Order of work
1. Inspect every builder in section 2 for a hard-coded city list; write the list into the progress file.
2. Research and stage the three cities' sources; run `verify-sources.yml`; read the excerpts; write claims only from found terms.
3. Profiles, live rows, stations, districts, ecosystems, HAP search.
4. The El Niño sections and the link from `/el-nino-and-cities/`.
5. The city news fetcher, a probe workflow for regional feeds, then the section on all 25 city pages.
6. Checks, docs (a CLAUDE.md section), growth entry, share records, one pull request per phase.

## 7. Decided by the owner (6 December 2026)
- Akola, Nanded and Jalgaon join Heat futures and the wet-bulb wall, and so do the other cities not yet in either: every covered city joins both.
- A city whose checked record is thin is published thin, saying plainly what was not found.
- City headlines load from raw.githubusercontent.com rather than the site itself; /privacy/ says so in the same pull request.
- The three briefs run as three separate pieces of work, cities first, so the open data panels and decision tools are built from the start against places with thin evidence.

## 8. Still stop and ask the owner
- Any regional feed whose terms of use are unclear, and any feed that needs a key or an account.
- Machine translation of headlines (not planned).
