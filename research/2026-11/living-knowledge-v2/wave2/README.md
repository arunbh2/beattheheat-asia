# Living Knowledge Wave 2: Bangladesh, Pakistan, Nepal and Sri Lanka (November 2026)

Wave 2 of `briefs/living-knowledge-100x-prompt.md`. A targeted evidence scan, not a systematic review. Records are in
`research/2026-11/living-knowledge/records-wave2.js`, sources in `sources-wave2.js`, links in `links-wave2.js`; the
batch is `2026-11-lk-wave2-south-asia`. Nothing is public until `verify-sources.yml` (month `2026-11-lk-wave2-south-asia`)
finds every term.

## How the searches ran
All runs are logged in `search-log.json`.
- `search.js epmc`: 17 Europe PMC queries (open access), by country and theme.
- `search.js pmc`: the same queries through PMC (NCBI E-utilities, open-access subset) and Frontiers (Crossref prefix 10.3389), via `../../living-knowledge/platforms.js`.
- `lookup.js`: title-and-abstract Europe PMC searches per country, since full-text queries return mostly unrelated recent papers.
- `openalex.js`: 13 OpenAlex queries (open access) for vernacular building and coping studies outside PubMed.
- `read.js` saves plain text from Europe PMC's fullTextXML for reading; `check-terms.js` confirms every staged term against the same text the checker reads (all 12 sources passed locally on 29 November 2026; this does not replace `verify-sources.yml`).

## Read and used (12 sources, 11 practices)
| Country | Practice | Source |
|---|---|---|
| Bangladesh | Trees shading tin-roofed homes in coastal Chakaria (measured) | PMC12143104 |
| Bangladesh | Head cover, wet towels and shade among rickshaw pullers in Chattogram | PMC13774825 |
| Bangladesh | Breaks and loose clothing on building sites; limits at welding benches | PMC13381582 |
| Pakistan | "West open" houses that catch the breeze in Karachi | PMC8804631 |
| Pakistan | Lemonade and lassi in a Karachi squatter settlement | PMC8125281 |
| Pakistan | Summer nights on rooftops and lawns in Faisalabad's low-income neighbourhoods | PMC7967520 |
| Pakistan | Wind catchers, courtyards and thick walls; a retrofit trial in Matiari (protocol) | PMC13536121 |
| Nepal | Shade breaks, water and head cloths among outdoor workers | PMC12349071 |
| Nepal | Umbrellas, shade and shifted hours among Terai farmers | PMC6539874 |
| Sri Lanka | Drinking water through the working day in dry-zone farming villages | PMC6603435, PMC13520464 |
| Sri Lanka | Light wells and open windows in Colombo's low-income high-rises, closed for privacy | Kent Academic Repository PDF (doi 10.31705/WCS.2024.22) |

One new family: "Catching the cooling breeze" (`catching-breeze`). Seven links to earlier records (six analogues, one contrast).

## Who can use it (access entries)
14 entries across the 11 practices: informal workers 5, slum and informal-settlement households 5, women 4 (three records have two entries). Notable conditions:
- Nepal: daily wage earners could not pause because a day not worked is a day without food.
- Chattogram: only 27 of 399 rickshaw pullers could move work to cooler hours.
- Sri Lanka: women drank less water than men; cost and travel time limited safer water.
- Colombo: resettled households close windows for privacy and lose airflow.
- Karachi: water arrives only with electricity, so bathing and air conditioning were dropped from advice.

## Read and not used
- PMC12328437 (Nepal, Madhesh: kitchen heat and women's "thermal labour"): a perspective on a condition, not a practice; a lead for the cross-practice conditions page.
- PMC12851249 (Dhaka informal workers' symptoms), PMC10662533 (garment workers), PMC12354456 (coastal salinity perceptions), PMC3311088 (village perceptions): symptoms or perceptions, no practice described in enough detail.
- PMC6843986 (Punjab dairy farmers): perceptions of breeds, no heat practice for animals or people described.
- PMC12564275 (Colombo, architect-designed houses) and PMC9418110 (Sri Lanka street design, simulated): design proposals, not local practice.
- PMC6859010: South Africa, out of scope.
- A Research Square preprint on working hours in Punjab, Pakistan: not peer reviewed; left for a later decision.

## Unreachable from this session
- hig.diva-portal.org (windcatchers in Hyderabad, Sindh), jrap.neduet.edu.pk (vernacular dwellings of Sindh and Balochistan; indigenous rural housing on the Padma), nepjol.info (Tharu mud houses), ph01.tci-thaijo.org (traditional rural Bangladesh house), kar.kent.ac.uk for the 2017 southern-coast housing paper (404), ScienceDirect and MDPI journal pages.

## Gaps
- Brief targets not reached: Jacobabad, manghs in Hyderabad (Sindh), Tharu houses in the Terai, char and coastal houses, Red Crescent early action in Bangladesh, Jaffna beyond the first edition's record, dry-zone tank villages.
- Local-language searches (Bangla, Urdu, Sindhi, Nepali, Sinhala, Tamil) have not started.
- Every record carries an editorial reading only; no second-coder, community or expert review.

## After merging into the main branch
- `bd-construction-welding` and `nepal-outdoor-workers` duplicated first-edition sources (`bd-workers`, `nepal-workers`). Claims now cite the existing ids; their terms were added to those sources, whose `check_url` is now Europe PMC full text.
- `bd-site-breaks` repeated "Regular breaks during work" (same odds ratio). It was dropped; its welding claim became `c-breaks-welding` on `rest-breaks`, with an access entry under the rest condition.
- Conditions: lines were tagged under the two-places rule; two single-place conditions carry `emerging`.
- Lead for the conditions page, not a record: PMC12328437 (kitchen heat and women's work in Madhesh, Nepal).
