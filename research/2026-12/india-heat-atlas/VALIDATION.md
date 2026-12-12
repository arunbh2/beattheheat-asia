# India heat atlas: how the observed record was checked

Written by `validation-report.js` from `data/atlas-india/observed/`. Rules: `RULES.validation` in `atlas/india/atlas-core.js` (fixed 2026-12-12).
Each measure is shown for a state only where every test passed. States are in alphabetical order; nothing here compares one state with another.

## In all

| Measure | States judged | Passed | Held: too few years | Held: a test failed |
|---|---|---|---|---|
| hot40 | 36 | 17 | 5 | 14 |
| night26 | 36 | 3 | 5 | 28 |
| night30 | 36 | 21 | 5 | 10 |
| run | 36 | 28 | 5 | 3 |
| hottest | 36 | 15 | 5 | 16 |

## Districts with no figure from the grid

A district keeps its figures only where the record's land cells hold at least the share of its area that the conservation rule asks for; a coast the land mask leaves out is named here.

- Andhra Pradesh: Sri Potti Sriramulu Nellore (88% on land cells), Srikakulam (87% on land cells)
- Gujarat: Devbhumi Dwarka (88% on land cells), Gir Somnath (78% on land cells), Navsari (71% on land cells), Porbandar (77% on land cells), Valsad (89% on land cells)
- Maharashtra: Mumbai (38% on land cells), Raigarh (89% on land cells), Ratnagiri (87% on land cells), Sindhudurg (89% on land cells)
- Odisha: Jagatsinghapur (83% on land cells), Kendrapara (79% on land cells), Puri (87% on land cells)
- Tamil Nadu: Nagapattinam (60% on land cells), Thiruvarur (83% on land cells), Thoothukkudi (76% on land cells)

## State by state

### Andaman & Nicobar

Record 1981-2025; figures by state (The median sub-district holds 0.28 of one grid cell (about 3042 km²), so the data cannot tell neighbouring sub-districts apart. The median district holds 0.79 of one grid cell (about 3042 km²), so the data cannot tell neighbouring districts apart.); 2 GSOD stations; IMD years missing: 0.

| Measure | Passed | Years | Bias (limit) | Correlation (limit) | Hit rate (limit) | Stations (limit) |
|---|---|---|---|---|---|---|
| hot40 | no: too-few-years | 0 | - | - | - | - |
| night26 | no: too-few-years | 0 | - | - | - | - |
| night30 | no: too-few-years | 0 | - | - | - | - |
| run | no: too-few-years | 0 | - | - | - | - |
| hottest | no: too-few-years | 0 | - | - | - | - |

### Andhra Pradesh

Record 1981-2025; figures by district; 15 GSOD stations; IMD years missing: 0.

| Measure | Passed | Years | Bias (limit) | Correlation (limit) | Hit rate (limit) | Stations (limit) |
|---|---|---|---|---|---|---|
| hot40 | no: hit-rate | 43 | 1.813 (3.000) | 0.714 (0.700) | 0.348 (0.600) fail | 0.802 (0.500) |
| night26 | no: bias | 43 | 24.463 (12.080) fail | 0.808 (0.700) | - (0.600)* | 0.905 (0.500) |
| night30 | yes | 43 | 1.696 (3.000) | 0.740 (0.700) | - (0.600)* | 0.872 (0.500) |
| run | yes | 43 | -0.275 (3.000) | 0.726 (0.700) | - (0.600)* | 0.831 (0.500) |
| hottest | no: correlation | 43 | 0.184 (10.377) | 0.627 (0.700) fail | - (0.600)* | 0.911 (0.500) |

### Arunachal Pradesh

Record 1981-2025; figures by state (The median district holds 0.87 of one grid cell (about 2737 km²), so the data cannot tell neighbouring districts apart.); 1 GSOD stations; IMD years missing: 0.

| Measure | Passed | Years | Bias (limit) | Correlation (limit) | Hit rate (limit) | Stations (limit) |
|---|---|---|---|---|---|---|
| hot40 | no: too-few-years | 0 | - | - | - | - |
| night26 | no: too-few-years | 0 | - | - | - | - |
| night30 | no: too-few-years | 0 | - | - | - | - |
| run | no: too-few-years | 0 | - | - | - | - |
| hottest | no: too-few-years | 0 | - | - | - | - |

### Assam

Record 1981-2025; figures by state (The median sub-district holds 0.11 of one grid cell (about 2777 km²), so the data cannot tell neighbouring sub-districts apart. The median district holds 0.71 of one grid cell (about 2777 km²), so the data cannot tell neighbouring districts apart.); 7 GSOD stations; IMD years missing: 0.

| Measure | Passed | Years | Bias (limit) | Correlation (limit) | Hit rate (limit) | Stations (limit) |
|---|---|---|---|---|---|---|
| hot40 | yes | 43 | 0.005 (3.000) | - | - | - |
| night26 | no: bias, correlation | 43 | 16.248 (3.000) fail | 0.185 (0.700) fail | - (0.600)* | - |
| night30 | yes | 43 | 0.125 (3.000) | - | - | - |
| run | yes | 43 | 0.004 (3.000) | - | - | - |
| hottest | no: correlation | 43 | 0.906 (8.836) | 0.564 (0.700) fail | - (0.600)* | - |

### Bihar

Record 1981-2025; figures by state (The median district holds 0.89 of one grid cell (about 2792 km²), so the data cannot tell neighbouring districts apart.); 5 GSOD stations; IMD years missing: 0.

| Measure | Passed | Years | Bias (limit) | Correlation (limit) | Hit rate (limit) | Stations (limit) |
|---|---|---|---|---|---|---|
| hot40 | no: hit-rate | 43 | 1.502 (3.000) | 0.822 (0.700) | 0.000 (0.600) fail | - |
| night26 | no: bias | 43 | 38.477 (10.543) fail | 0.704 (0.700) | - (0.600)* | - |
| night30 | no: correlation | 43 | 2.086 (3.000) | 0.645 (0.700) fail | - (0.600)* | - |
| run | yes | 43 | 0.189 (3.000) | 0.770 (0.700) | - (0.600)* | - |
| hottest | yes | 43 | 0.753 (10.248) | 0.809 (0.700) | - (0.600)* | - |

### Chandigarh

Record 1981-2025; figures by state (The median district holds 0.04 of one grid cell (about 2662 km²), so the data cannot tell neighbouring districts apart.); 0 GSOD stations; IMD years missing: 0.

| Measure | Passed | Years | Bias (limit) | Correlation (limit) | Hit rate (limit) | Stations (limit) |
|---|---|---|---|---|---|---|
| hot40 | no: bias | 43 | 4.605 (3.000) fail | 0.821 (0.700) | - (0.600)* | - |
| night26 | no: bias, correlation | 43 | 36.395 (3.000) fail | 0.419 (0.700) fail | - (0.600)* | - |
| night30 | no: correlation | 43 | 1.209 (3.000) | - (0.700) fail | - (0.600)* | - |
| run | yes | 43 | 1.814 (3.000) | 0.858 (0.700) | - (0.600)* | - |
| hottest | no: correlation | 43 | 1.753 (10.412) | 0.457 (0.700) fail | - (0.600)* | - |

### Chhattisgarh

Record 1981-2025; figures by district (The median sub-district holds 0.25 of one grid cell (about 2887 km²), so the data cannot tell neighbouring sub-districts apart.); 7 GSOD stations; IMD years missing: 0.

| Measure | Passed | Years | Bias (limit) | Correlation (limit) | Hit rate (limit) | Stations (limit) |
|---|---|---|---|---|---|---|
| hot40 | yes | 43 | -1.532 (6.498) | 0.973 (0.700) | 0.748 (0.600) | - |
| night26 | yes | 43 | 6.064 (6.663) | 0.770 (0.700) | - (0.600)* | - |
| night30 | no: correlation | 43 | 1.949 (3.000) | 0.694 (0.700) fail | - (0.600)* | - |
| run | yes | 43 | -3.048 (3.795) | 0.938 (0.700) | - (0.600)* | - |
| hottest | yes | 43 | 0.189 (10.857) | 0.948 (0.700) | - (0.600)* | - |

### Dadra and Nagar Haveli and Daman and Diu

Record 1981-2025; figures by state (The median district holds 0.03 of one grid cell (about 2903 km²), so the data cannot tell neighbouring districts apart.); 0 GSOD stations; IMD years missing: 0.

| Measure | Passed | Years | Bias (limit) | Correlation (limit) | Hit rate (limit) | Stations (limit) |
|---|---|---|---|---|---|---|
| hot40 | no: correlation | 43 | 0.640 (3.000) | 0.582 (0.700) fail | - (0.600)* | - |
| night26 | no: bias, correlation | 43 | 14.496 (6.716) fail | 0.297 (0.700) fail | - (0.600)* | - |
| night30 | yes | 43 | 0.035 (3.000) | - | - | - |
| run | yes | 43 | 0.349 (3.000) | - | - | - |
| hottest | yes | 43 | 0.382 (9.840) | 0.707 (0.700) | - (0.600)* | - |

### Delhi

Record 1981-2025; figures by state (The median district holds 0.05 of one grid cell (about 2718 km²), so the data cannot tell neighbouring districts apart.); 0 GSOD stations; IMD years missing: 0.

| Measure | Passed | Years | Bias (limit) | Correlation (limit) | Hit rate (limit) | Stations (limit) |
|---|---|---|---|---|---|---|
| hot40 | yes | 43 | -1.729 (5.862) | 0.936 (0.700) | - (0.600)* | - |
| night26 | no: bias, correlation | 43 | 22.012 (17.006) fail | 0.561 (0.700) fail | - (0.600)* | - |
| night30 | no: bias | 43 | 6.875 (3.000) fail | 0.733 (0.700) | - (0.600)* | - |
| run | yes | 43 | -2.077 (3.252) | 0.843 (0.700) | - (0.600)* | - |
| hottest | no: correlation | 43 | 0.204 (11.200) | 0.638 (0.700) fail | - (0.600)* | - |

### Goa

Record 1981-2025; figures by state (The median sub-district holds 0.10 of one grid cell (about 2988 km²), so the data cannot tell neighbouring sub-districts apart. The median district holds 0.61 of one grid cell (about 2988 km²), so the data cannot tell neighbouring districts apart.); 3 GSOD stations; IMD years missing: 0.

| Measure | Passed | Years | Bias (limit) | Correlation (limit) | Hit rate (limit) | Stations (limit) |
|---|---|---|---|---|---|---|
| hot40 | no: too-few-years | 0 | - | - | - | - |
| night26 | no: too-few-years | 0 | - | - | - | - |
| night30 | no: too-few-years | 0 | - | - | - | - |
| run | no: too-few-years | 0 | - | - | - | - |
| hottest | no: too-few-years | 0 | - | - | - | - |

### Gujarat

Record 1981-2025; figures by district; 15 GSOD stations; IMD years missing: 0.

| Measure | Passed | Years | Bias (limit) | Correlation (limit) | Hit rate (limit) | Stations (limit) |
|---|---|---|---|---|---|---|
| hot40 | no: bias, hit-rate | 42 | 15.008 (3.000) fail | 0.850 (0.700) | 0.327 (0.600) fail | 0.895 (0.500) |
| night26 | no: bias | 42 | 30.279 (13.275) fail | 0.830 (0.700) | - (0.600)* | 0.811 (0.500) |
| night30 | no: correlation | 42 | 0.993 (3.000) | 0.340 (0.700) fail | - (0.600)* | 0.608 (0.500) |
| run | no: bias | 42 | 7.079 (3.000) fail | 0.777 (0.700) | - (0.600)* | 0.801 (0.500) |
| hottest | yes | 42 | 2.061 (10.271) | 0.875 (0.700) | - (0.600)* | 0.831 (0.500) |

### Haryana

Record 1981-2025; figures by state (The median district holds 0.65 of one grid cell (about 2706 km²), so the data cannot tell neighbouring districts apart.); 2 GSOD stations; IMD years missing: 0.

| Measure | Passed | Years | Bias (limit) | Correlation (limit) | Hit rate (limit) | Stations (limit) |
|---|---|---|---|---|---|---|
| hot40 | no: hit-rate | 43 | 3.781 (4.949) | 0.950 (0.700) | 0.113 (0.600) fail | - |
| night26 | no: bias, correlation | 43 | 29.500 (13.925) fail | 0.484 (0.700) fail | - (0.600)* | - |
| night30 | no: bias | 43 | 7.217 (3.000) fail | 0.766 (0.700) | - (0.600)* | - |
| run | yes | 43 | 0.888 (3.000) | 0.929 (0.700) | - (0.600)* | - |
| hottest | yes | 43 | 1.065 (11.045) | 0.896 (0.700) | - (0.600)* | - |

### Himachal Pradesh

Record 1981-2025; figures by district; 5 GSOD stations; IMD years missing: 0.

| Measure | Passed | Years | Bias (limit) | Correlation (limit) | Hit rate (limit) | Stations (limit) |
|---|---|---|---|---|---|---|
| hot40 | yes | 43 | 0.516 (3.000) | - | - | - |
| night26 | no: correlation | 43 | 2.713 (3.000) | 0.372 (0.700) fail | - (0.600)* | - |
| night30 | yes | 43 | 0.091 (3.000) | - | - | - |
| run | yes | 43 | 0.249 (3.000) | - | - | - |
| hottest | no: correlation | 43 | -9.015 (9.234) | 0.259 (0.700) fail | - (0.600)* | - |

### Jammu & Kashmir

Record 1981-2025; figures by state (The median district holds 0.79 of one grid cell (about 2582 km²), so the data cannot tell neighbouring districts apart.); 4 GSOD stations; IMD years missing: 0.

| Measure | Passed | Years | Bias (limit) | Correlation (limit) | Hit rate (limit) | Stations (limit) |
|---|---|---|---|---|---|---|
| hot40 | yes | 37 | 0.597 (3.000) | - | - | - |
| night26 | no: bias, correlation | 38 | 3.047 (3.000) fail | - (0.700) fail | - (0.600)* | - |
| night30 | yes | 38 | 0.105 (3.000) | - | - | - |
| run | yes | 37 | 0.318 (3.000) | - | - | - |
| hottest | no: correlation | 37 | -4.730 (8.883) | 0.494 (0.700) fail | - (0.600)* | - |

### Jharkhand

Record 1981-2025; figures by district; 3 GSOD stations; IMD years missing: 0.

| Measure | Passed | Years | Bias (limit) | Correlation (limit) | Hit rate (limit) | Stations (limit) |
|---|---|---|---|---|---|---|
| hot40 | no: hit-rate | 43 | 0.192 (3.338) | 0.846 (0.700) | 0.264 (0.600) fail | - |
| night26 | no: bias | 43 | 7.876 (6.263) fail | 0.768 (0.700) | - (0.600)* | - |
| night30 | yes | 43 | 0.788 (3.000) | - | - | - |
| run | yes | 43 | -0.754 (3.000) | 0.715 (0.700) | - (0.600)* | - |
| hottest | yes | 43 | 0.360 (10.542) | 0.872 (0.700) | - (0.600)* | - |

### Karnataka

Record 1981-2025; figures by district; 18 GSOD stations; IMD years missing: 0.

| Measure | Passed | Years | Bias (limit) | Correlation (limit) | Hit rate (limit) | Stations (limit) |
|---|---|---|---|---|---|---|
| hot40 | no: hit-rate | 43 | 1.062 (3.000) | 0.725 (0.700) | 0.547 (0.600) fail | 0.706 (0.500) |
| night26 | no: bias, stations | 43 | 3.649 (3.000) fail | 0.796 (0.700) | - (0.600)* | 0.430 (0.500) fail |
| night30 | yes | 43 | 0.104 (3.000) | - | - | - |
| run | yes | 43 | 0.023 (3.000) | 0.743 (0.700) | - (0.600)* | 0.798 (0.500) |
| hottest | yes | 43 | 0.739 (9.489) | 0.743 (0.700) | - (0.600)* | 0.901 (0.500) |

### Kerala

Record 1981-2025; figures by state (The median district holds 0.85 of one grid cell (about 3047 km²), so the data cannot tell neighbouring districts apart.); 9 GSOD stations; IMD years missing: 0.

| Measure | Passed | Years | Bias (limit) | Correlation (limit) | Hit rate (limit) | Stations (limit) |
|---|---|---|---|---|---|---|
| hot40 | yes | 43 | 0.002 (3.000) | - | - | - |
| night26 | no: bias | 43 | 10.953 (3.000) fail | 0.711 (0.700) | - (0.600)* | - |
| night30 | yes | 43 | 0.035 (3.000) | - | - | - |
| run | yes | 43 | 0.002 (3.000) | - | - | - |
| hottest | no: correlation | 43 | 0.746 (8.574) | 0.389 (0.700) fail | - (0.600)* | - |

### Ladakh

Record 1981-2025; figures by district; 1 GSOD stations; IMD years missing: 0.

| Measure | Passed | Years | Bias (limit) | Correlation (limit) | Hit rate (limit) | Stations (limit) |
|---|---|---|---|---|---|---|
| hot40 | no: too-few-years | 0 | - | - | - | - |
| night26 | no: too-few-years | 0 | - | - | - | - |
| night30 | no: too-few-years | 0 | - | - | - | - |
| run | no: too-few-years | 0 | - | - | - | - |
| hottest | no: too-few-years | 0 | - | - | - | - |

### Lakshadweep

Record 1981-2025; figures by state (The median sub-district holds 0.00 of one grid cell (about 3042 km²), so the data cannot tell neighbouring sub-districts apart. The median district holds 0.07 of one grid cell (about 3042 km²), so the data cannot tell neighbouring districts apart.); 2 GSOD stations; IMD years missing: 0.

| Measure | Passed | Years | Bias (limit) | Correlation (limit) | Hit rate (limit) | Stations (limit) |
|---|---|---|---|---|---|---|
| hot40 | no: too-few-years | 0 | - | - | - | - |
| night26 | no: too-few-years | 0 | - | - | - | - |
| night30 | no: too-few-years | 0 | - | - | - | - |
| run | no: too-few-years | 0 | - | - | - | - |
| hottest | no: too-few-years | 0 | - | - | - | - |

### Madhya Pradesh

Record 1981-2025; figures by district; 31 GSOD stations; IMD years missing: 0.

| Measure | Passed | Years | Bias (limit) | Correlation (limit) | Hit rate (limit) | Stations (limit) |
|---|---|---|---|---|---|---|
| hot40 | yes | 43 | -2.932 (8.409) | 0.936 (0.700) | 0.786 (0.600) | 0.904 (0.500) |
| night26 | no: bias | 43 | 10.309 (8.248) fail | 0.822 (0.700) | - (0.600)* | 0.726 (0.500) |
| night30 | no: bias | 43 | 3.224 (3.000) fail | 0.778 (0.700) | - (0.600)* | 0.741 (0.500) |
| run | yes | 43 | -3.899 (4.760) | 0.856 (0.700) | - (0.600)* | 0.850 (0.500) |
| hottest | yes | 43 | 0.046 (11.079) | 0.961 (0.700) | - (0.600)* | 0.906 (0.500) |

### Maharashtra

Record 1981-2025; figures by district (The median sub-district holds 0.27 of one grid cell (about 2921 km²), so the data cannot tell neighbouring sub-districts apart.); 25 GSOD stations; IMD years missing: 0.

| Measure | Passed | Years | Bias (limit) | Correlation (limit) | Hit rate (limit) | Stations (limit) |
|---|---|---|---|---|---|---|
| hot40 | yes | 43 | 2.440 (6.394) | 0.942 (0.700) | 0.674 (0.600) | 0.675 (0.500) |
| night26 | no: bias | 43 | 10.058 (4.400) fail | 0.826 (0.700) | - (0.600)* | 0.797 (0.500) |
| night30 | yes | 43 | 1.737 (3.000) | 0.750 (0.700) | - (0.600)* | 0.532 (0.500) |
| run | yes | 43 | -0.764 (3.665) | 0.876 (0.700) | - (0.600)* | 0.627 (0.500) |
| hottest | yes | 43 | 0.713 (10.499) | 0.951 (0.700) | - (0.600)* | 0.730 (0.500) |

### Manipur

Record 1981-2025; figures by state (The median district holds 0.52 of one grid cell (about 2813 km²), so the data cannot tell neighbouring districts apart.); 1 GSOD stations; IMD years missing: 0.

| Measure | Passed | Years | Bias (limit) | Correlation (limit) | Hit rate (limit) | Stations (limit) |
|---|---|---|---|---|---|---|
| hot40 | yes | 43 | 0.026 (3.000) | - | - | - |
| night26 | no: correlation | 43 | 1.729 (3.000) | 0.004 (0.700) fail | - (0.600)* | - |
| night30 | yes | 43 | 0.191 (3.000) | - | - | - |
| run | yes | 43 | 0.019 (3.000) | - | - | - |
| hottest | no: correlation | 43 | -1.173 (8.754) | 0.276 (0.700) fail | - (0.600)* | - |

### Meghalaya

Record 1981-2025; figures by state (The median sub-district holds 0.17 of one grid cell (about 2795 km²), so the data cannot tell neighbouring sub-districts apart. The median district holds 0.70 of one grid cell (about 2795 km²), so the data cannot tell neighbouring districts apart.); 3 GSOD stations; IMD years missing: 0.

| Measure | Passed | Years | Bias (limit) | Correlation (limit) | Hit rate (limit) | Stations (limit) |
|---|---|---|---|---|---|---|
| hot40 | yes | 43 | 0.000 (3.000) | - | - | - |
| night26 | no: bias, correlation | 43 | 9.246 (3.000) fail | 0.635 (0.700) fail | - (0.600)* | - |
| night30 | yes | 43 | 0.023 (3.000) | - | - | - |
| run | yes | 43 | 0.000 (3.000) | - | - | - |
| hottest | no: correlation | 43 | -0.888 (8.694) | 0.401 (0.700) fail | - (0.600)* | - |

### Mizoram

Record 1981-2025; figures by state (The median district holds 0.54 of one grid cell (about 2846 km²), so the data cannot tell neighbouring districts apart.); 1 GSOD stations; IMD years missing: 0.

| Measure | Passed | Years | Bias (limit) | Correlation (limit) | Hit rate (limit) | Stations (limit) |
|---|---|---|---|---|---|---|
| hot40 | yes | 43 | 0.001 (3.000) | - | - | - |
| night26 | no: bias, correlation | 43 | 4.616 (3.000) fail | -0.027 (0.700) fail | - (0.600)* | - |
| night30 | yes | 43 | 0.065 (3.000) | - | - | - |
| run | yes | 43 | 0.001 (3.000) | - | - | - |
| hottest | no: correlation | 43 | 0.374 (8.540) | 0.207 (0.700) fail | - (0.600)* | - |

### Nagaland

Record 1981-2025; figures by state (The median district holds 0.58 of one grid cell (about 2783 km²), so the data cannot tell neighbouring districts apart.); 0 GSOD stations; IMD years missing: 0.

| Measure | Passed | Years | Bias (limit) | Correlation (limit) | Hit rate (limit) | Stations (limit) |
|---|---|---|---|---|---|---|
| hot40 | yes | 43 | 0.003 (3.000) | - | - | - |
| night26 | no: correlation | 43 | -0.493 (3.000) | -0.162 (0.700) fail | - (0.600)* | - |
| night30 | yes | 43 | 0.026 (3.000) | - | - | - |
| run | yes | 43 | 0.003 (3.000) | - | - | - |
| hottest | no: correlation | 43 | -2.957 (8.992) | 0.622 (0.700) fail | - (0.600)* | - |

### Odisha

Record 1981-2025; figures by district; 12 GSOD stations; IMD years missing: 0.

| Measure | Passed | Years | Bias (limit) | Correlation (limit) | Hit rate (limit) | Stations (limit) |
|---|---|---|---|---|---|---|
| hot40 | yes | 43 | 1.292 (3.000) | 0.923 (0.700) | 0.638 (0.600) | 0.883 (0.500) |
| night26 | yes | 43 | 5.918 (7.762) | 0.755 (0.700) | - (0.600)* | 0.726 (0.500) |
| night30 | yes | 43 | 0.906 (3.000) | - | - | - |
| run | yes | 43 | -0.628 (3.000) | 0.870 (0.700) | - (0.600)* | 0.875 (0.500) |
| hottest | yes | 43 | 0.249 (10.316) | 0.884 (0.700) | - (0.600)* | 0.923 (0.500) |

### Puducherry

Record 1981-2025; figures by state (The median district holds 0.03 of one grid cell (about 3037 km²), so the data cannot tell neighbouring districts apart.); 0 GSOD stations; IMD years missing: 0.

| Measure | Passed | Years | Bias (limit) | Correlation (limit) | Hit rate (limit) | Stations (limit) |
|---|---|---|---|---|---|---|
| hot40 | no: correlation | 43 | 1.557 (3.000) | 0.697 (0.700) fail | - (0.600)* | - |
| night26 | no: correlation | 43 | 11.569 (26.194) | 0.700 (0.700) fail | - (0.600)* | - |
| night30 | yes | 43 | 0.383 (3.000) | - | - | - |
| run | no: correlation | 43 | 0.951 (3.000) | 0.684 (0.700) fail | - (0.600)* | - |
| hottest | no: correlation | 43 | 1.076 (9.808) | 0.535 (0.700) fail | - (0.600)* | - |

### Punjab

Record 1981-2025; figures by state (The median district holds 0.88 of one grid cell (about 2659 km²), so the data cannot tell neighbouring districts apart.); 5 GSOD stations; IMD years missing: 0.

| Measure | Passed | Years | Bias (limit) | Correlation (limit) | Hit rate (limit) | Stations (limit) |
|---|---|---|---|---|---|---|
| hot40 | no: bias, hit-rate | 43 | 5.425 (3.094) fail | 0.892 (0.700) | 0.000 (0.600) fail | - |
| night26 | no: bias, correlation | 43 | 42.141 (7.734) fail | 0.483 (0.700) fail | - (0.600)* | - |
| night30 | no: bias, correlation | 43 | 5.794 (3.000) fail | 0.486 (0.700) fail | - (0.600)* | - |
| run | yes | 43 | 1.416 (3.000) | 0.819 (0.700) | - (0.600)* | - |
| hottest | yes | 43 | 1.752 (10.841) | 0.820 (0.700) | - (0.600)* | - |

### Rajasthan

Record 1981-2025; figures by district; 13 GSOD stations; IMD years missing: 0.

| Measure | Passed | Years | Bias (limit) | Correlation (limit) | Hit rate (limit) | Stations (limit) |
|---|---|---|---|---|---|---|
| hot40 | no: hit-rate | 43 | 2.014 (7.168) | 0.915 (0.700) | 0.185 (0.600) fail | - |
| night26 | no: bias, correlation | 43 | 39.175 (14.073) fail | 0.699 (0.700) fail | - (0.600)* | - |
| night30 | no: bias | 43 | 12.060 (3.000) fail | 0.735 (0.700) | - (0.600)* | - |
| run | yes | 43 | -0.608 (3.914) | 0.865 (0.700) | - (0.600)* | - |
| hottest | yes | 43 | 0.739 (11.136) | 0.890 (0.700) | - (0.600)* | - |

### Sikkim

Record 1981-2025; figures by state (The median sub-district holds 0.16 of one grid cell (about 2747 km²), so the data cannot tell neighbouring sub-districts apart. The median district holds 0.40 of one grid cell (about 2747 km²), so the data cannot tell neighbouring districts apart.); 2 GSOD stations; IMD years missing: 0.

| Measure | Passed | Years | Bias (limit) | Correlation (limit) | Hit rate (limit) | Stations (limit) |
|---|---|---|---|---|---|---|
| hot40 | yes | 43 | 0.000 (3.000) | - | - | - |
| night26 | yes | 43 | -0.069 (3.000) | - | - | - |
| night30 | yes | 43 | 0.000 (3.000) | - | - | - |
| run | yes | 43 | 0.000 (3.000) | - | - | - |
| hottest | no: bias, correlation | 43 | -12.835 (8.392) fail | 0.228 (0.700) fail | - (0.600)* | - |

### Tamil Nadu

Record 1981-2025; figures by district; 21 GSOD stations; IMD years missing: 0.

| Measure | Passed | Years | Bias (limit) | Correlation (limit) | Hit rate (limit) | Stations (limit) |
|---|---|---|---|---|---|---|
| hot40 | no: correlation, hit-rate | 43 | 0.722 (3.000) | 0.678 (0.700) fail | 0.000 (0.600) fail | 0.867 (0.500) |
| night26 | no: bias | 43 | 12.872 (10.169) fail | 0.810 (0.700) | - (0.600)* | 0.810 (0.500) |
| night30 | yes | 43 | 0.194 (3.000) | - | - | - |
| run | yes | 43 | 0.266 (3.000) | 0.720 (0.700) | - (0.600)* | 0.711 (0.500) |
| hottest | no: correlation | 43 | 0.401 (9.533) | 0.438 (0.700) fail | - (0.600)* | 0.539 (0.500) |

### Telangana

Record 1981-2025; figures by district; 5 GSOD stations; IMD years missing: 0.

| Measure | Passed | Years | Bias (limit) | Correlation (limit) | Hit rate (limit) | Stations (limit) |
|---|---|---|---|---|---|---|
| hot40 | yes | 43 | -3.695 (7.391) | 0.720 (0.700) | 0.649 (0.600) | - |
| night26 | no: bias, correlation | 43 | 16.747 (9.424) fail | 0.615 (0.700) fail | - (0.600)* | - |
| night30 | yes | 43 | 2.834 (3.000) | 0.758 (0.700) | - (0.600)* | - |
| run | no: bias | 43 | -4.531 (4.216) fail | 0.772 (0.700) | - (0.600)* | - |
| hottest | yes | 43 | 0.118 (10.838) | 0.747 (0.700) | - (0.600)* | - |

### Tripura

Record 1981-2025; figures by state (The median district holds 0.43 of one grid cell (about 2834 km²), so the data cannot tell neighbouring districts apart.); 2 GSOD stations; IMD years missing: 0.

| Measure | Passed | Years | Bias (limit) | Correlation (limit) | Hit rate (limit) | Stations (limit) |
|---|---|---|---|---|---|---|
| hot40 | yes | 43 | 0.005 (3.000) | - | - | - |
| night26 | no: bias, correlation | 43 | 29.601 (3.000) fail | 0.353 (0.700) fail | - (0.600)* | - |
| night30 | yes | 43 | 0.073 (3.000) | - | - | - |
| run | yes | 43 | 0.005 (3.000) | - | - | - |
| hottest | no: correlation | 43 | 2.439 (8.539) | 0.487 (0.700) fail | - (0.600)* | - |

### Uttar Pradesh

Record 1981-2025; figures by district; 15 GSOD stations; IMD years missing: 0.

| Measure | Passed | Years | Bias (limit) | Correlation (limit) | Hit rate (limit) | Stations (limit) |
|---|---|---|---|---|---|---|
| hot40 | no: hit-rate | 43 | 0.880 (5.320) | 0.930 (0.700) | 0.350 (0.600) fail | 0.941 (0.500) |
| night26 | no: bias, correlation | 43 | 29.742 (12.954) fail | 0.637 (0.700) fail | - (0.600)* | 0.831 (0.500) |
| night30 | no: bias | 43 | 3.993 (3.000) fail | 0.733 (0.700) | - (0.600)* | 0.785 (0.500) |
| run | yes | 43 | -1.057 (3.000) | 0.845 (0.700) | - (0.600)* | 0.704 (0.500) |
| hottest | yes | 43 | 0.756 (10.901) | 0.804 (0.700) | - (0.600)* | 0.841 (0.500) |

### Uttarakhand

Record 1981-2025; figures by district; 4 GSOD stations; IMD years missing: 0.

| Measure | Passed | Years | Bias (limit) | Correlation (limit) | Hit rate (limit) | Stations (limit) |
|---|---|---|---|---|---|---|
| hot40 | yes | 43 | 0.676 (3.000) | - | - | - |
| night26 | no: bias, correlation | 43 | 3.667 (3.000) fail | 0.269 (0.700) fail | - (0.600)* | - |
| night30 | yes | 43 | 0.138 (3.000) | - | - | - |
| run | yes | 43 | 0.323 (3.000) | - | - | - |
| hottest | no: correlation | 43 | -6.562 (9.397) | 0.275 (0.700) fail | - (0.600)* | - |

### West Bengal

Record 1981-2025; figures by district (The median sub-district holds 0.08 of one grid cell (about 2831 km²), so the data cannot tell neighbouring sub-districts apart.); 13 GSOD stations; IMD years missing: 0.

| Measure | Passed | Years | Bias (limit) | Correlation (limit) | Hit rate (limit) | Stations (limit) |
|---|---|---|---|---|---|---|
| hot40 | no: hit-rate | 43 | 2.259 (3.000) | 0.843 (0.700) | 0.092 (0.600) fail | - |
| night26 | no: bias | 43 | 19.612 (15.964) fail | 0.855 (0.700) | - (0.600)* | - |
| night30 | yes | 43 | 0.529 (3.000) | - | - | - |
| run | yes | 43 | 0.806 (3.000) | 0.858 (0.700) | - (0.600)* | - |
| hottest | yes | 43 | 0.923 (9.743) | 0.913 (0.700) | - (0.600)* | - |

\* hit rate not tested for this measure: the day-by-day comparison was kept for days over 40 °C only.
