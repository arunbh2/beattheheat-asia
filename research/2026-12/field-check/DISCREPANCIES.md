# Discrepancy log: the five documents read for Phase 5.4

Read on 14 December 2026. Page numbers are PDF pages (the printed label is in `ledger.json`). Each row says what the
document prints, what the arithmetic or the other passage gives, and what Common Shade does about it. Nothing here is
a finding about the authors' work: a discrepancy is recorded so a reader of Common Shade is not given two numbers for
one thing. No figure from a row marked "not reproduced" reaches a page.

## B. CHAITRA (IECC, Berkeley, September 2026), the Agra example

| Where | Printed | What the other passage or the arithmetic gives | What we do |
|---|---|---|---|
| p22, Table 3 (cool roofs, phase 1) | 25.16 ha at ₹190/m², total "~₹48 lakh" | 25.16 ha = 251,600 m²; 251,600 × ₹190 = ₹47,804,000, which is about ₹4.78 crore (₹478 lakh), ten times the printed total | The Agra example shows the area, the unit rate and the computed product with the working, and says the table prints ~₹48 lakh. Scenario C in the tests holds the arithmetic. |
| p18, p19, p22 | 26 high-risk wards (top 30%, p18; Table 2, p19); "the 30 high-priority wards" (p19); "25 high-priority wards" (Table 3, p22) | Three ward counts for what reads as one priority set | No ward count is carried into a page. The example says the report sets out several ward groupings and names the table it reads. |
| p19, Table 2 | 160 dedicated heat-illness beds, "in the absence of an official norm" | A planning benchmark tied to the city's population, not a measured need | Not reproduced; the field check asks a team to find its own bed figure from the hospital or district. |
| p24, Table 4 | Title: 2,80,000 trees over 3 years; text: approximately 2,75,000 trees | Two totals for one programme | Not reproduced. |
| p9, p10, p16 vs p22 | Land surface temperature composited April-July 2022-2025 (pp. 9, 10, 16); April-July 2018-2024 (p22) | Two periods for the surface temperature inputs | The map panel says surface temperature from satellites describes surfaces at overpass time, and names no period of its own. |
| p14 | CHAITRA lets a state "compare heat vulnerability across cities" | The method (pp. 9-11, 16) scores wards relative to the city's own mean | Not adopted: Common Shade never compares or ranks cities, and a city never inherits a district label. |
| p14 | Illustrative figures for stakeholder uses, with no source | Unattributed | Not reproduced. |

## A. CEEW, How Extreme Heat is Impacting India (2025), CC BY-NC 4.0

| Where | Printed | Other passage | What we do |
|---|---|---|---|
| p11, p34 | District boundaries from the Survey of India shapefile "as of March 2025 (SOI 2022)" | The cited source is dated 2022, the boundary date is March 2025 | Recorded in the claim's `boundary` field as printed. |
| pp. 12-14 vs p31 | Baseline 1982-2011 (pp. 12-14); 1982-2012 (p31) | One baseline, two end years | The claim keeps the report's main-text baseline and its locator; the method page's variant is noted here. |
| p12 | "Over the last 40 years (1981-2022)" | The baseline series runs from 1982 | Recorded, not used. |
| p1, p3 vs the contributor notes | One author's surname printed two ways | Spelling differs between cover and contributor notes | No person is named on Common Shade; the parent record names the institution. |
| State tables | An overall rank of states | | Not reproduced: Common Shade ranks no place. |
| Contributor notes | Authors' email addresses | | Not extracted. |
| Licence | CC BY-NC 4.0 | | Kept out of every CC BY export, the open JSON, the partner API and AI feeds (`exports: false` in `sources.js`). |

## C. EHI-N technical report (IECC, September 2026)

| Where | Printed | What we do |
|---|---|---|
| p37 | The rise rates are model-derived and "have not been validated against measured core temperatures" in the populations they are applied to | Carried as the claim's limitation (`fc-c-valid`); the comparison of measures says the index is not validated for Indian workers. |
| Table 6 | A personal exposure limit | Not reproduced: no personal limit, core temperature, work and rest timetable or safe hours appears on Common Shade. |
| p4 | The current warning system is "structurally blind" to most heat danger | The authors' framing, quoted as theirs where used, not adopted in the site's voice. |
| p29, Figure 4 | 22% normal, 52% at the terrain threshold, 25% at 45 °C | The shares sum to 99% (rounding); the figure is not reproduced. |

## D. Khanduri et al. (2026), CC BY 4.0

| Where | Printed | What we do |
|---|---|---|
| p2, p5 | "over 12 years (2004-2018)" | 2004-2018 spans fifteen calendar years; the claim records the period as printed and the window as the authors' own words. |
| Title vs design | The title's wording reads causal; the design is an association from a cross-sectional survey with self-reported stroke | The claim (`fc-d-aor`) records an adjusted odds ratio from self-reported diagnoses; wherever it is used it reads as an association, self-reported, not confirmed clinically. |
| Body text only | "were not confirmed clinically"; "leaving the possibility of residual confounding" | The source check reads the abstract registered with Crossref (the publisher refuses automated reads), so these two limitation terms stay held until a source that carries the body text passes. |

## E. Critical Perspectives on Extreme Heat in India (April 2026)

| Where | What we do |
|---|---|
| Each chapter | A chapter's argument is labelled as its authors' interpretation (claim type `interpretation`), with the volume as `parent`. The chapter's author is recorded in this research registry (the brief's `author` field) and is never shown on a page. |
| Chapters on payouts, thresholds and forecasts | Carried only as questions a team can ask, never as a finding about a programme or an agency. |
