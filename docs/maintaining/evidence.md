# Evidence, sources and studies

How sources are checked and read into pages. The rules every change follows are in [CLAUDE.md](../../CLAUDE.md).

## Reading a study into the site

`/ingest-study <file.pdf>` (`.claude/commands/ingest-study.md`) reads a paper into pages that already exist. `tools/ingest-study/ingest.js` (rules in `core.js`, shared with the check; `columns.py` reads superscript markers with PyMuPDF) identifies the work, parses every reference and in-text marker with an audit, reuses staged checks, looks up the rest and pages through the works citing it (OpenAlex by page number, since cursor paging needs a key, and Europe PMC). Its ledger stays private, outside the checkout, resumable with `--resume <hash8>`; a rerun changes nothing. A metadata match or a citation is never evidence. The first two papers (The Lancet's 2021 review, already on `/heat-health-risks/`, and a 2026 Personal View on blind spots, CC BY-NC) are batch `2026-12-study-updates` in `research/2026-12/study-updates/`: `claims.js` holds each line and its exact words, `apply.js` the Evidence map batch and learning agenda steps, `relink.js` better addresses for the review's references, `MAP.md` where each line went and what was left out. Lines reach pages as the `st` entry in `tools/org-lines.js` and as "What studies since 2021 add" and "The blind spots a 2026 paper names" on `/heat-health-risks/`, where a commentary is named as its authors' argument and the measured evidence that tests it stands beside it. `tools/check-ingest-study.js` checks all of this.

## Evidence reconciliation

`tools/reconcile/` answers one question for the whole site: when a source changes, which lines need another look, and who decides? It joins the nine institutional readings (A C40, B UNEP, C WHO, WMO, GHHIN and studies of heat warnings, D IFRC, E ADB, World Bank and IFC, F ILO, G UN-Habitat and WRI, H FAO and CGIAR, I insurance) with every other staged source. Operator guide: `docs/evidence-reconciliation.md`; commands: `node tools/reconcile/cli.js`.
- **Parts:** `core.js` (pure rules: identity, passage comparison, tracing, decisions), `index.js` (the dependency index, built fresh from the checkout and never committed), `refresh.js` (notices from Crossref, due pages, new listings, new citing work), `packet.js` (items, the packet, reversible batches), `store.js`, `fetch.js` (public addresses only). `tools/source-read.js` holds the page readers it shares with `verify-inbox.js`.
- **State** is `data/reconcile/` (publication-safe metadata, off Pages). The weekly job (`evidence-reconcile.yml`, Thursdays) keeps its position on the branch `reconcile-state` and opens one pull request only when something is new; `cli.js sync` brings that position into a checkout.
- **Decisions are a person's.** `decisions.json` entries name who decided and where, and are bound to the evidence and uses seen; never write one the maintainer did not give. `apply` edits canonical inputs only, through a journal in `applied/`; `withdraw` undoes it. A `withdraw` decision puts the source in `holds.json`, which `tools/source-gate.js` and the Evidence map honour. Readings prepared for the packet go in `notes.json` and are labelled as prepared.
- **Never:** a page that did not open is never evidence; "not run", "not read", zero and unknown stay four answers; related records never carry a change; works are not studies and stream rows are never added together.
- The Monday study harvest searches back to its last finished run, keeps a queue still open for review and never queues a study twice. `tools/check-reconcile.js` (also on GitHub) checks all of this on fixtures.

## PMC and Frontiers evidence scan

`research/2026-12/pmc-frontiers/` is a targeted evidence scan (not a systematic review) of PMC and Frontiers, first run in November 2026. It holds the protocol, the logged searches (`search.js`, `search-log.json`), the screening, one record per publication (`studies.js`), the audit and update matrix (`matrix.md`), the gap backlog (`gaps.md`). `stage.js` stages new studies in `data/inbox/2026-12-pmc-frontiers/` (a study already staged elsewhere keeps its id), and `apply.js` writes, for passed sources only:
- the Evidence map batch `data/evidence/inbox/2026-12-pmc-frontiers.json`
- dated steps on the learning agenda

An accepted review-queue study may carry an `id` (its staged source id), plus `outcome`, `result_kind` (measured, modelled, observational association, participant-reported, author interpretation) and `transfer` (local, comparable, global). The Evidence map shows them. A learning step may name such an id as a record. `tools/living-evidence/check.js` refuses an accepted study whose staged source has not passed. Lines on the equity pages may carry a `result` (`RESULT` in `tools/health-equity-text.js`), so a temperature drop or a training score is never read as a health benefit.

## Reports read into existing pages

A report can strengthen pages already built instead of getting its own. The GIZ India and ADRA India landscape assessment and gap analysis for heatwave management (2026; Delhi and Amravati district, focus groups and interviews; not an official NDMA publication, as its disclaimer says) is read this way: `research/2026-12/adra-heat/claims.js` holds every line and the exact words it rests on, `stage.js` stages the report (batch `2026-12-adra-heat`, `month: 2026-12-adra-heat`), and each line shows only when `found()` confirms its terms, on /home-is-also-the-workplace/, /care-through-heat/ and /rest-without-losing-income/ (a claim with `terms` in `tools/health-equity-text.js`), the construction guide's library (`checked`, above) and the workplace heat law page (India, platform work). The report is on the Evidence map (`data/evidence/inbox/2026-12-adra-heat.json`). It names participants and staff; no one is named on the site. The NDMA advisory for informal and gig workers it describes is staged as a lead; a line from the advisory's own words would replace the report's account (`over`).

## Review queues, joined

The scheduled jobs that bring leads (`opportunities-sweep.yml`, `funding-weekly.yml`, `signals-weekly.yml`) keep one open review pull request per cycle: a later run joins it through `tools/review-queue.js`, which matches items by their own identity, never loses one, never overwrites a reviewer's decision and gives the same result in any order. Nothing is approved or merged by a job. `research/2026-12/review-queue/` holds the decisions taken on the queues open on 22 December 2026: `claims.js` (each study's words), `stage.js` (batch `2026-12-review-queue`), `apply.js` (a study is accepted only once its source passed; a repeat is sent to the row it repeats; a study read only as an abstract or not at all stays pending with its reason) and `signals.js` (refuses unfound terms). `tools/check-review-queue.js` (also on GitHub) checks the joining rules on fixtures.

## How heat became visible

`/how-heat-became-visible/` is built by `tools/build-visibility.js` from the build-only block `HEAT_VISIBILITY`, which `research/2026-11/heat-visibility/convert.js` writes from the checked research and its reviewed `edits.json` (never edit the block by hand). `tools/visibility-text.js` holds what the page and `llms-full.txt` share. Its sources were checked as a separate batch, `data/inbox/2026-11-heat-visibility/`, with `verify-sources.yml` (`month: 2026-11-heat-visibility`); the checker reads PDFs and resumes where it stopped. What was left out is in `research/2026-11/heat-visibility/dropped.md`.

## How heat is reported

`/how-heat-is-reported/` reads two collections of news articles on heat in South and Southeast Asia. Its argument runs in three steps: a first reading of the curated collection, what the multilingual pilot found, and the sharper question the two raise together (does coverage follow protection from a named responsibility, through money and delivery, to results?). `tools/build-media.js` builds it, with the model in `tools/media-model.js`, the page script in `how-heat-is-reported/media.js` and the page's own stylesheet in `how-heat-is-reported/media.css`.
- **Two canonical sources, never copied into components:**
  - the curated collection, `research/2026-10/media/extreme-heat-journalism-2018-2026.csv`, read at listing depth; its `ID` column (`b00`...) is stable and never renumbered
  - the pilot, `research/2026-10/media/pilot/articles.json` and `exemplars.json`, read in full text and coded once, without a second coding
- **The editorial layer**, `research/2026-10/media/editorial.json`, holds:
  - definitions and review depths
  - the ten examples and their suggested follow-up questions
  - the comparisons, where every cell quotes its record's reviewed field exactly
  - the question kit (topics, kinds of public record, perspectives, what to verify)
- **Records:** one per unique URL. A story in both collections is one record with both memberships; publication records and unique records are counted apart.
- **Nothing is inferred to fill a filter.** A record read at listing depth has no trail, cycles or population, and the page says "not assessed". A format is recorded only from the pilot coding or the collection's link type.
- **Reporting trails** use four states: described in the reviewed material, explicitly reported as unknown, not found in the reviewed material, and not assessed. They never imply failure or omission.
  - Keep what an article reports, what its cited research establishes, Common Shade's reading and open questions apart.
- **Downloads:** `records.csv` and `records.json` (every unique record), the collection CSV as first published, a filtered CSV built in the browser from `records.csv`, and a Markdown reporting brief. The explorer's filters, comparison (`cmp`) and kit (`kit`) live in the address.
- **Old anchors still land** (listed and checked in `tools/check-media.js`).
- **What stays open, and how it shows:**
  - Links: `verify-urls.yml` on `research/2026-11/media-rebuild/urls.txt` writes `link-status.json`. The page says "opened" or "could not be checked automatically" (never "verified" or "dead") and dates the check from that file's commit.
  - Translations: national-language titles read "working translation, not yet reviewed by a speaker of [language]". `translation-review.csv` is the sheet for volunteers, whose reviews come in through the join form and are credited in aggregate, with no names.
  - Codebook: `pilot/working-definitions-as-applied.md` is generated from the records (never by hand). It cites record ids, not passage locations, which can name people.
  - Second coding: `pilot/second-coding-protocol.md` is proposed, not scheduled.
- The baseline and results of the November 2026 rebuild are in `research/2026-11/media-rebuild/README.md`.

## AIDMI's heat issues

`kg/harvest/ingest_aidmi_22_issues.py` (Python with requests, beautifulsoup4 and pymupdf; a one-off step, not run by the build) reads the seed `data/kg/aidmi_southasiadisasters_22_issues.json`, fetches each AIDMI issue page and PDF with a named user agent (PDFs land in the git-ignored `kg/raw_pdfs/`) and writes `data/static/aidmi_heat_corpus_kg.json` (under 100 KB). Summaries are AIDMI's own descriptions with names left out; quotes are verbatim sentences from page 2 on, with their page and no figures; quotes that read wrongly out of context are set aside in `kg/harvest/quote-review.json` with a reason; keyword tags are `MENTIONS` with counts, never "evaluates"; each record checks its month against the PDF's running header. `tools/aidmi-corpus-text.js` holds the words shown on `/sources/#aidmi`, `/evidence-map/#aidmi`, llms-full.txt and the partner API (`/v1/aidmi-corpus`, MCP `search_aidmi_corpus`). AIDMI's words are quoted with credit and are not under CC BY; the issues stay on aidmi.org. No partnership is implied. `tools/check-aidmi-corpus.js` checks it. See `kg/harvest/README.md`.

## Heat action plan research

- The India archive is built from `research/india-hap-archive/India_HAP_Combined_Verified.json`, a complete replacement catalogue. Do not append additions. To update it, replace the combined files, record recovered gaps in `resolved.json`, update `expected.json`, rebuild and run `npm run check:hap`. The type comes from `document_type`, which must match the notes prefix. Editions are shown as printed. Leads and unresolved rows never count as verified. See the README in that folder.
- Plan scoring is planned, not started: its method and two rules (a page and a quote of 30 words or fewer for every score above 0; score lower with "confidence": "low" when unsure) are in `research/india-hap-archive/scoring-plan.md`.
