# Heat taxonomy: release, corrections and roles (draft, 19 December 2026)

Status: a draft prepared in Prompt 05B for Prompt 06. Nothing here is in force, and no release exists. Every role below is unassigned; naming people is the owner's decision. Proposed decision D-0051.

## Four statuses, kept apart

| Status | Means | Who changes it |
| --- | --- | --- |
| Drafted | Files written by `tools/taxonomy/serialize-06.js` into the git-ignored `research/taxonomy-preview/p06/`. | Anyone running the tool |
| Release-eligible | Gate 05 and Gate 06 passed, with their human parts recorded as genuine decisions; the owner has approved a version number, a release date, the scheme address and the licence. | The owner |
| Published | The approved files copied to their public path by the authorised publication procedure, and `integration` set to true by its own decision. | The owner, through that procedure |
| Verified live | The public files fetched back and their SHA-256 hashes matched against the manifest. | The release role, after publication |

Engineering checks passing is not human authorisation; neither is independent validation; neither is publication.

## Roles (unassigned)

| Role | Holds | Today |
| --- | --- | --- |
| Source checks | Running `verify-sources.yml` and reading what it found; a source passes by the check, never by approval. | The workflow; no named reader |
| Scientific review | Reading draft statements, companions and rules against their sources. | Not assigned |
| Translations | Reviewing a label or term in another language before it is shown. | Not assigned; Hindi, Marathi and Bangla terms wait |
| Financial review | Reading every reading against India's Climate Finance Taxonomy and every finance tag; `officialClassification` stays null throughout. | Not assigned |
| Disputes | Hearing a disagreement about a concept, a mapping or a statement and recording the outcome as a decision. | Not assigned |
| Release | Running the build, comparing parity and hashes, publishing only after genuine approvals, and verifying live. | Not assigned |
| Independent assessment | Holding and running an evaluation set the project has not seen. | Not assigned (see the assessor brief) |

## Corrections and proposals (existing channels only)

- A reader reports a wrong label, definition, link or statement through `/corrections/`, or proposes a term through the join form on `/join/`. No new channel, account or form is added.
- Each report becomes a row in the decision log with the next id, naming what it supersedes; a conflict stays visible as its own row until decided.
- A correction is reissued as a new version. Earlier versions stay at their own address, so a citation to an earlier version still reaches the words it cited. An id is never reused; a retired id points to what replaced it.

## Versions

- Patch (x.y.Z): a clarification that changes no meaning, such as a typo or a clearer example.
- Minor (x.Y.0): additions that keep every earlier id and meaning, such as a new concept, label or approved tag.
- Major (X.0.0): a change of meaning, such as a split, a merge, or a narrower or wider definition.

The changelog names the version, the date, what changed, why, and the decision ids behind it.

## Commands

```sh
# start: nothing to start; the tool reads the repository's own data
node tools/taxonomy/serialize-06.js --check        # build both snapshots in memory and run every check
node tools/taxonomy/serialize-06.js                # write the real snapshot to research/taxonomy-preview/p06/real/
node tools/taxonomy/serialize-06.js --fiction      # write the fictional fixtures to research/taxonomy-preview/p06/fiction/
node tools/taxonomy/test.js                        # the 06-prep tests among the taxonomy tests
# rollback: the output is git-ignored and rebuilt whole; delete the folder or rebuild from any commit
rm -rf research/taxonomy-preview/p06 && git checkout <commit> && node tools/taxonomy/serialize-06.js
# verification of a later publication (not run: nothing is published)
#   fetch each file listed in manifest.json and compare its SHA-256 with the manifest entry
```

Reproducibility: the same commit gives the same bytes (a check builds twice and compares), the ZIP inside the workbook carries a fixed date, JSON is canonical (sorted keys), and the snapshot hash in every file is computed from the approved content alone.

## Checks the tool runs, and what it cannot run

Parity of triples across Turtle, JSON-LD, CSV and XLSX; the same concept ids in all four; every table, empty or not, against its schema; a data dictionary for every column; no formula or macro in the workbook; the workbook reopened in openpyxl and in LibreOffice when present; no orphan link, member, tag or unchecked source; mappings only to concept targets; manifest hashes; the snapshot hash in every file; no release date, version or published flag; the spreadsheet formula guard; UTF-8 text with non-Latin labels; determinism; and a join that answers "unknown" where nothing has been reviewed and names a source that could not be opened.

Not available here: a standards-aware RDF parser (rdflib, Jena riot or Raptor rapper) and a SPARQL engine. The tool's own strict readers run instead, and the gap is reported in every `--check` run. Adding a parser is a new dependency and waits for the owner.
