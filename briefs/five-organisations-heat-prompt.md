# What five organisations have done on extreme heat, read into the site

**Implementation brief, written for the agent that will carry it out. Status: drafted on 10 December 2026 at the owner's request ("learn everything that these organisations have done on extreme heat, use it to enhance every aspect of the site to which it is relevant, reference them, add to the evidence base; no separate page for any of them"). The owner answered section 8 on 10 December 2026 and asked for every phase to proceed; the decisions are recorded there.**

The five, as the owner gave them:
- SEEDS, https://www.seedsindia.org/
- Council on Energy, Environment and Water (CEEW), https://www.ceew.in/
- World Resources Institute (WRI), https://www.wri.org/ (and WRI India, its India office, where the work is Indian)
- C40 Cities, https://www.c40.org/
- Socratus, https://socratus.org/ (identity to be confirmed first; see Phase 0)

---

## 1. The question beneath the request

The site already mentions all five, but it does so in passing. Each one appears where some other piece of research happened to run into it: a city ecosystem profile, a funding sweep, a Signals record, the heat network. None has been read whole. So the site holds scattered sentences about these organisations, and it has not learned from what they have done.

The real question: **what has each organisation learned about extreme heat, and where would a reader already on the site be better served by knowing it?** The reader might be a city official, a health worker, a union organiser, a funder or a researcher. The aim is not five profiles. It is five bodies of work dissolved into the places a reader already goes: a solution card that gains a tested example, a city page that gains a programme, the evidence map that gains a study, the Tool Finder that gains a dataset, and a Signals record that follows a commitment through to delivery.

As a working hypothesis, to be checked against each organisation's own words before any of it reaches a page, the five sit at different points of one chain:
- **Evidence and policy advice.** Research institutes that assess heat risk and advise governments (CEEW; WRI and WRI India).
- **City-to-city learning.** A network through which cities commit, compare and learn (C40, including its Cool Cities Accelerator).
- **Delivery with communities.** An organisation that works in settlements on homes, roofs and preparedness (SEEDS).
- **Voice.** An organisation that brings the experience of workers and residents into city planning (Socratus, in the Bengaluru record the site already holds).

Seen this way, the work is relational intelligence in practice. Knowledge on heat moves through relationships between these kinds of actors, and the site can show the chain without ranking anyone in it. Two things make that hard:
- **Each organisation describes its own work.** An organisation's report of its impact is a claim by that organisation, not an evaluation. The site already keeps these apart (heat businesses: "The company says"; heat insurance: provider-reported and independent evidence apart). Here they stay apart on every line.
- **Their outputs differ in kind.** Peer-reviewed papers, grey-literature reports, tools and datasets, city programmes, commitments, events and opinion pieces each belong on a different surface, under different rules. Sorting by kind is most of the craft.

## 2. What the site already holds (read from the code, 10 December 2026)

The first job of Phase 0 is to count this with a script and write it to `research/2026-12/five-orgs/BASELINE.md`, never by hand. A quick reading shows:
- **Heat network (`data/core/ORGANISATIONS.json`).**
  - CEEW, WRI India, C40 Cities, SEEDS and Socratus each have one record.
  - WRI itself (the global institute) has no record of its own.
  - The WRI India record cites a news interview whose address names a person. The rule against naming individuals calls for replacing it with WRI India's own page.
  - The Socratus record rests on a Global Resilience Partnership story about community conversations in Bengaluru, not on socratus.org.
  - Several city governments are listed for taking part in C40's Cool Cities Accelerator. That record is participation only, and it implies no role.
- **Tool Finder.** One CEEW record (the district heat risk assessment). No WRI or C40 tool or dataset is listed.
- **City ecosystem profiles (`data/city-ecosystems/`).**
  - CEEW appears in Chennai's profile.
  - WRI India, C40 and Socratus appear in Bengaluru's (the Bengaluru Heat Collective, cooling kits, the ward climate plan working group).
- **Source batches.** CEEW, WRI and C40 documents are spread over many `data/inbox/` batches staged for other pages (heat visibility, city heat, the system lenses, the heat reports, ESCAP, funding, Signals). A document already staged keeps its id and is never staged twice.
- **Evidence map, Living Knowledge, solutions library.** None of the five appears as an author or source.
- **Signals.** One record names WRI.

What this suggests:
- The site knows **who** these organisations are, but holds very little of **what they found**.
- The largest gain is on the evidence map and in the solution cards' examples and evidence.
- Signals can follow city commitments that these organisations support, record by record.

## 3. Rules for this work

The site's hard rules all apply: zero budget, no new dependencies, every claim gated by `found()`, editorial neutrality, no counts typed into pages, no production notes on pages, formal disability terms and the shared box and type scales. These apply in particular:
- **No page for any of the five** (the owner's instruction). What is learned goes into the pages and records that already exist. A heat network record is not a page; it stays one record each, with its `does` line rewritten from the organisation's own checked words.
- **No ranking, scoring or comparison of the five,** or of the cities, countries and programmes they work with. Never a table that sets them side by side. Each is listed alphabetically where they appear together.
- **Attribution on every line.**
  - "CEEW's 2025 assessment reports …", never a bare finding.
  - An evaluative word (effective, proven, successful, the main cause) appears only as someone's finding, with whose.
  - Their outcome figures stay in their own frame, with the date and what the figure is not. They are never summed across organisations or programmes.
- **Four kinds of statement are kept apart:**
  - what the organisation says it did (self-reported)
  - what an independent source reports
  - what an evaluation or peer-reviewed study found
  - Common Shade's reading, labelled
- **No partnership, endorsement or funding relationship is implied.** A reader sees what each organisation published, credited, and nothing about Common Shade's relationship with it.
- **Name no individuals.** Authors, staff and participants stay unnamed on pages. Citations name the organisation and the title. Where a document title or quote names a person, it goes in `scripts/editorial-allowlist.json` with its reason, or is left out.
- **Rights.**
  - Each document's licence travels with its record.
  - Quote briefly (30 words or fewer) unless the licence allows more.
  - Data from their platforms is used only under its stated licence. Where no licence is stated, the site links to the data and does not copy it.
- **Funders.** Wellcome and every other funder stays in the funder records, and none is named in evidence lines.
- **Fetching.**
  - User agent: `CommonShade-research/1.0 (non-commercial heat evidence site)`.
  - Respect robots.txt. No personal details in any request.
  - Never copy an email address.
  - A site that refuses GitHub's runners is read from an archive copy, and the record says so.

## 4. Research plan

### 4.1 Phase 0: identity and baseline

1. **Confirm each organisation's identity from its own site,** never from memory:
   - legal name, where it is based, what it says it does on heat, and its publications and data pages
   - its licence terms
   - an India office or affiliate, where one exists (WRI India), recorded as a separate entity with its own pages
2. **Socratus.**
   - Fetch socratus.org and record what the organisation says it is.
   - Compare it with the Bengaluru Socratus in the heat network (community conversations on climate through art).
   - If they are the same organisation, say so with the passage that shows it. If not, or if it cannot be shown, stop and ask (decision D1).
   - Assume nothing about its sector, place or work until its own pages say it.
3. **Write `BASELINE.md`** with `research/2026-12/five-orgs/baseline.js`. For each organisation, list every place the site already cites it (records, batches, source ids and the pages they reach), counted by the script.
   - The script also lists the existing source ids at each organisation's domains, so Phase 2 reuses them.

### 4.2 Phase 1: discovery, logged

For each organisation, search and log everything it has published or done on extreme heat, in any year, with dates. Every search goes in `search-log.json` (where, the query, the date and the number of results) so it can be repeated. Look for:
- **Reports and briefs** (grey literature): heat risk assessments, heat action plan reviews, cooling and energy studies, heat and health, heat and work, finance for heat, urban greening and cool roofs.
- **Peer-reviewed papers** with the organisation as an affiliation. Search Europe PMC and Crossref (affiliation and title queries), and PMC and Frontiers through `research/2026-11/living-knowledge/platforms.js`.
- **Tools, data platforms and methods** that a city or health team could use: risk maps, indices, dashboards, guidance, toolkits and calculators.
- **Programmes in places**: city partnerships, pilots, accelerators and community projects, with the place, the dates, the partners and the status as the source states them.
- **Commitments and milestones**: city pledges made through a network, agreements signed, plans adopted and money announced. These become Signals deliverables only through the Signals rules.
- **Evaluations** of any of the above, by the organisation or by others.
- **Local practices** these organisations documented (for Living Knowledge), only where the knowledge holders are described by the source.
- **Gaps they name**: open questions and limits they report (for the learning agenda and the gaps tracker).

Leads for each, to be confirmed from the organisation's own pages. These are places to look, not facts.

| Organisation | Places to look first |
|---|---|
| CEEW | its publications search filtered for heat; the district heat risk assessment and its method; heat and health reports; heat action plan reviews; cooling and air-conditioner research; agreements with city governments (Chennai is already recorded) |
| WRI and WRI India | WRI's urban cooling and heat research; data platforms with heat layers and their licences; WRI India's city work (Bengaluru, Kochi, Mumbai in existing records); the Bengaluru Heat Collective, which WRI India announced |
| C40 Cities | its knowledge hub on urban heat; the Cool Cities Accelerator (members, what each city committed to, dates); guidance on heat officers, cool roofs, trees and early warning; cooling kits piloted in Bengaluru (already recorded) |
| SEEDS | its portfolio and reports on heat risk mapping, cool roofs and community preparedness; projects by place and year; any evaluation of roof temperature or indoor heat |
| Socratus | only after Phase 0 confirms identity: what socratus.org says it has done on heat, and where |

Record each item once in `research/2026-12/five-orgs/items.json` with the following fields. An item found twice (by two organisations, or already staged) is one record with both memberships.
- `org` and `id`
- `kind`: report, paper, tool, dataset, programme, commitment, evaluation, practice, gap or news
- `title`, `date`, `url` and `place`
- `heat_channel`: health, work, homes, cities, cooling, water, food, finance, warning or social protection
- `levers` (the site's lever ids, as a reading) and `cycles`
- `self_reported`: true where the organisation describes its own outcome
- `licence`
- `candidate_surfaces` (section 5)
- `screen`: kept, or set aside with a reason

### 4.3 Phase 2: stage and verify

- Stage the kept items in **one batch**, `data/inbox/2026-12-five-orgs-heat/`, with `research/2026-12/five-orgs/stage.js`.
  - Ids start `fo-`.
  - A document already staged elsewhere keeps its id (an `ALIAS` map, as in the fund and system lenses).
  - Each source carries the terms its lines rest on, plus `PROBE` wordings to learn how the document words heat.
- Run `verify-sources.yml` with `month: 2026-12-five-orgs-heat`. Peer-reviewed papers that block bots go through Europe PMC.
- A line reaches a page only when `found()` confirms every term it rests on. A page that only opened is not evidence.
- `outcome.js` records, for every item, whether it passed, which terms were not found and what was done instead.

### 4.4 Phase 3: weave into existing pages

Done one surface family at a time (section 5), one pull request each, merged once its checks pass. Each change uses that surface's own pipeline and gate, never a hand edit of generated data. Phase 3 also records each change in `data/site/growth.json`.

### 4.5 Phase 4: close the loop

- `research/2026-12/five-orgs/MAP.md` lists every kept item with where it now appears on the site, or why it does not: held by the source check, out of scope, or waiting on a decision.
- `dropped.md` lists what was set aside and why.
- Then rerun the baseline script and record the difference.

## 5. Where it goes

| Surface | What goes there | How (the existing pipeline) |
|---|---|---|
| Heat network (`/heat-network/`, city and country pages) | each organisation's `does` line, rewritten from its own checked words; a WRI record if the owner agrees (D2); city governments' participation in named programmes | `ORGANISATIONS.json` edits, then `research/2026-11/heat-network/apply.js` for `ORG_FACETS`; a place is where the work is, never an office |
| Evidence map (`/evidence-map/`) | peer-reviewed papers and evaluations, with `result_kind` (measured, modelled, observational association, participant-reported, author interpretation) and `transfer` | an Evidence map batch `data/evidence/inbox/2026-12-five-orgs-heat.json` written by `apply.js` for passed sources only; `tools/living-evidence/check.js` refuses the rest |
| Solutions library (`/solutions/`) | tested examples (place, date, status) and evidence lines on the cards they illustrate (cool roofs, urban greening, early warning, cooling kits, heat officers and so on) | a patch script on `research/2026-10/*_solutions.json` that refuses a line whose terms were not found; the card shows "Not documented in the sources read." where nothing is found, and `tools/check-card-fields.js` and `tools/check-api-fields.js` keep the card and the partner API in step |
| Tool Finder (`/heat-tools/`) | risk maps, indices, dashboards, toolkits and guidance, each with its decision, lead time, update frequency and kind | `research/2026-11/heat-tools/` additions merged by `apply.js` only when the provider facts passed |
| Signals (`/signals/`) | commitments made through these organisations (a city's accelerator commitment, a signed agreement, an adopted plan), deliverable by deliverable | a Signals script that refuses unfound terms (the pattern is `research/2026-12/esg-workplace/signals.js`), then `node tools/signals-sync.js`; an organisation is never the `holder` of a city's commitment unless the source says so |
| City ecosystem profiles (`/cities/<city>/who-is-doing-what/`) | activities, tools and announced money in the covered cities, kept apart as the profile schema requires | claims in the city batch's `claims.json`, confirmed in `confirmed.json` |
| City and country pages | appear automatically through the heat network, Signals, Tool Finder and ecosystem blocks; no new block | none needed; check the blocks render |
| Living Knowledge | local practices these organisations documented, only where the source describes the knowledge holders | a new wave through `research/2026-11/living-knowledge/assemble.js` and its batch |
| Heat economy (`/heat-economy/`) | cost channels and the role ledger (who pays to build, who pays to keep it running), where their reports name them | a flows or protections file, gated as in Phase 1 to 3 of that brief |
| Learning agenda and gaps tracker | open questions and limits they name, attributed | dated steps added by hand to `data/site/learning.json`; gaps through the existing tracker |
| India heat action plan archive | **not here**: the archive is a complete replacement catalogue; a plan these organisations published or reviewed is noted for the next replacement, never appended | listed in `MAP.md` for the archive's maintainer |
| /news/, llms-full.txt, partner API | follow automatically from the records above | none |

No new page, hub entry or menu item is created. If a surface needs a new section to hold this material well, that is a decision for the owner (D5).

## 6. Phases and pull requests

1. **Phase 0.** Identity, `BASELINE.md`, the Socratus check, and replacing the WRI India source. One PR (research files and the one heat network fix).
2. **Phase 1.** Discovery for all five, done in parallel by organisation, logged and screened. Research files only; nothing reaches a page.
3. **Phase 2.** Stage, verify and record outcomes. One PR (the batch and its results, written back by the workflow).
4. **Phase 3a.** Evidence map and solutions library.
5. **Phase 3b.** Tool Finder and heat network.
6. **Phase 3c.** Signals and city ecosystem profiles.
7. **Phase 3d.** Living Knowledge, heat economy and the learning agenda, where Phase 1 found material for them.
8. **Phase 4.** `MAP.md`, `dropped.md`, the baseline difference, a growth entry for each merged phase, and a short report to the owner with the live links.

Each PR runs `node tools/build-static.js`, then `node tools/check-all.js` (the full run, with the browser checks, before merging), and `cd workers/api && npm test` where a record the API serves changed. Merge once checks pass (the owner's standing instruction), wait for the Pages deploy and check the live pages. Don't push while a workflow that commits its results back is running.

## 7. Quality bar

Done means:
- Every kept item is on the site or listed in `MAP.md` with its reason, and nothing reached a page without its terms found.
- A reader on any surface can tell which organisation said what, when, and whether anyone else checked it.
- The five appear only where they add something to a reader's decision, never as a list of logos.
- No line ranks, praises or faults any of them, or any city they work with.
- `npm run lint:editorial`, the card-field and API-field checks, the Signals and Living Knowledge checks and the full check-all pass.
- The partner API and llms-full.txt say the same as the pages.
- A second reading of every new line against its source passage, by a person, before Phase 3 merges. The merge is the sign-off, and no AI pass stands in for it.

## 8. The owner's decisions (10 December 2026)

- **D1. Socratus.** socratus.org is the same Bengaluru organisation already in the heat network. Phase 0 records the passage from its own site that shows its work, and its record may now rest on its own pages.
- **D2. WRI.** WRI (global) gets its own heat network record beside WRI India. Each `does` line describes only its own checked work.
- **D3. Work outside Asia** (left to judgement, "maybe around learning"). C40 and WRI guidance drawn from cities elsewhere is used as learning: on the learning agenda, as "Learning from elsewhere" where a surface already has that label, and as method or guidance a team can adapt (the Tool Finder). It is never presented as Asian evidence, and an example from elsewhere always names its place.
- **D4. The organisations' own outcome figures** (left to judgement). A figure an organisation reports about its own programme is shown only as its own report ("SEEDS reports …"), with the date and the kind of figure, never summed, compared or set beside another organisation's figure. It is used only where it helps a reader judge the scale of a tested option. A modelled or assessed figure (for example, a district risk assessment) stays in its source's frame, with what it is not.
- **D5. A new section on an existing page** (left to judgement). Material goes into existing sections first. A new section is added only where a page has no place for a kind of evidence it now holds, and it uses the page's existing pattern. Each one is named in `MAP.md` with its reason.
- **D6. How far back.** The last six years: work published or dated from December 2020 to December 2026. Older work is recorded in `dropped.md` as out of the window, unless a newer item rests on it.

## 9. Files this work creates or touches

- New research folder: `research/2026-12/five-orgs/` (`baseline.js`, `BASELINE.md`, `search-log.json`, `items.json`, `stage.js`, `outcome.js`, `MAP.md`, `dropped.md`, and per-surface patch scripts that refuse unfound terms).
- New batch: `data/inbox/2026-12-five-orgs-heat/`.
- Existing data, through their own pipelines:
  - `data/core/ORGANISATIONS.json` and `ORG_FACETS`
  - `research/2026-10/*_solutions.json`
  - `research/2026-11/heat-tools/` additions
  - `data/site/signals.json`
  - `data/city-ecosystems/*.json` and city batch claims
  - `data/evidence/inbox/`
  - `data/living-knowledge/`
  - `data/heat-economy/`
  - `data/site/learning.json`
  - `data/site/growth.json`
- No new page, builder or menu item.
