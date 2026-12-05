# Research ecosystem report: what we used, and why the rest waits

Source: "Strengthening Common Shade: The Asian and Global Extreme Heat Research Ecosystem" (37 pages, shared by the owner on
5 December 2026). It profiles 48 research bodies and more than 20 platforms and funders, and proposes six additions.
It is treated as discovery: a lead reaches the site only after the page behind it passes `verify-sources.yml`
(`month: 2026-12-research-ecosystem`). Leaders' names stay out, since the site names no individuals.

## The report's audit of our directory, re-checked against the data (5 December 2026)

The report worked from a 43-row sample of `heat-network.csv`, so most of its "missing" list is out of date.

| Report says | What the data shows | Action |
|---|---|---|
| Header 334 vs menu 367 | Every count on /heat-network/ already reads 367 | None |
| Missing: SFC, SRIHER, IIPH-G, CARBSE/CEPT, NIUA C-Cube, Cooling Singapore, Sydney HHRC, LSHTM, AEEE, CSE, Salata, Duke, La Isla, FAME, Tsinghua | All already listed | None |
| Missing: WWA, MCC Network, Climate Central, IIT Delhi, IIT Kharagpur, IISc, ADPC, Manila Observatory, Prayas, CDRI, Elrha | Not listed | Staged as `add` leads |
| BRAC JPGSPH tagged India | True: the tag came from the domain of a partner's press release | `fix`: Dhaka policy brief, Bangladesh |
| NUS HRPC scoped to Singapore | True: the tag came from its domain | `fix`: the Southeast Asia hub's focus countries, regional |
| Aga Khan University has no place | True | `fix`: the HEAT project page in Karachi, Pakistan |
| (not in the report) ICIMOD tagged India | The tag came from a news site's domain | `fix`: regional, from its own page |

Near-duplicate records found while checking (kept as they are, since content is never deleted without asking):
`brac` and `bracuniversityjamespgran`; `cept` and `ceptuniversity`; `imd` and `indiameteorologicaldepar`;
`pagasa` and `pagasa2`; `icicilombard` and `icicilombardgeneralinsur`.

## Claims in the report that did not hold, or could not be placed

- The report credits the Divecha Centre for Climate Change with the Bengaluru study of 632% built-up growth. The
  study comes from IISc's Centre for Ecological Sciences (energy and wetlands research group). We stage that page instead.
- "ReHAB" (Aga Khan University) did not appear in any source we found; the HEAT project and the Wellcome-funded heat
  adaptation trial in Karachi and Matiari did.
- ICCCAD and the Gobeshona consortium: no page we found shows their heat work. Their only cited source is a document
  on Scribd. Held until a page on their own site shows it.
- The report's figures (attribution ratios, death tolls, GDP shares, insurance enrolment) are not used. Each would
  need its own original source checked before it reaches a page, and several mix study scopes; the report itself warns
  that GDP-loss figures are not comparable across studies.

## The six proposals, as carried out in wave 2 (5 December 2026)

Sources: `research/2026-12/research-ecosystem-2/` (claims.js, gate.js, apply.js), batch `2026-12-research-ecosystem-2`.
12 of 14 claims passed; the two that did not are listed in `dropped-after-check.json` and left out.

1. **Research focus on the heat network.** A "Focus of the work" filter (climate, weather and urban heat; public
   health; work and the body; buildings, cities and cooling; policy and governance), read by keyword from each
   listing's own name and words (`FOCUS` in `heat-network/network-core.js`). Labelled on the page, in the spreadsheet
   and in llms-full.txt as an editorial reading not reviewed record by record; a listing can carry several or none.
2. **Tool Finder.** Four provisional listings (`research/2026-11/heat-tools/additions-research-ecosystem.json`):
   Cooling Singapore's Digital Urban Climate Twin, the IIT Delhi heat vulnerability zoning method, the Climate Shift
   Index and NIUA's Heat Resilient Cities Framework (only the page naming it was checked, and the listing says so).
   Not added: the Sydney heat-risk tools and an occupational heat risk screening tool ("O-HRII"), since no page naming
   them as tools was found.
3. **Heat and ozone.** No new vicious cycle: a cycle needs a path back to heat, and ozone harms health without one.
   Instead the existing "Smoke, smog and ozone" consequence gains a second source (Down To Earth's report of the IIT
   Kharagpur study in npj Clean Air), and IIT Kharagpur joins the heat network. The report's 26,500 figure is not used:
   it counts deaths linked to ozone exposure in a heatwave year, not heat deaths.
4. **Cooling by climate.** A second "Watch for" line on affordable cooling sets two sources that disagree side by
   side: a 2021 modelling study (fans alone would often have worsened heat stress in northern India and Pakistan) and
   a 2024 review (fans do too little above 35 °C, especially for older adults). The solutions library already has a
   dry and humid filter.
5. **Research gaps.** Checked against the learning agenda first: cooling-centre outcomes, surveillance and mental
   health were already there (q-cool-space-after, q-cool-refuge-access, q-uncounted, q-heat-suicide). One question
   added: q-hap-outcomes (health evaluations of heat action plans beyond Ahmedabad). A basis-risk question was not
   added, since its source did not pass the check; the insurance pages already explain basis risk. Domestic research
   capacity is not a study question and is not added.
6. **Funders.** The South Asia initiative was already a Signals record (sig-south-asia-climate-health-desk-2026). The
   Climate and Health Funders Coalition is now one: $300 million announced on 13 November 2025, $225 million reported
   as awarded on 9 November 2026, with how much reaches heat work in the region marked unknown. The $11.5 million figure
   for the South Asia initiative appeared in one outlet only and is not used.

Heat network retries: Prayas passed (with the page's own spelling "air-cooler") and is added; CDRI's page did not
hold the terms and stays out.

## The proposals as first held (kept for the record)

1. A "research focus" facet on the heat network (climate and urban heat, public health, work and physiology, built
   environment and cooling, governance and policy), read from each record's own words.
2. Tool Finder entries: Cooling Singapore's digital urban climate twin, a ward-level heat vulnerability method, the
   Sydney heat-risk tools, an occupational heat risk screening tool, NIUA's Heat Resilient Cities Framework and the
   Climate Shift Index, each through `research/2026-11/heat-tools/apply.js` with provider facts checked.
3. A heat-and-ozone vicious cycle on the map, through the gap-lenses pattern (`audit.js`, `apply.js`).
4. Climate-sorted cooling guidance (hot-dry against hot-humid) on cooling options and solution cards. The fan "Watch
   for" note already covers part of this.
5. Open research gaps: HAP health evaluations beyond Ahmedabad, basis risk in parametric cover, cooling-centre
   outcomes in Asia, domestic research capacity, all-cause and mental-health surveillance; to be checked against the
   existing learning agenda before anything new is written.
6. Funders: the South Asia extreme heat initiative and the Climate and Health Funders Coalition, as Signals or funding
   records, from the funders' own announcements.
