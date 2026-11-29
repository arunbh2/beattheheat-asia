# Heat economy, Phase 2, wave A: work and earnings; firms and value chains

Wave A of `briefs/heat-economy-1000x-prompt.md` (section 6). Records: `data/heat-economy/flows-wave-a.json` (21). New sources: `stage.js` writes `data/inbox/2026-12-heat-economy-wave-a/sources.json` (6 sources); run `verify-sources.yml` with month `2026-12-heat-economy-wave-a`. Until then the 15 records that cite them are held back; the 6 that cite claims already confirmed by earlier batches (factory heat, India heat policy) show at once.

## Files
- `search.js` and `search-log.json`: logged Europe PMC searches (open access), 15 queries in three runs.
- `read.js`: reads a PMC article's full text from Europe PMC and prints the sentences that hold given words.
- `check-terms.js`: dry run of the source check; all 21 staged terms were found in the text read (Europe PMC full text for the five articles; the Ministry of Manpower page for Singapore).
- `stage.js`: the source list and the staging.

## Read and used
| Source | What it gave |
|---|---|
| Who Pays the Heat Debt? (2026 review, PMC13570764) | Brick-kiln workers continuing work to avoid wage loss; no income support when work halts; 72% of exposure against 7% of labour compensation; few brands with heat policies or financing in supplier codes |
| Occupational heat protection policies (WHO Bulletin, PMC13527680) | Warnings of little use to workers who cannot stop without losing income; informal workers outside employer-based rules |
| Nepali migrant workers and CKDnt (2026, PMC13249586) | Fluid restriction to avoid wage loss; loss of household income when illness ends work abroad; remittances and weak incentives to protect |
| Readymade garment workers in Bangladesh (2023, PMC10662533) | 78% sick from heat at work; no risk allowance in any factory; salary cut for leave; about 59% with no extra fan or air conditioning |
| Impacts of climate change on labor productivity (2025 review, PMC12688029) | Projected loss of about 11% of annual hours in India and Cambodia; an 8.22% productivity fall with local warming in Indonesia |
| Ministry of Manpower, Singapore, heat stress FAQs | A 10-minute rest break every hour in high heat, counted as paid working hours |
| Confirmed claims reused | Factory heat: low-cost and capital measures and buyer support; lights turned off for heat; union bargaining over cooling; boiler insulation; Sri Lankan apparel injuries. India heat policy: Jodhpur's cooling station for informal workers |

## Read and not used
- Food-delivery riders in Tamil Nadu (PMC12990256): earnings and penalties, but heat is not discussed; not a heat record.
- Migrant workers on Malaysian oil palm plantations (PMC13533799): wages and debt by nationality; no heat content.
- Informal workers and social protection in Pakistan (PMC13700232): climate shocks in general, not heat specifically.
- Informal outdoor workers in Viet Nam (PMC7619734): adaptation practices, no economic figures in the passages read.
- Sri Lankan apparel SMEs (PMC12903649): already covered by the factory heat batch's confirmed claim.
- Indoor and outdoor informal workers in Dhaka (PMC12851249), Bangladesh construction and welding (PMC13381582), Tamil Nadu productivity (PMC13139379), Nepal outdoor workers (PMC12349071): already in earlier batches or records.
- Nicaraguan sugar mill economic analysis (PMC12617403): outside South and Southeast Asia.

## Unreachable or not tried
- Fairwork India, WIEGO and Better Work reports were not read in this wave (not in the open-access indexes searched).

## Gaps
- Employer-side costs in Asia (absenteeism, turnover, defects in money terms): not found in the open-access sources read.
- Wage protection written into law or collective agreements in South and Southeast Asia, beyond Singapore's paid rest: not found.
- Domestic workers, delivery and platform workers: heat-specific economic evidence not found in this pass.
- Buyer cost-sharing in practice (rather than its absence): not found.
- Construction and brick-kiln piece-rate losses in money terms: not found.
