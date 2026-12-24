# What is changing for you? (maintainer note)

`/what-is-changing/` helps someone who arrives unsure leave with a better question in their own words. It listens, offers one possible pattern and names one thing worth checking. It is a conversation, never a form: no case file, score, diagnosis, eligibility verdict or list of homes.

## Parts

| Part | Where |
|---|---|
| Rules: starting points, questions, connections, options, limits | `tools/what-is-changing-rules.js` (versioned in `VERSION`) |
| Words on the page, sheets and examples | `tools/what-is-changing-text.js` |
| Engine (`CS_WIC`), shared by the page, builder and checks | `what-is-changing/core.js` |
| Page script and styles | `what-is-changing/guide.js`, `guide.css` |
| Builder: page, three sheets, homepage line, llms text, six examples | `tools/build-what-is-changing.js` |
| Evidence lines and emergency numbers | `research/2026-12/what-is-changing/claims.js`, batch `2026-12-what-is-changing`, shown only when `found()` confirms every word |
| Switch | `data/site/what-is-changing.json`, read by `tools/nav-data.js` |

**Version 1.1.0 (Release B).** Two dry-season branches (animals sold; the nearest water source out of reach) and the read-aloud questions at `#season` belong to the `will-it-work-here` switch. With that off, the rules are 1.0.0 again.

## Rules that hold it together

- One state, one `view()`. The screen, the text read aloud, the sheet, the copied text and the links all come from the same call, so a correction reaches all of them at once.
- A connection says "may", "might" or "could", carries another explanation, says when it may not fit, and names a check and who could answer. At most two show at a time. It reaches the sheet only when the person says it fits, partly fits or is unsure.
- Turning a connection down removes the options, diagrams and printed lines that rest on it, and keeps separate concerns. Turning one heat explanation down stops every other heat explanation from being offered.
- "I don't know" and a skipped question are never read as no, zero or consent. Costs keep their own unit and period, and are never added up, converted or put down to heat.
- An option that needs money, a roof someone else owns, or freedom to take breaks is held back when the person says they lack it, and the page says so.
- The land and water guide opens only for a water, farm, tree or landscape question and only for a place it covers (`eligible()`); a dry well in Akola stays with local enquiry, and nobody is sent to a neighbouring district. The link carries no answer.

## Privacy

Answers live in the page's memory only. Nothing is stored, sent, logged or put in the address. The page clears itself on leaving and on Back, and asks before an accidental reload. Private notes are off the sheet unless ticked. "We're doing this together" hides everything typed until the person chooses to show or delete it. The two scripts hold no storage, network, history or markup call, and the fast check refuses one.

## To change it

- **Add a connection or option:** edit the rules; `node tools/check-what-is-changing.js` names any missing part. Raise `VERSION`.
- **Add evidence:** add the line to `claims.js`, run `stage.js`, then `verify-sources.yml` (`month: 2026-12-what-is-changing`), then rebuild.
- **Switch it off:** set `"on": false` and run the full build. The page, sheets, menu row, homepage line, doorways, search entry and llms section go; `/cities/land-water-and-heat/` and its brief stay.

## What is not claimed

No household, facilitator or partner has tested it. The six conversations are made up and say so. The test plan is `research/2026-12/what-is-changing/field-test.md`. The words are in English only; the words live in two files so that a reviewed translation can replace them.

Checks: `tools/check-what-is-changing.js` (fast) and `tools/check-what-is-changing-ui.js` (browser).
