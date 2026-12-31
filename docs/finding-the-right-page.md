# Finding the right page (Phase 7B, December 2026)

Four people, each with a question in their own words, and the one page that helps first. `tools/check-journeys-ui.js` follows each in a browser. It shows that the way through works, not that a person would find it: no reader has tried it yet (`research/2026-12/cluster-recovery/rehearsal.md`).

| Someone says | Ways in | Where it leads | What stays unknown |
|---|---|---|---|
| "We sold an animal early. I don't know if the dry season explains it." | Front page, "What is changing for you?"; search | `/what-is-changing/`, then `/when-the-rains-fail/` | A turned-down explanation goes; what the person saw stays |
| "The tank fills, but the upper hamlet has no water." | Front page, "In a village"; the dry-season guide; search | `/when-the-rains-fail/cluster-plan/`, `/print/cluster-meeting-guide/` | The repair has no price |
| "The money is approved, but the feed will be late." | `/fund/`; the dry-season guide; search | `/when-the-rains-fail/who-can-act/#fodder` | Approved isn't delivered: 14 days have no feed |
| "The bill is paid. Why do people still complain?" | Front page, "In a village"; the dry-season guide; search | `/when-the-rains-fail/recovery/`, `/print/who-is-going-without/` | One hamlet missing, no village figure |

## Where the links live
- `DO.village` in `tools/home-text.js`: one line under the household invitation. There is one household invitation; don't add a second.
- `TASKS.also` in `tools/funding-text.js`: one line on `/fund/`.
- `PAGE.straight` in `tools/rains-fail-text.js`: "Already know the problem?"
- `data/site/doorways.json`, `what-is-changing`: the dry-season guide.

Each is left out when its page is switched off (`shows()` in `tools/nav-data.js`), so a rebuild leaves no dead link. To take the links away and keep the pages, delete these entries and rebuild.

## Search
- The words readers use for these pages are the extra words in `searchIndex()` (`tools/build-pages.js`). No question is written there, and no page is pinned to one.
- When fewer than three pages hold every word, `/search-close.js` adds up to six that hold the most of them, under "Also close" or "No page has all of those words". It loads when search opens, so no page carries it. Without it, search works as before.
- `tools/check-search.js` keeps nine questions, seven paraphrases that weren't used to choose the words, and four unrelated searches that find nothing.
- Known misses: "feed store is empty", "grant sanctioned but nothing came" and "houses at the end of the pipe" find nothing.

## Switching a release off
Each release goes with its own switch (`tools/nav-data.js`), and the check follows: a question whose page is off is left out, and so are the worked examples, which need both "Will it work here?" and "Can the money reach the right people in time?".

One limit to know before a rollback: with only the dry-season guide off, "Will it work here?" shows that guide's findings in full and is 162 KB, over its 160 KB budget, so `check-weight` fails. That was already so before this change. Someone would need to shorten the page or accept a new weight by hand.
