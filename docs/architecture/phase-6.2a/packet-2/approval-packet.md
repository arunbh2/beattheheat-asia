# Phase 6.2A second approval packet fb109187a6cc9f3f

What is still undecided after D-0058 and D-0059, and nothing else: 286 ready cohorts (1584 tags on 1077 records), grouped by what a tag would mean, and corrected forms of the four evidence statements D-0059 left as drafts. Nothing here is approved. Packet version 6.2A-2; written by `node tools/taxonomy/packet-62a.js` from `tools/taxonomy/cohorts-62a.js` and the screen in `tools/taxonomy/screen-62a2.js`, never by hand. Cohort identifiers are those of the first packet (01f16fcaa0efa0d0, kept unchanged in `../packet-01f16fcaa0efa0d0/`).

## What D-0058 and D-0059 changed

- 994 tags are public on 502 of 2284 eligible records. The 23 approved cohorts are decided and left out; 1077 records have at least one tag waiting in this packet.
- K-023 and K-290 were rejected and are gone: a settings value of summer is a season of use, and the lookup now leaves it unmapped. The same settings table serves solutions and businesses, so one correction covers both; the one other season lookup, an action's when field (season), is a candidate on a timing field, never a direct tag, so it was left as it is.
- ev4a-m01 is published as a statement. m04, b01, b02 and b03 have corrected forms below.

## The screen, in one table

Every ready cohort was read against the conditions set on 19 December 2026: an explicit controlled field with an exact semantic match, stable fingerprints, no causal inference, inferred mandate, implementation status, financial eligibility or sensitive demographic inference, no promotion of a control record, and no conflict with the term's exclusions or near misses. Common Shade's reading, for the owner's decision.

| Group | Screen | Cohorts | Tags | Records | Held inside the group |
|---|---|---:|---:|---:|---|
| Described settings: where a record says it applies | meets the conditions | 20 | 100 | 83 | none |
| Climatic conditions named by the record | meets the conditions | 2 | 31 | 20 | none |
| Heat measures and kinds of tool | meets the conditions | 6 | 19 | 16 | none |
| Collections whose every record is one kind of thing | meets the conditions | 3 | 65 | 65 | none |
| What a business says it sells | meets the conditions | 9 | 120 | 120 | none |
| The solution family a record belongs to | meets the conditions | 13 | 58 | 58 | none |
| Defined terms whose glossary entry is the term itself | meets the conditions | 55 | 55 | 43 | 21 (21 tags) |
| How a finding was produced | meets the conditions | 3 | 66 | 66 | none |
| Observed, modelled: distinctions the vocabulary would lose | held | 4 | 75 | 75 | all |
| Population groups the record itself names | meets them; decide separately | 19 | 19 | 18 | 4 (4 tags) |
| Financial instruments and products named by the record | meets them; decide separately | 32 | 84 | 83 | none |
| Actions on the map, read as kinds of measure | meets the conditions | 17 | 17 | 15 | 5 (5 tags) |
| Systems and sectors a record touches | held | 29 | 514 | 273 | all |
| Roles and institutional descriptions | held | 9 | 219 | 214 | all |
| Stage and status of a commitment, product or activity | held | 35 | 87 | 87 | all |
| Time horizon of an action | held | 2 | 27 | 27 | all |
| Equity provisions read as conditions or outcomes | held | 12 | 12 | 8 | all |
| Vicious cycles read as their consequences | held | 16 | 16 | 12 | all |

Meets the conditions: **102 cohorts, 505 tags**. Meets them, decide separately: **47 cohorts, 99 tags**. Held: **137 cohorts, 980 tags**. Fingerprints: every member carries its record's content fingerprint (`cohort-members.csv`), and `--apply` refuses any that changed.

## How to decide in one instruction

- "I approve the cohorts that meet the conditions in packet fb109187a6cc9f3f, as decision D-0060." (102 cohorts; the held exceptions inside those groups are not included)
- "I also approve the population groups" or "the financial instruments" in packet fb109187a6cc9f3f, as part of the same decision or a later one.
- "I approve the corrected forms of ev4a-b02 and ev4a-b03 once their re-check passes, as decision D-0061." A corrected statement is applied only after the re-check confirms the terms it names.
- Or hold any group, or reject a cohort and name the lookup to correct.

## Groups that meet the conditions

### Described settings: where a record says it applies

Each record's own place or setting field (places, setting, settings, or a cool-places entry whose id is the place) names the setting, and the term is that setting. The same kind of reading as the settings cohorts approved under D-0058.

- **Cohorts (20, 100 tags on 83 records):** K-035, K-036, K-037, K-038, K-039, K-237, K-238, K-277, K-278, K-279, K-280, K-281, K-282, K-283, K-300, K-301, K-302, K-303, K-304, K-305
- **Examples:** K-035 homes → Dwelling (Homes); K-036 work → Workplace (Outdoor work); K-037 markets → Market or vending area (Markets and street vending)
- **Watch:** Where a record's field also holds "neighbourhoods" or "neighbourhood" (K-238, K-279, K-280, K-283), the tag rests on the other, exact value (public, markets, waiting); "neighbourhoods" alone stays a candidate that names several settings and is never enough.

### Climatic conditions named by the record

The later solution batches' climates field reads hot-humid or hot-dry, read as Humid climate and Dry climate, as for the local practices under D-0058 (K-228, K-229). The term excludes a humid day in a dry climate, which a climates field does not describe.

- **Cohorts (2, 31 tags on 20 records):** K-298, K-299
- **Examples:** K-298 hot-humid → Humid climate (Rumen bolus sensors to detect heat stress in individual dairy cows; Sprinklers or soakers with fans for dairy cattle); K-299 hot-dry → Dry climate (Reflective mineral particle films (such as kaolin) on fruit crops; Rumen bolus sensors to detect heat stress in individual dairy cows)

### Heat measures and kinds of tool

A heat tool's heat_metrics field names the measure it reports (air temperature, mean radiant temperature, WBGT, UTCI, heat index), and its resource_type names a warning service. The tag says what the tool reports or is; it does not say the tool is accurate, used or tested.

- **Cohorts (6, 19 tags on 16 records):** K-135, K-136, K-137, K-138, K-139, K-140
- **Examples:** K-135 air_temperature → Air temperature (World Bank Climate Change Knowledge Portal; CHIRTS-ERA5 daily temperature and heat data); K-136 mean_radiant_temperature → Mean radiant temperature (UMEP / SOLWEIG); K-137 wbgt → Wet bulb globe temperature (WBGT) (CHIRTS-ERA5 daily temperature and heat data; Singapore Heat Stress Advisory)

### Collections whose every record is one kind of thing

Every record of Past heatwaves is a heatwave, and every record of the social protection collection is a scheme, as D-0058 read the cities and loops collections. A tag does not say a scheme paid anyone or covered heat.

- **Cohorts (3, 65 tags on 65 records):** K-141, K-142, K-262
- **Examples:** K-141 heatwave \| heatwaves → Heatwave (The heatwave behind South Asia’s first city heat plan; The heatwave that taught Odisha to plan); K-142 heatwaves → Heatwave (Three weeks that killed more than 1,300; Humid heat that was near impossible without climate change); K-262 social_protection → Social protection programme (Employment Generation Programme for the Poorest; Employment Injury Scheme pilot)

### What a business says it sells

A business record's segment field names the kind of protection it sells (fans, cool roofs, air conditioning, warning data, agricultural measures). The tag classifies the offer as the record states it; it says nothing about quality, reach, price or whether a product works.

- **Cohorts (9, 120 tags on 120 records):** K-009, K-010, K-011, K-012, K-013, K-014, K-015, K-016, K-018
- **Examples:** K-009 passive-buildings → Built-environment measure (Environmental Design Solutions; GreenJams); K-010 cool-roofs → Cool roof (AkzoNobel / Dulux - Singapore roof line; Asian Paints - SmartCare roof line); K-011 evaporative-cooling → Cooling equipment (Ambiator; CoolAnt / Ant Studio)

### The solution family a record belongs to

A solution record's family field names its kind of measure (nature-based, building envelope, ventilation, materials, evaporative and personal cooling, fans, vapour-compression cooling, work arrangements, cooled places), read as the matching kind of measure. The tag says what kind of measure a record describes, not that it works.

- **Cohorts (13, 58 tags on 58 records):** K-264, K-265, K-266, K-267, K-268, K-269, K-270, K-271, K-272, K-273, K-274, K-275, K-276
- **Examples:** K-264 Nature-based and rural cooling → Nature-based measure (Shade-tree agroforestry for crops; Shade-net structures for crop microclimate protection); K-265 building_envelope_roofs → Built-environment measure (Solar-reflective roof coatings; Reflective single-ply roof membranes); K-266 Building envelope: facades, windows and external shading → Built-environment measure (Climbing-plant green facades and trellises; External fabric awnings)

### Defined terms whose glossary entry is the term itself

A glossary entry's id names the concept it defines, and where the two are the same idea the tag is an identity.

- **Cohorts (34, 34 tags on 34 records):** K-068, K-069, K-071, K-072, K-074, K-075, K-077, K-078, K-079, K-080, K-081, K-082, K-084, K-085, K-086, K-087, K-088, K-089, K-090, K-091, K-095, K-100, K-101, K-102, K-103, K-106, K-108, K-110, K-111, K-112, K-114, K-115, K-117, K-119
- **Examples:** K-068 heatwave → Heatwave (Heatwave); K-069 hotnights → Hot night (Hot nights); K-071 uhi \| urban heat island → Urban heat island (Urban heat island)
- **Held inside this group (21):**
  - K-070 wetbulb → Humid heat: wetbulb is a measure; Humid heat is a hazard. K-080 (Wet-bulb temperature) carries the exact reading.
  - K-073 mrt → Radiant heat load: mrt is a measure; Radiant heat load is a hazard. K-078 (Mean radiant temperature) carries the exact reading.
  - K-076 heatwave → Departure from normal temperature: heatwave read as Departure from normal temperature is one definition among several; K-068 (Heatwave) is the exact reading.
  - K-092 telecomheat → Service interruption: telecomheat read as Service interruption infers an effect of heat on a service.
  - K-093 gridheat → Service interruption: gridheat read as Service interruption infers an effect; K-074 (Heat during power outage) is the exact reading.
  - K-094 peakdemand \| power → Electricity supply: peakdemand read as Electricity supply: demand is not supply.
  - K-096 kitchenheat → Reduce internal heat gains: kitchenheat read as Reduce internal heat gains infers a mechanism; K-084 (Kitchen and cooking space) is the exact reading.
  - K-097 workrest → Support body recovery: workrest read as Support body recovery infers what rest does.
  - K-098 ews → Enable early action: ews read as Enable early action infers what a warning achieves; K-106 (Information and warning) is the exact reading.
  - K-099 riskcarrier → Transfer residual risk: riskcarrier read as Transfer residual risk is a function, not the entry; K-114 (Risk carrier) is the exact reading.
  - K-104 passivecooling → Roof insulation: passivecooling read as Roof insulation is narrower than the entry.
  - K-105 workrest → Paid rest break: workrest read as Paid rest break adds pay, which the entry does not state.
  - K-107 firstaid → Heat awareness and training: firstaid read as Heat awareness and training is broader than first aid.
  - K-109 socialprotection → Social and financial protection measure: socialprotection read as a social and financial protection measure is close, but K-110 and the social protection collection carry the programme reading; held to avoid two readings of one entry.
  - K-113 chiefheatofficer → Convenor: chiefheatofficer read as Convenor infers a role from a title.
  - K-116 riskcarrier → Reinsurance: riskcarrier read as Reinsurance is narrower than the entry.
  - K-118 cobenefits → Ancillary benefit: cobenefits read as Ancillary benefit is close, but a benefit term reads as an outcome; held for the outcome vocabulary decision.
  - K-120 excessdeaths → Avoided heat illness and death: excessdeaths read as Avoided heat illness and death inverts the entry.
  - K-121 coolinggap → Affordable access to cooling: coolinggap read as Affordable access to cooling inverts the entry (a gap, not access).
  - K-122 uhi → Dense settlement: uhi read as Dense settlement infers a cause of the urban heat island.
  - K-123 gridheat → Unreliable electricity supply: gridheat read as Unreliable electricity supply infers a cause.

### How a finding was produced

A reviewed study's result_kind reads measured result, a cost flow's method reads administrative, and a local practice finding's status reads measured; each is the kind of evidence the term names. The tag says how a figure was produced, not that it is right.

- **Cohorts (3, 66 tags on 66 records):** K-063, K-134, K-226
- **Examples:** K-063 measured result → Field measurement and observation (Did high frequency phone surveys during the COVID-19 pandemic include disability questions?; Implementing a climate-resilient and inclusive WASH guidance in Indonesia: A mixed-methods case study); K-134 administrative → Administrative record (f-a-jodhpur-cooling-station; f-bd-narayanganj); K-226 measured → Field measurement and observation (c-airwell-measured; c-bs-milk)

### Population groups the record itself names (decide separately)

Each record is about a group (older persons, persons with disabilities, women, migrant workers and so on) and its id names the group; nothing is inferred about any person. The meaning is sensitive enough to ask for its own decision.

- **Cohorts (15, 15 tags on 15 records):** K-001, K-002, K-003, K-004, K-005, K-041, K-042, K-043, K-044, K-045, K-046, K-047, K-048, K-049, K-050
- **Examples:** K-001 older \| older people → Older persons (Older people); K-002 disability \| persons with disabilities → Persons with disabilities (Persons with disabilities or long-term illness); K-003 workers → Heat-exposed workers (Workers in heat-exposed jobs)
- **Held inside this group (4):**
  - K-006 settlements → Tenants and informal settlement residents: settlements read as Tenants and informal settlement residents adds tenants, whom the record does not name.
  - K-007 coastal → Coastal setting: coastal people read as Coastal setting turns a group into a place.
  - K-008 remote → Rural setting: remote read as Rural setting: remote is not rural.
  - K-040 p-homebased → Home-based workplace: p-homebased read as Home-based workplace turns a group into a place; K-046 (Home-based workers) is the exact reading.

### Financial instruments and products named by the record (decide separately)

The record's own field names the instrument (grant, equity, insurance). The tag classifies the instrument as described; it does not say money is available, committed or paid, who is eligible, or that anyone holds cover or received a payout. Asked separately because the vocabulary keeps a financing commitment apart from a payment and insurance coverage apart from household receipt.

- **Cohorts (32, 84 tags on 83 records):** K-017, K-066, K-067, K-256, K-263, K-143, K-144, K-145, K-146, K-147, K-148, K-149, K-150, K-151, K-152, K-153, K-154, K-155, K-156, K-157, K-158, K-159, K-160, K-161, K-162, K-163, K-164, K-165, K-166, K-167, K-168, K-169
- **Examples:** K-017 heat-insurance → Insurance (Arbol; AXA Climate - parametric heat-risk solutions); K-066 grant → Grant (Asia Climate Solutions design grant; Community Resilience Partnership Program Trust Fund); K-067 equity → Equity investment (GCF funding through accredited entities)

### Actions on the map, read as kinds of measure

An action's id names a kind of measure (efficient air conditioning, cooling centres, social protection, a heat action plan, heat-tolerant seed, farm-gate cold storage).

- **Cohorts (12, 12 tags on 12 records):** K-208, K-209, K-210, K-211, K-212, K-213, K-215, K-216, K-219, K-220, K-221, K-222
- **Examples:** K-208 greencity → Urban trees and green cover (Green, cool cities); K-209 coolbydesign → Built-environment measure (Cool by design); K-210 efficientac → Air conditioning and mechanical cooling (Efficient air conditioners within reach)
- **Held inside this group (5):**
  - K-206 children \| childwater → Children: an action about children's drinking water read as Children: a measure is not a population.
  - K-207 animalcool → Livestock and fishery loss: animalcool read as Livestock and fishery loss: a measure is not the harm it answers; K-222 is the exact reading.
  - K-214 coolhousing → Building regulation: coolhousing read as Building regulation infers a mandate the action does not state.
  - K-217 coolnights → Overnight recovery: coolnights read as Overnight recovery infers what the action achieves.
  - K-218 heatbudget → Public budget: heatbudget read as Public budget infers a financing commitment.

## Held groups, and what would settle each

### Observed, modelled: distinctions the vocabulary would lose (4 cohorts, 75 tags)

"Observed" (K-133 cost flows, K-225 local practice findings) is read as Field measurement and observation, which would merge what people observed or report with what was measured: the distinction the owner asked to keep. "Modelled" (K-064, K-227) is read as Simulation modelling, which excludes economic models, and the field does not say which kind of model a record used.

- **Cohorts:** K-064, K-133, K-225, K-227
- **Would settle it:** A term for reported observation, kept apart from measurement, and a reading of each modelled record's method; or hold.

### Systems and sectors a record touches (29 cohorts, 514 tags)

The systems, sys and channel fields say which systems a record touches, so the tag reads only as "relates to", the weakest kind; and the site's energy system (fuels, power plants, demand) is broader than Electricity supply, whose definition excludes a household's ability to pay. The cost-flow channel is itself Common Shade's editorial reading.

- **Cohorts:** K-027, K-028, K-029, K-030, K-031, K-032, K-033, K-034, K-126, K-127, K-128, K-129, K-130, K-131, K-132, K-291, K-292, K-293, K-294, K-295, K-296, K-297, K-306, K-307, K-308, K-309, K-310, K-311, K-312
- **Would settle it:** A decision that "relates to" is meant, and either a broader energy term or energy left unmapped.

### Roles and institutional descriptions (9 cohorts, 219 tags)

A heat network role (funders, research), membership of the funders list and a partner role on an insurance product describe an organisation; read as Funder, Evidence provider, Implementer or Risk carrier they would say what it does for an action. A research organisation is not by that fact an evidence provider for a given action, a funder is not the funder of a given one, and an insurer named on a product is not by that fact the body that holds the risk.

- **Cohorts:** K-065, K-170, K-171, K-172, K-173, K-174, K-175, K-257, K-258
- **Would settle it:** Each role read against an action, with its source; or the role terms read as descriptions only.

### Stage and status of a commitment, product or activity (35 cohorts, 87 tags)

These record implementation status (proposed, announced, adopted, delivered, active, paused, ended), which the owner's conditions leave out. Adoption is not implementation, delivered is not operational, and an active product is not cover anyone holds.

- **Cohorts:** K-025, K-026, K-176, K-177, K-178, K-179, K-180, K-181, K-182, K-183, K-184, K-185, K-186, K-187, K-188, K-189, K-190, K-191, K-192, K-193, K-194, K-195, K-196, K-197, K-198, K-199, K-200, K-201, K-202, K-203, K-204, K-205, K-259, K-260, K-261
- **Would settle it:** A decision on status terms, which date and source each status carries, and when a status goes stale.

### Time horizon of an action (2 cohorts, 27 tags)

An action's when field reads years or decade, read as Long-term risk reduction, whose definition says the action lowers heat risk: an effect, not a horizon. Climate season and action timing stay apart.

- **Cohorts:** K-223, K-224
- **Would settle it:** A time-horizon term without an effect in its definition; or hold.

### Equity provisions read as conditions or outcomes (12 cohorts, 12 tags)

A provision (water and toilets, tenure, earnings, rest, care, participation, funding) is read as a vulnerability (Household water insecurity, Insecure tenure), an outcome (Income continuity, Reduced care burden) or a status (Institutionalised). Each reading inverts or extends the provision, and one value reaches up to three terms.

- **Cohorts:** K-051, K-052, K-053, K-054, K-055, K-056, K-057, K-058, K-059, K-060, K-061, K-062
- **Would settle it:** Provision terms, or an exact reading per provision; or hold.

### Vicious cycles read as their consequences (16 cohorts, 16 tags)

A cycle record describes a causal chain; a tag to a consequence or a service (Heat-related death, Learning disruption, Health services) could be read as the site asserting the chain. The three readings as feedback terms (K-250 to K-252) are identities, but K-250 names Cooling demand feedback, which the edition keeps apart from its excluded pair, so the group is held together.

- **Cohorts:** K-240, K-241, K-242, K-243, K-244, K-245, K-246, K-247, K-248, K-249, K-250, K-251, K-252, K-253, K-254, K-255
- **Would settle it:** A decision that a cycle may be classified by its consequences as "about", not "causes"; or hold.

## Evidence statements left as drafts by D-0059, corrected

Each corrected form uses only words the source check already holds; nothing new was researched. A term a correction relies on that the check has not yet confirmed is listed, and the statement waits for a re-run of the check before it can be applied. Every limitation of the drafts is kept.

| Statement | State | Proposed form | Corrected claim | Limitation | Waits for |
|---|---|---|---|---|---|
| ev4a-m04 | corrected: fold into ev4a-m01 as a finding | `solution:passive_public_shade_structures studiedIn study:src-mh-jareemit` (valid) | In the same field trial, flat shades of three roofing materials (polycarbonate, galvanized steel and HDPE tarpaulin) and two tree canopies were compared; the study reports the polycarbonate shade warmer than the other two materials and the space under a sparse canopy the warmest, for the variable its findings sentence names. | One trial on a parking area built to imitate market shelters. Roof surface temperature, air temperature, mean radiant temperature and a modelled comfort index are different variables; none is a health outcome. | the findings sentence's variable (surface temperature, air temperature, mean radiant temperature or physiological equivalent temperature) |
| ev4a-b01 | corrected: a protocol requirement, kept apart from implementation | no edge: a qualifier | Early action protocol EAP2023BD05 for heatwaves in Dhaka sets a pre-activation trigger (a forecast from ECMWF and/or GFS of at least 38 degrees Celsius for 2 consecutive days or more, with a heat index of 38 or more) and an activation trigger (a forecast from the Bangladesh Meteorological Department and either ECMWF or GFS of 38 degrees Celsius for 2 consecutive days or more, with a heat index of 38), with an expected lead time of 2-3 days for activation. | A documented requirement of the protocol: when action is set to start. It is not an activation, not delivery and not a measured warning time. | 5-7 days (the pre-activation lead time, in the checked text but not a checked term) |
| ev4a-b02 | corrected: event, date, actor and source confirmed from the checked document | `organisations:bdrcs implements CS-C-000136` (valid) | The Bangladesh Red Crescent Society activated its heatwave early action protocol (EAP2023BD05) for Dhaka city; the IFRC operation document MDRBD032 records the trigger date as 21 April 2024. | An activation on one date. It does not report what was delivered, to whom or with what effect; the lead time in the document is the protocol's, not a measured warning time. | has activated its Early Action Protocol (the actor sentence, in the checked text but not a checked term) |
| ev4a-b03 | corrected: roles, units, amount and period kept apart | `organisations:bdrcs implements CS-C-000136` (valid) | The final report of operation MDRBD032 records multipurpose cash grants in Dhaka after the 21 April 2024 activation: 4,000 slum dwellers (18,000 people) received support, each household BDT 5,000 (about 50 per cent of the minimum expenditure basket), and 243 households a further BDT 2,500, paid through a financial service provider by mobile money transfer. | Receipt as the society's own report records it. The report counts slum dwellers and people for the same grants and pays per household, so the unit is the report's; no payment date is given in the checked words; it does not show how the money was used or what it changed. | Each household received BDT 5,000; 243 households; mobile money transfers |

Why each changed:

- **ev4a-m04:** Same article as ev4a-m01 (one MDPI paper, staged twice). The checked words show what was measured: roof sheet surface temperature by a sensor attached to each roofing material, air temperature and mean radiant temperature beneath each shade, and physiological equivalent temperature calculated with RayMan 1.2 (a modelled comfort index). They do not say which of these the finding "cooler" refers to. Reading it as reduced exposure to Radiant heat load would overstate it. Proposed: no reducesExposureTo edge; record the materials comparison as a finding of ev4a-m01, naming the variable once a re-check of the same source confirms the findings sentence's own words.
- **ev4a-b01:** A protocol states when action would start; it is neither an activation nor delivery, and implements would read it as implementation. The checked words also show two triggers, not one, and that the activation trigger needs the national meteorological department's forecast. Proposed: keep it as the trigger qualifier of the protocol (the form ev4a-v01 took), not a graph edge; ev4a-b02 carries the implementation.
- **ev4a-b02:** Event: activation of early action protocol EAP2023BD05 for Dhaka city. Date: trigger date 21/04/2024 (a checked term). Actor: the Bangladesh Red Crescent Society, which the activation document says has activated its protocol (the document also names IFRC support in the protocol). Source: the IFRC operation MDRBD032 activation document, with a news item that gives the same date. The object becomes Anticipatory action (an intervention), which implements allows; Enable early action is a mechanism.
- **ev4a-b03:** The final report presents the grants as the society's key achievements under the protocol (delivery), paid through a financial service provider by mobile money transfer (the payment channel). Who financed them is not established in the checked words: the activation document gives the operation's budget (CHF 499,930), not its source, so no finances edge is proposed. Units: the report counts 4,000 slum dwellers (18,000 people) and says each household received BDT 5,000, about 50 per cent of the minimum expenditure basket; 243 households received a further BDT 2,500. Proposed: no separate edge; a delivery qualifier of ev4a-b02 with these figures as the report states them, and Household receipt as receipt the report records, not verified independently.

The other 13 statements keep the state the first packet gave them (`evidence-statements.csv`).

## What approval would and would not mean

- A classification says what a record describes: a setting, a climate, a measure, a kind of measure, a method, a group or an instrument. It never reports delivery, effectiveness, measured outcomes, endorsement or eligibility, and the page says so beside every one.
- A tag is held the moment its record, field value, lookup or term changes. Navigation links are never counted as evidence.
- Approving is reversible: removing a cohort from the decision holds its tags at the next build; earlier editions stay downloadable as they were.
