# Telangana: this atlas beside the Telangana Climate Atlas

The Telangana Climate Atlas (Bharti Institute of Public Policy, Indian School of Business, 2026) inspired this atlas and is its benchmark. Its figures below are from its key messages (staged as `iha-tca-km`) and its method from the climate page (`iha-tca-climate`). Both sources passed the source check on 12 December 2026, and every term quoted here was found.

This atlas's figures come from `telangana-benchmark.json`, written by `ensemble.js`. They use this atlas's method on the benchmark's periods: 1985-2014 and 2027-2047.

## The two methods

| | Telangana Climate Atlas | This atlas |
|---|---|---|
| Models | 15 NEX-GDDP-CMIP6 models | 32 NEX-GDDP-CMIP6 models (31 for SSP2-4.5; HadGEM3-GC31-MM has no SSP2-4.5 run in NEX-GDDP-CMIP6) |
| Order of steps | For each grid point and year, the median of the models is taken, then averaged over the period's years | For each model, the count is averaged over the state's land (area-weighted) and over the period's years; the median across models is taken last |
| A state's figure | Its median grid point (for very hot days and extreme rain, the average of its grid points) | The area-weighted average of every grid cell, then the median of the models |
| Grid | 27 km (0.25°) | The same 0.25° grid, weighted by the share of each cell inside the state |

## Days above 40 °C, March to May

| Period | Telangana Climate Atlas | This atlas (median of models; p10 to p90) | Difference |
|---|---|---|---|
| 1985-2014 | 26.7 a year | 27.6 (26.3 to 29.6) | +0.9 days |
| 2027-2047, SSP2-4.5 | 39.2 a year | 37.3 (31.6 to 46.1) | -1.9 days |
| 2027-2047, SSP5-8.5 | 39.9 a year | 40.6 (32.9 to 49.1) | +0.7 days |

All three are within the rule used for the CCKP check: the larger of 5 days or 25% (`RULES.cckp` in `atlas/india/atlas-core.js`). Both atlases find that every model agrees on the rise (15 of 15 there; 31 of 31 and 32 of 32 here).

## Nights above 30 °C

| Period | Telangana Climate Atlas | This atlas (median of models; p10 to p90) |
|---|---|---|
| 1985-2014 | 0.2 a year | 4.3 (1.9 to 6.0) |
| 2027-2047, SSP2-4.5 | 4.0 a year | 9.9 (4.3 to 17.1) |
| 2027-2047, SSP5-8.5 | 5.5 a year | 11.8 (6.5 to 19.7) |

The levels differ by more than the rule allows. The direction agrees, and the order of the rise is similar: +3.8 and +5.3 nights there, +5.6 and +7.5 here. Three method choices explain the gap, and none is a disagreement about the future:

1. **The median is taken at a different step.** A rare event in a single model-year is common across 15 models only where the climate makes it common. Taking the median of the models at each grid point and year first sets most grid point-years to zero, and that pulls a rare count towards none. This atlas counts each model's nights first, so a model with warm nights keeps them, and only then takes the median.
2. **A state is a different summary.** The Telangana atlas shows a state's median grid point. This atlas averages every cell over the state's land. Warm nights cluster in a few areas, so the average sits above the median grid point.
3. **The season may differ.** This atlas counts warm nights over the whole year. The key messages do not say which months their count covers.

## What this means for the pages

- The days above 40 °C agree, so this atlas's projected days for Telangana are shown as the rule allows.
- For nights above 30 °C, a reader comparing the two atlases will see different levels. This note is the reason, published with credit.
- The two answer slightly different questions: the typical place, and the state as a whole.
