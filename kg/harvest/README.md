# AIDMI heat issues: the ingestion step

`ingest_aidmi_22_issues.py` builds `data/static/aidmi_heat_corpus_kg.json`, an index of the All India Disaster
Mitigation Institute's Southasiadisasters.net issues on extreme heat. The seed list is
`data/kg/aidmi_southasiadisasters_22_issues.json` (shared by the owner, December 2026).

```
pip install requests beautifulsoup4 pymupdf
python3 kg/harvest/ingest_aidmi_22_issues.py
```

It is a one-off step that needs the open internet; the site build only reads its output. PDFs are saved to
`kg/raw_pdfs/aidmi/`, which git ignores: they are AIDMI's copyright and are never committed or republished.

## What it keeps, and what it leaves out

- **Credit on every record and quote:** "All India Disaster Mitigation Institute (AIDMI), Southasiadisasters.net",
  with the issue and PDF links on aidmi.org.
- **Summary:** AIDMI's own description from the issue page, as whole sentences. The masthead, the co-editors line, lead
  quotations, contributor lists and any sentence naming a person are dropped (Common Shade names no individuals).
- **Quotes:** up to two verbatim sentences from inside the PDF (the cover is skipped), from different pages, each with
  its page number. A sentence with a figure, a byline, a heading run into it, a hyphenation break or a first-person
  voice is never picked. Quotes that read wrongly out of context are set aside in `quote-review.json`, with the
  reason; the script then takes the next sentence. A person approves that list.
- **Tags:** keyword matches for interventions and groups, kept when they recur at least `MIN_MENTIONS` (3) times. Each
  is an edge `MENTIONS` with its count. The upload's `EVALUATES` and `STUDIES` relations were replaced: a word
  appearing in an issue does not show that the issue evaluates or studies it.
- **Checks printed at the end:** the title is looked for in the PDF text and on the issue page (some covers are
  images), and the month in the PDF's running header from page 2 on (cover mastheads are sometimes a stale template).
  Seed links to Common Shade pages that do not exist are dropped and named in `_meta.pages_not_found`.
- **Left out from the upload:** the issue pages' `<li>` items (they are the site menu, not article titles) and the
  `evidence_tier` field (undefined, and the site does not grade or rank sources this way).

## Rights

The index (fields, tags and structure) is compiled by Common Shade and shared under CC BY 4.0. Titles, descriptions
and quotes are AIDMI's words, quoted with credit, and are not covered by that licence. The seed's note called the
whole index CC BY 4.0; that is Common Shade's to grant only for its own compilation, so the wording was narrowed.
