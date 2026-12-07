# "In short" in other languages: drafts for review

Phase 5 of `briefs/new-pages-100x-prompt.md`. Each of the fourteen newest pages opens with a fifty-word reading, "In short" (`SHORT` in `tools/page-follow-text.js`). This folder holds working drafts of those readings in seven languages: Hindi, Marathi, Bengali, Indonesian, Thai, Vietnamese and Filipino.

**Nothing here is published.** The drafts were prepared with AI assistance and have not been reviewed by a speaker of any of the languages. `_config.yml` keeps this folder off the served site, and `tools/check-page-follow.js` fails if a page links to it or carries a draft's text.

## Files

- `drafts.json`: the English text and the seven drafts, page by page, each marked `"status": "not reviewed"`.
- `review-sheet.csv`: one row per page and language (English, draft, status, notes), for reviewers.

## How a draft becomes a page

1. A speaker of the language reads the draft beside the English, corrects it, and returns the sheet, through the join form at /join/ (the route already used for translation review on /how-heat-is-reported/).
2. A person on the team confirms the review, sets the row's status to `reviewed`, and records the date. Reviewers are credited in aggregate, with no names.
3. Only then may a reviewed text be added to the page, labelled with its language and "reviewed by a speaker".

Until then, readers of other languages can copy the English "In short" and the page into their own translation tool; the site does not do that for them.
