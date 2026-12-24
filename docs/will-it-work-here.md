# Will it work here?

`/plan/will-it-work-here/` helps a village committee or an NGO worker find the one answer that could change a plan, for an existing tank, a fodder bank, a women-led food business and a solar pump. Each stands beside a cheaper step and a reason to wait.

## Parts

| Part | File |
|---|---|
| Rules, one function for every view | `plan/will-it-work-here/core.js` (`view()`) |
| Page behaviour | `plan/will-it-work-here/tool.js`, `tool.css` |
| Words, checks, made-up village | `tools/will-it-work-text.js` |
| Builder, sheets, text for AI systems | `tools/build-will-it-work.js` |
| Evidence | `research/2026-12/will-it-work/claims.js`, batch `2026-12-will-it-work` |
| Lines beside five solution pages | `BESIDE` in the words file, `context()` in the builder |
| Dry-season questions on What is changing? | `DRY` in `tools/what-is-changing-rules.js` and `-text.js` |
| Decisions on fourteen kinds of help | `research/2026-12/solutions-500/batches/b04.js` |

## Rules that hold it together

- One pure function, `view()`, reads the answers for one plan; the page, the note, the copy and the print show what it returns.
- An answer older than its question can be trusted for reads as not known. Second-year questions count only when that box is ticked.
- `changes()` tries every single answer with that same function and lists those that would move the view.
- The store: opening usable stock, plus receipts, less losses, less issues, in one unit between two dates. A blank is never zero.
- Each finding is shown in full once: under its plan, or on the drought guide's own page (`GUIDE` in the builder). Page weight depends on this.
- Safety, permission, exclusion and harm come first. While one is open, nothing reads as ready.
- A documented contradiction outweighs favourable answers on lesser points. Not known is never read as no.
- A problem with one plan is never proof of another. `to: "none"` marks a problem that says nothing for the other choices (nobody to look after the tank isn't a broken pipe); the page then says none of the three has enough behind it. When it names the cheaper step, that is followed by "Nobody has shown that it would work."
- No score, percentage, rank or certificate. "Doesn't apply" counts only with a reason.
- A turned-down reading takes away everything that rested on it alone. What people saw stays.
- An official condition shows as official only while its source passes `found()`. If not, the check stays as a planning question.
- Nothing is saved, sent or put in the address. Leaving or reloading clears it.
- A drought measure with no checked heat outcome stays out of the heat solutions library.

## Switch and rollback

Set `data/site/will-it-work-here.json` to `{ "on": false }` and rebuild. The page, its two sheets, the menu row, the links to it, the lines on the five solution pages and the dry-season questions go; What is changing? returns to rules 1.0.0. When the rains fail stays as it was, including the held groundwater figures, because that is a rights question and not part of this feature. To rehearse without editing the file, set `CS_WORK_OFF=1`.

## Checks

The four made-up examples are also used by Who can act? (`docs/money-in-time.md`), whose build stops if their limiting answers change.

`tools/check-will-it-work.js` (fast), `tools/check-will-it-work-ui.js` (browser; `ENGINE=firefox` or `webkit` where installed), and the dry-season cases in `tools/check-what-is-changing.js`.

No practitioner has tried it in a village meeting yet. That is separate from the checks above and is not claimed anywhere.
