# Country records for the national heat resilience scaffold

One file per country read lever by lever, named by the country's slug in `tools/open-data/regions.json`
(`india.json`, `bangladesh.json`). Read through `tools/national-model.js`; shown on the country page as
"Heat resilience, stage by stage" and in `/plan/national/scaffold.json`, the partner API and llms-full.txt.

```json
{
  "slug": "india",
  "examined": "YYYY-MM-DD",
  "read": "What was read for this record, in one or two sentences.",
  "levers": {
    "<lever id from LEVERS in tools/national-model.js>": [
      { "state": "found | announced", "text": "What the source shows, in the site's voice.",
        "holder": "Who holds the next decision, only where a source names one",
        "sources": [ { "id": "<staged source id>", "terms": ["words the source check must find"] } ] }
    ]
  },
  "finance": {
    "<finance question id from FQ>": [ { "state": "found", "text": "...", "sources": [ { "id": "...", "terms": ["..."] } ] } ]
  }
}
```

Rules:
- An entry shows only when every source it names passed `verify-sources.yml` with every term found (`found()` in
  `tools/source-gate.js`); otherwise it is held back and named in the build output.
- A lever with no entry that shows reads "Not found in the sources read". That describes the records, not the country.
- A country with no file reads "Not yet examined" for every lever.
- Cite a source already checked in another batch by its existing id. New sources go in
  `research/2026-12/national-scaffold/stage.js` (batch `2026-12-national-scaffold`).
- No scores, ranks or comparisons between countries. Name institutions, never individuals.
- Check: `node tools/check-national-scaffold.js`.

## money.json (how public money can reach a heat action)

`money.json` in this folder is not a country file (`tools/national-model.js` skips it). It is read by
`tools/national-money.js`:

```json
{
  "countries": {
    "<slug>": [
      { "kind": "fund | law | calendar | code | recurrent", "heat": "named | not-named (optional)",
        "recurrent": "optional note on running costs", "text": "What the rules read say, in the site's voice.",
        "sources": [ { "id": "<staged source id>", "terms": ["..."] } ] }
    ]
  },
  "cofog": { "about": "...", "source": "nw-cofog", "levers": { "<lever id>": ["<code>", "<name>"] } },
  "pefa": { "about": "...", "source": "nw-pefa-climate", "questions": [ { "label": "...", "term": "...", "q": "..." } ] }
}
```

- A line shows only when every source it names passed with every term found; `heat` says whether heat is named in
  the rules read, which describes the rules read, not the country.
- The COFOG reading per lever is Common Shade's, labelled; a PEFA question shows only once its own term was found.
- New sources go in `research/2026-12/national-100x/sources.js` (batch `2026-12-national-100x`).
- Unit costs are not kept here: they are `data/static/heat-unit-costs-<country>.json`, written by
  `research/2026-12/national-100x/costs/harvest.js` (never by hand).
