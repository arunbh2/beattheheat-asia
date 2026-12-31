# What can we agree today? and Who is still going without?

Two pages under the drought guide. `/when-the-rains-fail/cluster-plan/` helps a committee leave one meeting with a decision note, then follow it into a plan if they want to. `/when-the-rains-fail/recovery/` counts who still goes without after something was built. Each works on its own.

## Parts

| Part | File |
|---|---|
| Rules, pure functions | `when-the-rains-fail/cluster-plan/core.js` (`CS_CPL`) |
| What a choice or a count shows, shared by the builder and both pages | `when-the-rains-fail/cluster-plan/view.js` (`CS_CPLV`) |
| Page behaviour | `tool.js` in each page's folder, one `tool.css` |
| Words | `tools/cluster-plan-text.js`, `tools/recovery-text.js` |
| Builder, five sheets, text for AI systems | `tools/build-cluster-plan.js` |
| Word, Excel, CSV and ZIP files | `tools/cluster-plan-packs.js`, written by `fund/heat-finance-lab/c2c-export.js` |
| Evidence | `research/2026-12/cluster-recovery/claims.js`, batch `2026-12-cluster-recovery` |

## What each rule means

- `access()`: a share for each hamlet, and one for everyone only when every hamlet was asked, in the same weeks, about the same thing. The gap comes from the unrounded shares. Nobody asked is "no share", never 0%. Fewer than five homes on either side is pointed out before a count is shared.
- `tally()` and `pair()`: one home counts once; two different answers from one home are set aside; homes that left or joined are kept out of a before and after count.
- `review()`: the bill, the water on the day and who got enough are three answers. Closing the first never closes the others.
- `stops()`: what stands in the way of one part of a plan. `step()`: how far a part has got, read only from what was seen. There is no step called finished.
- `costs()`: once, every year and unpriced stay apart. Nothing adds them into a project total.

## Where the four problems come from

The amounts, dates and routes of `tank`, `fodder`, `food` and `solar` are read from Can the money reach the right people in time?, Who can act? and Will it work here?. Nothing is typed twice. `SEEN` in `tools/cluster-plan-text.js` records how each plan stood when these pages were written: its limiting answer, amounts, dates, route and whether its sources still pass. If one changes, the build stops and names it. Read the case again, change the words if they no longer fit, then record the new state with `node tools/build-cluster-plan.js --seen`. Never record it without reading.

The review a year later is a separate made-up follow-up. It supposes a repair was done. The tank plan itself still has no known cause and no price for a repair.

## Privacy

Counts stay in the page. They aren't saved, sent or put in an address, and leaving clears them. A file is made only when someone presses Save. Somebody's own count never carries the example's dates or minutes. An address such as `#solar` opens a published example and nothing else.

## Switch and rollback

Set `data/site/cluster-plan.json` to `{ "on": false }` and rebuild. Both pages, five sheets, the files, menu rows and links go. The drought guide, Will it work here? and the two money pages stay as they were. `CS_CLUSTER_OFF=1` rehearses it. If the money pages or Will it work here? are off, the four problems and the made-up files go too, and the blank guide, the seven parts, the sheets and the review stay.

## Who looks after it (a proposal)

One maintainer rereads the eleven sources (the nine in `data/inbox/2026-12-cluster-recovery/`, and `mt-silt` and `mt-village`, which the plan page takes from `data/inbox/2026-12-money-in-time/`) and looks again for the three missing orders before each dry season, runs the checks and reads any case the build names. A person who has run village meetings reads the words. Neither has been appointed.

## Checks

`tools/check-cluster-plan.js` (fast; every figure is written there by hand) and `tools/check-cluster-plan-ui.js` (browser; it also works the spreadsheets out again in LibreOffice where that is installed). These test sums, files and pages. No committee has tried either page. The rehearsal in `research/2026-12/cluster-recovery/rehearsal.md` is ready and hasn't been run.
