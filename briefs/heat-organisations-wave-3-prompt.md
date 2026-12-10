# Waves A and C: the places the site covers thinly, then the institutions that set standards

**Implementation brief. Status: approved by the owner on 10 December 2026 ("Go ahead with wave A, and then C"). It follows `briefs/five-organisations-heat-prompt.md` (wave 1) and `briefs/heat-organisations-wave-2-prompt.md` (wave 2). Their pipeline and rules carry over unless section 3 says otherwise.**

## 1. Why these two waves

The first two waves leaned three ways: towards India, towards think tanks and coalitions, and towards what organisations say about their own work. Each wave here corrects one of those leans.

- **Wave A, Southeast Asia and the thinner South Asian countries.** It reads heat work in Bangladesh, Indonesia, Nepal, the Philippines, Sri Lanka and Thailand, by any institution that is not a campaigning organisation. Examples are meteorological and regional early warning bodies, health ministries, Red Cross and Red Crescent societies, development banks, humanitarian NGOs, universities and think tanks. Batch `2026-12-heat-orgs-3a`, research in `research/2026-12/heat-orgs-3a/`.
- **Wave C, the institutions that set standards.** It reads the bodies that decide which fans, air conditioners, roofs and buildings are sold and built in the seven covered countries. Examples are national energy efficiency agencies, labelling and building code authorities, and the regional and UN programmes that support them. Batch `2026-12-heat-orgs-3c`, research in `research/2026-12/heat-orgs-3c/`.

The question beneath both waves: what has each institution recorded that would change a decision a reader is already making, and where on the site does that reader meet it? For example, a district health officer in Nepal, a city team in Medan, or a buyer of air conditioners in Bangladesh.

## 2. The pipeline (unchanged)

1. Search, read and log the sources. This step finds leads, not evidence.
2. `claims.js` holds every line and the exact words it rests on.
3. `stage.js` stages the batch. `verify-sources.yml` checks it, with `month` set to the batch name.
4. `gate.js` writes `confirmed.json`. `apply.js` writes the Evidence map batch.
5. A line joins a list that a page already has, by `page` and `at`. It shows only when `found()` confirms every term it names.
6. Then: heat network records, Signals records, the growth entry, CLAUDE.md, the checks, the pull request, the merge and the live links.

`tools/org-lines.js` gathers the lines of every organisation wave in order, so each page module asks one place for them. A later wave adds its claims file to that list and touches no page module.

## 3. The owner's decisions (10 December 2026)

- **D1. The list.** The agent researches and builds the list of organisations itself. Nothing is left out except campaigning organisations ("we are not interested in fighting with anyone"). Advocacy groups that campaign against companies or governments are not read, even where they publish heat studies. Their studies may appear later only through a non-campaigning source that reports the same finding.
- **D2. Signals.** A wave may propose new Signals records. A record is written only through a script that refuses terms the source check did not find. Its steps never go further than the evidence shows.
- **D3. Carried over from earlier waves.**
  - No page is made for any organisation.
  - Heat-specific work only, plus general work a heat document rests on.
  - Only work from December 2020 on.
  - Figures stay their source's own, never summed or compared across organisations or countries.
  - No country, city or organisation is ranked.
  - No individual is named.
  - Modelled, planned and proposed items say so.

## 4. Wave A: what to look for

For each of the six countries:
- early warning and thresholds
- health system readiness and surveillance
- work and income in heat
- homes and informal settlements
- city plans and public cooling
- money for heat

Lists that already exist on pages:
- Assessing a city's heat risk (`assessment`)
- the Public finance lens (`public-finance`, `flows`)
- Community cooling spaces (`cooling-spaces`, `DAY`, `NIGHT` and `PUBLIC`)
- Home is also the workplace (`home`)
- Rest without losing income (`rest`)
- Care through heat (`care`)

## 5. Wave C: what to look for

For each covered country:
- minimum energy performance standards and labels for fans, air conditioners and refrigerators, with their dates
- building energy codes and cool roof rules
- default temperature settings
- refrigerant transitions where they touch heat

Also the regional and UN programmes that support these bodies. The lists are on the cooling trap's `standards`, `street` and `TABLE` lists, plus `public-finance` where money is named.

Signals records follow standards from announced through adopted to effective, each step dated and checked against an original.

## 6. What is recorded beside each wave

Each wave folder holds:
- `MAP.md`: where each line went
- `dropped.md`: what was read and left out, and why
- `search-log.json`: the searches
- `precheck.js`: tests each term against a local reading before staging, with the same normalisation as the source check
