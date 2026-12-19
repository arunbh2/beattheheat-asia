# Six reader tests, Phase 6.2A

Each question is traced through the public working edition (0.1.0-beta.2) as it stands on 19 December 2026: one record classified (two classifications), no evidence statements, no external mappings. The status describes what the edition can answer, not what is true about heat. "Partial" means a reader reaches the right place and is told plainly what is missing.

| # | Question | Status |
|---|---|---|
| 1 | Do shade measures in markets keep vendors' income going through heat? | partial |
| 2 | What evidence is there on cooling schools in South Asia? | partial |
| 3 | Who is documented as carrying out heat protection? | unknown |
| 4 | Did heat insurance pay out, or only cover people? | partial |
| 5 | What does a protection depend on (electricity, water)? | partial |
| 6 | Which interventions have no measured result? | unknown |

## 1. Vendors' income continuity
- **Entry:** /evidence/heat-taxonomy/concept/CS-C-000201/ (Income continuity), or /market-heat/.
- **Results:** `solutions:passive_public_shade_structures` (Shade structure, CS-C-000112; School and childcare, CS-C-000040 as a possible setting). No record is classified with Income continuity.
- **Relationship types:** record classification only (what the record describes).
- **Source passage:** the solution record's own name and mechanism fields, quoted on the term page.
- **Caveat:** a classification reports what a record describes, not delivery or effect.
- **Unanswered:** whether shade changed vendors' income. The market shade investigation (ev4a-m01 to m04) measured air temperature and calculated thermal comfort at one site; it holds no income measure.
- **Next step:** approve the solutions and businesses cohorts (packet K-020, K-286 and others) so more records reach Income continuity's neighbours; the market heat guide's worksheet for a field record.
- **Wrong answer refused:** "Shade raises vendors' income." No edge is drawn for income; the investigation lists income as a documented gap.

## 2. School cooling evidence in South Asia
- **Entry:** /evidence/heat-taxonomy/concept/CS-C-000040/ (School and childcare).
- **Results:** the shade solution record (possible setting). Awaiting decision: ev4a-s01 to s03 on Chennai's school cool roofs (`city_ecosystem_activities:chennai/che-school-roofs`), shown on /cities/chennai/who-is-doing-what/.
- **Relationship types:** classification (published); `implements` (proposed restatement, awaiting the owner).
- **Source passage:** the news report's words "extend cool roofs to 55 schools" and "completed in five government schools" (source passed its check).
- **Caveat:** an announcement and five completed schools are not a measured result.
- **Unanswered:** indoor temperature in occupied hours, learning conditions (CS-C-000203).
- **Next step:** the evidence statements in the approval packet; a single-record classification of the project with School and childcare.
- **Wrong answer refused:** "Cool roofs improved learning in Chennai's schools." No outcome is recorded; roof surface and indoor temperature are listed gaps.

## 3. Documented implementers
- **Entry:** /evidence/heat-taxonomy/concept/CS-C-000147/ (Implementer).
- **Results:** none published. Awaiting decision: ev4a-b02 (`organisations:bdrcs implements` Anticipatory action), ev4a-s01 and s02 restated with the city corporation as actor.
- **Relationship types:** `implements` (actor to project or intervention), defined in the application schema; zero published.
- **Caveat:** heat network records name organisations and where they work; that is a directory listing, not a documented implementation.
- **Unanswered:** all of it, in the graph. The heat network and city ecosystem pages answer in prose.
- **Next step:** owner decision on the evidence statements.
- **Wrong answer refused:** "Organisation X implements Y" from a coalition membership or a heat network listing.

## 4. Insurance payouts versus coverage
- **Entry:** /evidence/heat-taxonomy/concept/CS-C-000178/ (Claim payout) beside CS-C-000177 (Coverage limit); /paying-when-heat-strikes/insurance/.
- **Results:** the vocabulary keeps payout, premium, coverage limit and household receipt apart (T12 kind of amount). Insurance products are in the packet (K-149, K-166 and others); ev4a-v01 to v03 on the 2024 heat policy are held for a schema decision.
- **Relationship types:** none published; the finance terms act as filters.
- **Source passage:** "2,421 members under the extreme heat insurance" (the report; source passed).
- **Caveat:** members covered is not members paid.
- **Unanswered:** payouts in the pilot year (a documented gap).
- **Next step:** owner decision on whether `intendedFor` may start from a finance record.
- **Wrong answer refused:** "2,421 women were paid." Coverage is not payout.

## 5. Electricity and water dependencies
- **Entry:** /evidence/heat-taxonomy/concept/CS-C-000230/ (Unreliable electricity supply), CS-C-000229, CS-C-000085, CS-C-000086.
- **Results:** terms and their definitions; no record classified with them yet; the `requires` predicate (intervention to resource) exists with no statements.
- **Relationship types:** none published.
- **Caveat:** the systems-field cohorts in the packet (K-291 to K-297) would tag solutions with the systems they touch; that reads as "relates to", not "depends on".
- **Unanswered:** which protections depend on power or water.
- **Next step:** `requires` statements drawn from solution records' own "how it works" fields, through a later investigation.
- **Wrong answer refused:** "No dependency is recorded, so none exists." A blank is not evidence of absence.

## 6. Interventions lacking measured results
- **Entry:** /evidence/heat-taxonomy/gaps/ (Name what you still need to know); the connections page's assertions count (0).
- **Results:** no `observedIn` statement is published, so the graph cannot yet separate measured from unmeasured interventions.
- **Relationship types:** `observedIn`, `measuredBy` (defined, none published).
- **Caveat:** the Evidence map and the solutions library hold this in prose and evidence labels; the graph does not yet.
- **Unanswered:** the list itself.
- **Next step:** the evidence statements; ev4a-m01 with its folded measures is the first that would show a measure.
- **Wrong answer refused:** "No measured result means it does not work."
