# Crosswalk: claims to where they land

Written by `crosswalk.js` from `claims.js` and `tools/field-check-text.js`. A claim is **shown** once the source check found every term it rests on (`found()` in `tools/source-gate.js`); otherwise **held**, and the line it supports is left out or replaced by Common Shade's named rule. **Restricted** claims rest on a document that may not travel in CC BY exports or AI feeds: they show on pages with credit and are kept out of llms-full.txt and the Markdown twins.

Claims: 40. held: 40. Restricted: 36. Not used by any line (kept for the record and the destinations named in the registry): 10.

| Claim | Doc | State | Restricted | Where it lands | Registry destination |
|---|---|---|---|---|---|
| `fc-a-hri` | A | held | yes | city and India atlas state pages (map panel) | map-tells |
| `fc-a-imdaa` | A | held | yes | /plan/field-check/ (pathways, the first view and the sheet); city and India atlas state pages (map panel) | map-tells, map-cannot |
| `fc-a-417` | A | held | yes | not used by a line | map-tells |
| `fc-a-relative` | A | held | yes | city and India atlas state pages (map panel) | map-cannot |
| `fc-a-ground` | A | held | yes | not used by a line | map-check |
| `fc-a-haps` | A | held | yes | /resources/heat-action-plans/india/#read-an-action | hap-guide |
| `fc-a-sdmf` | A | held | yes | not used by a line | funding-question |
| `fc-b-ward` | B | held | yes | /plan/field-check/#agra | map-tells |
| `fc-b-agra-hotspot` | B | held | yes | /plan/field-check/#agra | agra-example, map-cannot |
| `fc-b-roof` | B | held | yes | /plan/field-check/ (pathways, the first view and the sheet); city and India atlas state pages (map panel); /plan/field-check/#agra | agra-example, map-check |
| `fc-b-ward-avg` | B | held | yes | /plan/field-check/#agra | map-cannot |
| `fc-b-trees-land` | B | held | yes | /plan/field-check/ (pathways, the first view and the sheet); /plan/field-check/#agra | map-check, pathway-housing |
| `fc-b-daytime` | B | held | yes | /plan/field-check/ (pathways, the first view and the sheet); city and India atlas state pages (map panel) | map-cannot, pathway-market |
| `fc-b-smooth` | B | held | yes | /plan/field-check/ (pathways, the first view and the sheet); city and India atlas state pages (map panel) | map-cannot |
| `fc-b-hap-shift` | B | held | yes | not used by a line | hap-guide |
| `fc-c-same` | C | held | yes | /wet-bulb-wall/#same-afternoon | same-afternoon |
| `fc-c-share` | C | held | yes | /wet-bulb-wall/#same-afternoon; /wet-bulb-wall/#measures | same-afternoon, measure-compare |
| `fc-c-valid` | C | held | yes | /wet-bulb-wall/#same-afternoon; /wet-bulb-wall/#measures | same-afternoon, measure-compare |
| `fc-c-shram` | C | held | yes | not used by a line | same-afternoon |
| `fc-c-shram-live` | C | held | yes | not used by a line | same-afternoon |
| `fc-c-public` | C | held | yes | /wet-bulb-wall/#measures | measure-compare |
| `fc-c-clothing` | C | held | yes | not used by a line | measure-compare |
| `fc-d-aor` | D | held | no | /plan/field-check/ (pathways, the first view and the sheet) | pathway-clinic |
| `fc-d-self` | D | held | no | /plan/field-check/ (pathways, the first view and the sheet) | pathway-clinic |
| `fc-d-confirm` | D | held | no | /plan/field-check/ (pathways, the first view and the sheet) | pathway-clinic |
| `fc-d-ac` | D | held | no | /plan/field-check/ (pathways, the first view and the sheet) | pathway-clinic |
| `fc-e-whom` | E | held | yes | not used by a line | same-afternoon |
| `fc-e-hap-term` | E | held | yes | /resources/heat-action-plans/india/#read-an-action | hap-guide |
| `fc-e-hap-impl` | E | held | yes | /resources/heat-action-plans/india/#read-an-action | hap-guide |
| `fc-e-hap-power` | E | held | yes | /resources/heat-action-plans/india/#read-an-action | hap-guide |
| `fc-e-lst` | E | held | yes | /plan/field-check/ (pathways, the first view and the sheet); city and India atlas state pages (map panel); /wet-bulb-wall/#measures | map-cannot, agra-example |
| `fc-e-roof` | E | held | yes | /plan/field-check/ (pathways, the first view and the sheet) | pathway-housing, pathway-school |
| `fc-e-payout` | E | held | yes | /plan/field-check/ (pathways, the first view and the sheet) | pathway-market, funding-question |
| `fc-e-station` | E | held | yes | city and India atlas state pages (map panel) | map-cannot, map-check |
| `fc-e-informal` | E | held | yes | /plan/field-check/ (pathways, the first view and the sheet) | pathway-market |
| `fc-e-thresh` | E | held | yes | /plan/field-check/ (pathways, the first view and the sheet) | pathway-clinic, measure-compare |
| `fc-e-private` | E | held | yes | /plan/field-check/ (pathways, the first view and the sheet) | pathway-clinic |
| `fc-e-sdmf` | E | held | yes | not used by a line | funding-question |
| `fc-e-forecast` | E | held | yes | /plan/field-check/ (pathways, the first view and the sheet) | pathway-agriculture |
| `fc-e-trend` | E | held | yes | not used by a line | map-cannot |
