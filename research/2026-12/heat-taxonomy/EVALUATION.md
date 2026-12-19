# Evaluation allocation

Recorded before any retrieval work begins (prompt 01, step 5).

## Allocation

- **Independent assessment: pending.** No person or separate assessment process has been named. Assigning one is the owner's decision; this note does not fill it. Until an assessor exists, no result may be described as independently validated, on any page, in any file or in any report.
- **Development tests.** The kit's 100 competency questions (`acceptance-tests/competency-questions.json`) are visible to the implementer, so they are development tests only. Scores on them are reported as provisional development results.
- **Held-out set.** Independent acceptance needs labels written by the assessor and a new blinded paraphrase set (kit `acceptance-tests/scoring.md`). Those labels and the paraphrase set are kept outside this repository and outside the session's working files once they exist; the implementer never sees them before the run.

## Frozen before ranking code

- **Relevance rule.** A result is relevant when its record carries the target concept as a direct or approved inferred assignment, and the record's own words support the question. Co-occurrence alone is never relevance.
- **Target sources.** Each answerable question names its target record ids before any ranking code is written; the target list is fixed by whoever writes the labels.
- **Unanswerable and ambiguous questions** are scored separately: the right answer is the empty-state rule (`EMPTY-STATES.md`) or a request to narrow, never a nearest match.
- **Metrics.** Hit@5 for answerable questions; correct handling for ambiguous and unanswerable ones; overall success out of 100; subgroup failures (language, geography, gender, informal work, disability) reported separately; critical errors counted apart.

## What would make independent testing possible

A named assessor (a person or a team outside this work), a copy of the frozen relevance rule, the concept list at the version under test and a way to run the retrieval without seeing the ranking code. The owner chooses who.
