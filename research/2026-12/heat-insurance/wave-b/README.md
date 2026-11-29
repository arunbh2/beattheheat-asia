# Heat insurance, research wave B

Research for `briefs/heat-insurance-brief.md` (sections 4, 5, 6, 7, 10, 13, 14 and 19): Asian adjacent products, independent evaluations of index insurance, regulatory references and how fit weather datasets are for contracts. It does not repeat the schemes in `research/2026-10/riskfin/R1-R7.json`.

## Files

- `records.json`: organisations (6), products (1), regulation (3), datasets (4) and evaluations (4). Every value rests on a claim with staged terms; otherwise it reads exactly "not disclosed", "not found" or "not applicable".
- `sources.js`: the 11 sources read, with metadata. `stage.js` adds every term the claims cite and writes `data/inbox/2026-12-heat-insurance-wave-b/sources.json` and `README.md`. It refuses a claim whose source is not staged, and a staged source that no claim cites.
- `check-terms.js`: a dry run of `verify-sources.yml`. On 29 November 2026 it found all 47 terms in all 11 sources.
- `read.py`: a helper that fetches a source once and prints the sentences that match. Terms were copied from the text it printed.
- `search-log.json`: what was searched, including the non-English attempts, what was found and excluded, unreachable hosts, unverified leads and gaps.
- `_cache/`: local copies used by the helpers. They are scratch files, not deliverables.

## Next step

Run `.github/workflows/verify-sources.yml` with `month: 2026-12-heat-insurance-wave-b`. A record reaches a page only once every term its claims rest on was found on GitHub.

## How to read the records

- **The product.** `prod-aic-laghu-fasal-kawach` is a filed policy wording with high temperature covers.
  - It is a crop cover (adjacent), not cover for workers' lost earnings.
  - Its status is "unknown": the wording does not show whether, where or how it was sold.
  - Thresholds and payout rates sit in term sheets that were not found.
- **The regulation.** `reg-in-bima-vistaar-2022` is an order setting up a committee, not a rule in force. `reg-in-sandbox-faq` describes testing under relaxations, which is not market authorisation.
- **The evaluations.** All four are independent.
  - None evaluates a heat index product.
  - Each covers drought, dry-spell or crop index insurance. Read them for lessons on design, demand and basis risk, not as evidence on heat.
- **The datasets.**
  - The IMD gridded temperature is the only dataset with a documented contract use: the Laghu Fasal Kawach wording names it as one possible settlement source.
  - For NASA POWER, ERA5-Land and CHIRTS-ERA5, contract use reads "not found".
  - CHIRTS-ERA5's wet bulb globe temperature is estimated, not measured at a workplace.

## Gaps

These are listed in `search-log.json`.

- **Products and organisations:**
  - No new Asian direct-heat product beyond riskfin.
  - No new material on community organisations or distributors.
- **Regulators:**
  - Four could not be read: the Philippines, Pakistan, Bangladesh and Nepal.
  - Thailand, Malaysia and Sri Lanka returned nothing.
  - Indonesia and Viet Nam were not searched in depth.
- **Datasets:** no licence or revision policy was found in readable official text.
- **Unverified lead:** a workers' payout figure stays unverified, because its primary source was blocked.
