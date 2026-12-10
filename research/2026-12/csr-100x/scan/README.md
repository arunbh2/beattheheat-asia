# Evidence scan: company money and heat protection (Phase D of `briefs/csr-100x-prompt.md`)

A targeted scan, not a systematic review. `search.js` runs fixed queries in Europe PMC and Crossref (first 25 records
each, relevance order) and writes `search-log.json`; `screen.json` records the screening. Run it with
`NODE_USE_ENV_PROXY=1 node research/2026-12/csr-100x/scan/search.js` where outbound traffic goes through a proxy.

Result, 10 December 2026: no record reads company money and heat protection together in a covered country, so
nothing new reaches /understand/csr/. The page's "What is written about company money and heat" keeps its four
checked lines. A study would reach the page only once staged in a batch, checked by `verify-sources.yml` and cited in
`tools/csr-text.js`. The gap is the learning agenda's open question `q-csr-heat`.
