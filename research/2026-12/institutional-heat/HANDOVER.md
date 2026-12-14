# Handover: institutional heat research (December 2026)

What was read, what reached the site, how to run it again and how to test it with a reader. Publication-safe: no raw text, no staff names, no outreach notes.

## The question this work answers

Can someone trace a proposed heat investment back to the original evidence, see whose input changed it, and tell who will keep the service working on the hottest day?

- **Trace back:** each line on the plan, the money card and Sources names its staged source; each reference names the document that prints it (`works.json`, `ledger-*.json`).
- **Whose input changed it:** the plan's "Check a heat investment" asks who was consulted, what changed because of them and who decides, and says that being consulted is not the same as changing the design.
- **The hottest day:** the same check asks who runs and pays for the service once it is built, and what happens if it fails during a heatwave. The answer is the team's own; nothing is scored.

## Five institutions

Classes: A heat is the principal objective; B a documented heat-specific part; C heat named as context, kept outside any heat total; D not counted as this institution's heat work. Money stays in its own currency, never added up, converted or ranked. A record shows on the site only once its source passed the check (`found()`).

INSTITUTION_TABLE

## Three attachments, reconciled

| Document | Reconciled against | Kept apart | On the site |
|---|---|---|---|
| ADB technical assistance report 59391-001 (14 pages) | the project page; the earlier 57051-001 report and its page | 2027 output targets and the 2028 expected outcome; the US$1 million from TASF and any investments it may lead to; 57051-001 as its own record; the unpublished ADB analysis named "not published" | money card for `prog-adb-heat-ta`, plan check lines, Sources group |
| Working Paper 114 (82 pages, CC BY 3.0 IGO) | its 197 printed references and 276 body citations (`ledger-wp.json`) | definitions, forecasting and compound hazards as the authors' reading; a projection is never an alert | plan check (warning chain, design, sectors), Sources |
| Beating the Heat (104 pages, CC BY 3.0 IGO) | its 212 printed references and 241 body citations (`ledger-bh.json`) | projections keep their 2022 vintage and models; labour figures are a modelled potential loss of work capacity, never wages lost | plan check (who decides, upkeep, maladaptation), Sources |

## ADB crosswalk

| Project or document | What it is | Relationship | Status as read |
|---|---|---|---|
| 59391-001 Investing in Resilience to Extreme Heat | technical assistance, US$1 million from TASF; Bangladesh, Thailand, Timor-Leste | builds on 57051-001's lesson on women's input | approved; implementation November 2025 to November 2027; targets for 2027, outcome expected by 2028 |
| 57051-001 Strengthening Women's Resilience to Heat Stress | technical assistance, August 2023, US$1 million | earlier and separate; builds on three Beating the Heat recommendations | approved; no completion report found (search 5) |
| 58085-001 | cluster technical assistance on climate-resilient health systems | heat one hazard among several | class C |
| Working Paper 114 | knowledge product, December 2025 | prepared under a different technical assistance from 59391-001 | published; the authors' views |
| Beating the Heat | knowledge product, August 2022 | cited by 57051-001 | published; 2022 projections |

## Routes before and after

| Route | Before | After |
|---|---|---|
| `/plan/` | six steps; per-action hooks for city links and funding reviews | the same six steps; each action can open "Check a heat investment" (optional, not a seventh step), saved as `plan.investChecks` only after "Add to my plan"; a printable "Heat investment note" |
| `/heat-economy/money/#fund-prog-adb-heat-ta` | programme card from the funding records | the same card, plus what the project document sets out, targets labelled as targets, 57051-001 named as a separate project, "not an open call" |
| `/sources/` | groups by collection | a group "Three ADB documents on extreme heat, and five institutions' heat work" (`#institutional-heat`) |
| `/llms-full.txt` | | a section with the same words |
| `/data/static/institutional-heat.json` | | open data: shown lines, institutions with class, documents |

## How to run it again

1. Add a search to `search-log.json` (query, leads, what was not found) before staging anything it found.
2. Add the source and its terms to `STAGE` (and the line to `LINES` or the record to `INSTITUTIONS`) in `tools/institutional-heat-text.js`; run `node research/2026-12/institutional-heat/stage.js`.
3. Run `verify-sources.yml` with `month: 2026-12-institutional-heat` (use `recheck` after changing a source's terms). Do not push while it runs; merge its commit.
4. Run `node research/2026-12/institutional-heat/works.js`, rebuild with `node tools/build-static.js`, then `node tools/check-institutional-heat.js` and `node tools/check-all.js`.
5. A line that stays held is named in the build output. Change its words or terms only to match what the source says, never to make it pass.

## Next run

NEXT_QUEUE

## Five-minute usability script

For one person who prepares or reviews heat investments (a city officer, a programme officer at a lender, an NGO lead). Observe, do not help; note where they hesitate.

1. (30 s) "Open Plan a response and add one action you know, such as a cooling space or a clinic." Watch whether they find the action list.
2. (90 s) "Find where you could check whether this investment will still work on the hottest day." Do they open "Check a heat investment" unprompted? Do they read the opening question?
3. (90 s) "Fill in the warning chain for your place. Leave anything you do not know." Do they understand "assumed" and "unknown"? Do they expect a score?
4. (60 s) "Preview, then add it to your plan, then print the note." Does the preview reassure them that nothing was saved yet? Can they find each question's source in the note?
5. (30 s) "Where would you go to read the document behind one question?" Do they find Sources and references or the link in the note?

Afterwards ask: "What would you change before taking this note into a budget meeting?" Record answers in aggregate, with no names.
