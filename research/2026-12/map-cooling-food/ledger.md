# Evidence ledger

Status: **ships** (every term found by `verify-sources.yml`), **waits** (staged, check pending), **dropped** (with the reason). Batch A is `2026-12-system-lenses`; batch B is `2026-12-map-cooling-food`.

## Consequences
| Id | Words | Evidence | Status |
|---|---|---|---|
| `inefficientac` (energy) | "Cheap, inefficient air conditioners fill homes" | A `cool-2023-unep-clasp-sea-dumping` (74% of 2021 sales low efficiency) | ships |
| `distress` (food) | "Produce sold in distress at harvest" | B `mcf-2025-ijae-wheat-distress` | waits |

## Links
| Link | Evidence | Status |
|---|---|---|
| demand → inefficientac | A `cool-2023-unep-clasp-sea-dumping` | ships |
| inefficientac → power | A `cool-2025-bee-dcs-roadmap` (40-60% of peak), `cool-2025-ieefa-india-peak-power` (9-11 pm), `cool-2026-iecc-berkeley-india-ac` (120 GW by 2030) | ships |
| inefficientac → energypoverty | A `cool-2025-derc-tpddl-dsm` (815 kWh a year saved per 5-star unit) | ships |
| inefficientac → uhi (loop) | B `mcf-2014-asu-ac-night-heat` (more than 1 °C at night, Phoenix; outside Asia, said so) | waits |
| spoilage → distress | B `mcf-2025-ijae-wheat-distress` ("lack of on-farm storage infrastructure"); A `agri-2025-nccd-cold-chain-transition` | waits |
| farmdebt → distress | B ("2.6 percentage points less likely to sell at or above the MSP" when indebted to informal lenders) | waits |
| distress → farmdebt (loop) | B ("significantly lower household income") | waits |
| farmdebt → spoilage | the brief's affordability top-up | **dropped**: no checked source showing indebted growers cannot pay for cooling; the storage gap closes between debt and distress sales instead |

## Cycles
| Id | Path | Status |
|---|---|---|
| `cooling` (lengthened, established) | demand → inefficientac → uhi | waits on inefficientac → uhi |
| `coldgap` "The storage gap" (new, emerging) | farmdebt → distress | waits on batch B |

## Levers
| Id | Edge | Example | Watch for | Status |
|---|---|---|---|---|
| `efficientac` (new; the brief's second edge for `cleancool`) | demand → inefficientac | A ACE (400+ models), DERC, CLASP (8-10 GW) | A EESL: 3,146 ACs beside 23.59 lakh fans | ships |
| `heatseed` (new) | farmdebt → harvests | A IRRI IR173374H; ICRISAT ICCV 92944 | A CIMMYT late-sown wheat; CGIAR Odisha | ships |
| `farmgatecold` (new) | farmdebt → distress | A GIZ Himachal Pradesh; UNEP Mithila and Haryana; B warehousing | A ESMAP emerging and unproven, US$1,240-3,800 | waits on batch B |
| `animalcool` (new) | livestock → hunger | A CRIDA 95% of a normal year | A JVAS buffalo milk composition | ships |
| `coolbydesign` (edge moved) | inefficientac → uhi | unchanged | A Ahmedabad Airlite roof (`src-gl-l3-s13`) | waits on the cycle |

## Routes (STORIES, "A route, not a cycle")
| Id | Path | Status |
|---|---|---|
| `squeeze4` "The household squeeze" | prices → informal; demand → energypoverty; heatstroke → debt; heatstroke → lost; then lost and debt → informal | ships (existing links only) |
| `nightpeak` "From a shop counter to a night-time peak" | demand → inefficientac → power → homes, hsys | ships |
| "From a hot March to a city's prices" | already told by "From field to family" | not added twice |
