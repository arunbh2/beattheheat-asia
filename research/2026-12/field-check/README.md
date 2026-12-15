# Phase 5.4A: reading five documents for "What should we check on the ground?"

Research files, not pages. Nothing in this folder is served (`_config.yml` keeps `research/` off the site), and the
PDFs and their extracted text are not committed: they stay outside the repository, matched by the SHA-256 in
`sources.js`.

## The five documents

| Doc | Id | What | Licence |
|---|---|---|---|
| A | `gc-ceew-hri` | CEEW, How Extreme Heat is Impacting India (2025) | CC BY-NC 4.0: kept out of CC BY exports, open JSON, the partner API and AI feeds |
| B | `gc-chaitra` | IECC (Berkeley), CHAITRA report, September 2026 | licence not stated: short quotes with credit; tables and figures not reproduced |
| C | `gc-ehin` | IECC, EHI-N technical report, September 2026 | licence not stated: short quotes with credit |
| D | `gc-khanduri` | Khanduri et al. 2026, Environmental Research: Health | CC BY 4.0; checked through the abstract registered with Crossref (the publisher refuses automated reads) |
| E | `gc-critical` | Critical Perspectives on Extreme Heat in India, April 2026 | licence not stated: short quotes with credit |

`gc-ceew-hri` sits beside the earlier `fo-ceew-hri` (the same report, staged by the five organisations wave with other
terms): `tools/source-gate.js` keeps the first id it meets, so new terms need a new id.

## Files and how to rerun

- `sources.js`: the documents, their addresses, licences and fingerprints; `EXTRA` holds SHRAM (`gc-shram`), the tool EHI-N points to.
- `claims.js`: the claims registry (the brief's fields, plus `interpretation` for an author's argument). Every claim names its terms; it reaches a page only once `found()` confirms them.
- `topics.js`: what each page range of each PDF is about, and why a page yields no claim.
- `ledger.js <pdf folder>`: checks the registry (missing ids, loops in `supports`), reads every page, matches printed labels, writes `ledger.json` and `COVERAGE.md`.
- `refs.js <pdf folder>`: reads every printed reference, merges duplicates (DOI, then URL, then title and year), matches them against sources already staged, writes `references.json` and `REFERENCES.md`.
- `stage.js`: writes `data/inbox/2026-12-ground-check/sources.json` (the five documents with their claim terms, SHRAM, and every reference not already staged elsewhere). Check it with `verify-sources.yml`, `month: 2026-12-ground-check`, then rerun `refs.js` so each reference's disposition follows the check.
- `DISCREPANCIES.md`: where a document gives two figures for one thing, or the arithmetic differs from the print, and what Common Shade does about it.
- `irrelevant.json`: references judged outside the subject, each with its reason (none so far).

## Stable ids

Claim ids (`fc-…`) are written by hand and never renumbered. Reference ids (`gc-rNNN`) follow the order `refs.js`
reads the bibliographies, so its parsing rules are frozen once a batch is staged: a change to the parser that would
reorder the works gets a new prefix rather than reusing these ids.

## Limits

This is a reading of five documents for one feature, not a review of the field. A reference marked "staged" was found
at an address; it becomes "newly verified" only when the source check finds its title words there, and none of them
reaches a page unless a claim cites it.
