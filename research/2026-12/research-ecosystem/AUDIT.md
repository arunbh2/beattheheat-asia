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

## Proposals held for later batches (each needs checked sources first)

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
