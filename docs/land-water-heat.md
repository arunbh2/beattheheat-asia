# Land, water and heat: how the parts fit, and how to reuse them

`/cities/land-water-and-heat/` ("Where will the water and shade come from?") takes a team from a decision, through a map, to a site visit and a one-page brief. It uses CoRE Stack's public tools as links only: no iframe, no request at build or run time, no key, no copied data.

## The parts, none of which depends on a city page

| Part | Where | What it holds |
|---|---|---|
| Resources and layers | `data/land-water-heat/resources.json`, `layers.json` | Stable ids (`lwr-*`, `lwl-*`), the address, whether an account is needed, dates checked and tested, and the evidence lines each rests on |
| Coverage | `data/land-water-heat/places.json` | For each place: the provider's exact state, district and tehsil names, whether figures loaded, census district code, and lines on the city's own water |
| Where it applies | `eligible(city, places)` in `cities/land-water-and-heat/core.js` | Returns `landscape`, `field` or `none`. A plain function: it takes records and touches no page |
| Paths | `data/land-water-heat/journeys.json` | Five decisions (`market-water`, `waiting-shade`, `water-service`, `farm-dry-spell`, `who-loses`), each with its layer, evidence lines, questions on site and links to published solutions |
| Evidence | `research/2026-12/land-water-heat/claims.js`, batch `2026-12-land-water-heat` | Ids `lw-*`. A line shows only when `found()` confirms its words |
| Reader | `tools/land-water.js` | `records()`, `line(key)`, `shown()`, `usable()`, `problems()`: the one way to read all of the above |
| Field brief | `CORE.QUESTIONS`, `clean()`, `text()`, `EMPTY` in `core.js`; `/print/land-water-field-brief/` | The questions, how answers are cleaned and turned into text, and a blank A4 sheet |

`tools/build-land-water.js` draws the page, the blocks on city pages, the card on /cities/ and the llms text. `tools/land-water-text.js` holds the words. Another page can use the data and the reader without either.

## When a place is not covered

1. The map lists the place's tehsil and its figures loaded: a link to the map, called context around the place.
2. India, but not listed, or figures missing: field steps only, and the page says why.
3. Outside India: no link to the map. The questions and the blank sheet still work anywhere.

A neighbouring district, the nearest pond, a district average or a shared name never stands in for a place. Ahmedabad and Hyderabad are districts, tehsils and cities with one name; the page says a tehsil is not the city.

## What it cannot say

- Which source fills a particular tap, school or clinic. That is what the visit establishes.
- Anything about heat: no heat layer or heat warning was found in CoRE Stack.
- Ward or street conditions, or what is happening today.
- Map layers did not load in our test browser. Lists and figures did.

## Links to the taxonomy and the graph

No term, classification or statement was added. Paths link to solution records, and those records carry the approved classifications (`evidence/heat-taxonomy/connections/record-index.json`). In edition 0.1.0-beta.7 two of the linked records, `passive_urban_waterbodies` and `passive_mobile_farmworker_shade`, have none yet. The guide's own data is registered as "excluded" in `tools/taxonomy/collections.js`.

## Privacy

The brief is saved only on Save (`cs-land-water-v1`), and Delete removes it. The address carries only `?city=<id>`. Nothing is sent, and nothing a reader writes becomes evidence.

## Changing it

Edit the data or the words, then `node tools/build-static.js`. After a coverage change run `node research/2026-12/land-water-heat/inventory.js` too. Checks: `tools/check-land-water.js` (fast) and `tools/check-land-water-ui.js` (browser). To remove it, revert the merge and rebuild; a saved brief stays in the reader's browser until they clear it. What was read, what was left out and when to look again: `research/2026-12/land-water-heat/README.md`.
