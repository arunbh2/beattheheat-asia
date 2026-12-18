# Heat vocabulary: quality standards

A concept is a **release candidate** only when all of these hold, checked by `research/2026-12/heat-taxonomy/build.js` unless stated:

1. It validates against the kit's concept schema (all fields present, no extra fields, CS-C id pattern, version x.y.z).
2. Its label, definition, inclusion test, exclusion, example and near miss are non-empty, in plain words, and pass the voice rule (no should, must, needs to, blame words, best practice, proven, em dashes).
3. At least one reference resolves: a staged source whose cited term `tools/source-gate.js` `found()` confirms, or a site file and id that exist. References that do not resolve are removed from the record and listed in `review-queue.csv`.
4. No open question is attached (a codebook entry with `q` stays quarantined).
5. Broader terms stay in the same facet; there are no cycles; a related term is never an ancestor (the kit's `check-graph.cjs`).
6. Aliases are sourced: a local-language alias needs a found term in an original.
7. Examples are hypothetical unless they name a record; no named place, person or project inside a concept.

A concept is **approved** only when, in addition, a person has approved it (the record states how deeply it was reviewed) and its `reviewRef` names a non-personal decision id. An AI pass never sets status to approved and never writes a reviewRef. Unapproved concepts stay out of every public artefact (pages, search, llms files, open data, the API).

**How approval is recorded.** A person's decision gets a decision id in `decision-log.csv`; `node research/2026-12/heat-taxonomy/build.js --record-approval D-nnnn <date> <scope>` writes `approvals.json` with each approved concept's content fingerprint. `build.js` marks a concept approved only while its content still matches, and lists lapsed approvals in `review-queue.csv`. The record states the depth of review (for D-0013, owner approval as drafted, not item by item).

**Pilot standard.** Every release concept used in the pilot tags a record whose file and id exist; the pilot fails on a quarantined concept.

**Evaluation standard.** Development results on visible competency questions are reported as provisional. Independent acceptance needs an assessor's own labels and a blinded paraphrase set (`EVALUATION.md`).
