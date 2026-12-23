# Room on the published site

How much the site weighs, what fills it, and what to do before it runs short. Measured on 23 December 2026. 1 MB is 1,000,000 bytes throughout.

## Sizes that are easy to confuse

| Measure | Before | After | What it is |
|---|---|---|---|
| Published site | 735.7 MB | 664.9 MB | What GitHub Pages serves, unpacked, read from the real uploads for commits `f0e51ee4` and `03046577`. `tools/capacity.js` works it out from the repository to within 0.1% |
| Pages upload | 741.7 MB tar, 476.3 MB zip | 670.2 MB tar, 445.3 MB zip | The same files with archive padding, then compressed |
| Tracked files | 803.4 MB | 754.8 MB | Every file Git tracks, including those the site leaves out |
| Git history on GitHub | about 1,316 MB | not reduced | Every past version. It never shrinks without rewriting history, which is not done here |
| One page | up to its own budget | a page with a cached menu is 12 KB lighter | Compressed KB before scrolling (KB of 1,024 bytes there), `tools/check-weight.js` |

`tools/check-weight.js` once called the tracked total "published site". Its 900 MB limit still applies to tracked files and has not moved. The same 900 MB now also applies to the published site, in `tools/check-capacity.js`. GitHub's own limit for a published site is 1 GB, and it recommends that a source repository stay under 1 GB too.

## What fills the published site

| Kind | Before | Note |
|---|---|---|
| Film and sound | 388 MB | Glossary films alone are 151 MB. Almost unchanged since 12 December |
| Web pages | 180 MB | 100 MB of this was the shared header's styles and script, copied into about 1,240 pages; 30 MB is the menu itself |
| Research, source checks and working files | 53 MB | Many are linked from Growing and the evidence pages |
| Data files | 31 MB | 11 MB is `data/atlas-india/`, the source series behind the India atlas |
| Past heat vocabulary editions and current downloads | 32 MB | A new edition adds about 6 MB |
| Text copies, images, office files, scripts | 51 MB | |

`node tools/check-capacity.js --list` prints the current figures and the 100 largest files.

## Why it grew

From 1 to 23 December the published site grew by 194 MB, from 537 to 731 MB (before the pages Jekyll makes). Releases made by hand account for almost all of it. Across the month to 23 December the scheduled updates added 0.6 MB in all, nearly all of it the news feed.

New web pages were the largest part (about 675 web files at the start of the month, about 1,400 on 23 December), and each carried about 80 KB of the same styles and script. The vocabulary editions added 32 MB, the India atlas about 28 MB of data and pages, and films 12 MB.

## What changed

- **One menu script.** `/menu.js` replaces the copy in each page. Links, headings and text stay in the page, so search engines and readers without JavaScript get what they had. If the file fails to arrive, the header shows the plain links that readers without JavaScript see. The homepage and `/story/` keep their own copy. 48.7 MB less. To undo: `SHARE_MENU = false` in `tools/build-nav.js`, then build.
- **Files for maintainers are no longer served.** Build scripts and film sources, test screenshots, written instructions for past work, and the repository's own notes. No page linked to them; they remain on GitHub. 22.6 MB less. To undo: remove the lines from `_config.yml`.
- **A check.** `tools/check-capacity.js` reports the published size, the change since the last release, the largest new files, growth by kind and the room left after planned releases. It fails when a page links to a file kept off the site, when a file is published twice without a reason, or when a page carries its own menu script again. `tools/check-heat-taxonomy.js` now also checks every file of every past vocabulary edition against the manifest published with it.

At each release, after the figures look right: `node tools/check-capacity.js --record "Release B"`, and edit `reserved_mb` in `data/schema/capacity.json`.

## Past vocabulary editions: one copy or two

Each past edition is in `data/taxonomy/releases/` (kept off the site) and in `evidence/heat-taxonomy/downloads/` (published). A trial build kept only the published copy, checked each file against its manifest, and produced the same folder byte for byte.

| Saving | MB |
|---|---|
| Published site | 0 |
| Tracked files | 25.6 |
| Git history | close to 0, since Git stores identical files once |
| Build time | too small to measure |

It was not adopted. The second copy is what restores the downloads after the edition switch in `data/taxonomy/release.json` is closed and opened again, and it lets the check compare two copies. If tracked files ever become the tighter limit, the trial shows it can be done, once closing the switch no longer deletes the only copy.

Within the published editions, 1.9 MB or so repeats between editions. Those addresses are cited, so they stay.

## Savings still open

| Option | Published MB | What it needs |
|---|---|---|
| Share the header's styles as one file | 50 | Tested on a slow connection: no slower on a first visit, 9 KB lighter on later pages. If that one file fails to load, the header shows unstyled, so it needs a small inline fallback first |
| Keep `data/atlas-india/` off the site | 11 | No page links to it and the atlas's open data is separate, but it is evidence and its addresses work today. The owner's decision |
| Encode the glossary films again | perhaps 30 to 60, not tested | A comparison by eye on a phone, film by film |
| Publish fewer vocabulary editions | about 6 each | Group decisions into one edition |

## How long the room lasts

Room under the 900 MB limit: about 235 MB. These are three cases with stated assumptions, not forecasts.

| Added after | 30 days | 90 days | 180 days | 365 days |
|---|---|---|---|---|
| A. Normal updates | 12 | 35 | 71 | 144 |
| B. December's pace | 225 | 675 | 1,350 | 2,738 |
| C. A, with the planned expansion | 30 | 89 | 178 | 251 |

- **A:** 0.39 MB a day. Each month: scheduled updates 0.6, fifteen pages with text copies 1.6, one vocabulary edition 6.1, evidence and data 1.5, and a third of a set of short films 2.0. The room lasts more than a year.
- **B:** 7.5 MB a day: December's 194 MB less the 29 MB its new pages would no longer carry, over 22 days. The room lasts about 31 days. Growth came in a few large releases, so a daily figure hides steps of up to 34 MB.
- **C:** A, plus 107 MB spread over the first 180 days: 480 more solutions (55, at 0.105 MB each with their index), 100 place profiles with sheets (22) and 30 for downloads. The room lasts just under a year.

The weakest assumptions are the size of place profiles, the amount of film, and how often a vocabulary edition is published. No rural or place pages exist yet at that scale to measure.

## Working reserve

Keep 50 MB free under the limit after the room set aside for planned releases; the check says so when it falls below. The 100 MB between this limit and GitHub's stays untouched. Releases B, C and D have 4, 4 and 12 MB set aside, which leaves about 215 MB.

## Longer term

1. Share the header's styles, with the fallback.
2. Give each large release a size before it starts, as Releases B to D have.
3. Decide on film before adding a new series: it is over half the site.
4. If the published site passes about 800 MB after these, consider building Pages with a workflow that assembles the site at deploy time. It would let past editions and films be stored once, at no cost and with the same addresses. It changes how the site is released, so it is a project of its own.
