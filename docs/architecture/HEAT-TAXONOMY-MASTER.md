# Heat vocabulary (Phase 6.0): master note

Common Shade's heat vocabulary is a controlled set of concepts in sixteen facets (T01 hazards to T16 operating context) that will let records already on the site be found, compared and exported by what they are about, without changing the records themselves. This note is the entry point for maintainers and agents. It is a public engineering note: it holds no personal data and no private working notes.

## Where things are

| What | Where |
| --- | --- |
| Codebook source (hand-written) | `research/2026-12/heat-taxonomy/codebook.js` |
| Build and validation | `research/2026-12/heat-taxonomy/build.js` (writes `concepts.json`, `ids.json`, `dispositions.*`, `review-queue.csv`, `coverage.csv`, `CODEBOOK.md`) |
| Inventory | `inventory.js` → `inventory.json`; `inventory-report.js` → `INVENTORY.md` |
| Framework research | staged batch `data/inbox/2026-12-heat-taxonomy/` (`stage.js`), `ledger.js` → `research-ledger.csv`, `FRAMEWORKS.md` |
| Pilot | `pilot.js` → `pilot.md` (seven stories on real records) |
| Rules for absence | `EMPTY-STATES.md` |
| Evaluation | `EVALUATION.md` |
| Decisions | `decision-log.csv`; summary in `TAXONOMY-DECISION-LOG.md` |
| Status | `TAXONOMY-IMPLEMENTATION-STATUS.md` |

The implementation kit is kept outside the checkout (beside it) and is read by path; `build.js --kit <path>` names another location.

## How to rebuild

```
node research/2026-12/heat-taxonomy/inventory.js
node research/2026-12/heat-taxonomy/build.js
node research/2026-12/heat-taxonomy/ledger.js
node research/2026-12/heat-taxonomy/pilot.js
node research/2026-12/heat-taxonomy/inventory-report.js
```

Each script stops, naming the record, on a broken rule: an unknown link, a broader term in another facet, a cycle, a candidate not reviewed, a quarantined concept used in the pilot, or a voice word.

## Fixed points

- Static GitHub Pages; no new dependency, server, database, classification service, runtime AI or visitor tracking.
- Existing record ids stay authoritative. Classification will be reversible sidecar assignments keyed by collection and id (prompt 02 onwards).
- A concept reaches a release only when every rule in `TAXONOMY-QUALITY-STANDARDS.md` holds and a person has approved it. No AI pass approves anything; `reviewRef` is a non-personal decision id.
- The proposed public root is `/evidence/heat-taxonomy/`; nothing is published there yet. The graph is never loaded site-wide.
- No place, organisation or person is ranked. Co-occurrence never implies implementation, funding, cause, a safety threshold or human validation.
