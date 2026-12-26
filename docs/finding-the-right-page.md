# Finding the right page (Phase 7B, December 2026)

Four people, each with a question in their own words, and the one page that helps first. `tools/check-journeys-ui.js` follows each in a browser. It shows that the way through works, not that a person would find it: no reader has tried it yet (`research/2026-12/cluster-recovery/rehearsal.md`).

| Someone says | Ways in | Where it leads | What stays unknown |
|---|---|---|---|
| "We sold an animal early. I don't know if the dry season explains it." | Front page, "A family situation"; search | `/what-is-changing/`, then `/when-the-rains-fail/` | A turned-down explanation goes; what the person saw stays |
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
