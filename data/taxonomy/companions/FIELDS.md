# Companion records: field dictionary (Prompt 04A)

A companion record qualifies a statement without changing it. The statement keeps its id, version and content hash; the companion names all three in `target`. Schema: `data/schema/taxonomy/companion.schema.json`. Engine: `tools/taxonomy/companion.js`. Not public.

## Envelope (every kind)
| Field | Meaning |
|---|---|
| `id` | `cmp-` and a short name. Stable, never reused. |
| `kind` | applicability, conditions, evidence, disagreement, quantity, time, assumption or scenario. |
| `target.statement` | The statement's id (`assertion:slice-NN`, `ev4a-xNN`, or `fixture:` for tests). |
| `target.version`, `target.contentHash` | The statement as read. If either no longer matches, the companion is **stale**. |
| `status` | draft, approved or retired. Approved needs `reviewRef` of the form D-NNNN from the decision log; a string alone never confers approval. |
| `material` | true when the statement would mislead without this qualifier. A statement whose material qualifier is not active is **withheld**. |
| `validFrom`, `validUntil` | Dates. Past `validUntil` the companion is **expired**. |
| `body` | The kind's own fields (below). |
| `refs` | Sources: `sourceId`, a precise `locator`, and the `terms` the source check found. |

States, computed, never typed: invalid, stale, expired, not yet valid, inactive (not approved), active. Only active counts.

## applicability
`sourceContext` (where the evidence comes from) and `targetContext` (where a reader would use it: `synthetic` or a `record`) stay apart. Each `fact` names a `dimension`, what the source says, what the target is, a `judgement` (comparable, materially different, unresolved, outside scope) and `why`. There is no score, rating or weight.

## conditions
Items, each with a `role`: necessary, enabling, limiting, exception, dependency, alternative; `text`; an optional `concept`; and `known`: documented, or not documented in the sources read.

## evidence
`evidenceKind`: association, causal estimate, mechanistic hypothesis, implementation record, simulation, projection, recommendation, formal requirement. `resultKind`: measured, modelled, observational association, participant-reported, author interpretation, contract term, official text. Optional `design` and `comparator`.

## disagreement
`relation` to `other`: supports, qualifies, challenges, contradicts, replicates, updates, supersedes; a `reason`; and `comparability` (comparable, materially different, unresolved) with the `differences`. Relations are listed side by side; nothing counts them into a verdict.

## quantity
`measure` (the measurement identity), `value` or null with `nullReason` (not reported, not applicable, withheld, not measured), optional `range` (low, high), `unit`, `baseline`, `comparator`, `denominator`, `timeBasis`, `currency` (ISO 4217) and `priceYear`.
Operations (`combine`: add, subtract, compare) are refused unless measure, unit, baseline, denominator, time basis, currency and price year all agree. Temperatures are never added. Air, surface, land surface, mean radiant, WBGT and wet-bulb temperature are different measures. Coverage is not payout, commitment is not expenditure, unique people are not person-days, households are not people.

## time
`what` (observed, effective, published, risk period, activation, valid) with `from`, `to` or `at` as partial dates (`year`, optional `month`, optional `day`). A partial date keeps its precision; comparing two that overlap gives "unknown".

## assumption
`text`, `whose` (source, Common Shade, reader) and `sensitivity`: what changes if it does not hold.

## scenario
`label`, `kind` (synthetic or source scenario) and `settings`. A synthetic scenario is never evidence.
