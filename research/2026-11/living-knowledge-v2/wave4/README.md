# Living Knowledge Wave 4: Learning from elsewhere, Africa (November 2026)

The owner decided that African records go in as full records under "Learning from elsewhere" (region `Elsewhere`). Records: `research/2026-11/living-knowledge/records-wave4.js`, sources `sources-wave4.js`, links `links-wave4.js`; batch `2026-11-lk-wave4-africa`.

## Searches
- `search.js` (Europe PMC, open access; full-text queries returned thousands of loose hits, so title-and-abstract lookups did the work), `lookup.js` (title-and-abstract lookups, each logged), `openalex.js` (OpenAlex, open access only, for architecture). All runs are in `search-log.json`.
- `read.js` saves Europe PMC full text; `check-terms.js` is a local dry run of what `verify-sources.yml` checks. Every staged term was found locally.

## Read and used (12 sources, 12 practices)
| Practice | Country | Source |
|---|---|---|
| Banco earth roofs and the move to metal | Burkina Faso | PMC12382116 (Nouna, focus groups) |
| White roof coatings: what residents weigh up | Burkina Faso, South Africa | PMC12382116; PMC13484278 (Umlazi) |
| Papyrus mat ceilings and white roofs | Kenya (Siaya) | PMC12920145 (pilot trial, measured) |
| Tree shade, airflow and water for mothers and newborns | Kenya (coastal Kilifi) | PMC13696479 |
| Moving from shade to shade in pregnancy | Burkina Faso (Delga) | PMC10897842 |
| Shade and shorter stretches for pregnant farmers | The Gambia (West Kiang) | PMC8883819 |
| Water-rich traditional food, airy cloth, shade | Ghana (Bawku East) | PMC7177031 |
| Cold water and rest for injera bakers | Ethiopia (Addis Ababa) | PMC13063609 (WBGT measured) |
| Swahili coral stone houses, barazas, breeze streets | Kenya (Old Town Mombasa) | PLEA 2013 paper (TUM repository PDF) |
| The malqaf windcatcher | Egypt (Cairo) | PLEA 2009 paper (ULiège repository PDF) |
| Courtyard houses and the shift to new housing | Morocco | Springer, J. Umm Al-Qura Univ. 2024 (CC BY) |
| Nubian vault earth-brick houses | Burkina Faso | David Publishing 2025 (modelled) |

## Read and not used
- Kano heatwave survey (dergipark): impacts, not practices.
- Nairobi informal settlements and extreme weather (PMC11180900): impacts on women, no heat practice.
- Rural Ethiopia climate perceptions (PMC12492604): no heat practice.
- Pot-in-pot cooler physics (HAL, a lab study in France): no African place or use; the zeer record waits for a field source. The solutions library has `passive_clay_pot_produce`.
- Solid waste workers' adaptation (PMC11070406): not read to the end; a lead.

## Unreachable or not open here
- Lamu and Swahili papers on uonjournals.uonbi.ac.ke (no response); repository.up.ac.za (Lamu house); MDPI (Zanzibar passive cooling, Burkina housing typologies); the UCL manuscript on urban Ghana households (404).

## Gaps
- No record yet for Senegal and Ramadan work and rest, Sudan and South Sudan, Nigeria's Kano architecture, Accra and Lagos market traders, nomadic shelter, or zeer pots in use.
- Local-language searches (French, Hausa, Arabic, Amharic, Swahili) not run.
- Lead for the conditions page: sleeping outdoors on hot nights brings mosquito exposure, named in two places (Nouna and Kilifi), and hot nights reduce bed-net use (Siaya). Recorded as limits, not as an emerging condition.
- Needs the African country codes in `lk-core.js` COUNTRY before `validate()` passes: BF, ZA, KE, GM, GH, ET, EG, MA.

## After the source check
- Confirmed: 10 of 12 sources. Blocked: mediatum.ub.tum.de (Mombasa). Terms not found in the copy read: the Springer PDF on Moroccan courtyards. Both practices are held back by the gate.
