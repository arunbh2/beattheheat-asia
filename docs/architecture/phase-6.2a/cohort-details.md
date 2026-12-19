# Cohort details, packet 01f16fcaa0efa0d0

One section per ready cohort. Written by `node tools/taxonomy/packet-62a.js`; members with fingerprints are in `cohort-members.csv`.

## K-001: at_risk → Older persons (1)

- **Rule:** the record's `id` field holds "older" or "older people" → `CS-C-000045`. Classifier reason: the codebook cites this record (data/core/AT_RISK.json, id=older)
- **Target:** Older persons (`CS-C-000045`, facet T04): Older adults, by the age a source uses. Includes: Older age is the reason for inclusion.. Excludes: Retired workers named only as pensioners..
- **Examples:** Older people
- **Near misses (other values of the same field, sent elsewhere):** disability \| persons with disabilities goes to CS-C-000047 (Persons with disabilities), not here; workers goes to CS-C-000048 (Heat-exposed workers), not here; farmers goes to CS-C-000054 (Smallholder farmers and farm workers), not here
- **Negative controls held back:** none
- **What approval means:** The record's own id field reads "older" and "older people", which the lookup maps to Older persons. The tag describes what the record is about; it does not report delivery, effectiveness or measured outcomes.
- **Members (1):** at_risk:older. Cohort hash `3240f411091d6887`.

## K-002: at_risk → Persons with disabilities (1)

- **Rule:** the record's `id` field holds "disability" or "persons with disabilities" → `CS-C-000047`. Classifier reason: exact controlled value
- **Target:** Persons with disabilities (`CS-C-000047`, facet T04): Persons with long-term physical, mental, intellectual or sensory impairments who meet barriers in heat. Includes: Disability is named by the source.. Excludes: A temporary injury..
- **Examples:** Persons with disabilities or long-term illness
- **Near misses (other values of the same field, sent elsewhere):** older \| older people goes to CS-C-000045 (Older persons), not here; workers goes to CS-C-000048 (Heat-exposed workers), not here; farmers goes to CS-C-000054 (Smallholder farmers and farm workers), not here
- **Negative controls held back:** none
- **What approval means:** The record's own id field reads "disability" and "persons with disabilities", which the lookup maps to Persons with disabilities. The tag describes what the record is about; it does not report delivery, effectiveness or measured outcomes.
- **Members (1):** at_risk:disability. Cohort hash `757a71f35a130caf`.

## K-003: at_risk → Heat-exposed workers (1)

- **Rule:** the record's `id` field holds "workers" → `CS-C-000048`. Classifier reason: the codebook cites this record (data/core/AT_RISK.json, id=workers)
- **Target:** Heat-exposed workers (`CS-C-000048`, facet T04): People whose work places them in heat. Includes: Work is the route to exposure.. Excludes: Residents who are not working..
- **Examples:** Workers in heat-exposed jobs
- **Near misses (other values of the same field, sent elsewhere):** older \| older people goes to CS-C-000045 (Older persons), not here; disability \| persons with disabilities goes to CS-C-000047 (Persons with disabilities), not here; farmers goes to CS-C-000054 (Smallholder farmers and farm workers), not here
- **Negative controls held back:** none
- **What approval means:** The record's own id field reads "workers", which the lookup maps to Heat-exposed workers. The tag describes what the record is about; it does not report delivery, effectiveness or measured outcomes.
- **Members (1):** at_risk:workers. Cohort hash `a8e50a9d14e5f44d`.

## K-004: at_risk → Smallholder farmers and farm workers (1)

- **Rule:** the record's `id` field holds "farmers" → `CS-C-000054`. Classifier reason: the codebook cites this record (data/core/AT_RISK.json, id=farmers)
- **Target:** Smallholder farmers and farm workers (`CS-C-000054`, facet T04): People who farm small plots or work on farms for wages. Includes: Farming livelihoods.. Excludes: Agribusiness owners..
- **Examples:** Smallholder and rainfed farming households
- **Near misses (other values of the same field, sent elsewhere):** older \| older people goes to CS-C-000045 (Older persons), not here; disability \| persons with disabilities goes to CS-C-000047 (Persons with disabilities), not here; workers goes to CS-C-000048 (Heat-exposed workers), not here
- **Negative controls held back:** none
- **What approval means:** The record's own id field reads "farmers", which the lookup maps to Smallholder farmers and farm workers. The tag describes what the record is about; it does not report delivery, effectiveness or measured outcomes.
- **Members (1):** at_risk:farmers. Cohort hash `89136fda32cb2580`.

## K-005: at_risk → Women and gender-excluded groups (1)

- **Rule:** the record's `id` field holds "women" → `CS-C-000056`. Classifier reason: exact controlled value
- **Target:** Women and gender-excluded groups (`CS-C-000056`, facet T04): People whose gender shapes their exposure, their say over protection, or their access to it. Includes: A source names gender as part of the circumstance.. Excludes: Sex as a biological variable in a physiology study (keep as stated)..
- **Examples:** Women whose livelihoods are held back by unequal access
- **Near misses (other values of the same field, sent elsewhere):** older \| older people goes to CS-C-000045 (Older persons), not here; disability \| persons with disabilities goes to CS-C-000047 (Persons with disabilities), not here; workers goes to CS-C-000048 (Heat-exposed workers), not here
- **Negative controls held back:** none
- **What approval means:** The record's own id field reads "women", which the lookup maps to Women and gender-excluded groups. The tag describes what the record is about; it does not report delivery, effectiveness or measured outcomes.
- **Members (1):** at_risk:women. Cohort hash `b239650ff10d2e67`.

## K-006: at_risk → Tenants and informal settlement residents (1)

- **Rule:** the record's `id` field holds "settlements" → `CS-C-000057`. Classifier reason: the codebook cites this record (data/core/AT_RISK.json, id=settlements)
- **Target:** Tenants and informal settlement residents (`CS-C-000057`, facet T04): People who rent their home or live without secure title, so cannot easily change the building. Includes: Tenure limits who can alter the home.. Excludes: Owners of a house..
- **Examples:** People in informal settlements
- **Near misses (other values of the same field, sent elsewhere):** older \| older people goes to CS-C-000045 (Older persons), not here; disability \| persons with disabilities goes to CS-C-000047 (Persons with disabilities), not here; workers goes to CS-C-000048 (Heat-exposed workers), not here
- **Negative controls held back:** none
- **What approval means:** The record's own id field reads "settlements", which the lookup maps to Tenants and informal settlement residents. The tag describes what the record is about; it does not report delivery, effectiveness or measured outcomes.
- **Members (1):** at_risk:settlements. Cohort hash `cf7fbbe3d3f9f478`.

## K-007: at_risk → Coastal setting (1)

- **Rule:** the record's `id` field holds "coastal" → `CS-C-000223`. Classifier reason: the codebook cites this record (data/core/AT_RISK.json, id=coastal)
- **Target:** Coastal setting (`CS-C-000223`, facet T16): A place on or near a coast, as a source states. Includes: Coastal location.. Excludes: River delta inland..
- **Examples:** Coastal and riverine communities
- **Near misses (other values of the same field, sent elsewhere):** older \| older people goes to CS-C-000045 (Older persons), not here; disability \| persons with disabilities goes to CS-C-000047 (Persons with disabilities), not here; workers goes to CS-C-000048 (Heat-exposed workers), not here
- **Negative controls held back:** none
- **What approval means:** The record's own id field reads "coastal", which the lookup maps to Coastal setting. The tag describes what the record is about; it does not report delivery, effectiveness or measured outcomes.
- **Members (1):** at_risk:coastal. Cohort hash `2faee5e3a4dd08cc`.

## K-008: at_risk → Rural setting (1)

- **Rule:** the record's `id` field holds "remote" → `CS-C-000226`. Classifier reason: the codebook cites this record (data/core/AT_RISK.json, id=remote)
- **Target:** Rural setting (`CS-C-000226`, facet T16): Villages and countryside. Includes: Rural by the source.. Excludes: Towns..
- **Examples:** People in remote or poorly served settlements
- **Near misses (other values of the same field, sent elsewhere):** older \| older people goes to CS-C-000045 (Older persons), not here; disability \| persons with disabilities goes to CS-C-000047 (Persons with disabilities), not here; workers goes to CS-C-000048 (Heat-exposed workers), not here
- **Negative controls held back:** none
- **What approval means:** The record's own id field reads "remote", which the lookup maps to Rural setting. The tag describes what the record is about; it does not report delivery, effectiveness or measured outcomes.
- **Members (1):** at_risk:remote. Cohort hash `e804249a352a962b`.

## K-009: businesses → Built-environment measure (10)

- **Rule:** the record's `segment` field holds "passive-buildings" → `CS-C-000111`. Classifier reason: exact controlled value
- **Target:** Built-environment measure (`CS-C-000111`, facet T09): Changes to buildings, roofs, streets and public spaces. Includes: Physical design or retrofit.. Excludes: Equipment you plug in..
- **Examples:** Environmental Design Solutions; GreenJams; Greentech Knowledge Solutions
- **Near misses (other values of the same field, sent elsewhere):** cool-roofs goes to CS-C-000113 (Cool roof), not here; evaporative-cooling goes to CS-C-000115 (Cooling equipment), not here; personal-cooling goes to CS-C-000115 (Cooling equipment), not here
- **Negative controls held back:** none
- **What approval means:** The record's own segment field reads "passive-buildings", which the lookup maps to Built-environment measure. The tag describes what the record is about; it does not report delivery, effectiveness or measured outcomes.
- **Members (10):** businesses:environmental-design, businesses:greenjams, businesses:greentech-knowledge, businesses:gush, businesses:llumar, businesses:owens-corning, and 4 more in cohort-members.csv. Cohort hash `32faf8e8b3dd7a1e`.

## K-010: businesses → Cool roof (13)

- **Rule:** the record's `segment` field holds "cool-roofs" → `CS-C-000113`. Classifier reason: exact controlled value
- **Target:** Cool roof (`CS-C-000113`, facet T09): A roof that reflects sunlight and releases heat, often by a light coating. Includes: Reflective roof coatings or materials.. Excludes: Roof insulation; green roofs..
- **Examples:** AkzoNobel / Dulux - Singapore roof line; Asian Paints - SmartCare roof line; Berger Paints India - Roof Kool & Seal
- **Near misses (other values of the same field, sent elsewhere):** passive-buildings goes to CS-C-000111 (Built-environment measure), not here; evaporative-cooling goes to CS-C-000115 (Cooling equipment), not here; personal-cooling goes to CS-C-000115 (Cooling equipment), not here
- **Negative controls held back:** none
- **What approval means:** The record's own segment field reads "cool-roofs", which the lookup maps to Cool roof. The tag describes what the record is about; it does not report delivery, effectiveness or measured outcomes.
- **Members (13):** businesses:akzonobel, businesses:asianpaints, businesses:berger, businesses:everest-roofing, businesses:i2cool, businesses:indigo-paints, and 7 more in cohort-members.csv. Cohort hash `8118ec26faad5659`.

## K-011: businesses → Cooling equipment (15)

- **Rule:** the record's `segment` field holds "evaporative-cooling" → `CS-C-000115`. Classifier reason: exact controlled value
- **Target:** Cooling equipment (`CS-C-000115`, facet T09): Devices that move or cool air. Includes: Fans, coolers, air conditioners.. Excludes: Building design..
- **Examples:** Ambiator; CoolAnt / Ant Studio; Cosmos - air coolers
- **Near misses (other values of the same field, sent elsewhere):** passive-buildings goes to CS-C-000111 (Built-environment measure), not here; cool-roofs goes to CS-C-000113 (Cool roof), not here; efficient-fans goes to CS-C-000116 (Fan), not here
- **Negative controls held back:** none
- **What approval means:** The record's own segment field reads "evaporative-cooling", which the lookup maps to Cooling equipment. The tag describes what the record is about; it does not report delivery, effectiveness or measured outcomes.
- **Members (15):** businesses:ambiator, businesses:coolant, businesses:cosmos-id, businesses:dri, businesses:hindware-coolers, businesses:kangaroo, and 9 more in cohort-members.csv. Cohort hash `d027a08d238eb447`.

## K-012: businesses → Cooling equipment (8)

- **Rule:** the record's `segment` field holds "personal-cooling" → `CS-C-000115`. Classifier reason: exact controlled value
- **Target:** Cooling equipment (`CS-C-000115`, facet T09): Devices that move or cool air. Includes: Fans, coolers, air conditioners.. Excludes: Building design..
- **Examples:** Coolcore; EZCooldown; Glacier Tek - cooling vests
- **Near misses (other values of the same field, sent elsewhere):** passive-buildings goes to CS-C-000111 (Built-environment measure), not here; cool-roofs goes to CS-C-000113 (Cool roof), not here; efficient-fans goes to CS-C-000116 (Fan), not here
- **Negative controls held back:** none
- **What approval means:** The record's own segment field reads "personal-cooling", which the lookup maps to Cooling equipment. The tag describes what the record is about; it does not report delivery, effectiveness or measured outcomes.
- **Members (8):** businesses:coolcore, businesses:ezcooldown, businesses:glacier-tek, businesses:inuteq, businesses:kuchofuku, businesses:polar-products, and 2 more in cohort-members.csv. Cohort hash `844c240063ea8045`.

## K-013: businesses → Fan (22)

- **Rule:** the record's `segment` field holds "efficient-fans" → `CS-C-000116`. Classifier reason: exact controlled value
- **Target:** Fan (`CS-C-000116`, facet T09): A device that moves air. Includes: Ceiling, wall, pedestal and personal fans.. Excludes: Evaporative coolers..
- **Examples:** Abans - fans, air coolers and air conditioning; Arashi - fans; Atomberg Technologies - fans
- **Near misses (other values of the same field, sent elsewhere):** passive-buildings goes to CS-C-000111 (Built-environment measure), not here; cool-roofs goes to CS-C-000113 (Cool roof), not here; evaporative-cooling goes to CS-C-000115 (Cooling equipment), not here
- **Negative controls held back:** none
- **What approval means:** The record's own segment field reads "efficient-fans", which the lookup maps to Fan. The tag describes what the record is about; it does not report delivery, effectiveness or measured outcomes.
- **Members (22):** businesses:abans, businesses:arashi, businesses:atomberg, businesses:bajaj, businesses:big-ass-fans, businesses:climax-fans, and 16 more in cohort-members.csv. Cohort hash `28903eff96333ba6`.

## K-014: businesses → Air conditioning and mechanical cooling (6)

- **Rule:** the record's `segment` field holds "district-cooling" → `CS-C-000117`. Classifier reason: exact controlled value
- **Target:** Air conditioning and mechanical cooling (`CS-C-000117`, facet T09): Compressor-based cooling that removes heat from indoor air. Includes: Air conditioners, chillers, heat pumps in cooling mode.. Excludes: Fans; evaporative coolers..
- **Examples:** ENGIE South East Asia - cooling services; Kaer; Kirloskar Chillers
- **Near misses (other values of the same field, sent elsewhere):** passive-buildings goes to CS-C-000111 (Built-environment measure), not here; cool-roofs goes to CS-C-000113 (Cool roof), not here; evaporative-cooling goes to CS-C-000115 (Cooling equipment), not here
- **Negative controls held back:** none
- **What approval means:** The record's own segment field reads "district-cooling", which the lookup maps to Air conditioning and mechanical cooling. The tag describes what the record is about; it does not report delivery, effectiveness or measured outcomes.
- **Members (6):** businesses:engie, businesses:kaer, businesses:kirloskar-chillers, businesses:smartjoules, businesses:spgroup, businesses:tabreed. Cohort hash `f0c21cc4547eb9f3`.

## K-015: businesses → Air conditioning and mechanical cooling (37)

- **Rule:** the record's `segment` field holds "efficient-ac" → `CS-C-000117`. Classifier reason: exact controlled value
- **Target:** Air conditioning and mechanical cooling (`CS-C-000117`, facet T09): Compressor-based cooling that removes heat from indoor air. Includes: Air conditioners, chillers, heat pumps in cooling mode.. Excludes: Fans; evaporative coolers..
- **Examples:** Acson Malaysia; Blue Frontier; Blue Star
- **Near misses (other values of the same field, sent elsewhere):** passive-buildings goes to CS-C-000111 (Built-environment measure), not here; cool-roofs goes to CS-C-000113 (Cool roof), not here; evaporative-cooling goes to CS-C-000115 (Cooling equipment), not here
- **Negative controls held back:** none
- **What approval means:** The record's own segment field reads "efficient-ac", which the lookup maps to Air conditioning and mechanical cooling. The tag describes what the record is about; it does not report delivery, effectiveness or measured outcomes.
- **Members (37):** businesses:acson-my, businesses:bluefrontier, businesses:bluestar, businesses:carrier, businesses:carrier-ph, businesses:daikin, and 31 more in cohort-members.csv. Cohort hash `c260d92077c44f43`.

## K-016: businesses → Information and warning (6)

- **Rule:** the record's `segment` field holds "heat-data-warnings" → `CS-C-000121`. Classifier reason: exact controlled value
- **Target:** Information and warning (`CS-C-000121`, facet T09): Telling people about heat and what to do, in time. Includes: Warnings, advice, training.. Excludes: Funding triggered by a warning (finance)..
- **Examples:** Ambee; Climate X; Jupiter Intelligence
- **Near misses (other values of the same field, sent elsewhere):** passive-buildings goes to CS-C-000111 (Built-environment measure), not here; cool-roofs goes to CS-C-000113 (Cool roof), not here; evaporative-cooling goes to CS-C-000115 (Cooling equipment), not here
- **Negative controls held back:** none
- **What approval means:** The record's own segment field reads "heat-data-warnings", which the lookup maps to Information and warning. The tag describes what the record is about; it does not report delivery, effectiveness or measured outcomes.
- **Members (6):** businesses:ambee, businesses:climatex, businesses:jupiter, businesses:meteomatics, businesses:tomorrow, businesses:xdi. Cohort hash `5efe6501499a503c`.

## K-017: businesses → Insurance (9)

- **Rule:** the record's `segment` field holds "heat-insurance" → `CS-C-000159`. Classifier reason: exact controlled value
- **Target:** Insurance (`CS-C-000159`, facet T12): A contract that pays for defined losses in return for a premium. Includes: Indemnity or index insurance.. Excludes: Savings; relief..
- **Examples:** Arbol; AXA Climate - parametric heat-risk solutions; Bajaj Allianz - weather-based crop insurance
- **Near misses (other values of the same field, sent elsewhere):** passive-buildings goes to CS-C-000111 (Built-environment measure), not here; cool-roofs goes to CS-C-000113 (Cool roof), not here; evaporative-cooling goes to CS-C-000115 (Cooling equipment), not here
- **Negative controls held back:** none
- **What approval means:** The record's own segment field reads "heat-insurance", which the lookup maps to Insurance. The tag describes what the record is about; it does not report delivery, effectiveness or measured outcomes.
- **Members (9):** businesses:arbol, businesses:axa, businesses:bajaj-allianz-weather, businesses:blue-marble, businesses:descartes, businesses:ibisa, and 3 more in cohort-members.csv. Cohort hash `486d36c690f99fa0`.

## K-018: businesses → Agricultural heat measure (3)

- **Rule:** the record's `segment` field holds "heat-resilient-agriculture" → `CS-C-000231`. Classifier reason: exact controlled value
- **Target:** Agricultural heat measure (`CS-C-000231`, facet T09): A farm, livestock or food-chain measure that limits heat damage to crops, animals, produce or the people handling them. Includes: Measures on farms or in the food chain.. Excludes: Shade for farm workers alone (shade structure, with farm setting)..
- **Examples:** Mahyco; Netafim - greenhouse cooling; Rivulis - greenhouse foggers
- **Near misses (other values of the same field, sent elsewhere):** passive-buildings goes to CS-C-000111 (Built-environment measure), not here; cool-roofs goes to CS-C-000113 (Cool roof), not here; evaporative-cooling goes to CS-C-000115 (Cooling equipment), not here
- **Negative controls held back:** none
- **What approval means:** The record's own segment field reads "heat-resilient-agriculture", which the lookup maps to Agricultural heat measure. The tag describes what the record is about; it does not report delivery, effectiveness or measured outcomes.
- **Members (3):** businesses:mahyco, businesses:netafim, businesses:rivulis. Cohort hash `3828269cf9a751ad`.

## K-019: businesses → Dwelling (90)

- **Rule:** the record's `settings` field holds "homes" → `CS-C-000030`. Classifier reason: exact controlled value
- **Target:** Dwelling (`CS-C-000030`, facet T03): A home where people sleep, rest and care for others. Includes: Heat inside or around where people live.. Excludes: A home used mainly as a workshop (home-based workplace, also tagged)..
- **Examples:** Abans - fans, air coolers and air conditioning; Acson Malaysia; AkzoNobel / Dulux - Singapore roof line
- **Near misses (other values of the same field, sent elsewhere):** work goes to CS-C-000032 (Workplace), not here; schools goes to CS-C-000040 (School and childcare), not here; clinics goes to CS-C-000041 (Health facility), not here
- **Negative controls held back:** none
- **What approval means:** The record's own settings field reads "homes", which the lookup maps to Dwelling. The tag describes what the record is about; it does not report delivery, effectiveness or measured outcomes.
- **Members (90):** businesses:abans, businesses:acson-my, businesses:akzonobel, businesses:arashi, businesses:asianpaints, businesses:atomberg, and 84 more in cohort-members.csv. Cohort hash `d69056d50a743118`.

## K-020: businesses → Workplace (175)

- **Rule:** the record's `settings` field holds "work" → `CS-C-000032`. Classifier reason: exact controlled value
- **Target:** Workplace (`CS-C-000032`, facet T03): Any place where people work, paid or unpaid. Includes: Heat met while working.. Excludes: Travel to work (transit)..
- **Examples:** 75F; A-Gas; Abans - fans, air coolers and air conditioning
- **Near misses (other values of the same field, sent elsewhere):** homes goes to CS-C-000030 (Dwelling), not here; schools goes to CS-C-000040 (School and childcare), not here; clinics goes to CS-C-000041 (Health facility), not here
- **Negative controls held back:** none
- **What approval means:** The record's own settings field reads "work", which the lookup maps to Workplace. The tag describes what the record is about; it does not report delivery, effectiveness or measured outcomes.
- **Members (175):** businesses:75f, businesses:a-gas, businesses:abans, businesses:acson-my, businesses:airveda, businesses:akzonobel, and 169 more in cohort-members.csv. Cohort hash `caf5ae13a675f611`.

## K-021: businesses → School and childcare (58)

- **Rule:** the record's `settings` field holds "schools" → `CS-C-000040`. Classifier reason: exact controlled value
- **Target:** School and childcare (`CS-C-000040`, facet T03): Places where children learn or are cared for. Includes: Classrooms, playgrounds, childcare centres.. Excludes: Universities (a workplace and learning place for adults)..
- **Examples:** Abans - fans, air coolers and air conditioning; AkzoNobel / Dulux - Singapore roof line; Arashi - fans
- **Near misses (other values of the same field, sent elsewhere):** homes goes to CS-C-000030 (Dwelling), not here; work goes to CS-C-000032 (Workplace), not here; clinics goes to CS-C-000041 (Health facility), not here
- **Negative controls held back:** none
- **What approval means:** The record's own settings field reads "schools", which the lookup maps to School and childcare. The tag describes what the record is about; it does not report delivery, effectiveness or measured outcomes.
- **Members (58):** businesses:abans, businesses:akzonobel, businesses:arashi, businesses:asianpaints, businesses:atomberg, businesses:bajaj, and 52 more in cohort-members.csv. Cohort hash `4bbcb313893276d0`.

## K-022: businesses → Health facility (38)

- **Rule:** the record's `settings` field holds "clinics" → `CS-C-000041`. Classifier reason: exact controlled value
- **Target:** Health facility (`CS-C-000041`, facet T03): A place where health care is given, from a small clinic to a hospital. Includes: Facilities giving care.. Excludes: A pharmacy shop (market)..
- **Examples:** AkzoNobel / Dulux - Singapore roof line; Asian Paints - SmartCare roof line; Berger Paints India - Roof Kool & Seal
- **Near misses (other values of the same field, sent elsewhere):** homes goes to CS-C-000030 (Dwelling), not here; work goes to CS-C-000032 (Workplace), not here; schools goes to CS-C-000040 (School and childcare), not here
- **Negative controls held back:** none
- **What approval means:** The record's own settings field reads "clinics", which the lookup maps to Health facility. The tag describes what the record is about; it does not report delivery, effectiveness or measured outcomes.
- **Members (38):** businesses:akzonobel, businesses:asianpaints, businesses:berger, businesses:bmedical, businesses:coldspace, businesses:coolar, and 32 more in cohort-members.csv. Cohort hash `ab9d891a86d87369`.

## K-023: businesses → Pre-season preparedness (7)

- **Rule:** the record's `settings` field holds "summer" → `CS-C-000134`. Classifier reason: ACTION_SETTINGS 'Before summer: for municipalities' is the season's preparation, a timing, not a place
- **Target:** Pre-season preparedness (`CS-C-000134`, facet T10): Getting ready before the hot season: plans, stocks, training, repairs. Includes: Action in the months before heat.. Excludes: Action on a forecast (anticipatory)..
- **Examples:** Ambee; AXA Climate - parametric heat-risk solutions; Climate X
- **Near misses (other values of the same field, sent elsewhere):** homes goes to CS-C-000030 (Dwelling), not here; work goes to CS-C-000032 (Workplace), not here; schools goes to CS-C-000040 (School and childcare), not here
- **Negative controls held back:** none
- **What approval means:** The record's own settings field reads "summer", which the lookup maps to Pre-season preparedness. The tag describes what the record is about; it does not report delivery, effectiveness or measured outcomes.
- **Members (7):** businesses:ambee, businesses:axa, businesses:climatex, businesses:jupiter, businesses:meteomatics, businesses:tomorrow, and 1 more in cohort-members.csv. Cohort hash `19b40f892411cc44`.

## K-024: cities → Urban setting (25)

- **Rule:** every record of the cities collection → `CS-C-000224`. Classifier reason: a city in the site's list of covered cities
- **Target:** Urban setting (`CS-C-000224`, facet T16): A city or town. Includes: Urban by the source's definition.. Excludes: Peri-urban fringe..
- **Examples:** Ahmedabad; Akola; Bangkok
- **Near misses (other values of the same field, sent elsewhere):** none in this field
- **Negative controls held back:** none
- **What approval means:** Every record in this collection is a kind of Urban setting. The tag says what the record is; it does not report delivery, effectiveness or measured outcomes.
- **Members (25):** cities:ahmedabad, cities:akola, cities:bangkok, cities:bengaluru, cities:bhubaneswar, cities:chattogram, and 19 more in cohort-members.csv. Cohort hash `de2d64fa75a78b70`.

## K-025: city_ecosystem_activities → Concept (3)

- **Rule:** the record's `status` field holds "proposed" → `CS-C-000209`. Classifier reason: exact controlled value
- **Target:** Concept (`CS-C-000209`, facet T15): An idea described but not yet designed. Includes: A proposal or idea.. Excludes: A design..
- **Examples:** #OpenOurParks: parks as cool places in the day; Cool roof pilots in public buildings and slums; Calls for a heat action plan
- **Near misses (other values of the same field, sent elsewhere):** announced goes to CS-C-000210 (Announced), not here
- **Negative controls held back:** none
- **What approval means:** The record's own status field reads "proposed", which the lookup maps to Concept. The tag describes what the record is about; it does not report delivery, effectiveness or measured outcomes.
- **Members (3):** city_ecosystem_activities:bengaluru/blr-open-parks, city_ecosystem_activities:delhi/del-cool-roofs, city_ecosystem_activities:mumbai/mum-hap-call. Cohort hash `d510d804e973d675`.

## K-026: city_ecosystem_activities → Announced (16)

- **Rule:** the record's `status` field holds "announced" → `CS-C-000210`. Classifier reason: exact controlled value
- **Target:** Announced (`CS-C-000210`, facet T15): Said in public by those responsible. A weak signal on its own. Includes: A public announcement.. Excludes: Formal adoption..
- **Examples:** Heat health action plan, to be developed; 2026 heat management plan and four-level warning; First budget for a ward climate plan: Begur
- **Near misses (other values of the same field, sent elsewhere):** proposed goes to CS-C-000209 (Concept), not here
- **Negative controls held back:** none
- **What approval means:** The record's own status field reads "announced", which the lookup maps to Announced. The tag describes what the record is about; it does not report delivery, effectiveness or measured outcomes.
- **Members (16):** city_ecosystem_activities:bangkok/bk-hhap, city_ecosystem_activities:bangkok/bk-plan, city_ecosystem_activities:bengaluru/blr-begur-budget, city_ecosystem_activities:delhi/del-hap, city_ecosystem_activities:delhi/del-hap26, city_ecosystem_activities:delhi/del-water, and 10 more in cohort-members.csv. Cohort hash `ef3af714a6a1267c`.

## K-027: consequences → Electricity supply (7)

- **Rule:** the record's `sys` field holds "energy" → `CS-C-000085`. Classifier reason: exact controlled value
- **Target:** Electricity supply (`CS-C-000085`, facet T07): Generation, grids and distribution that power cooling and services. Includes: Power supply as a system.. Excludes: A household's ability to pay (energy poverty)..
- **Examples:** Cold chains break; Cooling demand peaks; Emissions from cooling rise
- **Near misses (other values of the same field, sent elsewhere):** water goes to CS-C-000086 (Water services), not here; health goes to CS-C-000087 (Health services), not here; education goes to CS-C-000088 (Education), not here
- **Negative controls held back:** none
- **What approval means:** The record's own sys field reads "energy", which the lookup maps to Electricity supply. The tag describes what the record is about; it does not report delivery, effectiveness or measured outcomes.
- **Members (7):** consequences:coldchain, consequences:demand, consequences:emissions, consequences:energypoverty, consequences:generators, consequences:hydro, and 1 more in cohort-members.csv. Cohort hash `54d8c301084d7b6c`.

## K-028: consequences → Electricity supply (2)

- **Rule:** the record's `sys` field holds "energy" or "power" → `CS-C-000085`. Classifier reason: exact controlled value
- **Target:** Electricity supply (`CS-C-000085`, facet T07): Generation, grids and distribution that power cooling and services. Includes: Power supply as a system.. Excludes: A household's ability to pay (energy poverty)..
- **Examples:** Power cuts and grid stress; Power plants cut output
- **Near misses (other values of the same field, sent elsewhere):** water goes to CS-C-000086 (Water services), not here; health goes to CS-C-000087 (Health services), not here; education goes to CS-C-000088 (Education), not here
- **Negative controls held back:** none
- **What approval means:** The record's own sys field reads "energy" and "power", which the lookup maps to Electricity supply. The tag describes what the record is about; it does not report delivery, effectiveness or measured outcomes.
- **Members (2):** consequences:power, consequences:thermal. Cohort hash `c140dae12ccb0cc6`.

## K-029: consequences → Water services (8)

- **Rule:** the record's `sys` field holds "water" → `CS-C-000086`. Classifier reason: exact controlled value
- **Target:** Water services (`CS-C-000086`, facet T07): Water supply, sanitation and drainage systems. Includes: Water as a system.. Excludes: One household's access (T05)..
- **Examples:** Competition for water; Longer trips to fetch water; Groundwater over-pumped
- **Near misses (other values of the same field, sent elsewhere):** energy goes to CS-C-000085 (Electricity supply), not here; energy \| power goes to CS-C-000085 (Electricity supply), not here; health goes to CS-C-000087 (Health services), not here
- **Negative controls held back:** none
- **What approval means:** The record's own sys field reads "water", which the lookup maps to Water services. The tag describes what the record is about; it does not report delivery, effectiveness or measured outcomes.
- **Members (8):** consequences:competition, consequences:fetching, consequences:groundwater, consequences:irrigation, consequences:quality, consequences:sanitation, and 2 more in cohort-members.csv. Cohort hash `3b902c561a1b48ca`.

## K-030: consequences → Health services (13)

- **Rule:** the record's `sys` field holds "health" → `CS-C-000087`. Classifier reason: exact controlled value
- **Target:** Health services (`CS-C-000087`, facet T07): The system of facilities, staff and supplies that care for people. Includes: Health care as a system.. Excludes: A single clinic building (setting)..
- **Examples:** Diarrhoea in young children; Heat deaths; Heatstroke and heat exhaustion
- **Near misses (other values of the same field, sent elsewhere):** energy goes to CS-C-000085 (Electricity supply), not here; energy \| power goes to CS-C-000085 (Electricity supply), not here; water goes to CS-C-000086 (Water services), not here
- **Negative controls held back:** none
- **What approval means:** The record's own sys field reads "health", which the lookup maps to Health services. The tag describes what the record is about; it does not report delivery, effectiveness or measured outcomes.
- **Members (13):** consequences:childdiarrhoea, consequences:deaths, consequences:heatstroke, consequences:hsys, consequences:infectious, consequences:injuries, and 7 more in cohort-members.csv. Cohort hash `adbc925fd7c00f7c`.

## K-031: consequences → Education (4)

- **Rule:** the record's `sys` field holds "education" → `CS-C-000088`. Classifier reason: exact controlled value
- **Target:** Education (`CS-C-000088`, facet T07): Schools, childcare and their calendars, staff and buildings as a system. Includes: Education as a system.. Excludes: One classroom (setting)..
- **Examples:** Children pulled out of school; Learning suffers in hot classrooms; Schools close in heatwaves
- **Near misses (other values of the same field, sent elsewhere):** energy goes to CS-C-000085 (Electricity supply), not here; energy \| power goes to CS-C-000085 (Electricity supply), not here; water goes to CS-C-000086 (Water services), not here
- **Negative controls held back:** none
- **What approval means:** The record's own sys field reads "education", which the lookup maps to Education. The tag describes what the record is about; it does not report delivery, effectiveness or measured outcomes.
- **Members (4):** consequences:dropout, consequences:learning, consequences:schoolclose, consequences:youth. Cohort hash `5230fc78efd49ef2`.

## K-032: consequences → Food system (10)

- **Rule:** the record's `sys` field holds "food" → `CS-C-000089`. Classifier reason: exact controlled value
- **Target:** Food system (`CS-C-000089`, facet T07): Growing, storing, moving and selling food. Includes: Food from field to plate as a system.. Excludes: One farm (setting)..
- **Examples:** Harvests sold in distress; Farmers fall into debt; Farmwork hours lost
- **Near misses (other values of the same field, sent elsewhere):** energy goes to CS-C-000085 (Electricity supply), not here; energy \| power goes to CS-C-000085 (Electricity supply), not here; water goes to CS-C-000086 (Water services), not here
- **Negative controls held back:** none
- **What approval means:** The record's own sys field reads "food", which the lookup maps to Food system. The tag describes what the record is about; it does not report delivery, effectiveness or measured outcomes.
- **Members (10):** consequences:distress, consequences:farmdebt, consequences:farmwork, consequences:fisheries, consequences:harvests, consequences:hunger, and 4 more in cohort-members.csv. Cohort hash `943ee96dc9285015`.

## K-033: consequences → Work and household economy (10)

- **Rule:** the record's `sys` field holds "work" → `CS-C-000090`. Classifier reason: exact controlled value
- **Target:** Work and household economy (`CS-C-000090`, facet T07): Jobs, earnings and household budgets as a system that heat strains. Includes: Livelihoods and budgets.. Excludes: A firm's balance sheet (finance entity)..
- **Examples:** Migrant workers abroad; Small businesses close; Customers stay home
- **Near misses (other values of the same field, sent elsewhere):** energy goes to CS-C-000085 (Electricity supply), not here; energy \| power goes to CS-C-000085 (Electricity supply), not here; water goes to CS-C-000086 (Water services), not here
- **Negative controls held back:** none
- **What approval means:** The record's own sys field reads "work", which the lookup maps to Work and household economy. The tag describes what the record is about; it does not report delivery, effectiveness or measured outcomes.
- **Members (10):** consequences:abroad, consequences:business, consequences:customers, consequences:debt, consequences:informal, consequences:lost, and 4 more in cohort-members.csv. Cohort hash `dd1080729afd14bf`.

## K-034: consequences → Governance and public finance (9)

- **Rule:** the record's `sys` field holds "gov" → `CS-C-000091`. Classifier reason: exact controlled value
- **Target:** Governance and public finance (`CS-C-000091`, facet T07): How public bodies plan, budget, coordinate and account for heat action. Includes: Institutions, budgets and rules as a system.. Excludes: One named city government (entity)..
- **Examples:** Public budgets strained; Borrowing costs rise; Public services disrupted
- **Near misses (other values of the same field, sent elsewhere):** energy goes to CS-C-000085 (Electricity supply), not here; energy \| power goes to CS-C-000085 (Electricity supply), not here; water goes to CS-C-000086 (Water services), not here
- **Negative controls held back:** none
- **What approval means:** The record's own sys field reads "gov", which the lookup maps to Governance and public finance. The tag describes what the record is about; it does not report delivery, effectiveness or measured outcomes.
- **Members (9):** consequences:budgets, consequences:credit, consequences:elections, consequences:emergency, consequences:insurance, consequences:remote, and 3 more in cohort-members.csv. Cohort hash `b809281d8a04012e`.

## K-035: cool_places → Dwelling (1)

- **Rule:** the record's `id` field holds "homes" → `CS-C-000030`. Classifier reason: exact controlled value
- **Target:** Dwelling (`CS-C-000030`, facet T03): A home where people sleep, rest and care for others. Includes: Heat inside or around where people live.. Excludes: A home used mainly as a workshop (home-based workplace, also tagged)..
- **Examples:** Homes
- **Near misses (other values of the same field, sent elsewhere):** work goes to CS-C-000032 (Workplace), not here; markets goes to CS-C-000034 (Market or vending area), not here; schools goes to CS-C-000040 (School and childcare), not here
- **Negative controls held back:** none
- **What approval means:** The record's own id field reads "homes", which the lookup maps to Dwelling. The tag describes what the record is about; it does not report delivery, effectiveness or measured outcomes.
- **Members (1):** cool_places:homes. Cohort hash `ba83bf9ee46e2339`.

## K-036: cool_places → Workplace (1)

- **Rule:** the record's `id` field holds "work" → `CS-C-000032`. Classifier reason: exact controlled value
- **Target:** Workplace (`CS-C-000032`, facet T03): Any place where people work, paid or unpaid. Includes: Heat met while working.. Excludes: Travel to work (transit)..
- **Examples:** Outdoor work
- **Near misses (other values of the same field, sent elsewhere):** homes goes to CS-C-000030 (Dwelling), not here; markets goes to CS-C-000034 (Market or vending area), not here; schools goes to CS-C-000040 (School and childcare), not here
- **Negative controls held back:** none
- **What approval means:** The record's own id field reads "work", which the lookup maps to Workplace. The tag describes what the record is about; it does not report delivery, effectiveness or measured outcomes.
- **Members (1):** cool_places:work. Cohort hash `e06a53a00b6f687f`.

## K-037: cool_places → Market or vending area (1)

- **Rule:** the record's `id` field holds "markets" → `CS-C-000034`. Classifier reason: exact controlled value
- **Target:** Market or vending area (`CS-C-000034`, facet T03): A place where goods are sold in the open or under light cover, whoever owns it. Includes: Trading in a market, street or bazaar.. Excludes: Who manages the market (a governance attribute of an entity)..
- **Examples:** Markets and street vending
- **Near misses (other values of the same field, sent elsewhere):** homes goes to CS-C-000030 (Dwelling), not here; work goes to CS-C-000032 (Workplace), not here; schools goes to CS-C-000040 (School and childcare), not here
- **Negative controls held back:** none
- **What approval means:** The record's own id field reads "markets", which the lookup maps to Market or vending area. The tag describes what the record is about; it does not report delivery, effectiveness or measured outcomes.
- **Members (1):** cool_places:markets. Cohort hash `2f1b5f151ebb3b8e`.

## K-038: cool_places → School and childcare (1)

- **Rule:** the record's `id` field holds "schools" → `CS-C-000040`. Classifier reason: exact controlled value
- **Target:** School and childcare (`CS-C-000040`, facet T03): Places where children learn or are cared for. Includes: Classrooms, playgrounds, childcare centres.. Excludes: Universities (a workplace and learning place for adults)..
- **Examples:** Schools and childcare
- **Near misses (other values of the same field, sent elsewhere):** homes goes to CS-C-000030 (Dwelling), not here; work goes to CS-C-000032 (Workplace), not here; markets goes to CS-C-000034 (Market or vending area), not here
- **Negative controls held back:** none
- **What approval means:** The record's own id field reads "schools", which the lookup maps to School and childcare. The tag describes what the record is about; it does not report delivery, effectiveness or measured outcomes.
- **Members (1):** cool_places:schools. Cohort hash `cf9522293fcf2206`.

## K-039: cool_places → Transit stop and waiting area (1)

- **Rule:** the record's `id` field holds "waiting" → `CS-C-000042`. Classifier reason: exact controlled value
- **Target:** Transit stop and waiting area (`CS-C-000042`, facet T03): Places where people wait for or ride public transport. Includes: Bus stops, stations and the wait.. Excludes: The roads themselves (street)..
- **Examples:** Bus stops and queues
- **Near misses (other values of the same field, sent elsewhere):** homes goes to CS-C-000030 (Dwelling), not here; work goes to CS-C-000032 (Workplace), not here; markets goes to CS-C-000034 (Market or vending area), not here
- **Negative controls held back:** none
- **What approval means:** The record's own id field reads "waiting", which the lookup maps to Transit stop and waiting area. The tag describes what the record is about; it does not report delivery, effectiveness or measured outcomes.
- **Members (1):** cool_places:waiting. Cohort hash `85d3ae8b39bb98b3`.

## K-040: equity_people → Home-based workplace (1)

- **Rule:** the record's `id` field holds "p-homebased" → `CS-C-000033`. Classifier reason: the codebook cites this record (data/site/equity-taxonomy.json, id=p-homebased)
- **Target:** Home-based workplace (`CS-C-000033`, facet T03): A dwelling where paid work is also done, such as stitching or food processing. Includes: Paid work happens inside the home.. Excludes: A home with no paid work..
- **Examples:** Home-based workers
- **Near misses (other values of the same field, sent elsewhere):** children \| newborns \| p-children goes to CS-C-000044 (Children), not here; older people \| p-older goes to CS-C-000045 (Older persons), not here; p-pregnancy goes to CS-C-000046 (Pregnant and postpartum women), not here
- **Negative controls held back:** none
- **What approval means:** The record's own id field reads "p-homebased", which the lookup maps to Home-based workplace. The tag describes what the record is about; it does not report delivery, effectiveness or measured outcomes.
- **Members (1):** equity_people:p-homebased. Cohort hash `81d581621ffd0a28`.

## K-041: equity_people → Children (1)

- **Rule:** the record's `id` field holds "children" or "newborns" or "p-children" → `CS-C-000044`. Classifier reason: the codebook cites this record (data/site/equity-taxonomy.json, id=p-children)
- **Target:** Children (`CS-C-000044`, facet T04): Newborns, infants and children. Includes: Under-18s, or the age range a source states.. Excludes: Students over 18..
- **Examples:** Newborns and children
- **Near misses (other values of the same field, sent elsewhere):** p-homebased goes to CS-C-000033 (Home-based workplace), not here; older people \| p-older goes to CS-C-000045 (Older persons), not here; p-pregnancy goes to CS-C-000046 (Pregnant and postpartum women), not here
- **Negative controls held back:** none
- **What approval means:** The record's own id field reads "children" and "newborns" and "p-children", which the lookup maps to Children. The tag describes what the record is about; it does not report delivery, effectiveness or measured outcomes.
- **Members (1):** equity_people:p-children. Cohort hash `445eed06a1256c4f`.

## K-042: equity_people → Older persons (1)

- **Rule:** the record's `id` field holds "older people" or "p-older" → `CS-C-000045`. Classifier reason: the codebook cites this record (data/site/equity-taxonomy.json, id=p-older)
- **Target:** Older persons (`CS-C-000045`, facet T04): Older adults, by the age a source uses. Includes: Older age is the reason for inclusion.. Excludes: Retired workers named only as pensioners..
- **Examples:** Older people
- **Near misses (other values of the same field, sent elsewhere):** p-homebased goes to CS-C-000033 (Home-based workplace), not here; children \| newborns \| p-children goes to CS-C-000044 (Children), not here; p-pregnancy goes to CS-C-000046 (Pregnant and postpartum women), not here
- **Negative controls held back:** none
- **What approval means:** The record's own id field reads "older people" and "p-older", which the lookup maps to Older persons. The tag describes what the record is about; it does not report delivery, effectiveness or measured outcomes.
- **Members (1):** equity_people:p-older. Cohort hash `fa86f7a4972fbcae`.

## K-043: equity_people → Pregnant and postpartum women (1)

- **Rule:** the record's `id` field holds "p-pregnancy" → `CS-C-000046`. Classifier reason: the codebook cites this record (data/site/equity-taxonomy.json, id=p-pregnancy)
- **Target:** Pregnant and postpartum women (`CS-C-000046`, facet T04): People who are pregnant, have recently given birth or are breastfeeding. Includes: Pregnancy, birth or breastfeeding is the reason.. Excludes: Mothers of older children (carers)..
- **Examples:** Pregnant and postpartum people
- **Near misses (other values of the same field, sent elsewhere):** p-homebased goes to CS-C-000033 (Home-based workplace), not here; children \| newborns \| p-children goes to CS-C-000044 (Children), not here; older people \| p-older goes to CS-C-000045 (Older persons), not here
- **Negative controls held back:** none
- **What approval means:** The record's own id field reads "p-pregnancy", which the lookup maps to Pregnant and postpartum women. The tag describes what the record is about; it does not report delivery, effectiveness or measured outcomes.
- **Members (1):** equity_people:p-pregnancy. Cohort hash `87adb03fc0a0359d`.

## K-044: equity_people → Persons with disabilities (1)

- **Rule:** the record's `id` field holds "p-disability" → `CS-C-000047`. Classifier reason: the codebook cites this record (data/site/equity-taxonomy.json, id=p-disability)
- **Target:** Persons with disabilities (`CS-C-000047`, facet T04): Persons with long-term physical, mental, intellectual or sensory impairments who meet barriers in heat. Includes: Disability is named by the source.. Excludes: A temporary injury..
- **Examples:** Disabled people
- **Near misses (other values of the same field, sent elsewhere):** p-homebased goes to CS-C-000033 (Home-based workplace), not here; children \| newborns \| p-children goes to CS-C-000044 (Children), not here; older people \| p-older goes to CS-C-000045 (Older persons), not here
- **Negative controls held back:** none
- **What approval means:** The record's own id field reads "p-disability", which the lookup maps to Persons with disabilities. The tag describes what the record is about; it does not report delivery, effectiveness or measured outcomes.
- **Members (1):** equity_people:p-disability. Cohort hash `fcbdec47c5985939`.

## K-045: equity_people → Informal workers (1)

- **Rule:** the record's `id` field holds "p-informal" → `CS-C-000050`. Classifier reason: the codebook cites this record (data/site/equity-taxonomy.json, id=p-informal)
- **Target:** Informal workers (`CS-C-000050`, facet T04): People working without the social protection or legal coverage that formal employment usually brings, including contract and piece-rate work. Includes: Informality is stated or implied by the source's definition.. Excludes: Formal employees; self-employed professionals..
- **Examples:** Informal, contract and piece-rate workers
- **Near misses (other values of the same field, sent elsewhere):** p-homebased goes to CS-C-000033 (Home-based workplace), not here; children \| newborns \| p-children goes to CS-C-000044 (Children), not here; older people \| p-older goes to CS-C-000045 (Older persons), not here
- **Negative controls held back:** none
- **What approval means:** The record's own id field reads "p-informal", which the lookup maps to Informal workers. The tag describes what the record is about; it does not report delivery, effectiveness or measured outcomes.
- **Members (1):** equity_people:p-informal. Cohort hash `2c6d3e6ab29bb62e`.

## K-046: equity_people → Home-based workers (1)

- **Rule:** the record's `id` field holds "home-based workers" or "p-homebased" → `CS-C-000052`. Classifier reason: the codebook cites this record (data/site/equity-taxonomy.json, id=p-homebased)
- **Target:** Home-based workers (`CS-C-000052`, facet T04): People doing paid work in their own homes. Includes: Paid work at home.. Excludes: Unpaid household work (carers)..
- **Examples:** Home-based workers
- **Near misses (other values of the same field, sent elsewhere):** p-homebased goes to CS-C-000033 (Home-based workplace), not here; children \| newborns \| p-children goes to CS-C-000044 (Children), not here; older people \| p-older goes to CS-C-000045 (Older persons), not here
- **Negative controls held back:** none
- **What approval means:** The record's own id field reads "home-based workers" and "p-homebased", which the lookup maps to Home-based workers. The tag describes what the record is about; it does not report delivery, effectiveness or measured outcomes.
- **Members (1):** equity_people:p-homebased. Cohort hash `8d1a62b2ff575bf0`.

## K-047: equity_people → Migrant workers (1)

- **Rule:** the record's `id` field holds "migrant workers" or "p-migrant" → `CS-C-000053`. Classifier reason: the codebook cites this record (data/site/equity-taxonomy.json, id=p-migrant)
- **Target:** Migrant workers (`CS-C-000053`, facet T04): People working away from their home district or country. Includes: Migration for work is named.. Excludes: People displaced by disaster (a different circumstance)..
- **Examples:** Migrant workers
- **Near misses (other values of the same field, sent elsewhere):** p-homebased goes to CS-C-000033 (Home-based workplace), not here; children \| newborns \| p-children goes to CS-C-000044 (Children), not here; older people \| p-older goes to CS-C-000045 (Older persons), not here
- **Negative controls held back:** none
- **What approval means:** The record's own id field reads "migrant workers" and "p-migrant", which the lookup maps to Migrant workers. The tag describes what the record is about; it does not report delivery, effectiveness or measured outcomes.
- **Members (1):** equity_people:p-migrant. Cohort hash `c6c179e36ff284c7`.

## K-048: equity_people → Carers (1)

- **Rule:** the record's `id` field holds "caregivers" or "p-carers" → `CS-C-000055`. Classifier reason: the codebook cites this record (data/site/equity-taxonomy.json, id=p-carers)
- **Target:** Carers (`CS-C-000055`, facet T04): People who look after children, older persons, persons with disabilities or the sick, paid or unpaid. Includes: Care work is named.. Excludes: Health workers in a facility (workers)..
- **Examples:** Paid and unpaid caregivers
- **Near misses (other values of the same field, sent elsewhere):** p-homebased goes to CS-C-000033 (Home-based workplace), not here; children \| newborns \| p-children goes to CS-C-000044 (Children), not here; older people \| p-older goes to CS-C-000045 (Older persons), not here
- **Negative controls held back:** none
- **What approval means:** The record's own id field reads "caregivers" and "p-carers", which the lookup maps to Carers. The tag describes what the record is about; it does not report delivery, effectiveness or measured outcomes.
- **Members (1):** equity_people:p-carers. Cohort hash `5a525d3d2257368e`.

## K-049: equity_people → Women and gender-excluded groups (1)

- **Rule:** the record's `id` field holds "p-gender" → `CS-C-000056`. Classifier reason: the codebook cites this record (data/site/equity-taxonomy.json, id=p-gender)
- **Target:** Women and gender-excluded groups (`CS-C-000056`, facet T04): People whose gender shapes their exposure, their say over protection, or their access to it. Includes: A source names gender as part of the circumstance.. Excludes: Sex as a biological variable in a physiology study (keep as stated)..
- **Examples:** People facing gender-related exclusion
- **Near misses (other values of the same field, sent elsewhere):** p-homebased goes to CS-C-000033 (Home-based workplace), not here; children \| newborns \| p-children goes to CS-C-000044 (Children), not here; older people \| p-older goes to CS-C-000045 (Older persons), not here
- **Negative controls held back:** none
- **What approval means:** The record's own id field reads "p-gender", which the lookup maps to Women and gender-excluded groups. The tag describes what the record is about; it does not report delivery, effectiveness or measured outcomes.
- **Members (1):** equity_people:p-gender. Cohort hash `d973db152479d106`.

## K-050: equity_people → Tenants and informal settlement residents (1)

- **Rule:** the record's `id` field holds "p-tenants" → `CS-C-000057`. Classifier reason: the codebook cites this record (data/site/equity-taxonomy.json, id=p-tenants)
- **Target:** Tenants and informal settlement residents (`CS-C-000057`, facet T04): People who rent their home or live without secure title, so cannot easily change the building. Includes: Tenure limits who can alter the home.. Excludes: Owners of a house..
- **Examples:** Tenants
- **Near misses (other values of the same field, sent elsewhere):** p-homebased goes to CS-C-000033 (Home-based workplace), not here; children \| newborns \| p-children goes to CS-C-000044 (Children), not here; older people \| p-older goes to CS-C-000045 (Older persons), not here
- **Negative controls held back:** none
- **What approval means:** The record's own id field reads "p-tenants", which the lookup maps to Tenants and informal settlement residents. The tag describes what the record is about; it does not report delivery, effectiveness or measured outcomes.
- **Members (1):** equity_people:p-tenants. Cohort hash `bc96914834034528`.

## K-051: equity_provisions → Household water insecurity (1)

- **Rule:** the record's `id` field holds "v-sanitation" → `CS-C-000060`. Classifier reason: the codebook cites this record (data/site/equity-taxonomy.json, id=v-sanitation)
- **Target:** Household water insecurity (`CS-C-000060`, facet T05): Not enough safe water for drinking, washing and cooling at home or work. Includes: Water access at household or workplace level.. Excludes: Area-wide water reliability (T16)..
- **Examples:** Water, sanitation and privacy
- **Near misses (other values of the same field, sent elsewhere):** v-tenure goes to CS-C-000061 (Insecure tenure), not here; v-earnings goes to CS-C-000063 (Income insecurity), not here; v-access goes to CS-C-000064 (Restricted mobility), not here
- **Negative controls held back:** none
- **What approval means:** The record's own id field reads "v-sanitation", which the lookup maps to Household water insecurity. The tag describes what the record is about; it does not report delivery, effectiveness or measured outcomes.
- **Members (1):** equity_provisions:v-sanitation. Cohort hash `3fdd3ec5c85fb163`.

## K-052: equity_provisions → Insecure tenure (1)

- **Rule:** the record's `id` field holds "v-tenure" → `CS-C-000061`. Classifier reason: the codebook cites this record (data/site/equity-taxonomy.json, id=v-tenure)
- **Target:** Insecure tenure (`CS-C-000061`, facet T05): No secure right to stay in or alter a home or workplace. Includes: Tenure limits the ability to change the building or stay.. Excludes: Ownership with no money to improve (income)..
- **Examples:** Tenant protections
- **Near misses (other values of the same field, sent elsewhere):** v-sanitation goes to CS-C-000060 (Household water insecurity), not here; v-earnings goes to CS-C-000063 (Income insecurity), not here; v-access goes to CS-C-000064 (Restricted mobility), not here
- **Negative controls held back:** none
- **What approval means:** The record's own id field reads "v-tenure", which the lookup maps to Insecure tenure. The tag describes what the record is about; it does not report delivery, effectiveness or measured outcomes.
- **Members (1):** equity_provisions:v-tenure. Cohort hash `caf00e0fb3797edd`.

## K-053: equity_provisions → Income insecurity (1)

- **Rule:** the record's `id` field holds "v-earnings" → `CS-C-000063`. Classifier reason: the codebook cites this record (data/site/equity-taxonomy.json, id=v-earnings)
- **Target:** Income insecurity (`CS-C-000063`, facet T05): Earnings that stop when people protect themselves, so rest or shelter costs money. Includes: Lost pay is the barrier to protection.. Excludes: Low income alone without a link to heat behaviour..
- **Examples:** Earnings protection
- **Near misses (other values of the same field, sent elsewhere):** v-sanitation goes to CS-C-000060 (Household water insecurity), not here; v-tenure goes to CS-C-000061 (Insecure tenure), not here; v-access goes to CS-C-000064 (Restricted mobility), not here
- **Negative controls held back:** none
- **What approval means:** The record's own id field reads "v-earnings", which the lookup maps to Income insecurity. The tag describes what the record is about; it does not report delivery, effectiveness or measured outcomes.
- **Members (1):** equity_provisions:v-earnings. Cohort hash `54dfbabdfdb1f456`.

## K-054: equity_provisions → Restricted mobility (1)

- **Rule:** the record's `id` field holds "v-access" → `CS-C-000064`. Classifier reason: the codebook cites this record (data/site/equity-taxonomy.json, id=v-access)
- **Target:** Restricted mobility (`CS-C-000064`, facet T05): Difficulty reaching cooler places, water or care because of disability, illness, distance, cost or social rules. Includes: Movement to protection is limited.. Excludes: Choice to stay at home with good cooling..
- **Examples:** Accessible services and cooling
- **Near misses (other values of the same field, sent elsewhere):** v-sanitation goes to CS-C-000060 (Household water insecurity), not here; v-tenure goes to CS-C-000061 (Insecure tenure), not here; v-earnings goes to CS-C-000063 (Income insecurity), not here
- **Negative controls held back:** none
- **What approval means:** The record's own id field reads "v-access", which the lookup maps to Restricted mobility. The tag describes what the record is about; it does not report delivery, effectiveness or measured outcomes.
- **Members (1):** equity_provisions:v-access. Cohort hash `02943b7bccaf67b1`.

## K-055: equity_provisions → Limited decision authority (1)

- **Rule:** the record's `id` field holds "v-participation" → `CS-C-000065`. Classifier reason: the codebook cites this record (data/site/equity-taxonomy.json, id=v-participation)
- **Target:** Limited decision authority (`CS-C-000065`, facet T05): Little say over work hours, household spending, building changes or plans that set exposure. Includes: Someone else controls the decision that would protect the person.. Excludes: A decision taken freely..
- **Examples:** Participation in decisions
- **Near misses (other values of the same field, sent elsewhere):** v-sanitation goes to CS-C-000060 (Household water insecurity), not here; v-tenure goes to CS-C-000061 (Insecure tenure), not here; v-earnings goes to CS-C-000063 (Income insecurity), not here
- **Negative controls held back:** none
- **What approval means:** The record's own id field reads "v-participation", which the lookup maps to Limited decision authority. The tag describes what the record is about; it does not report delivery, effectiveness or measured outcomes.
- **Members (1):** equity_provisions:v-participation. Cohort hash `30c02097550dd62a`.

## K-056: equity_provisions → Insecure work (1)

- **Rule:** the record's `id` field holds "v-workrest" → `CS-C-000068`. Classifier reason: the codebook cites this record (data/site/equity-taxonomy.json, id=v-workrest)
- **Target:** Insecure work (`CS-C-000068`, facet T05): Work without contracts, rest rights or a safe way to raise concerns about heat. Includes: Employment terms block protection.. Excludes: Income insecurity for the self-employed (income)..
- **Examples:** Work-rest coverage
- **Near misses (other values of the same field, sent elsewhere):** v-sanitation goes to CS-C-000060 (Household water insecurity), not here; v-tenure goes to CS-C-000061 (Insecure tenure), not here; v-earnings goes to CS-C-000063 (Income insecurity), not here
- **Negative controls held back:** none
- **What approval means:** The record's own id field reads "v-workrest", which the lookup maps to Insecure work. The tag describes what the record is about; it does not report delivery, effectiveness or measured outcomes.
- **Members (1):** equity_provisions:v-workrest. Cohort hash `bef84a464173f6ce`.

## K-057: equity_provisions → Stabilise income (1)

- **Rule:** the record's `id` field holds "v-earnings" → `CS-C-000106`. Classifier reason: the codebook cites this record (data/site/equity-taxonomy.json, id=v-earnings)
- **Target:** Stabilise income (`CS-C-000106`, facet T08): Keeping income steady so that protecting oneself does not cost a day's pay. Includes: Payments or rules that replace lost income.. Excludes: Cutting exposure..
- **Examples:** Earnings protection
- **Near misses (other values of the same field, sent elsewhere):** v-sanitation goes to CS-C-000060 (Household water insecurity), not here; v-tenure goes to CS-C-000061 (Insecure tenure), not here; v-earnings goes to CS-C-000063 (Income insecurity), not here
- **Negative controls held back:** none
- **What approval means:** The record's own id field reads "v-earnings", which the lookup maps to Stabilise income. The tag describes what the record is about; it does not report delivery, effectiveness or measured outcomes.
- **Members (1):** equity_provisions:v-earnings. Cohort hash `1236b2449650155d`.

## K-058: equity_provisions → Income continuity (1)

- **Rule:** the record's `id` field holds "v-earnings" → `CS-C-000201`. Classifier reason: the codebook cites this record (data/site/equity-taxonomy.json, id=v-earnings)
- **Target:** Income continuity (`CS-C-000201`, facet T14): Earnings that continue through heat. Includes: Income measured or reported to continue.. Excludes: Thermal outcomes..
- **Examples:** Earnings protection
- **Near misses (other values of the same field, sent elsewhere):** v-sanitation goes to CS-C-000060 (Household water insecurity), not here; v-tenure goes to CS-C-000061 (Insecure tenure), not here; v-earnings goes to CS-C-000063 (Income insecurity), not here
- **Negative controls held back:** none
- **What approval means:** The record's own id field reads "v-earnings", which the lookup maps to Income continuity. The tag describes what the record is about; it does not report delivery, effectiveness or measured outcomes.
- **Members (1):** equity_provisions:v-earnings. Cohort hash `a888caeb0d141c41`.

## K-059: equity_provisions → Reduced care burden (1)

- **Rule:** the record's `id` field holds "v-care" → `CS-C-000204`. Classifier reason: the codebook cites this record (data/site/equity-taxonomy.json, id=v-care)
- **Target:** Reduced care burden (`CS-C-000204`, facet T14): Less added care work during heat. Includes: Care time or effort falls.. Excludes: General time savings..
- **Examples:** Care-service continuity
- **Near misses (other values of the same field, sent elsewhere):** v-sanitation goes to CS-C-000060 (Household water insecurity), not here; v-tenure goes to CS-C-000061 (Insecure tenure), not here; v-earnings goes to CS-C-000063 (Income insecurity), not here
- **Negative controls held back:** none
- **What approval means:** The record's own id field reads "v-care", which the lookup maps to Reduced care burden. The tag describes what the record is about; it does not report delivery, effectiveness or measured outcomes.
- **Members (1):** equity_provisions:v-care. Cohort hash `e296ce88b7f7a04a`.

## K-060: equity_provisions → Decision-making agency (1)

- **Rule:** the record's `id` field holds "v-participation" → `CS-C-000206`. Classifier reason: the codebook cites this record (data/site/equity-taxonomy.json, id=v-participation)
- **Target:** Decision-making agency (`CS-C-000206`, facet T14): People affected have a say over decisions on their protection. Includes: Participation that changes decisions.. Excludes: Being consulted without influence..
- **Examples:** Participation in decisions
- **Near misses (other values of the same field, sent elsewhere):** v-sanitation goes to CS-C-000060 (Household water insecurity), not here; v-tenure goes to CS-C-000061 (Insecure tenure), not here; v-earnings goes to CS-C-000063 (Income insecurity), not here
- **Negative controls held back:** none
- **What approval means:** The record's own id field reads "v-participation", which the lookup maps to Decision-making agency. The tag describes what the record is about; it does not report delivery, effectiveness or measured outcomes.
- **Members (1):** equity_provisions:v-participation. Cohort hash `81fda61329a42cb4`.

## K-061: equity_provisions → Equitable access (1)

- **Rule:** the record's `id` field holds "v-access" → `CS-C-000207`. Classifier reason: the codebook cites this record (data/site/equity-taxonomy.json, id=v-access)
- **Target:** Equitable access (`CS-C-000207`, facet T14): Protection reaches the people who need it, including those often left out. Includes: Access across groups.. Excludes: Total numbers reached..
- **Examples:** Accessible services and cooling
- **Near misses (other values of the same field, sent elsewhere):** v-sanitation goes to CS-C-000060 (Household water insecurity), not here; v-tenure goes to CS-C-000061 (Insecure tenure), not here; v-earnings goes to CS-C-000063 (Income insecurity), not here
- **Negative controls held back:** none
- **What approval means:** The record's own id field reads "v-access", which the lookup maps to Equitable access. The tag describes what the record is about; it does not report delivery, effectiveness or measured outcomes.
- **Members (1):** equity_provisions:v-access. Cohort hash `272fe8497bb5f8ee`.

## K-062: equity_provisions → Institutionalised (1)

- **Rule:** the record's `id` field holds "v-funding" → `CS-C-000216`. Classifier reason: the codebook cites this record (data/site/equity-taxonomy.json, id=v-funding)
- **Target:** Institutionalised (`CS-C-000216`, facet T15): Built into budgets, rules or routine so it continues without project funding. Includes: Recurring budget or legal basis.. Excludes: Repeated pilots..
- **Examples:** Operational funding
- **Near misses (other values of the same field, sent elsewhere):** v-sanitation goes to CS-C-000060 (Household water insecurity), not here; v-tenure goes to CS-C-000061 (Insecure tenure), not here; v-earnings goes to CS-C-000063 (Income insecurity), not here
- **Negative controls held back:** none
- **What approval means:** The record's own id field reads "v-funding", which the lookup maps to Institutionalised. The tag describes what the record is about; it does not report delivery, effectiveness or measured outcomes.
- **Members (1):** equity_provisions:v-funding. Cohort hash `375b236b0df174c9`.

## K-063: evidence_studies → Field measurement and observation (19)

- **Rule:** the record's `review.result_kind` field holds "measured result" → `CS-C-000187`. Classifier reason: exact controlled value
- **Target:** Field measurement and observation (`CS-C-000187`, facet T13): Measurements or observations taken on the ground in the setting. Includes: Sensors, loggers, site observation.. Excludes: Models..
- **Examples:** Did high frequency phone surveys during the COVID-19 pandemic include disability questions?; Implementing a climate-resilient and inclusive WASH guidance in Indonesia: A mixed-methods case study; A cross-sectional study characterizing the prevalence of utility service outages across demographic characteristics and 
- **Near misses (other values of the same field, sent elsewhere):** modelled result goes to CS-C-000188 (Simulation modelling), not here
- **Negative controls held back:** none
- **What approval means:** The record's own review.result_kind field reads "measured result", which the lookup maps to Field measurement and observation. The tag describes what the record is about; it does not report delivery, effectiveness or measured outcomes.
- **Members (19):** evidence_studies:dh-hfps-data, evidence_studies:dh-id-wash, evidence_studies:dh-nyc-outages, evidence_studies:dh-spmi-education, evidence_studies:dh-us-outages, evidence_studies:fo-wrii-surat, and 13 more in cohort-members.csv. Cohort hash `8a6a35823c7e7c94`.

## K-064: evidence_studies → Simulation modelling (14)

- **Rule:** the record's `review.result_kind` field holds "modelled result" → `CS-C-000188`. Classifier reason: exact controlled value
- **Target:** Simulation modelling (`CS-C-000188`, facet T13): Estimating conditions with a physical model rather than measuring them. Includes: Climate, building or microclimate models.. Excludes: Measurements; economic models..
- **Examples:** How Extreme Heat is Impacting India: Assessing District-level Heat Risk; New Global Platform Maps Urban Heat Risks Block by Block, and Shows Cities How to Cool Them; How Madhya Pradesh can tackle rising heat
- **Near misses (other values of the same field, sent elsewhere):** measured result goes to CS-C-000187 (Field measurement and observation), not here
- **Negative controls held back:** none
- **What approval means:** The record's own review.result_kind field reads "modelled result", which the lookup maps to Simulation modelling. The tag describes what the record is about; it does not report delivery, effectiveness or measured outcomes.
- **Members (14):** evidence_studies:fo-ceew-hri, evidence_studies:fo-wri-ccl-release, evidence_studies:fo-wrii-mp, evidence_studies:h2-cdri-nepal, evidence_studies:h2-cil-health, evidence_studies:h2-clasp-gap, and 8 more in cohort-members.csv. Cohort hash `68fe56e5d788c629`.

## K-065: funding_organisations → Funder (38)

- **Rule:** every record of the funding_organisations collection → `CS-C-000145`. Classifier reason: a record in the funder list (a funder is not a call); undated
- **Target:** Funder (`CS-C-000145`, facet T11): An external body that provides money for an action. Includes: Grants, loans or donations from outside the budget holder.. Excludes: The budget holder..
- **Examples:** Asian Development Bank; Adaptation Fund; Amaravati Capital Region Development Authority (APCRDA)
- **Near misses (other values of the same field, sent elsewhere):** none in this field
- **Negative controls held back:** none
- **What approval means:** Every record in this collection is a kind of Funder. The tag says what the record is; it does not report delivery, effectiveness or measured outcomes.
- **Members (38):** funding_organisations:org-adb, funding_organisations:org-af, funding_organisations:org-apcrda, funding_organisations:org-apn, funding_organisations:org-avpn, funding_organisations:org-cerf, and 32 more in cohort-members.csv. Cohort hash `04403366acd90e77`.

## K-066: funding_programmes → Grant (27)

- **Rule:** the record's `instruments` field holds "grant" → `CS-C-000155`. Classifier reason: exact controlled value
- **Target:** Grant (`CS-C-000155`, facet T12): Money given without repayment. Includes: Non-repayable funding.. Excludes: Procurement contracts; prizes (record separately)..
- **Examples:** Asia Climate Solutions design grant; Community Resilience Partnership Program Trust Fund; Adaptation Fund locally led adaptation (single-country grants)
- **Near misses (other values of the same field, sent elsewhere):** equity goes to CS-C-000158 (Equity investment), not here
- **Negative controls held back:** none
- **What approval means:** The record's own instruments field reads "grant", which the lookup maps to Grant. The tag describes what the record is about; it does not report delivery, effectiveness or measured outcomes.
- **Members (27):** funding_programmes:prog-acs, funding_programmes:prog-adb-crpp, funding_programmes:prog-af-lla, funding_programmes:prog-apn, funding_programmes:prog-ccc, funding_programmes:prog-cerf-aa, and 21 more in cohort-members.csv. Cohort hash `f6e282facdf91f64`.

## K-067: funding_programmes → Equity investment (1)

- **Rule:** the record's `instruments` field holds "equity" → `CS-C-000158`. Classifier reason: exact controlled value
- **Target:** Equity investment (`CS-C-000158`, facet T12): Money invested for a share of ownership. Includes: Ownership stakes.. Excludes: Loans..
- **Examples:** GCF funding through accredited entities
- **Near misses (other values of the same field, sent elsewhere):** grant goes to CS-C-000155 (Grant), not here
- **Negative controls held back:** none
- **What approval means:** The record's own instruments field reads "equity", which the lookup maps to Equity investment. The tag describes what the record is about; it does not report delivery, effectiveness or measured outcomes.
- **Members (1):** funding_programmes:prog-gcf-accredited. Cohort hash `8f0f9bfb70f1761a`.

## K-068: glossary → Heatwave (1)

- **Rule:** the record's `id` field holds "heatwave" → `CS-C-000002`. Classifier reason: the codebook cites this record (data/core/GLOSSARY.json, id=heatwave)
- **Target:** Heatwave (`CS-C-000002`, facet T01): A spell of unusually hot weather lasting at least two to three days with a noticeable effect on people, measured against local thresholds rather than one universal number. Includes: Several consecutive days above a locally defined threshold or departure from normal.. Excludes: One hot day; a long hot season that is normal for the place; a declared warning (an event record)..
- **Examples:** Heatwave
- **Near misses (other values of the same field, sent elsewhere):** hotnights goes to CS-C-000003 (Hot night), not here; wetbulb goes to CS-C-000004 (Humid heat), not here; uhi \| urban heat island goes to CS-C-000008 (Urban heat island), not here
- **Negative controls held back:** none
- **What approval means:** The record's own id field reads "heatwave", which the lookup maps to Heatwave. The tag describes what the record is about; it does not report delivery, effectiveness or measured outcomes.
- **Members (1):** glossary:heatwave. Cohort hash `b8f241e3ffc1d1e3`.

## K-069: glossary → Hot night (1)

- **Rule:** the record's `id` field holds "hotnights" → `CS-C-000003`. Classifier reason: the codebook cites this record (data/core/GLOSSARY.json, id=hotnights)
- **Target:** Hot night (`CS-C-000003`, facet T01): A night when the air does not cool enough for bodies and rooms to recover from the day's heat. Includes: The concern is warm night-time conditions as an exposure.. Excludes: The night minimum temperature as a number (a measure, T02)..
- **Examples:** Hot nights
- **Near misses (other values of the same field, sent elsewhere):** heatwave goes to CS-C-000002 (Heatwave), not here; wetbulb goes to CS-C-000004 (Humid heat), not here; uhi \| urban heat island goes to CS-C-000008 (Urban heat island), not here
- **Negative controls held back:** none
- **What approval means:** The record's own id field reads "hotnights", which the lookup maps to Hot night. The tag describes what the record is about; it does not report delivery, effectiveness or measured outcomes.
- **Members (1):** glossary:hotnights. Cohort hash `372fbf3c6e77432d`.

## K-070: glossary → Humid heat (1)

- **Rule:** the record's `id` field holds "wetbulb" → `CS-C-000004`. Classifier reason: the codebook cites this record (data/core/GLOSSARY.json, id=wetbulb)
- **Target:** Humid heat (`CS-C-000004`, facet T01): Heat combined with high humidity, which limits how well sweat can cool the body. Includes: Humidity is part of why the heat is dangerous.. Excludes: Dry heat; a humidity reading on its own..
- **Examples:** Wet-bulb temperature
- **Near misses (other values of the same field, sent elsewhere):** heatwave goes to CS-C-000002 (Heatwave), not here; hotnights goes to CS-C-000003 (Hot night), not here; uhi \| urban heat island goes to CS-C-000008 (Urban heat island), not here
- **Negative controls held back:** none
- **What approval means:** The record's own id field reads "wetbulb", which the lookup maps to Humid heat. The tag describes what the record is about; it does not report delivery, effectiveness or measured outcomes.
- **Members (1):** glossary:wetbulb. Cohort hash `ac6f3568cc0ab28f`.

## K-071: glossary → Urban heat island (1)

- **Rule:** the record's `id` field holds "uhi" or "urban heat island" → `CS-C-000008`. Classifier reason: the codebook cites this record (data/core/GLOSSARY.json, id=uhi)
- **Target:** Urban heat island (`CS-C-000008`, facet T01): The way built-up areas stay hotter than their surroundings, especially at night, because surfaces store heat and green cover is scarce. Includes: A temperature difference caused by urban form and materials.. Excludes: A hot spot seen in a land surface temperature map (a measure, T02); a heatwave..
- **Examples:** Urban heat island
- **Near misses (other values of the same field, sent elsewhere):** heatwave goes to CS-C-000002 (Heatwave), not here; hotnights goes to CS-C-000003 (Hot night), not here; wetbulb goes to CS-C-000004 (Humid heat), not here
- **Negative controls held back:** none
- **What approval means:** The record's own id field reads "uhi" and "urban heat island", which the lookup maps to Urban heat island. The tag describes what the record is about; it does not report delivery, effectiveness or measured outcomes.
- **Members (1):** glossary:uhi. Cohort hash `49b6d1da9b24dbc9`.

## K-072: glossary → Indoor overheating (1)

- **Rule:** the record's `id` field holds "homeheat" → `CS-C-000009`. Classifier reason: the codebook cites this record (data/core/GLOSSARY.json, id=homeheat)
- **Target:** Indoor overheating (`CS-C-000009`, facet T01): Rooms that become hotter than the air outside or stay hot long after it cools, because of the building, its roof and its use. Includes: The heat is inside a dwelling, workplace or facility.. Excludes: Outdoor heat; process heat from machines (unless the concern is the room as a whole)..
- **Examples:** When home is hotter than outside
- **Near misses (other values of the same field, sent elsewhere):** heatwave goes to CS-C-000002 (Heatwave), not here; hotnights goes to CS-C-000003 (Hot night), not here; wetbulb goes to CS-C-000004 (Humid heat), not here
- **Negative controls held back:** none
- **What approval means:** The record's own id field reads "homeheat", which the lookup maps to Indoor overheating. The tag describes what the record is about; it does not report delivery, effectiveness or measured outcomes.
- **Members (1):** glossary:homeheat. Cohort hash `11be9645b8482020`.

## K-073: glossary → Radiant heat load (1)

- **Rule:** the record's `id` field holds "mrt" → `CS-C-000010`. Classifier reason: the codebook cites this record (data/core/GLOSSARY.json, id=mrt)
- **Target:** Radiant heat load (`CS-C-000010`, facet T01): Heat received from the sun and from hot surfaces such as roofs, walls and paving, on top of the air temperature. Includes: Sun or hot surfaces add heat to a person or space.. Excludes: Air temperature alone; furnace heat (process heat)..
- **Examples:** Mean radiant temperature
- **Near misses (other values of the same field, sent elsewhere):** heatwave goes to CS-C-000002 (Heatwave), not here; hotnights goes to CS-C-000003 (Hot night), not here; wetbulb goes to CS-C-000004 (Humid heat), not here
- **Negative controls held back:** none
- **What approval means:** The record's own id field reads "mrt", which the lookup maps to Radiant heat load. The tag describes what the record is about; it does not report delivery, effectiveness or measured outcomes.
- **Members (1):** glossary:mrt. Cohort hash `a19365b80785f002`.

## K-074: glossary → Heat during power outage (1)

- **Rule:** the record's `id` field holds "gridheat" → `CS-C-000011`. Classifier reason: the codebook cites this record (data/core/GLOSSARY.json, id=gridheat)
- **Target:** Heat during power outage (`CS-C-000011`, facet T01): Extreme heat at a time when electricity fails, so fans, cooling, water pumps and cold storage stop. Includes: Heat and a loss of power overlap.. Excludes: A power cut in mild weather; low electricity access as a household condition (T05)..
- **Examples:** Power grids in a heatwave
- **Near misses (other values of the same field, sent elsewhere):** heatwave goes to CS-C-000002 (Heatwave), not here; hotnights goes to CS-C-000003 (Hot night), not here; wetbulb goes to CS-C-000004 (Humid heat), not here
- **Negative controls held back:** none
- **What approval means:** The record's own id field reads "gridheat", which the lookup maps to Heat during power outage. The tag describes what the record is about; it does not report delivery, effectiveness or measured outcomes.
- **Members (1):** glossary:gridheat. Cohort hash `846693eeef69d6b5`.

## K-075: glossary → Air temperature (1)

- **Rule:** the record's `id` field holds "air temperature" or "airtemp" → `CS-C-000014`. Classifier reason: the codebook cites this record (data/core/GLOSSARY.json, id=airtemp)
- **Target:** Air temperature (`CS-C-000014`, facet T02): The temperature of the air, measured in shade at a standard height. Includes: A thermometer or model reading of air temperature.. Excludes: Land surface temperature; how hot it feels (an index)..
- **Examples:** Air temperature
- **Near misses (other values of the same field, sent elsewhere):** heatwave goes to CS-C-000002 (Heatwave), not here; hotnights goes to CS-C-000003 (Hot night), not here; wetbulb goes to CS-C-000004 (Humid heat), not here
- **Negative controls held back:** none
- **What approval means:** The record's own id field reads "air temperature" and "airtemp", which the lookup maps to Air temperature. The tag describes what the record is about; it does not report delivery, effectiveness or measured outcomes.
- **Members (1):** glossary:airtemp. Cohort hash `a659706646e7bae2`.

## K-076: glossary → Departure from normal temperature (1)

- **Rule:** the record's `id` field holds "heatwave" → `CS-C-000017`. Classifier reason: the codebook cites this record (data/core/GLOSSARY.json, id=heatwave)
- **Target:** Departure from normal temperature (`CS-C-000017`, facet T02): How far a temperature is above the long-term normal for that place and date. Includes: A difference from a local climatological normal.. Excludes: An absolute threshold such as a fixed number of degrees..
- **Examples:** Heatwave
- **Near misses (other values of the same field, sent elsewhere):** heatwave goes to CS-C-000002 (Heatwave), not here; hotnights goes to CS-C-000003 (Hot night), not here; wetbulb goes to CS-C-000004 (Humid heat), not here
- **Negative controls held back:** none
- **What approval means:** The record's own id field reads "heatwave", which the lookup maps to Departure from normal temperature. The tag describes what the record is about; it does not report delivery, effectiveness or measured outcomes.
- **Members (1):** glossary:heatwave. Cohort hash `c3aaa34c0a3c42de`.

## K-077: glossary → Land surface temperature (1)

- **Rule:** the record's `id` field holds "land surface temperature" or "lst" or "surface temperature" → `CS-C-000018`. Classifier reason: the codebook cites this record (data/core/GLOSSARY.json, id=lst)
- **Target:** Land surface temperature (`CS-C-000018`, facet T02): The temperature of the ground, roofs and other surfaces, usually estimated from satellite images. Includes: A surface reading, often from satellite thermal bands.. Excludes: Air temperature; what people feel..
- **Examples:** Land surface temperature (LST)
- **Near misses (other values of the same field, sent elsewhere):** heatwave goes to CS-C-000002 (Heatwave), not here; hotnights goes to CS-C-000003 (Hot night), not here; wetbulb goes to CS-C-000004 (Humid heat), not here
- **Negative controls held back:** none
- **What approval means:** The record's own id field reads "land surface temperature" and "lst" and "surface temperature", which the lookup maps to Land surface temperature. The tag describes what the record is about; it does not report delivery, effectiveness or measured outcomes.
- **Members (1):** glossary:lst. Cohort hash `0c0b9c9b33834fc5`.

## K-078: glossary → Mean radiant temperature (1)

- **Rule:** the record's `id` field holds "mean radiant temperature" or "mrt" → `CS-C-000019`. Classifier reason: the codebook cites this record (data/core/GLOSSARY.json, id=mrt)
- **Target:** Mean radiant temperature (`CS-C-000019`, facet T02): A single temperature summarising the heat a person receives from the sun and surrounding surfaces. Includes: Radiant heat expressed as a temperature, measured or simulated.. Excludes: Air temperature; surface temperature of one material..
- **Examples:** Mean radiant temperature
- **Near misses (other values of the same field, sent elsewhere):** heatwave goes to CS-C-000002 (Heatwave), not here; hotnights goes to CS-C-000003 (Hot night), not here; wetbulb goes to CS-C-000004 (Humid heat), not here
- **Negative controls held back:** none
- **What approval means:** The record's own id field reads "mean radiant temperature" and "mrt", which the lookup maps to Mean radiant temperature. The tag describes what the record is about; it does not report delivery, effectiveness or measured outcomes.
- **Members (1):** glossary:mrt. Cohort hash `d76a6d91e23df9d7`.

## K-079: glossary → Heat stress index (1)

- **Rule:** the record's `id` field holds "heatstress" → `CS-C-000021`. Classifier reason: the codebook cites this record (data/core/GLOSSARY.json, id=heatstress)
- **Target:** Heat stress index (`CS-C-000021`, facet T02): A combined measure of how hot conditions are for the body, joining temperature with humidity, sun, wind or work. Includes: A formula or standard that combines several inputs.. Excludes: A single variable; a warning level..
- **Examples:** Heat stress
- **Near misses (other values of the same field, sent elsewhere):** heatwave goes to CS-C-000002 (Heatwave), not here; hotnights goes to CS-C-000003 (Hot night), not here; wetbulb goes to CS-C-000004 (Humid heat), not here
- **Negative controls held back:** none
- **What approval means:** The record's own id field reads "heatstress", which the lookup maps to Heat stress index. The tag describes what the record is about; it does not report delivery, effectiveness or measured outcomes.
- **Members (1):** glossary:heatstress. Cohort hash `aa8d5839e38b09d9`.

## K-080: glossary → Wet-bulb temperature (1)

- **Rule:** the record's `id` field holds "wet-bulb temperature" or "wetbulb" → `CS-C-000022`. Classifier reason: the codebook cites this record (data/core/GLOSSARY.json, id=wetbulb)
- **Target:** Wet-bulb temperature (`CS-C-000022`, facet T02): The lowest temperature air can reach by evaporating water into it; it rises with both heat and humidity. Includes: A psychrometric wet-bulb value, measured or calculated.. Excludes: WBGT, which also includes sun and wind..
- **Examples:** Wet-bulb temperature
- **Near misses (other values of the same field, sent elsewhere):** heatwave goes to CS-C-000002 (Heatwave), not here; hotnights goes to CS-C-000003 (Hot night), not here; wetbulb goes to CS-C-000004 (Humid heat), not here
- **Negative controls held back:** none
- **What approval means:** The record's own id field reads "wet-bulb temperature" and "wetbulb", which the lookup maps to Wet-bulb temperature. The tag describes what the record is about; it does not report delivery, effectiveness or measured outcomes.
- **Members (1):** glossary:wetbulb. Cohort hash `4d69f269e86f7896`.

## K-081: glossary → Wet bulb globe temperature (WBGT) (1)

- **Rule:** the record's `id` field holds "wbgt" → `CS-C-000023`. Classifier reason: the codebook cites this record (data/core/GLOSSARY.json, id=wbgt)
- **Target:** Wet bulb globe temperature (WBGT) (`CS-C-000023`, facet T02): A workplace heat stress index that combines humidity, air temperature, sun and wind, set out in an international standard. Includes: WBGT measured with instruments or estimated from weather data.. Excludes: Wet-bulb temperature alone; the heat index..
- **Examples:** WBGT (wet-bulb globe temperature)
- **Near misses (other values of the same field, sent elsewhere):** heatwave goes to CS-C-000002 (Heatwave), not here; hotnights goes to CS-C-000003 (Hot night), not here; wetbulb goes to CS-C-000004 (Humid heat), not here
- **Negative controls held back:** none
- **What approval means:** The record's own id field reads "wbgt", which the lookup maps to Wet bulb globe temperature (WBGT). The tag describes what the record is about; it does not report delivery, effectiveness or measured outcomes.
- **Members (1):** glossary:wbgt. Cohort hash `28166d77fc8925ee`.

## K-082: glossary → Heat index (1)

- **Rule:** the record's `id` field holds "heat index" or "heatindex" → `CS-C-000025`. Classifier reason: the codebook cites this record (data/core/GLOSSARY.json, id=heatindex)
- **Target:** Heat index (`CS-C-000025`, facet T02): A measure of how hot it feels in the shade, calculated from air temperature and relative humidity. Includes: A heat index value or category from temperature and humidity.. Excludes: A heat warning level; WBGT..
- **Examples:** Heat index
- **Near misses (other values of the same field, sent elsewhere):** heatwave goes to CS-C-000002 (Heatwave), not here; hotnights goes to CS-C-000003 (Hot night), not here; wetbulb goes to CS-C-000004 (Humid heat), not here
- **Negative controls held back:** none
- **What approval means:** The record's own id field reads "heat index" and "heatindex", which the lookup maps to Heat index. The tag describes what the record is about; it does not report delivery, effectiveness or measured outcomes.
- **Members (1):** glossary:heatindex. Cohort hash `b76168a1a29ef803`.

## K-084: glossary → Kitchen and cooking space (1)

- **Rule:** the record's `id` field holds "kitchenheat" → `CS-C-000031`. Classifier reason: the codebook cites this record (data/core/GLOSSARY.json, id=kitchenheat)
- **Target:** Kitchen and cooking space (`CS-C-000031`, facet T03): A space where food is cooked, where stoves add heat to the weather. Includes: Cooking heat is part of the exposure.. Excludes: A whole dwelling without a cooking concern..
- **Examples:** Kitchen heat
- **Near misses (other values of the same field, sent elsewhere):** heatwave goes to CS-C-000002 (Heatwave), not here; hotnights goes to CS-C-000003 (Hot night), not here; wetbulb goes to CS-C-000004 (Humid heat), not here
- **Negative controls held back:** none
- **What approval means:** The record's own id field reads "kitchenheat", which the lookup maps to Kitchen and cooking space. The tag describes what the record is about; it does not report delivery, effectiveness or measured outcomes.
- **Members (1):** glossary:kitchenheat. Cohort hash `04cf83e8622db039`.

## K-085: glossary → Heat-sensitive health condition (1)

- **Rule:** the record's `id` field holds "kidneyheat" → `CS-C-000069`. Classifier reason: the codebook cites this record (data/core/GLOSSARY.json, id=kidneyheat)
- **Target:** Heat-sensitive health condition (`CS-C-000069`, facet T05): A health condition or treatment that reduces the body's ability to cope with heat. Named for planning only; never personal medical advice. Includes: A source names a condition affecting heat tolerance.. Excludes: Medical advice about a person..
- **Examples:** Heat, kidneys and the heart
- **Near misses (other values of the same field, sent elsewhere):** heatwave goes to CS-C-000002 (Heatwave), not here; hotnights goes to CS-C-000003 (Hot night), not here; wetbulb goes to CS-C-000004 (Humid heat), not here
- **Negative controls held back:** none
- **What approval means:** The record's own id field reads "kidneyheat", which the lookup maps to Heat-sensitive health condition. The tag describes what the record is about; it does not report delivery, effectiveness or measured outcomes.
- **Members (1):** glossary:kidneyheat. Cohort hash `c466da2ab8316f1a`.

## K-086: glossary → Heat-related illness (1)

- **Rule:** the record's `id` field holds "heatstroke" → `CS-C-000071`. Classifier reason: the codebook cites this record (data/core/GLOSSARY.json, id=heatstroke)
- **Target:** Heat-related illness (`CS-C-000071`, facet T06): Illness caused or worsened by heat, from heat rash and exhaustion to heatstroke and worsened chronic disease. Includes: A health effect linked to heat by the source.. Excludes: Death (its own concept)..
- **Examples:** Heatstroke
- **Near misses (other values of the same field, sent elsewhere):** heatwave goes to CS-C-000002 (Heatwave), not here; hotnights goes to CS-C-000003 (Hot night), not here; wetbulb goes to CS-C-000004 (Humid heat), not here
- **Negative controls held back:** none
- **What approval means:** The record's own id field reads "heatstroke", which the lookup maps to Heat-related illness. The tag describes what the record is about; it does not report delivery, effectiveness or measured outcomes.
- **Members (1):** glossary:heatstroke. Cohort hash `dbe45df0a7f73e80`.

## K-087: glossary → Heat-related illness (1)

- **Rule:** the record's `id` field holds "heatexhaustion" → `CS-C-000071`. Classifier reason: the codebook cites this record (data/core/GLOSSARY.json, id=heatexhaustion)
- **Target:** Heat-related illness (`CS-C-000071`, facet T06): Illness caused or worsened by heat, from heat rash and exhaustion to heatstroke and worsened chronic disease. Includes: A health effect linked to heat by the source.. Excludes: Death (its own concept)..
- **Examples:** Heat exhaustion
- **Near misses (other values of the same field, sent elsewhere):** heatwave goes to CS-C-000002 (Heatwave), not here; hotnights goes to CS-C-000003 (Hot night), not here; wetbulb goes to CS-C-000004 (Humid heat), not here
- **Negative controls held back:** none
- **What approval means:** The record's own id field reads "heatexhaustion", which the lookup maps to Heat-related illness. The tag describes what the record is about; it does not report delivery, effectiveness or measured outcomes.
- **Members (1):** glossary:heatexhaustion. Cohort hash `7f9886c2f63bb88c`.

## K-088: glossary → Heat-related death (1)

- **Rule:** the record's `id` field holds "excess deaths" or "excessdeaths" → `CS-C-000072`. Classifier reason: the codebook cites this record (data/core/GLOSSARY.json, id=excessdeaths)
- **Target:** Heat-related death (`CS-C-000072`, facet T06): Deaths caused or brought forward by heat, including those not recorded as heat deaths. Includes: Mortality linked to heat.. Excludes: Illness without death..
- **Examples:** Excess deaths
- **Near misses (other values of the same field, sent elsewhere):** heatwave goes to CS-C-000002 (Heatwave), not here; hotnights goes to CS-C-000003 (Hot night), not here; wetbulb goes to CS-C-000004 (Humid heat), not here
- **Negative controls held back:** none
- **What approval means:** The record's own id field reads "excess deaths" and "excessdeaths", which the lookup maps to Heat-related death. The tag describes what the record is about; it does not report delivery, effectiveness or measured outcomes.
- **Members (1):** glossary:excessdeaths. Cohort hash `d88fc78c8101c823`.

## K-089: glossary → Mental health effects (1)

- **Rule:** the record's `id` field holds "mindheat" → `CS-C-000073`. Classifier reason: the codebook cites this record (data/core/GLOSSARY.json, id=mindheat)
- **Target:** Mental health effects (`CS-C-000073`, facet T06): Effects of heat on mood, mental illness, distress and behaviour. Includes: A mental health effect is reported.. Excludes: Sleep loss alone (its own concept)..
- **Examples:** Heat and the mind
- **Near misses (other values of the same field, sent elsewhere):** heatwave goes to CS-C-000002 (Heatwave), not here; hotnights goes to CS-C-000003 (Hot night), not here; wetbulb goes to CS-C-000004 (Humid heat), not here
- **Negative controls held back:** none
- **What approval means:** The record's own id field reads "mindheat", which the lookup maps to Mental health effects. The tag describes what the record is about; it does not report delivery, effectiveness or measured outcomes.
- **Members (1):** glossary:mindheat. Cohort hash `c51e2e0876c1cc2a`.

## K-090: glossary → Sleep disruption (1)

- **Rule:** the record's `id` field holds "sleepheat" → `CS-C-000074`. Classifier reason: the codebook cites this record (data/core/GLOSSARY.json, id=sleepheat)
- **Target:** Sleep disruption (`CS-C-000074`, facet T06): Lost or poor sleep because nights and rooms stay hot. Includes: Sleep is affected.. Excludes: Insomnia unrelated to heat..
- **Examples:** Sleep in the heat
- **Near misses (other values of the same field, sent elsewhere):** heatwave goes to CS-C-000002 (Heatwave), not here; hotnights goes to CS-C-000003 (Hot night), not here; wetbulb goes to CS-C-000004 (Humid heat), not here
- **Negative controls held back:** none
- **What approval means:** The record's own id field reads "sleepheat", which the lookup maps to Sleep disruption. The tag describes what the record is about; it does not report delivery, effectiveness or measured outcomes.
- **Members (1):** glossary:sleepheat. Cohort hash `5977cf58e146a5dc`.

## K-091: glossary → Learning disruption (1)

- **Rule:** the record's `id` field holds "learningloss" → `CS-C-000077`. Classifier reason: the codebook cites this record (data/core/GLOSSARY.json, id=learningloss)
- **Target:** Learning disruption (`CS-C-000077`, facet T06): Lost or poorer learning because of heat: closures, absence or classrooms too hot to concentrate. Includes: Education is affected.. Excludes: Closures for other reasons..
- **Examples:** Heat and learning
- **Near misses (other values of the same field, sent elsewhere):** heatwave goes to CS-C-000002 (Heatwave), not here; hotnights goes to CS-C-000003 (Hot night), not here; wetbulb goes to CS-C-000004 (Humid heat), not here
- **Negative controls held back:** none
- **What approval means:** The record's own id field reads "learningloss", which the lookup maps to Learning disruption. The tag describes what the record is about; it does not report delivery, effectiveness or measured outcomes.
- **Members (1):** glossary:learningloss. Cohort hash `ab21a61ff006b225`.

## K-092: glossary → Service interruption (1)

- **Rule:** the record's `id` field holds "telecomheat" → `CS-C-000081`. Classifier reason: the codebook cites this record (data/core/GLOSSARY.json, id=telecomheat)
- **Target:** Service interruption (`CS-C-000081`, facet T06): Essential services failing or slowing in heat: power, water, health, transport, telecoms. Includes: A service stops or degrades.. Excludes: Planned maintenance..
- **Examples:** When phones go quiet
- **Near misses (other values of the same field, sent elsewhere):** heatwave goes to CS-C-000002 (Heatwave), not here; hotnights goes to CS-C-000003 (Hot night), not here; wetbulb goes to CS-C-000004 (Humid heat), not here
- **Negative controls held back:** none
- **What approval means:** The record's own id field reads "telecomheat", which the lookup maps to Service interruption. The tag describes what the record is about; it does not report delivery, effectiveness or measured outcomes.
- **Members (1):** glossary:telecomheat. Cohort hash `ac0c05e3fb47ee32`.

## K-093: glossary → Service interruption (1)

- **Rule:** the record's `id` field holds "gridheat" → `CS-C-000081`. Classifier reason: the codebook cites this record (data/core/GLOSSARY.json, id=gridheat)
- **Target:** Service interruption (`CS-C-000081`, facet T06): Essential services failing or slowing in heat: power, water, health, transport, telecoms. Includes: A service stops or degrades.. Excludes: Planned maintenance..
- **Examples:** Power grids in a heatwave
- **Near misses (other values of the same field, sent elsewhere):** heatwave goes to CS-C-000002 (Heatwave), not here; hotnights goes to CS-C-000003 (Hot night), not here; wetbulb goes to CS-C-000004 (Humid heat), not here
- **Negative controls held back:** none
- **What approval means:** The record's own id field reads "gridheat", which the lookup maps to Service interruption. The tag describes what the record is about; it does not report delivery, effectiveness or measured outcomes.
- **Members (1):** glossary:gridheat. Cohort hash `bc68f02359324b1f`.

## K-094: glossary → Electricity supply (1)

- **Rule:** the record's `id` field holds "peakdemand" or "power" → `CS-C-000085`. Classifier reason: the codebook cites this record (data/core/GLOSSARY.json, id=peakdemand)
- **Target:** Electricity supply (`CS-C-000085`, facet T07): Generation, grids and distribution that power cooling and services. Includes: Power supply as a system.. Excludes: A household's ability to pay (energy poverty)..
- **Examples:** Peak power demand
- **Near misses (other values of the same field, sent elsewhere):** heatwave goes to CS-C-000002 (Heatwave), not here; hotnights goes to CS-C-000003 (Hot night), not here; wetbulb goes to CS-C-000004 (Humid heat), not here
- **Negative controls held back:** none
- **What approval means:** The record's own id field reads "peakdemand" and "power", which the lookup maps to Electricity supply. The tag describes what the record is about; it does not report delivery, effectiveness or measured outcomes.
- **Members (1):** glossary:peakdemand. Cohort hash `1af099d75c319b67`.

## K-095: glossary → Heat feedback loop (1)

- **Rule:** the record's `id` field holds "vicious cycle" or "viciouscycle" → `CS-C-000092`. Classifier reason: the codebook cites this record (data/core/GLOSSARY.json, id=viciouscycle)
- **Target:** Heat feedback loop (`CS-C-000092`, facet T07): A cycle where heat causes a response that later makes heat or harm worse. A reading of mechanisms, each with sources, not a demonstrated causal chain. Includes: A documented reinforcing cycle.. Excludes: A one-way effect..
- **Examples:** Vicious cycle
- **Near misses (other values of the same field, sent elsewhere):** heatwave goes to CS-C-000002 (Heatwave), not here; hotnights goes to CS-C-000003 (Hot night), not here; wetbulb goes to CS-C-000004 (Humid heat), not here
- **Negative controls held back:** none
- **What approval means:** The record's own id field reads "vicious cycle" and "viciouscycle", which the lookup maps to Heat feedback loop. The tag describes what the record is about; it does not report delivery, effectiveness or measured outcomes.
- **Members (1):** glossary:viciouscycle. Cohort hash `897755980c6fe876`.

## K-096: glossary → Reduce internal heat gains (1)

- **Rule:** the record's `id` field holds "kitchenheat" → `CS-C-000100`. Classifier reason: the codebook cites this record (data/core/GLOSSARY.json, id=kitchenheat)
- **Target:** Reduce internal heat gains (`CS-C-000100`, facet T08): Cutting heat produced inside a space by stoves, machines, lights or crowding. Includes: Lowering heat sources indoors.. Excludes: Outdoor shade..
- **Examples:** Kitchen heat
- **Near misses (other values of the same field, sent elsewhere):** heatwave goes to CS-C-000002 (Heatwave), not here; hotnights goes to CS-C-000003 (Hot night), not here; wetbulb goes to CS-C-000004 (Humid heat), not here
- **Negative controls held back:** none
- **What approval means:** The record's own id field reads "kitchenheat", which the lookup maps to Reduce internal heat gains. The tag describes what the record is about; it does not report delivery, effectiveness or measured outcomes.
- **Members (1):** glossary:kitchenheat. Cohort hash `24d39a6c04da2b6e`.

## K-097: glossary → Support body recovery (1)

- **Rule:** the record's `id` field holds "workrest" → `CS-C-000102`. Classifier reason: the codebook cites this record (data/core/GLOSSARY.json, id=workrest)
- **Target:** Support body recovery (`CS-C-000102`, facet T08): Helping bodies recover through rest, water, cooler places and sleep. Includes: Rest, hydration, cool spaces, cool nights.. Excludes: Avoiding the heat in the first place (shorten exposure)..
- **Examples:** Work–rest cycle
- **Near misses (other values of the same field, sent elsewhere):** heatwave goes to CS-C-000002 (Heatwave), not here; hotnights goes to CS-C-000003 (Hot night), not here; wetbulb goes to CS-C-000004 (Humid heat), not here
- **Negative controls held back:** none
- **What approval means:** The record's own id field reads "workrest", which the lookup maps to Support body recovery. The tag describes what the record is about; it does not report delivery, effectiveness or measured outcomes.
- **Members (1):** glossary:workrest. Cohort hash `f702252d849ea8ee`.

## K-098: glossary → Enable early action (1)

- **Rule:** the record's `id` field holds "ews" → `CS-C-000104`. Classifier reason: the codebook cites this record (data/core/GLOSSARY.json, id=ews)
- **Target:** Enable early action (`CS-C-000104`, facet T08): Giving people and institutions warning and resources in time to act before harm. Includes: Forecasts, warnings, triggers and pre-arranged plans.. Excludes: Acting after harm (response)..
- **Examples:** Early warning system
- **Near misses (other values of the same field, sent elsewhere):** heatwave goes to CS-C-000002 (Heatwave), not here; hotnights goes to CS-C-000003 (Hot night), not here; wetbulb goes to CS-C-000004 (Humid heat), not here
- **Negative controls held back:** none
- **What approval means:** The record's own id field reads "ews", which the lookup maps to Enable early action. The tag describes what the record is about; it does not report delivery, effectiveness or measured outcomes.
- **Members (1):** glossary:ews. Cohort hash `849f2d9c1b2b6b94`.

## K-099: glossary → Transfer residual risk (1)

- **Rule:** the record's `id` field holds "riskcarrier" → `CS-C-000107`. Classifier reason: the codebook cites this record (data/core/GLOSSARY.json, id=riskcarrier)
- **Target:** Transfer residual risk (`CS-C-000107`, facet T08): Moving the financial cost of losses that remain to another party, such as an insurer. It pays for loss; it does not reduce exposure. Includes: Insurance or risk pools.. Excludes: Physical protection; savings..
- **Examples:** Risk carrier
- **Near misses (other values of the same field, sent elsewhere):** heatwave goes to CS-C-000002 (Heatwave), not here; hotnights goes to CS-C-000003 (Hot night), not here; wetbulb goes to CS-C-000004 (Humid heat), not here
- **Negative controls held back:** none
- **What approval means:** The record's own id field reads "riskcarrier", which the lookup maps to Transfer residual risk. The tag describes what the record is about; it does not report delivery, effectiveness or measured outcomes.
- **Members (1):** glossary:riskcarrier. Cohort hash `f3cb4680f0b3f028`.

## K-100: glossary → Nature-based measure (1)

- **Rule:** the record's `id` field holds "nbs" → `CS-C-000109`. Classifier reason: the codebook cites this record (data/core/GLOSSARY.json, id=nbs)
- **Target:** Nature-based measure (`CS-C-000109`, facet T09): Using plants, soil and water to cool places. Includes: Living or water features.. Excludes: Grey infrastructure..
- **Examples:** Nature-based solutions
- **Near misses (other values of the same field, sent elsewhere):** heatwave goes to CS-C-000002 (Heatwave), not here; hotnights goes to CS-C-000003 (Hot night), not here; wetbulb goes to CS-C-000004 (Humid heat), not here
- **Negative controls held back:** none
- **What approval means:** The record's own id field reads "nbs", which the lookup maps to Nature-based measure. The tag describes what the record is about; it does not report delivery, effectiveness or measured outcomes.
- **Members (1):** glossary:nbs. Cohort hash `d8a57246588109c5`.

## K-101: glossary → Urban trees and green cover (1)

- **Rule:** the record's `id` field holds "urbantrees" → `CS-C-000110`. Classifier reason: the codebook cites this record (data/core/GLOSSARY.json, id=urbantrees)
- **Target:** Urban trees and green cover (`CS-C-000110`, facet T09): Trees, parks and planted areas in towns. Includes: Planting or protecting green cover.. Excludes: Farm trees (agroforestry, related)..
- **Examples:** City trees under heat
- **Near misses (other values of the same field, sent elsewhere):** heatwave goes to CS-C-000002 (Heatwave), not here; hotnights goes to CS-C-000003 (Hot night), not here; wetbulb goes to CS-C-000004 (Humid heat), not here
- **Negative controls held back:** none
- **What approval means:** The record's own id field reads "urbantrees", which the lookup maps to Urban trees and green cover. The tag describes what the record is about; it does not report delivery, effectiveness or measured outcomes.
- **Members (1):** glossary:urbantrees. Cohort hash `c6331b99713a6cc1`.

## K-102: glossary → Shade structure (1)

- **Rule:** the record's `id` field holds "shade" or "shadegap" → `CS-C-000112`. Classifier reason: the codebook cites this record (data/core/GLOSSARY.json, id=shadegap)
- **Target:** Shade structure (`CS-C-000112`, facet T09): Built cover that blocks sun over people or spaces. Includes: Canopies, awnings, shade nets, shelters.. Excludes: Trees (nature)..
- **Examples:** Shade follows wealth
- **Near misses (other values of the same field, sent elsewhere):** heatwave goes to CS-C-000002 (Heatwave), not here; hotnights goes to CS-C-000003 (Hot night), not here; wetbulb goes to CS-C-000004 (Humid heat), not here
- **Negative controls held back:** none
- **What approval means:** The record's own id field reads "shade" and "shadegap", which the lookup maps to Shade structure. The tag describes what the record is about; it does not report delivery, effectiveness or measured outcomes.
- **Members (1):** glossary:shadegap. Cohort hash `adf7b19e43cfa428`.

## K-103: glossary → Cool roof (1)

- **Rule:** the record's `id` field holds "cool roof" or "coolroof" → `CS-C-000113`. Classifier reason: the codebook cites this record (data/core/GLOSSARY.json, id=coolroof)
- **Target:** Cool roof (`CS-C-000113`, facet T09): A roof that reflects sunlight and releases heat, often by a light coating. Includes: Reflective roof coatings or materials.. Excludes: Roof insulation; green roofs..
- **Examples:** Cool roof
- **Near misses (other values of the same field, sent elsewhere):** heatwave goes to CS-C-000002 (Heatwave), not here; hotnights goes to CS-C-000003 (Hot night), not here; wetbulb goes to CS-C-000004 (Humid heat), not here
- **Negative controls held back:** none
- **What approval means:** The record's own id field reads "cool roof" and "coolroof", which the lookup maps to Cool roof. The tag describes what the record is about; it does not report delivery, effectiveness or measured outcomes.
- **Members (1):** glossary:coolroof. Cohort hash `a484a2133bef53fb`.

## K-104: glossary → Roof insulation (1)

- **Rule:** the record's `id` field holds "passivecooling" → `CS-C-000114`. Classifier reason: the codebook cites this record (data/core/GLOSSARY.json, id=passivecooling)
- **Target:** Roof insulation (`CS-C-000114`, facet T09): Material that slows heat passing through a roof. Includes: Insulating layers or false ceilings.. Excludes: Reflective coatings..
- **Examples:** Passive cooling
- **Near misses (other values of the same field, sent elsewhere):** heatwave goes to CS-C-000002 (Heatwave), not here; hotnights goes to CS-C-000003 (Hot night), not here; wetbulb goes to CS-C-000004 (Humid heat), not here
- **Negative controls held back:** none
- **What approval means:** The record's own id field reads "passivecooling", which the lookup maps to Roof insulation. The tag describes what the record is about; it does not report delivery, effectiveness or measured outcomes.
- **Members (1):** glossary:passivecooling. Cohort hash `404713bc9b680b46`.

## K-105: glossary → Paid rest break (1)

- **Rule:** the record's `id` field holds "workrest" → `CS-C-000119`. Classifier reason: the codebook cites this record (data/core/GLOSSARY.json, id=workrest)
- **Target:** Paid rest break (`CS-C-000119`, facet T09): Rest time in heat that does not reduce pay. Includes: Rest is paid or counted as working time.. Excludes: Unpaid stoppages..
- **Examples:** Work–rest cycle
- **Near misses (other values of the same field, sent elsewhere):** heatwave goes to CS-C-000002 (Heatwave), not here; hotnights goes to CS-C-000003 (Hot night), not here; wetbulb goes to CS-C-000004 (Humid heat), not here
- **Negative controls held back:** none
- **What approval means:** The record's own id field reads "workrest", which the lookup maps to Paid rest break. The tag describes what the record is about; it does not report delivery, effectiveness or measured outcomes.
- **Members (1):** glossary:workrest. Cohort hash `fa366d0eb765a15d`.

## K-106: glossary → Information and warning (1)

- **Rule:** the record's `id` field holds "ews" → `CS-C-000121`. Classifier reason: the codebook cites this record (data/core/GLOSSARY.json, id=ews)
- **Target:** Information and warning (`CS-C-000121`, facet T09): Telling people about heat and what to do, in time. Includes: Warnings, advice, training.. Excludes: Funding triggered by a warning (finance)..
- **Examples:** Early warning system
- **Near misses (other values of the same field, sent elsewhere):** heatwave goes to CS-C-000002 (Heatwave), not here; hotnights goes to CS-C-000003 (Hot night), not here; wetbulb goes to CS-C-000004 (Humid heat), not here
- **Negative controls held back:** none
- **What approval means:** The record's own id field reads "ews", which the lookup maps to Information and warning. The tag describes what the record is about; it does not report delivery, effectiveness or measured outcomes.
- **Members (1):** glossary:ews. Cohort hash `f08667caf0daf3dc`.

## K-107: glossary → Heat awareness and training (1)

- **Rule:** the record's `id` field holds "firstaid" → `CS-C-000123`. Classifier reason: the codebook cites this record (data/core/GLOSSARY.json, id=firstaid)
- **Target:** Heat awareness and training (`CS-C-000123`, facet T09): Teaching people to recognise heat illness and act. Includes: Training and outreach.. Excludes: Warnings for a specific event..
- **Examples:** Heat illness first aid
- **Near misses (other values of the same field, sent elsewhere):** heatwave goes to CS-C-000002 (Heatwave), not here; hotnights goes to CS-C-000003 (Hot night), not here; wetbulb goes to CS-C-000004 (Humid heat), not here
- **Negative controls held back:** none
- **What approval means:** The record's own id field reads "firstaid", which the lookup maps to Heat awareness and training. The tag describes what the record is about; it does not report delivery, effectiveness or measured outcomes.
- **Members (1):** glossary:firstaid. Cohort hash `59009aaacd659c41`.

## K-108: glossary → Cooling place (1)

- **Rule:** the record's `id` field holds "cooling centre" or "coolingcentre" → `CS-C-000124`. Classifier reason: the codebook cites this record (data/core/GLOSSARY.json, id=coolingcentre)
- **Target:** Cooling place (`CS-C-000124`, facet T09): A space opened for people to rest out of the heat, by day or night. Includes: A designated cool space.. Excludes: Someone's own cooled home..
- **Examples:** Cooling centre
- **Near misses (other values of the same field, sent elsewhere):** heatwave goes to CS-C-000002 (Heatwave), not here; hotnights goes to CS-C-000003 (Hot night), not here; wetbulb goes to CS-C-000004 (Humid heat), not here
- **Negative controls held back:** none
- **What approval means:** The record's own id field reads "cooling centre" and "coolingcentre", which the lookup maps to Cooling place. The tag describes what the record is about; it does not report delivery, effectiveness or measured outcomes.
- **Members (1):** glossary:coolingcentre. Cohort hash `e81a978219133c83`.

## K-109: glossary → Social and financial protection measure (1)

- **Rule:** the record's `id` field holds "socialprotection" → `CS-C-000126`. Classifier reason: the codebook cites this record (data/core/GLOSSARY.json, id=socialprotection)
- **Target:** Social and financial protection measure (`CS-C-000126`, facet T09): Cash, insurance, benefits or services that protect incomes and access to care. Includes: Transfers and protection schemes.. Excludes: Physical cooling..
- **Examples:** Social protection
- **Near misses (other values of the same field, sent elsewhere):** heatwave goes to CS-C-000002 (Heatwave), not here; hotnights goes to CS-C-000003 (Hot night), not here; wetbulb goes to CS-C-000004 (Humid heat), not here
- **Negative controls held back:** none
- **What approval means:** The record's own id field reads "socialprotection", which the lookup maps to Social and financial protection measure. The tag describes what the record is about; it does not report delivery, effectiveness or measured outcomes.
- **Members (1):** glossary:socialprotection. Cohort hash `2c520953bdbdde17`.

## K-110: glossary → Social protection programme (1)

- **Rule:** the record's `id` field holds "shockresponsive" → `CS-C-000127`. Classifier reason: the codebook cites this record (data/core/GLOSSARY.json, id=shockresponsive)
- **Target:** Social protection programme (`CS-C-000127`, facet T09): A public programme of cash, insurance or services that can protect households through heat. Includes: A named programme type such as pensions, employment guarantees or health insurance.. Excludes: Private insurance products (finance)..
- **Examples:** Shock-responsive social protection
- **Near misses (other values of the same field, sent elsewhere):** heatwave goes to CS-C-000002 (Heatwave), not here; hotnights goes to CS-C-000003 (Hot night), not here; wetbulb goes to CS-C-000004 (Humid heat), not here
- **Negative controls held back:** none
- **What approval means:** The record's own id field reads "shockresponsive", which the lookup maps to Social protection programme. The tag describes what the record is about; it does not report delivery, effectiveness or measured outcomes.
- **Members (1):** glossary:shockresponsive. Cohort hash `85aa42ad8ba25f44`.

## K-111: glossary → Heat action plan (1)

- **Rule:** the record's `id` field holds "hap" or "heat action plan" → `CS-C-000131`. Classifier reason: the codebook cites this record (data/core/GLOSSARY.json, id=hap)
- **Target:** Heat action plan (`CS-C-000131`, facet T09): A plan that sets out who does what before, during and after heat. A plan is an instrument; adoption is not proof of delivery. Includes: A heat action or management plan.. Excludes: A single warning; a budget..
- **Examples:** Heat action plan
- **Near misses (other values of the same field, sent elsewhere):** heatwave goes to CS-C-000002 (Heatwave), not here; hotnights goes to CS-C-000003 (Hot night), not here; wetbulb goes to CS-C-000004 (Humid heat), not here
- **Negative controls held back:** none
- **What approval means:** The record's own id field reads "hap" and "heat action plan", which the lookup maps to Heat action plan. The tag describes what the record is about; it does not report delivery, effectiveness or measured outcomes.
- **Members (1):** glossary:hap. Cohort hash `68c892808a1b0c81`.

## K-112: glossary → Anticipatory action (1)

- **Rule:** the record's `id` field holds "anticipatory" or "anticipatory action" → `CS-C-000136`. Classifier reason: the codebook cites this record (data/core/GLOSSARY.json, id=anticipatory)
- **Target:** Anticipatory action (`CS-C-000136`, facet T10): Action taken after a forecast and before the heat arrives or harm peaks. Includes: Action released by a forecast trigger.. Excludes: Action after harm..
- **Examples:** Anticipatory action
- **Near misses (other values of the same field, sent elsewhere):** heatwave goes to CS-C-000002 (Heatwave), not here; hotnights goes to CS-C-000003 (Hot night), not here; wetbulb goes to CS-C-000004 (Humid heat), not here
- **Negative controls held back:** none
- **What approval means:** The record's own id field reads "anticipatory" and "anticipatory action", which the lookup maps to Anticipatory action. The tag describes what the record is about; it does not report delivery, effectiveness or measured outcomes.
- **Members (1):** glossary:anticipatory. Cohort hash `fa0dfe0661e1ea79`.

## K-113: glossary → Convenor (1)

- **Rule:** the record's `id` field holds "chiefheatofficer" → `CS-C-000151`. Classifier reason: the codebook cites this record (data/core/GLOSSARY.json, id=chiefheatofficer)
- **Target:** Convenor (`CS-C-000151`, facet T11): A body that brings others together to coordinate. Includes: Coordination.. Excludes: Delivery..
- **Examples:** Chief heat officer
- **Near misses (other values of the same field, sent elsewhere):** heatwave goes to CS-C-000002 (Heatwave), not here; hotnights goes to CS-C-000003 (Hot night), not here; wetbulb goes to CS-C-000004 (Humid heat), not here
- **Negative controls held back:** none
- **What approval means:** The record's own id field reads "chiefheatofficer", which the lookup maps to Convenor. The tag describes what the record is about; it does not report delivery, effectiveness or measured outcomes.
- **Members (1):** glossary:chiefheatofficer. Cohort hash `f31169e3283d327e`.

## K-114: glossary → Risk carrier (1)

- **Rule:** the record's `id` field holds "risk carrier" or "riskcarrier" → `CS-C-000152`. Classifier reason: the codebook cites this record (data/core/GLOSSARY.json, id=riskcarrier)
- **Target:** Risk carrier (`CS-C-000152`, facet T11): The party that bears the financial cost of a loss if it happens. Includes: Who pays when the loss occurs.. Excludes: Who suffers the physical harm..
- **Examples:** Risk carrier
- **Near misses (other values of the same field, sent elsewhere):** heatwave goes to CS-C-000002 (Heatwave), not here; hotnights goes to CS-C-000003 (Hot night), not here; wetbulb goes to CS-C-000004 (Humid heat), not here
- **Negative controls held back:** none
- **What approval means:** The record's own id field reads "risk carrier" and "riskcarrier", which the lookup maps to Risk carrier. The tag describes what the record is about; it does not report delivery, effectiveness or measured outcomes.
- **Members (1):** glossary:riskcarrier. Cohort hash `cf73d622ed815625`.

## K-115: glossary → Parametric insurance (1)

- **Rule:** the record's `id` field holds "parametric" → `CS-C-000160`. Classifier reason: the codebook cites this record (data/core/GLOSSARY.json, id=parametric)
- **Target:** Parametric insurance (`CS-C-000160`, facet T12): Insurance that pays when a measured index, such as temperature, passes a set trigger, not on an assessment of each loss. Includes: Payout on an index.. Excludes: Indemnity insurance..
- **Examples:** Parametric insurance
- **Near misses (other values of the same field, sent elsewhere):** heatwave goes to CS-C-000002 (Heatwave), not here; hotnights goes to CS-C-000003 (Hot night), not here; wetbulb goes to CS-C-000004 (Humid heat), not here
- **Negative controls held back:** none
- **What approval means:** The record's own id field reads "parametric", which the lookup maps to Parametric insurance. The tag describes what the record is about; it does not report delivery, effectiveness or measured outcomes.
- **Members (1):** glossary:parametric. Cohort hash `2c00ace048716a17`.

## K-116: glossary → Reinsurance (1)

- **Rule:** the record's `id` field holds "riskcarrier" → `CS-C-000161`. Classifier reason: the codebook cites this record (data/core/GLOSSARY.json, id=riskcarrier)
- **Target:** Reinsurance (`CS-C-000161`, facet T12): Insurance bought by insurers to pass on part of their risk. Includes: Insurer-to-reinsurer cover.. Excludes: Direct insurance to people..
- **Examples:** Risk carrier
- **Near misses (other values of the same field, sent elsewhere):** heatwave goes to CS-C-000002 (Heatwave), not here; hotnights goes to CS-C-000003 (Hot night), not here; wetbulb goes to CS-C-000004 (Humid heat), not here
- **Negative controls held back:** none
- **What approval means:** The record's own id field reads "riskcarrier", which the lookup maps to Reinsurance. The tag describes what the record is about; it does not report delivery, effectiveness or measured outcomes.
- **Members (1):** glossary:riskcarrier. Cohort hash `35273d32ba7f7491`.

## K-117: glossary → Index trigger (1)

- **Rule:** the record's `id` field holds "trigger" → `CS-C-000171`. Classifier reason: the codebook cites this record (data/core/GLOSSARY.json, id=trigger)
- **Target:** Index trigger (`CS-C-000171`, facet T12): A trigger based on a measured index, such as temperature over days. A contract term, not a medical limit. Includes: Measured index thresholds.. Excludes: Forecasts..
- **Examples:** Trigger
- **Near misses (other values of the same field, sent elsewhere):** heatwave goes to CS-C-000002 (Heatwave), not here; hotnights goes to CS-C-000003 (Hot night), not here; wetbulb goes to CS-C-000004 (Humid heat), not here
- **Negative controls held back:** none
- **What approval means:** The record's own id field reads "trigger", which the lookup maps to Index trigger. The tag describes what the record is about; it does not report delivery, effectiveness or measured outcomes.
- **Members (1):** glossary:trigger. Cohort hash `af94491e7112f4ac`.

## K-118: glossary → Ancillary benefit (1)

- **Rule:** the record's `id` field holds "cobenefits" → `CS-C-000183`. Classifier reason: the codebook cites this record (data/core/GLOSSARY.json, id=cobenefits)
- **Target:** Ancillary benefit (`CS-C-000183`, facet T12): Spending for another purpose that also reduces heat as a side effect. Includes: Heat is not the stated aim.. Excludes: Explicit heat projects..
- **Examples:** Co-benefits
- **Near misses (other values of the same field, sent elsewhere):** heatwave goes to CS-C-000002 (Heatwave), not here; hotnights goes to CS-C-000003 (Hot night), not here; wetbulb goes to CS-C-000004 (Humid heat), not here
- **Negative controls held back:** none
- **What approval means:** The record's own id field reads "cobenefits", which the lookup maps to Ancillary benefit. The tag describes what the record is about; it does not report delivery, effectiveness or measured outcomes.
- **Members (1):** glossary:cobenefits. Cohort hash `1d52ff80064778ab`.

## K-119: glossary → Thermal comfort (1)

- **Rule:** the record's `id` field holds "thermal comfort" or "thermalcomfort" → `CS-C-000199`. Classifier reason: the codebook cites this record (data/core/GLOSSARY.json, id=thermalcomfort)
- **Target:** Thermal comfort (`CS-C-000199`, facet T14): How people feel about the heat of a space. Includes: Reported comfort or a comfort index.. Excludes: Health outcomes; income..
- **Examples:** Thermal comfort
- **Near misses (other values of the same field, sent elsewhere):** heatwave goes to CS-C-000002 (Heatwave), not here; hotnights goes to CS-C-000003 (Hot night), not here; wetbulb goes to CS-C-000004 (Humid heat), not here
- **Negative controls held back:** none
- **What approval means:** The record's own id field reads "thermal comfort" and "thermalcomfort", which the lookup maps to Thermal comfort. The tag describes what the record is about; it does not report delivery, effectiveness or measured outcomes.
- **Members (1):** glossary:thermalcomfort. Cohort hash `48cb27cd885529fd`.

## K-120: glossary → Avoided heat illness and death (1)

- **Rule:** the record's `id` field holds "excessdeaths" → `CS-C-000200`. Classifier reason: the codebook cites this record (data/core/GLOSSARY.json, id=excessdeaths)
- **Target:** Avoided heat illness and death (`CS-C-000200`, facet T14): Fewer people falling ill or dying from heat than otherwise expected. Includes: Health outcomes with a comparison.. Excludes: Temperature reductions alone..
- **Examples:** Excess deaths
- **Near misses (other values of the same field, sent elsewhere):** heatwave goes to CS-C-000002 (Heatwave), not here; hotnights goes to CS-C-000003 (Hot night), not here; wetbulb goes to CS-C-000004 (Humid heat), not here
- **Negative controls held back:** none
- **What approval means:** The record's own id field reads "excessdeaths", which the lookup maps to Avoided heat illness and death. The tag describes what the record is about; it does not report delivery, effectiveness or measured outcomes.
- **Members (1):** glossary:excessdeaths. Cohort hash `d86cea44917eeaa2`.

## K-121: glossary → Affordable access to cooling (1)

- **Rule:** the record's `id` field holds "coolinggap" → `CS-C-000205`. Classifier reason: the codebook cites this record (data/core/GLOSSARY.json, id=coolinggap)
- **Target:** Affordable access to cooling (`CS-C-000205`, facet T14): People can reach and pay for cooling that works for them. Includes: Access and affordability of cooling.. Excludes: Sales of cooling devices..
- **Examples:** The cooling gap
- **Near misses (other values of the same field, sent elsewhere):** heatwave goes to CS-C-000002 (Heatwave), not here; hotnights goes to CS-C-000003 (Hot night), not here; wetbulb goes to CS-C-000004 (Humid heat), not here
- **Negative controls held back:** none
- **What approval means:** The record's own id field reads "coolinggap", which the lookup maps to Affordable access to cooling. The tag describes what the record is about; it does not report delivery, effectiveness or measured outcomes.
- **Members (1):** glossary:coolinggap. Cohort hash `6e7b3e989f3bb626`.

## K-122: glossary → Dense settlement (1)

- **Rule:** the record's `id` field holds "uhi" → `CS-C-000227`. Classifier reason: the codebook cites this record (data/core/GLOSSARY.json, id=uhi)
- **Target:** Dense settlement (`CS-C-000227`, facet T16): Closely packed buildings and people, limiting airflow and green space. Includes: High density described by the source.. Excludes: Low-density suburbs..
- **Examples:** Urban heat island
- **Near misses (other values of the same field, sent elsewhere):** heatwave goes to CS-C-000002 (Heatwave), not here; hotnights goes to CS-C-000003 (Hot night), not here; wetbulb goes to CS-C-000004 (Humid heat), not here
- **Negative controls held back:** none
- **What approval means:** The record's own id field reads "uhi", which the lookup maps to Dense settlement. The tag describes what the record is about; it does not report delivery, effectiveness or measured outcomes.
- **Members (1):** glossary:uhi. Cohort hash `dee62daf2f1011ae`.

## K-123: glossary → Unreliable electricity supply (1)

- **Rule:** the record's `id` field holds "gridheat" → `CS-C-000230`. Classifier reason: the codebook cites this record (data/core/GLOSSARY.json, id=gridheat)
- **Target:** Unreliable electricity supply (`CS-C-000230`, facet T16): Power in the area cuts out often, especially at peak demand. Includes: Area-level supply reliability.. Excludes: One household's bill (T05)..
- **Examples:** Power grids in a heatwave
- **Near misses (other values of the same field, sent elsewhere):** heatwave goes to CS-C-000002 (Heatwave), not here; hotnights goes to CS-C-000003 (Hot night), not here; wetbulb goes to CS-C-000004 (Humid heat), not here
- **Negative controls held back:** none
- **What approval means:** The record's own id field reads "gridheat", which the lookup maps to Unreliable electricity supply. The tag describes what the record is about; it does not report delivery, effectiveness or measured outcomes.
- **Members (1):** glossary:gridheat. Cohort hash `0b926bc0a92c32a3`.

## K-124: hap_archive → Heat action plan (17)

- **Rule:** the record's `document_type` field holds "HAP" or "heat action plan" → `CS-C-000131`. Classifier reason: exact controlled value
- **Target:** Heat action plan (`CS-C-000131`, facet T09): A plan that sets out who does what before, during and after heat. A plan is an instrument; adoption is not proof of delivery. Includes: A heat action or management plan.. Excludes: A single warning; a budget..
- **Examples:** Heat Action Plan: Ananthapuramu District; Bihar Heat Action Plan; Ahmedabad Heat Action Plan: Easy Read Version
- **Near misses (other values of the same field, sent elsewhere):** none in this field
- **Negative controls held back:** none
- **What approval means:** The record's own document_type field reads "HAP" and "heat action plan", which the lookup maps to Heat action plan. The tag describes what the record is about; it does not report delivery, effectiveness or measured outcomes.
- **Members (17):** hap_archive:IN-AP-DISTRICT-ANANTHAPURAMU-2026, hap_archive:IN-BR-STATE-BR-2019, hap_archive:IN-GJ-CITY-AHMEDABAD-2016, hap_archive:IN-GJ-CITY-AHMEDABAD-2017, hap_archive:IN-GJ-CITY-AHMEDABAD-2019, hap_archive:IN-KL-STATE-KL-2020, and 11 more in cohort-members.csv. Cohort hash `29248e0403f454e4`.

## K-125: hap_archive → Heat action plan (68)

- **Rule:** the record's `document_type` field holds "HAP" → `CS-C-000131`. Classifier reason: exact controlled value
- **Target:** Heat action plan (`CS-C-000131`, facet T09): A plan that sets out who does what before, during and after heat. A plan is an instrument; adoption is not proof of delivery. Includes: A heat action or management plan.. Excludes: A single warning; a budget..
- **Examples:** District Level Plan for Extreme Heat; Heat Wave Action Plan of Andhra Pradesh; Heat Wave Action Plan for Delhi
- **Near misses (other values of the same field, sent elsewhere):** none in this field
- **Negative controls held back:** none
- **What approval means:** The record's own document_type field reads "HAP", which the lookup maps to Heat action plan. The tag describes what the record is about; it does not report delivery, effectiveness or measured outcomes.
- **Members (68):** hap_archive:IN-AP-DISTRICT-ANANTHAPURAMU-2025, hap_archive:IN-AP-STATE-AP-2016, hap_archive:IN-DL-STATE-DL-2025, hap_archive:IN-GJ-CITY-RAJKOT-2020, hap_archive:IN-GJ-CITY-SURAT-2023, hap_archive:IN-GJ-CITY-VADODARA-2024, and 62 more in cohort-members.csv. Cohort hash `2dc298822139702c`.

## K-126: heat_economy_flows → Electricity supply (7)

- **Rule:** the record's `channel` field holds "energy" → `CS-C-000085`. Classifier reason: exact controlled value
- **Target:** Electricity supply (`CS-C-000085`, facet T07): Generation, grids and distribution that power cooling and services. Includes: Power supply as a system.. Excludes: A household's ability to pay (energy poverty)..
- **Examples:** f-b-ahd-cool-roofs; f-b-ahd-cooling-demand; f-b-in-cooling-use
- **Near misses (other values of the same field, sent elsewhere):** water goes to CS-C-000086 (Water services), not here; health goes to CS-C-000087 (Health services), not here; food goes to CS-C-000089 (Food system), not here
- **Negative controls held back:** none
- **What approval means:** The record's own channel field reads "energy", which the lookup maps to Electricity supply. The tag describes what the record is about; it does not report delivery, effectiveness or measured outcomes.
- **Members (7):** heat_economy_flows:f-b-ahd-cool-roofs, heat_economy_flows:f-b-ahd-cooling-demand, heat_economy_flows:f-b-in-cooling-use, heat_economy_flows:f-b-pk-outages, heat_economy_flows:f-b-sa-regressive, heat_economy_flows:f-b-world-ac-warming, and 1 more in cohort-members.csv. Cohort hash `cd4e11fce5cbee5e`.

## K-127: heat_economy_flows → Water services (1)

- **Rule:** the record's `channel` field holds "water" → `CS-C-000086`. Classifier reason: exact controlled value
- **Target:** Water services (`CS-C-000086`, facet T07): Water supply, sanitation and drainage systems. Includes: Water as a system.. Excludes: One household's access (T05)..
- **Examples:** f-b-pk-water-sources
- **Near misses (other values of the same field, sent elsewhere):** energy goes to CS-C-000085 (Electricity supply), not here; health goes to CS-C-000087 (Health services), not here; food goes to CS-C-000089 (Food system), not here
- **Negative controls held back:** none
- **What approval means:** The record's own channel field reads "water", which the lookup maps to Water services. The tag describes what the record is about; it does not report delivery, effectiveness or measured outcomes.
- **Members (1):** heat_economy_flows:f-b-pk-water-sources. Cohort hash `e620c52b33688b0e`.

## K-128: heat_economy_flows → Health services (16)

- **Rule:** the record's `channel` field holds "health" → `CS-C-000087`. Classifier reason: exact controlled value
- **Target:** Health services (`CS-C-000087`, facet T07): The system of facilities, staff and supplies that care for people. Includes: Health care as a system.. Excludes: A single clinic building (setting)..
- **Examples:** f-c-in-heatstroke-stays; f-c-in-psychiatric-admissions; f-c-np-dialysis-costs
- **Near misses (other values of the same field, sent elsewhere):** energy goes to CS-C-000085 (Electricity supply), not here; water goes to CS-C-000086 (Water services), not here; food goes to CS-C-000089 (Food system), not here
- **Negative controls held back:** none
- **What approval means:** The record's own channel field reads "health", which the lookup maps to Health services. The tag describes what the record is about; it does not report delivery, effectiveness or measured outcomes.
- **Members (16):** heat_economy_flows:f-c-in-heatstroke-stays, heat_economy_flows:f-c-in-psychiatric-admissions, heat_economy_flows:f-c-np-dialysis-costs, heat_economy_flows:f-c-np-migrant-compensation, heat_economy_flows:f-c-odisha-kidney, heat_economy_flows:f-c-sasia-age-burden, and 10 more in cohort-members.csv. Cohort hash `5fa5aeab54e4caf0`.

## K-129: heat_economy_flows → Food system (5)

- **Rule:** the record's `channel` field holds "food" → `CS-C-000089`. Classifier reason: exact controlled value
- **Target:** Food system (`CS-C-000089`, facet T07): Growing, storing, moving and selling food. Includes: Food from field to plate as a system.. Excludes: One farm (setting)..
- **Examples:** f-c-asia-rice-labour; f-c-bd-fish-losses; f-c-haryana-milk
- **Near misses (other values of the same field, sent elsewhere):** energy goes to CS-C-000085 (Electricity supply), not here; water goes to CS-C-000086 (Water services), not here; health goes to CS-C-000087 (Health services), not here
- **Negative controls held back:** none
- **What approval means:** The record's own channel field reads "food", which the lookup maps to Food system. The tag describes what the record is about; it does not report delivery, effectiveness or measured outcomes.
- **Members (5):** heat_economy_flows:f-c-asia-rice-labour, heat_economy_flows:f-c-bd-fish-losses, heat_economy_flows:f-c-haryana-milk, heat_economy_flows:f-c-wb-rice-bundles, heat_economy_flows:f-cotton-yield. Cohort hash `2e3fed65169c35fb`.

## K-130: heat_economy_flows → Work and household economy (21)

- **Rule:** the record's `channel` field holds "work" → `CS-C-000090`. Classifier reason: exact controlled value
- **Target:** Work and household economy (`CS-C-000090`, facet T07): Jobs, earnings and household budgets as a system that heat strains. Includes: Livelihoods and budgets.. Excludes: A firm's balance sheet (finance entity)..
- **Examples:** f-a-asia-hours; f-a-bd-rmg-leave-pay; f-a-bd-rmg-no-allowance
- **Near misses (other values of the same field, sent elsewhere):** energy goes to CS-C-000085 (Electricity supply), not here; water goes to CS-C-000086 (Water services), not here; health goes to CS-C-000087 (Health services), not here
- **Negative controls held back:** none
- **What approval means:** The record's own channel field reads "work", which the lookup maps to Work and household economy. The tag describes what the record is about; it does not report delivery, effectiveness or measured outcomes.
- **Members (21):** heat_economy_flows:f-a-asia-hours, heat_economy_flows:f-a-bd-rmg-leave-pay, heat_economy_flows:f-a-bd-rmg-no-allowance, heat_economy_flows:f-a-cannot-stop, heat_economy_flows:f-a-exposure-pay-gap, heat_economy_flows:f-a-id-forest-productivity, and 15 more in cohort-members.csv. Cohort hash `22a89140be959c07`.

## K-131: heat_economy_flows → Work and household economy (7)

- **Rule:** the record's `channel` field holds "household" → `CS-C-000090`. Classifier reason: exact controlled value
- **Target:** Work and household economy (`CS-C-000090`, facet T07): Jobs, earnings and household budgets as a system that heat strains. Includes: Livelihoods and budgets.. Excludes: A firm's balance sheet (finance entity)..
- **Examples:** f-b-bd-outages-sleep; f-b-in-cooling-ownership; f-b-sa-indoor-amenities
- **Near misses (other values of the same field, sent elsewhere):** energy goes to CS-C-000085 (Electricity supply), not here; water goes to CS-C-000086 (Water services), not here; health goes to CS-C-000087 (Health services), not here
- **Negative controls held back:** none
- **What approval means:** The record's own channel field reads "household", which the lookup maps to Work and household economy. The tag describes what the record is about; it does not report delivery, effectiveness or measured outcomes.
- **Members (7):** heat_economy_flows:f-b-bd-outages-sleep, heat_economy_flows:f-b-in-cooling-ownership, heat_economy_flows:f-b-sa-indoor-amenities, heat_economy_flows:f-b-sa-loose-buildings, heat_economy_flows:f-b-world-ac-quintiles, heat_economy_flows:f-b-world-lack-ac, and 1 more in cohort-members.csv. Cohort hash `115cd5d89e233ebe`.

## K-132: heat_economy_flows → Governance and public finance (15)

- **Rule:** the record's `channel` field holds "public" → `CS-C-000091`. Classifier reason: exact controlled value
- **Target:** Governance and public finance (`CS-C-000091`, facet T07): How public bodies plan, budget, coordinate and account for heat action. Includes: Institutions, budgets and rules as a system.. Excludes: One named city government (entity)..
- **Examples:** f-bd-health-adaptation; f-bd-narayanganj; f-bkk-plan-cost
- **Near misses (other values of the same field, sent elsewhere):** energy goes to CS-C-000085 (Electricity supply), not here; water goes to CS-C-000086 (Water services), not here; health goes to CS-C-000087 (Health services), not here
- **Negative controls held back:** none
- **What approval means:** The record's own channel field reads "public", which the lookup maps to Governance and public finance. The tag describes what the record is about; it does not report delivery, effectiveness or measured outcomes.
- **Members (15):** heat_economy_flows:f-bd-health-adaptation, heat_economy_flows:f-bd-narayanganj, heat_economy_flows:f-bkk-plan-cost, heat_economy_flows:f-bkk-public-goods, heat_economy_flows:f-bkk-running-gap, heat_economy_flows:f-bkk-unregistered, and 9 more in cohort-members.csv. Cohort hash `e44947c9ee3fdfae`.

## K-133: heat_economy_flows → Field measurement and observation (15)

- **Rule:** the record's `method` field holds "observed" → `CS-C-000187`. Classifier reason: exact controlled value
- **Target:** Field measurement and observation (`CS-C-000187`, facet T13): Measurements or observations taken on the ground in the setting. Includes: Sensors, loggers, site observation.. Excludes: Models..
- **Examples:** f-a-bd-boiler-insulation; f-a-id-forest-productivity; f-b-cool-roofs-evidence
- **Near misses (other values of the same field, sent elsewhere):** administrative goes to CS-C-000189 (Administrative record), not here
- **Negative controls held back:** none
- **What approval means:** The record's own method field reads "observed", which the lookup maps to Field measurement and observation. The tag describes what the record is about; it does not report delivery, effectiveness or measured outcomes.
- **Members (15):** heat_economy_flows:f-a-bd-boiler-insulation, heat_economy_flows:f-a-id-forest-productivity, heat_economy_flows:f-b-cool-roofs-evidence, heat_economy_flows:f-b-in-cooling-use, heat_economy_flows:f-blr-led, heat_economy_flows:f-c-haryana-milk, and 9 more in cohort-members.csv. Cohort hash `08ab1ad2f3f60aa4`.

## K-134: heat_economy_flows → Administrative record (15)

- **Rule:** the record's `method` field holds "administrative" → `CS-C-000189`. Classifier reason: exact controlled value
- **Target:** Administrative record (`CS-C-000189`, facet T13): Data from records kept for running services or budgets. Includes: Registers, budgets, programme records.. Excludes: Surveys designed for research..
- **Examples:** f-a-jodhpur-cooling-station; f-bd-narayanganj; f-bkk-public-goods
- **Near misses (other values of the same field, sent elsewhere):** observed goes to CS-C-000187 (Field measurement and observation), not here
- **Negative controls held back:** none
- **What approval means:** The record's own method field reads "administrative", which the lookup maps to Administrative record. The tag describes what the record is about; it does not report delivery, effectiveness or measured outcomes.
- **Members (15):** heat_economy_flows:f-a-jodhpur-cooling-station, heat_economy_flows:f-bd-narayanganj, heat_economy_flows:f-bkk-public-goods, heat_economy_flows:f-bkk-running-gap, heat_economy_flows:f-c-world-health-plans, heat_economy_flows:f-d-in-heat-finance-architecture, and 9 more in cohort-members.csv. Cohort hash `2129743113493611`.

## K-135: heat_tools → Air temperature (4)

- **Rule:** the record's `heat_metrics` field holds "air_temperature" → `CS-C-000014`. Classifier reason: exact controlled value
- **Target:** Air temperature (`CS-C-000014`, facet T02): The temperature of the air, measured in shade at a standard height. Includes: A thermometer or model reading of air temperature.. Excludes: Land surface temperature; how hot it feels (an index)..
- **Examples:** World Bank Climate Change Knowledge Portal; CHIRTS-ERA5 daily temperature and heat data; Global Downscaled Projections for Climate Impacts Research (GDPCIR)
- **Near misses (other values of the same field, sent elsewhere):** mean_radiant_temperature goes to CS-C-000019 (Mean radiant temperature), not here; wbgt goes to CS-C-000023 (Wet bulb globe temperature (WBGT)), not here; utci goes to CS-C-000024 (Universal Thermal Climate Index (UTCI)), not here
- **Negative controls held back:** none
- **What approval means:** The record's own heat_metrics field reads "air_temperature", which the lookup maps to Air temperature. The tag describes what the record is about; it does not report delivery, effectiveness or measured outcomes.
- **Members (4):** heat_tools:cckp, heat_tools:chirts_era5, heat_tools:cil_gdpcir, heat_tools:climate_shift_index. Cohort hash `651d7188bc28c8a9`.

## K-136: heat_tools → Mean radiant temperature (1)

- **Rule:** the record's `heat_metrics` field holds "mean_radiant_temperature" → `CS-C-000019`. Classifier reason: exact controlled value
- **Target:** Mean radiant temperature (`CS-C-000019`, facet T02): A single temperature summarising the heat a person receives from the sun and surrounding surfaces. Includes: Radiant heat expressed as a temperature, measured or simulated.. Excludes: Air temperature; surface temperature of one material..
- **Examples:** UMEP / SOLWEIG
- **Near misses (other values of the same field, sent elsewhere):** air_temperature goes to CS-C-000014 (Air temperature), not here; wbgt goes to CS-C-000023 (Wet bulb globe temperature (WBGT)), not here; utci goes to CS-C-000024 (Universal Thermal Climate Index (UTCI)), not here
- **Negative controls held back:** none
- **What approval means:** The record's own heat_metrics field reads "mean_radiant_temperature", which the lookup maps to Mean radiant temperature. The tag describes what the record is about; it does not report delivery, effectiveness or measured outcomes.
- **Members (1):** heat_tools:solweig. Cohort hash `76dca30a0e13e838`.

## K-137: heat_tools → Wet bulb globe temperature (WBGT) (4)

- **Rule:** the record's `heat_metrics` field holds "wbgt" → `CS-C-000023`. Classifier reason: exact controlled value
- **Target:** Wet bulb globe temperature (WBGT) (`CS-C-000023`, facet T02): A workplace heat stress index that combines humidity, air temperature, sun and wind, set out in an international standard. Includes: WBGT measured with instruments or estimated from weather data.. Excludes: Wet-bulb temperature alone; the heat index..
- **Examples:** CHIRTS-ERA5 daily temperature and heat data; Singapore Heat Stress Advisory; ThinkHazard!: extreme heat
- **Near misses (other values of the same field, sent elsewhere):** air_temperature goes to CS-C-000014 (Air temperature), not here; mean_radiant_temperature goes to CS-C-000019 (Mean radiant temperature), not here; utci goes to CS-C-000024 (Universal Thermal Climate Index (UTCI)), not here
- **Negative controls held back:** none
- **What approval means:** The record's own heat_metrics field reads "wbgt", which the lookup maps to Wet bulb globe temperature (WBGT). The tag describes what the record is about; it does not report delivery, effectiveness or measured outcomes.
- **Members (4):** heat_tools:chirts_era5, heat_tools:sg, heat_tools:thinkhazard, heat_tools:workheat. Cohort hash `011a88482190ffe5`.

## K-138: heat_tools → Universal Thermal Climate Index (UTCI) (1)

- **Rule:** the record's `heat_metrics` field holds "utci" → `CS-C-000024`. Classifier reason: exact controlled value
- **Target:** Universal Thermal Climate Index (UTCI) (`CS-C-000024`, facet T02): An index of how outdoor conditions feel to a human body, built on a model of human heat balance. Includes: UTCI values or categories.. Excludes: WBGT; the heat index..
- **Examples:** Copernicus ERA5-HEAT
- **Near misses (other values of the same field, sent elsewhere):** air_temperature goes to CS-C-000014 (Air temperature), not here; mean_radiant_temperature goes to CS-C-000019 (Mean radiant temperature), not here; wbgt goes to CS-C-000023 (Wet bulb globe temperature (WBGT)), not here
- **Negative controls held back:** none
- **What approval means:** The record's own heat_metrics field reads "utci", which the lookup maps to Universal Thermal Climate Index (UTCI). The tag describes what the record is about; it does not report delivery, effectiveness or measured outcomes.
- **Members (1):** heat_tools:era5. Cohort hash `b80c8acdb58d1a01`.

## K-139: heat_tools → Heat index (2)

- **Rule:** the record's `heat_metrics` field holds "heat_index" → `CS-C-000025`. Classifier reason: exact controlled value
- **Target:** Heat index (`CS-C-000025`, facet T02): A measure of how hot it feels in the shade, calculated from air temperature and relative humidity. Includes: A heat index value or category from temperature and humidity.. Excludes: A heat warning level; WBGT..
- **Examples:** CHIRTS-ERA5 daily temperature and heat data; OSHA–NIOSH Heat Safety Tool
- **Near misses (other values of the same field, sent elsewhere):** air_temperature goes to CS-C-000014 (Air temperature), not here; mean_radiant_temperature goes to CS-C-000019 (Mean radiant temperature), not here; wbgt goes to CS-C-000023 (Wet bulb globe temperature (WBGT)), not here
- **Negative controls held back:** none
- **What approval means:** The record's own heat_metrics field reads "heat_index", which the lookup maps to Heat index. The tag describes what the record is about; it does not report delivery, effectiveness or measured outcomes.
- **Members (2):** heat_tools:chirts_era5, heat_tools:niosh. Cohort hash `1b8b19bb18b0f1c4`.

## K-140: heat_tools → Heat early warning service (7)

- **Rule:** the record's `resource_type` field holds "warning_service" → `CS-C-000122`. Classifier reason: exact controlled value
- **Target:** Heat early warning service (`CS-C-000122`, facet T09): A standing service that forecasts heat and issues warnings with advice. A single warning issued is an event, recorded separately. Includes: The service and its arrangements.. Excludes: One warning on one date (an event record)..
- **Examples:** BMD Heat Wave Warnings; Nepal DHM Weather and Heat-Wave Bulletins; IMD Heat Wave Guidance
- **Near misses (other values of the same field, sent elsewhere):** none in this field
- **Negative controls held back:** none
- **What approval means:** The record's own resource_type field reads "warning_service", which the lookup maps to Heat early warning service. The tag describes what the record is about; it does not report delivery, effectiveness or measured outcomes.
- **Members (7):** heat_tools:bmd, heat_tools:dhm, heat_tools:imd, heat_tools:imd_enso, heat_tools:imd_erf, heat_tools:noaa_enso, and 1 more in cohort-members.csv. Cohort hash `b9980ddbd0c12eca`.

## K-141: heatwaves → Heatwave (4)

- **Rule:** every record of the heatwaves collection → `CS-C-000002`. Classifier reason: a record in the site's list of heatwaves
- **Target:** Heatwave (`CS-C-000002`, facet T01): A spell of unusually hot weather lasting at least two to three days with a noticeable effect on people, measured against local thresholds rather than one universal number. Includes: Several consecutive days above a locally defined threshold or departure from normal.. Excludes: One hot day; a long hot season that is normal for the place; a declared warning (an event record)..
- **Examples:** The heatwave behind South Asia’s first city heat plan; The heatwave that taught Odisha to plan; South Asia’s deadliest recent heatwave
- **Near misses (other values of the same field, sent elsewhere):** none in this field
- **Negative controls held back:** none
- **What approval means:** Every record in this collection is a kind of Heatwave. The tag says what the record is; it does not report delivery, effectiveness or measured outcomes.
- **Members (4):** heatwaves:ahmedabad2010, heatwaves:odisha1998, heatwaves:southasia2015, heatwaves:southasia2026. Cohort hash `abac521f12ae7e24`.

## K-142: heatwaves → Heatwave (6)

- **Rule:** every record of the heatwaves collection → `CS-C-000002`. Classifier reason: a record in the site's list of heatwaves
- **Target:** Heatwave (`CS-C-000002`, facet T01): A spell of unusually hot weather lasting at least two to three days with a noticeable effect on people, measured against local thresholds rather than one universal number. Includes: Several consecutive days above a locally defined threshold or departure from normal.. Excludes: One hot day; a long hot season that is normal for the place; a declared warning (an event record)..
- **Examples:** Three weeks that killed more than 1,300; Humid heat that was near impossible without climate change; Asia’s hottest April: schools shut from Dhaka to Manila
- **Near misses (other values of the same field, sent elsewhere):** none in this field
- **Negative controls held back:** none
- **What approval means:** Every record in this collection is a kind of Heatwave. The tag says what the record is; it does not report delivery, effectiveness or measured outcomes.
- **Members (6):** heatwaves:ap2003, heatwaves:asia2023, heatwaves:asia2024, heatwaves:india2024, heatwaves:sea2016, heatwaves:southasia2022. Cohort hash `8150beaf8073f7f1`.

## K-143: insurance_products → Insurance (1)

- **Rule:** the record's `category` field holds "product version prod-axa_hk_2024 category="direct-heat"" → `CS-C-000159`. Classifier reason: a heat insurance product
- **Target:** Insurance (`CS-C-000159`, facet T12): A contract that pays for defined losses in return for a premium. Includes: Indemnity or index insurance.. Excludes: Savings; relief..
- **Examples:** AXA Hong Kong Heatwave Parametric Insurance, launch design
- **Near misses (other values of the same field, sent elsewhere):** none in this field
- **Negative controls held back:** none
- **What approval means:** The record's own category field reads "product version prod-axa_hk_2024 category="direct-heat"", which the lookup maps to Insurance. The tag describes what the record is about; it does not report delivery, effectiveness or measured outcomes.
- **Members (1):** insurance_products:prod-axa_hk_2024. Cohort hash `c47c149e25316ecf`.

## K-144: insurance_products → Insurance (1)

- **Rule:** the record's `category` field holds "product version prod-ushma_kavach category="direct-heat"" → `CS-C-000159`. Classifier reason: a heat insurance product
- **Target:** Insurance (`CS-C-000159`, facet T12): A contract that pays for defined losses in return for a premium. Includes: Indemnity or index insurance.. Excludes: Savings; relief..
- **Examples:** Ushma Kavach dairy heat index insurance
- **Near misses (other values of the same field, sent elsewhere):** none in this field
- **Negative controls held back:** none
- **What approval means:** The record's own category field reads "product version prod-ushma_kavach category="direct-heat"", which the lookup maps to Insurance. The tag describes what the record is about; it does not report delivery, effectiveness or measured outcomes.
- **Members (1):** insurance_products:prod-ushma_kavach. Cohort hash `64e43ff759cca69d`.

## K-145: insurance_products → Insurance (1)

- **Rule:** the record's `category` field holds "product version prod-sewa_heat_2023 category="direct-heat"" → `CS-C-000159`. Classifier reason: a heat insurance product
- **Target:** Insurance (`CS-C-000159`, facet T12): A contract that pays for defined losses in return for a premium. Includes: Indemnity or index insurance.. Excludes: Savings; relief..
- **Examples:** SEWA / CRC / Blue Marble heat pilot, 2023
- **Near misses (other values of the same field, sent elsewhere):** none in this field
- **Negative controls held back:** none
- **What approval means:** The record's own category field reads "product version prod-sewa_heat_2023 category="direct-heat"", which the lookup maps to Insurance. The tag describes what the record is about; it does not report delivery, effectiveness or measured outcomes.
- **Members (1):** insurance_products:prod-sewa_heat_2023. Cohort hash `6637a7847867e3f4`.

## K-146: insurance_products → Insurance (1)

- **Rule:** the record's `category` field holds "product version prod-sewa_wcs_2024 category="direct-heat"" → `CS-C-000159`. Classifier reason: a heat insurance product
- **Target:** Insurance (`CS-C-000159`, facet T12): A contract that pays for defined losses in return for a premium. Includes: Indemnity or index insurance.. Excludes: Savings; relief..
- **Examples:** SEWA / HERA Women's Climate Shock Insurance, 2024 policy year
- **Near misses (other values of the same field, sent elsewhere):** none in this field
- **Negative controls held back:** none
- **What approval means:** The record's own category field reads "product version prod-sewa_wcs_2024 category="direct-heat"", which the lookup maps to Insurance. The tag describes what the record is about; it does not report delivery, effectiveness or measured outcomes.
- **Members (1):** insurance_products:prod-sewa_wcs_2024. Cohort hash `34f847a304304165`.

## K-147: insurance_products → Insurance (1)

- **Rule:** the record's `category` field holds "product version prod-sewa_heat_cyclone_2025 category="direct-heat"" → `CS-C-000159`. Classifier reason: a heat insurance product
- **Target:** Insurance (`CS-C-000159`, facet T12): A contract that pays for defined losses in return for a premium. Includes: Indemnity or index insurance.. Excludes: Savings; relief..
- **Examples:** SEWA / HERA heat plus cyclone, 2025 policy year
- **Near misses (other values of the same field, sent elsewhere):** none in this field
- **Negative controls held back:** none
- **What approval means:** The record's own category field reads "product version prod-sewa_heat_cyclone_2025 category="direct-heat"", which the lookup maps to Insurance. The tag describes what the record is about; it does not report delivery, effectiveness or measured outcomes.
- **Members (1):** insurance_products:prod-sewa_heat_cyclone_2025. Cohort hash `27b5368d272967a0`.

## K-148: insurance_products → Insurance (1)

- **Rule:** the record's `category` field holds "product version prod-sewa_heat_rain_2025 category="direct-heat"" → `CS-C-000159`. Classifier reason: a heat insurance product
- **Target:** Insurance (`CS-C-000159`, facet T12): A contract that pays for defined losses in return for a premium. Includes: Indemnity or index insurance.. Excludes: Savings; relief..
- **Examples:** SEWA / Blue Marble / CRC heat plus excessive rain, 2025 policy year
- **Near misses (other values of the same field, sent elsewhere):** none in this field
- **Negative controls held back:** none
- **What approval means:** The record's own category field reads "product version prod-sewa_heat_rain_2025 category="direct-heat"", which the lookup maps to Insurance. The tag describes what the record is about; it does not report delivery, effectiveness or measured outcomes.
- **Members (1):** insurance_products:prod-sewa_heat_rain_2025. Cohort hash `2a3bd12333194ce7`.

## K-149: insurance_products → Insurance (1)

- **Rule:** the record's `category` field holds "product version prod-vimosewa_heat_2024 category="direct-heat"" → `CS-C-000159`. Classifier reason: a heat insurance product
- **Target:** Insurance (`CS-C-000159`, facet T12): A contract that pays for defined losses in return for a premium. Includes: Indemnity or index insurance.. Excludes: Savings; relief..
- **Examples:** VimoSEWA heat prototype, 2024 design and subsequent pause
- **Near misses (other values of the same field, sent elsewhere):** none in this field
- **Negative controls held back:** none
- **What approval means:** The record's own category field reads "product version prod-vimosewa_heat_2024 category="direct-heat"", which the lookup maps to Insurance. The tag describes what the record is about; it does not report delivery, effectiveness or measured outcomes.
- **Members (1):** insurance_products:prod-vimosewa_heat_2024. Cohort hash `06163a5eed253e97`.

## K-150: insurance_products → Insurance (1)

- **Rule:** the record's `category` field holds "product version prod-mht_heat_2024 category="direct-heat"" → `CS-C-000159`. Classifier reason: a heat insurance product
- **Target:** Insurance (`CS-C-000159`, facet T12): A contract that pays for defined losses in return for a premium. Includes: Indemnity or index insurance.. Excludes: Savings; relief..
- **Examples:** Mahila Housing Trust Climate Risk Insurance, 2024 pilot
- **Near misses (other values of the same field, sent elsewhere):** none in this field
- **Negative controls held back:** none
- **What approval means:** The record's own category field reads "product version prod-mht_heat_2024 category="direct-heat"", which the lookup maps to Insurance. The tag describes what the record is about; it does not report delivery, effectiveness or measured outcomes.
- **Members (1):** insurance_products:prod-mht_heat_2024. Cohort hash `193fad99bb2e46e4`.

## K-151: insurance_products → Insurance (1)

- **Rule:** the record's `category` field holds "product version prod-jansahas_digit_2025 category="direct-heat"" → `CS-C-000159`. Classifier reason: a heat insurance product
- **Target:** Insurance (`CS-C-000159`, facet T12): A contract that pays for defined losses in return for a premium. Includes: Indemnity or index insurance.. Excludes: Savings; relief..
- **Examples:** Jan Sahas / Go Digit worker heat cover, 2025
- **Near misses (other values of the same field, sent elsewhere):** none in this field
- **Negative controls held back:** none
- **What approval means:** The record's own category field reads "product version prod-jansahas_digit_2025 category="direct-heat"", which the lookup maps to Insurance. The tag describes what the record is about; it does not report delivery, effectiveness or measured outcomes.
- **Members (1):** insurance_products:prod-jansahas_digit_2025. Cohort hash `c6f5620f8455c975`.

## K-152: insurance_products → Insurance (1)

- **Rule:** the record's `category` field holds "product version prod-climatesafe_2025 category="direct-heat"" → `CS-C-000159`. Classifier reason: a heat insurance product
- **Target:** Insurance (`CS-C-000159`, facet T12): A contract that pays for defined losses in return for a premium. Includes: Indemnity or index insurance.. Excludes: Savings; relief..
- **Examples:** Bajaj ClimateSafe
- **Near misses (other values of the same field, sent elsewhere):** none in this field
- **Negative controls held back:** none
- **What approval means:** The record's own category field reads "product version prod-climatesafe_2025 category="direct-heat"", which the lookup maps to Insurance. The tag describes what the record is about; it does not report delivery, effectiveness or measured outcomes.
- **Members (1):** insurance_products:prod-climatesafe_2025. Cohort hash `218a5541cee38215`.

## K-153: insurance_products → Insurance (1)

- **Rule:** the record's `category` field holds "product version prod-saral_dairy_2023 category="direct-heat"" → `CS-C-000159`. Classifier reason: a heat insurance product
- **Target:** Insurance (`CS-C-000159`, facet T12): A contract that pays for defined losses in return for a premium. Includes: Indemnity or index insurance.. Excludes: Savings; relief..
- **Examples:** Saral Krishi Bima / Malabar Milma dairy heat cover
- **Near misses (other values of the same field, sent elsewhere):** none in this field
- **Negative controls held back:** none
- **What approval means:** The record's own category field reads "product version prod-saral_dairy_2023 category="direct-heat"", which the lookup maps to Insurance. The tag describes what the record is about; it does not report delivery, effectiveness or measured outcomes.
- **Members (1):** insurance_products:prod-saral_dairy_2023. Cohort hash `9505f840ecf9e001`.

## K-154: insurance_products → Insurance (1)

- **Rule:** the record's `category` field holds "product version prod-india_dairy_channels_2023 category="direct-heat"" → `CS-C-000159`. Classifier reason: a heat insurance product
- **Target:** Insurance (`CS-C-000159`, facet T12): A contract that pays for defined losses in return for a premium. Includes: Indemnity or index insurance.. Excludes: Savings; relief..
- **Examples:** IBISA / HDFC ERGO dairy channels: Stellapps and Godrej Agrovet
- **Near misses (other values of the same field, sent elsewhere):** none in this field
- **Negative controls held back:** none
- **What approval means:** The record's own category field reads "product version prod-india_dairy_channels_2023 category="direct-heat"", which the lookup maps to Insurance. The tag describes what the record is about; it does not report delivery, effectiveness or measured outcomes.
- **Members (1):** insurance_products:prod-india_dairy_channels_2023. Cohort hash `c8d1569180d455f1`.

## K-155: insurance_products → Insurance (1)

- **Rule:** the record's `category` field holds "product version prod-green_delta_dairy category="direct-heat"" → `CS-C-000159`. Classifier reason: a heat insurance product
- **Target:** Insurance (`CS-C-000159`, facet T12): A contract that pays for defined losses in return for a premium. Includes: Indemnity or index insurance.. Excludes: Savings; relief..
- **Examples:** Green Delta / IBISA Bangladesh dairy heat-index pilot
- **Near misses (other values of the same field, sent elsewhere):** none in this field
- **Negative controls held back:** none
- **What approval means:** The record's own category field reads "product version prod-green_delta_dairy category="direct-heat"", which the lookup maps to Insurance. The tag describes what the record is about; it does not report delivery, effectiveness or measured outcomes.
- **Members (1):** insurance_products:prod-green_delta_dairy. Cohort hash `6245d5095309e40a`.

## K-156: insurance_products → Insurance (1)

- **Rule:** the record's `category` field holds "product version prod-iraq_wfp_2025 category="direct-heat"" → `CS-C-000159`. Classifier reason: a heat insurance product
- **Target:** Insurance (`CS-C-000159`, facet T12): A contract that pays for defined losses in return for a premium. Includes: Indemnity or index insurance.. Excludes: Savings; relief..
- **Examples:** WFP / Asia Gate drought-and-heat pilot
- **Near misses (other values of the same field, sent elsewhere):** none in this field
- **Negative controls held back:** none
- **What approval means:** The record's own category field reads "product version prod-iraq_wfp_2025 category="direct-heat"", which the lookup maps to Insurance. The tag describes what the record is about; it does not report delivery, effectiveness or measured outcomes.
- **Members (1):** insurance_products:prod-iraq_wfp_2025. Cohort hash `98d82f9d60d1295e`.

## K-157: insurance_products → Insurance (1)

- **Rule:** the record's `category` field holds "product version prod-france_heat_stress category="direct-heat"" → `CS-C-000159`. Classifier reason: a heat insurance product
- **Target:** Insurance (`CS-C-000159`, facet T12): A contract that pays for defined losses in return for a premium. Includes: Indemnity or index insurance.. Excludes: Savings; relief..
- **Examples:** Heat Stress Protect dairy cover
- **Near misses (other values of the same field, sent elsewhere):** none in this field
- **Negative controls held back:** none
- **What approval means:** The record's own category field reads "product version prod-france_heat_stress category="direct-heat"", which the lookup maps to Insurance. The tag describes what the record is about; it does not report delivery, effectiveness or measured outcomes.
- **Members (1):** insurance_products:prod-france_heat_stress. Cohort hash `62f93bac4bed943c`.

## K-158: insurance_products → Insurance (1)

- **Rule:** the record's `category` field holds "product version prod-uk_dairy_heat_2023 category="direct-heat"" → `CS-C-000159`. Classifier reason: a heat insurance product
- **Target:** Insurance (`CS-C-000159`, facet T12): A contract that pays for defined losses in return for a premium. Includes: Indemnity or index insurance.. Excludes: Savings; relief..
- **Examples:** NFU Mutual / Markel dairy heat-stress pilot
- **Near misses (other values of the same field, sent elsewhere):** none in this field
- **Negative controls held back:** none
- **What approval means:** The record's own category field reads "product version prod-uk_dairy_heat_2023 category="direct-heat"", which the lookup maps to Insurance. The tag describes what the record is about; it does not report delivery, effectiveness or measured outcomes.
- **Members (1):** insurance_products:prod-uk_dairy_heat_2023. Cohort hash `5f948035b7fc366d`.

## K-159: insurance_products → Insurance (1)

- **Rule:** the record's `category` field holds "product version prod-axa_climate category="direct-heat"" → `CS-C-000159`. Classifier reason: a heat insurance product
- **Target:** Insurance (`CS-C-000159`, facet T12): A contract that pays for defined losses in return for a premium. Includes: Indemnity or index insurance.. Excludes: Savings; relief..
- **Examples:** AXA Climate bespoke heat cover
- **Near misses (other values of the same field, sent elsewhere):** none in this field
- **Negative controls held back:** none
- **What approval means:** The record's own category field reads "product version prod-axa_climate category="direct-heat"", which the lookup maps to Insurance. The tag describes what the record is about; it does not report delivery, effectiveness or measured outcomes.
- **Members (1):** insurance_products:prod-axa_climate. Cohort hash `0af1705a95f62110`.

## K-160: insurance_products → Insurance (1)

- **Rule:** the record's `category` field holds "product version prod-descartes_heat category="direct-heat"" → `CS-C-000159`. Classifier reason: a heat insurance product
- **Target:** Insurance (`CS-C-000159`, facet T12): A contract that pays for defined losses in return for a premium. Includes: Indemnity or index insurance.. Excludes: Savings; relief..
- **Examples:** Descartes extreme-temperature cover
- **Near misses (other values of the same field, sent elsewhere):** none in this field
- **Negative controls held back:** none
- **What approval means:** The record's own category field reads "product version prod-descartes_heat category="direct-heat"", which the lookup maps to Insurance. The tag describes what the record is about; it does not report delivery, effectiveness or measured outcomes.
- **Members (1):** insurance_products:prod-descartes_heat. Cohort hash `5f428f2e4bd5318a`.

## K-161: insurance_products → Insurance (1)

- **Rule:** the record's `category` field holds "product version prod-arbol_temperature category="direct-heat"" → `CS-C-000159`. Classifier reason: a heat insurance product
- **Target:** Insurance (`CS-C-000159`, facet T12): A contract that pays for defined losses in return for a premium. Includes: Indemnity or index insurance.. Excludes: Savings; relief..
- **Examples:** Arbol high-temperature cover
- **Near misses (other values of the same field, sent elsewhere):** none in this field
- **Negative controls held back:** none
- **What approval means:** The record's own category field reads "product version prod-arbol_temperature category="direct-heat"", which the lookup maps to Insurance. The tag describes what the record is about; it does not report delivery, effectiveness or measured outcomes.
- **Members (1):** insurance_products:prod-arbol_temperature. Cohort hash `d4f295d7d98c3876`.

## K-162: insurance_products → Insurance (1)

- **Rule:** the record's `category` field holds "product version prod-hillridge_heat category="direct-heat"" → `CS-C-000159`. Classifier reason: a heat insurance product
- **Target:** Insurance (`CS-C-000159`, facet T12): A contract that pays for defined losses in return for a premium. Includes: Indemnity or index insurance.. Excludes: Savings; relief..
- **Examples:** Hillridge agricultural high-temperature cover
- **Near misses (other values of the same field, sent elsewhere):** none in this field
- **Negative controls held back:** none
- **What approval means:** The record's own category field reads "product version prod-hillridge_heat category="direct-heat"", which the lookup maps to Insurance. The tag describes what the record is about; it does not report delivery, effectiveness or measured outcomes.
- **Members (1):** insurance_products:prod-hillridge_heat. Cohort hash `253da15e8279fc88`.

## K-163: insurance_products → Insurance (1)

- **Rule:** the record's `category` field holds "product version prod-rwbcis_framework category="direct-heat"" → `CS-C-000159`. Classifier reason: a heat insurance product
- **Target:** Insurance (`CS-C-000159`, facet T12): A contract that pays for defined losses in return for a premium. Includes: Indemnity or index insurance.. Excludes: Savings; relief..
- **Examples:** India Restructured Weather Based Crop Insurance Scheme: heat-capable framework
- **Near misses (other values of the same field, sent elsewhere):** none in this field
- **Negative controls held back:** none
- **What approval means:** The record's own category field reads "product version prod-rwbcis_framework category="direct-heat"", which the lookup maps to Insurance. The tag describes what the record is about; it does not report delivery, effectiveness or measured outcomes.
- **Members (1):** insurance_products:prod-rwbcis_framework. Cohort hash `08475befc0377310`.

## K-164: insurance_products → Insurance (1)

- **Rule:** the record's `category` field holds "product version prod-mht-heat-2026 category="direct-heat"" → `CS-C-000159`. Classifier reason: a heat insurance product
- **Target:** Insurance (`CS-C-000159`, facet T12): A contract that pays for defined losses in return for a premium. Includes: Indemnity or index insurance.. Excludes: Savings; relief..
- **Examples:** Mahila Housing Trust parametric heat insurance, 2026 season (Delhi and Faridabad)
- **Near misses (other values of the same field, sent elsewhere):** none in this field
- **Negative controls held back:** none
- **What approval means:** The record's own category field reads "product version prod-mht-heat-2026 category="direct-heat"", which the lookup maps to Insurance. The tag describes what the record is about; it does not report delivery, effectiveness or measured outcomes.
- **Members (1):** insurance_products:prod-mht-heat-2026. Cohort hash `dcc6b366f05ef55e`.

## K-165: insurance_products → Insurance (1)

- **Rule:** the record's `category` field holds "product version prod-hera-india-2026 category="direct-heat"" → `CS-C-000159`. Classifier reason: a heat insurance product
- **Target:** Insurance (`CS-C-000159`, facet T12): A contract that pays for defined losses in return for a premium. Includes: Indemnity or index insurance.. Excludes: Savings; relief..
- **Examples:** HERA insurance programme for women workers in India, 2026
- **Near misses (other values of the same field, sent elsewhere):** none in this field
- **Negative controls held back:** none
- **What approval means:** The record's own category field reads "product version prod-hera-india-2026 category="direct-heat"", which the lookup maps to Insurance. The tag describes what the record is about; it does not report delivery, effectiveness or measured outcomes.
- **Members (1):** insurance_products:prod-hera-india-2026. Cohort hash `b0ee2b40557dfa69`.

## K-166: insurance_products → Insurance (1)

- **Rule:** the record's `category` field holds "product version prod-vimosewa-heat-v2 category="direct-heat"" → `CS-C-000159`. Classifier reason: a heat insurance product
- **Target:** Insurance (`CS-C-000159`, facet T12): A contract that pays for defined losses in return for a premium. Includes: Indemnity or index insurance.. Excludes: Savings; relief..
- **Examples:** VimoSEWA parametric extreme heat insurance, revised policy
- **Near misses (other values of the same field, sent elsewhere):** none in this field
- **Negative controls held back:** none
- **What approval means:** The record's own category field reads "product version prod-vimosewa-heat-v2 category="direct-heat"", which the lookup maps to Insurance. The tag describes what the record is about; it does not report delivery, effectiveness or measured outcomes.
- **Members (1):** insurance_products:prod-vimosewa-heat-v2. Cohort hash `9135e251035bd65d`.

## K-167: insurance_products → Insurance (1)

- **Rule:** the record's `category` field holds "product version prod-homenet-th-2026 category="direct-heat"" → `CS-C-000159`. Classifier reason: a heat insurance product
- **Target:** Insurance (`CS-C-000159`, facet T12): A contract that pays for defined losses in return for a premium. Includes: Indemnity or index insurance.. Excludes: Savings; relief..
- **Examples:** HomeNet Thailand extreme heat insurance pilot for informal economy workers
- **Near misses (other values of the same field, sent elsewhere):** none in this field
- **Negative controls held back:** none
- **What approval means:** The record's own category field reads "product version prod-homenet-th-2026 category="direct-heat"", which the lookup maps to Insurance. The tag describes what the record is about; it does not report delivery, effectiveness or measured outcomes.
- **Members (1):** insurance_products:prod-homenet-th-2026. Cohort hash `ea9647406a43a6a5`.

## K-168: insurance_products → Insurance (1)

- **Rule:** the record's `category` field holds "product version prod-in-digital-retail-heat category="direct-heat"" → `CS-C-000159`. Classifier reason: a heat insurance product
- **Target:** Insurance (`CS-C-000159`, facet T12): A contract that pays for defined losses in return for a premium. Includes: Indemnity or index insurance.. Excludes: Savings; relief..
- **Examples:** Digitally sold parametric heat cover from a private insurer in India (insurer not named in the source)
- **Near misses (other values of the same field, sent elsewhere):** none in this field
- **Negative controls held back:** none
- **What approval means:** The record's own category field reads "product version prod-in-digital-retail-heat category="direct-heat"", which the lookup maps to Insurance. The tag describes what the record is about; it does not report delivery, effectiveness or measured outcomes.
- **Members (1):** insurance_products:prod-in-digital-retail-heat. Cohort hash `12b6a24a57850ba1`.

## K-169: insurance_products → Insurance (1)

- **Rule:** the record's `category` field holds "product version prod-aidmi-smallbiz-heat-2026 category="direct-heat"" → `CS-C-000159`. Classifier reason: a heat insurance product
- **Target:** Insurance (`CS-C-000159`, facet T12): A contract that pays for defined losses in return for a premium. Includes: Indemnity or index insurance.. Excludes: Savings; relief..
- **Examples:** AIDMI heat-linked insurance pilot for small businesses, 2026
- **Near misses (other values of the same field, sent elsewhere):** none in this field
- **Negative controls held back:** none
- **What approval means:** The record's own category field reads "product version prod-aidmi-smallbiz-heat-2026 category="direct-heat"", which the lookup maps to Insurance. The tag describes what the record is about; it does not report delivery, effectiveness or measured outcomes.
- **Members (1):** insurance_products:prod-aidmi-smallbiz-heat-2026. Cohort hash `db59fee9dcf52f79`.

## K-170: insurance_products → Funder (6)

- **Rule:** the record's `partners[].role` field holds "funder" → `CS-C-000145`. Classifier reason: exact controlled value
- **Target:** Funder (`CS-C-000145`, facet T11): An external body that provides money for an action. Includes: Grants, loans or donations from outside the budget holder.. Excludes: The budget holder..
- **Examples:** Mahila Housing Trust Climate Risk Insurance, 2024 pilot; Nagaland state rainfall-parametric insurance lineage; SEWA / CRC / Blue Marble heat pilot, 2023
- **Near misses (other values of the same field, sent elsewhere):** implementer goes to CS-C-000147 (Implementer), not here; insurer goes to CS-C-000152 (Risk carrier), not here; insurer \| reinsurer goes to CS-C-000152 (Risk carrier), not here
- **Negative controls held back:** none
- **What approval means:** The record's own partners[].role field reads "funder", which the lookup maps to Funder. The tag describes what the record is about; it does not report delivery, effectiveness or measured outcomes.
- **Members (6):** insurance_products:prod-mht_heat_2024, insurance_products:prod-nagaland_rain, insurance_products:prod-sewa_heat_2023, insurance_products:prod-sewa_heat_cyclone_2025, insurance_products:prod-sewa_heat_rain_2025, insurance_products:prod-sewa_wcs_2024. Cohort hash `86851d75dae9b302`.

## K-171: insurance_products → Implementer (3)

- **Rule:** the record's `partners[].role` field holds "implementer" → `CS-C-000147`. Classifier reason: exact controlled value
- **Target:** Implementer (`CS-C-000147`, facet T11): The body that carries out an action. Includes: Delivery.. Excludes: Ongoing operation (operator) or upkeep (maintainer), where separate..
- **Examples:** AIDMI heat-linked insurance pilot for small businesses, 2026; HomeNet Thailand extreme heat insurance pilot for informal economy workers; Mahila Housing Trust parametric heat insurance, 2026 season (Delhi and Faridabad)
- **Near misses (other values of the same field, sent elsewhere):** funder goes to CS-C-000145 (Funder), not here; insurer goes to CS-C-000152 (Risk carrier), not here; insurer \| reinsurer goes to CS-C-000152 (Risk carrier), not here
- **Negative controls held back:** none
- **What approval means:** The record's own partners[].role field reads "implementer", which the lookup maps to Implementer. The tag describes what the record is about; it does not report delivery, effectiveness or measured outcomes.
- **Members (3):** insurance_products:prod-aidmi-smallbiz-heat-2026, insurance_products:prod-homenet-th-2026, insurance_products:prod-mht-heat-2026. Cohort hash `8b0f32f7e8f3567b`.

## K-172: insurance_products → Risk carrier (15)

- **Rule:** the record's `partners[].role` field holds "insurer" → `CS-C-000152`. Classifier reason: exact controlled value
- **Target:** Risk carrier (`CS-C-000152`, facet T11): The party that bears the financial cost of a loss if it happens. Includes: Who pays when the loss occurs.. Excludes: Who suffers the physical harm..
- **Examples:** Laghu Fasal Kawach (micro-insurance weather-index crop cover); AXA Hong Kong Heatwave Parametric Insurance, launch design; Bajaj ClimateSafe
- **Near misses (other values of the same field, sent elsewhere):** funder goes to CS-C-000145 (Funder), not here; implementer goes to CS-C-000147 (Implementer), not here
- **Negative controls held back:** none
- **What approval means:** The record's own partners[].role field reads "insurer", which the lookup maps to Risk carrier. The tag describes what the record is about; it does not report delivery, effectiveness or measured outcomes.
- **Members (15):** insurance_products:prod-aic-laghu-fasal-kawach, insurance_products:prod-axa_hk_2024, insurance_products:prod-climatesafe_2025, insurance_products:prod-green_delta_dairy, insurance_products:prod-hillridge_heat, insurance_products:prod-india_dairy_channels_2023, and 9 more in cohort-members.csv. Cohort hash `3b3e1ca5076d65c8`.

## K-173: insurance_products → Risk carrier (3)

- **Rule:** the record's `partners[].role` field holds "insurer" or "reinsurer" → `CS-C-000152`. Classifier reason: exact controlled value
- **Target:** Risk carrier (`CS-C-000152`, facet T11): The party that bears the financial cost of a loss if it happens. Includes: Who pays when the loss occurs.. Excludes: Who suffers the physical harm..
- **Examples:** SEWA / CRC / Blue Marble heat pilot, 2023; SEWA / HERA heat plus cyclone, 2025 policy year; SEWA / HERA Women's Climate Shock Insurance, 2024 policy year
- **Near misses (other values of the same field, sent elsewhere):** funder goes to CS-C-000145 (Funder), not here; implementer goes to CS-C-000147 (Implementer), not here
- **Negative controls held back:** none
- **What approval means:** The record's own partners[].role field reads "insurer" and "reinsurer", which the lookup maps to Risk carrier. The tag describes what the record is about; it does not report delivery, effectiveness or measured outcomes.
- **Members (3):** insurance_products:prod-sewa_heat_2023, insurance_products:prod-sewa_heat_cyclone_2025, insurance_products:prod-sewa_wcs_2024. Cohort hash `d33873d4d203555a`.

## K-174: insurance_products → Risk carrier (1)

- **Rule:** the record's `partners[].role` field holds "reinsurer" → `CS-C-000152`. Classifier reason: exact controlled value
- **Target:** Risk carrier (`CS-C-000152`, facet T11): The party that bears the financial cost of a loss if it happens. Includes: Who pays when the loss occurs.. Excludes: Who suffers the physical harm..
- **Examples:** Heat Stress Protect dairy cover
- **Near misses (other values of the same field, sent elsewhere):** funder goes to CS-C-000145 (Funder), not here; implementer goes to CS-C-000147 (Implementer), not here
- **Negative controls held back:** none
- **What approval means:** The record's own partners[].role field reads "reinsurer", which the lookup maps to Risk carrier. The tag describes what the record is about; it does not report delivery, effectiveness or measured outcomes.
- **Members (1):** insurance_products:prod-france_heat_stress. Cohort hash `a9f2b51746355391`.

## K-175: insurance_products → Risk carrier (5)

- **Rule:** the record's `partners[].role` field holds "pool" → `CS-C-000152`. Classifier reason: exact controlled value
- **Target:** Risk carrier (`CS-C-000152`, facet T11): The party that bears the financial cost of a loss if it happens. Includes: Who pays when the loss occurs.. Excludes: Who suffers the physical harm..
- **Examples:** African Risk Capacity operating portfolio; ARC Extreme Climate Facility / Extreme Climate Index concept; CCRIF regional sovereign risk pool
- **Near misses (other values of the same field, sent elsewhere):** funder goes to CS-C-000145 (Funder), not here; implementer goes to CS-C-000147 (Implementer), not here
- **Negative controls held back:** none
- **What approval means:** The record's own partners[].role field reads "pool", which the lookup maps to Risk carrier. The tag describes what the record is about; it does not report delivery, effectiveness or measured outcomes.
- **Members (5):** insurance_products:prod-arc, insurance_products:prod-arc_xcf, insurance_products:prod-ccrif, insurance_products:prod-pcric, insurance_products:prod-seadrif. Cohort hash `bf1c52fda39438d5`.

## K-176: insurance_products → Concept (1)

- **Rule:** the record's `status` field holds "product version prod-jpal-gig-heat status="proposed"" → `CS-C-000209`. Classifier reason: exact controlled value
- **Target:** Concept (`CS-C-000209`, facet T15): An idea described but not yet designed. Includes: A proposal or idea.. Excludes: A design..
- **Examples:** Parametric heat insurance for gig workers through a platform, New Delhi NCR (proposed trial)
- **Near misses (other values of the same field, sent elsewhere):** product version prod-homenet-th-2026 status="pilot" goes to CS-C-000213 (Pilot), not here; product version prod-aidmi-smallbiz-heat-2026 status="pilot" goes to CS-C-000213 (Pilot), not here; product version prod-lao_seadrif_2025 status="active" goes to CS-C-000214 (Operational), not here
- **Negative controls held back:** none
- **What approval means:** The record's own status field reads "product version prod-jpal-gig-heat status="proposed"", which the lookup maps to Concept. The tag describes what the record is about; it does not report delivery, effectiveness or measured outcomes.
- **Members (1):** insurance_products:prod-jpal-gig-heat. Cohort hash `7e487f1fb2dcc436`.

## K-177: insurance_products → Pilot (1)

- **Rule:** the record's `status` field holds "product version prod-homenet-th-2026 status="pilot"" → `CS-C-000213`. Classifier reason: exact controlled value
- **Target:** Pilot (`CS-C-000213`, facet T15): Running at small scale to test it. Includes: Limited trial.. Excludes: Full programme..
- **Examples:** HomeNet Thailand extreme heat insurance pilot for informal economy workers
- **Near misses (other values of the same field, sent elsewhere):** product version prod-jpal-gig-heat status="proposed" goes to CS-C-000209 (Concept), not here; product version prod-lao_seadrif_2025 status="active" goes to CS-C-000214 (Operational), not here; product version prod-climatesafe_2025 status="active" goes to CS-C-000214 (Operational), not here
- **Negative controls held back:** none
- **What approval means:** The record's own status field reads "product version prod-homenet-th-2026 status="pilot"", which the lookup maps to Pilot. The tag describes what the record is about; it does not report delivery, effectiveness or measured outcomes.
- **Members (1):** insurance_products:prod-homenet-th-2026. Cohort hash `c81e7fe9d37a6adb`.

## K-178: insurance_products → Pilot (1)

- **Rule:** the record's `status` field holds "product version prod-aidmi-smallbiz-heat-2026 status="pilot"" → `CS-C-000213`. Classifier reason: exact controlled value
- **Target:** Pilot (`CS-C-000213`, facet T15): Running at small scale to test it. Includes: Limited trial.. Excludes: Full programme..
- **Examples:** AIDMI heat-linked insurance pilot for small businesses, 2026
- **Near misses (other values of the same field, sent elsewhere):** product version prod-jpal-gig-heat status="proposed" goes to CS-C-000209 (Concept), not here; product version prod-lao_seadrif_2025 status="active" goes to CS-C-000214 (Operational), not here; product version prod-climatesafe_2025 status="active" goes to CS-C-000214 (Operational), not here
- **Negative controls held back:** none
- **What approval means:** The record's own status field reads "product version prod-aidmi-smallbiz-heat-2026 status="pilot"", which the lookup maps to Pilot. The tag describes what the record is about; it does not report delivery, effectiveness or measured outcomes.
- **Members (1):** insurance_products:prod-aidmi-smallbiz-heat-2026. Cohort hash `8be12543a4c7dbe3`.

## K-179: insurance_products → Operational (1)

- **Rule:** the record's `status` field holds "product version prod-lao_seadrif_2025 status="active"" → `CS-C-000214`. Classifier reason: exact controlled value
- **Target:** Operational (`CS-C-000214`, facet T15): Running as a regular service or programme. Includes: Regular operation.. Excludes: Pilot..
- **Examples:** Lao PDR SEADRIF sovereign policy, 2025–2027
- **Near misses (other values of the same field, sent elsewhere):** product version prod-jpal-gig-heat status="proposed" goes to CS-C-000209 (Concept), not here; product version prod-homenet-th-2026 status="pilot" goes to CS-C-000213 (Pilot), not here; product version prod-aidmi-smallbiz-heat-2026 status="pilot" goes to CS-C-000213 (Pilot), not here
- **Negative controls held back:** none
- **What approval means:** The record's own status field reads "product version prod-lao_seadrif_2025 status="active"", which the lookup maps to Operational. The tag describes what the record is about; it does not report delivery, effectiveness or measured outcomes.
- **Members (1):** insurance_products:prod-lao_seadrif_2025. Cohort hash `72b6ae21aad7af67`.

## K-180: insurance_products → Operational (1)

- **Rule:** the record's `status` field holds "product version prod-climatesafe_2025 status="active"" → `CS-C-000214`. Classifier reason: exact controlled value
- **Target:** Operational (`CS-C-000214`, facet T15): Running as a regular service or programme. Includes: Regular operation.. Excludes: Pilot..
- **Examples:** Bajaj ClimateSafe
- **Near misses (other values of the same field, sent elsewhere):** product version prod-jpal-gig-heat status="proposed" goes to CS-C-000209 (Concept), not here; product version prod-homenet-th-2026 status="pilot" goes to CS-C-000213 (Pilot), not here; product version prod-aidmi-smallbiz-heat-2026 status="pilot" goes to CS-C-000213 (Pilot), not here
- **Negative controls held back:** none
- **What approval means:** The record's own status field reads "product version prod-climatesafe_2025 status="active"", which the lookup maps to Operational. The tag describes what the record is about; it does not report delivery, effectiveness or measured outcomes.
- **Members (1):** insurance_products:prod-climatesafe_2025. Cohort hash `d1da32fe88ffbbed`.

## K-181: insurance_products → Operational (1)

- **Rule:** the record's `status` field holds "product version prod-axa_climate status="active"" → `CS-C-000214`. Classifier reason: exact controlled value
- **Target:** Operational (`CS-C-000214`, facet T15): Running as a regular service or programme. Includes: Regular operation.. Excludes: Pilot..
- **Examples:** AXA Climate bespoke heat cover
- **Near misses (other values of the same field, sent elsewhere):** product version prod-jpal-gig-heat status="proposed" goes to CS-C-000209 (Concept), not here; product version prod-homenet-th-2026 status="pilot" goes to CS-C-000213 (Pilot), not here; product version prod-aidmi-smallbiz-heat-2026 status="pilot" goes to CS-C-000213 (Pilot), not here
- **Negative controls held back:** none
- **What approval means:** The record's own status field reads "product version prod-axa_climate status="active"", which the lookup maps to Operational. The tag describes what the record is about; it does not report delivery, effectiveness or measured outcomes.
- **Members (1):** insurance_products:prod-axa_climate. Cohort hash `28b6d63ea6d137d8`.

## K-182: insurance_products → Operational (1)

- **Rule:** the record's `status` field holds "product version prod-descartes_heat status="active"" → `CS-C-000214`. Classifier reason: exact controlled value
- **Target:** Operational (`CS-C-000214`, facet T15): Running as a regular service or programme. Includes: Regular operation.. Excludes: Pilot..
- **Examples:** Descartes extreme-temperature cover
- **Near misses (other values of the same field, sent elsewhere):** product version prod-jpal-gig-heat status="proposed" goes to CS-C-000209 (Concept), not here; product version prod-homenet-th-2026 status="pilot" goes to CS-C-000213 (Pilot), not here; product version prod-aidmi-smallbiz-heat-2026 status="pilot" goes to CS-C-000213 (Pilot), not here
- **Negative controls held back:** none
- **What approval means:** The record's own status field reads "product version prod-descartes_heat status="active"", which the lookup maps to Operational. The tag describes what the record is about; it does not report delivery, effectiveness or measured outcomes.
- **Members (1):** insurance_products:prod-descartes_heat. Cohort hash `c8bd5d88268b263d`.

## K-183: insurance_products → Operational (1)

- **Rule:** the record's `status` field holds "product version prod-arbol_temperature status="active"" → `CS-C-000214`. Classifier reason: exact controlled value
- **Target:** Operational (`CS-C-000214`, facet T15): Running as a regular service or programme. Includes: Regular operation.. Excludes: Pilot..
- **Examples:** Arbol high-temperature cover
- **Near misses (other values of the same field, sent elsewhere):** product version prod-jpal-gig-heat status="proposed" goes to CS-C-000209 (Concept), not here; product version prod-homenet-th-2026 status="pilot" goes to CS-C-000213 (Pilot), not here; product version prod-aidmi-smallbiz-heat-2026 status="pilot" goes to CS-C-000213 (Pilot), not here
- **Negative controls held back:** none
- **What approval means:** The record's own status field reads "product version prod-arbol_temperature status="active"", which the lookup maps to Operational. The tag describes what the record is about; it does not report delivery, effectiveness or measured outcomes.
- **Members (1):** insurance_products:prod-arbol_temperature. Cohort hash `669f603036854ed9`.

## K-184: insurance_products → Operational (1)

- **Rule:** the record's `status` field holds "product version prod-hillridge_heat status="active"" → `CS-C-000214`. Classifier reason: exact controlled value
- **Target:** Operational (`CS-C-000214`, facet T15): Running as a regular service or programme. Includes: Regular operation.. Excludes: Pilot..
- **Examples:** Hillridge agricultural high-temperature cover
- **Near misses (other values of the same field, sent elsewhere):** product version prod-jpal-gig-heat status="proposed" goes to CS-C-000209 (Concept), not here; product version prod-homenet-th-2026 status="pilot" goes to CS-C-000213 (Pilot), not here; product version prod-aidmi-smallbiz-heat-2026 status="pilot" goes to CS-C-000213 (Pilot), not here
- **Negative controls held back:** none
- **What approval means:** The record's own status field reads "product version prod-hillridge_heat status="active"", which the lookup maps to Operational. The tag describes what the record is about; it does not report delivery, effectiveness or measured outcomes.
- **Members (1):** insurance_products:prod-hillridge_heat. Cohort hash `ba7a6d3425e47985`.

## K-185: insurance_products → Operational (1)

- **Rule:** the record's `status` field holds "product version prod-ccrif status="active"" → `CS-C-000214`. Classifier reason: exact controlled value
- **Target:** Operational (`CS-C-000214`, facet T15): Running as a regular service or programme. Includes: Regular operation.. Excludes: Pilot..
- **Examples:** CCRIF regional sovereign risk pool
- **Near misses (other values of the same field, sent elsewhere):** product version prod-jpal-gig-heat status="proposed" goes to CS-C-000209 (Concept), not here; product version prod-homenet-th-2026 status="pilot" goes to CS-C-000213 (Pilot), not here; product version prod-aidmi-smallbiz-heat-2026 status="pilot" goes to CS-C-000213 (Pilot), not here
- **Negative controls held back:** none
- **What approval means:** The record's own status field reads "product version prod-ccrif status="active"", which the lookup maps to Operational. The tag describes what the record is about; it does not report delivery, effectiveness or measured outcomes.
- **Members (1):** insurance_products:prod-ccrif. Cohort hash `807aa27aef5477af`.

## K-186: insurance_products → Operational (1)

- **Rule:** the record's `status` field holds "product version prod-arc status="active"" → `CS-C-000214`. Classifier reason: exact controlled value
- **Target:** Operational (`CS-C-000214`, facet T15): Running as a regular service or programme. Includes: Regular operation.. Excludes: Pilot..
- **Examples:** African Risk Capacity operating portfolio
- **Near misses (other values of the same field, sent elsewhere):** product version prod-jpal-gig-heat status="proposed" goes to CS-C-000209 (Concept), not here; product version prod-homenet-th-2026 status="pilot" goes to CS-C-000213 (Pilot), not here; product version prod-aidmi-smallbiz-heat-2026 status="pilot" goes to CS-C-000213 (Pilot), not here
- **Negative controls held back:** none
- **What approval means:** The record's own status field reads "product version prod-arc status="active"", which the lookup maps to Operational. The tag describes what the record is about; it does not report delivery, effectiveness or measured outcomes.
- **Members (1):** insurance_products:prod-arc. Cohort hash `b6848e3a32a34c8a`.

## K-187: insurance_products → Operational (1)

- **Rule:** the record's `status` field holds "product version prod-pcric status="active"" → `CS-C-000214`. Classifier reason: exact controlled value
- **Target:** Operational (`CS-C-000214`, facet T15): Running as a regular service or programme. Includes: Regular operation.. Excludes: Pilot..
- **Examples:** PCRIC regional sovereign cover, including Tonga drought
- **Near misses (other values of the same field, sent elsewhere):** product version prod-jpal-gig-heat status="proposed" goes to CS-C-000209 (Concept), not here; product version prod-homenet-th-2026 status="pilot" goes to CS-C-000213 (Pilot), not here; product version prod-aidmi-smallbiz-heat-2026 status="pilot" goes to CS-C-000213 (Pilot), not here
- **Negative controls held back:** none
- **What approval means:** The record's own status field reads "product version prod-pcric status="active"", which the lookup maps to Operational. The tag describes what the record is about; it does not report delivery, effectiveness or measured outcomes.
- **Members (1):** insurance_products:prod-pcric. Cohort hash `60aede785173e750`.

## K-188: insurance_products → Operational (1)

- **Rule:** the record's `status` field holds "product version prod-seadrif status="active"" → `CS-C-000214`. Classifier reason: exact controlled value
- **Target:** Operational (`CS-C-000214`, facet T15): Running as a regular service or programme. Includes: Regular operation.. Excludes: Pilot..
- **Examples:** SEADRIF regional platform / operating hazard portfolio
- **Near misses (other values of the same field, sent elsewhere):** product version prod-jpal-gig-heat status="proposed" goes to CS-C-000209 (Concept), not here; product version prod-homenet-th-2026 status="pilot" goes to CS-C-000213 (Pilot), not here; product version prod-aidmi-smallbiz-heat-2026 status="pilot" goes to CS-C-000213 (Pilot), not here
- **Negative controls held back:** none
- **What approval means:** The record's own status field reads "product version prod-seadrif status="active"", which the lookup maps to Operational. The tag describes what the record is about; it does not report delivery, effectiveness or measured outcomes.
- **Members (1):** insurance_products:prod-seadrif. Cohort hash `c6a4b72af0cf438b`.

## K-189: insurance_products → Operational (1)

- **Rule:** the record's `status` field holds "product version prod-lao_people status="active"" → `CS-C-000214`. Classifier reason: exact controlled value
- **Target:** Operational (`CS-C-000214`, facet T15): Running as a regular service or programme. Includes: Regular operation.. Excludes: Pilot..
- **Examples:** Lao PDR SEADRIF #PEOPLE sovereign policy, 2025–27
- **Near misses (other values of the same field, sent elsewhere):** product version prod-jpal-gig-heat status="proposed" goes to CS-C-000209 (Concept), not here; product version prod-homenet-th-2026 status="pilot" goes to CS-C-000213 (Pilot), not here; product version prod-aidmi-smallbiz-heat-2026 status="pilot" goes to CS-C-000213 (Pilot), not here
- **Negative controls held back:** none
- **What approval means:** The record's own status field reads "product version prod-lao_people status="active"", which the lookup maps to Operational. The tag describes what the record is about; it does not report delivery, effectiveness or measured outcomes.
- **Members (1):** insurance_products:prod-lao_people. Cohort hash `c20c4be84b14f752`.

## K-190: insurance_products → Operational (1)

- **Rule:** the record's `status` field holds "product version prod-lao_wfp status="active"" → `CS-C-000214`. Classifier reason: exact controlled value
- **Target:** Operational (`CS-C-000214`, facet T15): Running as a regular service or programme. Includes: Regular operation.. Excludes: Pilot..
- **Examples:** Lao PDR government–WFP aligned impact-trigger arrangement, 2026
- **Near misses (other values of the same field, sent elsewhere):** product version prod-jpal-gig-heat status="proposed" goes to CS-C-000209 (Concept), not here; product version prod-homenet-th-2026 status="pilot" goes to CS-C-000213 (Pilot), not here; product version prod-aidmi-smallbiz-heat-2026 status="pilot" goes to CS-C-000213 (Pilot), not here
- **Negative controls held back:** none
- **What approval means:** The record's own status field reads "product version prod-lao_wfp status="active"", which the lookup maps to Operational. The tag describes what the record is about; it does not report delivery, effectiveness or measured outcomes.
- **Members (1):** insurance_products:prod-lao_wfp. Cohort hash `6a22d4eb3766076f`.

## K-191: insurance_products → Operational (1)

- **Rule:** the record's `status` field holds "product version prod-nagaland_rain status="active"" → `CS-C-000214`. Classifier reason: exact controlled value
- **Target:** Operational (`CS-C-000214`, facet T15): Running as a regular service or programme. Includes: Regular operation.. Excludes: Pilot..
- **Examples:** Nagaland state rainfall-parametric insurance lineage
- **Near misses (other values of the same field, sent elsewhere):** product version prod-jpal-gig-heat status="proposed" goes to CS-C-000209 (Concept), not here; product version prod-homenet-th-2026 status="pilot" goes to CS-C-000213 (Pilot), not here; product version prod-aidmi-smallbiz-heat-2026 status="pilot" goes to CS-C-000213 (Pilot), not here
- **Negative controls held back:** none
- **What approval means:** The record's own status field reads "product version prod-nagaland_rain status="active"", which the lookup maps to Operational. The tag describes what the record is about; it does not report delivery, effectiveness or measured outcomes.
- **Members (1):** insurance_products:prod-nagaland_rain. Cohort hash `2512ae4ead41b0d9`.

## K-192: insurance_products → Operational (1)

- **Rule:** the record's `status` field holds "product version prod-celsiuspro-parameterpro status="active"" → `CS-C-000214`. Classifier reason: exact controlled value
- **Target:** Operational (`CS-C-000214`, facet T15): Running as a regular service or programme. Includes: Regular operation.. Excludes: Pilot..
- **Examples:** CelsiusPro parametric insurance toolkit (heat day index)
- **Near misses (other values of the same field, sent elsewhere):** product version prod-jpal-gig-heat status="proposed" goes to CS-C-000209 (Concept), not here; product version prod-homenet-th-2026 status="pilot" goes to CS-C-000213 (Pilot), not here; product version prod-aidmi-smallbiz-heat-2026 status="pilot" goes to CS-C-000213 (Pilot), not here
- **Negative controls held back:** none
- **What approval means:** The record's own status field reads "product version prod-celsiuspro-parameterpro status="active"", which the lookup maps to Operational. The tag describes what the record is about; it does not report delivery, effectiveness or measured outcomes.
- **Members (1):** insurance_products:prod-celsiuspro-parameterpro. Cohort hash `a87a5db8d74c1e61`.

## K-193: insurance_products → Paused (1)

- **Rule:** the record's `status` field holds "product version prod-vimosewa_heat_2024 status="paused"" → `CS-C-000217`. Classifier reason: exact controlled value
- **Target:** Paused (`CS-C-000217`, facet T15): Stopped for now, with an intention stated to resume. Includes: Temporary stop.. Excludes: Ended..
- **Examples:** VimoSEWA heat prototype, 2024 design and subsequent pause
- **Near misses (other values of the same field, sent elsewhere):** product version prod-jpal-gig-heat status="proposed" goes to CS-C-000209 (Concept), not here; product version prod-homenet-th-2026 status="pilot" goes to CS-C-000213 (Pilot), not here; product version prod-aidmi-smallbiz-heat-2026 status="pilot" goes to CS-C-000213 (Pilot), not here
- **Negative controls held back:** none
- **What approval means:** The record's own status field reads "product version prod-vimosewa_heat_2024 status="paused"", which the lookup maps to Paused. The tag describes what the record is about; it does not report delivery, effectiveness or measured outcomes.
- **Members (1):** insurance_products:prod-vimosewa_heat_2024. Cohort hash `144ccf6acb174536`.

## K-194: insurance_products → Discontinued (1)

- **Rule:** the record's `status` field holds "product version prod-sewa_heat_2023 status="ended"" → `CS-C-000218`. Classifier reason: exact controlled value
- **Target:** Discontinued (`CS-C-000218`, facet T15): Ended or replaced. Includes: Closed, cancelled or superseded.. Excludes: Paused..
- **Examples:** SEWA / CRC / Blue Marble heat pilot, 2023
- **Near misses (other values of the same field, sent elsewhere):** product version prod-jpal-gig-heat status="proposed" goes to CS-C-000209 (Concept), not here; product version prod-homenet-th-2026 status="pilot" goes to CS-C-000213 (Pilot), not here; product version prod-aidmi-smallbiz-heat-2026 status="pilot" goes to CS-C-000213 (Pilot), not here
- **Negative controls held back:** none
- **What approval means:** The record's own status field reads "product version prod-sewa_heat_2023 status="ended"", which the lookup maps to Discontinued. The tag describes what the record is about; it does not report delivery, effectiveness or measured outcomes.
- **Members (1):** insurance_products:prod-sewa_heat_2023. Cohort hash `fe45b87459bb2902`.

## K-195: insurance_products → Discontinued (1)

- **Rule:** the record's `status` field holds "product version prod-sewa_wcs_2024 status="ended"" → `CS-C-000218`. Classifier reason: exact controlled value
- **Target:** Discontinued (`CS-C-000218`, facet T15): Ended or replaced. Includes: Closed, cancelled or superseded.. Excludes: Paused..
- **Examples:** SEWA / HERA Women's Climate Shock Insurance, 2024 policy year
- **Near misses (other values of the same field, sent elsewhere):** product version prod-jpal-gig-heat status="proposed" goes to CS-C-000209 (Concept), not here; product version prod-homenet-th-2026 status="pilot" goes to CS-C-000213 (Pilot), not here; product version prod-aidmi-smallbiz-heat-2026 status="pilot" goes to CS-C-000213 (Pilot), not here
- **Negative controls held back:** none
- **What approval means:** The record's own status field reads "product version prod-sewa_wcs_2024 status="ended"", which the lookup maps to Discontinued. The tag describes what the record is about; it does not report delivery, effectiveness or measured outcomes.
- **Members (1):** insurance_products:prod-sewa_wcs_2024. Cohort hash `7a979e00a8147d8a`.

## K-196: insurance_products → Discontinued (1)

- **Rule:** the record's `status` field holds "product version prod-sewa_heat_cyclone_2025 status="ended"" → `CS-C-000218`. Classifier reason: exact controlled value
- **Target:** Discontinued (`CS-C-000218`, facet T15): Ended or replaced. Includes: Closed, cancelled or superseded.. Excludes: Paused..
- **Examples:** SEWA / HERA heat plus cyclone, 2025 policy year
- **Near misses (other values of the same field, sent elsewhere):** product version prod-jpal-gig-heat status="proposed" goes to CS-C-000209 (Concept), not here; product version prod-homenet-th-2026 status="pilot" goes to CS-C-000213 (Pilot), not here; product version prod-aidmi-smallbiz-heat-2026 status="pilot" goes to CS-C-000213 (Pilot), not here
- **Negative controls held back:** none
- **What approval means:** The record's own status field reads "product version prod-sewa_heat_cyclone_2025 status="ended"", which the lookup maps to Discontinued. The tag describes what the record is about; it does not report delivery, effectiveness or measured outcomes.
- **Members (1):** insurance_products:prod-sewa_heat_cyclone_2025. Cohort hash `a2f3b3ef17782ad1`.

## K-197: insurance_products → Discontinued (1)

- **Rule:** the record's `status` field holds "product version prod-sewa_heat_rain_2025 status="ended"" → `CS-C-000218`. Classifier reason: exact controlled value
- **Target:** Discontinued (`CS-C-000218`, facet T15): Ended or replaced. Includes: Closed, cancelled or superseded.. Excludes: Paused..
- **Examples:** SEWA / Blue Marble / CRC heat plus excessive rain, 2025 policy year
- **Near misses (other values of the same field, sent elsewhere):** product version prod-jpal-gig-heat status="proposed" goes to CS-C-000209 (Concept), not here; product version prod-homenet-th-2026 status="pilot" goes to CS-C-000213 (Pilot), not here; product version prod-aidmi-smallbiz-heat-2026 status="pilot" goes to CS-C-000213 (Pilot), not here
- **Negative controls held back:** none
- **What approval means:** The record's own status field reads "product version prod-sewa_heat_rain_2025 status="ended"", which the lookup maps to Discontinued. The tag describes what the record is about; it does not report delivery, effectiveness or measured outcomes.
- **Members (1):** insurance_products:prod-sewa_heat_rain_2025. Cohort hash `8f28572162647253`.

## K-198: insurance_products → Discontinued (1)

- **Rule:** the record's `status` field holds "product version prod-mht_heat_2024 status="ended"" → `CS-C-000218`. Classifier reason: exact controlled value
- **Target:** Discontinued (`CS-C-000218`, facet T15): Ended or replaced. Includes: Closed, cancelled or superseded.. Excludes: Paused..
- **Examples:** Mahila Housing Trust Climate Risk Insurance, 2024 pilot
- **Near misses (other values of the same field, sent elsewhere):** product version prod-jpal-gig-heat status="proposed" goes to CS-C-000209 (Concept), not here; product version prod-homenet-th-2026 status="pilot" goes to CS-C-000213 (Pilot), not here; product version prod-aidmi-smallbiz-heat-2026 status="pilot" goes to CS-C-000213 (Pilot), not here
- **Negative controls held back:** none
- **What approval means:** The record's own status field reads "product version prod-mht_heat_2024 status="ended"", which the lookup maps to Discontinued. The tag describes what the record is about; it does not report delivery, effectiveness or measured outcomes.
- **Members (1):** insurance_products:prod-mht_heat_2024. Cohort hash `a707ea6704861031`.

## K-199: insurance_products → Discontinued (1)

- **Rule:** the record's `status` field holds "product version prod-iraq_wfp_2025 status="ended"" → `CS-C-000218`. Classifier reason: exact controlled value
- **Target:** Discontinued (`CS-C-000218`, facet T15): Ended or replaced. Includes: Closed, cancelled or superseded.. Excludes: Paused..
- **Examples:** WFP / Asia Gate drought-and-heat pilot
- **Near misses (other values of the same field, sent elsewhere):** product version prod-jpal-gig-heat status="proposed" goes to CS-C-000209 (Concept), not here; product version prod-homenet-th-2026 status="pilot" goes to CS-C-000213 (Pilot), not here; product version prod-aidmi-smallbiz-heat-2026 status="pilot" goes to CS-C-000213 (Pilot), not here
- **Negative controls held back:** none
- **What approval means:** The record's own status field reads "product version prod-iraq_wfp_2025 status="ended"", which the lookup maps to Discontinued. The tag describes what the record is about; it does not report delivery, effectiveness or measured outcomes.
- **Members (1):** insurance_products:prod-iraq_wfp_2025. Cohort hash `3226b87671e8b8d7`.

## K-200: insurance_products → Discontinued (1)

- **Rule:** the record's `status` field holds "product version prod-sl_nndis status="ended"" → `CS-C-000218`. Classifier reason: exact controlled value
- **Target:** Discontinued (`CS-C-000218`, facet T15): Ended or replaced. Includes: Closed, cancelled or superseded.. Excludes: Paused..
- **Examples:** Sri Lanka historical National Natural Disaster Insurance Scheme
- **Near misses (other values of the same field, sent elsewhere):** product version prod-jpal-gig-heat status="proposed" goes to CS-C-000209 (Concept), not here; product version prod-homenet-th-2026 status="pilot" goes to CS-C-000213 (Pilot), not here; product version prod-aidmi-smallbiz-heat-2026 status="pilot" goes to CS-C-000213 (Pilot), not here
- **Negative controls held back:** none
- **What approval means:** The record's own status field reads "product version prod-sl_nndis status="ended"", which the lookup maps to Discontinued. The tag describes what the record is about; it does not report delivery, effectiveness or measured outcomes.
- **Members (1):** insurance_products:prod-sl_nndis. Cohort hash `4a3c5b24675cd6cd`.

## K-201: insurance_products → Discontinued (1)

- **Rule:** the record's `status` field holds "product version prod-ph_parametric_pilot status="ended"" → `CS-C-000218`. Classifier reason: exact controlled value
- **Target:** Discontinued (`CS-C-000218`, facet T15): Ended or replaced. Includes: Closed, cancelled or superseded.. Excludes: Paused..
- **Examples:** Philippines sovereign/provincial parametric pilot, 2017–19
- **Near misses (other values of the same field, sent elsewhere):** product version prod-jpal-gig-heat status="proposed" goes to CS-C-000209 (Concept), not here; product version prod-homenet-th-2026 status="pilot" goes to CS-C-000213 (Pilot), not here; product version prod-aidmi-smallbiz-heat-2026 status="pilot" goes to CS-C-000213 (Pilot), not here
- **Negative controls held back:** none
- **What approval means:** The record's own status field reads "product version prod-ph_parametric_pilot status="ended"", which the lookup maps to Discontinued. The tag describes what the record is about; it does not report delivery, effectiveness or measured outcomes.
- **Members (1):** insurance_products:prod-ph_parametric_pilot. Cohort hash `0abda8dcd4661475`.

## K-202: insurance_products → Discontinued (1)

- **Rule:** the record's `status` field holds "product version prod-ph_catbond2019 status="ended"" → `CS-C-000218`. Classifier reason: exact controlled value
- **Target:** Discontinued (`CS-C-000218`, facet T15): Ended or replaced. Includes: Closed, cancelled or superseded.. Excludes: Paused..
- **Examples:** Philippines World Bank catastrophe bond, 2019–22
- **Near misses (other values of the same field, sent elsewhere):** product version prod-jpal-gig-heat status="proposed" goes to CS-C-000209 (Concept), not here; product version prod-homenet-th-2026 status="pilot" goes to CS-C-000213 (Pilot), not here; product version prod-aidmi-smallbiz-heat-2026 status="pilot" goes to CS-C-000213 (Pilot), not here
- **Negative controls held back:** none
- **What approval means:** The record's own status field reads "product version prod-ph_catbond2019 status="ended"", which the lookup maps to Discontinued. The tag describes what the record is about; it does not report delivery, effectiveness or measured outcomes.
- **Members (1):** insurance_products:prod-ph_catbond2019. Cohort hash `233b88247aadb6d5`.

## K-203: insurance_products → Discontinued (1)

- **Rule:** the record's `status` field holds "product version prod-mht-heat-2026 status="ended"" → `CS-C-000218`. Classifier reason: exact controlled value
- **Target:** Discontinued (`CS-C-000218`, facet T15): Ended or replaced. Includes: Closed, cancelled or superseded.. Excludes: Paused..
- **Examples:** Mahila Housing Trust parametric heat insurance, 2026 season (Delhi and Faridabad)
- **Near misses (other values of the same field, sent elsewhere):** product version prod-jpal-gig-heat status="proposed" goes to CS-C-000209 (Concept), not here; product version prod-homenet-th-2026 status="pilot" goes to CS-C-000213 (Pilot), not here; product version prod-aidmi-smallbiz-heat-2026 status="pilot" goes to CS-C-000213 (Pilot), not here
- **Negative controls held back:** none
- **What approval means:** The record's own status field reads "product version prod-mht-heat-2026 status="ended"", which the lookup maps to Discontinued. The tag describes what the record is about; it does not report delivery, effectiveness or measured outcomes.
- **Members (1):** insurance_products:prod-mht-heat-2026. Cohort hash `8db79ff5840b6ce3`.

## K-204: insurance_products → Discontinued (1)

- **Rule:** the record's `status` field holds "product version prod-vimosewa-rain-2024 status="ended"" → `CS-C-000218`. Classifier reason: exact controlled value
- **Target:** Discontinued (`CS-C-000218`, facet T15): Ended or replaced. Includes: Closed, cancelled or superseded.. Excludes: Paused..
- **Examples:** VimoSEWA parametric heavy rain insurance, 2024 pilot
- **Near misses (other values of the same field, sent elsewhere):** product version prod-jpal-gig-heat status="proposed" goes to CS-C-000209 (Concept), not here; product version prod-homenet-th-2026 status="pilot" goes to CS-C-000213 (Pilot), not here; product version prod-aidmi-smallbiz-heat-2026 status="pilot" goes to CS-C-000213 (Pilot), not here
- **Negative controls held back:** none
- **What approval means:** The record's own status field reads "product version prod-vimosewa-rain-2024 status="ended"", which the lookup maps to Discontinued. The tag describes what the record is about; it does not report delivery, effectiveness or measured outcomes.
- **Members (1):** insurance_products:prod-vimosewa-rain-2024. Cohort hash `9576ea36fbf28508`.

## K-205: insurance_products → Discontinued (1)

- **Rule:** the record's `status` field holds "product version prod-esewa-heat-2025 status="ended"" → `CS-C-000218`. Classifier reason: exact controlled value
- **Target:** Discontinued (`CS-C-000218`, facet T15): Ended or replaced. Includes: Closed, cancelled or superseded.. Excludes: Paused..
- **Examples:** eSewa Care Heat Protection Plan
- **Near misses (other values of the same field, sent elsewhere):** product version prod-jpal-gig-heat status="proposed" goes to CS-C-000209 (Concept), not here; product version prod-homenet-th-2026 status="pilot" goes to CS-C-000213 (Pilot), not here; product version prod-aidmi-smallbiz-heat-2026 status="pilot" goes to CS-C-000213 (Pilot), not here
- **Negative controls held back:** none
- **What approval means:** The record's own status field reads "product version prod-esewa-heat-2025 status="ended"", which the lookup maps to Discontinued. The tag describes what the record is about; it does not report delivery, effectiveness or measured outcomes.
- **Members (1):** insurance_products:prod-esewa-heat-2025. Cohort hash `212bfa19052bc9e2`.

## K-206: levers → Children (1)

- **Rule:** the record's `id` field holds "children" or "childwater" → `CS-C-000044`. Classifier reason: drinking water for young children
- **Target:** Children (`CS-C-000044`, facet T04): Newborns, infants and children. Includes: Under-18s, or the age range a source states.. Excludes: Students over 18..
- **Examples:** Safe water and rehydration for young children
- **Near misses (other values of the same field, sent elsewhere):** animalcool goes to CS-C-000080 (Livestock and fishery loss), not here; greencity goes to CS-C-000110 (Urban trees and green cover), not here; coolbydesign goes to CS-C-000111 (Built-environment measure), not here
- **Negative controls held back:** none
- **What approval means:** The record's own id field reads "children" and "childwater", which the lookup maps to Children. The tag describes what the record is about; it does not report delivery, effectiveness or measured outcomes.
- **Members (1):** levers:childwater. Cohort hash `07e9c5991d3bafe7`.

## K-207: levers → Livestock and fishery loss (1)

- **Rule:** the record's `id` field holds "animalcool" → `CS-C-000080`. Classifier reason: the codebook cites this record (data/core/LEVERS.json, id=animalcool)
- **Target:** Livestock and fishery loss (`CS-C-000080`, facet T06): Animals and fish harmed by heat: lower milk, deaths, lower catch. Includes: Animals or fish are harmed.. Excludes: Crops..
- **Examples:** Shade, water and cooling for animals
- **Near misses (other values of the same field, sent elsewhere):** children \| childwater goes to CS-C-000044 (Children), not here; greencity goes to CS-C-000110 (Urban trees and green cover), not here; coolbydesign goes to CS-C-000111 (Built-environment measure), not here
- **Negative controls held back:** none
- **What approval means:** The record's own id field reads "animalcool", which the lookup maps to Livestock and fishery loss. The tag describes what the record is about; it does not report delivery, effectiveness or measured outcomes.
- **Members (1):** levers:animalcool. Cohort hash `5a3025b0f32b3cb4`.

## K-208: levers → Urban trees and green cover (1)

- **Rule:** the record's `id` field holds "greencity" → `CS-C-000110`. Classifier reason: exact controlled value
- **Target:** Urban trees and green cover (`CS-C-000110`, facet T09): Trees, parks and planted areas in towns. Includes: Planting or protecting green cover.. Excludes: Farm trees (agroforestry, related)..
- **Examples:** Green, cool cities
- **Near misses (other values of the same field, sent elsewhere):** children \| childwater goes to CS-C-000044 (Children), not here; animalcool goes to CS-C-000080 (Livestock and fishery loss), not here; coolbydesign goes to CS-C-000111 (Built-environment measure), not here
- **Negative controls held back:** none
- **What approval means:** The record's own id field reads "greencity", which the lookup maps to Urban trees and green cover. The tag describes what the record is about; it does not report delivery, effectiveness or measured outcomes.
- **Members (1):** levers:greencity. Cohort hash `cbb61104ab0c39a6`.

## K-209: levers → Built-environment measure (1)

- **Rule:** the record's `id` field holds "coolbydesign" → `CS-C-000111`. Classifier reason: exact controlled value
- **Target:** Built-environment measure (`CS-C-000111`, facet T09): Changes to buildings, roofs, streets and public spaces. Includes: Physical design or retrofit.. Excludes: Equipment you plug in..
- **Examples:** Cool by design
- **Near misses (other values of the same field, sent elsewhere):** children \| childwater goes to CS-C-000044 (Children), not here; animalcool goes to CS-C-000080 (Livestock and fishery loss), not here; greencity goes to CS-C-000110 (Urban trees and green cover), not here
- **Negative controls held back:** none
- **What approval means:** The record's own id field reads "coolbydesign", which the lookup maps to Built-environment measure. The tag describes what the record is about; it does not report delivery, effectiveness or measured outcomes.
- **Members (1):** levers:coolbydesign. Cohort hash `de9151b8bf894a41`.

## K-210: levers → Air conditioning and mechanical cooling (1)

- **Rule:** the record's `id` field holds "efficientac" → `CS-C-000117`. Classifier reason: the codebook cites this record (data/core/LEVERS.json, id=efficientac)
- **Target:** Air conditioning and mechanical cooling (`CS-C-000117`, facet T09): Compressor-based cooling that removes heat from indoor air. Includes: Air conditioners, chillers, heat pumps in cooling mode.. Excludes: Fans; evaporative coolers..
- **Examples:** Efficient air conditioners within reach
- **Near misses (other values of the same field, sent elsewhere):** children \| childwater goes to CS-C-000044 (Children), not here; animalcool goes to CS-C-000080 (Livestock and fishery loss), not here; greencity goes to CS-C-000110 (Urban trees and green cover), not here
- **Negative controls held back:** none
- **What approval means:** The record's own id field reads "efficientac", which the lookup maps to Air conditioning and mechanical cooling. The tag describes what the record is about; it does not report delivery, effectiveness or measured outcomes.
- **Members (1):** levers:efficientac. Cohort hash `ade77d3d07eb8760`.

## K-211: levers → Cooling place (1)

- **Rule:** the record's `id` field holds "coolingcentres" → `CS-C-000124`. Classifier reason: exact controlled value
- **Target:** Cooling place (`CS-C-000124`, facet T09): A space opened for people to rest out of the heat, by day or night. Includes: A designated cool space.. Excludes: Someone's own cooled home..
- **Examples:** Cooling centres and check-ins
- **Near misses (other values of the same field, sent elsewhere):** children \| childwater goes to CS-C-000044 (Children), not here; animalcool goes to CS-C-000080 (Livestock and fishery loss), not here; greencity goes to CS-C-000110 (Urban trees and green cover), not here
- **Negative controls held back:** none
- **What approval means:** The record's own id field reads "coolingcentres", which the lookup maps to Cooling place. The tag describes what the record is about; it does not report delivery, effectiveness or measured outcomes.
- **Members (1):** levers:coolingcentres. Cohort hash `12ccc6476846c866`.

## K-212: levers → Drinking water provision (1)

- **Rule:** the record's `id` field holds "childwater" → `CS-C-000125`. Classifier reason: drinking water for young children
- **Target:** Drinking water provision (`CS-C-000125`, facet T09): Making safe drinking water available where people meet heat. Includes: Water points, kiosks, supply.. Excludes: Water for cooling surfaces (misting)..
- **Examples:** Safe water and rehydration for young children
- **Near misses (other values of the same field, sent elsewhere):** children \| childwater goes to CS-C-000044 (Children), not here; animalcool goes to CS-C-000080 (Livestock and fishery loss), not here; greencity goes to CS-C-000110 (Urban trees and green cover), not here
- **Negative controls held back:** none
- **What approval means:** The record's own id field reads "childwater", which the lookup maps to Drinking water provision. The tag describes what the record is about; it does not report delivery, effectiveness or measured outcomes.
- **Members (1):** levers:childwater. Cohort hash `0c0edf13c69a1c42`.

## K-213: levers → Social protection programme (1)

- **Rule:** the record's `id` field holds "socialprotection" → `CS-C-000127`. Classifier reason: exact controlled value
- **Target:** Social protection programme (`CS-C-000127`, facet T09): A public programme of cash, insurance or services that can protect households through heat. Includes: A named programme type such as pensions, employment guarantees or health insurance.. Excludes: Private insurance products (finance)..
- **Examples:** Social protection floors
- **Near misses (other values of the same field, sent elsewhere):** children \| childwater goes to CS-C-000044 (Children), not here; animalcool goes to CS-C-000080 (Livestock and fishery loss), not here; greencity goes to CS-C-000110 (Urban trees and green cover), not here
- **Negative controls held back:** none
- **What approval means:** The record's own id field reads "socialprotection", which the lookup maps to Social protection programme. The tag describes what the record is about; it does not report delivery, effectiveness or measured outcomes.
- **Members (1):** levers:socialprotection. Cohort hash `0ad8d72dca7f7762`.

## K-214: levers → Building regulation (1)

- **Rule:** the record's `id` field holds "coolhousing" → `CS-C-000129`. Classifier reason: the codebook cites this record (data/core/LEVERS.json, id=coolhousing)
- **Target:** Building regulation (`CS-C-000129`, facet T09): Rules for building design that affect heat, such as roofs, windows and ventilation. Includes: Building codes and bylaws.. Excludes: Workplace rules..
- **Examples:** Cool, affordable housing
- **Near misses (other values of the same field, sent elsewhere):** children \| childwater goes to CS-C-000044 (Children), not here; animalcool goes to CS-C-000080 (Livestock and fishery loss), not here; greencity goes to CS-C-000110 (Urban trees and green cover), not here
- **Negative controls held back:** none
- **What approval means:** The record's own id field reads "coolhousing", which the lookup maps to Building regulation. The tag describes what the record is about; it does not report delivery, effectiveness or measured outcomes.
- **Members (1):** levers:coolhousing. Cohort hash `73dff0182e620e3e`.

## K-215: levers → Heat action plan (1)

- **Rule:** the record's `id` field holds "hap" → `CS-C-000131`. Classifier reason: exact controlled value
- **Target:** Heat action plan (`CS-C-000131`, facet T09): A plan that sets out who does what before, during and after heat. A plan is an instrument; adoption is not proof of delivery. Includes: A heat action or management plan.. Excludes: A single warning; a budget..
- **Examples:** Heat action plans
- **Near misses (other values of the same field, sent elsewhere):** children \| childwater goes to CS-C-000044 (Children), not here; animalcool goes to CS-C-000080 (Livestock and fishery loss), not here; greencity goes to CS-C-000110 (Urban trees and green cover), not here
- **Negative controls held back:** none
- **What approval means:** The record's own id field reads "hap", which the lookup maps to Heat action plan. The tag describes what the record is about; it does not report delivery, effectiveness or measured outcomes.
- **Members (1):** levers:hap. Cohort hash `7a0439a9424ddb3a`.

## K-216: levers → Anticipatory action (1)

- **Rule:** the record's `id` field holds "anticipatory" or "anticipatory action" → `CS-C-000136`. Classifier reason: exact controlled value
- **Target:** Anticipatory action (`CS-C-000136`, facet T10): Action taken after a forecast and before the heat arrives or harm peaks. Includes: Action released by a forecast trigger.. Excludes: Action after harm..
- **Examples:** Anticipatory action
- **Near misses (other values of the same field, sent elsewhere):** children \| childwater goes to CS-C-000044 (Children), not here; animalcool goes to CS-C-000080 (Livestock and fishery loss), not here; greencity goes to CS-C-000110 (Urban trees and green cover), not here
- **Negative controls held back:** none
- **What approval means:** The record's own id field reads "anticipatory" and "anticipatory action", which the lookup maps to Anticipatory action. The tag describes what the record is about; it does not report delivery, effectiveness or measured outcomes.
- **Members (1):** levers:anticipatory. Cohort hash `70fb15805d6e11e4`.

## K-217: levers → Overnight recovery (1)

- **Rule:** the record's `id` field holds "coolnights" → `CS-C-000138`. Classifier reason: the codebook cites this record (data/core/LEVERS.json, id=coolnights)
- **Target:** Overnight recovery (`CS-C-000138`, facet T10): The hours of night when bodies and buildings can cool, and actions that help them do so. Includes: Night-time recovery is the focus.. Excludes: Daytime action..
- **Examples:** Cool nights and support
- **Near misses (other values of the same field, sent elsewhere):** children \| childwater goes to CS-C-000044 (Children), not here; animalcool goes to CS-C-000080 (Livestock and fishery loss), not here; greencity goes to CS-C-000110 (Urban trees and green cover), not here
- **Negative controls held back:** none
- **What approval means:** The record's own id field reads "coolnights", which the lookup maps to Overnight recovery. The tag describes what the record is about; it does not report delivery, effectiveness or measured outcomes.
- **Members (1):** levers:coolnights. Cohort hash `5932a3b7cf2bd6f7`.

## K-218: levers → Public budget (1)

- **Rule:** the record's `id` field holds "heatbudget" → `CS-C-000164`. Classifier reason: exact controlled value
- **Target:** Public budget (`CS-C-000164`, facet T12): Money from government budgets at any level. Includes: Appropriated public funds.. Excludes: Loans to government (record both: source public, instrument loan where relevant)..
- **Examples:** Dedicated heat budgets
- **Near misses (other values of the same field, sent elsewhere):** children \| childwater goes to CS-C-000044 (Children), not here; animalcool goes to CS-C-000080 (Livestock and fishery loss), not here; greencity goes to CS-C-000110 (Urban trees and green cover), not here
- **Negative controls held back:** none
- **What approval means:** The record's own id field reads "heatbudget", which the lookup maps to Public budget. The tag describes what the record is about; it does not report delivery, effectiveness or measured outcomes.
- **Members (1):** levers:heatbudget. Cohort hash `972ee62954cba889`.

## K-219: levers → Affordable access to cooling (1)

- **Rule:** the record's `id` field holds "affordable cooling" or "affordablecool" → `CS-C-000205`. Classifier reason: exact controlled value
- **Target:** Affordable access to cooling (`CS-C-000205`, facet T14): People can reach and pay for cooling that works for them. Includes: Access and affordability of cooling.. Excludes: Sales of cooling devices..
- **Examples:** Affordable cooling for the poorest
- **Near misses (other values of the same field, sent elsewhere):** children \| childwater goes to CS-C-000044 (Children), not here; animalcool goes to CS-C-000080 (Livestock and fishery loss), not here; greencity goes to CS-C-000110 (Urban trees and green cover), not here
- **Negative controls held back:** none
- **What approval means:** The record's own id field reads "affordable cooling" and "affordablecool", which the lookup maps to Affordable access to cooling. The tag describes what the record is about; it does not report delivery, effectiveness or measured outcomes.
- **Members (1):** levers:affordablecool. Cohort hash `1b43d7031a27c074`.

## K-220: levers → Heat-tolerant crop variety (1)

- **Rule:** the record's `id` field holds "heatseed" → `CS-C-000232`. Classifier reason: the codebook cites this record (data/core/LEVERS.json, id=heatseed)
- **Target:** Heat-tolerant crop variety (`CS-C-000232`, facet T09): Seeds bred or selected to yield under higher temperatures. Includes: Variety choice for heat.. Excludes: Changing sowing dates (a farm practice, related)..
- **Examples:** Heat-tolerant seed that farmers can get and want
- **Near misses (other values of the same field, sent elsewhere):** children \| childwater goes to CS-C-000044 (Children), not here; animalcool goes to CS-C-000080 (Livestock and fishery loss), not here; greencity goes to CS-C-000110 (Urban trees and green cover), not here
- **Negative controls held back:** none
- **What approval means:** The record's own id field reads "heatseed", which the lookup maps to Heat-tolerant crop variety. The tag describes what the record is about; it does not report delivery, effectiveness or measured outcomes.
- **Members (1):** levers:heatseed. Cohort hash `a08a383299ea0fd7`.

## K-221: levers → Farm-gate cold storage (1)

- **Rule:** the record's `id` field holds "farmgatecold" → `CS-C-000233`. Classifier reason: the codebook cites this record (data/core/LEVERS.json, id=farmgatecold)
- **Target:** Farm-gate cold storage (`CS-C-000233`, facet T09): Cooling and storage near the farm that keeps produce from spoiling in heat, so it need not be sold at once. Includes: Packhouses, cold rooms, evaporative chambers near farms.. Excludes: Urban retail refrigeration..
- **Examples:** Shared cold rooms and storage at the farm gate
- **Near misses (other values of the same field, sent elsewhere):** children \| childwater goes to CS-C-000044 (Children), not here; animalcool goes to CS-C-000080 (Livestock and fishery loss), not here; greencity goes to CS-C-000110 (Urban trees and green cover), not here
- **Negative controls held back:** none
- **What approval means:** The record's own id field reads "farmgatecold", which the lookup maps to Farm-gate cold storage. The tag describes what the record is about; it does not report delivery, effectiveness or measured outcomes.
- **Members (1):** levers:farmgatecold. Cohort hash `e4b2c4a61b00056d`.

## K-222: levers → Livestock heat measure (1)

- **Rule:** the record's `id` field holds "animalcool" → `CS-C-000234`. Classifier reason: the codebook cites this record (data/core/LEVERS.json, id=animalcool)
- **Target:** Livestock heat measure (`CS-C-000234`, facet T09): Shade, water, ventilation and feeding changes that reduce heat stress in animals. Includes: Measures for animals.. Excludes: Measures for farm workers..
- **Examples:** Shade, water and cooling for animals
- **Near misses (other values of the same field, sent elsewhere):** children \| childwater goes to CS-C-000044 (Children), not here; animalcool goes to CS-C-000080 (Livestock and fishery loss), not here; greencity goes to CS-C-000110 (Urban trees and green cover), not here
- **Negative controls held back:** none
- **What approval means:** The record's own id field reads "animalcool", which the lookup maps to Livestock heat measure. The tag describes what the record is about; it does not report delivery, effectiveness or measured outcomes.
- **Members (1):** levers:animalcool. Cohort hash `1f0b92a103395218`.

## K-223: levers → Long-term risk reduction (4)

- **Rule:** the record's `when` field holds "decade" → `CS-C-000133`. Classifier reason: exact controlled value
- **Target:** Long-term risk reduction (`CS-C-000133`, facet T10): Action over years that lowers heat risk, such as greening, building codes and housing. Includes: Lasting changes over years.. Excludes: Seasonal preparation..
- **Examples:** Cool by design; Cool, affordable housing; Power that doesn’t need water
- **Near misses (other values of the same field, sent elsewhere):** none in this field
- **Negative controls held back:** none
- **What approval means:** The record's own when field reads "decade", which the lookup maps to Long-term risk reduction. The tag describes what the record is about; it does not report delivery, effectiveness or measured outcomes.
- **Members (4):** levers:coolbydesign, levers:coolhousing, levers:drypower, levers:emissions. Cohort hash `7d3611b409df63fd`.

## K-224: levers → Long-term risk reduction (23)

- **Rule:** the record's `when` field holds "years" → `CS-C-000133`. Classifier reason: exact controlled value
- **Target:** Long-term risk reduction (`CS-C-000133`, facet T10): Action over years that lowers heat risk, such as greening, building codes and housing. Includes: Lasting changes over years.. Excludes: Seasonal preparation..
- **Examples:** Affordable cooling for the poorest; Anticipatory action; Cut black carbon
- **Near misses (other values of the same field, sent elsewhere):** none in this field
- **Negative controls held back:** none
- **What approval means:** The record's own when field reads "years", which the lookup maps to Long-term risk reduction. The tag describes what the record is about; it does not report delivery, effectiveness or measured outcomes.
- **Members (23):** levers:affordablecool, levers:anticipatory, levers:blackcarbon, levers:cleancool, levers:countdeaths, levers:efficientac, and 17 more in cohort-members.csv. Cohort hash `14723e901e26465b`.

## K-225: lk_claims → Field measurement and observation (36)

- **Rule:** the record's `status` field holds "observed" → `CS-C-000187`. Classifier reason: exact controlled value
- **Target:** Field measurement and observation (`CS-C-000187`, facet T13): Measurements or observations taken on the ground in the setting. Includes: Sensors, loggers, site observation.. Excludes: Models..
- **Examples:** c-bottle-practice; c-bottle-wait; c-brick-home
- **Near misses (other values of the same field, sent elsewhere):** modelled goes to CS-C-000188 (Simulation modelling), not here
- **Negative controls held back:** none
- **What approval means:** The record's own status field reads "observed", which the lookup maps to Field measurement and observation. The tag describes what the record is about; it does not report delivery, effectiveness or measured outcomes.
- **Members (36):** lk_claims:c-bottle-practice, lk_claims:c-bottle-wait, lk_claims:c-brick-home, lk_claims:c-brick-rest, lk_claims:c-cane-nobreaks, lk_claims:c-cane-site, and 30 more in cohort-members.csv. Cohort hash `70cc4c569fc4001e`.

## K-226: lk_claims → Field measurement and observation (32)

- **Rule:** the record's `status` field holds "measured" → `CS-C-000187`. Classifier reason: exact controlled value
- **Target:** Field measurement and observation (`CS-C-000187`, facet T13): Measurements or observations taken on the ground in the setting. Includes: Sensors, loggers, site observation.. Excludes: Models..
- **Examples:** c-airwell-measured; c-bs-milk; c-bugis-features
- **Near misses (other values of the same field, sent elsewhere):** modelled goes to CS-C-000188 (Simulation modelling), not here
- **Negative controls held back:** none
- **What approval means:** The record's own status field reads "measured", which the lookup maps to Field measurement and observation. The tag describes what the record is about; it does not report delivery, effectiveness or measured outcomes.
- **Members (32):** lk_claims:c-airwell-measured, lk_claims:c-bs-milk, lk_claims:c-bugis-features, lk_claims:c-bugis-site, lk_claims:c-chak-shade, lk_claims:c-chak-trees, and 26 more in cohort-members.csv. Cohort hash `e3495a8cd62f3d73`.

## K-227: lk_claims → Simulation modelling (10)

- **Rule:** the record's `status` field holds "modelled" → `CS-C-000188`. Classifier reason: exact controlled value
- **Target:** Simulation modelling (`CS-C-000188`, facet T13): Estimating conditions with a physical model rather than measuring them. Includes: Climate, building or microclimate models.. Excludes: Measurements; economic models..
- **Examples:** c-inj-factors; c-joglo-method; c-joglo-result
- **Near misses (other values of the same field, sent elsewhere):** observed goes to CS-C-000187 (Field measurement and observation), not here; measured goes to CS-C-000187 (Field measurement and observation), not here
- **Negative controls held back:** none
- **What approval means:** The record's own status field reads "modelled", which the lookup maps to Simulation modelling. The tag describes what the record is about; it does not report delivery, effectiveness or measured outcomes.
- **Members (10):** lk_claims:c-inj-factors, lk_claims:c-joglo-method, lk_claims:c-joglo-result, lk_claims:c-kubo-model, lk_claims:c-meat-kol, lk_claims:c-np-women, and 4 more in cohort-members.csv. Cohort hash `6ca8edbef5f12bdd`.

## K-228: lk_practices → Humid climate (44)

- **Rule:** the record's `climates` field holds "hot-humid" → `CS-C-000221`. Classifier reason: exact controlled value
- **Target:** Humid climate (`CS-C-000221`, facet T16): A climate where heat usually comes with high humidity. Includes: As a cited climate class or source statement.. Excludes: A humid day in a dry climate..
- **Examples:** Air wells in terraced houses; Openings, eaves and stilts of the bahay kubo; Resting in tree shade at West Bengal brickfields, and who gets to rest after work
- **Near misses (other values of the same field, sent elsewhere):** hot-dry goes to CS-C-000222 (Dry climate), not here
- **Negative controls held back:** none
- **What approval means:** The record's own climates field reads "hot-humid", which the lookup maps to Humid climate. The tag describes what the record is about; it does not report delivery, effectiveness or measured outcomes.
- **Members (44):** lk_practices:air-well-terrace, lk_practices:bahay-kubo-strategies, lk_practices:brickfield-rest, lk_practices:bugis-raised-houses, lk_practices:central-vn-heat-info, lk_practices:colombo-lightwells-privacy, and 38 more in cohort-members.csv. Cohort hash `4058ddfc0c9fcf42`.

## K-229: lk_practices → Dry climate (36)

- **Rule:** the record's `climates` field holds "hot-dry" → `CS-C-000222`. Classifier reason: exact controlled value
- **Target:** Dry climate (`CS-C-000222`, facet T16): An arid or semi-arid climate where heat is usually dry. Includes: As a cited climate class or source statement.. Excludes: A dry spell in a humid climate..
- **Examples:** Banco earth roofs in rural Burkina Faso, and the move to metal sheets; Water-rich traditional food, airy cloth and shade breaks among farmers in northern Ghana; Hosing and sprinkling dairy buffaloes in Punjab's summers, as wallowing ponds disappear
- **Near misses (other values of the same field, sent elsewhere):** hot-humid goes to CS-C-000221 (Humid climate), not here
- **Negative controls held back:** none
- **What approval means:** The record's own climates field reads "hot-dry", which the lookup maps to Dry climate. The tag describes what the record is about; it does not report delivery, effectiveness or measured outcomes.
- **Members (36):** lk_practices:banco-roofs-burkina, lk_practices:bawku-food-cloth, lk_practices:buffalo-sprinkling, lk_practices:chalivendram, lk_practices:cooking-timing, lk_practices:cool-roof-views-africa, and 30 more in cohort-members.csv. Cohort hash `b72ffd142502913e`.

## K-230: lk_practices → Hot night (4)

- **Rule:** the record's `heat_type` field holds "hot-nights" → `CS-C-000003`. Classifier reason: exact controlled value
- **Target:** Hot night (`CS-C-000003`, facet T01): A night when the air does not cool enough for bodies and rooms to recover from the day's heat. Includes: The concern is warm night-time conditions as an exposure.. Excludes: The night minimum temperature as a number (a measure, T02)..
- **Examples:** Summer nights on rooftops and lawns, and tree shade by day, in Faisalabad's low-income neighbourhoods; Wetting floors with water or mud in a Delhi resettlement colony; Fans and hot nights indoors in Makassar's informal settlements
- **Near misses (other values of the same field, sent elsewhere):** humid goes to CS-C-000004 (Humid heat), not here; coastal-humid goes to CS-C-000004 (Humid heat), not here; dry goes to CS-C-000005 (Dry heat), not here
- **Negative controls held back:** none
- **What approval means:** The record's own heat_type field reads "hot-nights", which the lookup maps to Hot night. The tag describes what the record is about; it does not report delivery, effectiveness or measured outcomes.
- **Members (4):** lk_practices:faisalabad-rooftop-nights, lk_practices:floor-wetting, lk_practices:makassar-fans-nights, lk_practices:sleeping-cool. Cohort hash `88c81629791f031f`.

## K-231: lk_practices → Humid heat (49)

- **Rule:** the record's `heat_type` field holds "humid" → `CS-C-000004`. Classifier reason: exact controlled value
- **Target:** Humid heat (`CS-C-000004`, facet T01): Heat combined with high humidity, which limits how well sweat can cool the body. Includes: Humidity is part of why the heat is dangerous.. Excludes: Dry heat; a humidity reading on its own..
- **Examples:** Air wells in terraced houses; Openings, eaves and stilts of the bahay kubo; Resting in tree shade at West Bengal brickfields, and who gets to rest after work
- **Near misses (other values of the same field, sent elsewhere):** hot-nights goes to CS-C-000003 (Hot night), not here; dry goes to CS-C-000005 (Dry heat), not here; coastal-humid goes to CS-C-000223 (Coastal setting), not here
- **Negative controls held back:** none
- **What approval means:** The record's own heat_type field reads "humid", which the lookup maps to Humid heat. The tag describes what the record is about; it does not report delivery, effectiveness or measured outcomes.
- **Members (49):** lk_practices:air-well-terrace, lk_practices:bahay-kubo-strategies, lk_practices:brickfield-rest, lk_practices:bugis-raised-houses, lk_practices:central-vn-heat-info, lk_practices:colombo-lightwells-privacy, and 43 more in cohort-members.csv. Cohort hash `b5e8e3155e54498a`.

## K-232: lk_practices → Humid heat (4)

- **Rule:** the record's `heat_type` field holds "coastal-humid" → `CS-C-000004`. Classifier reason: humid heat on a coast: both are named by the value
- **Target:** Humid heat (`CS-C-000004`, facet T01): Heat combined with high humidity, which limits how well sweat can cool the body. Includes: Humidity is part of why the heat is dangerous.. Excludes: Dry heat; a humidity reading on its own..
- **Examples:** Trees shading tin-roofed homes in coastal Chakaria; Tree shade, airflow and water for mothers and newborns in coastal Kilifi; Drinking more water and bathing in ponds through Satkhira's summers, as ponds dry and salinity spreads
- **Near misses (other values of the same field, sent elsewhere):** hot-nights goes to CS-C-000003 (Hot night), not here; dry goes to CS-C-000005 (Dry heat), not here; coastal-humid goes to CS-C-000223 (Coastal setting), not here
- **Negative controls held back:** none
- **What approval means:** The record's own heat_type field reads "coastal-humid", which the lookup maps to Humid heat. The tag describes what the record is about; it does not report delivery, effectiveness or measured outcomes.
- **Members (4):** lk_practices:homestead-shade-chakaria, lk_practices:kilifi-mothers-shade, lk_practices:satkhira-water-summer, lk_practices:sumba-site-pace. Cohort hash `c4cab33b53e130ef`.

## K-233: lk_practices → Dry heat (40)

- **Rule:** the record's `heat_type` field holds "dry" → `CS-C-000005`. Classifier reason: exact controlled value
- **Target:** Dry heat (`CS-C-000005`, facet T01): Very high air temperature with low humidity, where hot air and sun are the main load on the body. Includes: Temperature, sun and hot wind dominate; humidity is low.. Excludes: Humid heat; drought itself (a water shortage)..
- **Examples:** Banco earth roofs in rural Burkina Faso, and the move to metal sheets; Water-rich traditional food, airy cloth and shade breaks among farmers in northern Ghana; Hosing and sprinkling dairy buffaloes in Punjab's summers, as wallowing ponds disappear
- **Near misses (other values of the same field, sent elsewhere):** hot-nights goes to CS-C-000003 (Hot night), not here; humid goes to CS-C-000004 (Humid heat), not here; coastal-humid goes to CS-C-000004 (Humid heat), not here
- **Negative controls held back:** none
- **What approval means:** The record's own heat_type field reads "dry", which the lookup maps to Dry heat. The tag describes what the record is about; it does not report delivery, effectiveness or measured outcomes.
- **Members (40):** lk_practices:banco-roofs-burkina, lk_practices:bawku-food-cloth, lk_practices:buffalo-sprinkling, lk_practices:chalivendram, lk_practices:cooking-timing, lk_practices:cool-roof-views-africa, and 34 more in cohort-members.csv. Cohort hash `9852218733f9e181`.

## K-234: lk_practices → Coastal setting (4)

- **Rule:** the record's `heat_type` field holds "coastal-humid" → `CS-C-000223`. Classifier reason: humid heat on a coast: both are named by the value
- **Target:** Coastal setting (`CS-C-000223`, facet T16): A place on or near a coast, as a source states. Includes: Coastal location.. Excludes: River delta inland..
- **Examples:** Trees shading tin-roofed homes in coastal Chakaria; Tree shade, airflow and water for mothers and newborns in coastal Kilifi; Drinking more water and bathing in ponds through Satkhira's summers, as ponds dry and salinity spreads
- **Near misses (other values of the same field, sent elsewhere):** hot-nights goes to CS-C-000003 (Hot night), not here; humid goes to CS-C-000004 (Humid heat), not here; coastal-humid goes to CS-C-000004 (Humid heat), not here
- **Negative controls held back:** none
- **What approval means:** The record's own heat_type field reads "coastal-humid", which the lookup maps to Coastal setting. The tag describes what the record is about; it does not report delivery, effectiveness or measured outcomes.
- **Members (4):** lk_practices:homestead-shade-chakaria, lk_practices:kilifi-mothers-shade, lk_practices:satkhira-water-summer, lk_practices:sumba-site-pace. Cohort hash `8ce699530aa14f93`.

## K-235: lk_practices → Dwelling (48)

- **Rule:** the record's `settings` field holds "home" → `CS-C-000030`. Classifier reason: exact controlled value
- **Target:** Dwelling (`CS-C-000030`, facet T03): A home where people sleep, rest and care for others. Includes: Heat inside or around where people live.. Excludes: A home used mainly as a workshop (home-based workplace, also tagged)..
- **Examples:** Air wells in terraced houses; Openings, eaves and stilts of the bahay kubo; Banco earth roofs in rural Burkina Faso, and the move to metal sheets
- **Near misses (other values of the same field, sent elsewhere):** work goes to CS-C-000032 (Workplace), not here; public goes to CS-C-000035 (Street and open public space), not here; neighbourhood \| public goes to CS-C-000035 (Street and open public space), not here
- **Negative controls held back:** none
- **What approval means:** The record's own settings field reads "home", which the lookup maps to Dwelling. The tag describes what the record is about; it does not report delivery, effectiveness or measured outcomes.
- **Members (48):** lk_practices:air-well-terrace, lk_practices:bahay-kubo-strategies, lk_practices:banco-roofs-burkina, lk_practices:bawku-food-cloth, lk_practices:bugis-raised-houses, lk_practices:central-vn-heat-info, and 42 more in cohort-members.csv. Cohort hash `2493ecc6aa8cfecc`.

## K-236: lk_practices → Workplace (27)

- **Rule:** the record's `settings` field holds "work" → `CS-C-000032`. Classifier reason: exact controlled value
- **Target:** Workplace (`CS-C-000032`, facet T03): Any place where people work, paid or unpaid. Includes: Heat met while working.. Excludes: Travel to work (transit)..
- **Examples:** Water-rich traditional food, airy cloth and shade breaks among farmers in northern Ghana; Resting in tree shade at West Bengal brickfields, and who gets to rest after work; Chalivendrams: summer drinking-water booths kept by social organisations
- **Near misses (other values of the same field, sent elsewhere):** home goes to CS-C-000030 (Dwelling), not here; public goes to CS-C-000035 (Street and open public space), not here; neighbourhood \| public goes to CS-C-000035 (Street and open public space), not here
- **Negative controls held back:** none
- **What approval means:** The record's own settings field reads "work", which the lookup maps to Workplace. The tag describes what the record is about; it does not report delivery, effectiveness or measured outcomes.
- **Members (27):** lk_practices:bawku-food-cloth, lk_practices:brickfield-rest, lk_practices:chalivendram, lk_practices:gambia-farm-shade, lk_practices:garment-line-water, lk_practices:injera-bakers-rest, and 21 more in cohort-members.csv. Cohort hash `f44cd6dc5f3b8496`.

## K-237: lk_practices → Street and open public space (14)

- **Rule:** the record's `settings` field holds "public" → `CS-C-000035`. Classifier reason: exact controlled value
- **Target:** Street and open public space (`CS-C-000035`, facet T03): Streets, pavements, squares and parks where people walk, wait or work. Includes: Open public space without a fixed building.. Excludes: A market area with stalls (also tagged market where both apply)..
- **Examples:** Hearing about heat through official channels, social media and local authorities in central Viet Nam; Chalivendrams: summer drinking-water booths kept by social organisations; Water, tree shade and changed class times on a campus in Isabela
- **Near misses (other values of the same field, sent elsewhere):** home goes to CS-C-000030 (Dwelling), not here; work goes to CS-C-000032 (Workplace), not here
- **Negative controls held back:** none
- **What approval means:** The record's own settings field reads "public", which the lookup maps to Street and open public space. The tag describes what the record is about; it does not report delivery, effectiveness or measured outcomes.
- **Members (14):** lk_practices:central-vn-heat-info, lk_practices:chalivendram, lk_practices:isabela-campus, lk_practices:loose-cotton-clothing, lk_practices:matka, lk_practices:neighbour-warnings, and 8 more in cohort-members.csv. Cohort hash `5fafce2967f99cd7`.

## K-238: lk_practices → Street and open public space (1)

- **Rule:** the record's `settings` field holds "neighbourhood" or "public" → `CS-C-000035`. Classifier reason: exact controlled value
- **Target:** Street and open public space (`CS-C-000035`, facet T03): Streets, pavements, squares and parks where people walk, wait or work. Includes: Open public space without a fixed building.. Excludes: A market area with stalls (also tagged market where both apply)..
- **Examples:** Shaded streets and covered walkways
- **Near misses (other values of the same field, sent elsewhere):** home goes to CS-C-000030 (Dwelling), not here; work goes to CS-C-000032 (Workplace), not here
- **Negative controls held back:** none
- **What approval means:** The record's own settings field reads "neighbourhood" and "public", which the lookup maps to Street and open public space. The tag describes what the record is about; it does not report delivery, effectiveness or measured outcomes.
- **Members (1):** lk_practices:street-shade. Cohort hash `8d475809c23ac0c5`.

## K-239: loops → Heat feedback loop (19)

- **Rule:** every record of the loops collection → `CS-C-000092`. Classifier reason: a record in the site's list of vicious cycles
- **Target:** Heat feedback loop (`CS-C-000092`, facet T07): A cycle where heat causes a response that later makes heat or harm worse. A reading of mechanisms, each with sources, not a demonstrated causal chain. Includes: A documented reinforcing cycle.. Excludes: A one-way effect..
- **Examples:** The overwhelmed-clinic loop; The storage gap; The dying-green loop
- **Near misses (other values of the same field, sent elsewhere):** none in this field
- **Negative controls held back:** none
- **What approval means:** Every record in this collection is a kind of Heat feedback loop. The tag says what the record is; it does not report delivery, effectiveness or measured outcomes.
- **Members (19):** loops:clinic, loops:coldgap, loops:deadgreen, loops:displacement, loops:energypoverty, loops:energywater, and 13 more in cohort-members.csv. Cohort hash `853220405ce59633`.

## K-240: loops → Concurrent heat and drought (1)

- **Rule:** the record's `id` field holds "soil" → `CS-C-000006`. Classifier reason: the codebook cites this record (data/core/LOOPS.json, id=soil)
- **Target:** Concurrent heat and drought (`CS-C-000006`, facet T01): Extreme heat that arrives during a water shortage, so each makes the other worse. Includes: Heat and low water availability overlap in time and place.. Excludes: Drought without unusual heat; heat with normal water supply..
- **Examples:** The dry-soil loop
- **Near misses (other values of the same field, sent elsewhere):** energywater goes to CS-C-000011 (Heat during power outage), not here; energypoverty goes to CS-C-000059 (Energy poverty), not here; invisible goes to CS-C-000072 (Heat-related death), not here
- **Negative controls held back:** none
- **What approval means:** The record's own id field reads "soil", which the lookup maps to Concurrent heat and drought. The tag describes what the record is about; it does not report delivery, effectiveness or measured outcomes.
- **Members (1):** loops:soil. Cohort hash `5b6103191f6bc706`.

## K-241: loops → Heat during power outage (1)

- **Rule:** the record's `id` field holds "energywater" → `CS-C-000011`. Classifier reason: the codebook cites this record (data/core/LOOPS.json, id=energywater)
- **Target:** Heat during power outage (`CS-C-000011`, facet T01): Extreme heat at a time when electricity fails, so fans, cooling, water pumps and cold storage stop. Includes: Heat and a loss of power overlap.. Excludes: A power cut in mild weather; low electricity access as a household condition (T05)..
- **Examples:** The energy–water loop
- **Near misses (other values of the same field, sent elsewhere):** soil goes to CS-C-000006 (Concurrent heat and drought), not here; energypoverty goes to CS-C-000059 (Energy poverty), not here; invisible goes to CS-C-000072 (Heat-related death), not here
- **Negative controls held back:** none
- **What approval means:** The record's own id field reads "energywater", which the lookup maps to Heat during power outage. The tag describes what the record is about; it does not report delivery, effectiveness or measured outcomes.
- **Members (1):** loops:energywater. Cohort hash `badc3e4d24fde8c4`.

## K-242: loops → Energy poverty (1)

- **Rule:** the record's `id` field holds "energypoverty" → `CS-C-000059`. Classifier reason: the codebook cites this record (data/core/LOOPS.json, id=energypoverty)
- **Target:** Energy poverty (`CS-C-000059`, facet T05): Too little affordable, reliable energy to run fans, cooling or refrigeration when needed. Includes: Cost or access of household energy limits cooling.. Excludes: A grid-wide outage (T01 compound, T16 context)..
- **Examples:** The energy-poverty trap
- **Near misses (other values of the same field, sent elsewhere):** soil goes to CS-C-000006 (Concurrent heat and drought), not here; energywater goes to CS-C-000011 (Heat during power outage), not here; invisible goes to CS-C-000072 (Heat-related death), not here
- **Negative controls held back:** none
- **What approval means:** The record's own id field reads "energypoverty", which the lookup maps to Energy poverty. The tag describes what the record is about; it does not report delivery, effectiveness or measured outcomes.
- **Members (1):** loops:energypoverty. Cohort hash `39c4d11f78d90750`.

## K-243: loops → Heat-related death (1)

- **Rule:** the record's `id` field holds "invisible" → `CS-C-000072`. Classifier reason: the codebook cites this record (data/core/LOOPS.json, id=invisible)
- **Target:** Heat-related death (`CS-C-000072`, facet T06): Deaths caused or brought forward by heat, including those not recorded as heat deaths. Includes: Mortality linked to heat.. Excludes: Illness without death..
- **Examples:** The invisible-deaths loop
- **Near misses (other values of the same field, sent elsewhere):** soil goes to CS-C-000006 (Concurrent heat and drought), not here; energywater goes to CS-C-000011 (Heat during power outage), not here; energypoverty goes to CS-C-000059 (Energy poverty), not here
- **Negative controls held back:** none
- **What approval means:** The record's own id field reads "invisible", which the lookup maps to Heat-related death. The tag describes what the record is about; it does not report delivery, effectiveness or measured outcomes.
- **Members (1):** loops:invisible. Cohort hash `aafca67aa470c52e`.

## K-244: loops → Sleep disruption (1)

- **Rule:** the record's `id` field holds "sleep" → `CS-C-000074`. Classifier reason: the codebook cites this record (data/core/LOOPS.json, id=sleep)
- **Target:** Sleep disruption (`CS-C-000074`, facet T06): Lost or poor sleep because nights and rooms stay hot. Includes: Sleep is affected.. Excludes: Insomnia unrelated to heat..
- **Examples:** The sleepless-nights loop
- **Near misses (other values of the same field, sent elsewhere):** soil goes to CS-C-000006 (Concurrent heat and drought), not here; energywater goes to CS-C-000011 (Heat during power outage), not here; energypoverty goes to CS-C-000059 (Energy poverty), not here
- **Negative controls held back:** none
- **What approval means:** The record's own id field reads "sleep", which the lookup maps to Sleep disruption. The tag describes what the record is about; it does not report delivery, effectiveness or measured outcomes.
- **Members (1):** loops:sleep. Cohort hash `6bf97ecd0f827bb9`.

## K-245: loops → Learning disruption (1)

- **Rule:** the record's `id` field holds "school" → `CS-C-000077`. Classifier reason: the codebook cites this record (data/core/LOOPS.json, id=school)
- **Target:** Learning disruption (`CS-C-000077`, facet T06): Lost or poorer learning because of heat: closures, absence or classrooms too hot to concentrate. Includes: Education is affected.. Excludes: Closures for other reasons..
- **Examples:** The lost-schooling loop
- **Near misses (other values of the same field, sent elsewhere):** soil goes to CS-C-000006 (Concurrent heat and drought), not here; energywater goes to CS-C-000011 (Heat during power outage), not here; energypoverty goes to CS-C-000059 (Energy poverty), not here
- **Negative controls held back:** none
- **What approval means:** The record's own id field reads "school", which the lookup maps to Learning disruption. The tag describes what the record is about; it does not report delivery, effectiveness or measured outcomes.
- **Members (1):** loops:school. Cohort hash `793233e1b5c379b1`.

## K-246: loops → Heat-related debt (1)

- **Rule:** the record's `id` field holds "debt" → `CS-C-000082`. Classifier reason: the codebook cites this record (data/core/LOOPS.json, id=debt)
- **Target:** Heat-related debt (`CS-C-000082`, facet T06): Borrowing to cover costs or losses caused by heat, such as medical bills or lost harvests. Includes: Debt is taken on because of heat.. Excludes: Debt for unrelated reasons..
- **Examples:** The medical-debt trap
- **Near misses (other values of the same field, sent elsewhere):** soil goes to CS-C-000006 (Concurrent heat and drought), not here; energywater goes to CS-C-000011 (Heat during power outage), not here; energypoverty goes to CS-C-000059 (Energy poverty), not here
- **Negative controls held back:** none
- **What approval means:** The record's own id field reads "debt", which the lookup maps to Heat-related debt. The tag describes what the record is about; it does not report delivery, effectiveness or measured outcomes.
- **Members (1):** loops:debt. Cohort hash `1ca21563438fbdea`.

## K-247: loops → Health services (1)

- **Rule:** the record's `id` field holds "clinic" → `CS-C-000087`. Classifier reason: the codebook cites this record (data/core/LOOPS.json, id=clinic)
- **Target:** Health services (`CS-C-000087`, facet T07): The system of facilities, staff and supplies that care for people. Includes: Health care as a system.. Excludes: A single clinic building (setting)..
- **Examples:** The overwhelmed-clinic loop
- **Near misses (other values of the same field, sent elsewhere):** soil goes to CS-C-000006 (Concurrent heat and drought), not here; energywater goes to CS-C-000011 (Heat during power outage), not here; energypoverty goes to CS-C-000059 (Energy poverty), not here
- **Negative controls held back:** none
- **What approval means:** The record's own id field reads "clinic", which the lookup maps to Health services. The tag describes what the record is about; it does not report delivery, effectiveness or measured outcomes.
- **Members (1):** loops:clinic. Cohort hash `312e7f73b8b5d7bb`.

## K-248: loops → Food system (1)

- **Rule:** the record's `id` field holds "coldgap" → `CS-C-000089`. Classifier reason: the codebook cites this record (data/core/LOOPS.json, id=coldgap)
- **Target:** Food system (`CS-C-000089`, facet T07): Growing, storing, moving and selling food. Includes: Food from field to plate as a system.. Excludes: One farm (setting)..
- **Examples:** The storage gap
- **Near misses (other values of the same field, sent elsewhere):** soil goes to CS-C-000006 (Concurrent heat and drought), not here; energywater goes to CS-C-000011 (Heat during power outage), not here; energypoverty goes to CS-C-000059 (Energy poverty), not here
- **Negative controls held back:** none
- **What approval means:** The record's own id field reads "coldgap", which the lookup maps to Food system. The tag describes what the record is about; it does not report delivery, effectiveness or measured outcomes.
- **Members (1):** loops:coldgap. Cohort hash `89b3cfc94086bfba`.

## K-249: loops → Governance and public finance (1)

- **Rule:** the record's `id` field holds "reactive" → `CS-C-000091`. Classifier reason: the codebook cites this record (data/core/LOOPS.json, id=reactive)
- **Target:** Governance and public finance (`CS-C-000091`, facet T07): How public bodies plan, budget, coordinate and account for heat action. Includes: Institutions, budgets and rules as a system.. Excludes: One named city government (entity)..
- **Examples:** The reactive-spending loop
- **Near misses (other values of the same field, sent elsewhere):** soil goes to CS-C-000006 (Concurrent heat and drought), not here; energywater goes to CS-C-000011 (Heat during power outage), not here; energypoverty goes to CS-C-000059 (Energy poverty), not here
- **Negative controls held back:** none
- **What approval means:** The record's own id field reads "reactive", which the lookup maps to Governance and public finance. The tag describes what the record is about; it does not report delivery, effectiveness or measured outcomes.
- **Members (1):** loops:reactive. Cohort hash `99579945e42e949a`.

## K-250: loops → Cooling demand feedback (1)

- **Rule:** the record's `id` field holds "cooling" or "cooling trap" → `CS-C-000093`. Classifier reason: the codebook cites this record (data/core/LOOPS.json, id=cooling)
- **Target:** Cooling demand feedback (`CS-C-000093`, facet T07): Heat drives demand for cooling; inefficient cooling releases heat and emissions that raise heat further. Includes: The cooling trap cycle.. Excludes: Efficient cooling that breaks it (intervention)..
- **Examples:** The cooling trap
- **Near misses (other values of the same field, sent elsewhere):** soil goes to CS-C-000006 (Concurrent heat and drought), not here; energywater goes to CS-C-000011 (Heat during power outage), not here; energypoverty goes to CS-C-000059 (Energy poverty), not here
- **Negative controls held back:** none
- **What approval means:** The record's own id field reads "cooling" and "cooling trap", which the lookup maps to Cooling demand feedback. The tag describes what the record is about; it does not report delivery, effectiveness or measured outcomes.
- **Members (1):** loops:cooling. Cohort hash `f704020ce4af6b4a`.

## K-251: loops → Heat and debt feedback (1)

- **Rule:** the record's `id` field holds "debt" or "medical-debt trap" → `CS-C-000094`. Classifier reason: the codebook cites this record (data/core/LOOPS.json, id=debt)
- **Target:** Heat and debt feedback (`CS-C-000094`, facet T07): Heat creates costs or losses that are met by borrowing, and repaying leaves less for protection next season. Includes: A debt cycle linked to heat.. Excludes: One loan (consequence)..
- **Examples:** The medical-debt trap
- **Near misses (other values of the same field, sent elsewhere):** soil goes to CS-C-000006 (Concurrent heat and drought), not here; energywater goes to CS-C-000011 (Heat during power outage), not here; energypoverty goes to CS-C-000059 (Energy poverty), not here
- **Negative controls held back:** none
- **What approval means:** The record's own id field reads "debt" and "medical-debt trap", which the lookup maps to Heat and debt feedback. The tag describes what the record is about; it does not report delivery, effectiveness or measured outcomes.
- **Members (1):** loops:debt. Cohort hash `d7696e407ebac0e8`.

## K-252: loops → Heat and debt feedback (1)

- **Rule:** the record's `id` field holds "farm-debt loop" or "farmdebt" → `CS-C-000094`. Classifier reason: the codebook cites this record (data/core/LOOPS.json, id=farmdebt)
- **Target:** Heat and debt feedback (`CS-C-000094`, facet T07): Heat creates costs or losses that are met by borrowing, and repaying leaves less for protection next season. Includes: A debt cycle linked to heat.. Excludes: One loan (consequence)..
- **Examples:** The farm-debt loop
- **Near misses (other values of the same field, sent elsewhere):** soil goes to CS-C-000006 (Concurrent heat and drought), not here; energywater goes to CS-C-000011 (Heat during power outage), not here; energypoverty goes to CS-C-000059 (Energy poverty), not here
- **Negative controls held back:** none
- **What approval means:** The record's own id field reads "farm-debt loop" and "farmdebt", which the lookup maps to Heat and debt feedback. The tag describes what the record is about; it does not report delivery, effectiveness or measured outcomes.
- **Members (1):** loops:farmdebt. Cohort hash `98661ce398304597`.

## K-253: loops → Learning conditions (1)

- **Rule:** the record's `id` field holds "school" → `CS-C-000203`. Classifier reason: the codebook cites this record (data/core/LOOPS.json, id=school)
- **Target:** Learning conditions (`CS-C-000203`, facet T14): Classrooms and school days that support learning through heat. Includes: Classroom temperature, attendance, school days kept.. Excludes: Test scores without a heat link..
- **Examples:** The lost-schooling loop
- **Near misses (other values of the same field, sent elsewhere):** soil goes to CS-C-000006 (Concurrent heat and drought), not here; energywater goes to CS-C-000011 (Heat during power outage), not here; energypoverty goes to CS-C-000059 (Energy poverty), not here
- **Negative controls held back:** none
- **What approval means:** The record's own id field reads "school", which the lookup maps to Learning conditions. The tag describes what the record is about; it does not report delivery, effectiveness or measured outcomes.
- **Members (1):** loops:school. Cohort hash `07372cff747f8470`.

## K-254: loops → Unreliable water supply (1)

- **Rule:** the record's `id` field holds "energywater" → `CS-C-000229`. Classifier reason: the codebook cites this record (data/core/LOOPS.json, id=energywater)
- **Target:** Unreliable water supply (`CS-C-000229`, facet T16): Water services in the area are intermittent or short in the hot season. Includes: Area-level supply reliability.. Excludes: One household's access (T05)..
- **Examples:** The energy–water loop
- **Near misses (other values of the same field, sent elsewhere):** soil goes to CS-C-000006 (Concurrent heat and drought), not here; energywater goes to CS-C-000011 (Heat during power outage), not here; energypoverty goes to CS-C-000059 (Energy poverty), not here
- **Negative controls held back:** none
- **What approval means:** The record's own id field reads "energywater", which the lookup maps to Unreliable water supply. The tag describes what the record is about; it does not report delivery, effectiveness or measured outcomes.
- **Members (1):** loops:energywater. Cohort hash `167d337a9d792121`.

## K-255: loops → Farm-gate cold storage (1)

- **Rule:** the record's `id` field holds "coldgap" → `CS-C-000233`. Classifier reason: the codebook cites this record (data/core/LOOPS.json, id=coldgap)
- **Target:** Farm-gate cold storage (`CS-C-000233`, facet T09): Cooling and storage near the farm that keeps produce from spoiling in heat, so it need not be sold at once. Includes: Packhouses, cold rooms, evaporative chambers near farms.. Excludes: Urban retail refrigeration..
- **Examples:** The storage gap
- **Near misses (other values of the same field, sent elsewhere):** soil goes to CS-C-000006 (Concurrent heat and drought), not here; energywater goes to CS-C-000011 (Heat during power outage), not here; energypoverty goes to CS-C-000059 (Energy poverty), not here
- **Negative controls held back:** none
- **What approval means:** The record's own id field reads "coldgap", which the lookup maps to Farm-gate cold storage. The tag describes what the record is about; it does not report delivery, effectiveness or measured outcomes.
- **Members (1):** loops:coldgap. Cohort hash `1f1c51a3cc92c611`.

## K-256: opportunities → Grant (9)

- **Rule:** the record's `instrument` field holds "grant" → `CS-C-000155`. Classifier reason: exact controlled value
- **Target:** Grant (`CS-C-000155`, facet T12): Money given without repayment. Includes: Non-repayable funding.. Excludes: Procurement contracts; prizes (record separately)..
- **Examples:** APN calls for proposals 2026: CRRP and CAPaBLE; Commonwealth Foundation open grants call 2026 to 2027; GCF Readiness support: proposals accepted at any time, recommended by 31 March 2027
- **Near misses (other values of the same field, sent elsewhere):** none in this field
- **Negative controls held back:** none
- **What approval means:** The record's own instrument field reads "grant", which the lookup maps to Grant. The tag describes what the record is about; it does not report delivery, effectiveness or measured outcomes.
- **Members (9):** opportunities:opp-apn-2026, opportunities:opp-cwf-2026, opportunities:opp-gcf-readiness-2027, opportunities:opp-global-eba-small-2026, opportunities:opp-grp-2026, opportunities:opp-he-envhlth-02-2027, and 3 more in cohort-members.csv. Cohort hash `09eb5729bf876d35`.

## K-257: organisations → Funder (69)

- **Rule:** the record's `role` field holds "funders" → `CS-C-000145`. Classifier reason: listed among funders; undated
- **Target:** Funder (`CS-C-000145`, facet T11): An external body that provides money for an action. Includes: Grants, loans or donations from outside the budget holder.. Excludes: The budget holder..
- **Examples:** Asia-Pacific Network for Global Change Research (APN); Ashden; A.T.E. Chandra Foundation
- **Near misses (other values of the same field, sent elsewhere):** research goes to CS-C-000150 (Evidence provider), not here
- **Negative controls held back:** none
- **What approval means:** The record's own role field reads "funders", which the lookup maps to Funder. The tag describes what the record is about; it does not report delivery, effectiveness or measured outcomes.
- **Members (69):** organisations:apn, organisations:ashden, organisations:atecf, organisations:boschstiftung, organisations:bothends, organisations:botnar, and 63 more in cohort-members.csv. Cohort hash `ba9b2635dfd49196`.

## K-258: organisations → Evidence provider (79)

- **Rule:** the record's `role` field holds "research" → `CS-C-000150`. Classifier reason: listed among research bodies; undated
- **Target:** Evidence provider (`CS-C-000150`, facet T11): A body that produces data, research or evaluation. Includes: Research, monitoring, evaluation.. Excludes: Advocacy alone..
- **Examples:** Aga Khan University; Alliance for an Energy Efficient Economy; ARTPARK (AI & Robotics Technology Park, IISc)
- **Near misses (other values of the same field, sent elsewhere):** funders goes to CS-C-000145 (Funder), not here
- **Negative controls held back:** none
- **What approval means:** The record's own role field reads "research", which the lookup maps to Evidence provider. The tag describes what the record is about; it does not report delivery, effectiveness or measured outcomes.
- **Members (79):** organisations:agakhanuniversity, organisations:allianceforanenergyeffic, organisations:artpark, organisations:asci, organisations:asianinstituteoftechnolo, organisations:brac, and 73 more in cohort-members.csv. Cohort hash `69761cc57e67562b`.

## K-259: signals → Announced (9)

- **Rule:** the record's `stage` field holds "announced" → `CS-C-000210`. Classifier reason: exact controlled value
- **Target:** Announced (`CS-C-000210`, facet T15): Said in public by those responsible. A weak signal on its own. Includes: A public announcement.. Excludes: Formal adoption..
- **Examples:** The Antalya Initiative for Health Resilience (AIR) launches on Health Day; The Antalya Compact for Energy Efficient Buildings opens for endorsement; The presidency's health theme: Dynamic and Resilient Health Systems
- **Near misses (other values of the same field, sent elsewhere):** adopted goes to CS-C-000212 (Adopted), not here; delivered goes to CS-C-000214 (Operational), not here
- **Negative controls held back:** none
- **What approval means:** The record's own stage field reads "announced", which the lookup maps to Announced. The tag describes what the record is about; it does not report delivery, effectiveness or measured outcomes.
- **Members (9):** signals:sig-cop31-air-2026, signals:sig-cop31-antalya-compact-2026, signals:sig-cop31-health-theme-2026, signals:sig-hera-materna-heat-pregnancy-insurance-2026, signals:sig-hera-seadrif-heat-insurance-accelerator-2026, signals:sig-np-csr-centralise-2026, and 3 more in cohort-members.csv. Cohort hash `6dffb4c6bf136656`.

## K-260: signals → Adopted (22)

- **Rule:** the record's `stage` field holds "adopted" → `CS-C-000212`. Classifier reason: exact controlled value
- **Target:** Adopted (`CS-C-000212`, facet T15): Made formal: a plan approved, a rule passed, an office set up. Includes: Formal adoption.. Excludes: Delivery..
- **Examples:** Bangladesh adopts its Health National Adaptation Plan; Bangladesh Bank asks lenders for an annual CSR budget; 59 Belém Adaptation Indicators to measure progress on adaptation
- **Near misses (other values of the same field, sent elsewhere):** announced goes to CS-C-000210 (Announced), not here; delivered goes to CS-C-000214 (Operational), not here
- **Negative controls held back:** none
- **What approval means:** The record's own stage field reads "adopted", which the lookup maps to Adopted. The tag describes what the record is about; it does not report delivery, effectiveness or measured outcomes.
- **Members (22):** signals:sig-bangladesh-hnap-2026, signals:sig-bd-bank-csr-budget-2025, signals:sig-belem-adaptation-indicators-2025, signals:sig-cop31-adaptation-fund-2026, signals:sig-delhi-ac-rebate-2025, signals:sig-eu-omnibus-csddd-2026, and 16 more in cohort-members.csv. Cohort hash `339d73505a49a496`.

## K-261: signals → Operational (7)

- **Rule:** the record's `stage` field holds "delivered" → `CS-C-000214`. Classifier reason: exact controlled value
- **Target:** Operational (`CS-C-000214`, facet T15): Running as a regular service or programme. Includes: Regular operation.. Excludes: Pilot..
- **Examples:** The International Accord pilots heat stress assessments at garment factories; Bangkok's heat plan opens 304 cooling centres; EESL's efficient fans and air conditioners
- **Near misses (other values of the same field, sent elsewhere):** announced goes to CS-C-000210 (Announced), not here; adopted goes to CS-C-000212 (Adopted), not here
- **Negative controls held back:** none
- **What approval means:** The record's own stage field reads "delivered", which the lookup maps to Operational. The tag describes what the record is about; it does not report delivery, effectiveness or measured outcomes.
- **Members (7):** signals:sig-accord-heat-stress-pilot-2026, signals:sig-bangkok-heat-plan-2026, signals:sig-eesl-efficient-appliances-2026, signals:sig-fao-cambodia-drought-advisories-2026, signals:sig-heat-governance-pilots-2026, signals:sig-korea-heat-emergency-warning-2026, and 1 more in cohort-members.csv. Cohort hash `57d1d74d9e60cca8`.

## K-262: social_protection → Social protection programme (55)

- **Rule:** every record of the social_protection collection → `CS-C-000127`. Classifier reason: a scheme in a country's social protection record
- **Target:** Social protection programme (`CS-C-000127`, facet T09): A public programme of cash, insurance or services that can protect households through heat. Includes: A named programme type such as pensions, employment guarantees or health insurance.. Excludes: Private insurance products (finance)..
- **Examples:** Employment Generation Programme for the Poorest; Employment Injury Scheme pilot; Family Card Programme
- **Near misses (other values of the same field, sent elsewhere):** none in this field
- **Negative controls held back:** none
- **What approval means:** Every record in this collection is a kind of Social protection programme. The tag says what the record is; it does not report delivery, effectiveness or measured outcomes.
- **Members (55):** social_protection:bd-egpp, social_protection:bd-eis, social_protection:bd-familycard, social_protection:bd-ffp, social_protection:bd-medicalaid, social_protection:bd-rss, and 49 more in cohort-members.csv. Cohort hash `c5e9f8ed97fddeff`.

## K-263: social_protection → Insurance (11)

- **Rule:** the record's `type` field holds "insurance" → `CS-C-000159`. Classifier reason: exact controlled value
- **Target:** Insurance (`CS-C-000159`, facet T12): A contract that pays for defined losses in return for a premium. Includes: Indemnity or index insurance.. Excludes: Savings; relief..
- **Examples:** Employment Injury Scheme pilot; Jaminan Kecelakaan Kerja: Bukan Penerima Upah; Jaminan Kematian: Bukan Penerima Upah
- **Near misses (other values of the same field, sent elsewhere):** none in this field
- **Negative controls held back:** none
- **What approval means:** The record's own type field reads "insurance", which the lookup maps to Insurance. The tag describes what the record is about; it does not report delivery, effectiveness or measured outcomes.
- **Members (11):** social_protection:bd-eis, social_protection:id-bpujkk, social_protection:id-bpujkm, social_protection:id-construction, social_protection:id-jkp, social_protection:in-pmfby, and 5 more in cohort-members.csv. Cohort hash `e774cdc19e950262`.

## K-264: solutions → Nature-based measure (6)

- **Rule:** the record's `family` field holds "Nature-based and rural cooling" → `CS-C-000109`. Classifier reason: exact controlled value
- **Target:** Nature-based measure (`CS-C-000109`, facet T09): Using plants, soil and water to cool places. Includes: Living or water features.. Excludes: Grey infrastructure..
- **Examples:** Shade-tree agroforestry for crops; Shade-net structures for crop microclimate protection; Artificial shade shelters for livestock
- **Near misses (other values of the same field, sent elsewhere):** building_envelope_roofs goes to CS-C-000111 (Built-environment measure), not here; Building envelope: facades, windows and external shading goes to CS-C-000111 (Built-environment measure), not here; ventilation_and_thermal_storage goes to CS-C-000111 (Built-environment measure), not here
- **Negative controls held back:** none
- **What approval means:** The record's own family field reads "Nature-based and rural cooling", which the lookup maps to Nature-based measure. The tag describes what the record is about; it does not report delivery, effectiveness or measured outcomes.
- **Members (6):** solutions:passive_crop_agroforestry, solutions:passive_crop_shade_nets, solutions:passive_livestock_shade_structures, solutions:passive_mobile_farmworker_shade, solutions:passive_organic_soil_mulch, solutions:passive_silvopasture. Cohort hash `6094554d12d6a0a6`.

## K-265: solutions → Built-environment measure (9)

- **Rule:** the record's `family` field holds "building_envelope_roofs" → `CS-C-000111`. Classifier reason: exact controlled value
- **Target:** Built-environment measure (`CS-C-000111`, facet T09): Changes to buildings, roofs, streets and public spaces. Includes: Physical design or retrofit.. Excludes: Equipment you plug in..
- **Examples:** Solar-reflective roof coatings; Reflective single-ply roof membranes; Secondary or false ceiling with an air gap
- **Near misses (other values of the same field, sent elsewhere):** Nature-based and rural cooling goes to CS-C-000109 (Nature-based measure), not here; evaporative_air_cooling goes to CS-C-000115 (Cooling equipment), not here; humidity_managed_cooling goes to CS-C-000115 (Cooling equipment), not here
- **Negative controls held back:** none
- **What approval means:** The record's own family field reads "building_envelope_roofs", which the lookup maps to Built-environment measure. The tag describes what the record is about; it does not report delivery, effectiveness or measured outcomes.
- **Members (9):** solutions:passive_cool_roof_coating, solutions:passive_cool_roof_membrane, solutions:passive_false_ceiling, solutions:passive_green_roof, solutions:passive_independent_roof_shade, solutions:passive_radiant_barrier, and 3 more in cohort-members.csv. Cohort hash `0986999503cd3aeb`.

## K-266: solutions → Built-environment measure (11)

- **Rule:** the record's `family` field holds "Building envelope: facades, windows and external shading" → `CS-C-000111`. Classifier reason: exact controlled value
- **Target:** Built-environment measure (`CS-C-000111`, facet T09): Changes to buildings, roofs, streets and public spaces. Includes: Physical design or retrofit.. Excludes: Equipment you plug in..
- **Examples:** Climbing-plant green facades and trellises; External fabric awnings; Exterior fabric roller screens
- **Near misses (other values of the same field, sent elsewhere):** Nature-based and rural cooling goes to CS-C-000109 (Nature-based measure), not here; evaporative_air_cooling goes to CS-C-000115 (Cooling equipment), not here; humidity_managed_cooling goes to CS-C-000115 (Cooling equipment), not here
- **Negative controls held back:** none
- **What approval means:** The record's own family field reads "Building envelope: facades, windows and external shading", which the lookup maps to Built-environment measure. The tag describes what the record is about; it does not report delivery, effectiveness or measured outcomes.
- **Members (11):** solutions:passive_climbing_green_facades, solutions:passive_external_awnings, solutions:passive_external_fabric_screens, solutions:passive_external_louvers, solutions:passive_external_shutters, solutions:passive_fixed_window_overhangs, and 5 more in cohort-members.csv. Cohort hash `162c41290e402669`.

## K-267: solutions → Built-environment measure (8)

- **Rule:** the record's `family` field holds "ventilation_and_thermal_storage" → `CS-C-000111`. Classifier reason: exact controlled value
- **Target:** Built-environment measure (`CS-C-000111`, facet T09): Changes to buildings, roofs, streets and public spaces. Includes: Physical design or retrofit.. Excludes: Equipment you plug in..
- **Examples:** Courtyards and open air wells; Cross ventilation through connected openings; Earth–air tunnels / buried-air heat exchangers
- **Near misses (other values of the same field, sent elsewhere):** Nature-based and rural cooling goes to CS-C-000109 (Nature-based measure), not here; evaporative_air_cooling goes to CS-C-000115 (Cooling equipment), not here; humidity_managed_cooling goes to CS-C-000115 (Cooling equipment), not here
- **Negative controls held back:** none
- **What approval means:** The record's own family field reads "ventilation_and_thermal_storage", which the lookup maps to Built-environment measure. The tag describes what the record is about; it does not report delivery, effectiveness or measured outcomes.
- **Members (8):** solutions:passive_courtyard_airwell, solutions:passive_cross_ventilation, solutions:passive_earth_air_tunnel, solutions:passive_elevated_breezeway, solutions:passive_night_flushing, solutions:passive_stack_ventilation, and 2 more in cohort-members.csv. Cohort hash `79c58120e020ebaa`.

## K-268: solutions → Built-environment measure (5)

- **Rule:** the record's `family` field holds "materials" → `CS-C-000111`. Classifier reason: exact controlled value
- **Target:** Built-environment measure (`CS-C-000111`, facet T09): Changes to buildings, roofs, streets and public spaces. Includes: Physical design or retrofit.. Excludes: Equipment you plug in..
- **Examples:** Engineered or plastered bamboo wall assembly; Bio-based phase-change thermal storage in wall panels (emerging); Compressed-earth block envelope with designed insulation and heat release
- **Near misses (other values of the same field, sent elsewhere):** Nature-based and rural cooling goes to CS-C-000109 (Nature-based measure), not here; evaporative_air_cooling goes to CS-C-000115 (Cooling equipment), not here; humidity_managed_cooling goes to CS-C-000115 (Cooling equipment), not here
- **Negative controls held back:** none
- **What approval means:** The record's own family field reads "materials", which the lookup maps to Built-environment measure. The tag describes what the record is about; it does not report delivery, effectiveness or measured outcomes.
- **Members (5):** solutions:passive_bamboo_wall, solutions:passive_bio_pcm_wall, solutions:passive_compressed_earth_envelope, solutions:passive_radiative_film, solutions:passive_radiative_paint. Cohort hash `cf96967a17b2be5e`.

## K-269: solutions → Cooling equipment (2)

- **Rule:** the record's `family` field holds "evaporative_air_cooling" → `CS-C-000115`. Classifier reason: exact controlled value
- **Target:** Cooling equipment (`CS-C-000115`, facet T09): Devices that move or cool air. Includes: Fans, coolers, air conditioners.. Excludes: Building design..
- **Examples:** Powered direct evaporative air cooler; Indirect/dew-point evaporative cooling
- **Near misses (other values of the same field, sent elsewhere):** Nature-based and rural cooling goes to CS-C-000109 (Nature-based measure), not here; building_envelope_roofs goes to CS-C-000111 (Built-environment measure), not here; Building envelope: facades, windows and external shading goes to CS-C-000111 (Built-environment measure), not here
- **Negative controls held back:** none
- **What approval means:** The record's own family field reads "evaporative_air_cooling", which the lookup maps to Cooling equipment. The tag describes what the record is about; it does not report delivery, effectiveness or measured outcomes.
- **Members (2):** solutions:active_direct_evaporative_cooler, solutions:active_indirect_evaporative_cooler. Cohort hash `124b087fc4066d39`.

## K-270: solutions → Cooling equipment (1)

- **Rule:** the record's `family` field holds "humidity_managed_cooling" → `CS-C-000115`. Classifier reason: exact controlled value
- **Target:** Cooling equipment (`CS-C-000115`, facet T09): Devices that move or cool air. Includes: Fans, coolers, air conditioners.. Excludes: Building design..
- **Examples:** Integrated dehumidification with separate sensible cooling
- **Near misses (other values of the same field, sent elsewhere):** Nature-based and rural cooling goes to CS-C-000109 (Nature-based measure), not here; building_envelope_roofs goes to CS-C-000111 (Built-environment measure), not here; Building envelope: facades, windows and external shading goes to CS-C-000111 (Built-environment measure), not here
- **Negative controls held back:** none
- **What approval means:** The record's own family field reads "humidity_managed_cooling", which the lookup maps to Cooling equipment. The tag describes what the record is about; it does not report delivery, effectiveness or measured outcomes.
- **Members (1):** solutions:active_decoupled_latent_sensible_cooling. Cohort hash `2ad681ab5c733a90`.

## K-271: solutions → Cooling equipment (3)

- **Rule:** the record's `family` field holds "personal cooling" → `CS-C-000115`. Classifier reason: exact controlled value
- **Target:** Cooling equipment (`CS-C-000115`, facet T09): Devices that move or cool air. Includes: Fans, coolers, air conditioners.. Excludes: Building design..
- **Examples:** Circulating-liquid personal cooling vest; PCM or ice-pack cooling vest; Wetted garments or towels, including fan-assisted clothing
- **Near misses (other values of the same field, sent elsewhere):** Nature-based and rural cooling goes to CS-C-000109 (Nature-based measure), not here; building_envelope_roofs goes to CS-C-000111 (Built-environment measure), not here; Building envelope: facades, windows and external shading goes to CS-C-000111 (Built-environment measure), not here
- **Negative controls held back:** none
- **What approval means:** The record's own family field reads "personal cooling", which the lookup maps to Cooling equipment. The tag describes what the record is about; it does not report delivery, effectiveness or measured outcomes.
- **Members (3):** solutions:active_circulating_liquid_vest, solutions:active_pcm_ice_vest, solutions:active_wetted_garment_cooling. Cohort hash `559706a38dd308ad`.

## K-272: solutions → Fan (3)

- **Rule:** the record's `family` field holds "Fans and fan-assisted cooling" → `CS-C-000116`. Classifier reason: exact controlled value
- **Target:** Fan (`CS-C-000116`, facet T09): A device that moves air. Includes: Ceiling, wall, pedestal and personal fans.. Excludes: Evaporative coolers..
- **Examples:** Efficient BLDC ceiling fans; Efficient DC table/pedestal fans, including solar-home-system operation; Coordinated fans and higher-setpoint air conditioning
- **Near misses (other values of the same field, sent elsewhere):** Nature-based and rural cooling goes to CS-C-000109 (Nature-based measure), not here; building_envelope_roofs goes to CS-C-000111 (Built-environment measure), not here; Building envelope: facades, windows and external shading goes to CS-C-000111 (Built-environment measure), not here
- **Negative controls held back:** none
- **What approval means:** The record's own family field reads "Fans and fan-assisted cooling", which the lookup maps to Fan. The tag describes what the record is about; it does not report delivery, effectiveness or measured outcomes.
- **Members (3):** solutions:active_bldc_ceiling_fan, solutions:active_dc_table_pedestal_fan, solutions:active_fan_assisted_ac_control. Cohort hash `3bf2bed572bc6bfb`.

## K-273: solutions → Air conditioning and mechanical cooling (1)

- **Rule:** the record's `family` field holds "vapour_compression_cooling" → `CS-C-000117`. Classifier reason: exact controlled value
- **Target:** Air conditioning and mechanical cooling (`CS-C-000117`, facet T09): Compressor-based cooling that removes heat from indoor air. Includes: Air conditioners, chillers, heat pumps in cooling mode.. Excludes: Fans; evaporative coolers..
- **Examples:** Efficient variable-speed/inverter room air conditioner
- **Near misses (other values of the same field, sent elsewhere):** Nature-based and rural cooling goes to CS-C-000109 (Nature-based measure), not here; building_envelope_roofs goes to CS-C-000111 (Built-environment measure), not here; Building envelope: facades, windows and external shading goes to CS-C-000111 (Built-environment measure), not here
- **Negative controls held back:** none
- **What approval means:** The record's own family field reads "vapour_compression_cooling", which the lookup maps to Air conditioning and mechanical cooling. The tag describes what the record is about; it does not report delivery, effectiveness or measured outcomes.
- **Members (1):** solutions:active_efficient_inverter_room_ac. Cohort hash `746785c42b4f58b0`.

## K-274: solutions → Work arrangement (7)

- **Rule:** the record's `family` field holds "Work" → `CS-C-000118`. Classifier reason: exact controlled value
- **Target:** Work arrangement (`CS-C-000118`, facet T09): Changes in how and when work is done. Includes: Hours, breaks, tasks, pace.. Excludes: Building changes at a workplace..
- **Examples:** Gradual heat acclimatisation with protected work organisation; Heat-focused inspections and compliance follow-up; Enforceable occupational heat-protection duties
- **Near misses (other values of the same field, sent elsewhere):** Nature-based and rural cooling goes to CS-C-000109 (Nature-based measure), not here; building_envelope_roofs goes to CS-C-000111 (Built-environment measure), not here; Building envelope: facades, windows and external shading goes to CS-C-000111 (Built-environment measure), not here
- **Negative controls held back:** none
- **What approval means:** The record's own family field reads "Work", which the lookup maps to Work arrangement. The tag describes what the record is about; it does not report delivery, effectiveness or measured outcomes.
- **Members (7):** solutions:nonphysical_acclimatisation, solutions:nonphysical_heat_inspections, solutions:nonphysical_occupational_standard, solutions:nonphysical_paid_recovery, solutions:nonphysical_stopwork_grievance, solutions:nonphysical_worker_training, and 1 more in cohort-members.csv. Cohort hash `2769dca609c795b3`.

## K-275: solutions → Cooling place (1)

- **Rule:** the record's `family` field holds "cooled places" → `CS-C-000124`. Classifier reason: exact controlled value
- **Target:** Cooling place (`CS-C-000124`, facet T09): A space opened for people to rest out of the heat, by day or night. Includes: A designated cool space.. Excludes: Someone's own cooled home..
- **Examples:** Mechanically cooled worker rest shelter
- **Near misses (other values of the same field, sent elsewhere):** Nature-based and rural cooling goes to CS-C-000109 (Nature-based measure), not here; building_envelope_roofs goes to CS-C-000111 (Built-environment measure), not here; Building envelope: facades, windows and external shading goes to CS-C-000111 (Built-environment measure), not here
- **Negative controls held back:** none
- **What approval means:** The record's own family field reads "cooled places", which the lookup maps to Cooling place. The tag describes what the record is about; it does not report delivery, effectiveness or measured outcomes.
- **Members (1):** solutions:active_cooled_worker_rest_shelter. Cohort hash `24492a1c0cbd95b2`.

## K-276: solutions → Cooling place (1)

- **Rule:** the record's `family` field holds "cooled places" or "cooling centre" → `CS-C-000124`. Classifier reason: exact controlled value
- **Target:** Cooling place (`CS-C-000124`, facet T09): A space opened for people to rest out of the heat, by day or night. Includes: A designated cool space.. Excludes: Someone's own cooled home..
- **Examples:** Public air-conditioned cooling centre or shared refuge
- **Near misses (other values of the same field, sent elsewhere):** Nature-based and rural cooling goes to CS-C-000109 (Nature-based measure), not here; building_envelope_roofs goes to CS-C-000111 (Built-environment measure), not here; Building envelope: facades, windows and external shading goes to CS-C-000111 (Built-environment measure), not here
- **Negative controls held back:** none
- **What approval means:** The record's own family field reads "cooled places" and "cooling centre", which the lookup maps to Cooling place. The tag describes what the record is about; it does not report delivery, effectiveness or measured outcomes.
- **Members (1):** solutions:active_public_cooling_centre. Cohort hash `0626541c32dd3c68`.

## K-277: solutions → Dwelling (4)

- **Rule:** the record's `places` field holds "homes" → `CS-C-000030`. Classifier reason: exact controlled value
- **Target:** Dwelling (`CS-C-000030`, facet T03): A home where people sleep, rest and care for others. Includes: Heat inside or around where people live.. Excludes: A home used mainly as a workshop (home-based workplace, also tagged)..
- **Examples:** Public air-conditioned cooling centre or shared refuge; Climate-responsive street orientation and canyon geometry; Public parks with shade and permeable planted ground
- **Near misses (other values of the same field, sent elsewhere):** work goes to CS-C-000032 (Workplace), not here; markets \| neighbourhoods goes to CS-C-000034 (Market or vending area), not here; market \| markets \| neighbourhoods goes to CS-C-000034 (Market or vending area), not here
- **Negative controls held back:** none
- **What approval means:** The record's own places field reads "homes", which the lookup maps to Dwelling. The tag describes what the record is about; it does not report delivery, effectiveness or measured outcomes.
- **Members (4):** solutions:active_public_cooling_centre, solutions:passive_street_geometry, solutions:passive_urban_parks, solutions:passive_urban_waterbodies. Cohort hash `a9eea5f3095c62aa`.

## K-278: solutions → Workplace (1)

- **Rule:** the record's `places` field holds "work" → `CS-C-000032`. Classifier reason: exact controlled value
- **Target:** Workplace (`CS-C-000032`, facet T03): Any place where people work, paid or unpaid. Includes: Heat met while working.. Excludes: Travel to work (transit)..
- **Examples:** Validated cold transport: freeze-preventive vaccine carriers
- **Near misses (other values of the same field, sent elsewhere):** homes goes to CS-C-000030 (Dwelling), not here; markets \| neighbourhoods goes to CS-C-000034 (Market or vending area), not here; market \| markets \| neighbourhoods goes to CS-C-000034 (Market or vending area), not here
- **Negative controls held back:** none
- **What approval means:** The record's own places field reads "work", which the lookup maps to Workplace. The tag describes what the record is about; it does not report delivery, effectiveness or measured outcomes.
- **Members (1):** solutions:system_freeze_preventive_transport. Cohort hash `4ffd59982579a87c`.

## K-279: solutions → Market or vending area (40)

- **Rule:** the record's `places` field holds "markets" or "neighbourhoods" → `CS-C-000034`. Classifier reason: exact controlled value
- **Target:** Market or vending area (`CS-C-000034`, facet T03): A place where goods are sold in the open or under light cover, whoever owns it. Includes: Trading in a market, street or bazaar.. Excludes: Who manages the market (a governance attribute of an entity)..
- **Examples:** Efficient BLDC ceiling fans; Mechanically cooled worker rest shelter; Efficient DC table/pedestal fans, including solar-home-system operation
- **Near misses (other values of the same field, sent elsewhere):** homes goes to CS-C-000030 (Dwelling), not here; work goes to CS-C-000032 (Workplace), not here; schools goes to CS-C-000040 (School and childcare), not here
- **Negative controls held back:** none
- **What approval means:** The record's own places field reads "markets" and "neighbourhoods", which the lookup maps to Market or vending area. The tag describes what the record is about; it does not report delivery, effectiveness or measured outcomes.
- **Members (40):** solutions:active_bldc_ceiling_fan, solutions:active_cooled_worker_rest_shelter, solutions:active_dc_table_pedestal_fan, solutions:active_decoupled_latent_sensible_cooling, solutions:active_direct_evaporative_cooler, solutions:active_efficient_inverter_room_ac, and 34 more in cohort-members.csv. Cohort hash `2afc740b55080a71`.

## K-280: solutions → Market or vending area (1)

- **Rule:** the record's `places` field holds "market" or "markets" or "neighbourhoods" → `CS-C-000034`. Classifier reason: exact controlled value
- **Target:** Market or vending area (`CS-C-000034`, facet T03): A place where goods are sold in the open or under light cover, whoever owns it. Includes: Trading in a market, street or bazaar.. Excludes: Who manages the market (a governance attribute of an entity)..
- **Examples:** Public shade structures, sails and market/queue canopies
- **Near misses (other values of the same field, sent elsewhere):** homes goes to CS-C-000030 (Dwelling), not here; work goes to CS-C-000032 (Workplace), not here; schools goes to CS-C-000040 (School and childcare), not here
- **Negative controls held back:** none
- **What approval means:** The record's own places field reads "market" and "markets" and "neighbourhoods", which the lookup maps to Market or vending area. The tag describes what the record is about; it does not report delivery, effectiveness or measured outcomes.
- **Members (1):** solutions:passive_public_shade_structures. Cohort hash `8770f321aef99d89`.

## K-281: solutions → Market or vending area (2)

- **Rule:** the record's `places` field holds "markets" → `CS-C-000034`. Classifier reason: exact controlled value
- **Target:** Market or vending area (`CS-C-000034`, facet T03): A place where goods are sold in the open or under light cover, whoever owns it. Includes: Trading in a market, street or bazaar.. Excludes: Who manages the market (a governance attribute of an entity)..
- **Examples:** Mobile shaded rest shelters for agricultural workers; Worksite WBGT monitoring linked to heat protection
- **Near misses (other values of the same field, sent elsewhere):** homes goes to CS-C-000030 (Dwelling), not here; work goes to CS-C-000032 (Workplace), not here; schools goes to CS-C-000040 (School and childcare), not here
- **Negative controls held back:** none
- **What approval means:** The record's own places field reads "markets", which the lookup maps to Market or vending area. The tag describes what the record is about; it does not report delivery, effectiveness or measured outcomes.
- **Members (2):** solutions:passive_mobile_farmworker_shade, solutions:system_worksite_wbgt_action. Cohort hash `0fb874d8d2e44031`.

## K-282: solutions → School and childcare (1)

- **Rule:** the record's `places` field holds "schools" → `CS-C-000040`. Classifier reason: exact controlled value
- **Target:** School and childcare (`CS-C-000040`, facet T03): Places where children learn or are cared for. Includes: Classrooms, playgrounds, childcare centres.. Excludes: Universities (a workplace and learning place for adults)..
- **Examples:** Public parks with shade and permeable planted ground
- **Near misses (other values of the same field, sent elsewhere):** homes goes to CS-C-000030 (Dwelling), not here; work goes to CS-C-000032 (Workplace), not here; markets \| neighbourhoods goes to CS-C-000034 (Market or vending area), not here
- **Negative controls held back:** none
- **What approval means:** The record's own places field reads "schools", which the lookup maps to School and childcare. The tag describes what the record is about; it does not report delivery, effectiveness or measured outcomes.
- **Members (1):** solutions:passive_urban_parks. Cohort hash `64dacc8aff2dba6c`.

## K-283: solutions → Transit stop and waiting area (11)

- **Rule:** the record's `places` field holds "neighbourhoods" or "waiting" → `CS-C-000042`. Classifier reason: exact controlled value
- **Target:** Transit stop and waiting area (`CS-C-000042`, facet T03): Places where people wait for or ride public transport. Includes: Bus stops, stations and the wait.. Excludes: The roads themselves (street)..
- **Examples:** Efficient BLDC ceiling fans; Efficient DC table/pedestal fans, including solar-home-system operation; Coordinated fans and higher-setpoint air conditioning
- **Near misses (other values of the same field, sent elsewhere):** homes goes to CS-C-000030 (Dwelling), not here; work goes to CS-C-000032 (Workplace), not here; markets \| neighbourhoods goes to CS-C-000034 (Market or vending area), not here
- **Negative controls held back:** none
- **What approval means:** The record's own places field reads "neighbourhoods" and "waiting", which the lookup maps to Transit stop and waiting area. The tag describes what the record is about; it does not report delivery, effectiveness or measured outcomes.
- **Members (11):** solutions:active_bldc_ceiling_fan, solutions:active_dc_table_pedestal_fan, solutions:active_fan_assisted_ac_control, solutions:active_public_cooling_centre, solutions:passive_external_awnings, solutions:passive_permeable_pavements, and 5 more in cohort-members.csv. Cohort hash `b2a5f42a96f101df`.

## K-284: solutions → Dwelling (77)

- **Rule:** the record's `settings` field holds "homes" → `CS-C-000030`. Classifier reason: exact controlled value
- **Target:** Dwelling (`CS-C-000030`, facet T03): A home where people sleep, rest and care for others. Includes: Heat inside or around where people live.. Excludes: A home used mainly as a workshop (home-based workplace, also tagged)..
- **Examples:** Efficient BLDC ceiling fans; Efficient DC table/pedestal fans, including solar-home-system operation; Integrated dehumidification with separate sensible cooling
- **Near misses (other values of the same field, sent elsewhere):** work goes to CS-C-000032 (Workplace), not here; schools goes to CS-C-000040 (School and childcare), not here; school \| schools goes to CS-C-000040 (School and childcare), not here
- **Negative controls held back:** none
- **What approval means:** The record's own settings field reads "homes", which the lookup maps to Dwelling. The tag describes what the record is about; it does not report delivery, effectiveness or measured outcomes.
- **Members (77):** solutions:active_bldc_ceiling_fan, solutions:active_dc_table_pedestal_fan, solutions:active_decoupled_latent_sensible_cooling, solutions:active_direct_evaporative_cooler, solutions:active_efficient_inverter_room_ac, solutions:active_fan_assisted_ac_control, and 71 more in cohort-members.csv. Cohort hash `acc74c158b94ec54`.

## K-285: solutions → Workplace (55)

- **Rule:** the record's `settings` field holds "work" → `CS-C-000032`. Classifier reason: exact controlled value
- **Target:** Workplace (`CS-C-000032`, facet T03): Any place where people work, paid or unpaid. Includes: Heat met while working.. Excludes: Travel to work (transit)..
- **Examples:** Circulating-liquid personal cooling vest; PCM or ice-pack cooling vest; Solar-PV-supported compressor air conditioning
- **Near misses (other values of the same field, sent elsewhere):** homes goes to CS-C-000030 (Dwelling), not here; schools goes to CS-C-000040 (School and childcare), not here; school \| schools goes to CS-C-000040 (School and childcare), not here
- **Negative controls held back:** none
- **What approval means:** The record's own settings field reads "work", which the lookup maps to Workplace. The tag describes what the record is about; it does not report delivery, effectiveness or measured outcomes.
- **Members (55):** solutions:active_circulating_liquid_vest, solutions:active_pcm_ice_vest, solutions:active_pv_powered_ac, solutions:active_solar_thermal_absorption, solutions:active_wetted_garment_cooling, solutions:nonphysical_acclimatisation, and 49 more in cohort-members.csv. Cohort hash `3af28516cb1b7c61`.

## K-286: solutions → School and childcare (61)

- **Rule:** the record's `settings` field holds "schools" → `CS-C-000040`. Classifier reason: exact controlled value
- **Target:** School and childcare (`CS-C-000040`, facet T03): Places where children learn or are cared for. Includes: Classrooms, playgrounds, childcare centres.. Excludes: Universities (a workplace and learning place for adults)..
- **Examples:** Efficient BLDC ceiling fans; Efficient DC table/pedestal fans, including solar-home-system operation; Integrated dehumidification with separate sensible cooling
- **Near misses (other values of the same field, sent elsewhere):** homes goes to CS-C-000030 (Dwelling), not here; work goes to CS-C-000032 (Workplace), not here; clinics goes to CS-C-000041 (Health facility), not here
- **Negative controls held back:** none
- **What approval means:** The record's own settings field reads "schools", which the lookup maps to School and childcare. The tag describes what the record is about; it does not report delivery, effectiveness or measured outcomes.
- **Members (61):** solutions:active_bldc_ceiling_fan, solutions:active_dc_table_pedestal_fan, solutions:active_decoupled_latent_sensible_cooling, solutions:active_direct_evaporative_cooler, solutions:active_efficient_inverter_room_ac, solutions:active_fan_assisted_ac_control, and 55 more in cohort-members.csv. Cohort hash `df082315850246eb`.

## K-287: solutions → School and childcare (2)

- **Rule:** the record's `settings` field holds "school" or "schools" → `CS-C-000040`. Classifier reason: exact controlled value
- **Target:** School and childcare (`CS-C-000040`, facet T03): Places where children learn or are cared for. Includes: Classrooms, playgrounds, childcare centres.. Excludes: Universities (a workplace and learning place for adults)..
- **Examples:** School heat operating plans, water access and escalation; Heat-responsive school timetables and activity changes
- **Near misses (other values of the same field, sent elsewhere):** homes goes to CS-C-000030 (Dwelling), not here; work goes to CS-C-000032 (Workplace), not here; clinics goes to CS-C-000041 (Health facility), not here
- **Negative controls held back:** none
- **What approval means:** The record's own settings field reads "school" and "schools", which the lookup maps to School and childcare. The tag describes what the record is about; it does not report delivery, effectiveness or measured outcomes.
- **Members (2):** solutions:nonphysical_school_heat_operations, solutions:nonphysical_school_timetables. Cohort hash `2c87c89c2bee2efb`.

## K-288: solutions → Health facility (51)

- **Rule:** the record's `settings` field holds "clinics" → `CS-C-000041`. Classifier reason: exact controlled value
- **Target:** Health facility (`CS-C-000041`, facet T03): A place where health care is given, from a small clinic to a hospital. Includes: Facilities giving care.. Excludes: A pharmacy shop (market)..
- **Examples:** Integrated dehumidification with separate sensible cooling; Powered direct evaporative air cooler; Efficient variable-speed/inverter room air conditioner
- **Near misses (other values of the same field, sent elsewhere):** homes goes to CS-C-000030 (Dwelling), not here; work goes to CS-C-000032 (Workplace), not here; schools goes to CS-C-000040 (School and childcare), not here
- **Negative controls held back:** none
- **What approval means:** The record's own settings field reads "clinics", which the lookup maps to Health facility. The tag describes what the record is about; it does not report delivery, effectiveness or measured outcomes.
- **Members (51):** solutions:active_decoupled_latent_sensible_cooling, solutions:active_direct_evaporative_cooler, solutions:active_efficient_inverter_room_ac, solutions:active_indirect_evaporative_cooler, solutions:active_pv_powered_ac, solutions:active_solar_direct_vaccine_fridge, and 45 more in cohort-members.csv. Cohort hash `26b31e015be43857`.

## K-289: solutions → Health facility (1)

- **Rule:** the record's `settings` field holds "clinic" or "clinics" → `CS-C-000041`. Classifier reason: exact controlled value
- **Target:** Health facility (`CS-C-000041`, facet T03): A place where health care is given, from a small clinic to a hospital. Includes: Facilities giving care.. Excludes: A pharmacy shop (market)..
- **Examples:** Heat-ready clinic protocols and staff capability
- **Near misses (other values of the same field, sent elsewhere):** homes goes to CS-C-000030 (Dwelling), not here; work goes to CS-C-000032 (Workplace), not here; schools goes to CS-C-000040 (School and childcare), not here
- **Negative controls held back:** none
- **What approval means:** The record's own settings field reads "clinic" and "clinics", which the lookup maps to Health facility. The tag describes what the record is about; it does not report delivery, effectiveness or measured outcomes.
- **Members (1):** solutions:nonphysical_clinic_readiness. Cohort hash `c832786f67b6f168`.

## K-290: solutions → Pre-season preparedness (67)

- **Rule:** the record's `settings` field holds "summer" → `CS-C-000134`. Classifier reason: ACTION_SETTINGS 'Before summer: for municipalities' is the season's preparation, a timing, not a place
- **Target:** Pre-season preparedness (`CS-C-000134`, facet T10): Getting ready before the hot season: plans, stocks, training, repairs. Includes: Action in the months before heat.. Excludes: Action on a forecast (anticipatory)..
- **Examples:** Integrated dehumidification with separate sensible cooling; Powered direct evaporative air cooler; Efficient variable-speed/inverter room air conditioner
- **Near misses (other values of the same field, sent elsewhere):** homes goes to CS-C-000030 (Dwelling), not here; work goes to CS-C-000032 (Workplace), not here; schools goes to CS-C-000040 (School and childcare), not here
- **Negative controls held back:** none
- **What approval means:** The record's own settings field reads "summer", which the lookup maps to Pre-season preparedness. The tag describes what the record is about; it does not report delivery, effectiveness or measured outcomes.
- **Members (67):** solutions:active_decoupled_latent_sensible_cooling, solutions:active_direct_evaporative_cooler, solutions:active_efficient_inverter_room_ac, solutions:active_indirect_evaporative_cooler, solutions:active_public_cooling_centre, solutions:active_pv_powered_ac, and 61 more in cohort-members.csv. Cohort hash `1b3224f02d119792`.

## K-291: solutions → Electricity supply (84)

- **Rule:** the record's `systems` field holds "energy" → `CS-C-000085`. Classifier reason: exact controlled value
- **Target:** Electricity supply (`CS-C-000085`, facet T07): Generation, grids and distribution that power cooling and services. Includes: Power supply as a system.. Excludes: A household's ability to pay (energy poverty)..
- **Examples:** Efficient BLDC ceiling fans; Circulating-liquid personal cooling vest; Mechanically cooled worker rest shelter
- **Near misses (other values of the same field, sent elsewhere):** water goes to CS-C-000086 (Water services), not here; health goes to CS-C-000087 (Health services), not here; food goes to CS-C-000089 (Food system), not here
- **Negative controls held back:** none
- **What approval means:** The record's own systems field reads "energy", which the lookup maps to Electricity supply. The tag describes what the record is about; it does not report delivery, effectiveness or measured outcomes.
- **Members (84):** solutions:active_bldc_ceiling_fan, solutions:active_circulating_liquid_vest, solutions:active_cooled_worker_rest_shelter, solutions:active_dc_table_pedestal_fan, solutions:active_decoupled_latent_sensible_cooling, solutions:active_direct_evaporative_cooler, and 78 more in cohort-members.csv. Cohort hash `b214cdcb912481fa`.

## K-292: solutions → Electricity supply (1)

- **Rule:** the record's `systems` field holds "energy" or "power" → `CS-C-000085`. Classifier reason: exact controlled value
- **Target:** Electricity supply (`CS-C-000085`, facet T07): Generation, grids and distribution that power cooling and services. Includes: Power supply as a system.. Excludes: A household's ability to pay (energy poverty)..
- **Examples:** Resilient power for health-facility cooling and cold-chain loads
- **Near misses (other values of the same field, sent elsewhere):** water goes to CS-C-000086 (Water services), not here; health goes to CS-C-000087 (Health services), not here; food goes to CS-C-000089 (Food system), not here
- **Negative controls held back:** none
- **What approval means:** The record's own systems field reads "energy" and "power", which the lookup maps to Electricity supply. The tag describes what the record is about; it does not report delivery, effectiveness or measured outcomes.
- **Members (1):** solutions:system_health_critical_power. Cohort hash `0b3a2ca0b16f2e6e`.

## K-293: solutions → Water services (38)

- **Rule:** the record's `systems` field holds "water" → `CS-C-000086`. Classifier reason: exact controlled value
- **Target:** Water services (`CS-C-000086`, facet T07): Water supply, sanitation and drainage systems. Includes: Water as a system.. Excludes: One household's access (T05)..
- **Examples:** Integrated dehumidification with separate sensible cooling; Powered direct evaporative air cooler; Efficient variable-speed/inverter room air conditioner
- **Near misses (other values of the same field, sent elsewhere):** energy goes to CS-C-000085 (Electricity supply), not here; energy \| power goes to CS-C-000085 (Electricity supply), not here; health goes to CS-C-000087 (Health services), not here
- **Negative controls held back:** none
- **What approval means:** The record's own systems field reads "water", which the lookup maps to Water services. The tag describes what the record is about; it does not report delivery, effectiveness or measured outcomes.
- **Members (38):** solutions:active_decoupled_latent_sensible_cooling, solutions:active_direct_evaporative_cooler, solutions:active_efficient_inverter_room_ac, solutions:active_indirect_evaporative_cooler, solutions:active_pv_powered_ac, solutions:active_solar_thermal_absorption, and 32 more in cohort-members.csv. Cohort hash `43770ad407b8b72c`.

## K-294: solutions → Health services (115)

- **Rule:** the record's `systems` field holds "health" → `CS-C-000087`. Classifier reason: exact controlled value
- **Target:** Health services (`CS-C-000087`, facet T07): The system of facilities, staff and supplies that care for people. Includes: Health care as a system.. Excludes: A single clinic building (setting)..
- **Examples:** Efficient BLDC ceiling fans; Circulating-liquid personal cooling vest; Mechanically cooled worker rest shelter
- **Near misses (other values of the same field, sent elsewhere):** energy goes to CS-C-000085 (Electricity supply), not here; energy \| power goes to CS-C-000085 (Electricity supply), not here; water goes to CS-C-000086 (Water services), not here
- **Negative controls held back:** none
- **What approval means:** The record's own systems field reads "health", which the lookup maps to Health services. The tag describes what the record is about; it does not report delivery, effectiveness or measured outcomes.
- **Members (115):** solutions:active_bldc_ceiling_fan, solutions:active_circulating_liquid_vest, solutions:active_cooled_worker_rest_shelter, solutions:active_dc_table_pedestal_fan, solutions:active_decoupled_latent_sensible_cooling, solutions:active_direct_evaporative_cooler, and 109 more in cohort-members.csv. Cohort hash `ae2101888fed314c`.

## K-295: solutions → Food system (9)

- **Rule:** the record's `systems` field holds "food" → `CS-C-000089`. Classifier reason: exact controlled value
- **Target:** Food system (`CS-C-000089`, facet T07): Growing, storing, moving and selling food. Includes: Food from field to plate as a system.. Excludes: One farm (setting)..
- **Examples:** Shared solar-powered food cold rooms; Brick-and-wet-sand zero-energy produce chamber; Clay pot-in-pot or pot-in-dish produce cooler
- **Near misses (other values of the same field, sent elsewhere):** energy goes to CS-C-000085 (Electricity supply), not here; energy \| power goes to CS-C-000085 (Electricity supply), not here; water goes to CS-C-000086 (Water services), not here
- **Negative controls held back:** none
- **What approval means:** The record's own systems field reads "food", which the lookup maps to Food system. The tag describes what the record is about; it does not report delivery, effectiveness or measured outcomes.
- **Members (9):** solutions:active_solar_community_cold_room, solutions:passive_brick_evaporative_chamber, solutions:passive_clay_pot_produce, solutions:passive_crop_agroforestry, solutions:passive_crop_shade_nets, solutions:passive_livestock_shade_structures, and 3 more in cohort-members.csv. Cohort hash `f90d95bab42deab7`.

## K-296: solutions → Work and household economy (50)

- **Rule:** the record's `systems` field holds "work" → `CS-C-000090`. Classifier reason: exact controlled value
- **Target:** Work and household economy (`CS-C-000090`, facet T07): Jobs, earnings and household budgets as a system that heat strains. Includes: Livelihoods and budgets.. Excludes: A firm's balance sheet (finance entity)..
- **Examples:** Efficient BLDC ceiling fans; Circulating-liquid personal cooling vest; Mechanically cooled worker rest shelter
- **Near misses (other values of the same field, sent elsewhere):** energy goes to CS-C-000085 (Electricity supply), not here; energy \| power goes to CS-C-000085 (Electricity supply), not here; water goes to CS-C-000086 (Water services), not here
- **Negative controls held back:** none
- **What approval means:** The record's own systems field reads "work", which the lookup maps to Work and household economy. The tag describes what the record is about; it does not report delivery, effectiveness or measured outcomes.
- **Members (50):** solutions:active_bldc_ceiling_fan, solutions:active_circulating_liquid_vest, solutions:active_cooled_worker_rest_shelter, solutions:active_dc_table_pedestal_fan, solutions:active_decoupled_latent_sensible_cooling, solutions:active_direct_evaporative_cooler, and 44 more in cohort-members.csv. Cohort hash `1f3aea703402abd6`.

## K-297: solutions → Governance and public finance (75)

- **Rule:** the record's `systems` field holds "gov" → `CS-C-000091`. Classifier reason: exact controlled value
- **Target:** Governance and public finance (`CS-C-000091`, facet T07): How public bodies plan, budget, coordinate and account for heat action. Includes: Institutions, budgets and rules as a system.. Excludes: One named city government (entity)..
- **Examples:** Mechanically cooled worker rest shelter; Integrated dehumidification with separate sensible cooling; Powered direct evaporative air cooler
- **Near misses (other values of the same field, sent elsewhere):** energy goes to CS-C-000085 (Electricity supply), not here; energy \| power goes to CS-C-000085 (Electricity supply), not here; water goes to CS-C-000086 (Water services), not here
- **Negative controls held back:** none
- **What approval means:** The record's own systems field reads "gov", which the lookup maps to Governance and public finance. The tag describes what the record is about; it does not report delivery, effectiveness or measured outcomes.
- **Members (75):** solutions:active_cooled_worker_rest_shelter, solutions:active_decoupled_latent_sensible_cooling, solutions:active_direct_evaporative_cooler, solutions:active_efficient_inverter_room_ac, solutions:active_indirect_evaporative_cooler, solutions:active_public_cooling_centre, and 69 more in cohort-members.csv. Cohort hash `239c91250ddb6abd`.

## K-298: solutions_sx → Humid climate (15)

- **Rule:** the record's `climates` field holds "hot-humid" → `CS-C-000221`. Classifier reason: exact controlled value
- **Target:** Humid climate (`CS-C-000221`, facet T16): A climate where heat usually comes with high humidity. Includes: As a cited climate class or source statement.. Excludes: A humid day in a dry climate..
- **Examples:** Rumen bolus sensors to detect heat stress in individual dairy cows; Sprinklers or soakers with fans for dairy cattle; Portable refrigerant-based cooling where cold-water immersion is not possible
- **Near misses (other values of the same field, sent elsewhere):** hot-dry goes to CS-C-000222 (Dry climate), not here
- **Negative controls held back:** none
- **What approval means:** The record's own climates field reads "hot-humid", which the lookup maps to Humid climate. The tag describes what the record is about; it does not report delivery, effectiveness or measured outcomes.
- **Members (15):** solutions_sx:sx_dairy_rumen_bolus_monitoring, solutions_sx:sx_dairy_sprinkler_fan_cooling, solutions_sx:sx_field_refrigerant_cooling_device, solutions_sx:sx_household_task_sharing_pregnancy, solutions_sx:sx_kitchen_electric_cooking, solutions_sx:sx_livestock_feeding_time, and 9 more in cohort-members.csv. Cohort hash `e7a2baecf48471a6`.

## K-299: solutions_sx → Dry climate (16)

- **Rule:** the record's `climates` field holds "hot-dry" → `CS-C-000222`. Classifier reason: exact controlled value
- **Target:** Dry climate (`CS-C-000222`, facet T16): An arid or semi-arid climate where heat is usually dry. Includes: As a cited climate class or source statement.. Excludes: A dry spell in a humid climate..
- **Examples:** Reflective mineral particle films (such as kaolin) on fruit crops; Rumen bolus sensors to detect heat stress in individual dairy cows; Sprinklers or soakers with fans for dairy cattle
- **Near misses (other values of the same field, sent elsewhere):** hot-humid goes to CS-C-000221 (Humid climate), not here
- **Negative controls held back:** none
- **What approval means:** The record's own climates field reads "hot-dry", which the lookup maps to Dry climate. The tag describes what the record is about; it does not report delivery, effectiveness or measured outcomes.
- **Members (16):** solutions_sx:sx_crop_particle_film, solutions_sx:sx_dairy_rumen_bolus_monitoring, solutions_sx:sx_dairy_sprinkler_fan_cooling, solutions_sx:sx_doorstep_rations_heat_closure, solutions_sx:sx_field_refrigerant_cooling_device, solutions_sx:sx_onsite_cold_water_immersion, and 10 more in cohort-members.csv. Cohort hash `087d1de520f8e80a`.

## K-300: solutions_sx → Dwelling (3)

- **Rule:** the record's `setting` field holds "homes" → `CS-C-000030`. Classifier reason: exact controlled value
- **Target:** Dwelling (`CS-C-000030`, facet T03): A home where people sleep, rest and care for others. Includes: Heat inside or around where people live.. Excludes: A home used mainly as a workshop (home-based workplace, also tagged)..
- **Examples:** Doorstep rations when early-childhood centres close for heat; Sharing heavy household work in hot weather during pregnancy and after birth; Skin wetting instead of electric fans in very hot, dry heat
- **Near misses (other values of the same field, sent elsewhere):** work goes to CS-C-000032 (Workplace), not here; workplaces goes to CS-C-000032 (Workplace), not here; farms goes to CS-C-000037 (Farm and field), not here
- **Negative controls held back:** none
- **What approval means:** The record's own setting field reads "homes", which the lookup maps to Dwelling. The tag describes what the record is about; it does not report delivery, effectiveness or measured outcomes.
- **Members (3):** solutions_sx:sx_doorstep_rations_heat_closure, solutions_sx:sx_household_task_sharing_pregnancy, solutions_sx:sx_skin_wetting_dry_heat. Cohort hash `4678cd5802f7bc82`.

## K-301: solutions_sx → Workplace (3)

- **Rule:** the record's `setting` field holds "work" → `CS-C-000032`. Classifier reason: exact controlled value
- **Target:** Workplace (`CS-C-000032`, facet T03): Any place where people work, paid or unpaid. Includes: Heat met while working.. Excludes: Travel to work (transit)..
- **Examples:** Portable refrigerant-based cooling where cold-water immersion is not possible; Electric cooking in institutional and commercial kitchens to reduce cooks' heat exposure; On-site cold-water immersion for exertional heat stroke
- **Near misses (other values of the same field, sent elsewhere):** homes goes to CS-C-000030 (Dwelling), not here; farms goes to CS-C-000037 (Farm and field), not here; farms \| field goes to CS-C-000037 (Farm and field), not here
- **Negative controls held back:** none
- **What approval means:** The record's own setting field reads "work", which the lookup maps to Workplace. The tag describes what the record is about; it does not report delivery, effectiveness or measured outcomes.
- **Members (3):** solutions_sx:sx_field_refrigerant_cooling_device, solutions_sx:sx_kitchen_electric_cooking, solutions_sx:sx_onsite_cold_water_immersion. Cohort hash `cf7a998d681fb3ae`.

## K-302: solutions_sx → Workplace (2)

- **Rule:** the record's `setting` field holds "workplaces" → `CS-C-000032`. Classifier reason: exact controlled value
- **Target:** Workplace (`CS-C-000032`, facet T03): Any place where people work, paid or unpaid. Includes: Heat met while working.. Excludes: Travel to work (transit)..
- **Examples:** Recovery cooling between tasks for workers in heavy protective clothing; Ice slurry or cold drinks for workers in the heat
- **Near misses (other values of the same field, sent elsewhere):** homes goes to CS-C-000030 (Dwelling), not here; farms goes to CS-C-000037 (Farm and field), not here; farms \| field goes to CS-C-000037 (Farm and field), not here
- **Negative controls held back:** none
- **What approval means:** The record's own setting field reads "workplaces", which the lookup maps to Workplace. The tag describes what the record is about; it does not report delivery, effectiveness or measured outcomes.
- **Members (2):** solutions_sx:sx_ppe_recovery_cooling, solutions_sx:sx_worker_cold_drink_ice_slurry. Cohort hash `fa434001b33b7b88`.

## K-303: solutions_sx → Farm and field (10)

- **Rule:** the record's `setting` field holds "farms" → `CS-C-000037`. Classifier reason: exact controlled value
- **Target:** Farm and field (`CS-C-000037`, facet T03): Fields, orchards, pastures and farmyards where crops and animals are raised. Includes: Agricultural work outdoors or in farm buildings.. Excludes: Food markets and cold stores (market or storage)..
- **Examples:** Reflective mineral particle films (such as kaolin) on fruit crops; Rumen bolus sensors to detect heat stress in individual dairy cows; Sprinklers or soakers with fans for dairy cattle
- **Near misses (other values of the same field, sent elsewhere):** homes goes to CS-C-000030 (Dwelling), not here; work goes to CS-C-000032 (Workplace), not here; workplaces goes to CS-C-000032 (Workplace), not here
- **Negative controls held back:** none
- **What approval means:** The record's own setting field reads "farms", which the lookup maps to Farm and field. The tag describes what the record is about; it does not report delivery, effectiveness or measured outcomes.
- **Members (10):** solutions_sx:sx_crop_particle_film, solutions_sx:sx_dairy_rumen_bolus_monitoring, solutions_sx:sx_dairy_sprinkler_fan_cooling, solutions_sx:sx_livestock_feeding_time, solutions_sx:sx_orchard_canopy_cooling, solutions_sx:sx_poultry_betaine_feed, and 4 more in cohort-members.csv. Cohort hash `b96e5a58efdee6ce`.

## K-304: solutions_sx → Farm and field (1)

- **Rule:** the record's `setting` field holds "farms" or "field" → `CS-C-000037`. Classifier reason: exact controlled value
- **Target:** Farm and field (`CS-C-000037`, facet T03): Fields, orchards, pastures and farmyards where crops and animals are raised. Includes: Agricultural work outdoors or in farm buildings.. Excludes: Food markets and cold stores (market or storage)..
- **Examples:** Pre-cool fresh produce to remove field heat
- **Near misses (other values of the same field, sent elsewhere):** homes goes to CS-C-000030 (Dwelling), not here; work goes to CS-C-000032 (Workplace), not here; workplaces goes to CS-C-000032 (Workplace), not here
- **Negative controls held back:** none
- **What approval means:** The record's own setting field reads "farms" and "field", which the lookup maps to Farm and field. The tag describes what the record is about; it does not report delivery, effectiveness or measured outcomes.
- **Members (1):** solutions_sx:sx_produce_precooling. Cohort hash `af7b6ce82d9ccbaf`.

## K-305: solutions_sx → School and childcare (1)

- **Rule:** the record's `setting` field holds "schools" → `CS-C-000040`. Classifier reason: exact controlled value
- **Target:** School and childcare (`CS-C-000040`, facet T03): Places where children learn or are cared for. Includes: Classrooms, playgrounds, childcare centres.. Excludes: Universities (a workplace and learning place for adults)..
- **Examples:** Doorstep rations when early-childhood centres close for heat
- **Near misses (other values of the same field, sent elsewhere):** homes goes to CS-C-000030 (Dwelling), not here; work goes to CS-C-000032 (Workplace), not here; workplaces goes to CS-C-000032 (Workplace), not here
- **Negative controls held back:** none
- **What approval means:** The record's own setting field reads "schools", which the lookup maps to School and childcare. The tag describes what the record is about; it does not report delivery, effectiveness or measured outcomes.
- **Members (1):** solutions_sx:sx_doorstep_rations_heat_closure. Cohort hash `7b835aac63aab336`.

## K-306: systems → Electricity supply (1)

- **Rule:** the record's `id` field holds "energy" → `CS-C-000085`. Classifier reason: exact controlled value
- **Target:** Electricity supply (`CS-C-000085`, facet T07): Generation, grids and distribution that power cooling and services. Includes: Power supply as a system.. Excludes: A household's ability to pay (energy poverty)..
- **Examples:** Energy
- **Near misses (other values of the same field, sent elsewhere):** water goes to CS-C-000086 (Water services), not here; health goes to CS-C-000087 (Health services), not here; education goes to CS-C-000088 (Education), not here
- **Negative controls held back:** none
- **What approval means:** The record's own id field reads "energy", which the lookup maps to Electricity supply. The tag describes what the record is about; it does not report delivery, effectiveness or measured outcomes.
- **Members (1):** systems:energy. Cohort hash `ad142d63789ec674`.

## K-307: systems → Water services (1)

- **Rule:** the record's `id` field holds "water" → `CS-C-000086`. Classifier reason: exact controlled value
- **Target:** Water services (`CS-C-000086`, facet T07): Water supply, sanitation and drainage systems. Includes: Water as a system.. Excludes: One household's access (T05)..
- **Examples:** Water
- **Near misses (other values of the same field, sent elsewhere):** energy goes to CS-C-000085 (Electricity supply), not here; health goes to CS-C-000087 (Health services), not here; education goes to CS-C-000088 (Education), not here
- **Negative controls held back:** none
- **What approval means:** The record's own id field reads "water", which the lookup maps to Water services. The tag describes what the record is about; it does not report delivery, effectiveness or measured outcomes.
- **Members (1):** systems:water. Cohort hash `aeb75409c758473c`.

## K-308: systems → Health services (1)

- **Rule:** the record's `id` field holds "health" → `CS-C-000087`. Classifier reason: exact controlled value
- **Target:** Health services (`CS-C-000087`, facet T07): The system of facilities, staff and supplies that care for people. Includes: Health care as a system.. Excludes: A single clinic building (setting)..
- **Examples:** Health
- **Near misses (other values of the same field, sent elsewhere):** energy goes to CS-C-000085 (Electricity supply), not here; water goes to CS-C-000086 (Water services), not here; education goes to CS-C-000088 (Education), not here
- **Negative controls held back:** none
- **What approval means:** The record's own id field reads "health", which the lookup maps to Health services. The tag describes what the record is about; it does not report delivery, effectiveness or measured outcomes.
- **Members (1):** systems:health. Cohort hash `ed900a047b26d7bf`.

## K-309: systems → Education (1)

- **Rule:** the record's `id` field holds "education" → `CS-C-000088`. Classifier reason: exact controlled value
- **Target:** Education (`CS-C-000088`, facet T07): Schools, childcare and their calendars, staff and buildings as a system. Includes: Education as a system.. Excludes: One classroom (setting)..
- **Examples:** Education
- **Near misses (other values of the same field, sent elsewhere):** energy goes to CS-C-000085 (Electricity supply), not here; water goes to CS-C-000086 (Water services), not here; health goes to CS-C-000087 (Health services), not here
- **Negative controls held back:** none
- **What approval means:** The record's own id field reads "education", which the lookup maps to Education. The tag describes what the record is about; it does not report delivery, effectiveness or measured outcomes.
- **Members (1):** systems:education. Cohort hash `1f3b94deaeff13b0`.

## K-310: systems → Food system (1)

- **Rule:** the record's `id` field holds "food" → `CS-C-000089`. Classifier reason: exact controlled value
- **Target:** Food system (`CS-C-000089`, facet T07): Growing, storing, moving and selling food. Includes: Food from field to plate as a system.. Excludes: One farm (setting)..
- **Examples:** Food and agriculture
- **Near misses (other values of the same field, sent elsewhere):** energy goes to CS-C-000085 (Electricity supply), not here; water goes to CS-C-000086 (Water services), not here; health goes to CS-C-000087 (Health services), not here
- **Negative controls held back:** none
- **What approval means:** The record's own id field reads "food", which the lookup maps to Food system. The tag describes what the record is about; it does not report delivery, effectiveness or measured outcomes.
- **Members (1):** systems:food. Cohort hash `7001d8294c2fc4c4`.

## K-311: systems → Work and household economy (1)

- **Rule:** the record's `id` field holds "work" → `CS-C-000090`. Classifier reason: exact controlled value
- **Target:** Work and household economy (`CS-C-000090`, facet T07): Jobs, earnings and household budgets as a system that heat strains. Includes: Livelihoods and budgets.. Excludes: A firm's balance sheet (finance entity)..
- **Examples:** Work and economy
- **Near misses (other values of the same field, sent elsewhere):** energy goes to CS-C-000085 (Electricity supply), not here; water goes to CS-C-000086 (Water services), not here; health goes to CS-C-000087 (Health services), not here
- **Negative controls held back:** none
- **What approval means:** The record's own id field reads "work", which the lookup maps to Work and household economy. The tag describes what the record is about; it does not report delivery, effectiveness or measured outcomes.
- **Members (1):** systems:work. Cohort hash `0fa59b9717365941`.

## K-312: systems → Governance and public finance (1)

- **Rule:** the record's `id` field holds "gov" → `CS-C-000091`. Classifier reason: exact controlled value
- **Target:** Governance and public finance (`CS-C-000091`, facet T07): How public bodies plan, budget, coordinate and account for heat action. Includes: Institutions, budgets and rules as a system.. Excludes: One named city government (entity)..
- **Examples:** Governance and finance
- **Near misses (other values of the same field, sent elsewhere):** energy goes to CS-C-000085 (Electricity supply), not here; water goes to CS-C-000086 (Water services), not here; health goes to CS-C-000087 (Health services), not here
- **Negative controls held back:** none
- **What approval means:** The record's own id field reads "gov", which the lookup maps to Governance and public finance. The tag describes what the record is about; it does not report delivery, effectiveness or measured outcomes.
- **Members (1):** systems:gov. Cohort hash `9cdd49852b058608`.
