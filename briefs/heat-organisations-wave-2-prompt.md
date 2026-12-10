# What a second set of organisations has done on extreme heat, read into the site

**Implementation brief, written for the agent that will carry it out. Status: drafted on 10 December 2026 at the owner's request ("learn everything that these organisations have done on extreme heat, use it to enhance every aspect of the site to which it is relevant, reference them, add to the evidence base; no separate page for any of them"; and "see if you can add from the Climate Impact Lab's El Niño heat mortality tracker into the El Niño tracker and El Niño sections"). The owner answered section 8 on 10 December 2026: D1, D5 and D6 agreed; D2, D3, D4, D7 and D8 set aside for now, so the work that depends on them is on hold (section 8); Tufts University added to group A.**

It follows the first wave, `briefs/five-organisations-heat-prompt.md` (SEEDS, CEEW, WRI, C40, Socratus; merged as PR 472). Its rules, pipeline and decisions D3 to D6 carry over unless section 8 says otherwise.

The organisations, as the owner gave them, in four groups:

**A. Organisations working on heat or on what heat touches**
- Palladium, https://thepalladiumgroup.com/
- Climate Group, https://www.theclimategroup.org/
- Jan Sahas, https://jansahasfoundation.org/
- People's Courage International, https://www.peoplescourageinternational.org/
- International Labour Organization (ILO), https://www.ilo.org/
- Cornell University ILR School, https://www.ilr.cornell.edu (its Global Labor Institute is already in the heat network)
- Coalition for Disaster Resilient Infrastructure (CDRI), https://cdri.world/
- CLASP, https://www.clasp.ngo
- Tufts University, https://www.tufts.edu/ (added by the owner on 10 December 2026; its schools and centres, such as those working on humanitarian response, nutrition and food systems, global health or the environment, are read only where their published work names heat)

**B. Climate Impact Lab and its data**
- Climate Impact Lab, https://impactlab.org/
- its downscaled climate projections on Microsoft's Planetary Computer, https://planetarycomputer.microsoft.com/dataset/group/cil-gdpcir
- its El Niño Heat Mortality Tracker, https://impactlab.org/el-nino-heat-mortality-tracker/ (section 4.6)

**C. Indian public institutions** (from the owner's list)
- Parliament of India, https://sansad.in/ (questions and answers in both houses, committee reports)
- National Disaster Management Authority (NDMA) and the State Disaster Management Authorities (SDMAs), each on its own website

**D. Global health delivery models** named on slide 10 of the owner's deck, as "institutions or programmes that provide end-to-end delivery architecture in global health"
- Gavi, the Vaccine Alliance, https://www.gavi.org/
- President's Emergency Plan for AIDS Relief (PEPFAR), https://www.state.gov/pepfar
- The Global Fund to Fight AIDS, Tuberculosis and Malaria, https://www.theglobalfund.org/

The deck itself is not in the repository. The agent uses only the slide's own words as the owner quoted them, and asks for the deck if a line would need more (D8).

---

## 1. The question beneath the request

The first wave read five organisations whose main work is heat. This wave is wider and more varied. Different groups need different rules:
- **Group A** holds organisations that study, fund, deliver or set standards for things heat breaks: workers' bodies and pay (ILO, Cornell, Jan Sahas, People's Courage International), infrastructure (CDRI), appliances and cooling (CLASP), and state and city climate policy and programme delivery (Climate Group, Palladium). For some, heat is central. For others it is one theme among many, and the work is to find the heat inside a large body of work without stretching it.
- **Group B** is a research lab whose outputs are models: projected deaths, costs and climate data. Its numbers are modelled, often for every country at once, and often worded as rankings ("largest toll", "hotspot", "worst"). The site keeps the numbers in their frame and never repeats the ranking.
- **Group C** is the Indian state speaking in its own records: what ministries told Parliament about heat, and what disaster authorities notified, advised and funded. This is primary evidence of what government says it does. It is not proof that it was done. It feeds Signals, public finance and heat visibility.
- **Group D** does not work on heat. The owner's deck names these programmes as models of how a field organised delivery from money to the last mile. They can teach the site's planning and finance pages something about delivery architecture, as clearly labelled learning from another field. They are never presented as heat evidence (D7).

The real question: **for each, what has it learned or recorded that would change a decision a reader on the site is already making, and where does that reader meet it?** For example: a labour inspector reading the workplace heat law guide, a city team using the national workbook, a funder on the public finance lens, a health officer on the El Niño page.

Relationally, the four groups sketch the full chain the site keeps returning to:
- who measures harm (B, and the ILO's statistics)
- who speaks for the people harmed (Jan Sahas, People's Courage International, Cornell's labour research)
- who sets rules and standards (ILO conventions and guidance, CLASP's appliance work, CDRI's infrastructure principles)
- who delivers (Palladium, Climate Group's state networks, SDMAs)
- who holds government to account in public (Parliament)
- how other fields wired delivery and money together (D)

The site can show that chain. It never ranks anyone in it.

## 2. What the site already holds (a first reading, 10 December 2026)

Phase 0 counts this with `research/2026-12/heat-orgs-2/baseline.js` into `BASELINE.md`, never by hand. A first reading of `data/core/ORGANISATIONS.json`, `data/inbox/*/sources.json`, the Tool Finder catalogue, Signals and the evidence batches:

| Organisation | Heat network | Already staged in batches | Elsewhere |
|---|---|---|---|
| Palladium | none | none found | none found |
| Climate Group | none | none found | none found |
| Jan Sahas | a record | a few batches (CSR, cooling spaces) | lines on the equity pages through India Climate Collaborative |
| People's Courage International | none | a few batches | to be counted |
| ILO | a record | many batches (ilo.org addresses) | workplace heat law, open data (ILOSTAT), heat economy |
| Cornell ILR | Global Labor Institute has a record | a few batches | factory and cotton guides to be checked |
| CDRI | none | several batches | to be counted |
| CLASP | a record | a few batches | Signals records name it |
| Climate Impact Lab | none | none found | none found |
| GDPCIR dataset | none | none | Tool Finder has no record |
| Parliament of India | n/a | several batches | Signals records cite it |
| NDMA and SDMAs | Kerala and Karnataka SDMAs have records | several batches | Tool Finder has one; Signals records cite them; the India HAP archive holds the plans |
| Tufts University | none | none found | none found |
| Gavi, PEPFAR, Global Fund | none (a "Global Fund for Community Foundations" record is a different body) | one batch mentions Gavi | none |

What this suggests:
- The largest gains are in the following places:
  - the ILO and Cornell for the workplace pages and the heat economy
  - CLASP for the cooling trap
  - CDRI for infrastructure and continuity
  - Climate Impact Lab for Heat futures, the Tool Finder and the El Niño pages
  - Parliament and SDMAs for Signals and public finance
- Several of these are large institutions. Discovery is scoped to heat (D6) and logged, so it can be repeated.

## 3. Rules for this work

All of the site's hard rules apply. So do the first wave's rules (section 3 of that brief): no page for any organisation, no ranking or comparison, attribution on every line, the four kinds of statement kept apart, no implied partnership, no individuals named, licences travel with records, no Wellcome in evidence lines, and the fetch user agent `CommonShade-research/1.0 (non-commercial heat evidence site)` with robots.txt respected. In addition:
- **Modelled figures (group B) stay modelled.**
  - Every figure carries its model, its baseline period, its date of issue and what it is not: not observed deaths, not a count, not a forecast of local events.
  - A figure for a covered country appears one country at a time (on that country's page or the El Niño page with the country chosen). There is never a table across countries.
  - Never repeat a source's ranking words (largest, worst, most affected, hotspot). A source's call to action ("immediate action can save lives") is the source's, quoted or left out, never the site's voice.
- **Parliament (group C).**
  - Cite the house, the question number, the date and the answering ministry.
  - Name no member of Parliament or minister: "a question in the Lok Sabha", "the Ministry of Health and Family Welfare replied".
  - An answer is what a ministry stated. It becomes a Signals step only as "stated in Parliament". It shows a step announced, never a step delivered, unless a separate source shows delivery.
  - Debates and speeches are not used.
- **SDMAs (group C).**
  - The India HAP archive is a complete replacement catalogue. A plan found here is listed in `MAP.md` for the archive's next replacement, never appended.
  - Advisories, ex gratia notifications, state-specific disaster notifications for heat and allocations from state disaster response funds go to Signals and public finance through their gates.
  - A state is never compared with another.
- **Global health models (group D).** Shown only as labelled learning from another field ("How global health organised delivery", or the label D7 settles), with what each did in its own words and what it is not: not a heat programme, and not a recommendation that heat copy it. No figure from them is set beside a heat figure.
- **Commercial firms (Palladium).** A development contractor describes its projects as a contractor. Its account is "Palladium describes …", never an evaluation. The client and funder are named only as the source names them.
- **El Niño.** All the El Niño page rules in `CLAUDE.md` hold: one outlook record, four kinds of statement apart, ENSO as context for months-ahead preparation and never a trigger for local action, no probability typed into page words, a failed fetch changes nothing.

## 4. Research plan

### 4.1 Phase 0: identity and baseline
1. **Confirm identity from each organisation's own site:**
   - legal name, base and what it says it does on heat
   - its publications, data and licence pages
   - any India office or programme recorded as its own entity
2. **Confirm People's Courage International** (D1): its own words on what it does, and whether it is the organisation behind any existing staged source.
3. **Confirm that the GDPCIR collection is Climate Impact Lab's**, from the Planetary Computer page and the lab's own pages. Record each model's licence as the catalogue states it.
4. **Write `BASELINE.md`** with `baseline.js`: every place the site already cites each organisation, and the existing source ids at each domain, for reuse.

### 4.2 Phase 1: discovery, logged

Everything dated December 2020 to December 2026 (the first wave's D6), on heat, logged in `search-log.json` with where, query, date and result count.

| Organisation | Places to look first (leads, to be confirmed) |
|---|---|
| ILO | heat stress at work reports and guidance; conventions and codes that name heat; ILOSTAT figures already in `data/live`; country projects in covered countries; the Global Commission or tripartite outcomes on heat |
| Cornell ILR | Global Labor Institute research on heat in garment and other supply chains; studies with unions in covered countries |
| Jan Sahas | migrant and informal worker programmes that name heat; worker helplines; reports with partners |
| People's Courage International | after D1: its heat work, places and partners |
| Palladium | heat, cooling, climate-health or urban resilience projects in covered countries, as Palladium describes them, with client and dates |
| Climate Group | state and regional government networks and their heat or adaptation commitments in covered countries; India programmes |
| CDRI | infrastructure resilience to extreme heat (power, transport, health facilities); fellowships and studies; member country commitments |
| CLASP | fans, air conditioners and efficient cooling in covered countries; market and standards studies; off-grid cooling |
| Tufts University | heat in the work of its schools and centres in covered countries: humanitarian and livelihood studies, nutrition and food systems under heat, heat and health, urban and environmental research; peer-reviewed papers with a Tufts affiliation (Europe PMC, Crossref) |
| Climate Impact Lab | heat mortality and labour estimates; the Adaptation Inventory; the El Niño tracker (4.6); methods papers (with Europe PMC for the peer-reviewed ones) |
| GDPCIR | the dataset's scope, resolution, scenarios, licences and documented limits, for a Tool Finder record and for Heat futures' sources section |
| Parliament | questions and answers on heatwaves, heat stroke deaths, heat action plans, notified disaster status, labour and heat, cooling; standing committee reports that name heat |
| NDMA and SDMAs | heat advisories, state heat action plans (for `MAP.md`), state-specific disaster notifications for heat, ex gratia rules, allocations; start with states in the HAP archive (D2) |
| Gavi, PEPFAR, Global Fund | only the delivery features the deck names (end-to-end architecture: pooled money, procurement, delivery to the last mile, results tracking), from each programme's own pages; any climate and health statement they have published |

Each item is recorded once in `items.json`. The fields are those of the first wave, plus `group` (A to D) and `modelled` (true for model outputs).

### 4.3 Phase 2: stage and verify
- One batch, `data/inbox/2026-12-heat-orgs-2/`, staged by `research/2026-12/heat-orgs-2/stage.js`:
  - ids start `h2-`
  - an existing source keeps its id (`ALIAS`)
  - each source carries the terms its lines rest on, plus `PROBE` wordings
- Run `verify-sources.yml` with `month: 2026-12-heat-orgs-2`.
- Parliament PDFs and SDMA notices are read from the PDF. A site that refuses GitHub's runners is read from a copy the source check can open, and the record says so.
- `gate.js` writes `confirmed.json`, and `outcome.js` records every item's result.

### 4.4 Phase 3: weave into existing pages
One surface family per pull request (section 5), each through its own pipeline and gate, with a growth entry for each merged phase.

### 4.5 Phase 4: close the loop
`MAP.md` (every kept item and where it went, or why not), `dropped.md`, and the baseline difference.

### 4.6 The El Niño Heat Mortality Tracker

A first reading of the page, fetched on 10 December 2026:
- **What it is.** A monthly, modelled estimate of additional heat-related deaths during the current El Niño compared with a 1996 to 2005 baseline.
- **How it is built.** It covers about 3,700 state and province regions worldwide, by month, from June 2026 to six months ahead, and is updated about mid-month. It rests on the lab's temperature and mortality research (Carleton et al., 2022).
- **How its figures change.** The page itself says the totals change as observed temperatures replace forecasts and as months are added.
- **How it is worded.** It describes itself as a tool to prioritise where resources go, and words its key figures as rankings across countries and regions.

What can go onto the site, all gated by `found()`:
1. **A dated reading in the shared outlook record**, not typed into pages. Add a modelled-impact entry to `data/site/enso-outlook.json` (a new field, for example `impact`, validated by `tools/enso-outlook.js`). It records:
   - the tracker's issue month, model, baseline and period
   - the figure for each covered country, as the page states it
   - the page's own caveats
   Superseded issues move to `history`, as bulletins do. `facts()` gains one sentence per country that every El Niño page repeats word for word.
2. **On the El Niño pages** (`/el-nino/`, `/print/el-nino-briefing/`, `/el-nino-and-cities/`, the Signals watch, the Tool Finder route):
   - one statement labelled as the lab's modelled estimate, with what it is not
   - a covered country's figure only with that country named alone (the country pages; the El Niño page with a country chosen)
   - never a total across covered countries the site has added up itself, never a ranking
   - the lab's global figure only if it is quoted as the lab's
3. **On the three Maharashtra city pages** ("Preparing for El Niño here"): no city or district figure unless the tracker states one for the state, and then named as a state-level modelled figure, never as the city's.
4. **In the Tool Finder**: a record for the tracker. Its decision is months-ahead preparation and funding. Its kind is dashboard. It says that it updates monthly and what it cannot tell a city.
5. **Updating.** Prepared, not automated, like the bulletins. Stage the new issue, run the check and the gate, move the old entry to history, rebuild. A failed fetch changes nothing, and once the next mid-month passes the pages say a new issue is due and not yet checked.
6. **Limits stated on the page:**
   - a model of risk, not a count of deaths
   - a 1996 to 2005 baseline
   - figures change month to month
   - the lab's call to prioritise resources is its own
   - local heat action follows local warnings, not ENSO odds or this estimate

`tools/check-enso.js` gains:
- tests that the impact sentence is identical across pages and llms-full.txt
- tests that no ranking word appears
- tests that a covered country's figure never shows beside another's
- a fixture of a superseded issue

The page wording "Super El Niño" is the lab's term. The site uses the outlook record's own phase and strength wording.

## 5. Where it goes

| Surface | What goes there (likely sources) | How |
|---|---|---|
| Workplace heat law (`/act/workplace-heat-law/`), factory, construction, kiln, market and cotton guides | ILO conventions, codes and guidance that name heat; Cornell, ILO and Tufts studies of heat at work; Jan Sahas and People's Courage International on informal and migrant workers | text-module lines with terms, `{ over: key }` where an ILO primary text replaces a summary; the guides' `claims.json` with `checked` ids |
| Health and equity pages (`/rest-without-losing-income/`, `/home-is-also-the-workplace/`, `/care-through-heat/`) | worker-voice findings, helplines, income loss | `CLAIMS` in `tools/health-equity-text.js` |
| The cooling trap and India's cooling sector | CLASP on fans, air conditioners and standards | `SE_AT` in `tools/system-lenses-text.js`; `tools/heat-reports-text.js` |
| Heat and security, heat economy (`/heat-economy/`) | CDRI on infrastructure (power, health facilities) under heat; Climate Impact Lab cost and labour estimates as modelled | text modules; a flows or protections file for the economy, figures in their frame |
| Public finance, `/plan/national/`, the national scaffold | SDMA allocations and notifications; ministry answers in Parliament on funds; global health delivery architecture as labelled learning (D7) | `SE_AT` in `tools/fund-lenses-text.js`; `data/national/india.json` entries gated by `found()`; a labelled note in `tools/national-text.js` |
| Signals (`/signals/`) | stated in Parliament; SDMA notifications and advisories; Climate Group or CDRI member commitments | a Signals script that refuses unfound terms (pattern `research/2026-12/esg-workplace/signals.js`), then `node tools/signals-sync.js` |
| How heat became visible | Parliament questions as a record of heat entering public account, by year | the `HEAT_VISIBILITY` pipeline (`convert.js` and its `edits.json`), never by hand |
| Heat futures and the Tool Finder | GDPCIR as a dataset record and a named source beside the CCKP ensemble (not replacing it); Climate Impact Lab tools; the El Niño tracker | `research/2026-11/heat-tools/additions-heat-orgs-2.json` through `apply.js`; Heat futures' sources section only |
| El Niño pages | section 4.6 | `data/site/enso-outlook.json`, `tools/enso-outlook.js`, `tools/check-enso.js` |
| Evidence map | peer-reviewed papers (Climate Impact Lab, Cornell, Tufts, ILO-affiliated) with `result_kind` and `transfer` | `data/evidence/inbox/2026-12-heat-orgs-2.json` by `apply.js`, passed sources only |
| Heat network | records for organisations with checked heat work in a covered country (D5); `does` lines from their own words | `ORGANISATIONS.json`, `ORG_SIDE.json`, `facets-edits.json`, then `research/2026-11/heat-network/apply.js` and `research/2026-11/opportunities/registry.js` |
| Learning agenda and gaps tracker | open questions they name | `data/site/learning.json`, by hand, dated |
| India HAP archive | not here: plans found are listed in `MAP.md` for the next replacement | none |

No new page, hub entry or menu item. A new section on an existing page only where a page has no place for a kind of evidence it now holds (the first wave's D5), named in `MAP.md`.

## 6. Phases and pull requests
1. **Phase 0.** Identity, `BASELINE.md`, the People's Courage International check, licences for GDPCIR. Research files only.
2. **Phase 1.** Discovery by organisation, logged and screened.
3. **Phase 2.** Stage, verify, gate, outcomes.
4. **Phase 3a.** El Niño (section 4.6). **On hold** while D3 is set aside; when the owner returns to it, it goes first, since the current event runs to about April 2027.
5. **Phase 3b.** Work and workers (ILO, Cornell, Jan Sahas, People's Courage International, and Tufts where its work is on heat at work).
6. **Phase 3c.** Cooling, infrastructure, food and futures (CLASP, CDRI, Climate Impact Lab, GDPCIR, and Tufts where its work is on food, health or cities under heat).
7. **Phase 3d.** Indian public record (Parliament, NDMA, SDMAs). **On hold** while D2 and D4 are set aside.
8. **Phase 3e.** Remaining organisations (Climate Group, Palladium), heat network, evidence map. Group D is **on hold** while D7 and D8 are set aside.
9. **Phase 4.** `MAP.md`, `dropped.md`, the baseline difference, growth entries and a report with live links.

Each PR runs `node tools/build-static.js`, then the full `node tools/check-all.js` before merging, and `cd workers/api && npm test` where an API record changed. Merge once checks pass, wait for the Pages deploy, check the live pages. Don't push while a workflow that commits its results back is running.

## 7. Quality bar
- Every kept item is on the site or in `MAP.md` with its reason, and nothing reaches a page without its terms found.
- Every modelled figure says it is modelled, with its baseline and date, and no figure from two countries sits side by side.
- No member of Parliament, minister, author or staff member is named on a page.
- No global health programme is presented as heat evidence.
- The El Niño pages, the print briefing, the Signals watch and llms-full.txt say the same sentence about the tracker.
- `npm run lint:editorial`, `check-enso`, the card-field and API-field checks, the Signals checks and the full check-all pass.
- A person reads every new line against its source passage before each Phase 3 merge. The merge is the sign-off.

## 8. The owner's decisions (10 December 2026)

Agreed:
- **D1. People's Courage International.** It is the organisation at peoplescourageinternational.org. Phase 0 records the passage from its own site that says what it does.
- **D5. New heat network records.** A record only where an organisation's checked heat work is in a covered country. Its `does` line comes from its own checked words.
- **D6. Scope inside large institutions** (ILO, Cornell, CDRI, and Tufts, added). Heat-specific outputs, plus general work only where a heat document rests on it.
- **Tufts University** joins group A.

Set aside for now (the owner's words: "ignore this for now"). The work that depends on each stays on hold. Discovery may log what it meets, but nothing is staged or reaches a page for these until the owner returns to them:
- **D2. Which SDMAs** (Phase 3d).
- **D3. The El Niño tracker's figures** (section 4.6 and Phase 3a, including its Tool Finder record and any change to `data/site/enso-outlook.json`).
- **D4. Parliament** (Phase 3d).
- **D7. Gavi, PEPFAR and the Global Fund** (group D).
- **D8. The deck** (group D).

Not raised again:
- **D9. Time window.** Carries over from the first wave: December 2020 to December 2026.

In scope now: group A (Palladium, Climate Group, Jan Sahas, People's Courage International, the ILO, Cornell ILR, CDRI, CLASP, Tufts), and group B without the tracker (Climate Impact Lab's other research and tools, and the GDPCIR dataset for the Tool Finder and Heat futures' sources).

## 9. Files this work creates or touches
- New research folder: `research/2026-12/heat-orgs-2/` (`baseline.js`, `BASELINE.md`, `search-log.json`, `items.json`, `claims.js`, `stage.js`, `gate.js`, `outcome.js`, `apply.js`, `signals.js`, `MAP.md`, `dropped.md`).
- New batch: `data/inbox/2026-12-heat-orgs-2/`.
- Existing data, through their own pipelines:
  - `data/site/enso-outlook.json` and `tools/enso-outlook.js`
  - the text modules named in section 5
  - `data/core/ORGANISATIONS.json` and `ORG_FACETS`
  - Tool Finder additions
  - `data/site/signals.json`
  - `data/national/india.json`
  - the `HEAT_VISIBILITY` pipeline
  - `data/evidence/inbox/`
  - `data/heat-economy/`
  - `data/site/learning.json`
  - `data/site/growth.json`
- No new page, builder or menu item.
