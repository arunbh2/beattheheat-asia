---
title: "Open data feeds: Sources"
url: https://beattheheat.asia/sources/open-data/
updated: 2026-12-06
licence: CC BY 4.0
---

> Health, work, electricity and sunshine figures for the countries and cities Common Shade covers, and official heat warnings, read on a schedule from open public sources. Each shows where it comes from, when it was fetched and what it misses.

Sources

# Open data feeds

Health, work, electricity and sunshine figures for the countries and cities Common Shade covers, and official heat warnings, read on a schedule from open public sources. Each shows where it comes from, when it was fetched and what it misses.

- Each feed is read from its publisher's free public interface on a schedule; no account or key is used.
- When a fetch fails, the last good copy stays and is marked with the date it was fetched.
- Countries appear in alphabetical order. The figures are national or modelled context, not a measure of heat risk, and they are never ranked.
- Each figure keeps its own year; years differ between countries and are never mixed into one total.

[Heat warnings](#wmo-warnings) · [Health](#who-gho) · [Informal work](#ilostat-informal) · [Electricity, older people and cities](#worldbank) · [Sunshine by city](#nasa-power) · [Open maps by city](#osm-places) · [All sources](https://beattheheat.asia/sources/)

## Official heat warnings in the WMO register

What it misses

Only services that send their warnings to the WMO register appear; many national services in the region publish warnings on their own sites and apps instead. A missing warning here never means no warning was issued.

No heat warning from a service in the region was in force in the register at the last check.

Services in the region with any warning in the register at the last check: Indonesia (id-inatews-id), Thailand (th-tmd-th). Content last changed 5 December 2026.

Source: [World Meteorological Organization, Severe Weather Information Centre (CAP warnings from national services)](https://severeweather.wmo.int/). Licence: WMO Unified Data Policy (Resolution 1, Cg-Ext 2021); each warning stays its issuing service's. Read every six hours; content last changed 5 December 2026. [JSON](https://beattheheat.asia/data/live/wmo-warnings.json)

## Health baselines (WHO Global Health Observatory)

What it misses

National modelled estimates; they say nothing about a city, a district or a group within a country, and are not about heat.

Country | Annual mean fine particulate matter (PM2.5), whole country (µg/m³) | Maternal mortality ratio (per 100,000 live births) | Under-five mortality rate (per 1,000 live births) | Probability of dying between 30 and 70 from the four main noncommunicable diseases (%) |
Bangladesh | 43.9 (range 39.1 to 48.9) (2023) | 115.1 (range 82.2 to 166.6) (2023) | 30.5 (range 28.6 to 33.1) (2024) | 21.7% (range 12% to 34.8%) (2023) |
India | 42.5 (range 40.9 to 43.7) (2023) | 80.5 (range 73 to 87.5) (2023) | 26.6 (range 24.1 to 29.4) (2024) | 22.7% (range 14.5% to 32.9%) (2023) |
Indonesia | 17.4 (range 14.5 to 21.1) (2023) | 140.5 (range 93.4 to 235.1) (2023) | 17.7 (range 14.6 to 21.8) (2024) | 21.3% (range 12.8% to 32.1%) (2023) |
Nepal | 46.7 (range 40.5 to 55.1) (2023) | 142 (range 99.4 to 233.7) (2023) | 33.4 (range 25.2 to 44) (2024) | 18.2% (range 10.3% to 28.9%) (2023) |
Philippines | 16.7 (range 15.6 to 17.9) (2023) | 83.8 (range 64 to 119.3) (2023) | 26.5 (range 19.4 to 36.5) (2024) | 22.9% (range 18.4% to 28.3%) (2023) |
Sri Lanka | 21.2 (range 16.3 to 28.6) (2023) | 18.3 (range 14.9 to 24.7) (2023) | 5.9 (range 4.9 to 7) (2024) | 17.2% (range 12.5% to 23%) (2023) |
Thailand | 25 (range 22.8 to 27.2) (2023) | 34.5 (range 25.9 to 48.7) (2023) | 9 (range 7.9 to 11.5) (2024) | 14.2% (range 9.9% to 19.8%) (2023) |

Source: [World Health Organization, Global Health Observatory OData API](https://www.who.int/data/gho/info/gho-odata-api). Licence: WHO's terms of use for Global Health Observatory data (see the source). Read monthly; content last changed 4 December 2026. [JSON](https://beattheheat.asia/data/live/who-gho.json)

## Informal employment (ILOSTAT, SDG indicator 8.3.1)

What it misses

Share of all employment that is informal, from labour force surveys; years differ by country. It does not show who works outdoors or in heat.

Country | All workers | Women | Men |
Bangladesh | 84% (2024) | 96% (2024) | 78.1% (2024) |
India | 87.2% (2025) | 90.2% (2025) | 85.8% (2025) |
Indonesia | 88.3% (2024) | 89.7% (2024) | 87.3% (2024) |
Nepal | 78.3% (2022) | 83.1% (2022) | 75.6% (2022) |
Philippines | not found | not found | not found |
Sri Lanka | 64.4% (2025) | 58.1% (2025) | 67.6% (2025) |
Thailand | 63.2% (2024) | 62.3% (2024) | 63.9% (2024) |

Source: [International Labour Organization, ILOSTAT](https://ilostat.ilo.org/data/). Licence: CC BY 4.0. Read monthly; content last changed 4 December 2026. [JSON](https://beattheheat.asia/data/live/ilostat-informal.json)

## Electricity, older people and cities (World Bank Open Data)

What it misses

National shares; electricity access says nothing about whether power is reliable or affordable on the hottest days.

Country | Access to electricity (% of population) | Population aged 65 and over (% of population) | Urban population (% of population) |
Bangladesh | 99.5% (2024) | 6.7% (2025) | 33.2% (2025) |
India | 99.9% (2024) | 7.4% (2025) | 35.7% (2025) |
Indonesia | 99.9% (2024) | 7.5% (2025) | 59.4% (2025) |
Nepal | 97.9% (2024) | 6.6% (2025) | 67% (2025) |
Philippines | 94.8% (2024) | 5.7% (2025) | 55.8% (2025) |
Sri Lanka | 100% (2024) | 12.5% (2025) | 20.5% (2025) |
Thailand | 100% (2024) | 16% (2025) | 62.8% (2025) |

Source: [World Bank, World Development Indicators API](https://data.worldbank.org/). Licence: CC BY 4.0. Read monthly; content last changed 4 December 2026. [JSON](https://beattheheat.asia/data/live/worldbank.json)

## Sunshine on a flat surface, by city (NASA POWER)

What it misses

Modelled from satellite data on a grid of about 50 km; it describes the sun's load on a roof, not the heat inside a building.

City | Country | Average daily solar energy reaching a flat surface (kWh/m²/day), yearly average | Sunniest month (average) |
Chattogram | Bangladesh | 4.93 | April (5.96) |
Dhaka | Bangladesh | 4.5 | April (5.5) |
Phnom Penh | Cambodia | 5.22 | April (5.66) |
Ahmedabad | India | 5.53 | May (7.48) |
Bengaluru | India | 5.48 | March (6.61) |
Bhubaneswar | India | 4.84 | April (6.32) |
Chennai | India | 5.22 | April (6.5) |
Delhi | India | 4.89 | May (6.71) |
Hyderabad | India | 5.36 | May (6.68) |
Kolkata | India | 4.57 | April (5.93) |
Mumbai | India | 5.29 | May (7.09) |
Jakarta | Indonesia | 4.83 | September (5.55) |
Surabaya | Indonesia | 5.26 | September (6.25) |
Kathmandu | Nepal | 4.8 | April (6.19) |
Manila | Philippines | 5.1 | April (6.67) |
Quezon City | Philippines | 4.64 | April (6.08) |
Singapore | Singapore | 4.59 | February (5.15) |
Colombo | Sri Lanka | 5.61 | March (6.47) |
Bangkok | Thailand | 5.23 | April (6.06) |
Chiang Mai | Thailand | 4.8 | April (6.02) |
Hanoi | Vietnam | 3.74 | June (4.95) |
Ho Chi Minh City | Vietnam | 5.2 | March (6.16) |

Source: [NASA Langley Research Center, POWER Project (climatology, 2001 to 2020)](https://power.larc.nasa.gov/). Licence: Public domain (US Government work); NASA asks to be acknowledged. Read quarterly; content last changed 4 December 2026. [JSON](https://beattheheat.asia/data/live/nasa-power.json)

## Places tagged in OpenStreetMap, by city

What it misses

Counts what volunteers and local mappers have tagged within 5 km of each city's centre, not what exists: tagging depends on who has mapped a place, so a low count describes the map, not the city. There is no agreed tag for cooling centres, so none are counted, and a tag says nothing about whether a place is open, free, working or reachable. Each city appears on its own page only, never side by side.

Each city's counts are shown on its own page, with what they miss and how to add what is missing; they are not set side by side, because tagging differs from place to place.

- [Ahmedabad](https://beattheheat.asia/cities/ahmedabad/#open-map) (not read yet)
- [Akola](https://beattheheat.asia/cities/akola/#open-map) (not read yet)
- [Bangkok](https://beattheheat.asia/cities/bangkok/#open-map) (not read yet)
- [Bengaluru](https://beattheheat.asia/cities/bengaluru/#open-map) (not read yet)
- [Bhubaneswar](https://beattheheat.asia/cities/bhubaneswar/#open-map) (not read yet)
- [Chattogram](https://beattheheat.asia/cities/chattogram/#open-map) (not read yet)
- [Chennai](https://beattheheat.asia/cities/chennai/#open-map) (not read yet)
- [Chiang Mai](https://beattheheat.asia/cities/chiangmai/#open-map) (not read yet)
- [Colombo](https://beattheheat.asia/cities/colombo/#open-map) (not read yet)
- [Delhi](https://beattheheat.asia/cities/delhi/#open-map) (not read yet)
- [Dhaka](https://beattheheat.asia/cities/dhaka/#open-map) (not read yet)
- [Hanoi](https://beattheheat.asia/cities/hanoi/#open-map) (not read yet)
- [Ho Chi Minh City](https://beattheheat.asia/cities/hochiminh/#open-map) (not read yet)
- [Hyderabad](https://beattheheat.asia/cities/hyderabad/#open-map) (not read yet)
- [Jakarta](https://beattheheat.asia/cities/jakarta/#open-map) (not read yet)
- [Jalgaon](https://beattheheat.asia/cities/jalgaon/#open-map) (not read yet)
- [Kathmandu](https://beattheheat.asia/cities/kathmandu/#open-map) (not read yet)
- [Kolkata](https://beattheheat.asia/cities/kolkata/#open-map) (not read yet)
- [Manila](https://beattheheat.asia/cities/manila/#open-map) (not read yet)
- [Mumbai](https://beattheheat.asia/cities/mumbai/#open-map) (not read yet)
- [Nanded](https://beattheheat.asia/cities/nanded/#open-map) (not read yet)
- [Phnom Penh](https://beattheheat.asia/cities/phnompenh/#open-map) (not read yet)
- [Quezon City](https://beattheheat.asia/cities/quezoncity/#open-map) (not read yet)
- [Singapore](https://beattheheat.asia/cities/singapore/#open-map) (not read yet)
- [Surabaya](https://beattheheat.asia/cities/surabaya/#open-map) (not read yet)

Source: [OpenStreetMap contributors, read through the Overpass API](https://www.openstreetmap.org/copyright). Licence: Open Database Licence (ODbL) 1.0; © OpenStreetMap contributors. Read monthly; content last changed not yet fetched. [JSON](https://beattheheat.asia/data/live/osm-places.json)

---
Human edition: https://beattheheat.asia/sources/open-data/ · Corrections: https://beattheheat.asia/corrections/ · All pages as one file: https://beattheheat.asia/llms-full.txt
