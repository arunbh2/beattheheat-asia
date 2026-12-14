# Institutional heat research (December 2026)

Three Asian Development Bank documents, read for what they establish about investing in protection from extreme heat, and traced to the works they cite. No PDF is kept in this repository; each is public on adb.org.

| Document | Identifier | Licence | Pages | What it is |
|---|---|---|---|---|
| Technical assistance report, Investing in Resilience to Extreme Heat: Sector and Gender-Responsive Adaptation Solutions | ADB project 59391-001 (regional: Bangladesh, Thailand, Timor-Leste) | ADB terms of use | 14 | A proposal approved for technical assistance: two outputs, targets for 2027 and an outcome expected by 2028. Targets are targets, not results. |
| Extreme Heat in Asia and the Pacific (ADB Sustainable Development Working Paper 114, December 2025) | DOI 10.22617/WPS250472-2 | CC BY 3.0 IGO | 82 | A review of definitions, forecasting, compound hazards and five recommendations (Table 2). The authors' views, not necessarily ADB's. Prepared under a different technical assistance from 59391-001. |
| Beating the Heat: Investing in Pro-Poor Solutions for Urban Resilience (August 2022) | DOI 10.22617/TCS220299-2; ISBN 978-92-9269-634-4 (electronic) | CC BY 3.0 IGO | 104 | Projections of heat stress (WBGT) for secondary cities in eight countries, labour capacity loss, urban heat islands and eight recommendations. Projections keep their 2022 vintage and their models. |

The earlier technical assistance named in the 59391-001 report (57051-001, Strengthening Women's Resilience to Heat Stress) is a separate project and is researched as its own record, never merged with 59391-001.

## Files

- `parse.js` reads each report's printed reference list (from `pdftotext -layout` text of the reference pages) into `refs-wp.json` and `refs-bh.json`: one entry per printed reference, with its printed page, author, year, title, URL or DOI as printed, and a term taken from its own title.
- `reconcile.js` reads the body pages and writes `ledger-wp.json` and `ledger-bh.json`: every author-year citation in the text, the page it appears on and the reference it resolves to. Citations whose year or spelling differs from the list, and works cited in the text but absent from the list, are kept as such, never silently matched. It exits with an error while any citation is unsettled.
- `refs-ta.json` lists the works the technical assistance report cites in its footnotes and linked documents. Two are unpublished ADB analyses and are recorded as not available.

## Two extractions

Each reference list was extracted twice by different methods (entry starts by author-year pattern; blocks separated by blank lines for the working paper, and a line-start pattern for Beating the Heat), and every difference was reviewed by hand against the page. The first and last entry of each printed page was checked against the layout text.

## What the ledgers hold

| | Working paper 114 | Beating the Heat |
|---|---|---|
| References printed | 197 | 212 |
| Citations in the body | 276 | 241 |
| Resolved to a reference | 260, plus 11 whose year or spelling differs | 218, plus 9 whose year or spelling differs |
| Cited in the body, absent from the list | 5 | 14 |
| References no body citation matched | 22 | 44 (some are cited in figures, tables or annexes) |

These counts are read from the ledgers; rerun `reconcile.js` to reproduce them.

## Canonical works

`works.js` joins the three reference lists into one row per work and reads each work's status from the source check, never typed. `works.json` holds the totals and every row; rerun `works.js` after each check, since a run is cut at 60 minutes and the next one resumes. A work "not reached" has not been checked yet and is never shown as checked; a work "not staged" carries no address to check (an unpublished analysis, for example).
