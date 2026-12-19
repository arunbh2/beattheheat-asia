# Framework comparison

The research ledger (`research-ledger.csv`, written by `ledger.js`) records each framework read, its edition, language, jurisdiction, licence, what it means, where it stops, and whether the vocabulary adopts, adapts or declines it for now. Pass or fail comes from the source check (`verify-sources.yml`, batch `2026-12-heat-taxonomy`, plus sources already checked in earlier batches), never from this note.

## What each family settles, and what it leaves open

| Family | Read | What it settles for the vocabulary | What it leaves open | Decision |
| --- | --- | --- | --- | --- |
| Hazard definitions | IPCC AR6 WGII glossary (passed); WMO-No. 1310 (passed); WMO/WHO No. 1142 (passed earlier); UNDRR/ISC MH0501 (did not pass) | Heatwaves are defined against local thresholds and duration, not one number; exposure and vulnerability are separate ideas; urban heat island and early warning system have agreed meanings. | No threshold transfers between countries. UNDRR's wording waits for a readable copy. | Adapt IPCC; adopt WMO; decline UNDRR for now |
| Measurement | ILO 2024 heat stress (passed, 3 of 4 terms); BoM WBGT approximation (passed earlier); UTCI (passed earlier); PAGASA heat index (passed earlier); ISO 7243 (did not pass) | WBGT, UTCI, heat index and wet-bulb are different measures with different inputs; an estimate is labelled an estimate. Heat stress (load) and heat strain (body response) are kept apart. | ISO's text is paywalled; no category boundary is copied from one service to another. | Adopt measures; decline ISO for now |
| Humanitarian early action | Anticipation Hub (passed); IFRC EAP2023BD05, MDRBD032 operation and final report (passed earlier); IFRC DREF (passed earlier) | Forecast, trigger, pre-agreed plan and pre-arranged money are distinct; a protocol is not an activation; household receipt is documented separately from a payout. | Government early action uses other names; mapped as closeMatch, not exactMatch. | Adopt |
| Finance tracking | Joint MDB adaptation methodology (passed); Climate Impact Investing framework (passed earlier); Climate Bonds resilience criteria (did not pass) | A heat contribution needs context, intent and a direct link (MDB); enabling others is a separate axis from adapting oneself (impact framework). | Climate Bonds' "adapting" and "enabling" wording waits for a readable copy; enabling capability rests on the impact framework meanwhile. No total is ever computed. | Adapt |
| Practice review | GHHIN heat action plan assessment (passed) | A plan is a set of components; adoption is not delivery. | Its scores are not used: the site never scores places. | Adapt |
| Local language | Maharashtra heat action plan, Marathi (passed); IMD Do's and Don'ts, Hindi (passed); Daily Star Bangla (opened; department name not found) | One Marathi alias confirmed (उष्णतेची लाट). लू is a homonym (hot wind; heatstroke in लू लगने). Bangla categories seen only in news. | Speaker review has not happened for any language. | Adapt Marathi; hold Hindi and Bangla |
| Interoperability | DCMI Terms (passed); JSON Schema core (passed); W3C SKOS, JSON-LD 1.1, PROV-O (did not pass) | Provenance can use dcterms:source; kit schemas are JSON Schema 2020-12, validated by hand without a library. | SKOS mapping semantics are applied as the kit's classification rules state them; the citation waits for a readable copy (restage through an archive). | Adopt DCMI, JSON Schema; decline W3C for now |

## Contradictions recorded

1. **Exposure.** IPCC: people and assets present where hazards occur. Finance (insurance, lending): the amount at risk. The codebook keeps physical exposure in T01 to T03 and money at risk in T12 (coverage limit, commitment). `inventory.json` counts 999 occurrences of "exposure" across 92 files.
2. **Protection.** Shade and cooling (T08 mechanisms), social protection programmes (T09) and financial protection (T12 insurance) share one word on the site (2,490 occurrences). The codebook never uses "protection" alone as a label below a facet root.
3. **Heat index.** A measure (PAGASA, T02) and, in loose usage, a warning level. The codebook's heat index definition says it is not a warning level; a warning is an event.
4. **लू (Hindi).** Hot dry wind in common usage; heatstroke in IMD's own Hindi page (लू लगने, सनस्ट्रोक). Held for a speaker's review.
5. **Status versus evidence.** The candidate list put "Modelled" among statuses. A model is a method (T13); a modelled scheme not yet built is Designed (T15).

## Authoritative and contextual pairs

Where an interpretation matters, an authoritative and a contextual reference were compared where both could be read: anticipatory action (Anticipation Hub with the IFRC operation documents); heat contribution of spending (MDB methodology with the impact framework); Bangla heatwave categories (contextual news only; the authoritative page is a lead, so nothing was adopted).
