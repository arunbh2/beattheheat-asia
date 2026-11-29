# Wave 1: India in depth (first pass, November 2026)

Breadth first, the owner's choice (28 November 2026): practices in more Indian states before deeper transfer evidence.

## Searches
- Europe PMC, open access only: two logged runs (20 broad and 14 targeted queries by heat band and state). `search.js` (and `search.js 2`).
- OpenAlex, open access only: one logged run of 30 queries. `openalex.js`.
- PMC (pmc.ncbi.nlm.nih.gov, open access subset) and Frontiers (frontiersin.org, through Crossref's DOI prefix 10.3389), added on the owner's request: one logged run of every Europe PMC query through both (`search.js pmc`, using `research/2026-11/living-knowledge/platforms.js`). PMC found two studies the Europe PMC queries had missed (Odisha's twin cities; older residents in West Bengal), now records; Frontiers' top results held no eligible practice this time.
- The repository's own heat action plan texts (`research/hap-text/`), read for local practices with their exact wording.
- All runs are in `search-log.json`. Hits are leads; a practice reaches the site only through records, staging and `verify-sources.yml` (batch `2026-11-lk-wave1-india`).

## What was read and used (all confirmed by the source check)
Eleven sources, each read in full: six open-access studies (Delhi resettlement colony; Kolkata and Angul household survey; Ahmedabad slum survey; Gandhinagar construction site; Bhubaneswar and Cuttack households; older residents in Kolkata slums and nearby villages) and five plans (Telangana, Karnataka, Bhubaneswar, West Bengal, Ahmedabad).

## Practices drafted (10)
chalivendram (Telangana), plan-homemade-drinks (Odisha, Telangana, Karnataka, West Bengal), floor-wetting (Delhi), sleeping-cool (Delhi; Kolkata, coastal as the source states; Angul), summer-meat-avoidance (Kolkata, Angul), neighbour-warnings (Gujarat), site-water-shade (Gujarat), plan-light-roofs (Karnataka, Gujarat), straw-roofs (Odisha), village-ponds (West Bengal). New family: cool-sleeping. Four analogue links to first-edition records and one contrast between straw and lime-washed roofs.

## Read and not used
- Tamil Nadu rural women and heat (PMC13440180): coping strategies are named only as generic behaviours from cited literature, not as the study's findings.
- Heat in Pregnancy India qualitative protocol (PMC13125996): a protocol; no findings yet. Revisit when results are published.
- Coastal West Bengal livestock farmers (PMC12830859): the heat practice named is electric fans, not a local practice.
- Kerala dairy farm (PMC13461177): a commercial farm's engineered cooling system, not a local practice.
- Sundarbans food and nutrition (PMC13285281): panta bhat is described as a daily staple, not linked to heat by the source.
- Bhil and Bhilala vulnerability (PMC11868570): perceptions of heat, no practices.

## Not reachable from this session
Several Indian government and institutional hosts (NIDM, NDMA, state disaster authorities, Shodhganga, the Indian Journal of Traditional Knowledge) and some publishers (MDPI, ScienceDirect, Taylor & Francis) refused or did not answer this session's network. Leads there include the Population Council's community assessment of heatwaves in Odisha (2018), Kerala traditional house thermal studies, laterite masonry in coastal Karnataka and Nagpur's heat marginalisation study. They need a reading route (Europe PMC copy, Crossref abstract or a GitHub-side fetch) before any claim.

## Biggest gaps after this pass
Kerala, Tamil Nadu, coastal Andhra Pradesh, the Konkan and Mumbai, Bihar, Uttar Pradesh, Punjab and Haryana, and the whole northeast have no public practice yet. Hot-dry Kutch (bhunga) and Rajasthan beyond Jodhpur and Bikaner are also still open. Local-language searches have not started.

## Second pass: who can use a practice, and more states (the owner's choice, 28 November 2026)
- Logged PMC and Frontiers queries for women, older people and slum households in heat, and for the gap states (`access-search.js`).
- Read and used (all confirmed by the source check): salt pan workers in Marakkanam and Vedharanyam (Tamil Nadu); women workers and toilets in southern India; female brick workers in West Bengal; cool roofs measured in Ahmedabad's slums.
- New records: `work-water-bottles` (Tamil Nadu: women waited 5 to 6 hours to urinate; about 23% would drink more with toilets) and `brickfield-rest` (West Bengal: rest only once exhausted; women cook and care after work). `plan-light-roofs` gained a measured claim and the tenure condition (no legal sanction needed; the roof can be moved). New family: `keeping-hydrated`.
- Access layer: each practice can carry `access` entries (women, older people, people in slums and informal settlements, informal workers, children), each with an effect (uses, condition, limited, excluded) and one of the practice's own claims. Groups map to the equity taxonomy where it has one. Shown as "Who can use it, as the sources show" on records, as a browse filter and in llms-full.txt; a record without entries says the sources do not describe it.
- Read and not used: kitchen workers in Lucknow (records no drinking during shifts, an absence rather than a practice); rural women's heat exposure in Tamil Nadu (exposure, no practice); Pune heat-stroke knowledge (knowledge, no practice).
- Still without a practice: Kerala, coastal Andhra Pradesh, the Konkan and Mumbai, Bihar, Uttar Pradesh, Punjab and Haryana, the northeast, Kutch.
