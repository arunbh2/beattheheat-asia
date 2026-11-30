# PMC and Frontiers targeted evidence scan

This is a first pass, run on 30 November 2026. It is a targeted evidence scan, not a systematic review.

| File | What it holds |
|---|---|
| `protocol.md` | Scope, platforms, query families, stopping rule, screening and extraction rules |
| `search.js` | The searches. Writes `search-log.json`; `run1-superseded.json` keeps the first run and the reason it was repeated |
| `screening.json` | Every record returned by the searches, with its stage 1 and stage 2 decision |
| `studies.js` | One record per publication: citation, identifiers, dates, design, setting, outcomes, result kind, limits, licence, the site records it supports, and the terms the content check has to find |
| `stage.js` | Writes `data/inbox/2026-12-pmc-frontiers/sources.json` for new studies (refuses to restage one from an earlier batch) |
| `apply.js` | Writes the Evidence map batch (`data/evidence/inbox/2026-12-pmc-frontiers.json`) and the learning agenda steps, only for sources that passed |
| `matrix.md` | Audit of the sections, the update matrix, and the sense-decide-act-sustain table |
| `gaps.md` | The evidence-gap backlog, ordered by the decisions each gap would improve |
| `PROGRESS.md` | What is done and what is next, so a later session does not repeat work |

## Where the findings show on the site

- `/evidence-map/`: each accepted study in its cycle, with what was measured, the kind of result and how far it travels. Five learning questions carry dated steps.
- `/home-is-also-the-workplace/`, `/care-through-heat/` and `/rest-without-losing-income/`: evidence lines gated by `tools/source-gate.js`, each labelled with its kind of result, and revised "What we know, and what we do not" panels (`tools/health-equity-text.js`).

## Maintenance

1. **To repeat the searches:** `node research/2026-12/pmc-frontiers/search.js <scratch path for abstracts>`. It rewrites `search-log.json`; compare its records with `screening.json` and screen only the new ones. Abstracts stay outside the repository.
2. **To add a study:** read it in full, add a record to `studies.js` with exact `expect` terms, run `node research/2026-12/pmc-frontiers/stage.js`, run `verify-sources.yml` with `month: 2026-12-pmc-frontiers`, then `node research/2026-12/pmc-frontiers/apply.js` and rebuild. A study that is already staged elsewhere goes in `REUSED` with its existing id.
3. **When a source fails its check:** `apply.js` leaves the study pending, and the equity page hides its line. Nothing is published from a failed check.
4. **Dates are kept apart:**
   - The source check date is the batch's `link-check.json` commit.
   - The content edit date is the git history of `studies.js` and `health-equity-text.js`.
   - The substantive review date is the learning step's `date` and this file's run date.
   - A link check never changes the review date.
5. **Notices:** before re-using a record, look again at its Europe PMC publication types for "Retracted Publication" or "Expression of Concern".

The weekly evidence review (`.github/workflows/evidence-weekly.yml`) already harvests Europe PMC every Monday and opens a review pull request. This scan adds no new scheduled job.
