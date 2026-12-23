# When the rains fail (maintainer note)

`/when-the-rains-fail/` opens on a question: the rain has returned, so why is the family still selling animals? It keeps apart what happened to the weather, what happened to water and crops, and what the family could afford to do. Two child pages follow: `making-a-living/` (what a family can rely on when one source stops) and `maharashtra/` (what can be established about a place). It names no eligible village, scores nobody and gives no advice on loans, treatment or design.

## Names, decided once

- Address `/when-the-rains-fail/`; the two child pages sit under it; stable anchors on the guide. It sits under Understand, tier 2, with no hub of its own.
- Page classes and ids start `wtr-` (`rf-` belongs to an older component in `styles.css`). Source ids start `rf-`. The switch, page id and folder are `when-the-rains-fail`; the scripts and checks are `rains-fail`.
- Taluka ids are `mh-<district>-<taluka>`, families `fam-*`, order ids `gr-*`, and the made-up village `ex-*`. They are never renumbered.

## Parts

| Part | Where |
|---|---|
| Words, two made-up seasons, links, families, sheets | `tools/rains-fail-text.js` |
| Rules with no page in them (`CS_RAIN`): totals, dry spells, links, what sources lean on, how long an order counts, the download's cells | `when-the-rains-fail/core.js` |
| Page script and styles, shared by all three pages | `when-the-rains-fail/guide.js`, `guide.css` |
| Builder: pages, `places.csv`, five sheets, llms text | `tools/build-rains-fail.js` |
| Evidence lines | `research/2026-12/rains-fail/claims.js`, batch `2026-12-rains-fail`, shown only when `found()` confirms the words |
| Place register | `data/rains-fail/maharashtra.json`, written by `research/2026-12/rains-fail/register.js` |
| Switch | `data/site/when-the-rains-fail.json`, read by `tools/nav-data.js` |

## Rules that hold it together

- The two seasons hold the same total. The build stops if they don't. A missing week is missing, never dry, and a total is compared only with a normal for the same weeks and the same kind of record.
- Every link says "may", "can" or "could", and carries another reason, a check and who could answer. A reason breaks its own link; what follows asks for another reason. Rain coming back never clears a sale or a loan.
- For a family, "No" takes away one shared need and nothing else. "Not sure" is never read as no. Every family has a case that goes the other way.
- A taluka's status comes only from an order read in full, on or after its date, for six months. After that it reads as history. No order found reads "Status not verified for this period."; it never reads as no drought. A withdrawn order, or one whose source check no longer passes, names nobody.
- The register describes talukas. It isn't evidence about a village, a town of the same name, a watershed or a household, and nothing in it is carried to another country.
- Groundwater figures come from a report marked for official use, so they are quoted with credit on the page and left out of the download.

## Privacy

Nothing chosen or typed is stored, sent or put in an address, and it is gone on leaving or on Back. Leaving with marks made asks first. The guide adds no question to `/what-is-changing/`; each page links to the other only while the other is switched on.

## To change it

- **Refresh the orders:** `node tools/build-rains-fail.js due` lists the sources and rows due another look. Read each new order in full, add it to `register.js` with its date and list, stage its source, run `verify-sources.yml` (`month: 2026-12-rains-fail`), then rebuild. Never delete an old order: it stays as history. For a corrected order add the correction; for a withdrawn one mark it `withdrawn`.
- **Add evidence:** a line in `claims.js`, then `stage.js`, the source check and a rebuild.
- **Switch it off:** set `"on": false` and run the full build. Its pages, sheets, download, menu row, doorways, search entries and llms section go. `/what-is-changing/` and `/cities/land-water-and-heat/` have their own switches and stay. The build removes a switched-off page before it counts anything, and builds itself again when a total changes, so one run is enough in either direction.

## Bytes: what this added, and room for what follows

Measured on 23 December 2026 as `tools/check-weight.js` counts them (tracked files, 1 MB = 1,000,000 bytes, limit 900 MB).

| | MB |
|---|---|
| Before | 801.7 |
| After | 803.4 |
| Added | 1.7 |
| Room left | 96.6 |

- **Largest new files:** the staged words from the source check (0.18), the three pages (0.15 to 0.17 each) and the five sheets (0.12 to 0.13 each). Most of each page is the shared header. No PDF, photograph, map layer or film was added.
- **Loading:** each page takes 143 to 144 KB before scrolling, of 160 KB for a new page.
- **Budget for the next three releases:** 4 MB, 4 MB and 12 MB, the last including its downloads. That is 20 MB in all and leaves about 76 MB. A page costs about 0.17 MB with its text copy and a sheet about 0.13, so 4 MB holds about a dozen pages and a dozen sheets with 1 to spare for shared files that grow.
- **A release that would pass its share** drops or shrinks something of its own first. The limit stays where it is.
- **What fills the site:** it held 554.8 MB on 1 December. At that pace the room lasts about nine days, so the pace matters more than any one page. The heat vocabulary's past editions are a large part of it: about 27.6 MB are the same files kept in two folders. Any change there is a separate decision, since past editions stay as published.

## What is not known

No household, facilitator or official has tested these pages. The village, seasons and families are made up and say so. Three orders cited by later ones were not located, LGD codes are not recorded, and the words are in English only.

Checks: `tools/check-rains-fail.js` (fast) and `tools/check-rains-fail-ui.js` (browser). Printed sheets everywhere on the site: `tools/check-print-sheets.js`.
