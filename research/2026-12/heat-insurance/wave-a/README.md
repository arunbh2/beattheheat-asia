# Heat insurance research, wave A: insurers, reinsurers, insurtech, brokers and evaluators

Searched 29 November 2026 for `briefs/heat-insurance-brief.md` (sections 4 to 8 and 19). Draft records only: nothing
here is published until `verify-sources.yml` finds every term and a person approves.

## Files

- `records.json`: 18 organisations, 9 products, and new evidence for 6 existing riskfin schemes (130 claims). Every value
  that is not "not disclosed", "not found" or "not applicable" rests on a claim with that field; status "unknown" carries
  no claim.
- `stage.js`: writes `data/inbox/2026-12-heat-insurance-wave-a/sources.json` (16 sources, 105 terms) from the claims, and
  refuses unstaged sources, unused sources, duplicate claim ids and banned words in claim texts.
- `check-terms.js`: dry run of the content check. Last run: all 16 sources ok, every term found.
- `search-log.json`: what was searched and read, and what was decided.
- `read.js`, `batch.js`, `existing.js`: research helpers. `_cache/` holds fetched copies and is never committed.

Next: run `verify-sources.yml` with `month: 2026-12-heat-insurance-wave-a`.

## Found

New product records (not in riskfin as schemes):

| id | status | category | countries |
|---|---|---|---|
| prod-mht-heat-2026 (new version of mht_heat_2024) | ended | direct-heat | India |
| prod-hera-india-2026 | unknown | direct-heat | India |
| prod-vimosewa-heat-v2 (redesign of vimosewa_heat_2024) | unknown | direct-heat | India |
| prod-vimosewa-rain-2024 | ended | adjacent | India |
| prod-homenet-th-2026 (riskfin related initiative homenet_thailand_2026) | pilot | direct-heat | Thailand |
| prod-esewa-heat-2025 (riskfin related initiative esewa_heat_plan) | ended | adjacent | Nepal |
| prod-in-digital-retail-heat (insurer not named) | unknown | direct-heat | India |
| prod-jpal-gig-heat | proposed | concept | India |
| prod-celsiuspro-parameterpro | active | infrastructure | Global |

New evidence for riskfin schemes: sewa_wcs_2024 (8 claims), mht_heat_2024 (8), vimosewa_heat_2024 (6),
sewa_heat_2023 (6), descartes_heat (2), ushma_kavach (1).

Lessons recorded as limits, all with checked terms: back-testing of a digitally sold cover that would leave four years in
ten with premiums and no payout; an ERA5 and local-weather mismatch that confused beneficiaries; a cooperative without
members' bank details; a pilot year with no payout because thresholds were not crossed; a redesign that lowered triggers
and the minimum payout so more women receive some support; CGAP's lesson that risk layering (a welfare facility taking
the first layer of losses) is essential for long-term viability.

## Conflicting claims and how they are kept

- **WCS 2024 claims rate:** Swiss Re's case study says about 90% of enrolled women received claims; a June 2024 Swiss Re
  article says 92% of 50,000 workers. Both are provider-reported; both are recorded with their source, neither chosen.
- **WCS geography:** the case study says 22 districts in a gridded design; the August 2024 article says 23 cities or
  communities. Both recorded as written; they may count different units.
- **VimoSEWA status:** riskfin lists the heat scheme as paused; the December 2025 report describes a new policy. Kept as a
  separate record with status "unknown" until a source shows it was sold.
- **MHT 2026 period:** Down To Earth gives 1 May to 31 July for Delhi and March to June for the programme. Both recorded.
- **HERA 2026 and SEWA:** HERA's 225,000 women in 34 districts may be the 2026 year of riskfin's sewa_heat_cyclone_2025
  (also 34 districts). Not linked until a source says so.
- **VimoSEWA rain threshold:** printed as 45.28 inches in one place and 45.2 in another; recorded as printed.

## Excluded

- China's summer heat allowances (Eco-Business, July 2025): wage rules, not insurance.
- Marketing language on provider pages (speed, ease, certainty) is not repeated in any claim.
- People named in sources (researchers, staff, workers) are left out of every claim.

## Unreachable

ibsintelligence.com (Digit and K.M. Dastur migrant cover), the HERA HERInsura evaluation PDF, the UNDP IRFF parametric
publication, and the ILO doi 10.54394/00033621 (resolver only). Retry on GitHub with `verify-urls.yml`, or through an
archived copy.

## Unverified leads

- Go Digit and K.M. Dastur: a parametric heat cover for migrant workers in six cities, and an air-quality product (search
  summaries only).
- Meituan heatstroke cover for delivery riders in China (search summary only).
- K.M. Dastur is recorded in riskfin as an actor; no new claim added.

## Gaps

- No heat-specific Asian product documentation was read for Munich Re, Hannover Re, SCOR, Aon, Marsh, WTW, Blue Marble,
  Arbol, Bajaj General, HDFC ERGO, GIIF, the Access to Insurance Initiative or the IDF. Riskfin already holds several
  as actors (SCOR, Blue Marble, Bajaj General, HDFC ERGO, Arbol); a wave B pass could add them.
- No product found in the Philippines, Viet Nam, Indonesia, Malaysia, Bangladesh or Pakistan in this pass.
- Results evidence is thin: one commissioned impact study (MHT, by CMSR), one CGAP case study, one back-test reported in
  the press. No independent outcome evaluation of a heat cover in Asia was read; the J-PAL trials have no results yet.

## Language gaps

Searches were in English only. Japanese (heatstroke riders), Chinese (rider heat cover, provincial schemes), Thai,
Nepali, Hindi and Gujarati sources were not searched.
