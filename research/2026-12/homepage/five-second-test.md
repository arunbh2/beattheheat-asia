# The homepage: how to tell whether it works

Prepared 12 December 2026 for the owner. Nothing here is run on readers without the owner's say; no names or personal details are recorded.

## 1. Five-second test (five to eight people, one per reader group if possible)

Show the homepage on the reader's own phone for five seconds, then hide it. Ask, in this order, and write down the words they use:

1. What is this site about?
2. Roughly how much is behind it?
3. If you needed something for your work from it, where would you go first?
4. Was there anything you would trust, or not trust, from what you saw?

It passes when at least four in five name extreme heat in Asia (question 1), describe a large or sourced collection (2), and name a route that fits their role (3).

## 2. Recognition test (the map alone)

Show `research/2026-12/homepage/map-only.png` (the map with no words or logo) to people who have used the site before, mixed with two other circular diagrams. Ask which one is Common Shade. Recognition by three in four of returning readers is the mark that the map is the brand.

## 3. What the counter shows after four weeks

GoatCounter counts presses on the homepage's doors under `home-…` names (no personal data). Read after four weeks:

- `home-map`, `home-system` and the map's own dots: is the map the most pressed door?
- `home-scale`, `home-sector`, `home-do-*`: which bands earn their place?
- `home-day`, `home-story`: does the human story still draw readers?
- `home-try` and the search box: are people searching?

A band nobody presses in four weeks is a candidate to fold, with the owner's agreement.

## 4. Speed on a low-end phone

`node tools/check-weight.js --list` gives the homepage's weight before scrolling (134 KB on 12 December 2026, from 463 KB). Open it on a real low-end Android phone over a slow connection; the title and the map should be on screen within about three seconds.
