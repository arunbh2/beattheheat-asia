# External interoperability pilot: UNDRR-ISC MH0501 Heatwave

**Result: no mapping published. The mapping list stays empty.**

| Field | Value |
|---|---|
| External term | Hazard Information Profile MH0501, Heatwave (UNDRR and ISC, 2025 update) |
| Addresses | https://www.undrr.org/understanding-disaster-risk/terminology/hips/mh0501 (cluster page: https://www.undrr.org/hips-cluster/temperature-related); PreventionWeb copy |
| Staged as | `tx-undrr-mh0501`, `tx-pw-mh0501` in batch `2026-12-heat-taxonomy`, each with four expected phrases from the profile |
| Source check | Blocked (HTTP 403) on the live pages on 18 and 19 December 2026; the recorded Internet Archive copies could not be read by the checker either. No expected phrase was found. |
| Candidate Common Shade term | CS-C-000001 Ambient extreme heat ("Outdoor weather conditions hotter than people in a place are used to, whether by day, by night or both.") |
| Candidate relation | skos:closeMatch at most. Not skos:exactMatch: Common Shade's term is defined against local experience, by day or night, while a hazard profile is a hazard definition with its own duration and impact language. |
| Decision | None proposed. A mapping needs a justification resting on the other vocabulary's own words, and those words could not be read. Writing one from memory would be an unchecked claim. |

**To finish the pilot:** read the profile in a browser and save a copy (PDF or text) into the batch, or let a later run of `verify-sources.yml` (`month: 2026-12-heat-taxonomy`, `recheck: tx-undrr-mh0501|tx-pw-mh0501`) read it. Once the four phrases are found, a closeMatch with a justification quoting the profile's definition can be drafted for the owner's decision. The FRAMEWORKS.md register already records "decline UNDRR for now" for the same reason.
