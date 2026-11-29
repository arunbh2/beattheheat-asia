# Heat economy, Phase 2, wave B: household budgets, energy, water and the market for protection

Part of `briefs/heat-economy-1000x-prompt.md` (section 6, waves 2 and 8). Records are in `data/heat-economy/flows-wave-b.json`; sources are staged by `stage.js` into `data/inbox/2026-12-heat-economy-wave-b/` (check with `verify-sources.yml`, month `2026-12-heat-economy-wave-b`).

## How it was done
- `search.js`: eight logged Europe PMC searches (open access, 2014 to 2026, covered places), saved in `search-log.json`. Leads only.
- `read.js`: reads a lead's Europe PMC full text and prints the sentences holding a pattern, so each flow's text is written from the source's own words.
- `check-terms.js`: a dry run of the source check over the staged batch. All 43 terms in 9 sources were found on 29 November 2026; nothing is public until `verify-sources.yml` confirms them.
- Every staged `url` is the Europe PMC full-text record, the same text the dry run read.

## Read and used (9 sources, 15 flows)
| Source | Flows |
|---|---|
| District-level air conditioner and cooler ownership across India (PMC13738697) | ownership by district and city; ownership against use |
| Inequalities in global residential cooling energy use to 2050 (PMC11405700) | income quintiles; up to 4 billion without air-conditioning by 2050; regressive electricity spending in Bangladesh and Pakistan |
| Rising air-conditioning use intensifies global warming (PMC12936058) | emissions and added warming from cooling (the mitigation link) |
| Cooling demand in Ahmedabad to 2030 (PMC9360156) | cooling demand and renewable share; cool roofs reducing demand growth |
| Heatwaves and water scarcity in Pakistan (PMC12716552) | costly or unsafe water when pipelines fail; outages straining clinics |
| Young adults' sleep in Bangladesh (PMC13674411) | outages and hot nights without fans |
| No escape: extreme heat indoors (PMC13282783) | homes without cooling, power or water in south Asia; passive cooling without added electricity demand |
| Cool roofs and health: a scoping review (PMC13541873) | low-cost cool roofs, evidence still being built |
| Building climatization vulnerability (PMC13416028) | recently built, lightweight housing in northern India and Bangladesh |

## Read and not used
- Multidimensional energy poverty in Bangladesh's tea estates (PMC13450794): does not link energy poverty to heat.
- Solarised health centres in Karnataka (PMC13190568): outage evidence from outside the region and not tied to heat.
- Who pays the heat debt (PMC13570764): about work, supply chains and climate finance; left for waves A and D.
- Building energy, data centres, grid modelling and refrigerant engineering papers in the search hits: technical, not about who carries costs.

## Gaps
- **Water:** one flow only. No open-access study read here prices tanker or vended water in a hot season in a covered place.
- **Outage costs:** no figure for what an outage costs a household or business in a heatwave.
- **Tariffs and subsidies:** nothing found on hot-season tariffs or cooling subsidies in the region.
- **The market for protection:** jobs, servicing and maintenance markets for cooling were not found in open-access health literature; trade, energy agency and industry reports (IEA, UNEP Cool Coalition, India Cooling Action Plan documents) are the next place to look, and most were not reachable as checkable full text.
- **Refrigerants and servicing:** mentioned only as part of the warming pathway.
- Local-language searches were not run.
