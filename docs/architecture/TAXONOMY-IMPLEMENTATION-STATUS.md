# Heat vocabulary: implementation status

Updated at each gate. Counts come from the scripts' own output.

## Gate 01: vocabulary established (17 December 2026)

| Deliverable | File | State |
| --- | --- | --- |
| Inventory | `INVENTORY.md`, `inventory.json` | 38 collections counted; one record traced per single-file collection |
| Framework comparison | `FRAMEWORKS.md` | 7 families, 5 contradictions recorded |
| Reference ledger | `research-ledger.csv` | 26 frameworks: 9 adopted, 9 adapted, 8 declined for now (source check did not pass) |
| Inclusion decisions | `dispositions.csv` | 160 of 160 candidates reviewed: 151 mapped, 2 split, 6 merged, 1 rejected |
| Codebook | `concepts.json`, `CODEBOOK.md` | 234 concepts in 16 facets: 232 approved by the owner (D-0013), 2 quarantined drafts |
| Coverage report | `coverage.csv` | every record unassessed (classification starts in prompt 03) |
| Empty-state rules | `EMPTY-STATES.md` | 10 rules |
| Pilot | `pilot.md` | 34 real records, 7 stories, all 16 facets touched |
| Evaluation allocation | `EVALUATION.md` | independent assessor pending (owner's choice) |
| Decision log | `decision-log.csv` | 13 decisions: 12 proposed, 1 approved (D-0013) |

**Implemented and verified:** the files above, rebuilt by the scripts, with schema and graph checks passing. **Approved (18 December 2026, decision D-0013):** the site owner approved the 232 release candidates as drafted, without an item-by-item review. Each carries `reviewRef: D-0013`; the approval is bound to the concept's content in `approvals.json`, so an edit returns it to draft. The 2 quarantined concepts stay drafts. D-0001 to D-0012 remain proposed. **Published:** nothing on the site; the research files are committed to the session branch.

## Open

- Restage UNDRR MH0501, ISO 7243, Climate Bonds and the W3C pages through readable copies; rerun `build.js`.
- Speaker review of Hindi, Marathi and Bangla terms.
- Owner to name an independent assessor.
- Prompt 02: data architecture (assignments, mappings, entities, translation records).
