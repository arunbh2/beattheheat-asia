# Empty-state rules for the heat vocabulary

These rules decide what a reader sees when a concept, a facet or a filter returns nothing. They follow the site's existing wording (`tools/gap-words.js`, "Not found yet", "Not assessed") so a reader meets one vocabulary of absence across the site. They apply to the vocabulary's future pages and to any export; nothing here changes a page in this phase.

1. **No record tagged with a concept.** Say "No records in Common Shade are tagged with this yet." Describe the collection, never the world: absence of a tag is not absence of the thing.
2. **A record not yet classified.** Say "Not assessed". An unassessed record never counts as a negative for any concept, and coverage counts it as unassessed (`coverage.csv`).
3. **A field the sources do not cover.** Use "Not documented in the sources read." (the shared wording).
4. **Status unknown (T15).** Show "Status not documented" as a flag beside the record. Never count it in any stage total and never place it on a progress line.
5. **A concept held in quarantine.** It does not appear on public pages, in search, in llms files, in open data or in the API. Links to it are suppressed, not shown empty.
6. **A place with no matching record.** Say "Not found yet" and describe the records read, never the place (the site's existing rule for cities and countries). No place is ever shown as lacking protection because the list is empty.
7. **A filter combination with no result.** Say how many records each filter alone would return, and offer to remove the last filter. Never show a ranking or a "closest match" that crosses a gate.
8. **An amount of a different kind.** When a reader asks for household receipt and only payouts or commitments exist, say which kinds exist and that they are not the same thing; never substitute one for another.
9. **No translation reviewed.** Show the English label; a local-language alias appears only with its source, and a draft translation never appears.
10. **No approved concepts at all.** The release build suppresses every public link to the vocabulary (EXECUTION-PROTOCOL); the review packet and the local preview carry the drafts.
