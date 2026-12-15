# What to check on the ground (Phase 5.4)

Maintainer notes for `/plan/field-check/` and the blocks it places on other pages. The brief named the feature "What
should we check on the ground?"; the site's voice check refuses "should" and the editorial lint refuses "need to", so
the page is "What to check on the ground" and the link on other pages is "What to check here".

## Routes and ownership

| Route or block | Marker | Written by | Words | Behaviour |
|---|---|---|---|---|
| `/plan/field-check/` | (page) | `page()` in `tools/build-field-check.js`, called by `tools/build-pages.js` | `tools/field-check-text.js` | `plan/field-check/field-check.js` on `plan/field-check/core.js` (`window.CS_FC`) |
| Map panel on every city page | `<!--fc-map-->` before `<!--dz-gaps-->` | `context()`, run right after build-pages in `tools/build-static.js` | `MAP` | none (static); Akola, Nanded and Jalgaon also carry `MAP.district` |
| Map panel on every India atlas state page | `<!--fc-map-->` before `#method` | `context()` | `MAP` | none |
| Link after each solution card | `<!--fc-sol-->` after `<!--/card-->` | `context()` | `MAP.link` | `?solution=<id>` (the tool reads the name from `/solutions/index.json`) |
| Line on /plan/, the investment pages, the review and the six sector workbooks | `<!--fc-plan-->` before `</main>` | `context()` | `SECTORS`, `PAGE.short` | `?sector=<slug>` |
| Same afternoon, different work and the seven measures on /wet-bulb-wall/ | `<!--fc-same-->` before `#evidence` | `sameBlock()` | `SAME`, `MEASURES` | `plan/field-check/same.js` |
| Reading guide on the India heat action plan archive | `<!--fc-hap-->` before `#method` | `hapBlock()` | `HAP` | `plan/field-check/hap-guide.js`, loaded when the section is reached |
| Link to the measures from the workplace law, El Niño and Tool Finder pages | `<!--fc-link-->` before `</main>` | `context()` | `SAME.heading` | none |
| Field visit in the Heat Investment Note | (in `/plan/investment/note/`) | `fieldOut()` in `plan/investment/investment.js` | `NOTE_Q`, `AFTER.choices` via `tools/build-heat-investment.js` | reads `assessment.field` |
| llms-full.txt section | | `md()` | | leaves out every line from a non-exportable document |

Every block sits between its markers and is stripped before it is put back, so a second build changes nothing.

## Storage and the hand-over

- The sheet lives in memory until **Save**, which writes `cs-field-check-v1` (`{ format, version: 1, sheets }`, at most 20 sheets). Clear asks first. Nothing goes in the address except `?place=`, `?solution=` and `?sector=` from links.
- The hand-over reads `cs-heat-assessment-v1` through `CS_HIA.readStore`, shows a preview of every row (add, already there, update, edited in the assessment), and writes only after **Add**, re-reading the store first and checking the read-back. Rows merge by stable id (`fc-<sheet>-<finding|cost>`); a row edited in the assessment since the last import is kept unless the reader chooses replace (`field.imported` holds the fingerprint of each value as last imported). It works on an assessment with no funding case review.
- `assessment.field` is cleaned by `cleanField` in `plan/investment/core.js` (`FSHAPE`).
- A finding belongs to the place and option it was recorded for (`keyOf`); a change of either marks it stale and it is not handed over. Findings are the team's own: nothing promotes them to published evidence.

## Gating and rights

- Words rest on claims in `research/2026-12/field-check/claims.js`; a line shows only when `found(parent, terms)` confirms them (batch `data/inbox/2026-12-ground-check/`, `month: 2026-12-ground-check`). Otherwise a question shows Common Shade's named rule (`RULES`) and a statement is left out.
- Documents A, B, C and E (`exports: false` in `sources.js`) may be quoted briefly with credit on pages, never in llms-full.txt, open data, the API or the Markdown twins: their lines sit between `<!--no-twin-->` markers, which `toMd()` in `tools/build-agent-files.js` leaves out.
- The Agra rooftop table's stated total differs from its own area times rate (`DISCREPANCIES.md`); the two figures are `DISPUTED` in core.js and can never reach a cost line or a proposal.
- `research/2026-12/field-check/CROSSWALK.md` (`crosswalk.js`) lists each claim, its gate state and where it lands.

## Checks

- `tools/check-field-check.js` (fast): scenarios A to H on synthetic fixtures, the words, the registry and the built pages, including the leak test for restricted lines.
- `tools/check-field-check-ui.js` (browser): three widths, keyboard, the journey, the hand-over twice, print and low ink, 200% zoom, the blocks, no JavaScript.
- Automated checks say nothing about whether a team understands the sheet. The study script for that is `research/2026-12/field-check/usability-study.md` (prepared, not run).

## Turning it off

Remove the `page()` call in `tools/build-pages.js`, the `context()` and `md()` calls in `tools/build-static.js`, the nav entry and the share message; delete the blocks once by their markers (`<!--fc-map-->`, `<!--fc-sol-->`, `<!--fc-plan-->`, `<!--fc-same-->`, `<!--fc-hap-->`, `<!--fc-link-->`, each with its closing marker), then rebuild.
