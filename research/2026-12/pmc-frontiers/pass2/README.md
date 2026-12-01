# PMC and Frontiers scan: second pass (1 December 2026)

A targeted evidence scan, not a systematic review, and not exhaustive. One screener (a person with an AI assistant), no second screener, no expert review. It follows the first pass's next steps (`../PROGRESS.md`, `../gaps.md` items 1, 9 and 12).

## What it searched

- **Themes:** J (compound and cascading risks), M (adaptation limits and unintended consequences), N (shared resilience) and S (Southeast Asian countries: Indonesia, Viet Nam, the Philippines, Malaysia, Myanmar, Cambodia and Laos).
- **Searches:** 16 PMC searches (open-access subset, every word in title or abstract, relevance order) and 7 Frontiers searches (Crossref, DOI prefix 10.3389). The exact strings and hit counts are in `search-log.json`; `search.js` reruns them.
- **Coverage:** all publication years, no date filter; English-language records as each service returned them.
- **Stopping rule:** as the first pass. Per search, the first 20 PMC and first 10 Frontiers records by relevance; records already screened in the first pass are marked and not screened again.
- **Global searches:** outages, green gentrification, air-conditioning waste heat, cooling centres and social isolation were searched without the country filter, because these mechanisms are studied mostly outside Asia. Studies from there are labelled `global` (needs local assessment).
- **"Communities of fate":** used only as an interpretive lens, as in the first pass. No included study uses the term.

## Screening (`screening.json`)

- 330 unique records; 72 had been screened in the first pass.
- 258 new records screened by title; 28 abstracts read; 22 studies included after reading the full text through Europe PMC.
- Exclusions are recorded per record. Related publications from the same study or data are recorded under `related` in `studies.js` and are not counted as independent confirmations (the Rome programme's 2018 paper; two other Philippine analyses of the same 2006 to 2010 death records).

## Records

- `studies.js`: one record per publication, with place, design, sample, comparator, exposure, outcomes measured, result kind (measured, modelled, observational association, participant-reported, author interpretation), uncertainty, limits, licence, notices checked and the site records it supports.
- 21 new studies are staged in `data/inbox/2026-12-pmc-frontiers-2/` (`stage.js`); one (Makassar settlements) was already staged by Living Knowledge and is cited by that id.
- `apply.js` writes the Evidence map batch `data/evidence/inbox/2026-12-pmc-frontiers-2.json`, advanced steps on the learning agenda and the matching Growing entries, only for studies whose source passed.

## What changed on the site, and why only there

The findings answer questions already on the learning agenda (outages, power-dependent people, joint warnings, greening and rents, cooling access, heat and migration, cool refuges, isolation, diarrhoea, heat in informal homes, uncounted deaths). Their canonical home is the Evidence map entry and the question it moves, so no new page was made. See `../matrix.md`, section 4.
