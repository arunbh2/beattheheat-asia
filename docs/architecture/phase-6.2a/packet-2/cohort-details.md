# Cohort details, packet fb109187a6cc9f3f

One section per ready cohort, with its screen group. Members with fingerprints are in `cohort-members.csv`.

## K-001: at_risk → Older persons (1)

- **Screen:** Population groups the record itself names; meets them; decide separately
- **Rule:** the record's `id` field holds "older" or "older people" → `CS-C-000045`
- **Target:** Older persons: Older adults, by the age a source uses. Excludes: Retired workers named only as pensioners..
- **Examples:** Older people
- **Near misses:** disability \| persons with disabilities goes to CS-C-000047 (Persons with disabilities), not here; workers goes to CS-C-000048 (Heat-exposed workers), not here; farmers goes to CS-C-000054 (Smallholder farmers and farm workers), not here
- **Negative controls held back:** none
- **Cohort hash:** `3240f411091d6887`

## K-002: at_risk → Persons with disabilities (1)

- **Screen:** Population groups the record itself names; meets them; decide separately
- **Rule:** the record's `id` field holds "disability" or "persons with disabilities" → `CS-C-000047`
- **Target:** Persons with disabilities: Persons with long-term physical, mental, intellectual or sensory impairments who meet barriers in heat. Excludes: A temporary injury..
- **Examples:** Persons with disabilities or long-term illness
- **Near misses:** older \| older people goes to CS-C-000045 (Older persons), not here; workers goes to CS-C-000048 (Heat-exposed workers), not here; farmers goes to CS-C-000054 (Smallholder farmers and farm workers), not here
- **Negative controls held back:** none
- **Cohort hash:** `757a71f35a130caf`

## K-003: at_risk → Heat-exposed workers (1)

- **Screen:** Population groups the record itself names; meets them; decide separately
- **Rule:** the record's `id` field holds "workers" → `CS-C-000048`
- **Target:** Heat-exposed workers: People whose work places them in heat. Excludes: Residents who are not working..
- **Examples:** Workers in heat-exposed jobs
- **Near misses:** older \| older people goes to CS-C-000045 (Older persons), not here; disability \| persons with disabilities goes to CS-C-000047 (Persons with disabilities), not here; farmers goes to CS-C-000054 (Smallholder farmers and farm workers), not here
- **Negative controls held back:** none
- **Cohort hash:** `a8e50a9d14e5f44d`

## K-004: at_risk → Smallholder farmers and farm workers (1)

- **Screen:** Population groups the record itself names; meets them; decide separately
- **Rule:** the record's `id` field holds "farmers" → `CS-C-000054`
- **Target:** Smallholder farmers and farm workers: People who farm small plots or work on farms for wages. Excludes: Agribusiness owners..
- **Examples:** Smallholder and rainfed farming households
- **Near misses:** older \| older people goes to CS-C-000045 (Older persons), not here; disability \| persons with disabilities goes to CS-C-000047 (Persons with disabilities), not here; workers goes to CS-C-000048 (Heat-exposed workers), not here
- **Negative controls held back:** none
- **Cohort hash:** `89136fda32cb2580`

## K-005: at_risk → Women and gender-excluded groups (1)

- **Screen:** Population groups the record itself names; meets them; decide separately
- **Rule:** the record's `id` field holds "women" → `CS-C-000056`
- **Target:** Women and gender-excluded groups: People whose gender shapes their exposure, their say over protection, or their access to it. Excludes: Sex as a biological variable in a physiology study (keep as stated)..
- **Examples:** Women whose livelihoods are held back by unequal access
- **Near misses:** older \| older people goes to CS-C-000045 (Older persons), not here; disability \| persons with disabilities goes to CS-C-000047 (Persons with disabilities), not here; workers goes to CS-C-000048 (Heat-exposed workers), not here
- **Negative controls held back:** none
- **Cohort hash:** `b239650ff10d2e67`

## K-006: at_risk → Tenants and informal settlement residents (1)

- **Screen:** Population groups the record itself names; held: settlements read as Tenants and informal settlement residents adds tenants, whom the record does not name.
- **Rule:** the record's `id` field holds "settlements" → `CS-C-000057`
- **Target:** Tenants and informal settlement residents: People who rent their home or live without secure title, so cannot easily change the building. Excludes: Owners of a house..
- **Examples:** People in informal settlements
- **Near misses:** older \| older people goes to CS-C-000045 (Older persons), not here; disability \| persons with disabilities goes to CS-C-000047 (Persons with disabilities), not here; workers goes to CS-C-000048 (Heat-exposed workers), not here
- **Negative controls held back:** none
- **Cohort hash:** `cf7fbbe3d3f9f478`

## K-007: at_risk → Coastal setting (1)

- **Screen:** Population groups the record itself names; held: coastal people read as Coastal setting turns a group into a place.
- **Rule:** the record's `id` field holds "coastal" → `CS-C-000223`
- **Target:** Coastal setting: A place on or near a coast, as a source states. Excludes: River delta inland..
- **Examples:** Coastal and riverine communities
- **Near misses:** older \| older people goes to CS-C-000045 (Older persons), not here; disability \| persons with disabilities goes to CS-C-000047 (Persons with disabilities), not here; workers goes to CS-C-000048 (Heat-exposed workers), not here
- **Negative controls held back:** none
- **Cohort hash:** `2faee5e3a4dd08cc`

## K-008: at_risk → Rural setting (1)

- **Screen:** Population groups the record itself names; held: remote read as Rural setting: remote is not rural.
- **Rule:** the record's `id` field holds "remote" → `CS-C-000226`
- **Target:** Rural setting: Villages and countryside. Excludes: Towns..
- **Examples:** People in remote or poorly served settlements
- **Near misses:** older \| older people goes to CS-C-000045 (Older persons), not here; disability \| persons with disabilities goes to CS-C-000047 (Persons with disabilities), not here; workers goes to CS-C-000048 (Heat-exposed workers), not here
- **Negative controls held back:** none
- **Cohort hash:** `e804249a352a962b`

## K-009: businesses → Built-environment measure (10)

- **Screen:** What a business says it sells; meets the conditions
- **Rule:** the record's `segment` field holds "passive-buildings" → `CS-C-000111`
- **Target:** Built-environment measure: Changes to buildings, roofs, streets and public spaces. Excludes: Equipment you plug in..
- **Examples:** Environmental Design Solutions; GreenJams; Greentech Knowledge Solutions
- **Near misses:** cool-roofs goes to CS-C-000113 (Cool roof), not here; evaporative-cooling goes to CS-C-000115 (Cooling equipment), not here; personal-cooling goes to CS-C-000115 (Cooling equipment), not here
- **Negative controls held back:** none
- **Cohort hash:** `32faf8e8b3dd7a1e`

## K-010: businesses → Cool roof (13)

- **Screen:** What a business says it sells; meets the conditions
- **Rule:** the record's `segment` field holds "cool-roofs" → `CS-C-000113`
- **Target:** Cool roof: A roof that reflects sunlight and releases heat, often by a light coating. Excludes: Roof insulation; green roofs..
- **Examples:** AkzoNobel / Dulux - Singapore roof line; Asian Paints - SmartCare roof line; Berger Paints India - Roof Kool & Seal
- **Near misses:** passive-buildings goes to CS-C-000111 (Built-environment measure), not here; evaporative-cooling goes to CS-C-000115 (Cooling equipment), not here; personal-cooling goes to CS-C-000115 (Cooling equipment), not here
- **Negative controls held back:** none
- **Cohort hash:** `8118ec26faad5659`

## K-011: businesses → Cooling equipment (15)

- **Screen:** What a business says it sells; meets the conditions
- **Rule:** the record's `segment` field holds "evaporative-cooling" → `CS-C-000115`
- **Target:** Cooling equipment: Devices that move or cool air. Excludes: Building design..
- **Examples:** Ambiator; CoolAnt / Ant Studio; Cosmos - air coolers
- **Near misses:** passive-buildings goes to CS-C-000111 (Built-environment measure), not here; cool-roofs goes to CS-C-000113 (Cool roof), not here; efficient-fans goes to CS-C-000116 (Fan), not here
- **Negative controls held back:** none
- **Cohort hash:** `d027a08d238eb447`

## K-012: businesses → Cooling equipment (8)

- **Screen:** What a business says it sells; meets the conditions
- **Rule:** the record's `segment` field holds "personal-cooling" → `CS-C-000115`
- **Target:** Cooling equipment: Devices that move or cool air. Excludes: Building design..
- **Examples:** Coolcore; EZCooldown; Glacier Tek - cooling vests
- **Near misses:** passive-buildings goes to CS-C-000111 (Built-environment measure), not here; cool-roofs goes to CS-C-000113 (Cool roof), not here; efficient-fans goes to CS-C-000116 (Fan), not here
- **Negative controls held back:** none
- **Cohort hash:** `844c240063ea8045`

## K-013: businesses → Fan (22)

- **Screen:** What a business says it sells; meets the conditions
- **Rule:** the record's `segment` field holds "efficient-fans" → `CS-C-000116`
- **Target:** Fan: A device that moves air. Excludes: Evaporative coolers..
- **Examples:** Abans - fans, air coolers and air conditioning; Arashi - fans; Atomberg Technologies - fans
- **Near misses:** passive-buildings goes to CS-C-000111 (Built-environment measure), not here; cool-roofs goes to CS-C-000113 (Cool roof), not here; evaporative-cooling goes to CS-C-000115 (Cooling equipment), not here
- **Negative controls held back:** none
- **Cohort hash:** `28903eff96333ba6`

## K-014: businesses → Air conditioning and mechanical cooling (6)

- **Screen:** What a business says it sells; meets the conditions
- **Rule:** the record's `segment` field holds "district-cooling" → `CS-C-000117`
- **Target:** Air conditioning and mechanical cooling: Compressor-based cooling that removes heat from indoor air. Excludes: Fans; evaporative coolers..
- **Examples:** ENGIE South East Asia - cooling services; Kaer; Kirloskar Chillers
- **Near misses:** passive-buildings goes to CS-C-000111 (Built-environment measure), not here; cool-roofs goes to CS-C-000113 (Cool roof), not here; evaporative-cooling goes to CS-C-000115 (Cooling equipment), not here
- **Negative controls held back:** none
- **Cohort hash:** `f0c21cc4547eb9f3`

## K-015: businesses → Air conditioning and mechanical cooling (37)

- **Screen:** What a business says it sells; meets the conditions
- **Rule:** the record's `segment` field holds "efficient-ac" → `CS-C-000117`
- **Target:** Air conditioning and mechanical cooling: Compressor-based cooling that removes heat from indoor air. Excludes: Fans; evaporative coolers..
- **Examples:** Acson Malaysia; Blue Frontier; Blue Star
- **Near misses:** passive-buildings goes to CS-C-000111 (Built-environment measure), not here; cool-roofs goes to CS-C-000113 (Cool roof), not here; evaporative-cooling goes to CS-C-000115 (Cooling equipment), not here
- **Negative controls held back:** none
- **Cohort hash:** `c260d92077c44f43`

## K-016: businesses → Information and warning (6)

- **Screen:** What a business says it sells; meets the conditions
- **Rule:** the record's `segment` field holds "heat-data-warnings" → `CS-C-000121`
- **Target:** Information and warning: Telling people about heat and what to do, in time. Excludes: Funding triggered by a warning (finance)..
- **Examples:** Ambee; Climate X; Jupiter Intelligence
- **Near misses:** passive-buildings goes to CS-C-000111 (Built-environment measure), not here; cool-roofs goes to CS-C-000113 (Cool roof), not here; evaporative-cooling goes to CS-C-000115 (Cooling equipment), not here
- **Negative controls held back:** none
- **Cohort hash:** `5efe6501499a503c`

## K-017: businesses → Insurance (9)

- **Screen:** Financial instruments and products named by the record; meets them; decide separately
- **Rule:** the record's `segment` field holds "heat-insurance" → `CS-C-000159`
- **Target:** Insurance: A contract that pays for defined losses in return for a premium. Excludes: Savings; relief..
- **Examples:** Arbol; AXA Climate - parametric heat-risk solutions; Bajaj Allianz - weather-based crop insurance
- **Near misses:** passive-buildings goes to CS-C-000111 (Built-environment measure), not here; cool-roofs goes to CS-C-000113 (Cool roof), not here; evaporative-cooling goes to CS-C-000115 (Cooling equipment), not here
- **Negative controls held back:** none
- **Cohort hash:** `486d36c690f99fa0`

## K-018: businesses → Agricultural heat measure (3)

- **Screen:** What a business says it sells; meets the conditions
- **Rule:** the record's `segment` field holds "heat-resilient-agriculture" → `CS-C-000231`
- **Target:** Agricultural heat measure: A farm, livestock or food-chain measure that limits heat damage to crops, animals, produce or the people handling them. Excludes: Shade for farm workers alone (shade structure, with farm setting)..
- **Examples:** Mahyco; Netafim - greenhouse cooling; Rivulis - greenhouse foggers
- **Near misses:** passive-buildings goes to CS-C-000111 (Built-environment measure), not here; cool-roofs goes to CS-C-000113 (Cool roof), not here; evaporative-cooling goes to CS-C-000115 (Cooling equipment), not here
- **Negative controls held back:** none
- **Cohort hash:** `3828269cf9a751ad`

## K-025: city_ecosystem_activities → Concept (3)

- **Screen:** Stage and status of a commitment, product or activity; held: A decision on status terms, which date and source each status carries, and when a status goes stale.
- **Rule:** the record's `status` field holds "proposed" → `CS-C-000209`
- **Target:** Concept: An idea described but not yet designed. Excludes: A design..
- **Examples:** #OpenOurParks: parks as cool places in the day; Cool roof pilots in public buildings and slums; Calls for a heat action plan
- **Near misses:** announced goes to CS-C-000210 (Announced), not here
- **Negative controls held back:** none
- **Cohort hash:** `d510d804e973d675`

## K-026: city_ecosystem_activities → Announced (16)

- **Screen:** Stage and status of a commitment, product or activity; held: A decision on status terms, which date and source each status carries, and when a status goes stale.
- **Rule:** the record's `status` field holds "announced" → `CS-C-000210`
- **Target:** Announced: Said in public by those responsible. A weak signal on its own. Excludes: Formal adoption..
- **Examples:** Heat health action plan, to be developed; 2026 heat management plan and four-level warning; First budget for a ward climate plan: Begur
- **Near misses:** proposed goes to CS-C-000209 (Concept), not here
- **Negative controls held back:** none
- **Cohort hash:** `ef3af714a6a1267c`

## K-027: consequences → Electricity supply (7)

- **Screen:** Systems and sectors a record touches; held: A decision that "relates to" is meant, and either a broader energy term or energy left unmapped.
- **Rule:** the record's `sys` field holds "energy" → `CS-C-000085`
- **Target:** Electricity supply: Generation, grids and distribution that power cooling and services. Excludes: A household's ability to pay (energy poverty)..
- **Examples:** Cold chains break; Cooling demand peaks; Emissions from cooling rise
- **Near misses:** water goes to CS-C-000086 (Water services), not here; health goes to CS-C-000087 (Health services), not here; education goes to CS-C-000088 (Education), not here
- **Negative controls held back:** none
- **Cohort hash:** `54d8c301084d7b6c`

## K-028: consequences → Electricity supply (2)

- **Screen:** Systems and sectors a record touches; held: A decision that "relates to" is meant, and either a broader energy term or energy left unmapped.
- **Rule:** the record's `sys` field holds "energy" or "power" → `CS-C-000085`
- **Target:** Electricity supply: Generation, grids and distribution that power cooling and services. Excludes: A household's ability to pay (energy poverty)..
- **Examples:** Power cuts and grid stress; Power plants cut output
- **Near misses:** water goes to CS-C-000086 (Water services), not here; health goes to CS-C-000087 (Health services), not here; education goes to CS-C-000088 (Education), not here
- **Negative controls held back:** none
- **Cohort hash:** `c140dae12ccb0cc6`

## K-029: consequences → Water services (8)

- **Screen:** Systems and sectors a record touches; held: A decision that "relates to" is meant, and either a broader energy term or energy left unmapped.
- **Rule:** the record's `sys` field holds "water" → `CS-C-000086`
- **Target:** Water services: Water supply, sanitation and drainage systems. Excludes: One household's access (T05)..
- **Examples:** Competition for water; Longer trips to fetch water; Groundwater over-pumped
- **Near misses:** energy goes to CS-C-000085 (Electricity supply), not here; energy \| power goes to CS-C-000085 (Electricity supply), not here; health goes to CS-C-000087 (Health services), not here
- **Negative controls held back:** none
- **Cohort hash:** `3b902c561a1b48ca`

## K-030: consequences → Health services (13)

- **Screen:** Systems and sectors a record touches; held: A decision that "relates to" is meant, and either a broader energy term or energy left unmapped.
- **Rule:** the record's `sys` field holds "health" → `CS-C-000087`
- **Target:** Health services: The system of facilities, staff and supplies that care for people. Excludes: A single clinic building (setting)..
- **Examples:** Diarrhoea in young children; Heat deaths; Heatstroke and heat exhaustion
- **Near misses:** energy goes to CS-C-000085 (Electricity supply), not here; energy \| power goes to CS-C-000085 (Electricity supply), not here; water goes to CS-C-000086 (Water services), not here
- **Negative controls held back:** none
- **Cohort hash:** `adbc925fd7c00f7c`

## K-031: consequences → Education (4)

- **Screen:** Systems and sectors a record touches; held: A decision that "relates to" is meant, and either a broader energy term or energy left unmapped.
- **Rule:** the record's `sys` field holds "education" → `CS-C-000088`
- **Target:** Education: Schools, childcare and their calendars, staff and buildings as a system. Excludes: One classroom (setting)..
- **Examples:** Children pulled out of school; Learning suffers in hot classrooms; Schools close in heatwaves
- **Near misses:** energy goes to CS-C-000085 (Electricity supply), not here; energy \| power goes to CS-C-000085 (Electricity supply), not here; water goes to CS-C-000086 (Water services), not here
- **Negative controls held back:** none
- **Cohort hash:** `5230fc78efd49ef2`

## K-032: consequences → Food system (10)

- **Screen:** Systems and sectors a record touches; held: A decision that "relates to" is meant, and either a broader energy term or energy left unmapped.
- **Rule:** the record's `sys` field holds "food" → `CS-C-000089`
- **Target:** Food system: Growing, storing, moving and selling food. Excludes: One farm (setting)..
- **Examples:** Harvests sold in distress; Farmers fall into debt; Farmwork hours lost
- **Near misses:** energy goes to CS-C-000085 (Electricity supply), not here; energy \| power goes to CS-C-000085 (Electricity supply), not here; water goes to CS-C-000086 (Water services), not here
- **Negative controls held back:** none
- **Cohort hash:** `943ee96dc9285015`

## K-033: consequences → Work and household economy (10)

- **Screen:** Systems and sectors a record touches; held: A decision that "relates to" is meant, and either a broader energy term or energy left unmapped.
- **Rule:** the record's `sys` field holds "work" → `CS-C-000090`
- **Target:** Work and household economy: Jobs, earnings and household budgets as a system that heat strains. Excludes: A firm's balance sheet (finance entity)..
- **Examples:** Migrant workers abroad; Small businesses close; Customers stay home
- **Near misses:** energy goes to CS-C-000085 (Electricity supply), not here; energy \| power goes to CS-C-000085 (Electricity supply), not here; water goes to CS-C-000086 (Water services), not here
- **Negative controls held back:** none
- **Cohort hash:** `dd1080729afd14bf`

## K-034: consequences → Governance and public finance (9)

- **Screen:** Systems and sectors a record touches; held: A decision that "relates to" is meant, and either a broader energy term or energy left unmapped.
- **Rule:** the record's `sys` field holds "gov" → `CS-C-000091`
- **Target:** Governance and public finance: How public bodies plan, budget, coordinate and account for heat action. Excludes: One named city government (entity)..
- **Examples:** Public budgets strained; Borrowing costs rise; Public services disrupted
- **Near misses:** energy goes to CS-C-000085 (Electricity supply), not here; energy \| power goes to CS-C-000085 (Electricity supply), not here; water goes to CS-C-000086 (Water services), not here
- **Negative controls held back:** none
- **Cohort hash:** `b809281d8a04012e`

## K-035: cool_places → Dwelling (1)

- **Screen:** Described settings: where a record says it applies; meets the conditions
- **Rule:** the record's `id` field holds "homes" → `CS-C-000030`
- **Target:** Dwelling: A home where people sleep, rest and care for others. Excludes: A home used mainly as a workshop (home-based workplace, also tagged)..
- **Examples:** Homes
- **Near misses:** work goes to CS-C-000032 (Workplace), not here; markets goes to CS-C-000034 (Market or vending area), not here; schools goes to CS-C-000040 (School and childcare), not here
- **Negative controls held back:** none
- **Cohort hash:** `ba83bf9ee46e2339`

## K-036: cool_places → Workplace (1)

- **Screen:** Described settings: where a record says it applies; meets the conditions
- **Rule:** the record's `id` field holds "work" → `CS-C-000032`
- **Target:** Workplace: Any place where people work, paid or unpaid. Excludes: Travel to work (transit)..
- **Examples:** Outdoor work
- **Near misses:** homes goes to CS-C-000030 (Dwelling), not here; markets goes to CS-C-000034 (Market or vending area), not here; schools goes to CS-C-000040 (School and childcare), not here
- **Negative controls held back:** none
- **Cohort hash:** `e06a53a00b6f687f`

## K-037: cool_places → Market or vending area (1)

- **Screen:** Described settings: where a record says it applies; meets the conditions
- **Rule:** the record's `id` field holds "markets" → `CS-C-000034`
- **Target:** Market or vending area: A place where goods are sold in the open or under light cover, whoever owns it. Excludes: Who manages the market (a governance attribute of an entity)..
- **Examples:** Markets and street vending
- **Near misses:** homes goes to CS-C-000030 (Dwelling), not here; work goes to CS-C-000032 (Workplace), not here; schools goes to CS-C-000040 (School and childcare), not here
- **Negative controls held back:** none
- **Cohort hash:** `2f1b5f151ebb3b8e`

## K-038: cool_places → School and childcare (1)

- **Screen:** Described settings: where a record says it applies; meets the conditions
- **Rule:** the record's `id` field holds "schools" → `CS-C-000040`
- **Target:** School and childcare: Places where children learn or are cared for. Excludes: Universities (a workplace and learning place for adults)..
- **Examples:** Schools and childcare
- **Near misses:** homes goes to CS-C-000030 (Dwelling), not here; work goes to CS-C-000032 (Workplace), not here; markets goes to CS-C-000034 (Market or vending area), not here
- **Negative controls held back:** none
- **Cohort hash:** `cf9522293fcf2206`

## K-039: cool_places → Transit stop and waiting area (1)

- **Screen:** Described settings: where a record says it applies; meets the conditions
- **Rule:** the record's `id` field holds "waiting" → `CS-C-000042`
- **Target:** Transit stop and waiting area: Places where people wait for or ride public transport. Excludes: The roads themselves (street)..
- **Examples:** Bus stops and queues
- **Near misses:** homes goes to CS-C-000030 (Dwelling), not here; work goes to CS-C-000032 (Workplace), not here; markets goes to CS-C-000034 (Market or vending area), not here
- **Negative controls held back:** none
- **Cohort hash:** `85d3ae8b39bb98b3`

## K-040: equity_people → Home-based workplace (1)

- **Screen:** Population groups the record itself names; held: p-homebased read as Home-based workplace turns a group into a place; K-046 (Home-based workers) is the exact reading.
- **Rule:** the record's `id` field holds "p-homebased" → `CS-C-000033`
- **Target:** Home-based workplace: A dwelling where paid work is also done, such as stitching or food processing. Excludes: A home with no paid work..
- **Examples:** Home-based workers
- **Near misses:** children \| newborns \| p-children goes to CS-C-000044 (Children), not here; older people \| p-older goes to CS-C-000045 (Older persons), not here; p-pregnancy goes to CS-C-000046 (Pregnant and postpartum women), not here
- **Negative controls held back:** none
- **Cohort hash:** `81d581621ffd0a28`

## K-041: equity_people → Children (1)

- **Screen:** Population groups the record itself names; meets them; decide separately
- **Rule:** the record's `id` field holds "children" or "newborns" or "p-children" → `CS-C-000044`
- **Target:** Children: Newborns, infants and children. Excludes: Students over 18..
- **Examples:** Newborns and children
- **Near misses:** p-homebased goes to CS-C-000033 (Home-based workplace), not here; older people \| p-older goes to CS-C-000045 (Older persons), not here; p-pregnancy goes to CS-C-000046 (Pregnant and postpartum women), not here
- **Negative controls held back:** none
- **Cohort hash:** `445eed06a1256c4f`

## K-042: equity_people → Older persons (1)

- **Screen:** Population groups the record itself names; meets them; decide separately
- **Rule:** the record's `id` field holds "older people" or "p-older" → `CS-C-000045`
- **Target:** Older persons: Older adults, by the age a source uses. Excludes: Retired workers named only as pensioners..
- **Examples:** Older people
- **Near misses:** p-homebased goes to CS-C-000033 (Home-based workplace), not here; children \| newborns \| p-children goes to CS-C-000044 (Children), not here; p-pregnancy goes to CS-C-000046 (Pregnant and postpartum women), not here
- **Negative controls held back:** none
- **Cohort hash:** `fa86f7a4972fbcae`

## K-043: equity_people → Pregnant and postpartum women (1)

- **Screen:** Population groups the record itself names; meets them; decide separately
- **Rule:** the record's `id` field holds "p-pregnancy" → `CS-C-000046`
- **Target:** Pregnant and postpartum women: People who are pregnant, have recently given birth or are breastfeeding. Excludes: Mothers of older children (carers)..
- **Examples:** Pregnant and postpartum people
- **Near misses:** p-homebased goes to CS-C-000033 (Home-based workplace), not here; children \| newborns \| p-children goes to CS-C-000044 (Children), not here; older people \| p-older goes to CS-C-000045 (Older persons), not here
- **Negative controls held back:** none
- **Cohort hash:** `87adb03fc0a0359d`

## K-044: equity_people → Persons with disabilities (1)

- **Screen:** Population groups the record itself names; meets them; decide separately
- **Rule:** the record's `id` field holds "p-disability" → `CS-C-000047`
- **Target:** Persons with disabilities: Persons with long-term physical, mental, intellectual or sensory impairments who meet barriers in heat. Excludes: A temporary injury..
- **Examples:** Disabled people
- **Near misses:** p-homebased goes to CS-C-000033 (Home-based workplace), not here; children \| newborns \| p-children goes to CS-C-000044 (Children), not here; older people \| p-older goes to CS-C-000045 (Older persons), not here
- **Negative controls held back:** none
- **Cohort hash:** `fcbdec47c5985939`

## K-045: equity_people → Informal workers (1)

- **Screen:** Population groups the record itself names; meets them; decide separately
- **Rule:** the record's `id` field holds "p-informal" → `CS-C-000050`
- **Target:** Informal workers: People working without the social protection or legal coverage that formal employment usually brings, including contract and piece-rate work. Excludes: Formal employees; self-employed professionals..
- **Examples:** Informal, contract and piece-rate workers
- **Near misses:** p-homebased goes to CS-C-000033 (Home-based workplace), not here; children \| newborns \| p-children goes to CS-C-000044 (Children), not here; older people \| p-older goes to CS-C-000045 (Older persons), not here
- **Negative controls held back:** none
- **Cohort hash:** `2c6d3e6ab29bb62e`

## K-046: equity_people → Home-based workers (1)

- **Screen:** Population groups the record itself names; meets them; decide separately
- **Rule:** the record's `id` field holds "home-based workers" or "p-homebased" → `CS-C-000052`
- **Target:** Home-based workers: People doing paid work in their own homes. Excludes: Unpaid household work (carers)..
- **Examples:** Home-based workers
- **Near misses:** p-homebased goes to CS-C-000033 (Home-based workplace), not here; children \| newborns \| p-children goes to CS-C-000044 (Children), not here; older people \| p-older goes to CS-C-000045 (Older persons), not here
- **Negative controls held back:** none
- **Cohort hash:** `8d1a62b2ff575bf0`

## K-047: equity_people → Migrant workers (1)

- **Screen:** Population groups the record itself names; meets them; decide separately
- **Rule:** the record's `id` field holds "migrant workers" or "p-migrant" → `CS-C-000053`
- **Target:** Migrant workers: People working away from their home district or country. Excludes: People displaced by disaster (a different circumstance)..
- **Examples:** Migrant workers
- **Near misses:** p-homebased goes to CS-C-000033 (Home-based workplace), not here; children \| newborns \| p-children goes to CS-C-000044 (Children), not here; older people \| p-older goes to CS-C-000045 (Older persons), not here
- **Negative controls held back:** none
- **Cohort hash:** `c6c179e36ff284c7`

## K-048: equity_people → Carers (1)

- **Screen:** Population groups the record itself names; meets them; decide separately
- **Rule:** the record's `id` field holds "caregivers" or "p-carers" → `CS-C-000055`
- **Target:** Carers: People who look after children, older persons, persons with disabilities or the sick, paid or unpaid. Excludes: Health workers in a facility (workers)..
- **Examples:** Paid and unpaid caregivers
- **Near misses:** p-homebased goes to CS-C-000033 (Home-based workplace), not here; children \| newborns \| p-children goes to CS-C-000044 (Children), not here; older people \| p-older goes to CS-C-000045 (Older persons), not here
- **Negative controls held back:** none
- **Cohort hash:** `5a525d3d2257368e`

## K-049: equity_people → Women and gender-excluded groups (1)

- **Screen:** Population groups the record itself names; meets them; decide separately
- **Rule:** the record's `id` field holds "p-gender" → `CS-C-000056`
- **Target:** Women and gender-excluded groups: People whose gender shapes their exposure, their say over protection, or their access to it. Excludes: Sex as a biological variable in a physiology study (keep as stated)..
- **Examples:** People facing gender-related exclusion
- **Near misses:** p-homebased goes to CS-C-000033 (Home-based workplace), not here; children \| newborns \| p-children goes to CS-C-000044 (Children), not here; older people \| p-older goes to CS-C-000045 (Older persons), not here
- **Negative controls held back:** none
- **Cohort hash:** `d973db152479d106`

## K-050: equity_people → Tenants and informal settlement residents (1)

- **Screen:** Population groups the record itself names; meets them; decide separately
- **Rule:** the record's `id` field holds "p-tenants" → `CS-C-000057`
- **Target:** Tenants and informal settlement residents: People who rent their home or live without secure title, so cannot easily change the building. Excludes: Owners of a house..
- **Examples:** Tenants
- **Near misses:** p-homebased goes to CS-C-000033 (Home-based workplace), not here; children \| newborns \| p-children goes to CS-C-000044 (Children), not here; older people \| p-older goes to CS-C-000045 (Older persons), not here
- **Negative controls held back:** none
- **Cohort hash:** `bc96914834034528`

## K-051: equity_provisions → Household water insecurity (1)

- **Screen:** Equity provisions read as conditions or outcomes; held: Provision terms, or an exact reading per provision; or hold.
- **Rule:** the record's `id` field holds "v-sanitation" → `CS-C-000060`
- **Target:** Household water insecurity: Not enough safe water for drinking, washing and cooling at home or work. Excludes: Area-wide water reliability (T16)..
- **Examples:** Water, sanitation and privacy
- **Near misses:** v-tenure goes to CS-C-000061 (Insecure tenure), not here; v-earnings goes to CS-C-000063 (Income insecurity), not here; v-access goes to CS-C-000064 (Restricted mobility), not here
- **Negative controls held back:** none
- **Cohort hash:** `3fdd3ec5c85fb163`

## K-052: equity_provisions → Insecure tenure (1)

- **Screen:** Equity provisions read as conditions or outcomes; held: Provision terms, or an exact reading per provision; or hold.
- **Rule:** the record's `id` field holds "v-tenure" → `CS-C-000061`
- **Target:** Insecure tenure: No secure right to stay in or alter a home or workplace. Excludes: Ownership with no money to improve (income)..
- **Examples:** Tenant protections
- **Near misses:** v-sanitation goes to CS-C-000060 (Household water insecurity), not here; v-earnings goes to CS-C-000063 (Income insecurity), not here; v-access goes to CS-C-000064 (Restricted mobility), not here
- **Negative controls held back:** none
- **Cohort hash:** `caf00e0fb3797edd`

## K-053: equity_provisions → Income insecurity (1)

- **Screen:** Equity provisions read as conditions or outcomes; held: Provision terms, or an exact reading per provision; or hold.
- **Rule:** the record's `id` field holds "v-earnings" → `CS-C-000063`
- **Target:** Income insecurity: Earnings that stop when people protect themselves, so rest or shelter costs money. Excludes: Low income alone without a link to heat behaviour..
- **Examples:** Earnings protection
- **Near misses:** v-sanitation goes to CS-C-000060 (Household water insecurity), not here; v-tenure goes to CS-C-000061 (Insecure tenure), not here; v-access goes to CS-C-000064 (Restricted mobility), not here
- **Negative controls held back:** none
- **Cohort hash:** `54dfbabdfdb1f456`

## K-054: equity_provisions → Restricted mobility (1)

- **Screen:** Equity provisions read as conditions or outcomes; held: Provision terms, or an exact reading per provision; or hold.
- **Rule:** the record's `id` field holds "v-access" → `CS-C-000064`
- **Target:** Restricted mobility: Difficulty reaching cooler places, water or care because of disability, illness, distance, cost or social rules. Excludes: Choice to stay at home with good cooling..
- **Examples:** Accessible services and cooling
- **Near misses:** v-sanitation goes to CS-C-000060 (Household water insecurity), not here; v-tenure goes to CS-C-000061 (Insecure tenure), not here; v-earnings goes to CS-C-000063 (Income insecurity), not here
- **Negative controls held back:** none
- **Cohort hash:** `02943b7bccaf67b1`

## K-055: equity_provisions → Limited decision authority (1)

- **Screen:** Equity provisions read as conditions or outcomes; held: Provision terms, or an exact reading per provision; or hold.
- **Rule:** the record's `id` field holds "v-participation" → `CS-C-000065`
- **Target:** Limited decision authority: Little say over work hours, household spending, building changes or plans that set exposure. Excludes: A decision taken freely..
- **Examples:** Participation in decisions
- **Near misses:** v-sanitation goes to CS-C-000060 (Household water insecurity), not here; v-tenure goes to CS-C-000061 (Insecure tenure), not here; v-earnings goes to CS-C-000063 (Income insecurity), not here
- **Negative controls held back:** none
- **Cohort hash:** `30c02097550dd62a`

## K-056: equity_provisions → Insecure work (1)

- **Screen:** Equity provisions read as conditions or outcomes; held: Provision terms, or an exact reading per provision; or hold.
- **Rule:** the record's `id` field holds "v-workrest" → `CS-C-000068`
- **Target:** Insecure work: Work without contracts, rest rights or a safe way to raise concerns about heat. Excludes: Income insecurity for the self-employed (income)..
- **Examples:** Work-rest coverage
- **Near misses:** v-sanitation goes to CS-C-000060 (Household water insecurity), not here; v-tenure goes to CS-C-000061 (Insecure tenure), not here; v-earnings goes to CS-C-000063 (Income insecurity), not here
- **Negative controls held back:** none
- **Cohort hash:** `bef84a464173f6ce`

## K-057: equity_provisions → Stabilise income (1)

- **Screen:** Equity provisions read as conditions or outcomes; held: Provision terms, or an exact reading per provision; or hold.
- **Rule:** the record's `id` field holds "v-earnings" → `CS-C-000106`
- **Target:** Stabilise income: Keeping income steady so that protecting oneself does not cost a day's pay. Excludes: Cutting exposure..
- **Examples:** Earnings protection
- **Near misses:** v-sanitation goes to CS-C-000060 (Household water insecurity), not here; v-tenure goes to CS-C-000061 (Insecure tenure), not here; v-earnings goes to CS-C-000063 (Income insecurity), not here
- **Negative controls held back:** none
- **Cohort hash:** `1236b2449650155d`

## K-058: equity_provisions → Income continuity (1)

- **Screen:** Equity provisions read as conditions or outcomes; held: Provision terms, or an exact reading per provision; or hold.
- **Rule:** the record's `id` field holds "v-earnings" → `CS-C-000201`
- **Target:** Income continuity: Earnings that continue through heat. Excludes: Thermal outcomes..
- **Examples:** Earnings protection
- **Near misses:** v-sanitation goes to CS-C-000060 (Household water insecurity), not here; v-tenure goes to CS-C-000061 (Insecure tenure), not here; v-earnings goes to CS-C-000063 (Income insecurity), not here
- **Negative controls held back:** none
- **Cohort hash:** `a888caeb0d141c41`

## K-059: equity_provisions → Reduced care burden (1)

- **Screen:** Equity provisions read as conditions or outcomes; held: Provision terms, or an exact reading per provision; or hold.
- **Rule:** the record's `id` field holds "v-care" → `CS-C-000204`
- **Target:** Reduced care burden: Less added care work during heat. Excludes: General time savings..
- **Examples:** Care-service continuity
- **Near misses:** v-sanitation goes to CS-C-000060 (Household water insecurity), not here; v-tenure goes to CS-C-000061 (Insecure tenure), not here; v-earnings goes to CS-C-000063 (Income insecurity), not here
- **Negative controls held back:** none
- **Cohort hash:** `e296ce88b7f7a04a`

## K-060: equity_provisions → Decision-making agency (1)

- **Screen:** Equity provisions read as conditions or outcomes; held: Provision terms, or an exact reading per provision; or hold.
- **Rule:** the record's `id` field holds "v-participation" → `CS-C-000206`
- **Target:** Decision-making agency: People affected have a say over decisions on their protection. Excludes: Being consulted without influence..
- **Examples:** Participation in decisions
- **Near misses:** v-sanitation goes to CS-C-000060 (Household water insecurity), not here; v-tenure goes to CS-C-000061 (Insecure tenure), not here; v-earnings goes to CS-C-000063 (Income insecurity), not here
- **Negative controls held back:** none
- **Cohort hash:** `81fda61329a42cb4`

## K-061: equity_provisions → Equitable access (1)

- **Screen:** Equity provisions read as conditions or outcomes; held: Provision terms, or an exact reading per provision; or hold.
- **Rule:** the record's `id` field holds "v-access" → `CS-C-000207`
- **Target:** Equitable access: Protection reaches the people who need it, including those often left out. Excludes: Total numbers reached..
- **Examples:** Accessible services and cooling
- **Near misses:** v-sanitation goes to CS-C-000060 (Household water insecurity), not here; v-tenure goes to CS-C-000061 (Insecure tenure), not here; v-earnings goes to CS-C-000063 (Income insecurity), not here
- **Negative controls held back:** none
- **Cohort hash:** `272fe8497bb5f8ee`

## K-062: equity_provisions → Institutionalised (1)

- **Screen:** Equity provisions read as conditions or outcomes; held: Provision terms, or an exact reading per provision; or hold.
- **Rule:** the record's `id` field holds "v-funding" → `CS-C-000216`
- **Target:** Institutionalised: Built into budgets, rules or routine so it continues without project funding. Excludes: Repeated pilots..
- **Examples:** Operational funding
- **Near misses:** v-sanitation goes to CS-C-000060 (Household water insecurity), not here; v-tenure goes to CS-C-000061 (Insecure tenure), not here; v-earnings goes to CS-C-000063 (Income insecurity), not here
- **Negative controls held back:** none
- **Cohort hash:** `375b236b0df174c9`

## K-063: evidence_studies → Field measurement and observation (19)

- **Screen:** How a finding was produced; meets the conditions
- **Rule:** the record's `review.result_kind` field holds "measured result" → `CS-C-000187`
- **Target:** Field measurement and observation: Measurements or observations taken on the ground in the setting. Excludes: Models..
- **Examples:** Did high frequency phone surveys during the COVID-19 pandemic include disability questions?; Implementing a climate-resilient and inclusive WASH guidance in Indonesia: A mixed-methods case study; A cross-sectional study characterizing the prevalence of utility service outages across demographic characteristics and 
- **Near misses:** modelled result goes to CS-C-000188 (Simulation modelling), not here
- **Negative controls held back:** none
- **Cohort hash:** `8a6a35823c7e7c94`

## K-064: evidence_studies → Simulation modelling (14)

- **Screen:** Observed, modelled: distinctions the vocabulary would lose; held: A term for reported observation, kept apart from measurement, and a reading of each modelled record's method; or hold.
- **Rule:** the record's `review.result_kind` field holds "modelled result" → `CS-C-000188`
- **Target:** Simulation modelling: Estimating conditions with a physical model rather than measuring them. Excludes: Measurements; economic models..
- **Examples:** How Extreme Heat is Impacting India: Assessing District-level Heat Risk; New Global Platform Maps Urban Heat Risks Block by Block, and Shows Cities How to Cool Them; How Madhya Pradesh can tackle rising heat
- **Near misses:** measured result goes to CS-C-000187 (Field measurement and observation), not here
- **Negative controls held back:** none
- **Cohort hash:** `68fe56e5d788c629`

## K-065: funding_organisations → Funder (38)

- **Screen:** Roles and institutional descriptions; held: Each role read against an action, with its source; or the role terms read as descriptions only.
- **Rule:** every record of the funding_organisations collection → `CS-C-000145`
- **Target:** Funder: An external body that provides money for an action. Excludes: The budget holder..
- **Examples:** Asian Development Bank; Adaptation Fund; Amaravati Capital Region Development Authority (APCRDA)
- **Near misses:** none in this field
- **Negative controls held back:** none
- **Cohort hash:** `04403366acd90e77`

## K-066: funding_programmes → Grant (27)

- **Screen:** Financial instruments and products named by the record; meets them; decide separately
- **Rule:** the record's `instruments` field holds "grant" → `CS-C-000155`
- **Target:** Grant: Money given without repayment. Excludes: Procurement contracts; prizes (record separately)..
- **Examples:** Asia Climate Solutions design grant; Community Resilience Partnership Program Trust Fund; Adaptation Fund locally led adaptation (single-country grants)
- **Near misses:** equity goes to CS-C-000158 (Equity investment), not here
- **Negative controls held back:** none
- **Cohort hash:** `f6e282facdf91f64`

## K-067: funding_programmes → Equity investment (1)

- **Screen:** Financial instruments and products named by the record; meets them; decide separately
- **Rule:** the record's `instruments` field holds "equity" → `CS-C-000158`
- **Target:** Equity investment: Money invested for a share of ownership. Excludes: Loans..
- **Examples:** GCF funding through accredited entities
- **Near misses:** grant goes to CS-C-000155 (Grant), not here
- **Negative controls held back:** none
- **Cohort hash:** `8f0f9bfb70f1761a`

## K-068: glossary → Heatwave (1)

- **Screen:** Defined terms whose glossary entry is the term itself; meets the conditions
- **Rule:** the record's `id` field holds "heatwave" → `CS-C-000002`
- **Target:** Heatwave: A spell of unusually hot weather lasting at least two to three days with a noticeable effect on people, measured against local thresholds rather than one universal number. Excludes: One hot day; a long hot season that is normal for the place; a declared warning (an event record)..
- **Examples:** Heatwave
- **Near misses:** hotnights goes to CS-C-000003 (Hot night), not here; wetbulb goes to CS-C-000004 (Humid heat), not here; uhi \| urban heat island goes to CS-C-000008 (Urban heat island), not here
- **Negative controls held back:** none
- **Cohort hash:** `b8f241e3ffc1d1e3`

## K-069: glossary → Hot night (1)

- **Screen:** Defined terms whose glossary entry is the term itself; meets the conditions
- **Rule:** the record's `id` field holds "hotnights" → `CS-C-000003`
- **Target:** Hot night: A night when the air does not cool enough for bodies and rooms to recover from the day's heat. Excludes: The night minimum temperature as a number (a measure, T02)..
- **Examples:** Hot nights
- **Near misses:** heatwave goes to CS-C-000002 (Heatwave), not here; wetbulb goes to CS-C-000004 (Humid heat), not here; uhi \| urban heat island goes to CS-C-000008 (Urban heat island), not here
- **Negative controls held back:** none
- **Cohort hash:** `372fbf3c6e77432d`

## K-070: glossary → Humid heat (1)

- **Screen:** Defined terms whose glossary entry is the term itself; held: wetbulb is a measure; Humid heat is a hazard. K-080 (Wet-bulb temperature) carries the exact reading.
- **Rule:** the record's `id` field holds "wetbulb" → `CS-C-000004`
- **Target:** Humid heat: Heat combined with high humidity, which limits how well sweat can cool the body. Excludes: Dry heat; a humidity reading on its own..
- **Examples:** Wet-bulb temperature
- **Near misses:** heatwave goes to CS-C-000002 (Heatwave), not here; hotnights goes to CS-C-000003 (Hot night), not here; uhi \| urban heat island goes to CS-C-000008 (Urban heat island), not here
- **Negative controls held back:** none
- **Cohort hash:** `ac6f3568cc0ab28f`

## K-071: glossary → Urban heat island (1)

- **Screen:** Defined terms whose glossary entry is the term itself; meets the conditions
- **Rule:** the record's `id` field holds "uhi" or "urban heat island" → `CS-C-000008`
- **Target:** Urban heat island: The way built-up areas stay hotter than their surroundings, especially at night, because surfaces store heat and green cover is scarce. Excludes: A hot spot seen in a land surface temperature map (a measure, T02); a heatwave..
- **Examples:** Urban heat island
- **Near misses:** heatwave goes to CS-C-000002 (Heatwave), not here; hotnights goes to CS-C-000003 (Hot night), not here; wetbulb goes to CS-C-000004 (Humid heat), not here
- **Negative controls held back:** none
- **Cohort hash:** `49b6d1da9b24dbc9`

## K-072: glossary → Indoor overheating (1)

- **Screen:** Defined terms whose glossary entry is the term itself; meets the conditions
- **Rule:** the record's `id` field holds "homeheat" → `CS-C-000009`
- **Target:** Indoor overheating: Rooms that become hotter than the air outside or stay hot long after it cools, because of the building, its roof and its use. Excludes: Outdoor heat; process heat from machines (unless the concern is the room as a whole)..
- **Examples:** When home is hotter than outside
- **Near misses:** heatwave goes to CS-C-000002 (Heatwave), not here; hotnights goes to CS-C-000003 (Hot night), not here; wetbulb goes to CS-C-000004 (Humid heat), not here
- **Negative controls held back:** none
- **Cohort hash:** `11be9645b8482020`

## K-073: glossary → Radiant heat load (1)

- **Screen:** Defined terms whose glossary entry is the term itself; held: mrt is a measure; Radiant heat load is a hazard. K-078 (Mean radiant temperature) carries the exact reading.
- **Rule:** the record's `id` field holds "mrt" → `CS-C-000010`
- **Target:** Radiant heat load: Heat received from the sun and from hot surfaces such as roofs, walls and paving, on top of the air temperature. Excludes: Air temperature alone; furnace heat (process heat)..
- **Examples:** Mean radiant temperature
- **Near misses:** heatwave goes to CS-C-000002 (Heatwave), not here; hotnights goes to CS-C-000003 (Hot night), not here; wetbulb goes to CS-C-000004 (Humid heat), not here
- **Negative controls held back:** none
- **Cohort hash:** `a19365b80785f002`

## K-074: glossary → Heat during power outage (1)

- **Screen:** Defined terms whose glossary entry is the term itself; meets the conditions
- **Rule:** the record's `id` field holds "gridheat" → `CS-C-000011`
- **Target:** Heat during power outage: Extreme heat at a time when electricity fails, so fans, cooling, water pumps and cold storage stop. Excludes: A power cut in mild weather; low electricity access as a household condition (T05)..
- **Examples:** Power grids in a heatwave
- **Near misses:** heatwave goes to CS-C-000002 (Heatwave), not here; hotnights goes to CS-C-000003 (Hot night), not here; wetbulb goes to CS-C-000004 (Humid heat), not here
- **Negative controls held back:** none
- **Cohort hash:** `846693eeef69d6b5`

## K-075: glossary → Air temperature (1)

- **Screen:** Defined terms whose glossary entry is the term itself; meets the conditions
- **Rule:** the record's `id` field holds "air temperature" or "airtemp" → `CS-C-000014`
- **Target:** Air temperature: The temperature of the air, measured in shade at a standard height. Excludes: Land surface temperature; how hot it feels (an index)..
- **Examples:** Air temperature
- **Near misses:** heatwave goes to CS-C-000002 (Heatwave), not here; hotnights goes to CS-C-000003 (Hot night), not here; wetbulb goes to CS-C-000004 (Humid heat), not here
- **Negative controls held back:** none
- **Cohort hash:** `a659706646e7bae2`

## K-076: glossary → Departure from normal temperature (1)

- **Screen:** Defined terms whose glossary entry is the term itself; held: heatwave read as Departure from normal temperature is one definition among several; K-068 (Heatwave) is the exact reading.
- **Rule:** the record's `id` field holds "heatwave" → `CS-C-000017`
- **Target:** Departure from normal temperature: How far a temperature is above the long-term normal for that place and date. Excludes: An absolute threshold such as a fixed number of degrees..
- **Examples:** Heatwave
- **Near misses:** heatwave goes to CS-C-000002 (Heatwave), not here; hotnights goes to CS-C-000003 (Hot night), not here; wetbulb goes to CS-C-000004 (Humid heat), not here
- **Negative controls held back:** none
- **Cohort hash:** `c3aaa34c0a3c42de`

## K-077: glossary → Land surface temperature (1)

- **Screen:** Defined terms whose glossary entry is the term itself; meets the conditions
- **Rule:** the record's `id` field holds "land surface temperature" or "lst" or "surface temperature" → `CS-C-000018`
- **Target:** Land surface temperature: The temperature of the ground, roofs and other surfaces, usually estimated from satellite images. Excludes: Air temperature; what people feel..
- **Examples:** Land surface temperature (LST)
- **Near misses:** heatwave goes to CS-C-000002 (Heatwave), not here; hotnights goes to CS-C-000003 (Hot night), not here; wetbulb goes to CS-C-000004 (Humid heat), not here
- **Negative controls held back:** none
- **Cohort hash:** `0c0b9c9b33834fc5`

## K-078: glossary → Mean radiant temperature (1)

- **Screen:** Defined terms whose glossary entry is the term itself; meets the conditions
- **Rule:** the record's `id` field holds "mean radiant temperature" or "mrt" → `CS-C-000019`
- **Target:** Mean radiant temperature: A single temperature summarising the heat a person receives from the sun and surrounding surfaces. Excludes: Air temperature; surface temperature of one material..
- **Examples:** Mean radiant temperature
- **Near misses:** heatwave goes to CS-C-000002 (Heatwave), not here; hotnights goes to CS-C-000003 (Hot night), not here; wetbulb goes to CS-C-000004 (Humid heat), not here
- **Negative controls held back:** none
- **Cohort hash:** `d76a6d91e23df9d7`

## K-079: glossary → Heat stress index (1)

- **Screen:** Defined terms whose glossary entry is the term itself; meets the conditions
- **Rule:** the record's `id` field holds "heatstress" → `CS-C-000021`
- **Target:** Heat stress index: A combined measure of how hot conditions are for the body, joining temperature with humidity, sun, wind or work. Excludes: A single variable; a warning level..
- **Examples:** Heat stress
- **Near misses:** heatwave goes to CS-C-000002 (Heatwave), not here; hotnights goes to CS-C-000003 (Hot night), not here; wetbulb goes to CS-C-000004 (Humid heat), not here
- **Negative controls held back:** none
- **Cohort hash:** `aa8d5839e38b09d9`

## K-080: glossary → Wet-bulb temperature (1)

- **Screen:** Defined terms whose glossary entry is the term itself; meets the conditions
- **Rule:** the record's `id` field holds "wet-bulb temperature" or "wetbulb" → `CS-C-000022`
- **Target:** Wet-bulb temperature: The lowest temperature air can reach by evaporating water into it; it rises with both heat and humidity. Excludes: WBGT, which also includes sun and wind..
- **Examples:** Wet-bulb temperature
- **Near misses:** heatwave goes to CS-C-000002 (Heatwave), not here; hotnights goes to CS-C-000003 (Hot night), not here; wetbulb goes to CS-C-000004 (Humid heat), not here
- **Negative controls held back:** none
- **Cohort hash:** `4d69f269e86f7896`

## K-081: glossary → Wet bulb globe temperature (WBGT) (1)

- **Screen:** Defined terms whose glossary entry is the term itself; meets the conditions
- **Rule:** the record's `id` field holds "wbgt" → `CS-C-000023`
- **Target:** Wet bulb globe temperature (WBGT): A workplace heat stress index that combines humidity, air temperature, sun and wind, set out in an international standard. Excludes: Wet-bulb temperature alone; the heat index..
- **Examples:** WBGT (wet-bulb globe temperature)
- **Near misses:** heatwave goes to CS-C-000002 (Heatwave), not here; hotnights goes to CS-C-000003 (Hot night), not here; wetbulb goes to CS-C-000004 (Humid heat), not here
- **Negative controls held back:** none
- **Cohort hash:** `28166d77fc8925ee`

## K-082: glossary → Heat index (1)

- **Screen:** Defined terms whose glossary entry is the term itself; meets the conditions
- **Rule:** the record's `id` field holds "heat index" or "heatindex" → `CS-C-000025`
- **Target:** Heat index: A measure of how hot it feels in the shade, calculated from air temperature and relative humidity. Excludes: A heat warning level; WBGT..
- **Examples:** Heat index
- **Near misses:** heatwave goes to CS-C-000002 (Heatwave), not here; hotnights goes to CS-C-000003 (Hot night), not here; wetbulb goes to CS-C-000004 (Humid heat), not here
- **Negative controls held back:** none
- **Cohort hash:** `b76168a1a29ef803`

## K-084: glossary → Kitchen and cooking space (1)

- **Screen:** Defined terms whose glossary entry is the term itself; meets the conditions
- **Rule:** the record's `id` field holds "kitchenheat" → `CS-C-000031`
- **Target:** Kitchen and cooking space: A space where food is cooked, where stoves add heat to the weather. Excludes: A whole dwelling without a cooking concern..
- **Examples:** Kitchen heat
- **Near misses:** heatwave goes to CS-C-000002 (Heatwave), not here; hotnights goes to CS-C-000003 (Hot night), not here; wetbulb goes to CS-C-000004 (Humid heat), not here
- **Negative controls held back:** none
- **Cohort hash:** `04cf83e8622db039`

## K-085: glossary → Heat-sensitive health condition (1)

- **Screen:** Defined terms whose glossary entry is the term itself; meets the conditions
- **Rule:** the record's `id` field holds "kidneyheat" → `CS-C-000069`
- **Target:** Heat-sensitive health condition: A health condition or treatment that reduces the body's ability to cope with heat. Named for planning only; never personal medical advice. Excludes: Medical advice about a person..
- **Examples:** Heat, kidneys and the heart
- **Near misses:** heatwave goes to CS-C-000002 (Heatwave), not here; hotnights goes to CS-C-000003 (Hot night), not here; wetbulb goes to CS-C-000004 (Humid heat), not here
- **Negative controls held back:** none
- **Cohort hash:** `c466da2ab8316f1a`

## K-086: glossary → Heat-related illness (1)

- **Screen:** Defined terms whose glossary entry is the term itself; meets the conditions
- **Rule:** the record's `id` field holds "heatstroke" → `CS-C-000071`
- **Target:** Heat-related illness: Illness caused or worsened by heat, from heat rash and exhaustion to heatstroke and worsened chronic disease. Excludes: Death (its own concept)..
- **Examples:** Heatstroke
- **Near misses:** heatwave goes to CS-C-000002 (Heatwave), not here; hotnights goes to CS-C-000003 (Hot night), not here; wetbulb goes to CS-C-000004 (Humid heat), not here
- **Negative controls held back:** none
- **Cohort hash:** `dbe45df0a7f73e80`

## K-087: glossary → Heat-related illness (1)

- **Screen:** Defined terms whose glossary entry is the term itself; meets the conditions
- **Rule:** the record's `id` field holds "heatexhaustion" → `CS-C-000071`
- **Target:** Heat-related illness: Illness caused or worsened by heat, from heat rash and exhaustion to heatstroke and worsened chronic disease. Excludes: Death (its own concept)..
- **Examples:** Heat exhaustion
- **Near misses:** heatwave goes to CS-C-000002 (Heatwave), not here; hotnights goes to CS-C-000003 (Hot night), not here; wetbulb goes to CS-C-000004 (Humid heat), not here
- **Negative controls held back:** none
- **Cohort hash:** `7f9886c2f63bb88c`

## K-088: glossary → Heat-related death (1)

- **Screen:** Defined terms whose glossary entry is the term itself; meets the conditions
- **Rule:** the record's `id` field holds "excess deaths" or "excessdeaths" → `CS-C-000072`
- **Target:** Heat-related death: Deaths caused or brought forward by heat, including those not recorded as heat deaths. Excludes: Illness without death..
- **Examples:** Excess deaths
- **Near misses:** heatwave goes to CS-C-000002 (Heatwave), not here; hotnights goes to CS-C-000003 (Hot night), not here; wetbulb goes to CS-C-000004 (Humid heat), not here
- **Negative controls held back:** none
- **Cohort hash:** `d88fc78c8101c823`

## K-089: glossary → Mental health effects (1)

- **Screen:** Defined terms whose glossary entry is the term itself; meets the conditions
- **Rule:** the record's `id` field holds "mindheat" → `CS-C-000073`
- **Target:** Mental health effects: Effects of heat on mood, mental illness, distress and behaviour. Excludes: Sleep loss alone (its own concept)..
- **Examples:** Heat and the mind
- **Near misses:** heatwave goes to CS-C-000002 (Heatwave), not here; hotnights goes to CS-C-000003 (Hot night), not here; wetbulb goes to CS-C-000004 (Humid heat), not here
- **Negative controls held back:** none
- **Cohort hash:** `c51e2e0876c1cc2a`

## K-090: glossary → Sleep disruption (1)

- **Screen:** Defined terms whose glossary entry is the term itself; meets the conditions
- **Rule:** the record's `id` field holds "sleepheat" → `CS-C-000074`
- **Target:** Sleep disruption: Lost or poor sleep because nights and rooms stay hot. Excludes: Insomnia unrelated to heat..
- **Examples:** Sleep in the heat
- **Near misses:** heatwave goes to CS-C-000002 (Heatwave), not here; hotnights goes to CS-C-000003 (Hot night), not here; wetbulb goes to CS-C-000004 (Humid heat), not here
- **Negative controls held back:** none
- **Cohort hash:** `5977cf58e146a5dc`

## K-091: glossary → Learning disruption (1)

- **Screen:** Defined terms whose glossary entry is the term itself; meets the conditions
- **Rule:** the record's `id` field holds "learningloss" → `CS-C-000077`
- **Target:** Learning disruption: Lost or poorer learning because of heat: closures, absence or classrooms too hot to concentrate. Excludes: Closures for other reasons..
- **Examples:** Heat and learning
- **Near misses:** heatwave goes to CS-C-000002 (Heatwave), not here; hotnights goes to CS-C-000003 (Hot night), not here; wetbulb goes to CS-C-000004 (Humid heat), not here
- **Negative controls held back:** none
- **Cohort hash:** `ab21a61ff006b225`

## K-092: glossary → Service interruption (1)

- **Screen:** Defined terms whose glossary entry is the term itself; held: telecomheat read as Service interruption infers an effect of heat on a service.
- **Rule:** the record's `id` field holds "telecomheat" → `CS-C-000081`
- **Target:** Service interruption: Essential services failing or slowing in heat: power, water, health, transport, telecoms. Excludes: Planned maintenance..
- **Examples:** When phones go quiet
- **Near misses:** heatwave goes to CS-C-000002 (Heatwave), not here; hotnights goes to CS-C-000003 (Hot night), not here; wetbulb goes to CS-C-000004 (Humid heat), not here
- **Negative controls held back:** none
- **Cohort hash:** `ac0c05e3fb47ee32`

## K-093: glossary → Service interruption (1)

- **Screen:** Defined terms whose glossary entry is the term itself; held: gridheat read as Service interruption infers an effect; K-074 (Heat during power outage) is the exact reading.
- **Rule:** the record's `id` field holds "gridheat" → `CS-C-000081`
- **Target:** Service interruption: Essential services failing or slowing in heat: power, water, health, transport, telecoms. Excludes: Planned maintenance..
- **Examples:** Power grids in a heatwave
- **Near misses:** heatwave goes to CS-C-000002 (Heatwave), not here; hotnights goes to CS-C-000003 (Hot night), not here; wetbulb goes to CS-C-000004 (Humid heat), not here
- **Negative controls held back:** none
- **Cohort hash:** `bc68f02359324b1f`

## K-094: glossary → Electricity supply (1)

- **Screen:** Defined terms whose glossary entry is the term itself; held: peakdemand read as Electricity supply: demand is not supply.
- **Rule:** the record's `id` field holds "peakdemand" or "power" → `CS-C-000085`
- **Target:** Electricity supply: Generation, grids and distribution that power cooling and services. Excludes: A household's ability to pay (energy poverty)..
- **Examples:** Peak power demand
- **Near misses:** heatwave goes to CS-C-000002 (Heatwave), not here; hotnights goes to CS-C-000003 (Hot night), not here; wetbulb goes to CS-C-000004 (Humid heat), not here
- **Negative controls held back:** none
- **Cohort hash:** `1af099d75c319b67`

## K-095: glossary → Heat feedback loop (1)

- **Screen:** Defined terms whose glossary entry is the term itself; meets the conditions
- **Rule:** the record's `id` field holds "vicious cycle" or "viciouscycle" → `CS-C-000092`
- **Target:** Heat feedback loop: A cycle where heat causes a response that later makes heat or harm worse. A reading of mechanisms, each with sources, not a demonstrated causal chain. Excludes: A one-way effect..
- **Examples:** Vicious cycle
- **Near misses:** heatwave goes to CS-C-000002 (Heatwave), not here; hotnights goes to CS-C-000003 (Hot night), not here; wetbulb goes to CS-C-000004 (Humid heat), not here
- **Negative controls held back:** none
- **Cohort hash:** `897755980c6fe876`

## K-096: glossary → Reduce internal heat gains (1)

- **Screen:** Defined terms whose glossary entry is the term itself; held: kitchenheat read as Reduce internal heat gains infers a mechanism; K-084 (Kitchen and cooking space) is the exact reading.
- **Rule:** the record's `id` field holds "kitchenheat" → `CS-C-000100`
- **Target:** Reduce internal heat gains: Cutting heat produced inside a space by stoves, machines, lights or crowding. Excludes: Outdoor shade..
- **Examples:** Kitchen heat
- **Near misses:** heatwave goes to CS-C-000002 (Heatwave), not here; hotnights goes to CS-C-000003 (Hot night), not here; wetbulb goes to CS-C-000004 (Humid heat), not here
- **Negative controls held back:** none
- **Cohort hash:** `24d39a6c04da2b6e`

## K-097: glossary → Support body recovery (1)

- **Screen:** Defined terms whose glossary entry is the term itself; held: workrest read as Support body recovery infers what rest does.
- **Rule:** the record's `id` field holds "workrest" → `CS-C-000102`
- **Target:** Support body recovery: Helping bodies recover through rest, water, cooler places and sleep. Excludes: Avoiding the heat in the first place (shorten exposure)..
- **Examples:** Work–rest cycle
- **Near misses:** heatwave goes to CS-C-000002 (Heatwave), not here; hotnights goes to CS-C-000003 (Hot night), not here; wetbulb goes to CS-C-000004 (Humid heat), not here
- **Negative controls held back:** none
- **Cohort hash:** `f702252d849ea8ee`

## K-098: glossary → Enable early action (1)

- **Screen:** Defined terms whose glossary entry is the term itself; held: ews read as Enable early action infers what a warning achieves; K-106 (Information and warning) is the exact reading.
- **Rule:** the record's `id` field holds "ews" → `CS-C-000104`
- **Target:** Enable early action: Giving people and institutions warning and resources in time to act before harm. Excludes: Acting after harm (response)..
- **Examples:** Early warning system
- **Near misses:** heatwave goes to CS-C-000002 (Heatwave), not here; hotnights goes to CS-C-000003 (Hot night), not here; wetbulb goes to CS-C-000004 (Humid heat), not here
- **Negative controls held back:** none
- **Cohort hash:** `849f2d9c1b2b6b94`

## K-099: glossary → Transfer residual risk (1)

- **Screen:** Defined terms whose glossary entry is the term itself; held: riskcarrier read as Transfer residual risk is a function, not the entry; K-114 (Risk carrier) is the exact reading.
- **Rule:** the record's `id` field holds "riskcarrier" → `CS-C-000107`
- **Target:** Transfer residual risk: Moving the financial cost of losses that remain to another party, such as an insurer. It pays for loss; it does not reduce exposure. Excludes: Physical protection; savings..
- **Examples:** Risk carrier
- **Near misses:** heatwave goes to CS-C-000002 (Heatwave), not here; hotnights goes to CS-C-000003 (Hot night), not here; wetbulb goes to CS-C-000004 (Humid heat), not here
- **Negative controls held back:** none
- **Cohort hash:** `f3cb4680f0b3f028`

## K-100: glossary → Nature-based measure (1)

- **Screen:** Defined terms whose glossary entry is the term itself; meets the conditions
- **Rule:** the record's `id` field holds "nbs" → `CS-C-000109`
- **Target:** Nature-based measure: Using plants, soil and water to cool places. Excludes: Grey infrastructure..
- **Examples:** Nature-based solutions
- **Near misses:** heatwave goes to CS-C-000002 (Heatwave), not here; hotnights goes to CS-C-000003 (Hot night), not here; wetbulb goes to CS-C-000004 (Humid heat), not here
- **Negative controls held back:** none
- **Cohort hash:** `d8a57246588109c5`

## K-101: glossary → Urban trees and green cover (1)

- **Screen:** Defined terms whose glossary entry is the term itself; meets the conditions
- **Rule:** the record's `id` field holds "urbantrees" → `CS-C-000110`
- **Target:** Urban trees and green cover: Trees, parks and planted areas in towns. Excludes: Farm trees (agroforestry, related)..
- **Examples:** City trees under heat
- **Near misses:** heatwave goes to CS-C-000002 (Heatwave), not here; hotnights goes to CS-C-000003 (Hot night), not here; wetbulb goes to CS-C-000004 (Humid heat), not here
- **Negative controls held back:** none
- **Cohort hash:** `c6331b99713a6cc1`

## K-102: glossary → Shade structure (1)

- **Screen:** Defined terms whose glossary entry is the term itself; meets the conditions
- **Rule:** the record's `id` field holds "shade" or "shadegap" → `CS-C-000112`
- **Target:** Shade structure: Built cover that blocks sun over people or spaces. Excludes: Trees (nature)..
- **Examples:** Shade follows wealth
- **Near misses:** heatwave goes to CS-C-000002 (Heatwave), not here; hotnights goes to CS-C-000003 (Hot night), not here; wetbulb goes to CS-C-000004 (Humid heat), not here
- **Negative controls held back:** none
- **Cohort hash:** `adf7b19e43cfa428`

## K-103: glossary → Cool roof (1)

- **Screen:** Defined terms whose glossary entry is the term itself; meets the conditions
- **Rule:** the record's `id` field holds "cool roof" or "coolroof" → `CS-C-000113`
- **Target:** Cool roof: A roof that reflects sunlight and releases heat, often by a light coating. Excludes: Roof insulation; green roofs..
- **Examples:** Cool roof
- **Near misses:** heatwave goes to CS-C-000002 (Heatwave), not here; hotnights goes to CS-C-000003 (Hot night), not here; wetbulb goes to CS-C-000004 (Humid heat), not here
- **Negative controls held back:** none
- **Cohort hash:** `a484a2133bef53fb`

## K-104: glossary → Roof insulation (1)

- **Screen:** Defined terms whose glossary entry is the term itself; held: passivecooling read as Roof insulation is narrower than the entry.
- **Rule:** the record's `id` field holds "passivecooling" → `CS-C-000114`
- **Target:** Roof insulation: Material that slows heat passing through a roof. Excludes: Reflective coatings..
- **Examples:** Passive cooling
- **Near misses:** heatwave goes to CS-C-000002 (Heatwave), not here; hotnights goes to CS-C-000003 (Hot night), not here; wetbulb goes to CS-C-000004 (Humid heat), not here
- **Negative controls held back:** none
- **Cohort hash:** `404713bc9b680b46`

## K-105: glossary → Paid rest break (1)

- **Screen:** Defined terms whose glossary entry is the term itself; held: workrest read as Paid rest break adds pay, which the entry does not state.
- **Rule:** the record's `id` field holds "workrest" → `CS-C-000119`
- **Target:** Paid rest break: Rest time in heat that does not reduce pay. Excludes: Unpaid stoppages..
- **Examples:** Work–rest cycle
- **Near misses:** heatwave goes to CS-C-000002 (Heatwave), not here; hotnights goes to CS-C-000003 (Hot night), not here; wetbulb goes to CS-C-000004 (Humid heat), not here
- **Negative controls held back:** none
- **Cohort hash:** `fa366d0eb765a15d`

## K-106: glossary → Information and warning (1)

- **Screen:** Defined terms whose glossary entry is the term itself; meets the conditions
- **Rule:** the record's `id` field holds "ews" → `CS-C-000121`
- **Target:** Information and warning: Telling people about heat and what to do, in time. Excludes: Funding triggered by a warning (finance)..
- **Examples:** Early warning system
- **Near misses:** heatwave goes to CS-C-000002 (Heatwave), not here; hotnights goes to CS-C-000003 (Hot night), not here; wetbulb goes to CS-C-000004 (Humid heat), not here
- **Negative controls held back:** none
- **Cohort hash:** `f08667caf0daf3dc`

## K-107: glossary → Heat awareness and training (1)

- **Screen:** Defined terms whose glossary entry is the term itself; held: firstaid read as Heat awareness and training is broader than first aid.
- **Rule:** the record's `id` field holds "firstaid" → `CS-C-000123`
- **Target:** Heat awareness and training: Teaching people to recognise heat illness and act. Excludes: Warnings for a specific event..
- **Examples:** Heat illness first aid
- **Near misses:** heatwave goes to CS-C-000002 (Heatwave), not here; hotnights goes to CS-C-000003 (Hot night), not here; wetbulb goes to CS-C-000004 (Humid heat), not here
- **Negative controls held back:** none
- **Cohort hash:** `59009aaacd659c41`

## K-108: glossary → Cooling place (1)

- **Screen:** Defined terms whose glossary entry is the term itself; meets the conditions
- **Rule:** the record's `id` field holds "cooling centre" or "coolingcentre" → `CS-C-000124`
- **Target:** Cooling place: A space opened for people to rest out of the heat, by day or night. Excludes: Someone's own cooled home..
- **Examples:** Cooling centre
- **Near misses:** heatwave goes to CS-C-000002 (Heatwave), not here; hotnights goes to CS-C-000003 (Hot night), not here; wetbulb goes to CS-C-000004 (Humid heat), not here
- **Negative controls held back:** none
- **Cohort hash:** `e81a978219133c83`

## K-109: glossary → Social and financial protection measure (1)

- **Screen:** Defined terms whose glossary entry is the term itself; held: socialprotection read as a social and financial protection measure is close, but K-110 and the social protection collection carry the programme reading; held to avoid two readings of one entry.
- **Rule:** the record's `id` field holds "socialprotection" → `CS-C-000126`
- **Target:** Social and financial protection measure: Cash, insurance, benefits or services that protect incomes and access to care. Excludes: Physical cooling..
- **Examples:** Social protection
- **Near misses:** heatwave goes to CS-C-000002 (Heatwave), not here; hotnights goes to CS-C-000003 (Hot night), not here; wetbulb goes to CS-C-000004 (Humid heat), not here
- **Negative controls held back:** none
- **Cohort hash:** `2c520953bdbdde17`

## K-110: glossary → Social protection programme (1)

- **Screen:** Defined terms whose glossary entry is the term itself; meets the conditions
- **Rule:** the record's `id` field holds "shockresponsive" → `CS-C-000127`
- **Target:** Social protection programme: A public programme of cash, insurance or services that can protect households through heat. Excludes: Private insurance products (finance)..
- **Examples:** Shock-responsive social protection
- **Near misses:** heatwave goes to CS-C-000002 (Heatwave), not here; hotnights goes to CS-C-000003 (Hot night), not here; wetbulb goes to CS-C-000004 (Humid heat), not here
- **Negative controls held back:** none
- **Cohort hash:** `85aa42ad8ba25f44`

## K-111: glossary → Heat action plan (1)

- **Screen:** Defined terms whose glossary entry is the term itself; meets the conditions
- **Rule:** the record's `id` field holds "hap" or "heat action plan" → `CS-C-000131`
- **Target:** Heat action plan: A plan that sets out who does what before, during and after heat. A plan is an instrument; adoption is not proof of delivery. Excludes: A single warning; a budget..
- **Examples:** Heat action plan
- **Near misses:** heatwave goes to CS-C-000002 (Heatwave), not here; hotnights goes to CS-C-000003 (Hot night), not here; wetbulb goes to CS-C-000004 (Humid heat), not here
- **Negative controls held back:** none
- **Cohort hash:** `68c892808a1b0c81`

## K-112: glossary → Anticipatory action (1)

- **Screen:** Defined terms whose glossary entry is the term itself; meets the conditions
- **Rule:** the record's `id` field holds "anticipatory" or "anticipatory action" → `CS-C-000136`
- **Target:** Anticipatory action: Action taken after a forecast and before the heat arrives or harm peaks. Excludes: Action after harm..
- **Examples:** Anticipatory action
- **Near misses:** heatwave goes to CS-C-000002 (Heatwave), not here; hotnights goes to CS-C-000003 (Hot night), not here; wetbulb goes to CS-C-000004 (Humid heat), not here
- **Negative controls held back:** none
- **Cohort hash:** `fa0dfe0661e1ea79`

## K-113: glossary → Convenor (1)

- **Screen:** Defined terms whose glossary entry is the term itself; held: chiefheatofficer read as Convenor infers a role from a title.
- **Rule:** the record's `id` field holds "chiefheatofficer" → `CS-C-000151`
- **Target:** Convenor: A body that brings others together to coordinate. Excludes: Delivery..
- **Examples:** Chief heat officer
- **Near misses:** heatwave goes to CS-C-000002 (Heatwave), not here; hotnights goes to CS-C-000003 (Hot night), not here; wetbulb goes to CS-C-000004 (Humid heat), not here
- **Negative controls held back:** none
- **Cohort hash:** `f31169e3283d327e`

## K-114: glossary → Risk carrier (1)

- **Screen:** Defined terms whose glossary entry is the term itself; meets the conditions
- **Rule:** the record's `id` field holds "risk carrier" or "riskcarrier" → `CS-C-000152`
- **Target:** Risk carrier: The party that bears the financial cost of a loss if it happens. Excludes: Who suffers the physical harm..
- **Examples:** Risk carrier
- **Near misses:** heatwave goes to CS-C-000002 (Heatwave), not here; hotnights goes to CS-C-000003 (Hot night), not here; wetbulb goes to CS-C-000004 (Humid heat), not here
- **Negative controls held back:** none
- **Cohort hash:** `cf73d622ed815625`

## K-115: glossary → Parametric insurance (1)

- **Screen:** Defined terms whose glossary entry is the term itself; meets the conditions
- **Rule:** the record's `id` field holds "parametric" → `CS-C-000160`
- **Target:** Parametric insurance: Insurance that pays when a measured index, such as temperature, passes a set trigger, not on an assessment of each loss. Excludes: Indemnity insurance..
- **Examples:** Parametric insurance
- **Near misses:** heatwave goes to CS-C-000002 (Heatwave), not here; hotnights goes to CS-C-000003 (Hot night), not here; wetbulb goes to CS-C-000004 (Humid heat), not here
- **Negative controls held back:** none
- **Cohort hash:** `2c00ace048716a17`

## K-116: glossary → Reinsurance (1)

- **Screen:** Defined terms whose glossary entry is the term itself; held: riskcarrier read as Reinsurance is narrower than the entry.
- **Rule:** the record's `id` field holds "riskcarrier" → `CS-C-000161`
- **Target:** Reinsurance: Insurance bought by insurers to pass on part of their risk. Excludes: Direct insurance to people..
- **Examples:** Risk carrier
- **Near misses:** heatwave goes to CS-C-000002 (Heatwave), not here; hotnights goes to CS-C-000003 (Hot night), not here; wetbulb goes to CS-C-000004 (Humid heat), not here
- **Negative controls held back:** none
- **Cohort hash:** `35273d32ba7f7491`

## K-117: glossary → Index trigger (1)

- **Screen:** Defined terms whose glossary entry is the term itself; meets the conditions
- **Rule:** the record's `id` field holds "trigger" → `CS-C-000171`
- **Target:** Index trigger: A trigger based on a measured index, such as temperature over days. A contract term, not a medical limit. Excludes: Forecasts..
- **Examples:** Trigger
- **Near misses:** heatwave goes to CS-C-000002 (Heatwave), not here; hotnights goes to CS-C-000003 (Hot night), not here; wetbulb goes to CS-C-000004 (Humid heat), not here
- **Negative controls held back:** none
- **Cohort hash:** `af94491e7112f4ac`

## K-118: glossary → Ancillary benefit (1)

- **Screen:** Defined terms whose glossary entry is the term itself; held: cobenefits read as Ancillary benefit is close, but a benefit term reads as an outcome; held for the outcome vocabulary decision.
- **Rule:** the record's `id` field holds "cobenefits" → `CS-C-000183`
- **Target:** Ancillary benefit: Spending for another purpose that also reduces heat as a side effect. Excludes: Explicit heat projects..
- **Examples:** Co-benefits
- **Near misses:** heatwave goes to CS-C-000002 (Heatwave), not here; hotnights goes to CS-C-000003 (Hot night), not here; wetbulb goes to CS-C-000004 (Humid heat), not here
- **Negative controls held back:** none
- **Cohort hash:** `1d52ff80064778ab`

## K-119: glossary → Thermal comfort (1)

- **Screen:** Defined terms whose glossary entry is the term itself; meets the conditions
- **Rule:** the record's `id` field holds "thermal comfort" or "thermalcomfort" → `CS-C-000199`
- **Target:** Thermal comfort: How people feel about the heat of a space. Excludes: Health outcomes; income..
- **Examples:** Thermal comfort
- **Near misses:** heatwave goes to CS-C-000002 (Heatwave), not here; hotnights goes to CS-C-000003 (Hot night), not here; wetbulb goes to CS-C-000004 (Humid heat), not here
- **Negative controls held back:** none
- **Cohort hash:** `48cb27cd885529fd`

## K-120: glossary → Avoided heat illness and death (1)

- **Screen:** Defined terms whose glossary entry is the term itself; held: excessdeaths read as Avoided heat illness and death inverts the entry.
- **Rule:** the record's `id` field holds "excessdeaths" → `CS-C-000200`
- **Target:** Avoided heat illness and death: Fewer people falling ill or dying from heat than otherwise expected. Excludes: Temperature reductions alone..
- **Examples:** Excess deaths
- **Near misses:** heatwave goes to CS-C-000002 (Heatwave), not here; hotnights goes to CS-C-000003 (Hot night), not here; wetbulb goes to CS-C-000004 (Humid heat), not here
- **Negative controls held back:** none
- **Cohort hash:** `d86cea44917eeaa2`

## K-121: glossary → Affordable access to cooling (1)

- **Screen:** Defined terms whose glossary entry is the term itself; held: coolinggap read as Affordable access to cooling inverts the entry (a gap, not access).
- **Rule:** the record's `id` field holds "coolinggap" → `CS-C-000205`
- **Target:** Affordable access to cooling: People can reach and pay for cooling that works for them. Excludes: Sales of cooling devices..
- **Examples:** The cooling gap
- **Near misses:** heatwave goes to CS-C-000002 (Heatwave), not here; hotnights goes to CS-C-000003 (Hot night), not here; wetbulb goes to CS-C-000004 (Humid heat), not here
- **Negative controls held back:** none
- **Cohort hash:** `6e7b3e989f3bb626`

## K-122: glossary → Dense settlement (1)

- **Screen:** Defined terms whose glossary entry is the term itself; held: uhi read as Dense settlement infers a cause of the urban heat island.
- **Rule:** the record's `id` field holds "uhi" → `CS-C-000227`
- **Target:** Dense settlement: Closely packed buildings and people, limiting airflow and green space. Excludes: Low-density suburbs..
- **Examples:** Urban heat island
- **Near misses:** heatwave goes to CS-C-000002 (Heatwave), not here; hotnights goes to CS-C-000003 (Hot night), not here; wetbulb goes to CS-C-000004 (Humid heat), not here
- **Negative controls held back:** none
- **Cohort hash:** `dee62daf2f1011ae`

## K-123: glossary → Unreliable electricity supply (1)

- **Screen:** Defined terms whose glossary entry is the term itself; held: gridheat read as Unreliable electricity supply infers a cause.
- **Rule:** the record's `id` field holds "gridheat" → `CS-C-000230`
- **Target:** Unreliable electricity supply: Power in the area cuts out often, especially at peak demand. Excludes: One household's bill (T05)..
- **Examples:** Power grids in a heatwave
- **Near misses:** heatwave goes to CS-C-000002 (Heatwave), not here; hotnights goes to CS-C-000003 (Hot night), not here; wetbulb goes to CS-C-000004 (Humid heat), not here
- **Negative controls held back:** none
- **Cohort hash:** `0b926bc0a92c32a3`

## K-126: heat_economy_flows → Electricity supply (7)

- **Screen:** Systems and sectors a record touches; held: A decision that "relates to" is meant, and either a broader energy term or energy left unmapped.
- **Rule:** the record's `channel` field holds "energy" → `CS-C-000085`
- **Target:** Electricity supply: Generation, grids and distribution that power cooling and services. Excludes: A household's ability to pay (energy poverty)..
- **Examples:** f-b-ahd-cool-roofs; f-b-ahd-cooling-demand; f-b-in-cooling-use
- **Near misses:** water goes to CS-C-000086 (Water services), not here; health goes to CS-C-000087 (Health services), not here; food goes to CS-C-000089 (Food system), not here
- **Negative controls held back:** none
- **Cohort hash:** `cd4e11fce5cbee5e`

## K-127: heat_economy_flows → Water services (1)

- **Screen:** Systems and sectors a record touches; held: A decision that "relates to" is meant, and either a broader energy term or energy left unmapped.
- **Rule:** the record's `channel` field holds "water" → `CS-C-000086`
- **Target:** Water services: Water supply, sanitation and drainage systems. Excludes: One household's access (T05)..
- **Examples:** f-b-pk-water-sources
- **Near misses:** energy goes to CS-C-000085 (Electricity supply), not here; health goes to CS-C-000087 (Health services), not here; food goes to CS-C-000089 (Food system), not here
- **Negative controls held back:** none
- **Cohort hash:** `e620c52b33688b0e`

## K-128: heat_economy_flows → Health services (16)

- **Screen:** Systems and sectors a record touches; held: A decision that "relates to" is meant, and either a broader energy term or energy left unmapped.
- **Rule:** the record's `channel` field holds "health" → `CS-C-000087`
- **Target:** Health services: The system of facilities, staff and supplies that care for people. Excludes: A single clinic building (setting)..
- **Examples:** f-c-in-heatstroke-stays; f-c-in-psychiatric-admissions; f-c-np-dialysis-costs
- **Near misses:** energy goes to CS-C-000085 (Electricity supply), not here; water goes to CS-C-000086 (Water services), not here; food goes to CS-C-000089 (Food system), not here
- **Negative controls held back:** none
- **Cohort hash:** `5fa5aeab54e4caf0`

## K-129: heat_economy_flows → Food system (5)

- **Screen:** Systems and sectors a record touches; held: A decision that "relates to" is meant, and either a broader energy term or energy left unmapped.
- **Rule:** the record's `channel` field holds "food" → `CS-C-000089`
- **Target:** Food system: Growing, storing, moving and selling food. Excludes: One farm (setting)..
- **Examples:** f-c-asia-rice-labour; f-c-bd-fish-losses; f-c-haryana-milk
- **Near misses:** energy goes to CS-C-000085 (Electricity supply), not here; water goes to CS-C-000086 (Water services), not here; health goes to CS-C-000087 (Health services), not here
- **Negative controls held back:** none
- **Cohort hash:** `2e3fed65169c35fb`

## K-130: heat_economy_flows → Work and household economy (21)

- **Screen:** Systems and sectors a record touches; held: A decision that "relates to" is meant, and either a broader energy term or energy left unmapped.
- **Rule:** the record's `channel` field holds "work" → `CS-C-000090`
- **Target:** Work and household economy: Jobs, earnings and household budgets as a system that heat strains. Excludes: A firm's balance sheet (finance entity)..
- **Examples:** f-a-asia-hours; f-a-bd-rmg-leave-pay; f-a-bd-rmg-no-allowance
- **Near misses:** energy goes to CS-C-000085 (Electricity supply), not here; water goes to CS-C-000086 (Water services), not here; health goes to CS-C-000087 (Health services), not here
- **Negative controls held back:** none
- **Cohort hash:** `22a89140be959c07`

## K-131: heat_economy_flows → Work and household economy (7)

- **Screen:** Systems and sectors a record touches; held: A decision that "relates to" is meant, and either a broader energy term or energy left unmapped.
- **Rule:** the record's `channel` field holds "household" → `CS-C-000090`
- **Target:** Work and household economy: Jobs, earnings and household budgets as a system that heat strains. Excludes: A firm's balance sheet (finance entity)..
- **Examples:** f-b-bd-outages-sleep; f-b-in-cooling-ownership; f-b-sa-indoor-amenities
- **Near misses:** energy goes to CS-C-000085 (Electricity supply), not here; water goes to CS-C-000086 (Water services), not here; health goes to CS-C-000087 (Health services), not here
- **Negative controls held back:** none
- **Cohort hash:** `115cd5d89e233ebe`

## K-132: heat_economy_flows → Governance and public finance (15)

- **Screen:** Systems and sectors a record touches; held: A decision that "relates to" is meant, and either a broader energy term or energy left unmapped.
- **Rule:** the record's `channel` field holds "public" → `CS-C-000091`
- **Target:** Governance and public finance: How public bodies plan, budget, coordinate and account for heat action. Excludes: One named city government (entity)..
- **Examples:** f-bd-health-adaptation; f-bd-narayanganj; f-bkk-plan-cost
- **Near misses:** energy goes to CS-C-000085 (Electricity supply), not here; water goes to CS-C-000086 (Water services), not here; health goes to CS-C-000087 (Health services), not here
- **Negative controls held back:** none
- **Cohort hash:** `e44947c9ee3fdfae`

## K-133: heat_economy_flows → Field measurement and observation (15)

- **Screen:** Observed, modelled: distinctions the vocabulary would lose; held: A term for reported observation, kept apart from measurement, and a reading of each modelled record's method; or hold.
- **Rule:** the record's `method` field holds "observed" → `CS-C-000187`
- **Target:** Field measurement and observation: Measurements or observations taken on the ground in the setting. Excludes: Models..
- **Examples:** f-a-bd-boiler-insulation; f-a-id-forest-productivity; f-b-cool-roofs-evidence
- **Near misses:** administrative goes to CS-C-000189 (Administrative record), not here
- **Negative controls held back:** none
- **Cohort hash:** `08ab1ad2f3f60aa4`

## K-134: heat_economy_flows → Administrative record (15)

- **Screen:** How a finding was produced; meets the conditions
- **Rule:** the record's `method` field holds "administrative" → `CS-C-000189`
- **Target:** Administrative record: Data from records kept for running services or budgets. Excludes: Surveys designed for research..
- **Examples:** f-a-jodhpur-cooling-station; f-bd-narayanganj; f-bkk-public-goods
- **Near misses:** observed goes to CS-C-000187 (Field measurement and observation), not here
- **Negative controls held back:** none
- **Cohort hash:** `2129743113493611`

## K-135: heat_tools → Air temperature (4)

- **Screen:** Heat measures and kinds of tool; meets the conditions
- **Rule:** the record's `heat_metrics` field holds "air_temperature" → `CS-C-000014`
- **Target:** Air temperature: The temperature of the air, measured in shade at a standard height. Excludes: Land surface temperature; how hot it feels (an index)..
- **Examples:** World Bank Climate Change Knowledge Portal; CHIRTS-ERA5 daily temperature and heat data; Global Downscaled Projections for Climate Impacts Research (GDPCIR)
- **Near misses:** mean_radiant_temperature goes to CS-C-000019 (Mean radiant temperature), not here; wbgt goes to CS-C-000023 (Wet bulb globe temperature (WBGT)), not here; utci goes to CS-C-000024 (Universal Thermal Climate Index (UTCI)), not here
- **Negative controls held back:** none
- **Cohort hash:** `651d7188bc28c8a9`

## K-136: heat_tools → Mean radiant temperature (1)

- **Screen:** Heat measures and kinds of tool; meets the conditions
- **Rule:** the record's `heat_metrics` field holds "mean_radiant_temperature" → `CS-C-000019`
- **Target:** Mean radiant temperature: A single temperature summarising the heat a person receives from the sun and surrounding surfaces. Excludes: Air temperature; surface temperature of one material..
- **Examples:** UMEP / SOLWEIG
- **Near misses:** air_temperature goes to CS-C-000014 (Air temperature), not here; wbgt goes to CS-C-000023 (Wet bulb globe temperature (WBGT)), not here; utci goes to CS-C-000024 (Universal Thermal Climate Index (UTCI)), not here
- **Negative controls held back:** none
- **Cohort hash:** `76dca30a0e13e838`

## K-137: heat_tools → Wet bulb globe temperature (WBGT) (4)

- **Screen:** Heat measures and kinds of tool; meets the conditions
- **Rule:** the record's `heat_metrics` field holds "wbgt" → `CS-C-000023`
- **Target:** Wet bulb globe temperature (WBGT): A workplace heat stress index that combines humidity, air temperature, sun and wind, set out in an international standard. Excludes: Wet-bulb temperature alone; the heat index..
- **Examples:** CHIRTS-ERA5 daily temperature and heat data; Singapore Heat Stress Advisory; ThinkHazard!: extreme heat
- **Near misses:** air_temperature goes to CS-C-000014 (Air temperature), not here; mean_radiant_temperature goes to CS-C-000019 (Mean radiant temperature), not here; utci goes to CS-C-000024 (Universal Thermal Climate Index (UTCI)), not here
- **Negative controls held back:** none
- **Cohort hash:** `011a88482190ffe5`

## K-138: heat_tools → Universal Thermal Climate Index (UTCI) (1)

- **Screen:** Heat measures and kinds of tool; meets the conditions
- **Rule:** the record's `heat_metrics` field holds "utci" → `CS-C-000024`
- **Target:** Universal Thermal Climate Index (UTCI): An index of how outdoor conditions feel to a human body, built on a model of human heat balance. Excludes: WBGT; the heat index..
- **Examples:** Copernicus ERA5-HEAT
- **Near misses:** air_temperature goes to CS-C-000014 (Air temperature), not here; mean_radiant_temperature goes to CS-C-000019 (Mean radiant temperature), not here; wbgt goes to CS-C-000023 (Wet bulb globe temperature (WBGT)), not here
- **Negative controls held back:** none
- **Cohort hash:** `b80c8acdb58d1a01`

## K-139: heat_tools → Heat index (2)

- **Screen:** Heat measures and kinds of tool; meets the conditions
- **Rule:** the record's `heat_metrics` field holds "heat_index" → `CS-C-000025`
- **Target:** Heat index: A measure of how hot it feels in the shade, calculated from air temperature and relative humidity. Excludes: A heat warning level; WBGT..
- **Examples:** CHIRTS-ERA5 daily temperature and heat data; OSHA–NIOSH Heat Safety Tool
- **Near misses:** air_temperature goes to CS-C-000014 (Air temperature), not here; mean_radiant_temperature goes to CS-C-000019 (Mean radiant temperature), not here; wbgt goes to CS-C-000023 (Wet bulb globe temperature (WBGT)), not here
- **Negative controls held back:** none
- **Cohort hash:** `1b8b19bb18b0f1c4`

## K-140: heat_tools → Heat early warning service (7)

- **Screen:** Heat measures and kinds of tool; meets the conditions
- **Rule:** the record's `resource_type` field holds "warning_service" → `CS-C-000122`
- **Target:** Heat early warning service: A standing service that forecasts heat and issues warnings with advice. A single warning issued is an event, recorded separately. Excludes: One warning on one date (an event record)..
- **Examples:** BMD Heat Wave Warnings; Nepal DHM Weather and Heat-Wave Bulletins; IMD Heat Wave Guidance
- **Near misses:** none in this field
- **Negative controls held back:** none
- **Cohort hash:** `b9980ddbd0c12eca`

## K-141: heatwaves → Heatwave (4)

- **Screen:** Collections whose every record is one kind of thing; meets the conditions
- **Rule:** every record of the heatwaves collection → `CS-C-000002`
- **Target:** Heatwave: A spell of unusually hot weather lasting at least two to three days with a noticeable effect on people, measured against local thresholds rather than one universal number. Excludes: One hot day; a long hot season that is normal for the place; a declared warning (an event record)..
- **Examples:** The heatwave behind South Asia’s first city heat plan; The heatwave that taught Odisha to plan; South Asia’s deadliest recent heatwave
- **Near misses:** none in this field
- **Negative controls held back:** none
- **Cohort hash:** `abac521f12ae7e24`

## K-142: heatwaves → Heatwave (6)

- **Screen:** Collections whose every record is one kind of thing; meets the conditions
- **Rule:** every record of the heatwaves collection → `CS-C-000002`
- **Target:** Heatwave: A spell of unusually hot weather lasting at least two to three days with a noticeable effect on people, measured against local thresholds rather than one universal number. Excludes: One hot day; a long hot season that is normal for the place; a declared warning (an event record)..
- **Examples:** Three weeks that killed more than 1,300; Humid heat that was near impossible without climate change; Asia’s hottest April: schools shut from Dhaka to Manila
- **Near misses:** none in this field
- **Negative controls held back:** none
- **Cohort hash:** `8150beaf8073f7f1`

## K-143: insurance_products → Insurance (1)

- **Screen:** Financial instruments and products named by the record; meets them; decide separately
- **Rule:** the record's `category` field holds "product version prod-axa_hk_2024 category="direct-heat"" → `CS-C-000159`
- **Target:** Insurance: A contract that pays for defined losses in return for a premium. Excludes: Savings; relief..
- **Examples:** AXA Hong Kong Heatwave Parametric Insurance, launch design
- **Near misses:** none in this field
- **Negative controls held back:** none
- **Cohort hash:** `c47c149e25316ecf`

## K-144: insurance_products → Insurance (1)

- **Screen:** Financial instruments and products named by the record; meets them; decide separately
- **Rule:** the record's `category` field holds "product version prod-ushma_kavach category="direct-heat"" → `CS-C-000159`
- **Target:** Insurance: A contract that pays for defined losses in return for a premium. Excludes: Savings; relief..
- **Examples:** Ushma Kavach dairy heat index insurance
- **Near misses:** none in this field
- **Negative controls held back:** none
- **Cohort hash:** `64e43ff759cca69d`

## K-145: insurance_products → Insurance (1)

- **Screen:** Financial instruments and products named by the record; meets them; decide separately
- **Rule:** the record's `category` field holds "product version prod-sewa_heat_2023 category="direct-heat"" → `CS-C-000159`
- **Target:** Insurance: A contract that pays for defined losses in return for a premium. Excludes: Savings; relief..
- **Examples:** SEWA / CRC / Blue Marble heat pilot, 2023
- **Near misses:** none in this field
- **Negative controls held back:** none
- **Cohort hash:** `6637a7847867e3f4`

## K-146: insurance_products → Insurance (1)

- **Screen:** Financial instruments and products named by the record; meets them; decide separately
- **Rule:** the record's `category` field holds "product version prod-sewa_wcs_2024 category="direct-heat"" → `CS-C-000159`
- **Target:** Insurance: A contract that pays for defined losses in return for a premium. Excludes: Savings; relief..
- **Examples:** SEWA / HERA Women's Climate Shock Insurance, 2024 policy year
- **Near misses:** none in this field
- **Negative controls held back:** none
- **Cohort hash:** `34f847a304304165`

## K-147: insurance_products → Insurance (1)

- **Screen:** Financial instruments and products named by the record; meets them; decide separately
- **Rule:** the record's `category` field holds "product version prod-sewa_heat_cyclone_2025 category="direct-heat"" → `CS-C-000159`
- **Target:** Insurance: A contract that pays for defined losses in return for a premium. Excludes: Savings; relief..
- **Examples:** SEWA / HERA heat plus cyclone, 2025 policy year
- **Near misses:** none in this field
- **Negative controls held back:** none
- **Cohort hash:** `27b5368d272967a0`

## K-148: insurance_products → Insurance (1)

- **Screen:** Financial instruments and products named by the record; meets them; decide separately
- **Rule:** the record's `category` field holds "product version prod-sewa_heat_rain_2025 category="direct-heat"" → `CS-C-000159`
- **Target:** Insurance: A contract that pays for defined losses in return for a premium. Excludes: Savings; relief..
- **Examples:** SEWA / Blue Marble / CRC heat plus excessive rain, 2025 policy year
- **Near misses:** none in this field
- **Negative controls held back:** none
- **Cohort hash:** `2a3bd12333194ce7`

## K-149: insurance_products → Insurance (1)

- **Screen:** Financial instruments and products named by the record; meets them; decide separately
- **Rule:** the record's `category` field holds "product version prod-vimosewa_heat_2024 category="direct-heat"" → `CS-C-000159`
- **Target:** Insurance: A contract that pays for defined losses in return for a premium. Excludes: Savings; relief..
- **Examples:** VimoSEWA heat prototype, 2024 design and subsequent pause
- **Near misses:** none in this field
- **Negative controls held back:** none
- **Cohort hash:** `06163a5eed253e97`

## K-150: insurance_products → Insurance (1)

- **Screen:** Financial instruments and products named by the record; meets them; decide separately
- **Rule:** the record's `category` field holds "product version prod-mht_heat_2024 category="direct-heat"" → `CS-C-000159`
- **Target:** Insurance: A contract that pays for defined losses in return for a premium. Excludes: Savings; relief..
- **Examples:** Mahila Housing Trust Climate Risk Insurance, 2024 pilot
- **Near misses:** none in this field
- **Negative controls held back:** none
- **Cohort hash:** `193fad99bb2e46e4`

## K-151: insurance_products → Insurance (1)

- **Screen:** Financial instruments and products named by the record; meets them; decide separately
- **Rule:** the record's `category` field holds "product version prod-jansahas_digit_2025 category="direct-heat"" → `CS-C-000159`
- **Target:** Insurance: A contract that pays for defined losses in return for a premium. Excludes: Savings; relief..
- **Examples:** Jan Sahas / Go Digit worker heat cover, 2025
- **Near misses:** none in this field
- **Negative controls held back:** none
- **Cohort hash:** `c6f5620f8455c975`

## K-152: insurance_products → Insurance (1)

- **Screen:** Financial instruments and products named by the record; meets them; decide separately
- **Rule:** the record's `category` field holds "product version prod-climatesafe_2025 category="direct-heat"" → `CS-C-000159`
- **Target:** Insurance: A contract that pays for defined losses in return for a premium. Excludes: Savings; relief..
- **Examples:** Bajaj ClimateSafe
- **Near misses:** none in this field
- **Negative controls held back:** none
- **Cohort hash:** `218a5541cee38215`

## K-153: insurance_products → Insurance (1)

- **Screen:** Financial instruments and products named by the record; meets them; decide separately
- **Rule:** the record's `category` field holds "product version prod-saral_dairy_2023 category="direct-heat"" → `CS-C-000159`
- **Target:** Insurance: A contract that pays for defined losses in return for a premium. Excludes: Savings; relief..
- **Examples:** Saral Krishi Bima / Malabar Milma dairy heat cover
- **Near misses:** none in this field
- **Negative controls held back:** none
- **Cohort hash:** `9505f840ecf9e001`

## K-154: insurance_products → Insurance (1)

- **Screen:** Financial instruments and products named by the record; meets them; decide separately
- **Rule:** the record's `category` field holds "product version prod-india_dairy_channels_2023 category="direct-heat"" → `CS-C-000159`
- **Target:** Insurance: A contract that pays for defined losses in return for a premium. Excludes: Savings; relief..
- **Examples:** IBISA / HDFC ERGO dairy channels: Stellapps and Godrej Agrovet
- **Near misses:** none in this field
- **Negative controls held back:** none
- **Cohort hash:** `c8d1569180d455f1`

## K-155: insurance_products → Insurance (1)

- **Screen:** Financial instruments and products named by the record; meets them; decide separately
- **Rule:** the record's `category` field holds "product version prod-green_delta_dairy category="direct-heat"" → `CS-C-000159`
- **Target:** Insurance: A contract that pays for defined losses in return for a premium. Excludes: Savings; relief..
- **Examples:** Green Delta / IBISA Bangladesh dairy heat-index pilot
- **Near misses:** none in this field
- **Negative controls held back:** none
- **Cohort hash:** `6245d5095309e40a`

## K-156: insurance_products → Insurance (1)

- **Screen:** Financial instruments and products named by the record; meets them; decide separately
- **Rule:** the record's `category` field holds "product version prod-iraq_wfp_2025 category="direct-heat"" → `CS-C-000159`
- **Target:** Insurance: A contract that pays for defined losses in return for a premium. Excludes: Savings; relief..
- **Examples:** WFP / Asia Gate drought-and-heat pilot
- **Near misses:** none in this field
- **Negative controls held back:** none
- **Cohort hash:** `98d82f9d60d1295e`

## K-157: insurance_products → Insurance (1)

- **Screen:** Financial instruments and products named by the record; meets them; decide separately
- **Rule:** the record's `category` field holds "product version prod-france_heat_stress category="direct-heat"" → `CS-C-000159`
- **Target:** Insurance: A contract that pays for defined losses in return for a premium. Excludes: Savings; relief..
- **Examples:** Heat Stress Protect dairy cover
- **Near misses:** none in this field
- **Negative controls held back:** none
- **Cohort hash:** `62f93bac4bed943c`

## K-158: insurance_products → Insurance (1)

- **Screen:** Financial instruments and products named by the record; meets them; decide separately
- **Rule:** the record's `category` field holds "product version prod-uk_dairy_heat_2023 category="direct-heat"" → `CS-C-000159`
- **Target:** Insurance: A contract that pays for defined losses in return for a premium. Excludes: Savings; relief..
- **Examples:** NFU Mutual / Markel dairy heat-stress pilot
- **Near misses:** none in this field
- **Negative controls held back:** none
- **Cohort hash:** `5f948035b7fc366d`

## K-159: insurance_products → Insurance (1)

- **Screen:** Financial instruments and products named by the record; meets them; decide separately
- **Rule:** the record's `category` field holds "product version prod-axa_climate category="direct-heat"" → `CS-C-000159`
- **Target:** Insurance: A contract that pays for defined losses in return for a premium. Excludes: Savings; relief..
- **Examples:** AXA Climate bespoke heat cover
- **Near misses:** none in this field
- **Negative controls held back:** none
- **Cohort hash:** `0af1705a95f62110`

## K-160: insurance_products → Insurance (1)

- **Screen:** Financial instruments and products named by the record; meets them; decide separately
- **Rule:** the record's `category` field holds "product version prod-descartes_heat category="direct-heat"" → `CS-C-000159`
- **Target:** Insurance: A contract that pays for defined losses in return for a premium. Excludes: Savings; relief..
- **Examples:** Descartes extreme-temperature cover
- **Near misses:** none in this field
- **Negative controls held back:** none
- **Cohort hash:** `5f428f2e4bd5318a`

## K-161: insurance_products → Insurance (1)

- **Screen:** Financial instruments and products named by the record; meets them; decide separately
- **Rule:** the record's `category` field holds "product version prod-arbol_temperature category="direct-heat"" → `CS-C-000159`
- **Target:** Insurance: A contract that pays for defined losses in return for a premium. Excludes: Savings; relief..
- **Examples:** Arbol high-temperature cover
- **Near misses:** none in this field
- **Negative controls held back:** none
- **Cohort hash:** `d4f295d7d98c3876`

## K-162: insurance_products → Insurance (1)

- **Screen:** Financial instruments and products named by the record; meets them; decide separately
- **Rule:** the record's `category` field holds "product version prod-hillridge_heat category="direct-heat"" → `CS-C-000159`
- **Target:** Insurance: A contract that pays for defined losses in return for a premium. Excludes: Savings; relief..
- **Examples:** Hillridge agricultural high-temperature cover
- **Near misses:** none in this field
- **Negative controls held back:** none
- **Cohort hash:** `253da15e8279fc88`

## K-163: insurance_products → Insurance (1)

- **Screen:** Financial instruments and products named by the record; meets them; decide separately
- **Rule:** the record's `category` field holds "product version prod-rwbcis_framework category="direct-heat"" → `CS-C-000159`
- **Target:** Insurance: A contract that pays for defined losses in return for a premium. Excludes: Savings; relief..
- **Examples:** India Restructured Weather Based Crop Insurance Scheme: heat-capable framework
- **Near misses:** none in this field
- **Negative controls held back:** none
- **Cohort hash:** `08475befc0377310`

## K-164: insurance_products → Insurance (1)

- **Screen:** Financial instruments and products named by the record; meets them; decide separately
- **Rule:** the record's `category` field holds "product version prod-mht-heat-2026 category="direct-heat"" → `CS-C-000159`
- **Target:** Insurance: A contract that pays for defined losses in return for a premium. Excludes: Savings; relief..
- **Examples:** Mahila Housing Trust parametric heat insurance, 2026 season (Delhi and Faridabad)
- **Near misses:** none in this field
- **Negative controls held back:** none
- **Cohort hash:** `dcc6b366f05ef55e`

## K-165: insurance_products → Insurance (1)

- **Screen:** Financial instruments and products named by the record; meets them; decide separately
- **Rule:** the record's `category` field holds "product version prod-hera-india-2026 category="direct-heat"" → `CS-C-000159`
- **Target:** Insurance: A contract that pays for defined losses in return for a premium. Excludes: Savings; relief..
- **Examples:** HERA insurance programme for women workers in India, 2026
- **Near misses:** none in this field
- **Negative controls held back:** none
- **Cohort hash:** `b0ee2b40557dfa69`

## K-166: insurance_products → Insurance (1)

- **Screen:** Financial instruments and products named by the record; meets them; decide separately
- **Rule:** the record's `category` field holds "product version prod-vimosewa-heat-v2 category="direct-heat"" → `CS-C-000159`
- **Target:** Insurance: A contract that pays for defined losses in return for a premium. Excludes: Savings; relief..
- **Examples:** VimoSEWA parametric extreme heat insurance, revised policy
- **Near misses:** none in this field
- **Negative controls held back:** none
- **Cohort hash:** `9135e251035bd65d`

## K-167: insurance_products → Insurance (1)

- **Screen:** Financial instruments and products named by the record; meets them; decide separately
- **Rule:** the record's `category` field holds "product version prod-homenet-th-2026 category="direct-heat"" → `CS-C-000159`
- **Target:** Insurance: A contract that pays for defined losses in return for a premium. Excludes: Savings; relief..
- **Examples:** HomeNet Thailand extreme heat insurance pilot for informal economy workers
- **Near misses:** none in this field
- **Negative controls held back:** none
- **Cohort hash:** `ea9647406a43a6a5`

## K-168: insurance_products → Insurance (1)

- **Screen:** Financial instruments and products named by the record; meets them; decide separately
- **Rule:** the record's `category` field holds "product version prod-in-digital-retail-heat category="direct-heat"" → `CS-C-000159`
- **Target:** Insurance: A contract that pays for defined losses in return for a premium. Excludes: Savings; relief..
- **Examples:** Digitally sold parametric heat cover from a private insurer in India (insurer not named in the source)
- **Near misses:** none in this field
- **Negative controls held back:** none
- **Cohort hash:** `12b6a24a57850ba1`

## K-169: insurance_products → Insurance (1)

- **Screen:** Financial instruments and products named by the record; meets them; decide separately
- **Rule:** the record's `category` field holds "product version prod-aidmi-smallbiz-heat-2026 category="direct-heat"" → `CS-C-000159`
- **Target:** Insurance: A contract that pays for defined losses in return for a premium. Excludes: Savings; relief..
- **Examples:** AIDMI heat-linked insurance pilot for small businesses, 2026
- **Near misses:** none in this field
- **Negative controls held back:** none
- **Cohort hash:** `db59fee9dcf52f79`

## K-170: insurance_products → Funder (6)

- **Screen:** Roles and institutional descriptions; held: Each role read against an action, with its source; or the role terms read as descriptions only.
- **Rule:** the record's `partners[].role` field holds "funder" → `CS-C-000145`
- **Target:** Funder: An external body that provides money for an action. Excludes: The budget holder..
- **Examples:** Mahila Housing Trust Climate Risk Insurance, 2024 pilot; Nagaland state rainfall-parametric insurance lineage; SEWA / CRC / Blue Marble heat pilot, 2023
- **Near misses:** implementer goes to CS-C-000147 (Implementer), not here; insurer goes to CS-C-000152 (Risk carrier), not here; insurer \| reinsurer goes to CS-C-000152 (Risk carrier), not here
- **Negative controls held back:** none
- **Cohort hash:** `86851d75dae9b302`

## K-171: insurance_products → Implementer (3)

- **Screen:** Roles and institutional descriptions; held: Each role read against an action, with its source; or the role terms read as descriptions only.
- **Rule:** the record's `partners[].role` field holds "implementer" → `CS-C-000147`
- **Target:** Implementer: The body that carries out an action. Excludes: Ongoing operation (operator) or upkeep (maintainer), where separate..
- **Examples:** AIDMI heat-linked insurance pilot for small businesses, 2026; HomeNet Thailand extreme heat insurance pilot for informal economy workers; Mahila Housing Trust parametric heat insurance, 2026 season (Delhi and Faridabad)
- **Near misses:** funder goes to CS-C-000145 (Funder), not here; insurer goes to CS-C-000152 (Risk carrier), not here; insurer \| reinsurer goes to CS-C-000152 (Risk carrier), not here
- **Negative controls held back:** none
- **Cohort hash:** `8b0f32f7e8f3567b`

## K-172: insurance_products → Risk carrier (15)

- **Screen:** Roles and institutional descriptions; held: Each role read against an action, with its source; or the role terms read as descriptions only.
- **Rule:** the record's `partners[].role` field holds "insurer" → `CS-C-000152`
- **Target:** Risk carrier: The party that bears the financial cost of a loss if it happens. Excludes: Who suffers the physical harm..
- **Examples:** Laghu Fasal Kawach (micro-insurance weather-index crop cover); AXA Hong Kong Heatwave Parametric Insurance, launch design; Bajaj ClimateSafe
- **Near misses:** funder goes to CS-C-000145 (Funder), not here; implementer goes to CS-C-000147 (Implementer), not here
- **Negative controls held back:** none
- **Cohort hash:** `3b3e1ca5076d65c8`

## K-173: insurance_products → Risk carrier (3)

- **Screen:** Roles and institutional descriptions; held: Each role read against an action, with its source; or the role terms read as descriptions only.
- **Rule:** the record's `partners[].role` field holds "insurer" or "reinsurer" → `CS-C-000152`
- **Target:** Risk carrier: The party that bears the financial cost of a loss if it happens. Excludes: Who suffers the physical harm..
- **Examples:** SEWA / CRC / Blue Marble heat pilot, 2023; SEWA / HERA heat plus cyclone, 2025 policy year; SEWA / HERA Women's Climate Shock Insurance, 2024 policy year
- **Near misses:** funder goes to CS-C-000145 (Funder), not here; implementer goes to CS-C-000147 (Implementer), not here
- **Negative controls held back:** none
- **Cohort hash:** `d33873d4d203555a`

## K-174: insurance_products → Risk carrier (1)

- **Screen:** Roles and institutional descriptions; held: Each role read against an action, with its source; or the role terms read as descriptions only.
- **Rule:** the record's `partners[].role` field holds "reinsurer" → `CS-C-000152`
- **Target:** Risk carrier: The party that bears the financial cost of a loss if it happens. Excludes: Who suffers the physical harm..
- **Examples:** Heat Stress Protect dairy cover
- **Near misses:** funder goes to CS-C-000145 (Funder), not here; implementer goes to CS-C-000147 (Implementer), not here
- **Negative controls held back:** none
- **Cohort hash:** `a9f2b51746355391`

## K-175: insurance_products → Risk carrier (5)

- **Screen:** Roles and institutional descriptions; held: Each role read against an action, with its source; or the role terms read as descriptions only.
- **Rule:** the record's `partners[].role` field holds "pool" → `CS-C-000152`
- **Target:** Risk carrier: The party that bears the financial cost of a loss if it happens. Excludes: Who suffers the physical harm..
- **Examples:** African Risk Capacity operating portfolio; ARC Extreme Climate Facility / Extreme Climate Index concept; CCRIF regional sovereign risk pool
- **Near misses:** funder goes to CS-C-000145 (Funder), not here; implementer goes to CS-C-000147 (Implementer), not here
- **Negative controls held back:** none
- **Cohort hash:** `bf1c52fda39438d5`

## K-176: insurance_products → Concept (1)

- **Screen:** Stage and status of a commitment, product or activity; held: A decision on status terms, which date and source each status carries, and when a status goes stale.
- **Rule:** the record's `status` field holds "product version prod-jpal-gig-heat status="proposed"" → `CS-C-000209`
- **Target:** Concept: An idea described but not yet designed. Excludes: A design..
- **Examples:** Parametric heat insurance for gig workers through a platform, New Delhi NCR (proposed trial)
- **Near misses:** product version prod-homenet-th-2026 status="pilot" goes to CS-C-000213 (Pilot), not here; product version prod-aidmi-smallbiz-heat-2026 status="pilot" goes to CS-C-000213 (Pilot), not here; product version prod-lao_seadrif_2025 status="active" goes to CS-C-000214 (Operational), not here
- **Negative controls held back:** none
- **Cohort hash:** `7e487f1fb2dcc436`

## K-177: insurance_products → Pilot (1)

- **Screen:** Stage and status of a commitment, product or activity; held: A decision on status terms, which date and source each status carries, and when a status goes stale.
- **Rule:** the record's `status` field holds "product version prod-homenet-th-2026 status="pilot"" → `CS-C-000213`
- **Target:** Pilot: Running at small scale to test it. Excludes: Full programme..
- **Examples:** HomeNet Thailand extreme heat insurance pilot for informal economy workers
- **Near misses:** product version prod-jpal-gig-heat status="proposed" goes to CS-C-000209 (Concept), not here; product version prod-lao_seadrif_2025 status="active" goes to CS-C-000214 (Operational), not here; product version prod-climatesafe_2025 status="active" goes to CS-C-000214 (Operational), not here
- **Negative controls held back:** none
- **Cohort hash:** `c81e7fe9d37a6adb`

## K-178: insurance_products → Pilot (1)

- **Screen:** Stage and status of a commitment, product or activity; held: A decision on status terms, which date and source each status carries, and when a status goes stale.
- **Rule:** the record's `status` field holds "product version prod-aidmi-smallbiz-heat-2026 status="pilot"" → `CS-C-000213`
- **Target:** Pilot: Running at small scale to test it. Excludes: Full programme..
- **Examples:** AIDMI heat-linked insurance pilot for small businesses, 2026
- **Near misses:** product version prod-jpal-gig-heat status="proposed" goes to CS-C-000209 (Concept), not here; product version prod-lao_seadrif_2025 status="active" goes to CS-C-000214 (Operational), not here; product version prod-climatesafe_2025 status="active" goes to CS-C-000214 (Operational), not here
- **Negative controls held back:** none
- **Cohort hash:** `8be12543a4c7dbe3`

## K-179: insurance_products → Operational (1)

- **Screen:** Stage and status of a commitment, product or activity; held: A decision on status terms, which date and source each status carries, and when a status goes stale.
- **Rule:** the record's `status` field holds "product version prod-lao_seadrif_2025 status="active"" → `CS-C-000214`
- **Target:** Operational: Running as a regular service or programme. Excludes: Pilot..
- **Examples:** Lao PDR SEADRIF sovereign policy, 2025–2027
- **Near misses:** product version prod-jpal-gig-heat status="proposed" goes to CS-C-000209 (Concept), not here; product version prod-homenet-th-2026 status="pilot" goes to CS-C-000213 (Pilot), not here; product version prod-aidmi-smallbiz-heat-2026 status="pilot" goes to CS-C-000213 (Pilot), not here
- **Negative controls held back:** none
- **Cohort hash:** `72b6ae21aad7af67`

## K-180: insurance_products → Operational (1)

- **Screen:** Stage and status of a commitment, product or activity; held: A decision on status terms, which date and source each status carries, and when a status goes stale.
- **Rule:** the record's `status` field holds "product version prod-climatesafe_2025 status="active"" → `CS-C-000214`
- **Target:** Operational: Running as a regular service or programme. Excludes: Pilot..
- **Examples:** Bajaj ClimateSafe
- **Near misses:** product version prod-jpal-gig-heat status="proposed" goes to CS-C-000209 (Concept), not here; product version prod-homenet-th-2026 status="pilot" goes to CS-C-000213 (Pilot), not here; product version prod-aidmi-smallbiz-heat-2026 status="pilot" goes to CS-C-000213 (Pilot), not here
- **Negative controls held back:** none
- **Cohort hash:** `d1da32fe88ffbbed`

## K-181: insurance_products → Operational (1)

- **Screen:** Stage and status of a commitment, product or activity; held: A decision on status terms, which date and source each status carries, and when a status goes stale.
- **Rule:** the record's `status` field holds "product version prod-axa_climate status="active"" → `CS-C-000214`
- **Target:** Operational: Running as a regular service or programme. Excludes: Pilot..
- **Examples:** AXA Climate bespoke heat cover
- **Near misses:** product version prod-jpal-gig-heat status="proposed" goes to CS-C-000209 (Concept), not here; product version prod-homenet-th-2026 status="pilot" goes to CS-C-000213 (Pilot), not here; product version prod-aidmi-smallbiz-heat-2026 status="pilot" goes to CS-C-000213 (Pilot), not here
- **Negative controls held back:** none
- **Cohort hash:** `28b6d63ea6d137d8`

## K-182: insurance_products → Operational (1)

- **Screen:** Stage and status of a commitment, product or activity; held: A decision on status terms, which date and source each status carries, and when a status goes stale.
- **Rule:** the record's `status` field holds "product version prod-descartes_heat status="active"" → `CS-C-000214`
- **Target:** Operational: Running as a regular service or programme. Excludes: Pilot..
- **Examples:** Descartes extreme-temperature cover
- **Near misses:** product version prod-jpal-gig-heat status="proposed" goes to CS-C-000209 (Concept), not here; product version prod-homenet-th-2026 status="pilot" goes to CS-C-000213 (Pilot), not here; product version prod-aidmi-smallbiz-heat-2026 status="pilot" goes to CS-C-000213 (Pilot), not here
- **Negative controls held back:** none
- **Cohort hash:** `c8bd5d88268b263d`

## K-183: insurance_products → Operational (1)

- **Screen:** Stage and status of a commitment, product or activity; held: A decision on status terms, which date and source each status carries, and when a status goes stale.
- **Rule:** the record's `status` field holds "product version prod-arbol_temperature status="active"" → `CS-C-000214`
- **Target:** Operational: Running as a regular service or programme. Excludes: Pilot..
- **Examples:** Arbol high-temperature cover
- **Near misses:** product version prod-jpal-gig-heat status="proposed" goes to CS-C-000209 (Concept), not here; product version prod-homenet-th-2026 status="pilot" goes to CS-C-000213 (Pilot), not here; product version prod-aidmi-smallbiz-heat-2026 status="pilot" goes to CS-C-000213 (Pilot), not here
- **Negative controls held back:** none
- **Cohort hash:** `669f603036854ed9`

## K-184: insurance_products → Operational (1)

- **Screen:** Stage and status of a commitment, product or activity; held: A decision on status terms, which date and source each status carries, and when a status goes stale.
- **Rule:** the record's `status` field holds "product version prod-hillridge_heat status="active"" → `CS-C-000214`
- **Target:** Operational: Running as a regular service or programme. Excludes: Pilot..
- **Examples:** Hillridge agricultural high-temperature cover
- **Near misses:** product version prod-jpal-gig-heat status="proposed" goes to CS-C-000209 (Concept), not here; product version prod-homenet-th-2026 status="pilot" goes to CS-C-000213 (Pilot), not here; product version prod-aidmi-smallbiz-heat-2026 status="pilot" goes to CS-C-000213 (Pilot), not here
- **Negative controls held back:** none
- **Cohort hash:** `ba7a6d3425e47985`

## K-185: insurance_products → Operational (1)

- **Screen:** Stage and status of a commitment, product or activity; held: A decision on status terms, which date and source each status carries, and when a status goes stale.
- **Rule:** the record's `status` field holds "product version prod-ccrif status="active"" → `CS-C-000214`
- **Target:** Operational: Running as a regular service or programme. Excludes: Pilot..
- **Examples:** CCRIF regional sovereign risk pool
- **Near misses:** product version prod-jpal-gig-heat status="proposed" goes to CS-C-000209 (Concept), not here; product version prod-homenet-th-2026 status="pilot" goes to CS-C-000213 (Pilot), not here; product version prod-aidmi-smallbiz-heat-2026 status="pilot" goes to CS-C-000213 (Pilot), not here
- **Negative controls held back:** none
- **Cohort hash:** `807aa27aef5477af`

## K-186: insurance_products → Operational (1)

- **Screen:** Stage and status of a commitment, product or activity; held: A decision on status terms, which date and source each status carries, and when a status goes stale.
- **Rule:** the record's `status` field holds "product version prod-arc status="active"" → `CS-C-000214`
- **Target:** Operational: Running as a regular service or programme. Excludes: Pilot..
- **Examples:** African Risk Capacity operating portfolio
- **Near misses:** product version prod-jpal-gig-heat status="proposed" goes to CS-C-000209 (Concept), not here; product version prod-homenet-th-2026 status="pilot" goes to CS-C-000213 (Pilot), not here; product version prod-aidmi-smallbiz-heat-2026 status="pilot" goes to CS-C-000213 (Pilot), not here
- **Negative controls held back:** none
- **Cohort hash:** `b6848e3a32a34c8a`

## K-187: insurance_products → Operational (1)

- **Screen:** Stage and status of a commitment, product or activity; held: A decision on status terms, which date and source each status carries, and when a status goes stale.
- **Rule:** the record's `status` field holds "product version prod-pcric status="active"" → `CS-C-000214`
- **Target:** Operational: Running as a regular service or programme. Excludes: Pilot..
- **Examples:** PCRIC regional sovereign cover, including Tonga drought
- **Near misses:** product version prod-jpal-gig-heat status="proposed" goes to CS-C-000209 (Concept), not here; product version prod-homenet-th-2026 status="pilot" goes to CS-C-000213 (Pilot), not here; product version prod-aidmi-smallbiz-heat-2026 status="pilot" goes to CS-C-000213 (Pilot), not here
- **Negative controls held back:** none
- **Cohort hash:** `60aede785173e750`

## K-188: insurance_products → Operational (1)

- **Screen:** Stage and status of a commitment, product or activity; held: A decision on status terms, which date and source each status carries, and when a status goes stale.
- **Rule:** the record's `status` field holds "product version prod-seadrif status="active"" → `CS-C-000214`
- **Target:** Operational: Running as a regular service or programme. Excludes: Pilot..
- **Examples:** SEADRIF regional platform / operating hazard portfolio
- **Near misses:** product version prod-jpal-gig-heat status="proposed" goes to CS-C-000209 (Concept), not here; product version prod-homenet-th-2026 status="pilot" goes to CS-C-000213 (Pilot), not here; product version prod-aidmi-smallbiz-heat-2026 status="pilot" goes to CS-C-000213 (Pilot), not here
- **Negative controls held back:** none
- **Cohort hash:** `c6a4b72af0cf438b`

## K-189: insurance_products → Operational (1)

- **Screen:** Stage and status of a commitment, product or activity; held: A decision on status terms, which date and source each status carries, and when a status goes stale.
- **Rule:** the record's `status` field holds "product version prod-lao_people status="active"" → `CS-C-000214`
- **Target:** Operational: Running as a regular service or programme. Excludes: Pilot..
- **Examples:** Lao PDR SEADRIF #PEOPLE sovereign policy, 2025–27
- **Near misses:** product version prod-jpal-gig-heat status="proposed" goes to CS-C-000209 (Concept), not here; product version prod-homenet-th-2026 status="pilot" goes to CS-C-000213 (Pilot), not here; product version prod-aidmi-smallbiz-heat-2026 status="pilot" goes to CS-C-000213 (Pilot), not here
- **Negative controls held back:** none
- **Cohort hash:** `c20c4be84b14f752`

## K-190: insurance_products → Operational (1)

- **Screen:** Stage and status of a commitment, product or activity; held: A decision on status terms, which date and source each status carries, and when a status goes stale.
- **Rule:** the record's `status` field holds "product version prod-lao_wfp status="active"" → `CS-C-000214`
- **Target:** Operational: Running as a regular service or programme. Excludes: Pilot..
- **Examples:** Lao PDR government–WFP aligned impact-trigger arrangement, 2026
- **Near misses:** product version prod-jpal-gig-heat status="proposed" goes to CS-C-000209 (Concept), not here; product version prod-homenet-th-2026 status="pilot" goes to CS-C-000213 (Pilot), not here; product version prod-aidmi-smallbiz-heat-2026 status="pilot" goes to CS-C-000213 (Pilot), not here
- **Negative controls held back:** none
- **Cohort hash:** `6a22d4eb3766076f`

## K-191: insurance_products → Operational (1)

- **Screen:** Stage and status of a commitment, product or activity; held: A decision on status terms, which date and source each status carries, and when a status goes stale.
- **Rule:** the record's `status` field holds "product version prod-nagaland_rain status="active"" → `CS-C-000214`
- **Target:** Operational: Running as a regular service or programme. Excludes: Pilot..
- **Examples:** Nagaland state rainfall-parametric insurance lineage
- **Near misses:** product version prod-jpal-gig-heat status="proposed" goes to CS-C-000209 (Concept), not here; product version prod-homenet-th-2026 status="pilot" goes to CS-C-000213 (Pilot), not here; product version prod-aidmi-smallbiz-heat-2026 status="pilot" goes to CS-C-000213 (Pilot), not here
- **Negative controls held back:** none
- **Cohort hash:** `2512ae4ead41b0d9`

## K-192: insurance_products → Operational (1)

- **Screen:** Stage and status of a commitment, product or activity; held: A decision on status terms, which date and source each status carries, and when a status goes stale.
- **Rule:** the record's `status` field holds "product version prod-celsiuspro-parameterpro status="active"" → `CS-C-000214`
- **Target:** Operational: Running as a regular service or programme. Excludes: Pilot..
- **Examples:** CelsiusPro parametric insurance toolkit (heat day index)
- **Near misses:** product version prod-jpal-gig-heat status="proposed" goes to CS-C-000209 (Concept), not here; product version prod-homenet-th-2026 status="pilot" goes to CS-C-000213 (Pilot), not here; product version prod-aidmi-smallbiz-heat-2026 status="pilot" goes to CS-C-000213 (Pilot), not here
- **Negative controls held back:** none
- **Cohort hash:** `a87a5db8d74c1e61`

## K-193: insurance_products → Paused (1)

- **Screen:** Stage and status of a commitment, product or activity; held: A decision on status terms, which date and source each status carries, and when a status goes stale.
- **Rule:** the record's `status` field holds "product version prod-vimosewa_heat_2024 status="paused"" → `CS-C-000217`
- **Target:** Paused: Stopped for now, with an intention stated to resume. Excludes: Ended..
- **Examples:** VimoSEWA heat prototype, 2024 design and subsequent pause
- **Near misses:** product version prod-jpal-gig-heat status="proposed" goes to CS-C-000209 (Concept), not here; product version prod-homenet-th-2026 status="pilot" goes to CS-C-000213 (Pilot), not here; product version prod-aidmi-smallbiz-heat-2026 status="pilot" goes to CS-C-000213 (Pilot), not here
- **Negative controls held back:** none
- **Cohort hash:** `144ccf6acb174536`

## K-194: insurance_products → Discontinued (1)

- **Screen:** Stage and status of a commitment, product or activity; held: A decision on status terms, which date and source each status carries, and when a status goes stale.
- **Rule:** the record's `status` field holds "product version prod-sewa_heat_2023 status="ended"" → `CS-C-000218`
- **Target:** Discontinued: Ended or replaced. Excludes: Paused..
- **Examples:** SEWA / CRC / Blue Marble heat pilot, 2023
- **Near misses:** product version prod-jpal-gig-heat status="proposed" goes to CS-C-000209 (Concept), not here; product version prod-homenet-th-2026 status="pilot" goes to CS-C-000213 (Pilot), not here; product version prod-aidmi-smallbiz-heat-2026 status="pilot" goes to CS-C-000213 (Pilot), not here
- **Negative controls held back:** none
- **Cohort hash:** `fe45b87459bb2902`

## K-195: insurance_products → Discontinued (1)

- **Screen:** Stage and status of a commitment, product or activity; held: A decision on status terms, which date and source each status carries, and when a status goes stale.
- **Rule:** the record's `status` field holds "product version prod-sewa_wcs_2024 status="ended"" → `CS-C-000218`
- **Target:** Discontinued: Ended or replaced. Excludes: Paused..
- **Examples:** SEWA / HERA Women's Climate Shock Insurance, 2024 policy year
- **Near misses:** product version prod-jpal-gig-heat status="proposed" goes to CS-C-000209 (Concept), not here; product version prod-homenet-th-2026 status="pilot" goes to CS-C-000213 (Pilot), not here; product version prod-aidmi-smallbiz-heat-2026 status="pilot" goes to CS-C-000213 (Pilot), not here
- **Negative controls held back:** none
- **Cohort hash:** `7a979e00a8147d8a`

## K-196: insurance_products → Discontinued (1)

- **Screen:** Stage and status of a commitment, product or activity; held: A decision on status terms, which date and source each status carries, and when a status goes stale.
- **Rule:** the record's `status` field holds "product version prod-sewa_heat_cyclone_2025 status="ended"" → `CS-C-000218`
- **Target:** Discontinued: Ended or replaced. Excludes: Paused..
- **Examples:** SEWA / HERA heat plus cyclone, 2025 policy year
- **Near misses:** product version prod-jpal-gig-heat status="proposed" goes to CS-C-000209 (Concept), not here; product version prod-homenet-th-2026 status="pilot" goes to CS-C-000213 (Pilot), not here; product version prod-aidmi-smallbiz-heat-2026 status="pilot" goes to CS-C-000213 (Pilot), not here
- **Negative controls held back:** none
- **Cohort hash:** `a2f3b3ef17782ad1`

## K-197: insurance_products → Discontinued (1)

- **Screen:** Stage and status of a commitment, product or activity; held: A decision on status terms, which date and source each status carries, and when a status goes stale.
- **Rule:** the record's `status` field holds "product version prod-sewa_heat_rain_2025 status="ended"" → `CS-C-000218`
- **Target:** Discontinued: Ended or replaced. Excludes: Paused..
- **Examples:** SEWA / Blue Marble / CRC heat plus excessive rain, 2025 policy year
- **Near misses:** product version prod-jpal-gig-heat status="proposed" goes to CS-C-000209 (Concept), not here; product version prod-homenet-th-2026 status="pilot" goes to CS-C-000213 (Pilot), not here; product version prod-aidmi-smallbiz-heat-2026 status="pilot" goes to CS-C-000213 (Pilot), not here
- **Negative controls held back:** none
- **Cohort hash:** `8f28572162647253`

## K-198: insurance_products → Discontinued (1)

- **Screen:** Stage and status of a commitment, product or activity; held: A decision on status terms, which date and source each status carries, and when a status goes stale.
- **Rule:** the record's `status` field holds "product version prod-mht_heat_2024 status="ended"" → `CS-C-000218`
- **Target:** Discontinued: Ended or replaced. Excludes: Paused..
- **Examples:** Mahila Housing Trust Climate Risk Insurance, 2024 pilot
- **Near misses:** product version prod-jpal-gig-heat status="proposed" goes to CS-C-000209 (Concept), not here; product version prod-homenet-th-2026 status="pilot" goes to CS-C-000213 (Pilot), not here; product version prod-aidmi-smallbiz-heat-2026 status="pilot" goes to CS-C-000213 (Pilot), not here
- **Negative controls held back:** none
- **Cohort hash:** `a707ea6704861031`

## K-199: insurance_products → Discontinued (1)

- **Screen:** Stage and status of a commitment, product or activity; held: A decision on status terms, which date and source each status carries, and when a status goes stale.
- **Rule:** the record's `status` field holds "product version prod-iraq_wfp_2025 status="ended"" → `CS-C-000218`
- **Target:** Discontinued: Ended or replaced. Excludes: Paused..
- **Examples:** WFP / Asia Gate drought-and-heat pilot
- **Near misses:** product version prod-jpal-gig-heat status="proposed" goes to CS-C-000209 (Concept), not here; product version prod-homenet-th-2026 status="pilot" goes to CS-C-000213 (Pilot), not here; product version prod-aidmi-smallbiz-heat-2026 status="pilot" goes to CS-C-000213 (Pilot), not here
- **Negative controls held back:** none
- **Cohort hash:** `3226b87671e8b8d7`

## K-200: insurance_products → Discontinued (1)

- **Screen:** Stage and status of a commitment, product or activity; held: A decision on status terms, which date and source each status carries, and when a status goes stale.
- **Rule:** the record's `status` field holds "product version prod-sl_nndis status="ended"" → `CS-C-000218`
- **Target:** Discontinued: Ended or replaced. Excludes: Paused..
- **Examples:** Sri Lanka historical National Natural Disaster Insurance Scheme
- **Near misses:** product version prod-jpal-gig-heat status="proposed" goes to CS-C-000209 (Concept), not here; product version prod-homenet-th-2026 status="pilot" goes to CS-C-000213 (Pilot), not here; product version prod-aidmi-smallbiz-heat-2026 status="pilot" goes to CS-C-000213 (Pilot), not here
- **Negative controls held back:** none
- **Cohort hash:** `4a3c5b24675cd6cd`

## K-201: insurance_products → Discontinued (1)

- **Screen:** Stage and status of a commitment, product or activity; held: A decision on status terms, which date and source each status carries, and when a status goes stale.
- **Rule:** the record's `status` field holds "product version prod-ph_parametric_pilot status="ended"" → `CS-C-000218`
- **Target:** Discontinued: Ended or replaced. Excludes: Paused..
- **Examples:** Philippines sovereign/provincial parametric pilot, 2017–19
- **Near misses:** product version prod-jpal-gig-heat status="proposed" goes to CS-C-000209 (Concept), not here; product version prod-homenet-th-2026 status="pilot" goes to CS-C-000213 (Pilot), not here; product version prod-aidmi-smallbiz-heat-2026 status="pilot" goes to CS-C-000213 (Pilot), not here
- **Negative controls held back:** none
- **Cohort hash:** `0abda8dcd4661475`

## K-202: insurance_products → Discontinued (1)

- **Screen:** Stage and status of a commitment, product or activity; held: A decision on status terms, which date and source each status carries, and when a status goes stale.
- **Rule:** the record's `status` field holds "product version prod-ph_catbond2019 status="ended"" → `CS-C-000218`
- **Target:** Discontinued: Ended or replaced. Excludes: Paused..
- **Examples:** Philippines World Bank catastrophe bond, 2019–22
- **Near misses:** product version prod-jpal-gig-heat status="proposed" goes to CS-C-000209 (Concept), not here; product version prod-homenet-th-2026 status="pilot" goes to CS-C-000213 (Pilot), not here; product version prod-aidmi-smallbiz-heat-2026 status="pilot" goes to CS-C-000213 (Pilot), not here
- **Negative controls held back:** none
- **Cohort hash:** `233b88247aadb6d5`

## K-203: insurance_products → Discontinued (1)

- **Screen:** Stage and status of a commitment, product or activity; held: A decision on status terms, which date and source each status carries, and when a status goes stale.
- **Rule:** the record's `status` field holds "product version prod-mht-heat-2026 status="ended"" → `CS-C-000218`
- **Target:** Discontinued: Ended or replaced. Excludes: Paused..
- **Examples:** Mahila Housing Trust parametric heat insurance, 2026 season (Delhi and Faridabad)
- **Near misses:** product version prod-jpal-gig-heat status="proposed" goes to CS-C-000209 (Concept), not here; product version prod-homenet-th-2026 status="pilot" goes to CS-C-000213 (Pilot), not here; product version prod-aidmi-smallbiz-heat-2026 status="pilot" goes to CS-C-000213 (Pilot), not here
- **Negative controls held back:** none
- **Cohort hash:** `8db79ff5840b6ce3`

## K-204: insurance_products → Discontinued (1)

- **Screen:** Stage and status of a commitment, product or activity; held: A decision on status terms, which date and source each status carries, and when a status goes stale.
- **Rule:** the record's `status` field holds "product version prod-vimosewa-rain-2024 status="ended"" → `CS-C-000218`
- **Target:** Discontinued: Ended or replaced. Excludes: Paused..
- **Examples:** VimoSEWA parametric heavy rain insurance, 2024 pilot
- **Near misses:** product version prod-jpal-gig-heat status="proposed" goes to CS-C-000209 (Concept), not here; product version prod-homenet-th-2026 status="pilot" goes to CS-C-000213 (Pilot), not here; product version prod-aidmi-smallbiz-heat-2026 status="pilot" goes to CS-C-000213 (Pilot), not here
- **Negative controls held back:** none
- **Cohort hash:** `9576ea36fbf28508`

## K-205: insurance_products → Discontinued (1)

- **Screen:** Stage and status of a commitment, product or activity; held: A decision on status terms, which date and source each status carries, and when a status goes stale.
- **Rule:** the record's `status` field holds "product version prod-esewa-heat-2025 status="ended"" → `CS-C-000218`
- **Target:** Discontinued: Ended or replaced. Excludes: Paused..
- **Examples:** eSewa Care Heat Protection Plan
- **Near misses:** product version prod-jpal-gig-heat status="proposed" goes to CS-C-000209 (Concept), not here; product version prod-homenet-th-2026 status="pilot" goes to CS-C-000213 (Pilot), not here; product version prod-aidmi-smallbiz-heat-2026 status="pilot" goes to CS-C-000213 (Pilot), not here
- **Negative controls held back:** none
- **Cohort hash:** `212bfa19052bc9e2`

## K-206: levers → Children (1)

- **Screen:** Actions on the map, read as kinds of measure; held: an action about children's drinking water read as Children: a measure is not a population.
- **Rule:** the record's `id` field holds "children" or "childwater" → `CS-C-000044`
- **Target:** Children: Newborns, infants and children. Excludes: Students over 18..
- **Examples:** Safe water and rehydration for young children
- **Near misses:** animalcool goes to CS-C-000080 (Livestock and fishery loss), not here; greencity goes to CS-C-000110 (Urban trees and green cover), not here; coolbydesign goes to CS-C-000111 (Built-environment measure), not here
- **Negative controls held back:** none
- **Cohort hash:** `07e9c5991d3bafe7`

## K-207: levers → Livestock and fishery loss (1)

- **Screen:** Actions on the map, read as kinds of measure; held: animalcool read as Livestock and fishery loss: a measure is not the harm it answers; K-222 is the exact reading.
- **Rule:** the record's `id` field holds "animalcool" → `CS-C-000080`
- **Target:** Livestock and fishery loss: Animals and fish harmed by heat: lower milk, deaths, lower catch. Excludes: Crops..
- **Examples:** Shade, water and cooling for animals
- **Near misses:** children \| childwater goes to CS-C-000044 (Children), not here; greencity goes to CS-C-000110 (Urban trees and green cover), not here; coolbydesign goes to CS-C-000111 (Built-environment measure), not here
- **Negative controls held back:** none
- **Cohort hash:** `5a3025b0f32b3cb4`

## K-208: levers → Urban trees and green cover (1)

- **Screen:** Actions on the map, read as kinds of measure; meets the conditions
- **Rule:** the record's `id` field holds "greencity" → `CS-C-000110`
- **Target:** Urban trees and green cover: Trees, parks and planted areas in towns. Excludes: Farm trees (agroforestry, related)..
- **Examples:** Green, cool cities
- **Near misses:** children \| childwater goes to CS-C-000044 (Children), not here; animalcool goes to CS-C-000080 (Livestock and fishery loss), not here; coolbydesign goes to CS-C-000111 (Built-environment measure), not here
- **Negative controls held back:** none
- **Cohort hash:** `cbb61104ab0c39a6`

## K-209: levers → Built-environment measure (1)

- **Screen:** Actions on the map, read as kinds of measure; meets the conditions
- **Rule:** the record's `id` field holds "coolbydesign" → `CS-C-000111`
- **Target:** Built-environment measure: Changes to buildings, roofs, streets and public spaces. Excludes: Equipment you plug in..
- **Examples:** Cool by design
- **Near misses:** children \| childwater goes to CS-C-000044 (Children), not here; animalcool goes to CS-C-000080 (Livestock and fishery loss), not here; greencity goes to CS-C-000110 (Urban trees and green cover), not here
- **Negative controls held back:** none
- **Cohort hash:** `de9151b8bf894a41`

## K-210: levers → Air conditioning and mechanical cooling (1)

- **Screen:** Actions on the map, read as kinds of measure; meets the conditions
- **Rule:** the record's `id` field holds "efficientac" → `CS-C-000117`
- **Target:** Air conditioning and mechanical cooling: Compressor-based cooling that removes heat from indoor air. Excludes: Fans; evaporative coolers..
- **Examples:** Efficient air conditioners within reach
- **Near misses:** children \| childwater goes to CS-C-000044 (Children), not here; animalcool goes to CS-C-000080 (Livestock and fishery loss), not here; greencity goes to CS-C-000110 (Urban trees and green cover), not here
- **Negative controls held back:** none
- **Cohort hash:** `ade77d3d07eb8760`

## K-211: levers → Cooling place (1)

- **Screen:** Actions on the map, read as kinds of measure; meets the conditions
- **Rule:** the record's `id` field holds "coolingcentres" → `CS-C-000124`
- **Target:** Cooling place: A space opened for people to rest out of the heat, by day or night. Excludes: Someone's own cooled home..
- **Examples:** Cooling centres and check-ins
- **Near misses:** children \| childwater goes to CS-C-000044 (Children), not here; animalcool goes to CS-C-000080 (Livestock and fishery loss), not here; greencity goes to CS-C-000110 (Urban trees and green cover), not here
- **Negative controls held back:** none
- **Cohort hash:** `12ccc6476846c866`

## K-212: levers → Drinking water provision (1)

- **Screen:** Actions on the map, read as kinds of measure; meets the conditions
- **Rule:** the record's `id` field holds "childwater" → `CS-C-000125`
- **Target:** Drinking water provision: Making safe drinking water available where people meet heat. Excludes: Water for cooling surfaces (misting)..
- **Examples:** Safe water and rehydration for young children
- **Near misses:** children \| childwater goes to CS-C-000044 (Children), not here; animalcool goes to CS-C-000080 (Livestock and fishery loss), not here; greencity goes to CS-C-000110 (Urban trees and green cover), not here
- **Negative controls held back:** none
- **Cohort hash:** `0c0edf13c69a1c42`

## K-213: levers → Social protection programme (1)

- **Screen:** Actions on the map, read as kinds of measure; meets the conditions
- **Rule:** the record's `id` field holds "socialprotection" → `CS-C-000127`
- **Target:** Social protection programme: A public programme of cash, insurance or services that can protect households through heat. Excludes: Private insurance products (finance)..
- **Examples:** Social protection floors
- **Near misses:** children \| childwater goes to CS-C-000044 (Children), not here; animalcool goes to CS-C-000080 (Livestock and fishery loss), not here; greencity goes to CS-C-000110 (Urban trees and green cover), not here
- **Negative controls held back:** none
- **Cohort hash:** `0ad8d72dca7f7762`

## K-214: levers → Building regulation (1)

- **Screen:** Actions on the map, read as kinds of measure; held: coolhousing read as Building regulation infers a mandate the action does not state.
- **Rule:** the record's `id` field holds "coolhousing" → `CS-C-000129`
- **Target:** Building regulation: Rules for building design that affect heat, such as roofs, windows and ventilation. Excludes: Workplace rules..
- **Examples:** Cool, affordable housing
- **Near misses:** children \| childwater goes to CS-C-000044 (Children), not here; animalcool goes to CS-C-000080 (Livestock and fishery loss), not here; greencity goes to CS-C-000110 (Urban trees and green cover), not here
- **Negative controls held back:** none
- **Cohort hash:** `73dff0182e620e3e`

## K-215: levers → Heat action plan (1)

- **Screen:** Actions on the map, read as kinds of measure; meets the conditions
- **Rule:** the record's `id` field holds "hap" → `CS-C-000131`
- **Target:** Heat action plan: A plan that sets out who does what before, during and after heat. A plan is an instrument; adoption is not proof of delivery. Excludes: A single warning; a budget..
- **Examples:** Heat action plans
- **Near misses:** children \| childwater goes to CS-C-000044 (Children), not here; animalcool goes to CS-C-000080 (Livestock and fishery loss), not here; greencity goes to CS-C-000110 (Urban trees and green cover), not here
- **Negative controls held back:** none
- **Cohort hash:** `7a0439a9424ddb3a`

## K-216: levers → Anticipatory action (1)

- **Screen:** Actions on the map, read as kinds of measure; meets the conditions
- **Rule:** the record's `id` field holds "anticipatory" or "anticipatory action" → `CS-C-000136`
- **Target:** Anticipatory action: Action taken after a forecast and before the heat arrives or harm peaks. Excludes: Action after harm..
- **Examples:** Anticipatory action
- **Near misses:** children \| childwater goes to CS-C-000044 (Children), not here; animalcool goes to CS-C-000080 (Livestock and fishery loss), not here; greencity goes to CS-C-000110 (Urban trees and green cover), not here
- **Negative controls held back:** none
- **Cohort hash:** `70fb15805d6e11e4`

## K-217: levers → Overnight recovery (1)

- **Screen:** Actions on the map, read as kinds of measure; held: coolnights read as Overnight recovery infers what the action achieves.
- **Rule:** the record's `id` field holds "coolnights" → `CS-C-000138`
- **Target:** Overnight recovery: The hours of night when bodies and buildings can cool, and actions that help them do so. Excludes: Daytime action..
- **Examples:** Cool nights and support
- **Near misses:** children \| childwater goes to CS-C-000044 (Children), not here; animalcool goes to CS-C-000080 (Livestock and fishery loss), not here; greencity goes to CS-C-000110 (Urban trees and green cover), not here
- **Negative controls held back:** none
- **Cohort hash:** `5932a3b7cf2bd6f7`

## K-218: levers → Public budget (1)

- **Screen:** Actions on the map, read as kinds of measure; held: heatbudget read as Public budget infers a financing commitment.
- **Rule:** the record's `id` field holds "heatbudget" → `CS-C-000164`
- **Target:** Public budget: Money from government budgets at any level. Excludes: Loans to government (record both: source public, instrument loan where relevant)..
- **Examples:** Dedicated heat budgets
- **Near misses:** children \| childwater goes to CS-C-000044 (Children), not here; animalcool goes to CS-C-000080 (Livestock and fishery loss), not here; greencity goes to CS-C-000110 (Urban trees and green cover), not here
- **Negative controls held back:** none
- **Cohort hash:** `972ee62954cba889`

## K-219: levers → Affordable access to cooling (1)

- **Screen:** Actions on the map, read as kinds of measure; meets the conditions
- **Rule:** the record's `id` field holds "affordable cooling" or "affordablecool" → `CS-C-000205`
- **Target:** Affordable access to cooling: People can reach and pay for cooling that works for them. Excludes: Sales of cooling devices..
- **Examples:** Affordable cooling for the poorest
- **Near misses:** children \| childwater goes to CS-C-000044 (Children), not here; animalcool goes to CS-C-000080 (Livestock and fishery loss), not here; greencity goes to CS-C-000110 (Urban trees and green cover), not here
- **Negative controls held back:** none
- **Cohort hash:** `1b43d7031a27c074`

## K-220: levers → Heat-tolerant crop variety (1)

- **Screen:** Actions on the map, read as kinds of measure; meets the conditions
- **Rule:** the record's `id` field holds "heatseed" → `CS-C-000232`
- **Target:** Heat-tolerant crop variety: Seeds bred or selected to yield under higher temperatures. Excludes: Changing sowing dates (a farm practice, related)..
- **Examples:** Heat-tolerant seed that farmers can get and want
- **Near misses:** children \| childwater goes to CS-C-000044 (Children), not here; animalcool goes to CS-C-000080 (Livestock and fishery loss), not here; greencity goes to CS-C-000110 (Urban trees and green cover), not here
- **Negative controls held back:** none
- **Cohort hash:** `a08a383299ea0fd7`

## K-221: levers → Farm-gate cold storage (1)

- **Screen:** Actions on the map, read as kinds of measure; meets the conditions
- **Rule:** the record's `id` field holds "farmgatecold" → `CS-C-000233`
- **Target:** Farm-gate cold storage: Cooling and storage near the farm that keeps produce from spoiling in heat, so it need not be sold at once. Excludes: Urban retail refrigeration..
- **Examples:** Shared cold rooms and storage at the farm gate
- **Near misses:** children \| childwater goes to CS-C-000044 (Children), not here; animalcool goes to CS-C-000080 (Livestock and fishery loss), not here; greencity goes to CS-C-000110 (Urban trees and green cover), not here
- **Negative controls held back:** none
- **Cohort hash:** `e4b2c4a61b00056d`

## K-222: levers → Livestock heat measure (1)

- **Screen:** Actions on the map, read as kinds of measure; meets the conditions
- **Rule:** the record's `id` field holds "animalcool" → `CS-C-000234`
- **Target:** Livestock heat measure: Shade, water, ventilation and feeding changes that reduce heat stress in animals. Excludes: Measures for farm workers..
- **Examples:** Shade, water and cooling for animals
- **Near misses:** children \| childwater goes to CS-C-000044 (Children), not here; animalcool goes to CS-C-000080 (Livestock and fishery loss), not here; greencity goes to CS-C-000110 (Urban trees and green cover), not here
- **Negative controls held back:** none
- **Cohort hash:** `1f0b92a103395218`

## K-223: levers → Long-term risk reduction (4)

- **Screen:** Time horizon of an action; held: A time-horizon term without an effect in its definition; or hold.
- **Rule:** the record's `when` field holds "decade" → `CS-C-000133`
- **Target:** Long-term risk reduction: Action over years that lowers heat risk, such as greening, building codes and housing. Excludes: Seasonal preparation..
- **Examples:** Cool by design; Cool, affordable housing; Power that doesn’t need water
- **Near misses:** none in this field
- **Negative controls held back:** none
- **Cohort hash:** `7d3611b409df63fd`

## K-224: levers → Long-term risk reduction (23)

- **Screen:** Time horizon of an action; held: A time-horizon term without an effect in its definition; or hold.
- **Rule:** the record's `when` field holds "years" → `CS-C-000133`
- **Target:** Long-term risk reduction: Action over years that lowers heat risk, such as greening, building codes and housing. Excludes: Seasonal preparation..
- **Examples:** Affordable cooling for the poorest; Anticipatory action; Cut black carbon
- **Near misses:** none in this field
- **Negative controls held back:** none
- **Cohort hash:** `14723e901e26465b`

## K-225: lk_claims → Field measurement and observation (36)

- **Screen:** Observed, modelled: distinctions the vocabulary would lose; held: A term for reported observation, kept apart from measurement, and a reading of each modelled record's method; or hold.
- **Rule:** the record's `status` field holds "observed" → `CS-C-000187`
- **Target:** Field measurement and observation: Measurements or observations taken on the ground in the setting. Excludes: Models..
- **Examples:** c-bottle-practice; c-bottle-wait; c-brick-home
- **Near misses:** modelled goes to CS-C-000188 (Simulation modelling), not here
- **Negative controls held back:** none
- **Cohort hash:** `70cc4c569fc4001e`

## K-226: lk_claims → Field measurement and observation (32)

- **Screen:** How a finding was produced; meets the conditions
- **Rule:** the record's `status` field holds "measured" → `CS-C-000187`
- **Target:** Field measurement and observation: Measurements or observations taken on the ground in the setting. Excludes: Models..
- **Examples:** c-airwell-measured; c-bs-milk; c-bugis-features
- **Near misses:** modelled goes to CS-C-000188 (Simulation modelling), not here
- **Negative controls held back:** none
- **Cohort hash:** `e3495a8cd62f3d73`

## K-227: lk_claims → Simulation modelling (10)

- **Screen:** Observed, modelled: distinctions the vocabulary would lose; held: A term for reported observation, kept apart from measurement, and a reading of each modelled record's method; or hold.
- **Rule:** the record's `status` field holds "modelled" → `CS-C-000188`
- **Target:** Simulation modelling: Estimating conditions with a physical model rather than measuring them. Excludes: Measurements; economic models..
- **Examples:** c-inj-factors; c-joglo-method; c-joglo-result
- **Near misses:** observed goes to CS-C-000187 (Field measurement and observation), not here; measured goes to CS-C-000187 (Field measurement and observation), not here
- **Negative controls held back:** none
- **Cohort hash:** `6ca8edbef5f12bdd`

## K-237: lk_practices → Street and open public space (14)

- **Screen:** Described settings: where a record says it applies; meets the conditions
- **Rule:** the record's `settings` field holds "public" → `CS-C-000035`
- **Target:** Street and open public space: Streets, pavements, squares and parks where people walk, wait or work. Excludes: A market area with stalls (also tagged market where both apply)..
- **Examples:** Hearing about heat through official channels, social media and local authorities in central Viet Nam; Chalivendrams: summer drinking-water booths kept by social organisations; Water, tree shade and changed class times on a campus in Isabela
- **Near misses:** home goes to CS-C-000030 (Dwelling), not here; work goes to CS-C-000032 (Workplace), not here
- **Negative controls held back:** none
- **Cohort hash:** `5fafce2967f99cd7`

## K-238: lk_practices → Street and open public space (1)

- **Screen:** Described settings: where a record says it applies; meets the conditions
- **Rule:** the record's `settings` field holds "neighbourhood" or "public" → `CS-C-000035`
- **Target:** Street and open public space: Streets, pavements, squares and parks where people walk, wait or work. Excludes: A market area with stalls (also tagged market where both apply)..
- **Examples:** Shaded streets and covered walkways
- **Near misses:** home goes to CS-C-000030 (Dwelling), not here; work goes to CS-C-000032 (Workplace), not here
- **Negative controls held back:** none
- **Cohort hash:** `8d475809c23ac0c5`

## K-240: loops → Concurrent heat and drought (1)

- **Screen:** Vicious cycles read as their consequences; held: A decision that a cycle may be classified by its consequences as "about", not "causes"; or hold.
- **Rule:** the record's `id` field holds "soil" → `CS-C-000006`
- **Target:** Concurrent heat and drought: Extreme heat that arrives during a water shortage, so each makes the other worse. Excludes: Drought without unusual heat; heat with normal water supply..
- **Examples:** The dry-soil loop
- **Near misses:** energywater goes to CS-C-000011 (Heat during power outage), not here; energypoverty goes to CS-C-000059 (Energy poverty), not here; invisible goes to CS-C-000072 (Heat-related death), not here
- **Negative controls held back:** none
- **Cohort hash:** `5b6103191f6bc706`

## K-241: loops → Heat during power outage (1)

- **Screen:** Vicious cycles read as their consequences; held: A decision that a cycle may be classified by its consequences as "about", not "causes"; or hold.
- **Rule:** the record's `id` field holds "energywater" → `CS-C-000011`
- **Target:** Heat during power outage: Extreme heat at a time when electricity fails, so fans, cooling, water pumps and cold storage stop. Excludes: A power cut in mild weather; low electricity access as a household condition (T05)..
- **Examples:** The energy–water loop
- **Near misses:** soil goes to CS-C-000006 (Concurrent heat and drought), not here; energypoverty goes to CS-C-000059 (Energy poverty), not here; invisible goes to CS-C-000072 (Heat-related death), not here
- **Negative controls held back:** none
- **Cohort hash:** `badc3e4d24fde8c4`

## K-242: loops → Energy poverty (1)

- **Screen:** Vicious cycles read as their consequences; held: A decision that a cycle may be classified by its consequences as "about", not "causes"; or hold.
- **Rule:** the record's `id` field holds "energypoverty" → `CS-C-000059`
- **Target:** Energy poverty: Too little affordable, reliable energy to run fans, cooling or refrigeration when needed. Excludes: A grid-wide outage (T01 compound, T16 context)..
- **Examples:** The energy-poverty trap
- **Near misses:** soil goes to CS-C-000006 (Concurrent heat and drought), not here; energywater goes to CS-C-000011 (Heat during power outage), not here; invisible goes to CS-C-000072 (Heat-related death), not here
- **Negative controls held back:** none
- **Cohort hash:** `39c4d11f78d90750`

## K-243: loops → Heat-related death (1)

- **Screen:** Vicious cycles read as their consequences; held: A decision that a cycle may be classified by its consequences as "about", not "causes"; or hold.
- **Rule:** the record's `id` field holds "invisible" → `CS-C-000072`
- **Target:** Heat-related death: Deaths caused or brought forward by heat, including those not recorded as heat deaths. Excludes: Illness without death..
- **Examples:** The invisible-deaths loop
- **Near misses:** soil goes to CS-C-000006 (Concurrent heat and drought), not here; energywater goes to CS-C-000011 (Heat during power outage), not here; energypoverty goes to CS-C-000059 (Energy poverty), not here
- **Negative controls held back:** none
- **Cohort hash:** `aafca67aa470c52e`

## K-244: loops → Sleep disruption (1)

- **Screen:** Vicious cycles read as their consequences; held: A decision that a cycle may be classified by its consequences as "about", not "causes"; or hold.
- **Rule:** the record's `id` field holds "sleep" → `CS-C-000074`
- **Target:** Sleep disruption: Lost or poor sleep because nights and rooms stay hot. Excludes: Insomnia unrelated to heat..
- **Examples:** The sleepless-nights loop
- **Near misses:** soil goes to CS-C-000006 (Concurrent heat and drought), not here; energywater goes to CS-C-000011 (Heat during power outage), not here; energypoverty goes to CS-C-000059 (Energy poverty), not here
- **Negative controls held back:** none
- **Cohort hash:** `6bf97ecd0f827bb9`

## K-245: loops → Learning disruption (1)

- **Screen:** Vicious cycles read as their consequences; held: A decision that a cycle may be classified by its consequences as "about", not "causes"; or hold.
- **Rule:** the record's `id` field holds "school" → `CS-C-000077`
- **Target:** Learning disruption: Lost or poorer learning because of heat: closures, absence or classrooms too hot to concentrate. Excludes: Closures for other reasons..
- **Examples:** The lost-schooling loop
- **Near misses:** soil goes to CS-C-000006 (Concurrent heat and drought), not here; energywater goes to CS-C-000011 (Heat during power outage), not here; energypoverty goes to CS-C-000059 (Energy poverty), not here
- **Negative controls held back:** none
- **Cohort hash:** `793233e1b5c379b1`

## K-246: loops → Heat-related debt (1)

- **Screen:** Vicious cycles read as their consequences; held: A decision that a cycle may be classified by its consequences as "about", not "causes"; or hold.
- **Rule:** the record's `id` field holds "debt" → `CS-C-000082`
- **Target:** Heat-related debt: Borrowing to cover costs or losses caused by heat, such as medical bills or lost harvests. Excludes: Debt for unrelated reasons..
- **Examples:** The medical-debt trap
- **Near misses:** soil goes to CS-C-000006 (Concurrent heat and drought), not here; energywater goes to CS-C-000011 (Heat during power outage), not here; energypoverty goes to CS-C-000059 (Energy poverty), not here
- **Negative controls held back:** none
- **Cohort hash:** `1ca21563438fbdea`

## K-247: loops → Health services (1)

- **Screen:** Vicious cycles read as their consequences; held: A decision that a cycle may be classified by its consequences as "about", not "causes"; or hold.
- **Rule:** the record's `id` field holds "clinic" → `CS-C-000087`
- **Target:** Health services: The system of facilities, staff and supplies that care for people. Excludes: A single clinic building (setting)..
- **Examples:** The overwhelmed-clinic loop
- **Near misses:** soil goes to CS-C-000006 (Concurrent heat and drought), not here; energywater goes to CS-C-000011 (Heat during power outage), not here; energypoverty goes to CS-C-000059 (Energy poverty), not here
- **Negative controls held back:** none
- **Cohort hash:** `312e7f73b8b5d7bb`

## K-248: loops → Food system (1)

- **Screen:** Vicious cycles read as their consequences; held: A decision that a cycle may be classified by its consequences as "about", not "causes"; or hold.
- **Rule:** the record's `id` field holds "coldgap" → `CS-C-000089`
- **Target:** Food system: Growing, storing, moving and selling food. Excludes: One farm (setting)..
- **Examples:** The storage gap
- **Near misses:** soil goes to CS-C-000006 (Concurrent heat and drought), not here; energywater goes to CS-C-000011 (Heat during power outage), not here; energypoverty goes to CS-C-000059 (Energy poverty), not here
- **Negative controls held back:** none
- **Cohort hash:** `89b3cfc94086bfba`

## K-249: loops → Governance and public finance (1)

- **Screen:** Vicious cycles read as their consequences; held: A decision that a cycle may be classified by its consequences as "about", not "causes"; or hold.
- **Rule:** the record's `id` field holds "reactive" → `CS-C-000091`
- **Target:** Governance and public finance: How public bodies plan, budget, coordinate and account for heat action. Excludes: One named city government (entity)..
- **Examples:** The reactive-spending loop
- **Near misses:** soil goes to CS-C-000006 (Concurrent heat and drought), not here; energywater goes to CS-C-000011 (Heat during power outage), not here; energypoverty goes to CS-C-000059 (Energy poverty), not here
- **Negative controls held back:** none
- **Cohort hash:** `99579945e42e949a`

## K-250: loops → Cooling demand feedback (1)

- **Screen:** Vicious cycles read as their consequences; held: A decision that a cycle may be classified by its consequences as "about", not "causes"; or hold.
- **Rule:** the record's `id` field holds "cooling" or "cooling trap" → `CS-C-000093`
- **Target:** Cooling demand feedback: Heat drives demand for cooling; inefficient cooling releases heat and emissions that raise heat further. Excludes: Efficient cooling that breaks it (intervention)..
- **Examples:** The cooling trap
- **Near misses:** soil goes to CS-C-000006 (Concurrent heat and drought), not here; energywater goes to CS-C-000011 (Heat during power outage), not here; energypoverty goes to CS-C-000059 (Energy poverty), not here
- **Negative controls held back:** none
- **Cohort hash:** `f704020ce4af6b4a`

## K-251: loops → Heat and debt feedback (1)

- **Screen:** Vicious cycles read as their consequences; held: A decision that a cycle may be classified by its consequences as "about", not "causes"; or hold.
- **Rule:** the record's `id` field holds "debt" or "medical-debt trap" → `CS-C-000094`
- **Target:** Heat and debt feedback: Heat creates costs or losses that are met by borrowing, and repaying leaves less for protection next season. Excludes: One loan (consequence)..
- **Examples:** The medical-debt trap
- **Near misses:** soil goes to CS-C-000006 (Concurrent heat and drought), not here; energywater goes to CS-C-000011 (Heat during power outage), not here; energypoverty goes to CS-C-000059 (Energy poverty), not here
- **Negative controls held back:** none
- **Cohort hash:** `d7696e407ebac0e8`

## K-252: loops → Heat and debt feedback (1)

- **Screen:** Vicious cycles read as their consequences; held: A decision that a cycle may be classified by its consequences as "about", not "causes"; or hold.
- **Rule:** the record's `id` field holds "farm-debt loop" or "farmdebt" → `CS-C-000094`
- **Target:** Heat and debt feedback: Heat creates costs or losses that are met by borrowing, and repaying leaves less for protection next season. Excludes: One loan (consequence)..
- **Examples:** The farm-debt loop
- **Near misses:** soil goes to CS-C-000006 (Concurrent heat and drought), not here; energywater goes to CS-C-000011 (Heat during power outage), not here; energypoverty goes to CS-C-000059 (Energy poverty), not here
- **Negative controls held back:** none
- **Cohort hash:** `98661ce398304597`

## K-253: loops → Learning conditions (1)

- **Screen:** Vicious cycles read as their consequences; held: A decision that a cycle may be classified by its consequences as "about", not "causes"; or hold.
- **Rule:** the record's `id` field holds "school" → `CS-C-000203`
- **Target:** Learning conditions: Classrooms and school days that support learning through heat. Excludes: Test scores without a heat link..
- **Examples:** The lost-schooling loop
- **Near misses:** soil goes to CS-C-000006 (Concurrent heat and drought), not here; energywater goes to CS-C-000011 (Heat during power outage), not here; energypoverty goes to CS-C-000059 (Energy poverty), not here
- **Negative controls held back:** none
- **Cohort hash:** `07372cff747f8470`

## K-254: loops → Unreliable water supply (1)

- **Screen:** Vicious cycles read as their consequences; held: A decision that a cycle may be classified by its consequences as "about", not "causes"; or hold.
- **Rule:** the record's `id` field holds "energywater" → `CS-C-000229`
- **Target:** Unreliable water supply: Water services in the area are intermittent or short in the hot season. Excludes: One household's access (T05)..
- **Examples:** The energy–water loop
- **Near misses:** soil goes to CS-C-000006 (Concurrent heat and drought), not here; energywater goes to CS-C-000011 (Heat during power outage), not here; energypoverty goes to CS-C-000059 (Energy poverty), not here
- **Negative controls held back:** none
- **Cohort hash:** `167d337a9d792121`

## K-255: loops → Farm-gate cold storage (1)

- **Screen:** Vicious cycles read as their consequences; held: A decision that a cycle may be classified by its consequences as "about", not "causes"; or hold.
- **Rule:** the record's `id` field holds "coldgap" → `CS-C-000233`
- **Target:** Farm-gate cold storage: Cooling and storage near the farm that keeps produce from spoiling in heat, so it need not be sold at once. Excludes: Urban retail refrigeration..
- **Examples:** The storage gap
- **Near misses:** soil goes to CS-C-000006 (Concurrent heat and drought), not here; energywater goes to CS-C-000011 (Heat during power outage), not here; energypoverty goes to CS-C-000059 (Energy poverty), not here
- **Negative controls held back:** none
- **Cohort hash:** `1f1c51a3cc92c611`

## K-256: opportunities → Grant (9)

- **Screen:** Financial instruments and products named by the record; meets them; decide separately
- **Rule:** the record's `instrument` field holds "grant" → `CS-C-000155`
- **Target:** Grant: Money given without repayment. Excludes: Procurement contracts; prizes (record separately)..
- **Examples:** APN calls for proposals 2026: CRRP and CAPaBLE; Commonwealth Foundation open grants call 2026 to 2027; GCF Readiness support: proposals accepted at any time, recommended by 31 March 2027
- **Near misses:** none in this field
- **Negative controls held back:** none
- **Cohort hash:** `09eb5729bf876d35`

## K-257: organisations → Funder (69)

- **Screen:** Roles and institutional descriptions; held: Each role read against an action, with its source; or the role terms read as descriptions only.
- **Rule:** the record's `role` field holds "funders" → `CS-C-000145`
- **Target:** Funder: An external body that provides money for an action. Excludes: The budget holder..
- **Examples:** Asia-Pacific Network for Global Change Research (APN); Ashden; A.T.E. Chandra Foundation
- **Near misses:** research goes to CS-C-000150 (Evidence provider), not here
- **Negative controls held back:** none
- **Cohort hash:** `ba9b2635dfd49196`

## K-258: organisations → Evidence provider (79)

- **Screen:** Roles and institutional descriptions; held: Each role read against an action, with its source; or the role terms read as descriptions only.
- **Rule:** the record's `role` field holds "research" → `CS-C-000150`
- **Target:** Evidence provider: A body that produces data, research or evaluation. Excludes: Advocacy alone..
- **Examples:** Aga Khan University; Alliance for an Energy Efficient Economy; ARTPARK (AI & Robotics Technology Park, IISc)
- **Near misses:** funders goes to CS-C-000145 (Funder), not here
- **Negative controls held back:** none
- **Cohort hash:** `69761cc57e67562b`

## K-259: signals → Announced (9)

- **Screen:** Stage and status of a commitment, product or activity; held: A decision on status terms, which date and source each status carries, and when a status goes stale.
- **Rule:** the record's `stage` field holds "announced" → `CS-C-000210`
- **Target:** Announced: Said in public by those responsible. A weak signal on its own. Excludes: Formal adoption..
- **Examples:** The Antalya Initiative for Health Resilience (AIR) launches on Health Day; The Antalya Compact for Energy Efficient Buildings opens for endorsement; The presidency's health theme: Dynamic and Resilient Health Systems
- **Near misses:** adopted goes to CS-C-000212 (Adopted), not here; delivered goes to CS-C-000214 (Operational), not here
- **Negative controls held back:** none
- **Cohort hash:** `6dffb4c6bf136656`

## K-260: signals → Adopted (22)

- **Screen:** Stage and status of a commitment, product or activity; held: A decision on status terms, which date and source each status carries, and when a status goes stale.
- **Rule:** the record's `stage` field holds "adopted" → `CS-C-000212`
- **Target:** Adopted: Made formal: a plan approved, a rule passed, an office set up. Excludes: Delivery..
- **Examples:** Bangladesh adopts its Health National Adaptation Plan; Bangladesh Bank asks lenders for an annual CSR budget; 59 Belém Adaptation Indicators to measure progress on adaptation
- **Near misses:** announced goes to CS-C-000210 (Announced), not here; delivered goes to CS-C-000214 (Operational), not here
- **Negative controls held back:** none
- **Cohort hash:** `339d73505a49a496`

## K-261: signals → Operational (7)

- **Screen:** Stage and status of a commitment, product or activity; held: A decision on status terms, which date and source each status carries, and when a status goes stale.
- **Rule:** the record's `stage` field holds "delivered" → `CS-C-000214`
- **Target:** Operational: Running as a regular service or programme. Excludes: Pilot..
- **Examples:** The International Accord pilots heat stress assessments at garment factories; Bangkok's heat plan opens 304 cooling centres; EESL's efficient fans and air conditioners
- **Near misses:** announced goes to CS-C-000210 (Announced), not here; adopted goes to CS-C-000212 (Adopted), not here
- **Negative controls held back:** none
- **Cohort hash:** `57d1d74d9e60cca8`

## K-262: social_protection → Social protection programme (55)

- **Screen:** Collections whose every record is one kind of thing; meets the conditions
- **Rule:** every record of the social_protection collection → `CS-C-000127`
- **Target:** Social protection programme: A public programme of cash, insurance or services that can protect households through heat. Excludes: Private insurance products (finance)..
- **Examples:** Employment Generation Programme for the Poorest; Employment Injury Scheme pilot; Family Card Programme
- **Near misses:** none in this field
- **Negative controls held back:** none
- **Cohort hash:** `c5e9f8ed97fddeff`

## K-263: social_protection → Insurance (11)

- **Screen:** Financial instruments and products named by the record; meets them; decide separately
- **Rule:** the record's `type` field holds "insurance" → `CS-C-000159`
- **Target:** Insurance: A contract that pays for defined losses in return for a premium. Excludes: Savings; relief..
- **Examples:** Employment Injury Scheme pilot; Jaminan Kecelakaan Kerja: Bukan Penerima Upah; Jaminan Kematian: Bukan Penerima Upah
- **Near misses:** none in this field
- **Negative controls held back:** none
- **Cohort hash:** `e774cdc19e950262`

## K-264: solutions → Nature-based measure (6)

- **Screen:** The solution family a record belongs to; meets the conditions
- **Rule:** the record's `family` field holds "Nature-based and rural cooling" → `CS-C-000109`
- **Target:** Nature-based measure: Using plants, soil and water to cool places. Excludes: Grey infrastructure..
- **Examples:** Shade-tree agroforestry for crops; Shade-net structures for crop microclimate protection; Artificial shade shelters for livestock
- **Near misses:** building_envelope_roofs goes to CS-C-000111 (Built-environment measure), not here; Building envelope: facades, windows and external shading goes to CS-C-000111 (Built-environment measure), not here; ventilation_and_thermal_storage goes to CS-C-000111 (Built-environment measure), not here
- **Negative controls held back:** none
- **Cohort hash:** `6094554d12d6a0a6`

## K-265: solutions → Built-environment measure (9)

- **Screen:** The solution family a record belongs to; meets the conditions
- **Rule:** the record's `family` field holds "building_envelope_roofs" → `CS-C-000111`
- **Target:** Built-environment measure: Changes to buildings, roofs, streets and public spaces. Excludes: Equipment you plug in..
- **Examples:** Solar-reflective roof coatings; Reflective single-ply roof membranes; Secondary or false ceiling with an air gap
- **Near misses:** Nature-based and rural cooling goes to CS-C-000109 (Nature-based measure), not here; evaporative_air_cooling goes to CS-C-000115 (Cooling equipment), not here; humidity_managed_cooling goes to CS-C-000115 (Cooling equipment), not here
- **Negative controls held back:** none
- **Cohort hash:** `0986999503cd3aeb`

## K-266: solutions → Built-environment measure (11)

- **Screen:** The solution family a record belongs to; meets the conditions
- **Rule:** the record's `family` field holds "Building envelope: facades, windows and external shading" → `CS-C-000111`
- **Target:** Built-environment measure: Changes to buildings, roofs, streets and public spaces. Excludes: Equipment you plug in..
- **Examples:** Climbing-plant green facades and trellises; External fabric awnings; Exterior fabric roller screens
- **Near misses:** Nature-based and rural cooling goes to CS-C-000109 (Nature-based measure), not here; evaporative_air_cooling goes to CS-C-000115 (Cooling equipment), not here; humidity_managed_cooling goes to CS-C-000115 (Cooling equipment), not here
- **Negative controls held back:** none
- **Cohort hash:** `162c41290e402669`

## K-267: solutions → Built-environment measure (8)

- **Screen:** The solution family a record belongs to; meets the conditions
- **Rule:** the record's `family` field holds "ventilation_and_thermal_storage" → `CS-C-000111`
- **Target:** Built-environment measure: Changes to buildings, roofs, streets and public spaces. Excludes: Equipment you plug in..
- **Examples:** Courtyards and open air wells; Cross ventilation through connected openings; Earth–air tunnels / buried-air heat exchangers
- **Near misses:** Nature-based and rural cooling goes to CS-C-000109 (Nature-based measure), not here; evaporative_air_cooling goes to CS-C-000115 (Cooling equipment), not here; humidity_managed_cooling goes to CS-C-000115 (Cooling equipment), not here
- **Negative controls held back:** none
- **Cohort hash:** `79c58120e020ebaa`

## K-268: solutions → Built-environment measure (5)

- **Screen:** The solution family a record belongs to; meets the conditions
- **Rule:** the record's `family` field holds "materials" → `CS-C-000111`
- **Target:** Built-environment measure: Changes to buildings, roofs, streets and public spaces. Excludes: Equipment you plug in..
- **Examples:** Engineered or plastered bamboo wall assembly; Bio-based phase-change thermal storage in wall panels (emerging); Compressed-earth block envelope with designed insulation and heat release
- **Near misses:** Nature-based and rural cooling goes to CS-C-000109 (Nature-based measure), not here; evaporative_air_cooling goes to CS-C-000115 (Cooling equipment), not here; humidity_managed_cooling goes to CS-C-000115 (Cooling equipment), not here
- **Negative controls held back:** none
- **Cohort hash:** `cf96967a17b2be5e`

## K-269: solutions → Cooling equipment (2)

- **Screen:** The solution family a record belongs to; meets the conditions
- **Rule:** the record's `family` field holds "evaporative_air_cooling" → `CS-C-000115`
- **Target:** Cooling equipment: Devices that move or cool air. Excludes: Building design..
- **Examples:** Powered direct evaporative air cooler; Indirect/dew-point evaporative cooling
- **Near misses:** Nature-based and rural cooling goes to CS-C-000109 (Nature-based measure), not here; building_envelope_roofs goes to CS-C-000111 (Built-environment measure), not here; Building envelope: facades, windows and external shading goes to CS-C-000111 (Built-environment measure), not here
- **Negative controls held back:** none
- **Cohort hash:** `124b087fc4066d39`

## K-270: solutions → Cooling equipment (1)

- **Screen:** The solution family a record belongs to; meets the conditions
- **Rule:** the record's `family` field holds "humidity_managed_cooling" → `CS-C-000115`
- **Target:** Cooling equipment: Devices that move or cool air. Excludes: Building design..
- **Examples:** Integrated dehumidification with separate sensible cooling
- **Near misses:** Nature-based and rural cooling goes to CS-C-000109 (Nature-based measure), not here; building_envelope_roofs goes to CS-C-000111 (Built-environment measure), not here; Building envelope: facades, windows and external shading goes to CS-C-000111 (Built-environment measure), not here
- **Negative controls held back:** none
- **Cohort hash:** `2ad681ab5c733a90`

## K-271: solutions → Cooling equipment (3)

- **Screen:** The solution family a record belongs to; meets the conditions
- **Rule:** the record's `family` field holds "personal cooling" → `CS-C-000115`
- **Target:** Cooling equipment: Devices that move or cool air. Excludes: Building design..
- **Examples:** Circulating-liquid personal cooling vest; PCM or ice-pack cooling vest; Wetted garments or towels, including fan-assisted clothing
- **Near misses:** Nature-based and rural cooling goes to CS-C-000109 (Nature-based measure), not here; building_envelope_roofs goes to CS-C-000111 (Built-environment measure), not here; Building envelope: facades, windows and external shading goes to CS-C-000111 (Built-environment measure), not here
- **Negative controls held back:** none
- **Cohort hash:** `559706a38dd308ad`

## K-272: solutions → Fan (3)

- **Screen:** The solution family a record belongs to; meets the conditions
- **Rule:** the record's `family` field holds "Fans and fan-assisted cooling" → `CS-C-000116`
- **Target:** Fan: A device that moves air. Excludes: Evaporative coolers..
- **Examples:** Efficient BLDC ceiling fans; Efficient DC table/pedestal fans, including solar-home-system operation; Coordinated fans and higher-setpoint air conditioning
- **Near misses:** Nature-based and rural cooling goes to CS-C-000109 (Nature-based measure), not here; building_envelope_roofs goes to CS-C-000111 (Built-environment measure), not here; Building envelope: facades, windows and external shading goes to CS-C-000111 (Built-environment measure), not here
- **Negative controls held back:** none
- **Cohort hash:** `3bf2bed572bc6bfb`

## K-273: solutions → Air conditioning and mechanical cooling (1)

- **Screen:** The solution family a record belongs to; meets the conditions
- **Rule:** the record's `family` field holds "vapour_compression_cooling" → `CS-C-000117`
- **Target:** Air conditioning and mechanical cooling: Compressor-based cooling that removes heat from indoor air. Excludes: Fans; evaporative coolers..
- **Examples:** Efficient variable-speed/inverter room air conditioner
- **Near misses:** Nature-based and rural cooling goes to CS-C-000109 (Nature-based measure), not here; building_envelope_roofs goes to CS-C-000111 (Built-environment measure), not here; Building envelope: facades, windows and external shading goes to CS-C-000111 (Built-environment measure), not here
- **Negative controls held back:** none
- **Cohort hash:** `746785c42b4f58b0`

## K-274: solutions → Work arrangement (7)

- **Screen:** The solution family a record belongs to; meets the conditions
- **Rule:** the record's `family` field holds "Work" → `CS-C-000118`
- **Target:** Work arrangement: Changes in how and when work is done. Excludes: Building changes at a workplace..
- **Examples:** Gradual heat acclimatisation with protected work organisation; Heat-focused inspections and compliance follow-up; Enforceable occupational heat-protection duties
- **Near misses:** Nature-based and rural cooling goes to CS-C-000109 (Nature-based measure), not here; building_envelope_roofs goes to CS-C-000111 (Built-environment measure), not here; Building envelope: facades, windows and external shading goes to CS-C-000111 (Built-environment measure), not here
- **Negative controls held back:** none
- **Cohort hash:** `2769dca609c795b3`

## K-275: solutions → Cooling place (1)

- **Screen:** The solution family a record belongs to; meets the conditions
- **Rule:** the record's `family` field holds "cooled places" → `CS-C-000124`
- **Target:** Cooling place: A space opened for people to rest out of the heat, by day or night. Excludes: Someone's own cooled home..
- **Examples:** Mechanically cooled worker rest shelter
- **Near misses:** Nature-based and rural cooling goes to CS-C-000109 (Nature-based measure), not here; building_envelope_roofs goes to CS-C-000111 (Built-environment measure), not here; Building envelope: facades, windows and external shading goes to CS-C-000111 (Built-environment measure), not here
- **Negative controls held back:** none
- **Cohort hash:** `24492a1c0cbd95b2`

## K-276: solutions → Cooling place (1)

- **Screen:** The solution family a record belongs to; meets the conditions
- **Rule:** the record's `family` field holds "cooled places" or "cooling centre" → `CS-C-000124`
- **Target:** Cooling place: A space opened for people to rest out of the heat, by day or night. Excludes: Someone's own cooled home..
- **Examples:** Public air-conditioned cooling centre or shared refuge
- **Near misses:** Nature-based and rural cooling goes to CS-C-000109 (Nature-based measure), not here; building_envelope_roofs goes to CS-C-000111 (Built-environment measure), not here; Building envelope: facades, windows and external shading goes to CS-C-000111 (Built-environment measure), not here
- **Negative controls held back:** none
- **Cohort hash:** `0626541c32dd3c68`

## K-277: solutions → Dwelling (4)

- **Screen:** Described settings: where a record says it applies; meets the conditions
- **Rule:** the record's `places` field holds "homes" → `CS-C-000030`
- **Target:** Dwelling: A home where people sleep, rest and care for others. Excludes: A home used mainly as a workshop (home-based workplace, also tagged)..
- **Examples:** Public air-conditioned cooling centre or shared refuge; Climate-responsive street orientation and canyon geometry; Public parks with shade and permeable planted ground
- **Near misses:** work goes to CS-C-000032 (Workplace), not here; markets \| neighbourhoods goes to CS-C-000034 (Market or vending area), not here; market \| markets \| neighbourhoods goes to CS-C-000034 (Market or vending area), not here
- **Negative controls held back:** none
- **Cohort hash:** `a9eea5f3095c62aa`

## K-278: solutions → Workplace (1)

- **Screen:** Described settings: where a record says it applies; meets the conditions
- **Rule:** the record's `places` field holds "work" → `CS-C-000032`
- **Target:** Workplace: Any place where people work, paid or unpaid. Excludes: Travel to work (transit)..
- **Examples:** Validated cold transport: freeze-preventive vaccine carriers
- **Near misses:** homes goes to CS-C-000030 (Dwelling), not here; markets \| neighbourhoods goes to CS-C-000034 (Market or vending area), not here; market \| markets \| neighbourhoods goes to CS-C-000034 (Market or vending area), not here
- **Negative controls held back:** none
- **Cohort hash:** `4ffd59982579a87c`

## K-279: solutions → Market or vending area (40)

- **Screen:** Described settings: where a record says it applies; meets the conditions
- **Rule:** the record's `places` field holds "markets" or "neighbourhoods" → `CS-C-000034`
- **Target:** Market or vending area: A place where goods are sold in the open or under light cover, whoever owns it. Excludes: Who manages the market (a governance attribute of an entity)..
- **Examples:** Efficient BLDC ceiling fans; Mechanically cooled worker rest shelter; Efficient DC table/pedestal fans, including solar-home-system operation
- **Near misses:** homes goes to CS-C-000030 (Dwelling), not here; work goes to CS-C-000032 (Workplace), not here; schools goes to CS-C-000040 (School and childcare), not here
- **Negative controls held back:** none
- **Cohort hash:** `2afc740b55080a71`

## K-280: solutions → Market or vending area (1)

- **Screen:** Described settings: where a record says it applies; meets the conditions
- **Rule:** the record's `places` field holds "market" or "markets" or "neighbourhoods" → `CS-C-000034`
- **Target:** Market or vending area: A place where goods are sold in the open or under light cover, whoever owns it. Excludes: Who manages the market (a governance attribute of an entity)..
- **Examples:** Public shade structures, sails and market/queue canopies
- **Near misses:** homes goes to CS-C-000030 (Dwelling), not here; work goes to CS-C-000032 (Workplace), not here; schools goes to CS-C-000040 (School and childcare), not here
- **Negative controls held back:** none
- **Cohort hash:** `8770f321aef99d89`

## K-281: solutions → Market or vending area (2)

- **Screen:** Described settings: where a record says it applies; meets the conditions
- **Rule:** the record's `places` field holds "markets" → `CS-C-000034`
- **Target:** Market or vending area: A place where goods are sold in the open or under light cover, whoever owns it. Excludes: Who manages the market (a governance attribute of an entity)..
- **Examples:** Mobile shaded rest shelters for agricultural workers; Worksite WBGT monitoring linked to heat protection
- **Near misses:** homes goes to CS-C-000030 (Dwelling), not here; work goes to CS-C-000032 (Workplace), not here; schools goes to CS-C-000040 (School and childcare), not here
- **Negative controls held back:** none
- **Cohort hash:** `0fb874d8d2e44031`

## K-282: solutions → School and childcare (1)

- **Screen:** Described settings: where a record says it applies; meets the conditions
- **Rule:** the record's `places` field holds "schools" → `CS-C-000040`
- **Target:** School and childcare: Places where children learn or are cared for. Excludes: Universities (a workplace and learning place for adults)..
- **Examples:** Public parks with shade and permeable planted ground
- **Near misses:** homes goes to CS-C-000030 (Dwelling), not here; work goes to CS-C-000032 (Workplace), not here; markets \| neighbourhoods goes to CS-C-000034 (Market or vending area), not here
- **Negative controls held back:** none
- **Cohort hash:** `64dacc8aff2dba6c`

## K-283: solutions → Transit stop and waiting area (11)

- **Screen:** Described settings: where a record says it applies; meets the conditions
- **Rule:** the record's `places` field holds "neighbourhoods" or "waiting" → `CS-C-000042`
- **Target:** Transit stop and waiting area: Places where people wait for or ride public transport. Excludes: The roads themselves (street)..
- **Examples:** Efficient BLDC ceiling fans; Efficient DC table/pedestal fans, including solar-home-system operation; Coordinated fans and higher-setpoint air conditioning
- **Near misses:** homes goes to CS-C-000030 (Dwelling), not here; work goes to CS-C-000032 (Workplace), not here; markets \| neighbourhoods goes to CS-C-000034 (Market or vending area), not here
- **Negative controls held back:** none
- **Cohort hash:** `b2a5f42a96f101df`

## K-291: solutions → Electricity supply (84)

- **Screen:** Systems and sectors a record touches; held: A decision that "relates to" is meant, and either a broader energy term or energy left unmapped.
- **Rule:** the record's `systems` field holds "energy" → `CS-C-000085`
- **Target:** Electricity supply: Generation, grids and distribution that power cooling and services. Excludes: A household's ability to pay (energy poverty)..
- **Examples:** Efficient BLDC ceiling fans; Circulating-liquid personal cooling vest; Mechanically cooled worker rest shelter
- **Near misses:** water goes to CS-C-000086 (Water services), not here; health goes to CS-C-000087 (Health services), not here; food goes to CS-C-000089 (Food system), not here
- **Negative controls held back:** none
- **Cohort hash:** `b214cdcb912481fa`

## K-292: solutions → Electricity supply (1)

- **Screen:** Systems and sectors a record touches; held: A decision that "relates to" is meant, and either a broader energy term or energy left unmapped.
- **Rule:** the record's `systems` field holds "energy" or "power" → `CS-C-000085`
- **Target:** Electricity supply: Generation, grids and distribution that power cooling and services. Excludes: A household's ability to pay (energy poverty)..
- **Examples:** Resilient power for health-facility cooling and cold-chain loads
- **Near misses:** water goes to CS-C-000086 (Water services), not here; health goes to CS-C-000087 (Health services), not here; food goes to CS-C-000089 (Food system), not here
- **Negative controls held back:** none
- **Cohort hash:** `0b3a2ca0b16f2e6e`

## K-293: solutions → Water services (38)

- **Screen:** Systems and sectors a record touches; held: A decision that "relates to" is meant, and either a broader energy term or energy left unmapped.
- **Rule:** the record's `systems` field holds "water" → `CS-C-000086`
- **Target:** Water services: Water supply, sanitation and drainage systems. Excludes: One household's access (T05)..
- **Examples:** Integrated dehumidification with separate sensible cooling; Powered direct evaporative air cooler; Efficient variable-speed/inverter room air conditioner
- **Near misses:** energy goes to CS-C-000085 (Electricity supply), not here; energy \| power goes to CS-C-000085 (Electricity supply), not here; health goes to CS-C-000087 (Health services), not here
- **Negative controls held back:** none
- **Cohort hash:** `43770ad407b8b72c`

## K-294: solutions → Health services (115)

- **Screen:** Systems and sectors a record touches; held: A decision that "relates to" is meant, and either a broader energy term or energy left unmapped.
- **Rule:** the record's `systems` field holds "health" → `CS-C-000087`
- **Target:** Health services: The system of facilities, staff and supplies that care for people. Excludes: A single clinic building (setting)..
- **Examples:** Efficient BLDC ceiling fans; Circulating-liquid personal cooling vest; Mechanically cooled worker rest shelter
- **Near misses:** energy goes to CS-C-000085 (Electricity supply), not here; energy \| power goes to CS-C-000085 (Electricity supply), not here; water goes to CS-C-000086 (Water services), not here
- **Negative controls held back:** none
- **Cohort hash:** `ae2101888fed314c`

## K-295: solutions → Food system (9)

- **Screen:** Systems and sectors a record touches; held: A decision that "relates to" is meant, and either a broader energy term or energy left unmapped.
- **Rule:** the record's `systems` field holds "food" → `CS-C-000089`
- **Target:** Food system: Growing, storing, moving and selling food. Excludes: One farm (setting)..
- **Examples:** Shared solar-powered food cold rooms; Brick-and-wet-sand zero-energy produce chamber; Clay pot-in-pot or pot-in-dish produce cooler
- **Near misses:** energy goes to CS-C-000085 (Electricity supply), not here; energy \| power goes to CS-C-000085 (Electricity supply), not here; water goes to CS-C-000086 (Water services), not here
- **Negative controls held back:** none
- **Cohort hash:** `f90d95bab42deab7`

## K-296: solutions → Work and household economy (50)

- **Screen:** Systems and sectors a record touches; held: A decision that "relates to" is meant, and either a broader energy term or energy left unmapped.
- **Rule:** the record's `systems` field holds "work" → `CS-C-000090`
- **Target:** Work and household economy: Jobs, earnings and household budgets as a system that heat strains. Excludes: A firm's balance sheet (finance entity)..
- **Examples:** Efficient BLDC ceiling fans; Circulating-liquid personal cooling vest; Mechanically cooled worker rest shelter
- **Near misses:** energy goes to CS-C-000085 (Electricity supply), not here; energy \| power goes to CS-C-000085 (Electricity supply), not here; water goes to CS-C-000086 (Water services), not here
- **Negative controls held back:** none
- **Cohort hash:** `1f3aea703402abd6`

## K-297: solutions → Governance and public finance (75)

- **Screen:** Systems and sectors a record touches; held: A decision that "relates to" is meant, and either a broader energy term or energy left unmapped.
- **Rule:** the record's `systems` field holds "gov" → `CS-C-000091`
- **Target:** Governance and public finance: How public bodies plan, budget, coordinate and account for heat action. Excludes: One named city government (entity)..
- **Examples:** Mechanically cooled worker rest shelter; Integrated dehumidification with separate sensible cooling; Powered direct evaporative air cooler
- **Near misses:** energy goes to CS-C-000085 (Electricity supply), not here; energy \| power goes to CS-C-000085 (Electricity supply), not here; water goes to CS-C-000086 (Water services), not here
- **Negative controls held back:** none
- **Cohort hash:** `239c91250ddb6abd`

## K-298: solutions_sx → Humid climate (15)

- **Screen:** Climatic conditions named by the record; meets the conditions
- **Rule:** the record's `climates` field holds "hot-humid" → `CS-C-000221`
- **Target:** Humid climate: A climate where heat usually comes with high humidity. Excludes: A humid day in a dry climate..
- **Examples:** Rumen bolus sensors to detect heat stress in individual dairy cows; Sprinklers or soakers with fans for dairy cattle; Portable refrigerant-based cooling where cold-water immersion is not possible
- **Near misses:** hot-dry goes to CS-C-000222 (Dry climate), not here
- **Negative controls held back:** none
- **Cohort hash:** `e7a2baecf48471a6`

## K-299: solutions_sx → Dry climate (16)

- **Screen:** Climatic conditions named by the record; meets the conditions
- **Rule:** the record's `climates` field holds "hot-dry" → `CS-C-000222`
- **Target:** Dry climate: An arid or semi-arid climate where heat is usually dry. Excludes: A dry spell in a humid climate..
- **Examples:** Reflective mineral particle films (such as kaolin) on fruit crops; Rumen bolus sensors to detect heat stress in individual dairy cows; Sprinklers or soakers with fans for dairy cattle
- **Near misses:** hot-humid goes to CS-C-000221 (Humid climate), not here
- **Negative controls held back:** none
- **Cohort hash:** `087d1de520f8e80a`

## K-300: solutions_sx → Dwelling (3)

- **Screen:** Described settings: where a record says it applies; meets the conditions
- **Rule:** the record's `setting` field holds "homes" → `CS-C-000030`
- **Target:** Dwelling: A home where people sleep, rest and care for others. Excludes: A home used mainly as a workshop (home-based workplace, also tagged)..
- **Examples:** Doorstep rations when early-childhood centres close for heat; Sharing heavy household work in hot weather during pregnancy and after birth; Skin wetting instead of electric fans in very hot, dry heat
- **Near misses:** work goes to CS-C-000032 (Workplace), not here; workplaces goes to CS-C-000032 (Workplace), not here; farms goes to CS-C-000037 (Farm and field), not here
- **Negative controls held back:** none
- **Cohort hash:** `4678cd5802f7bc82`

## K-301: solutions_sx → Workplace (3)

- **Screen:** Described settings: where a record says it applies; meets the conditions
- **Rule:** the record's `setting` field holds "work" → `CS-C-000032`
- **Target:** Workplace: Any place where people work, paid or unpaid. Excludes: Travel to work (transit)..
- **Examples:** Portable refrigerant-based cooling where cold-water immersion is not possible; Electric cooking in institutional and commercial kitchens to reduce cooks' heat exposure; On-site cold-water immersion for exertional heat stroke
- **Near misses:** homes goes to CS-C-000030 (Dwelling), not here; farms goes to CS-C-000037 (Farm and field), not here; farms \| field goes to CS-C-000037 (Farm and field), not here
- **Negative controls held back:** none
- **Cohort hash:** `cf7a998d681fb3ae`

## K-302: solutions_sx → Workplace (2)

- **Screen:** Described settings: where a record says it applies; meets the conditions
- **Rule:** the record's `setting` field holds "workplaces" → `CS-C-000032`
- **Target:** Workplace: Any place where people work, paid or unpaid. Excludes: Travel to work (transit)..
- **Examples:** Recovery cooling between tasks for workers in heavy protective clothing; Ice slurry or cold drinks for workers in the heat
- **Near misses:** homes goes to CS-C-000030 (Dwelling), not here; farms goes to CS-C-000037 (Farm and field), not here; farms \| field goes to CS-C-000037 (Farm and field), not here
- **Negative controls held back:** none
- **Cohort hash:** `fa434001b33b7b88`

## K-303: solutions_sx → Farm and field (10)

- **Screen:** Described settings: where a record says it applies; meets the conditions
- **Rule:** the record's `setting` field holds "farms" → `CS-C-000037`
- **Target:** Farm and field: Fields, orchards, pastures and farmyards where crops and animals are raised. Excludes: Food markets and cold stores (market or storage)..
- **Examples:** Reflective mineral particle films (such as kaolin) on fruit crops; Rumen bolus sensors to detect heat stress in individual dairy cows; Sprinklers or soakers with fans for dairy cattle
- **Near misses:** homes goes to CS-C-000030 (Dwelling), not here; work goes to CS-C-000032 (Workplace), not here; workplaces goes to CS-C-000032 (Workplace), not here
- **Negative controls held back:** none
- **Cohort hash:** `b96e5a58efdee6ce`

## K-304: solutions_sx → Farm and field (1)

- **Screen:** Described settings: where a record says it applies; meets the conditions
- **Rule:** the record's `setting` field holds "farms" or "field" → `CS-C-000037`
- **Target:** Farm and field: Fields, orchards, pastures and farmyards where crops and animals are raised. Excludes: Food markets and cold stores (market or storage)..
- **Examples:** Pre-cool fresh produce to remove field heat
- **Near misses:** homes goes to CS-C-000030 (Dwelling), not here; work goes to CS-C-000032 (Workplace), not here; workplaces goes to CS-C-000032 (Workplace), not here
- **Negative controls held back:** none
- **Cohort hash:** `af7b6ce82d9ccbaf`

## K-305: solutions_sx → School and childcare (1)

- **Screen:** Described settings: where a record says it applies; meets the conditions
- **Rule:** the record's `setting` field holds "schools" → `CS-C-000040`
- **Target:** School and childcare: Places where children learn or are cared for. Excludes: Universities (a workplace and learning place for adults)..
- **Examples:** Doorstep rations when early-childhood centres close for heat
- **Near misses:** homes goes to CS-C-000030 (Dwelling), not here; work goes to CS-C-000032 (Workplace), not here; workplaces goes to CS-C-000032 (Workplace), not here
- **Negative controls held back:** none
- **Cohort hash:** `7b835aac63aab336`

## K-306: systems → Electricity supply (1)

- **Screen:** Systems and sectors a record touches; held: A decision that "relates to" is meant, and either a broader energy term or energy left unmapped.
- **Rule:** the record's `id` field holds "energy" → `CS-C-000085`
- **Target:** Electricity supply: Generation, grids and distribution that power cooling and services. Excludes: A household's ability to pay (energy poverty)..
- **Examples:** Energy
- **Near misses:** water goes to CS-C-000086 (Water services), not here; health goes to CS-C-000087 (Health services), not here; education goes to CS-C-000088 (Education), not here
- **Negative controls held back:** none
- **Cohort hash:** `ad142d63789ec674`

## K-307: systems → Water services (1)

- **Screen:** Systems and sectors a record touches; held: A decision that "relates to" is meant, and either a broader energy term or energy left unmapped.
- **Rule:** the record's `id` field holds "water" → `CS-C-000086`
- **Target:** Water services: Water supply, sanitation and drainage systems. Excludes: One household's access (T05)..
- **Examples:** Water
- **Near misses:** energy goes to CS-C-000085 (Electricity supply), not here; health goes to CS-C-000087 (Health services), not here; education goes to CS-C-000088 (Education), not here
- **Negative controls held back:** none
- **Cohort hash:** `aeb75409c758473c`

## K-308: systems → Health services (1)

- **Screen:** Systems and sectors a record touches; held: A decision that "relates to" is meant, and either a broader energy term or energy left unmapped.
- **Rule:** the record's `id` field holds "health" → `CS-C-000087`
- **Target:** Health services: The system of facilities, staff and supplies that care for people. Excludes: A single clinic building (setting)..
- **Examples:** Health
- **Near misses:** energy goes to CS-C-000085 (Electricity supply), not here; water goes to CS-C-000086 (Water services), not here; education goes to CS-C-000088 (Education), not here
- **Negative controls held back:** none
- **Cohort hash:** `ed900a047b26d7bf`

## K-309: systems → Education (1)

- **Screen:** Systems and sectors a record touches; held: A decision that "relates to" is meant, and either a broader energy term or energy left unmapped.
- **Rule:** the record's `id` field holds "education" → `CS-C-000088`
- **Target:** Education: Schools, childcare and their calendars, staff and buildings as a system. Excludes: One classroom (setting)..
- **Examples:** Education
- **Near misses:** energy goes to CS-C-000085 (Electricity supply), not here; water goes to CS-C-000086 (Water services), not here; health goes to CS-C-000087 (Health services), not here
- **Negative controls held back:** none
- **Cohort hash:** `1f3b94deaeff13b0`

## K-310: systems → Food system (1)

- **Screen:** Systems and sectors a record touches; held: A decision that "relates to" is meant, and either a broader energy term or energy left unmapped.
- **Rule:** the record's `id` field holds "food" → `CS-C-000089`
- **Target:** Food system: Growing, storing, moving and selling food. Excludes: One farm (setting)..
- **Examples:** Food and agriculture
- **Near misses:** energy goes to CS-C-000085 (Electricity supply), not here; water goes to CS-C-000086 (Water services), not here; health goes to CS-C-000087 (Health services), not here
- **Negative controls held back:** none
- **Cohort hash:** `7001d8294c2fc4c4`

## K-311: systems → Work and household economy (1)

- **Screen:** Systems and sectors a record touches; held: A decision that "relates to" is meant, and either a broader energy term or energy left unmapped.
- **Rule:** the record's `id` field holds "work" → `CS-C-000090`
- **Target:** Work and household economy: Jobs, earnings and household budgets as a system that heat strains. Excludes: A firm's balance sheet (finance entity)..
- **Examples:** Work and economy
- **Near misses:** energy goes to CS-C-000085 (Electricity supply), not here; water goes to CS-C-000086 (Water services), not here; health goes to CS-C-000087 (Health services), not here
- **Negative controls held back:** none
- **Cohort hash:** `0fa59b9717365941`

## K-312: systems → Governance and public finance (1)

- **Screen:** Systems and sectors a record touches; held: A decision that "relates to" is meant, and either a broader energy term or energy left unmapped.
- **Rule:** the record's `id` field holds "gov" → `CS-C-000091`
- **Target:** Governance and public finance: How public bodies plan, budget, coordinate and account for heat action. Excludes: One named city government (entity)..
- **Examples:** Governance and finance
- **Near misses:** energy goes to CS-C-000085 (Electricity supply), not here; water goes to CS-C-000086 (Water services), not here; health goes to CS-C-000087 (Health services), not here
- **Negative controls held back:** none
- **Cohort hash:** `9cdd49852b058608`
