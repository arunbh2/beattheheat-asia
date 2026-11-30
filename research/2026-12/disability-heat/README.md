# Disability and extreme heat: targeted evidence scan

First pass, 30 November 2026, for `briefs/disability-and-heat-prompt.md`. This is a targeted evidence scan, not a systematic review.

| File | What it holds |
|---|---|
| `protocol.md` | Scope, frame, platforms (PMC and Frontiers), design, stopping rule, screening, extraction |
| `search.js`, `followup.js`, `search-log.json` | 39 first-round and 12 follow-up searches, logged |
| `screening.json` | Every record, with its decision |
| `studies.js` | One record per publication, with the terms the check must find |
| `stage.js` | Stages new sources in `data/inbox/2026-12-disability-heat/` |
| `apply.js` | Writes the Evidence map batch and learning agenda steps, for passed sources only |
| `audit.json` | Every section the brief names, with its status and reason. `tools/check-disability.js` reads it |
| `gaps.md` | The gap backlog |
| `review-route.md` | The review route, prepared and not sent |
| `PROGRESS.md` | What is done and what is next |

## On the site

- **`/heat-and-disability/`** and its printable check, `/heat-and-disability/check/`. Built by `tools/build-disability-heat.js`, with words in `tools/disability-heat-text.js`.
- **Evidence lines** on `/care-through-heat/` and `/home-is-also-the-workplace/`.
- **Links** from `/who-is-at-risk/#disability`, `/heat-health-and-equity/` and `/wet-bulb-wall/`.
- **Studies on the Evidence map**, and three changes to the learning agenda.

## Maintenance

1. **Repeating the searches:** `node research/2026-12/disability-heat/search.js <scratch>`, then `followup.js <scratch>`. Screen only records not already in `screening.json`. Abstracts stay outside the repository.
2. **Adding a study:**
   - Add the record to `studies.js` with exact terms.
   - Run `stage.js`, then `verify-sources.yml` with `month: 2026-12-disability-heat`, then `apply.js`, then rebuild.
   - Lines from a failed source stay off the page, and the check confirms it.
3. **Adding or changing a section's treatment:** update `audit.json`. The check fails if a changed or linked page does not link to the dedicated page.
4. **Dates:**
   - The source check date is the batch's `link-check.json` commit.
   - Content edits are in git history.
   - The substantive review date is printed on the page.
   - A link check never changes the review date.
