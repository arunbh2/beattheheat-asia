# Living Knowledge: implementation progress and handover

Read this first in a later session. Brief: the consolidated prompt the owner supplied on 28 November 2026 (Common Shade Living Knowledge).

## Architecture note
- **Route:** `/living-knowledge/` (no existing section covers local practices; the solutions library covers engineered and passive solutions, and Living Knowledge links to its records rather than repeating their performance claims).
- **Data (build-only):** `data/living-knowledge/practices.json`, `claims.json`, `sources.json`, written by `research/2026-11/living-knowledge/assemble.js` from hand-written `records.js` and `sources.js`. Three linked record types: practices, claims, sources.
- **Evidence gate:** a claim is confirmed when every term it rests on was found by `verify-sources.yml` (batch `2026-11-living-knowledge`); a practice is public only when all its claims are confirmed. Draft or unconfirmed records never reach public JSON, search, feeds or llms text.
- **Code:** `tools/living-knowledge.js` (load, gate, validate, coverage), `living-knowledge/lk-core.js` (filters, fit rules, comparison; shared by build, page and check), `tools/living-knowledge-text.js` (words shared with llms-full.txt), `tools/build-living-knowledge.js` (pages), `living-knowledge/lk.js` (page script), `living-knowledge/lk.css`, `tools/check-living-knowledge.js` and `tools/check-living-knowledge-ui.js`.
- **Reused:** page template, shared header and footer, share panel and systems-map preview, cs-card / cs-note shapes, the source-check pipeline, the solutions library ids.

## Decisions
- Called a targeted evidence scan, never a systematic review.
- No practice classed as Indigenous in this edition: no source identified knowledge holders as Indigenous peoples (see rights.md).
- Stakeholder guidance: per-domain editorial guidance labelled "Common Shade's suggestion", plus guidance that a source itself gives, labelled with the source.
- Health: remedies documented and kept out of guidance; infant feeding follows UNICEF and a systematic review; no emergency advice beyond pointing to official guidance.
- The speaker attribution in the brief was not verified and is omitted (appraisal.md).

## Done
- Seed sources retrieved and appraised (appraisal.md); attribution checked (unresolved).
- Logged searches (search-log.json), screening (screening.json), blocked register (blocked.json), protocol and rights.
- 28 sources, 25 practices, 53 claims staged; verify-sources.yml run on 28 November 2026.

- Source check: first run confirmed 22 of 25 practices; three journal pages refused the checker, so their abstracts were checked through Crossref (check_url) and all 25 practices (53 claims) passed.
- Pages, page script, stylesheet, checks (`check-living-knowledge.js`, `check-living-knowledge-ui.js`), refresh workflow, menu entry (Act), share messages, growth entry, CLAUDE.md and data README.

## Pending
- Owner review of the pull request (no merge without the owner).
- Community and expert review of records (not started; records say so).
- Next edition: local-language searches and the leads in screening.json.

## Refresh
`node research/2026-11/living-knowledge/search.js --since <date>` adds a dated run to search-log.json; screen it into screening.json; add sources and records by hand; `assemble.js`, `stage.js`, `verify-sources.yml`. `.github/workflows/living-knowledge-refresh.yml` runs the search monthly and opens a review pull request; nothing is published from it.

## Phase 0 of the 100x brief (November 2026)
Schema v2 and product for scale, with every first-edition record building unchanged: `families.js` (14 families), `links.js` (5 analogue links, no documented transfers), `practice-meta.js` (family, heat type, region, areas), multi-batch `assemble.js` and `stage.js`, family pages, "Learn from elsewhere", heat type, area, family and region filters, deferred cards beyond 48 practices, an India state-by-state coverage table, and the checks for all of these in `tools/check-living-knowledge.js`. No new sources or claims. Next: Wave 1 (India), after the owner's review.

## Wave 1, first pass: India in depth (November 2026)
Breadth first, the owner's choice. Ten practices from eleven sources (six open-access studies, five heat plans), batch `2026-11-lk-wave1-india`; every term confirmed by `verify-sources.yml` in two runs. Indian states with a public practice: Rajasthan, Delhi, Gujarat, Telangana, Karnataka, Odisha and West Bengal. New family `cool-sleeping`; four analogue links and one contrast. PMC and Frontiers added as search platforms (`platforms.js`, the owner's request). Searches, sources read and set aside, unreachable hosts and gaps: `research/2026-11/living-knowledge-v2/wave1/README.md`.

## Wave 1, second pass (November 2026)
Who can use a practice, as the sources show (access entries on twelve practices), and Tamil Nadu added: 37 public practices from 43 sources, all confirmed. Notes: `research/2026-11/living-knowledge-v2/wave1/README.md`.

## Conditions across practices (November 2026, the owner's choice)
Access entries may name `needs`, the conditions their source names as deciding whether a group can use a practice (`CONDITION` in lk-core.js, mapped to the equity taxonomy's provisions where one exists). `/living-knowledge/conditions/` reads them across every record: one section per condition, a groups-by-conditions table that names practices (no counts to compare), and the entries that name no condition kept apart. Eleven entries on eight practices name a condition so far: water, toilets and privacy; income; rest at work; tenure; household work and care; hearing about heat. Grouping is an editorial reading, labelled on the page. Wave 2 (Bangladesh, Pakistan, Nepal, Sri Lanka) was researched alongside in a separate working tree.

## Wave 2: Bangladesh, Pakistan, Nepal, Sri Lanka (November 2026)
Researched in a separate working tree alongside the conditions page. 10 new practices from 10 new sources (batch `2026-11-lk-wave2-south-asia`), at least two per country, plus one claim on the existing "Regular breaks during work" record. Two studies found again (construction and welding workers in Bangladesh; outdoor workers in Nepal) were already first-edition sources: they are cited by their existing ids, now checked against Europe PMC full text, and the proposed Bangladesh breaks record was folded into "Regular breaks during work" as a duplicate. Two conditions are named in one place so far (cooling a household can afford, coastal Bangladesh; separate spaces where women can take part, rural Sindh) and show on coverage/ once confirmed. Needs `verify-sources.yml` for `2026-11-lk-wave2-south-asia` and a rerun for `2026-11-living-knowledge`. Gaps and unreachable hosts: `research/2026-11/living-knowledge-v2/wave2/README.md`.

## Wave 4: Learning from elsewhere, Africa (November 2026)
12 practices from 12 sources (batch `2026-11-lk-wave4-africa`), region "Elsewhere", each linked to an Asian analogue or contrast; African country codes added to `COUNTRY` in lk-core.js, kept out of the Asia coverage grid. 10 confirmed. Held back by the gate: Swahili stone houses in Mombasa (the host blocked the checker) and Moroccan courtyards (the PDF the checker read did not show the staged words); both stay unpublished until a readable copy passes. Mosquito exposure when sleeping outdoors, named in two places, is kept as a limit on those records, not a condition: it is a risk of the practice, not what decides whether a group can use it. With more than 48 practices the browse page defers cards for the first time; its checks now accept a practice listed in the page's index.

## Wave 5: domains the first edition could not fill (November 2026)
6 practices from 6 sources plus one claim on "Cooking early and late" (Madhesh, Nepal: hours at biomass stoves and Dalit households' access to clean fuel), batch `2026-11-lk-wave5-domains`, all confirmed. "Clothing people are expected to wear" was named in two places (Bangladesh garment factories, brick kilns near Chennai), so it joined `CONDITION` as the seventh condition under the two-places rule. Gaps: school timetables and yards, sacred and shared spaces, local warning indicators, and practices (not only risks) around pregnancy, infants, older people, disability and sleep. Lead held for Wave 3's sugarcane record: a second Nakhon Ratchasima study (PMC7503547).

## Wave 3: Southeast Asia in depth (November 2026)
17 practices from 18 sources in eight countries (Indonesia, Philippines, Thailand, Viet Nam, Malaysia, Singapore, Cambodia, Lao PDR), batch `2026-11-lk-wave3-southeast-asia`, all confirmed. Two conditions named in one place so far join the coverage list (Tak, Thailand: safety when working at night; legal status to change work or seek support). Three records rest mainly on simulation or description and say so. Gaps: Myanmar and Timor-Leste (nothing reachable), Singapore's HDB estates, five-foot ways and NEA advisories, Toraja and Minangkabau houses, Surabaya kampungs, bahay na bato, Manila's settlements, ruean Thai, Bangkok's canals, tube houses, Mekong stilt houses, Malacca shophouses; local-language searches. With all five waves in, the browse page index grows with each practice: its weight budget was raised deliberately.
