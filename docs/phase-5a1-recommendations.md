# Phase 5A.1: recommended homepage changes after Phase 5.3

Phase 5.3 did not touch the homepage (the brief's instruction). These are recommendations only, for the owner to decide in a later integration exercise. None is implemented.

1. **No new task.** The funding case review belongs to "Assess a heat investment", which is already the homepage's `#do` feature. Adding a seventh task would compete with it. Recommended: leave the six tasks as they are.
2. **One secondary line under the `#do` feature**, if the owner wants the review visible: "Review the funding case" linking to `/plan/investment/review/`, written in `tools/home-text.js` beside the feature's words, so `tools/check-home.js` keeps reading it. It adds well under 1 KB to the homepage, inside the 220 KB limit.
3. **Search before the homepage.** The review is already found by "funding case", "additionality", "investment review", "operating costs" and "handover" in the site search; the homepage search box reaches it with no change.
4. **No counts.** The review has no count to show, and the homepage's counts read `data/site/counts.json` only.
5. **Order of work if accepted:** words in `tools/home-text.js`, the band in `tools/build-home.js`, a case in `tools/check-home.js` and `tools/check-home-opening-ui.js`, then `docs/homepage-opening.md`.
6. **Wait for practitioners.** Usability testing with practitioners is pending; a homepage line describing the review would say so, as the assessment's own pages do.
