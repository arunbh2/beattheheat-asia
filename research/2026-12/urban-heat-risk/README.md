# Phase 5.8: who protects people before, during and after a hot day

Research and build record for the brief "Who protects people before, during and after a hot day?" (Phase 5.8, December 2026). Read 17 December 2026.

## What was built, and where

No new hub, page or organisation directory: every part sits on a route that already covered its subject.

| Route | Block (markers) | Anchor | What it adds |
|---|---|---|---|
| /plan/field-check/ | `<!--uhr-shade-->` | `#shade-time` | Before summer: shade person-time from observed, simulated or hypothetical counts |
| /plan/investment/warnings/ | `<!--uhr-time-->` | `#act-in-time` | Before the hottest day: warning timeline (authorise, release, deliver) |
| /paying-when-heat-strikes/insurance/tools/ | `<!--uhr-pay-->` | `#pay-when` | After a loss: trigger and loss exercise on a daily series |
| /paying-when-heat-strikes/insurance/ | `<!--uhr-rank-->` | `#who-carries-reinsurance` | The reinsurer ledger (edition, denominator 50, ten named groups) and the SEWA cover by policy year |
| /paying-when-heat-strikes/ | `<!--uhr-compare-->` | `#who-carries-heat-risk`, `#early-action-heat` | Nine mechanisms side by side (who decides, pays, delivers, verifies, carries the risk); humanitarian early action by country |
| /fund/public-finance/ | `<!--uhr-pilot-->` | `#heat-pilot-stages` | The MoHUA 12-city pilot by stage |
| /cities/delhi/ | `<!--uhr-delhi-->` | `#delhi-heat-map` | CSE's Delhi heat map read closely (observation, overlay, simulation, recommendation kept apart) |

The three tools share one passage, "Before summer. Before the hottest day. After a loss.", linking each to the other two. Rules: `urban-heat-risk/uhr-core.js` (`window.CS_UHR`, shared with the check); page script `uhr.js`; styles `uhr.css`. Nothing is stored and nothing is fetched. Without JavaScript the worked examples show as tables.

Words: `tools/urban-heat-risk-text.js` (pages and llms-full.txt). Builder: `tools/build-urban-heat-risk.js`, run in the async tail of `build-static.js` after the pages it writes into. Check: `tools/check-urban-heat-risk.js` (fixtures, 21 negative cases, gate, markers, voice). Glossary: lst, airtemp, hotspot, trigger, riskcarrier (`auto: false`).

## Crosswalk for Phases 5.6 and 5.7

Neither phase exists in this repository. Where the brief expected them, the work joins what does exist:

| Expected from 5.6 / 5.7 | Joined instead to |
|---|---|
| A place to plan shade before summer | Phase 5.4, What to check on the ground (/plan/field-check/) |
| A warnings and early action route | Phase 5.2, Assess a heat investment, warnings part (/plan/investment/warnings/) |
| A financial protection route | Heat insurance and financial protection (/paying-when-heat-strikes/insurance/) and its tools |
| City finance and pilots | The public finance lens (/fund/public-finance/) |

If 5.6 or 5.7 arrive later, move a block by changing its `place()` anchor in the builder; the markers keep a rerun idempotent.

## Evidence

Batch `data/inbox/2026-12-urban-heat-risk/` (`stage.js`, `month: 2026-12-urban-heat-risk`), 18 sources (four already checked in other batches keep their ids). `claims.js` holds every line with its kind, record and terms; a line shows only when `found()` confirms every term. At the last build: 34 of 34 lines shown. The searches are in `ledger.json`; the reconciliation of figures is `RECONCILIATION.md`; what was left out is `dropped.md`.

- "India's Heat Outlook: From Response to Resilience" could not be retrieved. The summary supplied with the brief is not published.
- AM Best's full ranking table is paywalled. It was not bought or worked around; the edition, denominator and ten names come from Insurance Journal's report.
- IFRC GO was read through its public pages and filters (`?appeal=<id>`, `?dtype=19`).

## Open data

`data/static/who-carries-heat-risk.json` and `.csv`: shown lines only, each with source, kind, what it establishes and what it does not; mechanisms; the reinsurer ledger (denominator 50); humanitarian operations; the pilot by stage. No synthetic example, no total of limits, premiums, allocations or payouts.

## Maintenance

- A new AM Best edition: stage the new report of it, change `r-edition` and `r-named` terms, rerun `stage.js`, run `verify-sources.yml`, rebuild. Keep the old edition's year in the line.
- A pilot stage reached (sanction order, release, contract): stage the document, add a line with its city and stage, rebuild. News of money is "reported", never "sanctioned".
- An IFRC activation: stage the GO operation page; a protocol on file never counts as an activation.
- A group in `not_yet_examined` (ledger.json): search, log in `ledger.json`, then either add a line or record "No qualifying public heat-specific evidence located in the sources reviewed as of [date]."
- Rerun `node tools/check-urban-heat-risk.js` after any change.
