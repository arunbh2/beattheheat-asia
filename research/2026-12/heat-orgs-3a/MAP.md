# Where each line went (batch 2026-12-heat-orgs-3a)

Every line is in `claims.js` with the exact words it rests on; each shows only when `found()` confirms them, through `tools/org-lines.js`. 21 of 23 lines passed the source check on 10 December 2026 (`confirmed.json`); the rest are in `dropped-after-check.json` and stay off the pages.

| Publisher | Line | Page and list | Check |
|---|---|---|---|
| Regional Integrated Multi-Hazard Early Warning System | `a3RimesThresholds`: In Bangladesh, the meteorological department, with technical help from RIMES, held distric | /heat-risk-assessment/ (where records are thin) | passed |
| Global Heat Health Information Network | `a3BdNoPlan`: Bangladesh has no national heat action plan or central body for heat risk yet, with respon | /heat-risk-assessment/ (where records are thin) | passed |
| Global Heat Health Information Network | `a3NepalGaps`: In Nepal, heat has no established local warning thresholds, no sector advisories like thos | /heat-risk-assessment/ (where records are thin) | passed |
| Indonesian Red Cross | `a3MedanWarnings`: A household survey in Medan by the Indonesian Red Cross (PMI), with the American Red Cross | /heat-risk-assessment/ (where records are thin) | passed |
| PAGASA | `a3PagasaMap`: In the Philippines, PAGASA's iHeatMap, launched in April 2025, gives nationwide, high-reso | /heat-risk-assessment/ (where records are thin) | passed |
| Zurich Climate Resilience Alliance and Red Cross Red Crescent Climate Centre | `a3PhHews`: A 2026 case study of the Philippines' heat early warning system by the Zurich Climate Resi | /heat-risk-assessment/ (where records are thin) | held |
| International Labour Organization | `a3IloLankaWbgt`: Air temperature alone may understate heat risk in south-western Sri Lanka, where Colombo i | /heat-risk-assessment/ (where records are thin) | passed |
| Disease Control Journal | `a3ThaiDeaths`: Thailand's Department of Disease Control keeps a surveillance database of heat-related dea | /heat-risk-assessment/ (where records are thin) | passed |
| GHHIN Southeast Asia Hub | `a3GhhinSea`: The first GHHIN Southeast Asia Heat Health Forum, held in Singapore in January 2025, named | /heat-risk-assessment/ (where records are thin) | passed |
| Global Heat Health Information Network | `a3NepalFundLine`: Nepal's Disaster Management Fund has no dedicated financing line for heat, the GHHIN South | /fund/public-finance/ (flows) | passed |
| Mercy Corps | `a3NepalMcBudget`: Mercy Corps' 2025 policy brief on extreme heat in Nepal proposes that governments at all l | /fund/public-finance/ (flows) | passed |
| Asian Development Bank | `a3AdbThaiFinance`: For Thailand, an ADB report (June 2026) notes that climate finance for heat-specific measu | /fund/public-finance/ (flows) | passed |
| Global Heat Health Information Network | `a3Nepalgunj`: Nepalgunj's heat action plan, Nepal's first at city level, was developed in 2023 by the su | /community-cooling-spaces/ (public places) | passed |
| SLYCAN Trust | `a3SlycanLoom`: In Maruthamunai, Sri Lanka, handloom weaving happens in homes and small workshops, and the | /home-is-also-the-workplace/ | passed |
| SLYCAN Trust | `a3SlycanColombo`: In Colombo's informal settlements, most surveyed households live in one or two rooms, many | /home-is-also-the-workplace/ | passed |
| BRAC | `a3BracRickshaw`: In a rapid survey in May 2024, BRAC found rickshaw pullers, electric rickshaw drivers and  | /rest-without-losing-income/ | passed |
| International Labour Organization | `a3IloLankaJobs`: Workplace heat stress cost Sri Lanka the equivalent of over 120,000 more full-time jobs in | /rest-without-losing-income/ | passed |
| Naresuan University and The University of Manchester | `a3ThaiCane`: Sugarcane workers measured over the 2023 harvest in Thailand's Nakhon Sawan Province worke | /rest-without-losing-income/ | passed |
| Centre for a Smart Future | `a3CsfColombo`: Informal and outdoor workers interviewed at six sites in Colombo between May 2024 and Marc | /rest-without-losing-income/ | held |
| Concern Worldwide | `a3ConcernFarm`: In Gaibandha and Lalmonirhat, farmers working outdoors with little shade or cooling lose p | /rest-without-losing-income/ | passed |
| Directorate General of Health Services, Bangladesh, with UNICEF | `a3DghsTraining`: Bangladesh's National Guideline on Heat-Related Illness (Directorate General of Health Ser | /care-through-heat/ | passed |
| Concern Worldwide | `a3ConcernDistance`: Rural respondents in the same Bangladesh study lived an average of 4 | /care-through-heat/ | passed |
| BRAC | `a3BracChw`: During the April 2024 heat emergency in Bangladesh, BRAC's 50,000 community health workers | /care-through-heat/ | passed |

## Beyond the lines

- **Signals:** `signals.js` proposes two records, written only once their terms were found: `sig-indonesia-health-climate-action-plan-2025` (adopted, heat relevance interpreted) and `sig-bangladesh-heat-illness-guideline-2024` (guidance). The Philippines' DOLE advisories already have a record (`sig-philippines-heat-stress-advisories-2026`).
- **Heat network:** `network.js` adds RIMES, SLYCAN Trust, the Indonesian Red Cross (PMI) and Concern Worldwide, each with checked heat work in a covered country.
- **Evidence map:** `apply.js` writes `data/evidence/inbox/2026-12-heat-orgs-3a.json`, studies and surveys only.
