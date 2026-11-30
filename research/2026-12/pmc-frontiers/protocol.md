# PMC and Frontiers: a targeted evidence scan (first pass)

**What this is:** a targeted evidence scan, not a systematic review. It does not claim to be exhaustive. One person screened the records with help from an AI assistant; there was no second screener, and no record here has had expert review.

**Searched:** 30 November 2026.
**Coverage:** all publication years, with no date filter, so older foundational studies stay in. Results are English-language records as each service returned them.
**Why these two services:** the owner asked for PMC (pmc.ncbi.nlm.nih.gov) and Frontiers (frontiersin.org) as starting points. Neither is a quality certificate:
- Being in PMC does not mean NIH endorses a paper.
- Frontiers articles are read for their methods and article type, not their publisher.

Where a stronger source sits outside these two, it is named as a gap in `gaps.md`; it is not forced in from here.

## Question

What does recent and foundational research, read in full where it is open, add to what Common Shade already says about:
- who is exposed to extreme heat in South and Southeast Asia, and why
- what reduces harm
- what makes protection usable
- who decides, pays and maintains it

Evidence comes in three kinds, and they stay apart:
- evidence from the place being discussed
- evidence from a comparable setting
- global evidence that needs local assessment before use

## Platforms and how each was searched

| Platform | Route | Filter | Records screened per search |
|---|---|---|---|
| PMC | NCBI E-utilities `esearch` and `esummary` on `db=pmc` | open-access subset only, so every included record can be read in full; every word limited to title and abstract (`[tiab]`) | first 20, by relevance |
| Frontiers | Crossref, DOI prefix 10.3389, `query.bibliographic` | none (all Frontiers articles are open access) | first 10, by relevance |

Abstracts for screening came from Europe PMC (`resultType=core`). Full texts came from Europe PMC `fullTextXML`, the same route the site's content check reads.

The search code is `search.js` (it reuses `research/2026-11/living-knowledge/platforms.js`); every query, date, filter and hit count is in `search-log.json`.

**Run 1 was superseded.** It did not limit words to title and abstract, so heatwave climatology papers crowded out every theme. It is kept, unedited, as `run1-superseded.json`.

## Themes and query families

14 themes (A to N), each searched with two PMC queries and one Frontiers query (42 searches in total). The exact strings are in `search.js`. Every PMC query pairs a heat term with the theme's terms and, except for the methods queries in L and M, with a list of 15 South and Southeast Asian countries and regions.

| | Theme | | Theme |
|---|---|---|---|
| A | Health and physiological limits | H | Water, energy and cooling |
| B | Gender, pregnancy and care | I | Ecosystems and nature-based adaptation |
| C | Children, older people and disability | J | Compound and cascading risks |
| D | Work, income and social protection | K | Early warning and anticipatory action |
| E | Homes, buildings and urban form | L | Institutions, finance and collective action |
| F | Indigenous, traditional and local knowledge | M | Adaptation limits and unintended consequences |
| G | Food systems and value chains | N | Shared resilience and communities of fate |

**"Communities of fate"** is an interpretive lens here. A PMC search for the phrase with climate, heat or disaster returned no records, so no source is described as using the term.

## Stopping rule (first pass)

- Each search screens the first 20 PMC records and the first 10 Frontiers records, in the service's relevance order.
- A theme gets one follow-up search only when fewer than two records were included from its first three searches.
- In this pass, themes F (traditional knowledge), J (compound risks), M (limits) and N (shared resilience) met that test, counting each record under its first theme (`screening.json`).
  - For F, the follow-up was the site's existing Living Knowledge batches, which had searched the same platforms in November 2026. Their records were reused, not searched again.
  - For J, M and N, no follow-up search was run in this pass. That is the first item in `gaps.md`, not a finding that the evidence does not exist.
- The scan stops there. What it did not reach is listed in `gaps.md`.

## Screening

**First stage: title and abstract, partly by script.** A record goes on only if it:
1. has an abstract, and
2. is about heat, and
3. names a South or Southeast Asian setting.

A record without such a setting is kept only as a global-mechanism lead for themes M and N. Each record's reason is in `screening.json`.

**Second stage: selection by a person, reading the title and abstract.** A record is selected when it:
- reports a measured, modelled or participant-reported outcome that bears on a decision the site supports, and
- is primary research, an evaluation, a systematic or scoping review, or a policy analysis.

These are left out:
- crop and animal breeding genetics, vector and pathogen modelling, and land-surface-temperature remote sensing without people
- commentary
- trial protocols, which are noted as ongoing work instead

## Extraction

For every selected study, `studies.json` records:
- the citation, its identifiers, and the original and full-text URLs
- the publication year and the fieldwork dates, kept separate
- the article and study type
- the setting, climate and population
- the sample, the comparator, and the exposure or intervention
- the outcomes measured, typed by kind (see below)
- the findings, with their reported uncertainty
- the limitations the authors state
- funding and conflicts, where reported
- whether a notice was checked for: words in the front matter, plus the Europe PMC publication type, where "Retracted Publication" appears when one exists
- the licence
- the site records the study supports
- the source id that carries its checked terms

**Outcome kinds:**
- surface temperature
- indoor air temperature
- operative temperature or radiant exposure
- humidity and airflow
- thermal comfort
- physiological strain
- clinical health outcome
- sleep and recovery
- learning or work performance
- income and financial security
- time use and care burden
- energy and water use
- service use and access
- knowledge and practice
- institutional uptake and sustained operation

**Result kinds:**
- measured result
- modelled result
- observational association
- participant-reported experience
- author interpretation
- Common Shade editorial inference

## Verification

A claim reaches a page only when every term it rests on was found in the source by `verify-sources.yml` (batch `2026-12-pmc-frontiers`), or by an earlier batch that already staged the same study. A study already staged elsewhere is cited by its existing source id and never staged twice.

Different hosted versions of a paper are one publication: PMC, Europe PMC and the publisher's own page share one record. A review and the studies it cites are not treated as independent confirmations of each other.
