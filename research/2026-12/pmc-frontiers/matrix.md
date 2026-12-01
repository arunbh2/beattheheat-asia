# Content and evidence audit, and the update matrix

The PMC and Frontiers targeted evidence scan, first pass (30 November 2026). Read this with `protocol.md` (method), `studies.js` (one record per publication), `screening.json` (every record screened, with a reason) and `gaps.md` (the backlog).

## 1. Audit: page or section, reader, decision, evidence, gap

This audit was written from the code and data, not from the brief: navigation (`data/site/nav.json`), the builders named in CLAUDE.md, and the batches in `data/inbox/`.

| Page or section | Intended reader | Decision it supports | Evidence it used before | Missing or outdated | What changed in this pass |
|---|---|---|---|---|---|
| `/evidence-map/` (cycles, learning agenda) | researchers, funders | Where evidence is strong or thin; what to fund next | EVIDENCE in `data/core`, the weekly review queue, the November gap lenses | Studies did not say what was measured, what kind of result they reported, or how far the result transfers | A reviewed batch of 26 studies. Each shows what was measured, the kind of result and how far it travels. Five open questions advanced or marked as work under way |
| `/home-is-also-the-workplace/` | NGOs, city housing staff, unions | Which home changes to back, for whom in the household | WHO guidance, one worker-organisation study, fan modelling | No measured indoor-heat studies from the region | Indoor sensor evidence (Ahmedabad, Surat, coastal Bangladesh); thermal labour (Madhesh); cooling ownership (421 districts). Gaps panel revised |
| `/care-through-heat/` | health workers, programme managers | How to keep care reachable in a heat wave | WHO guidance, small qualitative studies, maternal guidance | No study on reaching care in heat; no evaluated training | Heatwaves and home births (India); emergency-staff and frontline-worker training (Karachi, Andhra Pradesh); maternal heat studies with mixed results; partner violence. Gaps panel revised |
| `/rest-without-losing-income/` | unions, employers, labour officials | What makes rest usable without losing pay | WHO guidance, an industry report, social protection records | No worker accounts of breaks lost to pay; no tested cooling options | A laboratory cooling trial (garment work); reported output loss (Tamil Nadu); breaks lost to day wages, supervision and care (Nepal, Bangladesh, West Bengal); sanitation workers' access to water. Gaps panel revised |
| `/heat-health-and-equity/` (the route) | all | What has to change before protection becomes usable | taxonomy, pathways | Pathway statuses rest on earlier sources | **Assessed, not changed.** The pathway statuses still hold. The new evidence is linked from the three pages above |
| `/factory-heat/` | employers, buyers, inspectors | Which cooling and rest measures to adopt | factory-heat batch | No randomised evidence | **Assessed, not changed this pass.** The garment trial and roof model are on the Evidence map and the rest page. Wiring them into the factory cards waits for a review of the cards' `use` answers (`gaps.md`, item 5) |
| `/living-knowledge/` | communities, practitioners | Which documented local practices to learn from | 5 waves of checked studies | Few measured outcomes | **Assessed, not changed.** 13 of the studies this scan selected were already its records. No new practice records: the scan found no new documented practice that met its rules |
| `/heat-economy/` (where costs land, tools) | funders, finance staff | Who bears costs, who pays to keep protection running | wave batches A to D | None found by this scan | **Assessed, not changed.** Two scan studies (AC ownership, maternal plans) were already its records |
| `/resources/heat-action-plans/india/` | city and state officials | What plans contain | the HAP archive | No external evaluation cited | **Assessed, not changed.** The Ahmedabad evaluation and the eight-city benchmarking are on the Evidence map (reactive spending) |
| `/cooling-options/` | households, NGOs | Which cooling to choose | cooling records, COOL_FX | Nothing on the trade-off with emissions | **Assessed, not changed.** The AC trade-off and sleep studies are on the Evidence map (global cooling loop, sleepless nights). A card change waits for review |
| `/wet-bulb-wall/`, `/heat-futures/`, `/heat-insurance/` tools | all | Illustration and learning | validated equations, CMIP6 data | None | **Not changed.** No finding changes an equation, an input range or a threshold (protocol, section 15) |
| `/cities/` and `/countries/` pages | officials | Local context | city profiles, batches | City pages do not draw on the Evidence map | **Not changed.** The Ahmedabad and Karachi studies are reachable from the Evidence map. A city link is in `gaps.md` |
| Map levers and `watch` | all | Side effects of levers | lever watch entries | The AC trade-off is not a lever watch | **Not changed.** It is the global cooling loop on the Evidence map, which already carries it |

## 2. Update matrix

| Finding (record) | Evidence limits | Affected record | Reader decision | Change made | Cross-links | Verification |
|---|---|---|---|---|---|---|
| Training changed emergency diagnosis (pf-heat-ed-karachi, -10y) | Before and after, no control; the 10-year study is the same programme | Evidence map: clinic; `/care-through-heat/`; learning question q-clinic-load | Whether to fund staff training before summer | Study, evidence line, advanced step | care page, clinic cycle | 2026-12-pmc-frontiers |
| Frontline workers' knowledge rose (pf-cccp-ap) | Knowledge, not care; no control | same | same | Study, evidence line | same | same |
| Heatwaves and home births (pf-home-births) | Association; place of birth from a survey | Evidence map: clinic; care page; gaps panel | Transport and maternity planning in heat | Study, evidence line, "what we know" line | same | same |
| Maternal heat studies (pf-utci-maternal, pf-thatta-nutrition, pf-pak-lbw) | Associations, mixed results, self-report | Evidence map; care page; q-pregnancy-heat | Antenatal care in heat; nutrition as protection | Studies, evidence lines, advanced step (nutrition) | care page | same |
| Interventions rarely measure health or gender (pf-gender-scoping) | Five studies; English only | care page; `gaps.md` | Evaluation design | Evidence line | equity route | same |
| Garment cooling trial (pf-rmg-crossover) | Laboratory, healthy volunteers | Evidence map: poverty, cooling; rest page | Which cooling to fund in factories | Study, evidence line, gaps panel | factory-heat (pending) | same |
| Roof retrofit model (pf-rmg-roofs-model) | Modelled hours | Evidence map: cooling | Roof retrofits | Study | | same |
| Breaks lost to pay, supervision and care (reused LK records) | Participant accounts | rest page | Paid breaks and targets | Evidence lines, "what we know" line | Living Knowledge records | earlier batches |
| Indoor heat differs from outdoor (pf-gujarat-indoor, src-lk-chakaria-indoor-heat) | Sensors; no health outcome in Gujarat | home page; Evidence map | Where to measure; which homes to prioritise | Evidence lines, gaps panel | | both |
| Cold also kills (pf-india-mds-temp) | National, 2001 to 2013 | Evidence map: invisible deaths | Avoid presenting heat as the only temperature risk | Study | | 2026-12-pmc-frontiers |
| Kidney disease and heat (pf-thai-kidney, pf-ckdu-against) | Self-report; contested cause | Evidence map: poverty; q-kidney-persist | Occupational health priorities | Studies, advanced step that keeps the question open | | same |
| Fire smoke and heat add, not multiply (pf-thai-fire-heat) | One region | Evidence map: fire | Joint warnings | Study | q-joint-alerts (not moved) | same |
| Partner violence with drought and heat (pf-ipv-drought-heat) | Association | care page; q-heat-ipv | Protection services in heat | Evidence line, advanced step | | same |
| AC trade-off (pf-ac-tradeoff, pf-ac-identity, hx-b-ac-india) | Projection; 20 interviews; ownership not use | Evidence map: global, cooling, sleep; home page | Cooling policy | Studies, evidence line | cooling options (pending) | both |
| Sleep cooling without AC (pf-sleep-manikin) | Manikin | Evidence map: sleep | Low-energy night cooling | Study | | same |
| Green space follows wealth (pf-isb-green, pf-ugs-ageing) | Map; interviews | Evidence map: green displacement, dying green | Where to green and who can use it | Studies | | same |
| Plans neglect long-term elements (pf-hap-eight-cities); Ahmedabad evaluation (pf-ahmedabad-hap-eval) | Plans as written; before and after | Evidence map: reactive, invisible | Plan design | Studies | HAP archive (pending) | same |
| Schoolchildren in physical education (pf-bkk-schoolboys) | One school, boys | Evidence map: school | Timing of outdoor lessons | Study | | same |
| Sanitation workers' access to water (pf-nepal-sanitation) | Convenience sample | rest page | Water at work | Evidence line | | same |
| SHAPES trial (pf-shapes-protocol) | Protocol only | q-cooling-package (work under way) | What to watch for | "Under way" entry | | same |

## 3. Sense, decide, act, sustain

| Update | Sense | Decide | Act (and who) | Sustain (who pays and maintains) |
|---|---|---|---|---|
| Staff training | Heat illness is missed at triage | Train before the season | Hospital and district health managers | The studies do not say who funds repeat training; asked in `gaps.md` |
| Home births in heatwaves | Heat may block the journey to care | Plan transport and outreach for heat days | District health and maternity programmes | Not studied |
| Garment cooling | Fans and water help, unevenly | Combine low-energy cooling with rest; check women's strain | Factory owners, with buyers where they set targets | Electricity and maintenance costs not measured |
| Breaks and pay | Advice to rest fails without pay | Pay for breaks; adjust targets | Employers, labour departments | Who carries the lost output is not studied |
| Indoor heat | The street map misses the room | Measure indoors | Housing programmes, researchers | Sensor upkeep not studied |
| AC trade-off | Protection can raise emissions | Pair cooling access with efficiency and passive measures | Energy and housing policy | Electricity bills fall on households |

## 4. Second pass (1 December 2026): update matrix

Each finding has one canonical record: its Evidence map entry (batch `2026-12-pmc-frontiers-2`), plus a dated step on the learning question it moves. Connections beyond what a study measured are labelled Common Shade's reading.

| Finding (record) | Evidence limits | Affected page or record | Reader decision | Change made | Verification |
|---|---|---|---|---|---|
| Power cut in hot weather doubled heat-illness ambulance transports (pf2-tokyo-outage); a blackout in a heat wave more than doubles modelled deaths (pf2-blackout-heat) | One Japanese event; a US model | Evidence map: energy-water; q-outage-heat | Backup power and outage plans for hot spells | Entries and an advanced step | Content check, batch 2 |
| Nursing home residents who lost power had higher odds of death (pf2-nursinghome-power) | One US storm; heat not measured | Evidence map: energy-water; q-power-dependent | Backup power for care homes and people on devices | Entry and step | same |
| Hot-and-polluted days more frequent, burden largest in India (pf2-hot-polluted) | Modelled; no warning tested | Evidence map: clinic; q-joint-alerts | Whether to plan joint alerts | Entry and step | same |
| Long-time residents feel less welcome in greening, gentrifying areas (pf2-green-gent) | No Asian study; small literature | Evidence map: green-displacement; q-green-rents | Pairing greening with tenure protection | Entry and step | same |
| Air conditioning concentrated among richer, urban households; a cooling deficit by 2040 (pf2-ac-deficit); ownership and vulnerability do not line up simply (pf2-ca-ac-svi) | Ownership is not use; author correction noted | Evidence map: energy-poverty; q-cooling-access | Who to target for cooling support | Entries and step | same |
| Used AC market in Metro Manila (pf2-ph-used-ac) | Seller interviews only | Evidence map: cooling | Regulating used appliances without cutting off buyers | Entry; gap 16 | same |
| Heat stress raised men's long-term migration in rural Pakistan; floods did not (pf2-pk-heat-migration) | Data to 2012; men only measured well | Evidence map: displacement; q-heat-moves | Support in places of origin and arrival | Entry and step | same |
| Cool room lowers core temperature, benefit fades on return (pf2-cooling-centre-lab); half of vulnerable areas within walking distance (pf2-cooling-centre-reach) | Laboratory; US geography | Evidence map: displacement; q-cool-refuge-access | Opening hours, transport, homes | Entries and step; gap 14 | same |
| Fewer excess deaths where a programme kept in touch with isolated older people (pf2-rome-isolation) | Ecological; related 2018 paper not counted twice | Evidence map: clinic; q-assisted-access | Funding check-in programmes | Entry and step | same |
| Hanoi: cold linked to more deaths and respiratory admissions than heat; heat linked to more injuries (pf2-hanoi-older, -resp, -injury) | Short or monthly series | Evidence map: invisible, clinic | Balancing heat and cold plans | Entries; gap 13 | same |
| Philippine heat risk mostly from high temperatures, not the extra heat-wave effect (pf2-ph-heatwave-defs) | 2006 to 2010; related papers not counted twice | Evidence map: invisible; q-uncounted | Warning triggers and counting | Entry and step | same |
| Severe diarrhoea deaths higher in hot weeks in Metro Manila (pf2-ph-diarrhoea) | Water and sanitation not measured | Evidence map: poverty; q-child-diarrhoea | Water and rehydration before hot weeks | Entry and step | same |
| Chronic heat stress inside informal homes in Makassar, missed by weather stations (src-lk-makassar-settlements, reused) | Heat, not health | Evidence map: sleep; q-night-recovery | Measuring indoors | Entry and step | Content check, Living Knowledge batch |
| Missing ceilings and conductive roofs matter in Klang Valley homes (pf2-klang-valley); compact built-up areas carry more heat health risk (pf2-metro-hhr) | Self-report; an index, not health | Evidence map: sleep, cooling | Housing and planning priorities | Entries | Content check, batch 2 |
| Refugee settlements highly exposed to heat and, in Bangladesh, extreme rain (pf2-refugee-settlements); children's heat-wave experiences in six cities including Manila (pf2-cyp-heatwaves) | Exposure only; online sample | Evidence map: displacement, school | Including displaced people and children in plans | Entries | same |

**Assessed, not changed:** the equity pages, `/heat-and-disability/`, city pages for Hanoi, Manila and Jakarta, the solutions library, the cool refuge and outage content on the map, and the tools. The findings either repeat what those pages already say with existing sources, or are global evidence that would need local assessment before a page states it. No tool, threshold or equation changed; no health guidance changed.

### Sense, decide, act, sustain (second pass)

| Update | Sense | Decide | Act (and who) | Sustain (who pays and maintains) |
|---|---|---|---|---|
| Outages in heat | A power cut turns cooling into exposure | Plan backup power for care homes, clinics and people on devices | Utilities, care home operators, health departments | Who pays for backup and fuel is not studied |
| Cool refuges | A short cool visit helps only while there | Combine refuges with transport, longer hours and help at home | City heat officers, community groups | Staffing and opening costs not studied |
| Check-in programmes | Isolation adds to heat risk | Fund regular contact with older people living alone | Municipal social services, volunteers | The Rome programme's funding is not analysed |
| Cooling access | Ownership follows income and housing | Target support by need, not by who already owns | Energy and social protection agencies | Running costs fall on households |
