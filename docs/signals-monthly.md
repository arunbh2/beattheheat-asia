# The monthly heat briefing on Signals

`/signals/` opens with its title, a search and the records. A panel beside them (below them on a phone) leads to the briefing on the latest calendar month. Each month has a permanent page, `/signals/<YYYY-MM>/`, with its text (`briefing.md`) and a calendar of the dates its issuers have announced for the month after (`ahead.ics`). The rolling window ("What moved in the last 45 days") and the record library are on the same page and move every day; the briefing does not.

It is not State of the field (`/whats-new/`). That is a monthly essay built around one argument, with its own ledger. This is a short account of dated steps, read from the Signals records.

## Where things are

| What | Where |
| --- | --- |
| One file per month: words, sources by record and source id, what is not confirmed, the dates and questions ahead | `data/site/signals-editions/<YYYY-MM>.json` |
| Which steps belong to a month, the snapshot, the rules | `tools/signals-edition.js` |
| How it reads (page, opening of Signals, text) | `tools/signals-edition-view.js` |
| The pages themselves | `tools/build-signals.js` |
| Styles: the records, the page `/signals/` itself, the monthly briefing pages | `signals/signals.css`, `signals/home.css`, `signals/edition.css` |
| Checks | `tools/check-signals-edition.js`, `tools/check-signals.js` |

## Rules the build keeps

- A step belongs to the month in which it happened where it was issued, never to the month it was added or last checked.
- A step scheduled for later is not listed until its date is reached. Reaching it shows no compliance.
- Every row is a dated step of a canonical record in `data/site/signals.json`. Nothing is written twice: the edition holds words and references; dates, places, evidence and sources come from the records.
- The rows are kept as a snapshot with a hash. A later change to a record shows on the month's page under "Since this edition" and never rewrites the month.
- Figures in the words must be in the record they cite. A date ahead must be on its source, as the source check found it, or be the next bulletin in the El Niño record. Questions end with a question mark and never enter the calendar.
- A month passing never makes, closes or replaces an edition. A person does.

## Closing December 2026

The December edition covers 1 to 25 December and says "December so far". From 1 January 2027:

1. Search again for steps dated 26 to 31 December, for late publications dated earlier in December, and for corrections and withdrawals. The country and topic list is in `research/2026-12/signals-december/README.md`.
2. Add what is found as Signals records: stage the sources, run `verify-sources.yml`, apply, then `node tools/signals-sync.js`.
3. `node tools/signals-edition.js status` lists steps the edition does not hold and steps whose record changed.
4. Set `covered_to` and `checked`, run `node tools/signals-edition.js snapshot 2026-12`, and write a consequence in `notes` for each new row it names. Change the words only where a new step changes the account.
5. `node tools/signals-edition.js close 2026-12 --checked <the day of the last search>`. It refuses before the month has ended.
6. Build, run the checks, publish. The label becomes "December 2026, complete".

After closing, a correction is `node tools/signals-edition.js revise 2026-12 "what changed" --date <day>`, with an entry in `/corrections/` when a fact changed.

## Starting a month

Copy the previous file to the new month, clear the words, set `period`, `covered_to`, `checked` and `"closed": null`, take a snapshot, then write the lead, the items (five at most, fewer when fewer matter), what is not confirmed, and the dates and questions ahead. The newest file leads `/signals/`; earlier months keep their pages and are linked under "Monthly briefings". Leave the file out until it has been read and approved. In a month with no confirmed step, set `lead` to null and leave `items` and `synthesis` empty: the page says so.

## Undoing it

Remove `data/site/signals-editions/2026-12.json` and rebuild: the briefing panel leaves `/signals/`, and the month's page is no longer written (delete the folder `signals/2026-12/`). No record changes.
