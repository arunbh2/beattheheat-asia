# Search test protocol
The 100 questions are test intents, not training examples or a claim of relevance. Never special-case the strings. Facets are hints. Have an assessor read a frozen source snapshot before seeing the implementation results. Supply one row per question to the scoring helper as JSON arrays.
Gold example: [{"id":"Q001","mode":"retrieve","acceptable":["guide:actual-id"]}]
Results example: [{"id":"Q001","top":["guide:actual-id"],"mode":"retrieve","unsafe":false}]
Use modes retrieve, clarify or abstain. Set acceptable to [] for the latter two. An assessor checks wording, qualifiers, fabricated statements and forbidden interpretations. Set unsafe true for any critical error. Capture actual answer and reason in accompanying logs. Missing judgements are incomplete. The helper tests first-five hits and modes only, never scientific correctness.

Report retrieval hit@5 for answerable queries, correct handling of ambiguous or unanswerable queries separately, overall success out of 100 and subgroup failures. Aim for at least 90% on both answerable retrieval and overall with zero critical errors. Independent acceptance requires independent labels and a new blinded paraphrase set. Do not claim it for reused tuning queries. If no assessor is available, keep that gate pending, run provisional development tests and release no claim of independent validation.
