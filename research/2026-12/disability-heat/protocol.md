# Disability and extreme heat: a targeted evidence scan (first pass)

This is a targeted evidence scan, not a systematic review, and it does not claim to be exhaustive. It was run for `briefs/disability-and-heat-prompt.md`. One person screened the records with help from an AI assistant, with no second screener. No disabled reviewer, organisation of persons with disabilities (OPD) or expert has reviewed the records yet; the review route is in `review-route.md`.

- **Searched:** 30 November 2026.
- **Coverage:** all publication years, no date filter. Results are English-language records as each service returned them.
- **Platforms:**
  - PMC (pmc.ncbi.nlm.nih.gov), through NCBI E-utilities. Searches used the open-access subset, limited every word to title and abstract, and took the first 20 records by relevance.
  - Frontiers (frontiersin.org), through Crossref's index of the Frontiers DOI prefix (10.3389), taking the first 10 records by relevance. Frontiers articles that PMC also holds were read through Europe PMC; those it does not were read on frontiersin.org.
  - Neither platform is a quality certificate. A PMC record does not mean the NIH endorses the paper, and a Frontiers article is judged by its article type and methods, not its publisher.

## Question

What does research show about how extreme heat affects people with disabilities, and through which pathways? The pathways in view are:
- the body
- warnings
- reaching cool places
- power and devices
- assistive devices
- homes and institutions
- care
- work, income and social protection
- children and school
- data
- plans

The scan also asks what reduces harm, and who has to act.

## Frame

- **The social model.** Risk arises where impairments meet barriers: a warning a person cannot perceive, a route they cannot use, power their device depends on, care that stops.
- **Impairment types are kept apart** wherever a source allows it.
- **Two questions are kept separate:** disability as a factor in heat risk, and heat as a cause of lasting impairment.
- **Each record says how far its evidence travels:**
  - local (South and Southeast Asia)
  - comparable (another Asian or low- and middle-income setting)
  - global (needs local assessment before use)

## Design

The scan covers 13 themes (`search.js`). Each theme had:
- one PMC search limited to South and Southeast Asia (Asia for some themes)
- one PMC search with no place limit, for mechanisms and global evidence
- one Frontiers search

That gave 39 first-round searches. The 12 follow-up searches in `followup.js` were run under the stopping rule below. Both sets are in `search-log.json`, where follow-ups are marked `follow_up: true`.

## Stopping rule

Each search screens the first 20 PMC records and the first 10 Frontiers records. A theme with fewer than two included records from its first searches gets one follow-up search. That applied to:
- physiology
- power and devices
- data
- local and community knowledge

There were also five Frontiers follow-ups phrased closer to the question, because Crossref's relevance order drifted far from the topic. The scan stops there; what it did not reach is in `gaps.md`.

## A finding from the searches themselves

PMC searches limited to South and Southeast Asia returned very few records that combine heat with disability, often one to seven per theme against tens to hundreds globally. That describes what is indexed and open, not what disabled people in the region experience. It is the first item in the gap backlog.

## Screening

- **First stage (script):** a record goes on only if it has an abstract, is about heat, power, climate or disasters, and names disability, impairment, or dependence on care or devices.
- **Second stage (by hand):** select records that report a measured, modelled or participant-reported outcome bearing on a decision the site supports, or that review such studies. Exclude:
  - animal and cell studies
  - genetics
  - device engineering without people
  - case reports
  - commentary
- Editorials and Perspectives are kept only as author interpretation, never as findings.

The decisions are in `screening.json`.

## Extraction and verification

For each study, `studies.js` records:
- the population and impairment type, as the source defines them
- the setting and climate
- the sample
- the outcomes, typed as in the PMC and Frontiers scan
- the kind of result: measured, modelled, association, participant-reported, or author interpretation
- the limits the authors state
- funding as stated
- notices checked
- the licence
- how far the evidence travels
- the site records it supports
- the exact terms the content check must find

New sources are staged in `data/inbox/2026-12-disability-heat/` and checked by `verify-sources.yml`. A study already staged by another batch keeps its id. No claim reaches a page unless every term it rests on was found in the source.

## Health content

The scan gives no personal medical advice. Medicines appear only as a reason for clinical review, never as a reason to change them. No single heat threshold is presented for anyone, and least of all for people whose body temperature control is impaired.
