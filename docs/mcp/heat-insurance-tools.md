# Heat insurance tools: MCP-ready contracts (not served yet)

Common Shade has an MCP server (`workers/api/`, tools listed on /for-ai/), and it does not serve the tools below. This file specifies the tool contracts a future adapter can expose. Each contract uses the same functions as the website (`heat-insurance/insurance-core.js`, version `1.0.0`) and the same versioned data (`/paying-when-heat-strikes/insurance/products.json`, dataset version `1.0.0`), so an agent gets the same evidence and limitations as a reader.

**Boundaries for any adapter:**
- Read-only.
- No personal data about policyholders.
- No accounts, and no confidential proposals accepted without a separate privacy and security design.
- Tools never bind cover, submit applications, initiate payments, quote premiums or make underwriting decisions.
- Every result carries `version`, `assumptions` or `note`, and `limitations`. An adapter passes these through unchanged.

| Tool | Function | Data |
|---|---|---|
| `search_insurance_programmes(filters)` | `search(products, filters)` | products.json |
| `get_product_version(product_id)` | `getProduct(products, id)`; also accepts a risk-finance id or an alias | products.json |
| `compare_product_designs(product_ids)` | `compare(products, ids)` | products.json |
| `get_index_data_requirements(index_type)` | `getIndexDataRequirements(type)` | built in (editorial) |
| `assess_design_gaps(structured_concept)` | `assessDesignGaps(concept)` | none |
| `simulate_illustrative_payouts(series, contract_parameters)` | `simulatePayouts(series, params)` | caller's series |
| `get_financing_options(context)` | `getFinancingOptions(context)` | built in (editorial) |
| `build_product_concept_brief(structured_inputs)` | `buildConceptBrief(inputs, precedents)` | optional products |

## Schemas

### search_insurance_programmes
- **Input:** `{ country?: string, status?: "active"|"pilot"|"paused"|"ended"|"unclear"|"proposed"|"historical", category?: "direct-heat"|"adjacent"|"concept"|"infrastructure", text?: string }`
- **Output:** `{ ok: true, version, results: [{ id, name, status, category, countries[], evidence_check }] }`
- **Source and evidence dates:** each product's `sources[]`, `last_checked` and `evidence_check`.

### get_product_version
- **Input:** `{ product_id: string }`, for example `"prod-sewa_wcs_2024"`, `"sewa_wcs_2024"` or the alias `"sewa_2024"`.
- **Output:** `{ ok: true, version, product }`. The product holds identity, partners, contract, data, delivery, finance, results, limits, sources and origin.
- **Errors:** `not_found`.
- **Rules:**
  - Missing values are the string `"not found"`, never `0`.
  - Money keeps its currency and kind.

### compare_product_designs
- **Input:** `{ product_ids: string[] }` (at least two).
- **Output:** `{ ok: true, version, fields[], rows: [{ field, values[] }], products[], note }`
- **Errors:** `need_two`.

### get_index_data_requirements
- **Input:** `{ index_type: "daily-max-temperature"|"heat-index"|"night-minimum"|"consecutive-days" }`
- **Output:** `{ ok: true, version, index_type, variable, needs[], cautions[], note, limitations[] }`
- **Errors:** `unknown_index`.
- **Status:** Common Shade's summary, not a data endorsement.

### assess_design_gaps
- **Input** (all optional strings): `{ beneficiaries, loss, timing, premium_payer, loss_data, index, index_reason, dataset, distribution, complaints, existing_protection, geography }`
- **Output:** `{ ok: true, version, checks: [{ field, label, status: "documented"|"missing"|"uncertain"|"needs professional review", reason }], note, limitations[] }`
- **Never returns:** a compliance certification or a score.

### simulate_illustrative_payouts
- **Input:**
  - `series`: `[{ date: "YYYY-MM-DD", value: number|null }]`
  - `contract_parameters`: `{ threshold: number, comparison: ">"|">=", min_days: integer >= 1, payout_per_event: number >= 0, payout_per_extra_day?: number, max_events?: integer, aggregate_cap?: number, coverage_start?: date, coverage_end?: date, missing: "break"|"skip", currency: string, units: string, rounding?: integer }`
- **Rules, stated in every result:**
  - An event starts when `min_days` consecutive qualifying days fall inside the coverage period, and ends at the first day that does not qualify.
  - A new event needs that reset.
  - `missing: "break"` ends a run at a missing day; `"skip"` ignores the missing day.
  - Payout per event is `payout_per_event + payout_per_extra_day × (days − min_days)`.
  - `max_events` and the aggregate cap apply in date order.
  - Rounding is applied once, at the end.
  - The time zone and day boundary are those of the series given.
- **Output:** `{ ok: true, version, currency, units, events: [{ start, end, days, peak, payout, limited_by? }], total, days_in_cover, missing_days, assumptions[], limitations[] }`
- **Errors:** `no_series`, `bad_parameters`.
- **Limits:**
  - Without observed loss data the result shows payout behaviour only, not basis risk or welfare.
  - It is not a forecast and not a price.

### get_financing_options
- **Input:** `{ context?: object }`, which is echoed back.
- **Output:** `{ ok: true, version, options: [{ id, label, when, carries_risk, note }], note, limitations[] }`
- **Status:** an editorial comparison; no route is recommended for a specific case.

### build_product_concept_brief
- **Input:** the same fields as `assess_design_gaps`, plus optional `precedents: [{ name, status }]`.
- **Output:** `{ ok: true, version, title, sections: [{ h, items[] }], term_sheet: { ... }, gaps[], decisions_still_required[], limitations[] }`
- **Blank fields:** every term-sheet field not supported by the inputs reads `"[to be decided: not supported by the inputs]"`.
- **Never returned:** a premium, a ready-to-sell product or an approval claim.

## Testing

`tools/check-heat-insurance.js` tests these functions on fixtures. The fixtures cover threshold comparison, consecutive days and reset, missing days (break and skip), event and aggregate caps, rounding, design-gap statuses, and blank term-sheet fields. An adapter could wrap them with the official MCP SDK; that SDK would be a new dependency, which the repository's rules say needs the owner's agreement first.
