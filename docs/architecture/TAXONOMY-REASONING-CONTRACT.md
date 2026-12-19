# Heat vocabulary: reasoning contract (Prompt 04A)

What a rule may read, how it decides and what it may say. Engine: `tools/taxonomy/rules.js`. Rules: `data/taxonomy/rules/rules-04a.json` (schema `data/schema/taxonomy/rule.schema.json`). Scenarios and derivations: `data/taxonomy/rules/`. Nothing here reaches a page, search, print, llms file, export or bundle; `config.json` keeps integration false.

## 1. What a rule is
A rule has an id (`R-nn`), a version, a purpose, the input types it applies to, a condition, exceptions, an output sentence, a scope, references, limitations and a review state. Every rule is a draft until a decision in the log approves it by id and version; a string alone never confers approval.

## 2. What a rule may read
Only facts named in the registry (`facts` in the rules file), each with a type: true/false, a number with one unit, or one of a fixed list of values. A rule never reads a property path, another rule's result, a page, or anything outside the scenario's facts. No eval, no generated code, no template that runs: an output may hold `{fact:name}` for a fact the rule itself reads, and nothing else.

## 3. Conditions
`all`, `any` and `not` groups, at most four levels and 24 parts; `is` (true/false), `in` (listed values) and comparisons `<`, `<=`, `>`, `>=`, `=` against a finite threshold in the fact's own unit or against another number fact with the same unit. Empty groups, unknown facts, other operators, other units and non-finite values are refused when the rules are read.

## 4. Truth
Five states: TRUE, FALSE, UNKNOWN, CONTESTED (sources disagree) and NA (not applicable). They are never merged.
- NOT swaps TRUE and FALSE and keeps the other three.
- ALL is FALSE on any confirmed false; otherwise CONTESTED, then UNKNOWN, then NA if any operand is one; otherwise TRUE.
- ANY is TRUE on any confirmed true; otherwise CONTESTED, then UNKNOWN; NA when every operand is NA; otherwise FALSE.
- Boundaries: `<` and `>` are strict, so equal values are FALSE; `<=`, `>=` and `=` hold at equality. No margin is assumed.
- A fact that rests on a statement withheld for want of an active material qualifier (`companion.js`) is read as UNKNOWN.

## 5. Results
| Condition | Exceptions | Result |
|---|---|---|
| rule's input types do not match | - | outside scope |
| NA | - | not applicable |
| FALSE | - | not raised |
| UNKNOWN | - | cannot conclude (missing facts listed) |
| CONTESTED | - | contested (no conclusion) |
| TRUE | one holds | excepted |
| TRUE | one unknown or contested | raised (qualified) |
| TRUE | none hold | raised |

Missing evidence and disagreement never give a favourable result (not raised or excepted). "Not raised" means the condition is false on the facts given, never that a protection works.

## 6. Derivation records
For each scenario variant: inputs, the claims used with their version and content hash, sources, checks, each rule's result with its missing facts and conflicts, assumptions, exceptions, missing facts, conflicts, the finding grouped by result, limits, what could change it, a short explanation and a hash over all of these. Run details (`_run`) sit outside the hash, so the same inputs give the same bytes.

## 7. What a rule never says
No verdict of approval, certification, compliance, eligibility, guarantee or verification; no tier under India's Climate Finance Taxonomy (`officialClassification` stays null); no ranking of places, programmes or people; no causal conclusion from a chain of statements.
