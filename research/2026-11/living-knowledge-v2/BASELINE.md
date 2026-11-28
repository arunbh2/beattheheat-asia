# Living Knowledge v2: baseline (28 November 2026, before Phase 0)

Read from the code and data (`tools/living-knowledge.js`, `data/living-knowledge/`, the inbox and the search log), not from the brief.

## Records
- 25 public practices (all published; none held back), 53 claims, 28 sources (one record per study).
- Domains: buildings 8, neighbourhood 4, care 3, work 3, clothing 2, water 2, agriculture 2, food 1.
- Countries (practices touching each): India 17, Bangladesh 4, Indonesia 2, Malaysia 1, Singapore 1, Cambodia 1, Sri Lanka 1, Nepal 1, several (ASIA) 1. Correction: the first brief said 21 practices touch India; 21 was the number of Indian place entries, 17 the number of practices.
- Climate labels: hot-dry 19, hot-humid 9, tropical 2 (a practice can carry more than one).
- Knowledge category: local 11, traditional 8, vernacular 6, Indigenous 0.
- Claim kinds: reported 21, policy 9, measured 9, guidance 6, observed 4, interpretation 4. Five claims carry a structured number (`quant`).

## Source check
- Batch `2026-11-living-knowledge`, one inbox. Six sources are read through a separate `check_url`: Europe PMC full text (Rajasthan study, Indigenous knowledge review), the publisher PDF (Bikaner), and the abstract deposited with Crossref (Malaysian air well, rural Dhaka, Palu) because those journal pages refused the checker.

## Coverage ledger (`coverage()`)
- 19 countries × 8 domains = 152 cells: documented 9, preliminary 8, searched with none located 135.
- Searches: 2 runs, 66 logged queries (Europe PMC and Crossref).

## Checks
- `tools/check-living-knowledge.js` (36 assertions) and `tools/check-living-knowledge-ui.js` (browser, 15 assertions); full `check-all` passed at merge (pull request 375).

## What Phase 0 changes
Families and local instances, links between places, sub-national areas and a coastal flag, cited Köppen classes and a heat type, region (Asia or Elsewhere), language and translation status for local names, typed review entries, several verification batches, deferred cards for scale, and the checks for all of these. Every first-edition record builds unchanged.
