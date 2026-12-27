# My Common Shade: maintainer guide

`/my/` lets a reader return to what they saved in this browser: their plan, the national workbook, funding follow-ups, saved records and searches, and what changed since they last looked. Nothing leaves the browser. There is no account, sync, email, notification or recommendation (out of scope by the Phase 5 brief, December 2026).

## Files

| File | What it holds |
| --- | --- |
| `plan-state.js` | The one read-only plan classifier (`window.CS_PLAN_STATE`), shared by the header (loaded by `needPS()` in `tools/site-nav.js` only when a continuation is about to show and a plan is saved), `script.js` (/plan/ and /story/ load it first) and `/my/`. `read(text)` gives `state` (none, empty, work, malformed, unsupported) and `kind` (actions, finance, place, fields). It never writes. |
| `my/core.js` | Rules shared by the page, the save buttons and both checks (`window.CS_MY`): ids and paths, the store, hashing, civil dates, comparisons, growth-entry matching, listing facts, the primary action, the weekly note, export and import. |
| `my/my.js` | The page script. |
| `my/save-ui.js` | Save buttons on the five kinds of page; `tools/build-my.js` writes `/save.js` from core.js and this file (edit those, never `/save.js`). The header loads `/save.js` only on the pages that carry a save. |
| `my/my.css` | The page's styles, on the shared tokens and box shapes. |
| `tools/build-my.js` | Writes `/my/index.html`, `/save.js` and `my/projection.json` (called by `tools/build-pages.js`). |
| `my/projection.json` | The public projection the page compares against: names, fingerprints of the fields a reader is told about, growth entries with the exact links they name, and the paths. Format `common-shade-my-projection`. |

## Stores

`cs-my-v1` holds only what has no other home: `{version, refs: [{type, id}], reviewed: {"type:id": {schema, asOf, fields, entryIds}}, preferences}`. It keeps cities, solutions, evidence cycles, organisations and funding programmes. Everything else stays where it always was and stays authoritative: the plan (`bth-plan-v1`), the national workbook (`cs-national-workbook`), saved opportunities and searches (`cs-opp-saved`, `cs-opp-searches`), saved Signals (`cs-signals-saved`) and the chosen path (`cs-path`). `/my/` reads them and never rewrites them, except when the reader asks to remove a kind under Manage (each kind is a separate, unticked choice, with Undo; `localStorage.clear()` is never used).

A store that cannot be read (malformed or a later version) is never overwritten: saves are refused, and /my/ offers it as a download or a fresh start.

## How a change is found

1. The first time an item resolves, its fields' fingerprints are stored as its baseline ("Tracking changes from this check").
2. Later, `diff()` compares only fields both sides hold, so a new field in the projection, or the same data laid out differently, raises nothing.
3. A growth entry counts as "New on Common Shade" only when it names the item by an exact link or page (`entryTargets()`); a mention in prose never counts.
4. Listings and Signals are read from their own public files (`opportunities/opportunities.json`, `signals/records.json`) through `opportunities/hub-core.js`; an unpaid listing never shows a money field.
5. "Mark reviewed" moves the baseline to what is shown now.

A file that fails to load shows "could not be checked just now" with Retry in that section only.

## Dates

The clock is injectable (`window.CS_MY_NOW`, a civil date `YYYY-MM-DD`), else the browser's local date. Dates are civil dates in the reader's own time zone; a deadline with a date only is never given a time. "My week" covers today and the six days after it, grouped Overdue, Today and In the next six days. A deadline within seven days is "Deadline approaching"; a passed one "Deadline passed".

## Adding a kind of save

1. Add the type to `TYPES` in `my/core.js` (labels, path, and to `OWN` if cs-my-v1 keeps it).
2. Give it fields in `projection()` in `tools/build-my.js` and labels in `FIELD`.
3. Place its button in `my/save-ui.js` and add its page to the header's `/save.js` pattern in `tools/site-nav.js`.
4. Add a case to `tools/check-my.js` and a save to journey B of `tools/check-my-ui.js`.

## The backup

`#backup` makes one file of every Common Shade store in the browser, and restores it in another browser or at another address. `my/backup-core.js` (shared with the check and the page at the earlier address) names each store and how two versions of it join: lists merge, a single record (a plan, a workbook) is kept unless the reader ticks "Use the one in the file instead". A file is refused when it is not a Common Shade backup, is over 4 MB, comes from a newer version or holds a store the list does not name. If a write fails, everything goes back as it was, and a finished restore can be undone. It is separate from the saves file in `#transfer`, which carries references only. Adding a store to a page means adding it to `KEYS`, or to the list of stores left out with a reason; `tools/check-backup.js` fails otherwise.

## Turning it off

Remove `/my/` from `footer_extra` in `data/site/nav.json`, the `my` row from the drawer and Start here (`myLink()` in `tools/site-nav.js`), `DO.my` from `tools/home-text.js`, and the `/save.js` loader in `tools/site-nav.js`, then rebuild. Readers' stores stay as they are.

## Checks

- `tools/check-my.js` (fast): the classifier on thirteen cases, core rules with four negative controls (a plan write on load, a false notice from a layout edit, an unpaid item shown as money, a private marker in an export), the projection against its sources and the entry points.
- `tools/check-my-ui.js` (browser, `--base URL`, `--shots DIR`): journeys A to G on synthetic data and a clock set three days before the first dated listing's deadline.

Not tested automatically: storage blocked by the browser (the page has a stated message for it), real phones, and screen readers beyond the semantic checks.
