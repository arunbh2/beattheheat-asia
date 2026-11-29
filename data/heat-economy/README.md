# data/heat-economy: where heat's costs land

The heat economy model (Phase 1 of `briefs/heat-economy-1000x-prompt.md`). Build-only: read by `tools/heat-economy.js`, shown at `/heat-economy/where-costs-land/` (built inside the heat economy hub by `tools/build-economy.js` through `tools/build-heat-economy.js`) and in llms-full.txt. Words: `tools/heat-economy-text.js`. Check: `tools/check-heat-economy.js`.

## flows.json

One record per checked statement that a cost of heat lands somewhere.

| Field | Meaning |
|---|---|
| `id` | `f-` and lowercase words; stable, never renumbered |
| `channel` | one of the 13 channels in `CHANNEL` (`tools/heat-economy.js`): work, health, household, energy, water, food, firms, markets, infrastructure, public, finance, macro, protection |
| `place` | `{ country, area }`: a country code from `living-knowledge/lk-core.js` `COUNTRY`, or `ASIA`, `WORLD`, `LAB`; `area` only as the source names it |
| `first`, `lands` | actors in `ACTOR`: where the cost first falls and where it ends up; `lands` is `null` when the source does not say. Editorial reading |
| `ref` | `{ claim: "<batch>/<id>" }` for a claim in `research/2026-11/<batch>/confirmed.json`, or `{ source, terms, text }` for a staged source whose every quoted term `verify-sources.yml` found (the batch is found by `tools/source-gate.js`); the text is then written from those terms |
| `figures` | optional; each `{ value, unit, year, scope, method }`, plus `currency` and `period` where they apply. `value` appears word for word in the cited text |
| `method` | observed, reported, administrative, modelled, estimate or guidance |
| `visibility` | routine (a budget, plan or programme counts it), studied (a study or report documents it; no routine count found) or uncovered (outside records or protection). Editorial reading |
| `reading` | one sentence: Common Shade's reading of where the cost lands, labelled on the page |

## Rules

- A record whose claim or terms have not passed the source check is held back and named in the check output; nothing unconfirmed shows.
- Figures are never added, averaged, converted or ranked. A figure whose value is not in its checked text, or that lacks its frame, is refused.
- To add a record: cite a confirmed claim from an existing batch, or stage a new source in a batch (`data/inbox/<batch>/`), run `verify-sources.yml`, then cite its found terms. Run `node tools/check-heat-economy.js`.
