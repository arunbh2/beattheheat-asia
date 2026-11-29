# Heat economy, Phase 2 wave C: health and care, food and farming, markets

Part of `briefs/heat-economy-1000x-prompt.md` (section 6). Flows: `data/heat-economy/flows-wave-c.json`. Batch: `data/inbox/2026-12-heat-economy-wave-c/` (run `verify-sources.yml` with `2026-12-heat-economy-wave-c`). Until the check runs, the 12 flows that cite staged sources are held back by `tools/heat-economy.js`; the 3 that cite claims already confirmed in `research/2026-11/agri-heat/confirmed.json` are public.

## Files

- `queries.json`, `queries2.json`, `search.js`: logged Europe PMC searches (open access, full text). Long queries with `sort=RELEVANCE` returned 503; the sort was dropped and the searches rerun.
- `search-pmc.js`: the same families on PMC through `research/2026-11/living-knowledge/platforms.js`, run while Europe PMC answered 503.
- `search-log.json`: every run, including the failed ones.
- `read.js`: prints sentences from a Europe PMC full text that match a pattern, so claims are written from the source's own words.
- `sources.js`: the 11 sources and the exact terms each flow rests on.
- `check-terms.js`: a dry run of `verify-sources.yml` with `tools/verify-inbox.js`'s normalisation. Every term was found.
- `lint.js`: every flow term is staged and appears in the flow's text; every figure appears word for word.
- `stage.js`: writes the inbox batch.

## Read and used

| Source | Channel | Used for |
|---|---|---|
| Thailand, nationwide hospital admissions and temperature (PMC11000193) | health | share of admissions attributable to hot temperatures; heavier burden in females and children |
| India, heatwaves and psychiatric admissions (PMC13018346) | health | rise in depression and psychiatric admissions on heatwave days |
| India, heat stroke case series, 2025 (PMC13722347) | health | length of stay; renal replacement therapy |
| Nepali migrant workers and kidney disease (PMC13249586) | health | dialysis costs against rural household income; no cost data; termination without care or compensation |
| Rural women in Tamil Nadu (PMC13440180) | health (care) | heat exposure and reduced caregiving capacity |
| Southeast Asia attribution review (PMC13524647) | health | attribution of mortality in Bangkok; thin regional evidence base |
| Global review of climate-sensitive health costs (PMC13581488) | health | share of WHO member States with fully funded health adaptation plans |
| GBD analysis for South and Southeast Asia (PMC12573994) | health | higher burden among people above 55 and below 5 |
| Haryana milk production (PMC13578687) | food | heat and humidity reduce milk production; cited national milk loss |
| Bangladesh fish value chain (PMC13150061) | food | postharvest losses at farmer and trader levels, with high temperatures as a cause |
| Rice labour across Asia (PMC8592055) | food | labour capacity avoided by limiting warming to 1.5 °C |
| Confirmed claims: agri-heat a-vn, a-bargarh, a-sahu | health, food | rice farmers' symptoms in Viet Nam; kidney disease among farmers in Odisha; harvest output in West Bengal |

## Read and not used

- Pakistani emergency department and temperature (PMC13742321): severity and outcomes, not cost or who carries it.
- Dhaka indoor and outdoor informal workers (PMC12851249): symptoms only.
- Women in India's informal economy (PMC12797478): wage loss and out-of-pocket costs of seeking care, but not specific to heat.
- "Who pays the heat debt?" (PMC13570764): an ethics essay restating global labour projections, left for the macro wave.
- Street vendors in Durban (PMC12441045): outside the region, and about floods rather than heat.
- Pakistan's animal industry and Bangladesh buffalo reviews (PMC12390401, PMC12396408): no heat-specific losses.
- Chandigarh mortality (PMC12859097): mortality thresholds, no economic channel.

## Unreachable or blocked

- A 2026 study of women street vendors' productivity loss (pjs-journal.com) and "Hot Wages" (econstor.eu) returned HTML rather than the PDF.
- An SSRN paper on productivity and income losses among informal workers in Dhaka (ssrn.com), not attempted because SSRN blocks automated reading.

## Gaps

- **Markets and vending:** no new record. Checked Asian evidence on vendors' spoilage, lost trading hours and ice or water costs was not found in open full text; the existing Delhi vendors record stays the only one.
- **Out-of-pocket spending on heat illness:** no study found that measures it in a covered country; the Nepal dialysis estimate is the closest.
- **Food prices in heat:** nothing usable in the biomedical indexes; this needs agricultural economics sources (wave D or a later wave).
- **Livestock beyond dairy:** poultry and aquaculture heat losses in covered countries were not found in open full text.
- **Who pays in the health system:** the model has no actor for health systems, so records use "National governments" or "Not stated". Adding a health-system actor would make these readings sharper.
