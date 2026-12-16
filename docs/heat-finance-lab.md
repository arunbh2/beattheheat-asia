# The Heat Finance Lab: maintainer note

First published as Climate to Capital (Phase 5.5); renamed in Phase 5A.2. To rename it again, change `LAB` in `fund/heat-finance-lab/c2c-core.js`, move the folder with `git mv`, add the old folder to `TREES` in `tools/moved.js`, and rebuild: titles, headings, files, the menu, share text and the hand-overs follow.

`/fund/heat-finance-lab/` (Phase 5.5, December 2026; Fund, tier 2) is a learning course that takes a climate project
from its first assumption to a funding decision. It is an **educational pilot**: no independent professional review
has taken place, and every page says so. Progress and decisions: `research/2026-12/climate-to-capital/PROGRESS.md`.

## Routes
| Route | What it is |
| --- | --- |
| `/fund/heat-finance-lab/` | Start: the 500-stall question, Try the market case, Bring my project, Resume on this device |
| `cases/`, `cases/<id>/` | Six illustrative cases (market, school, storage, factory, housing, warning) with figures computed at build |
| `weeks/`, `weeks/w01/` … `w12/` | Twelve weeks; three views each (`#understand`, `#try`, `#elsewhere`) |
| `workspace/` | The working model (`?case=<id>`, `?resume=1`): model, stress, capital, people, committee, AI, memo, files |
| `methods/` | Conventions, glossary, committee, AI register, planted errors, rubric, measures |
| `facilitator/` | Cohort, permissions, run sheets, clinic, cards, answer keys, programme budget, validation |
| `downloads/` | Every file the workspace makes, prebuilt per case, plus facilitator and programme packs |

## Files
- Engine: `fund/heat-finance-lab/c2c-core.js` (`CS_C2C`, UMD). Every result is `{ok, value, unit, trace}` or
  `{ok:false, state, reason}`; a blank input is null, never zero. Cases: `c2c-cases.js`. Review rules: `c2c-review.js`.
- Exports (no library): `c2c-export.js` (store-only ZIP, XLSX with live formulas, DOCX, PPTX, CSV) and `c2c-docs.js`
  (proposition, memo, pitch, workbook, registers). The workspace loads them only when a reader asks for a file.
- Workspace weight (budget 160 KB): the page inlines only labels, the memo outline and case titles. A case's words
  (`workspace/case-<id>.json`, with `c2c-cases.js`) load when the case opens; the review data (`workspace/review.json`),
  `c2c-review.js` and the committee, AI register and memo panels (`c2c-more.js`) load when one of those tabs opens.
- Words: `tools/heat-finance-lab-text.js` (re-exports the cases, weeks and review modules); the same words feed the
  pages, `downloads/words.json` and `llms-full.txt`.
- Builder: `tools/build-heat-finance-lab.js` (`page()` in build-pages.js; `md()` and `context()` in build-static.js).
  `context()` adds links between markers on /fund/, the investment review and the matching setting pages.

## Rules
- Fixtures are the brief's invented INR exercises, labelled illustrative; a blank project carries no heat figures and no
  currency until the reader types one.
- A payout, a grant or a public benefit is never revenue; money is never converted; no score, ranking or eligibility
  verdict; decisions are the reader's (proceed, proceed with conditions, redesign, investigate, stop).
- Nothing leaves the browser. Storage starts only after consent (`cs-c2c-v1`); import shows a merge preview and a
  second import adds nothing twice.
- Three states stay apart: saved draft, internally checked, independently reviewed. The last is set by a named role
  and date the reader enters; the site never sets it.

## Checks
- `tools/check-heat-finance-lab.js` (fast): the engine against the supplied benchmark (72 rows) and the edge cases,
  then `check-heat-finance-lab-pages.js` (counts, routes, pilot label, figures, downloads equal a fresh build).
- `tools/check-heat-finance-lab-ui.js` (browser, slow): the user flows at 1440, 1024, 390, 360 and 200% zoom.
- `tools/check-heat-finance-lab-xlsx.js` (slow, needs LibreOffice): workbooks recalculated independently.
