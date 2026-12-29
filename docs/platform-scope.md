# What the platform is, and where its evidence is from

Where the evidence comes from is a property of the evidence, not a boundary of the platform. Common Shade is for anyone working to protect people from extreme heat, wherever they are; its evidence grows place by place, source by source.

Three things are kept apart:

| | What it says | Where it is written |
|---|---|---|
| Platform scope | extreme heat, in any place | `DESCRIPTOR`, `SHORT`, `FOOTER` in `tools/platform-text.js` |
| Present coverage | the regions and countries the evidence is from today | `data/site/coverage.json`, and `COVERAGE` built from it |
| Future coverage | more places, as credible sources are found and checked | `SCOPE` in `tools/platform-text.js`, shown on `/approach/#coverage` |

## Writing about place

- A line that says what Common Shade *is* names no region: titles and descriptions of the homepage, the footer, `/for-ai/`, `llms.txt`, `openapi.json`, the feeds, the partner API and MCP server.
- A page, dataset, tool or brief about particular places keeps them in its name: "Workplace heat law in Asia", "Extreme heat in 25 Asian cities", "India, district by district". Never widen it to "global".
- Do not claim coverage the site does not have. Where a reader or an assistant could take the open scope for worldwide evidence, `COVERAGE` and `NO_RECORD` stand beside it.
- A place with no record has not been covered yet. That is never a finding about the place.

`tools/check-platform-scope.js` keeps this: it reads the identity lines, searches every published file for a sentence that ties the whole platform to one region or claims worldwide evidence, and tests that the coverage statement is still true.

Kept as they were: published State of the field and Signals editions, taxonomy editions, the growth log, research records and films already made.

## Adding a country or a region

Add a place when its first checked records are ready, never to fill a map.

1. `data/site/coverage.json`: add the country under its region, or a new region. This sets the coverage wording everywhere, the places a knowledge-base record may name, the Living Knowledge ledger and the region names on pages.
2. The parts that keep their own list because each collects from particular sources. Add the place where it is wanted:

| Part | Where its places are listed |
|---|---|
| Country snapshots and open-data feeds | `tools/open-data/regions.json` |
| Cities, live heat and the ticker | `data/core/LIVE_CITIES.json`, `data/core/CITY_PROFILES.json` |
| Weekly search for studies | `PLACES` in `tools/living-evidence/harvest.js`; `COUNTRIES` and `CITIES` in `tools/living-evidence/extract.js` |
| Heat in the news and recent papers | `tools/fetch-news.js`, `tools/fetch-research.js`, `news.js` |
| Signals | `PLACES` in `tools/signals-harvest.js`, `NAME` in `tools/signals-context.js` |
| Opportunities and funding | `tools/funding-harvest.js` |
| Heat network place filter | `REGION` and `BEYOND` in `heat-network/network-core.js` |
| Businesses, "works in the region" | `ASIA` in `tools/build-economy.js` |
| Evidence map, "from the region" | `ASIA` in `tools/build-pages.js` |
| Tool Finder, "how it applies in Asia" | `geography.asia_applicability` in each tool record |
| Drawn maps | `images/asia-map*.svg`; a place outside the drawing needs a new map |

These lists decide what is *searched*, so widening one adds records for a person to review each week. That is why they are not joined to the coverage file.

3. Build and run the checks. "Mainly" in the coverage sentence is tested against the evidence map; when most studies come from elsewhere, the check says so and the sentence is rewritten by hand.

The partner API needs no change: its place and country queries take any text and answer with an empty list where there is no record.
