# Climate to Capital (Phase 5.5): progress

The implementation specification is the owner's Phase 5.5 brief (shared 15 December 2026). This file is the checkpoint:
read it first after a context break. Status words: done, in progress, pending, pending human review.

## Decisions
- Route `/fund/climate-to-capital/` (no equivalent existed). Fund tier 2.
- No new dependencies: the calculation engine, the case documents and every export (ZIP, XLSX, DOCX, PPTX, CSV, JSON)
  are hand-written vanilla JS. LibreOffice (`soffice`, present in this container) is used by the check only, to
  recalculate generated workbooks independently; it is never shipped.
- Fixtures are the brief's invented INR exercises, labelled "Check the maths fixture" everywhere.
- Status stays "educational pilot" until independent professional review (none has taken place).

## Components
| Part | Status | Files |
| --- | --- | --- |
| Engine (5.5C) | done: 72/72 benchmark rows, spec edge cases | `fund/climate-to-capital/c2c-core.js`, `c2c-cases.js`, `tools/check-climate-to-capital.js` |
| Exports (5.5H files) | done: XLSX parity 20/20 in LibreOffice; DOCX, PPTX (8 slides, notes) convert; propositions one page each | `fund/climate-to-capital/c2c-export.js`, `c2c-docs.js`, `tools/check-climate-to-capital-xlsx.js` |
| Course words (5.5A, B, G, H) | done (pages pending) | `tools/climate-to-capital-text.js`, `-cases-text.js`, `-weeks-text.js`, `-review-text.js` |
| Market journey (5.5B B1) | done: model, stress, capital, people, committee, AI register, memo, files; paid stewards move the gap from 60,000 to 120,000 | `fund/climate-to-capital/c2c.js`, `c2c-more.js`, `workspace/` |
| Six cases, 12 weeks (5.5A, B) | done: 25 routes, three views a week, six transfer tasks | `tools/build-climate-to-capital.js`, `c2c-pages.js` |
| Stress (5.5D), capital (5.5E), gender (5.5F), committee and AI (5.5G) | done; rule fixtures in the pages check | `c2c-review.js`, `tools/check-climate-to-capital-pages.js` |
| Facilitator and programme packs, rubric (5.5H) | done: prebuilt downloads, byte-equal to a fresh build | `fund/climate-to-capital/downloads/` |
| Integration (Fund, investment review, sitemap, search, llms) | done | `tools/build-pages.js`, `build-static.js`, `page-templates.js`, `data/site/nav.json`, `share.json` |
| Weight | the workspace loads case words, review rules and the committee, AI and memo panels only when needed (budget 160 KB) | `c2c.js` (`needCase`, `needReview`) |
| Method sources (ADB, OECD) batch `2026-12-climate-to-capital` | ADB passed (all four terms found); the OECD DOI page refused the checker (BLOCKED), so it stays pending and held | `research/2026-12/climate-to-capital/stage.js` |
| Human validation pack | the independent professional review is pending human review; the pilot label stays on every page | |

## Failures and fixes
- Sources and uses allocated unrestricted money before restricted money, leaving a restricted grant idle; restricted
  money is now allocated first (check edge case).
- Pitch slides shrank long bullets (text box sized per bullet); the body box now takes the free height.
- The market proposition ran to two pages; fields now sit in one table with a one-line header.
- The source gate called `found(id)` with no terms (always false); it now uses `passed(id)`.
- The workspace first load was 179 KB gzipped; case words, review data and three panels now load on demand.
- A typed count in the menu description and "should" in two strings were refused by the checks; reworded.
