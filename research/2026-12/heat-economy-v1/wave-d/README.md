# The heat economy, Phase 2 wave D: public budgets, finance and insurance, the wider economy, infrastructure

Part of `briefs/heat-economy-1000x-prompt.md` (section 6, waves 5 to 7 and infrastructure). Records: `data/heat-economy/flows-wave-d.json` (16). Sources: `stage.js` → `data/inbox/2026-12-heat-economy-wave-d/sources.json` (8 sources, 27 terms). Run `verify-sources.yml` with `2026-12-heat-economy-wave-d`; nothing shows until every term a record rests on is found.

## How it was done
- `search.js`: eight logged Europe PMC searches, open access (`search-log.json`), plus OpenAlex searches for policy briefs and studies outside the biomedical indexes (LSE parametric insurance brief, PLOS Climate study of ten Indian cities).
- Each source read in full (Europe PMC full text, or the PDF). Record text is written from the staged terms and the passage around them.
- `check-terms.js`: a dry run of the checker (PDFs detected by their first bytes). All 27 terms found on 29 November 2026.

## Read and used
| Source | Used for |
|---|---|
| LSE Grantham policy brief, June 2026 (parametric insurance in India) | The 2023 heat cover for women informal workers that paid nothing (negative basis risk); its 2024 redesign and payouts; 2025 scale; premium affordability |
| PLOS Climate 2024, ten Indian cities | No financial architecture for heat; disaster response funds excluding heatwaves; the 10 percent route for state-notified disasters; little flexible finance |
| BMC Public Health 2026, BISP and informal workers in Khyber Pakhtunkhwa | Cash support that does not replace lost income; quarterly timing; heat-damaged tools |
| Int J Gynecol Obstet 2026, maternal health in Indian state heat plans | Financing measures in 10 heat plans and no state climate plans |
| Nature 2024, supply chains and heat losses | Global GDP losses in 2060 by scenario, including supply-chain losses; Southeast Asia's labour productivity loss |
| Review 2026, "Who pays the heat debt?" | South Asia's projected loss of working hours; heat embodied in trade and labour compensation; agriculture hours lost; climate finance rarely earmarked for worker cooling or social protection |
| PAMJ 2026 systematic review | Global work hours lost to heat in 2020 and their value |
| 2025 study of power outages | India's April 2022 demand peak and blackouts |

## Read and not used
- The Nagaland parametric scheme in the LSE brief: it insures extreme precipitation, not heat.
- Bihar's crop insurance pilot in the same brief: crop weather cover, not heat.
- The outage study's own estimates are for China, outside the covered places; only its cited India context is used.
- BISP's flood-response disbursements: floods, not heat.
- High-resolution heat stress projections for Southeast Asia (Sci Data 2025): hazard data, no economic figures.

## Gaps
- No open-access source found yet for heat in budget tagging, contingency funds or fiscal risk statements in a covered country, or for microfinance repayment and heat in South or Southeast Asia (OpenAlex returned drought and Africa studies only).
- Road, rail and building costs of heat in covered places: none found beyond the power demand record.
- A CGIAR brief on financing for Dhaka's food vendors in a hotter city was found but its handle page returned JSON only; a lead for wave B or a later pass.
- Note: one staged term quotes a participant's wording ("they should get help"); it is a quoted source term, never shown in site copy.
