# Phase 6.2A approval packet 01f16fcaa0efa0d0

One packet for every decision this phase leaves open: 311 ready cohorts of exact classifications (2651 tags on 1322 records) and 18 evidence statements from the five investigations. Nothing here is approved. Packet version 6.2A-1; written by `node tools/taxonomy/packet-62a.js` from `tools/taxonomy/cohorts-62a.js`, never by hand.

## How to decide in one instruction

Reply with one sentence in any of these forms. A string alone never confers approval: the decision is recorded with this packet's hash, and `--apply` refuses if any cohort, member or fingerprint has changed since.

- **All ready cohorts except the flagged one:** "I approve every ready cohort in packet 01f16fcaa0efa0d0 except K-290, as decision D-0058."
- **By collection:** "I approve the ready cohorts for consequences, loops, levers and cities in packet 01f16fcaa0efa0d0, as decision D-0058."
- **By list:** "I approve cohorts K-001, K-020 and K-206 in packet 01f16fcaa0efa0d0, as decision D-0058."
- **Evidence statements:** "I approve evidence statements ev4a-m01, ev4a-m04, ev4a-b01 and ev4a-b02 as written, and the restatements of ev4a-b03, as decision D-0059."
- **Reject or hold:** "Reject K-290 and correct the lookup", "Hold every systems-field cohort", or "Hold everything in packet 01f16fcaa0efa0d0".

What happens next, with no further question to you: the decision is recorded in the approvals registry with the cohort list and this packet hash; `node tools/taxonomy/cohorts-62a.js --apply D-0058` writes one entity and one assignment per member and binds each to its record's fingerprint, the term's content hash and the decision; the site is rebuilt and every check runs; the edition, the record index and every term page then list the records. A member whose record changed since this packet is refused by name and stays unclassified.

## Where things stand, collection by collection

Records and tags are counted apart. *Exact*: records with at least one tag read straight from a controlled field value or the collection itself. *Public term*: those whose tag names a term in the public edition and repeats no negative control. *Ambiguous*: records with an inferred tag or an open question. *Unsupported*: records with a field whose value the lookup does not map. *Awaiting*: records waiting on this decision. *Connected*: records the public edition classifies today.

| Collection | Eligible | Processed | Approved | Exact | Public term | Ambiguous | Unsupported | Awaiting | Connected | Ready cohorts |
|---|---:|---:|---:|---:|---:|---:|---:|---:|---:|---:|
| Systems heat runs through (`systems`) | 10 | 10 | 0 | 7 | 7 | 0 | 3 | 7 | 0 | 7 |
| Consequences (`consequences`) | 92 | 92 | 0 | 63 | 63 | 11 | 29 | 63 | 0 | 8 |
| Vicious cycles (`loops`) | 22 | 22 | 0 | 22 | 22 | 2 | 0 | 22 | 0 | 17 |
| Actions (levers) (`levers`) | 37 | 37 | 0 | 32 | 32 | 21 | 8 | 32 | 0 | 19 |
| Solutions (`solutions`) | 131 | 131 | 0 | 131 | 131 | 93 | 130 | 131 | 1 | 34 |
| Solutions (later batches) (`solutions_sx`) | 20 | 20 | 0 | 20 | 20 | 5 | 0 | 20 | 0 | 8 |
| Local practices (`lk_practices`) | 80 | 80 | 0 | 80 | 80 | 30 | 7 | 80 | 0 | 11 |
| Local practice findings (`lk_claims`) | 250 | 250 | 0 | 78 | 78 | 101 | 71 | 78 | 0 | 3 |
| Research studies (`evidence_studies`) | 122 | 122 | 0 | 33 | 33 | 77 | 32 | 33 | 0 | 2 |
| Knowledge base records (`kb_records`) | 43 | 43 | 0 | 0 | 0 | 6 | 0 | 0 | 0 | 0 |
| City profiles (`cities`) | 25 | 25 | 0 | 25 | 25 | 0 | 0 | 25 | 0 | 1 |
| Country heat plans (`national`) | 2 | 2 | 0 | 0 | 0 | 0 | 0 | 0 | 0 | 0 |
| Past heatwaves (`heatwaves`) | 10 | 10 | 0 | 10 | 10 | 2 | 0 | 10 | 0 | 2 |
| India heat action plans (`hap_archive`) | 147 | 147 | 0 | 85 | 85 | 115 | 23 | 85 | 0 | 2 |
| Worked examples (`worked_examples`) | 5 | 5 | 0 | 0 | 0 | 2 | 0 | 0 | 0 | 0 |
| Organisations (`organisations`) | 389 | 389 | 0 | 148 | 148 | 51 | 190 | 148 | 0 | 2 |
| Funders (`funding_organisations`) | 38 | 38 | 0 | 38 | 38 | 0 | 0 | 38 | 0 | 1 |
| Funding programmes (`funding_programmes`) | 32 | 32 | 0 | 27 | 27 | 2 | 5 | 27 | 0 | 2 |
| Heat opportunities (`opportunities`) | 21 | 21 | 0 | 9 | 9 | 4 | 11 | 9 | 0 | 1 |
| Insurance products (`insurance_products`) | 48 | 48 | 0 | 45 | 45 | 31 | 34 | 45 | 0 | 63 |
| Social protection schemes (`social_protection`) | 55 | 55 | 0 | 55 | 55 | 3 | 44 | 55 | 0 | 2 |
| Businesses offering protection (`businesses`) | 192 | 192 | 0 | 189 | 189 | 48 | 24 | 189 | 0 | 15 |
| City heat activities (`city_ecosystem_activities`) | 83 | 83 | 0 | 19 | 19 | 66 | 1 | 19 | 0 | 2 |
| Where heat's costs land (`heat_economy_flows`) | 97 | 97 | 0 | 78 | 78 | 25 | 54 | 78 | 0 | 9 |
| Who keeps protection running (`protections`) | 11 | 11 | 0 | 0 | 0 | 1 | 0 | 0 | 0 | 0 |
| Heat tools (`heat_tools`) | 40 | 40 | 0 | 16 | 16 | 8 | 39 | 16 | 0 | 6 |
| Open questions (`learning_questions`) | 62 | 62 | 0 | 0 | 0 | 0 | 0 | 0 | 0 | 0 |
| Signals (`signals`) | 79 | 79 | 0 | 38 | 38 | 17 | 6 | 38 | 0 | 3 |
| People at risk (`at_risk`) | 10 | 10 | 0 | 8 | 8 | 2 | 2 | 8 | 0 | 8 |
| Glossary terms (`glossary`) | 96 | 96 | 0 | 44 | 43 | 12 | 0 | 43 | 0 | 55 |
| People and settings (equity) (`equity_people`) | 10 | 10 | 0 | 10 | 10 | 0 | 0 | 10 | 0 | 11 |
| Provisions (equity) (`equity_provisions`) | 10 | 10 | 0 | 8 | 8 | 2 | 0 | 8 | 0 | 12 |
| Cool places (`cool_places`) | 8 | 8 | 0 | 5 | 5 | 1 | 2 | 5 | 0 | 5 |
| Where plans stall (`stalls`) | 7 | 7 | 0 | 0 | 0 | 0 | 0 | 0 | 0 | 0 |
| **All** | 2284 | 2284 | 0 | 1323 | 1322 | 738 | 715 | 1322 | 1 | 311 |

Today 1 record is publicly classified. Broad semantic integration is **partial**: approving every ready cohort would classify 1322 records; the ambiguous and unsupported records stay unclassified until their lookups or a person's review settle them.

## Cohorts to look at first

- **K-083** (glossary, id = coolingdemand → CS-C-000027 , 1 records): Blocked: the term is not in the public edition. Not in the packet hash; nothing to decide.
- **K-286** (solutions, settings = schools → CS-C-000040 School and childcare, 61 records): Contains the one record already public under D-0057 (passive_public_shade_structures); approving adds the other members only.
- **K-290** (solutions, settings = summer → CS-C-000134 Pre-season preparedness, 67 records): The solutions' settings field reads "summer", a season of use, which the lookup maps to Pre-season preparedness, a phase of action. Recommended: reject, and correct the lookup.
- **Systems-field cohorts** (K-291, K-292, K-293, K-294, K-295, K-296, K-297; 372 tags): The systems field says which systems a record touches. The tag reads as "relates to", the weakest kind in this packet; approve only if "about" is meant that broadly.

## Every ready cohort

Each row is one rule: one collection, one source field, one set of allowed values, one target term. The full member list, with each record's content fingerprint, is in `cohort-members.csv`.

| Cohort | Collection | Source field = allowed values | Target term | Records | Cohort hash |
|---|---|---|---|---:|---|
| K-001 | at_risk | id = older \\| older people | CS-C-000045 Older persons | 1 | `3240f411091d6887` |
| K-002 | at_risk | id = disability \\| persons with disabilities | CS-C-000047 Persons with disabilities | 1 | `757a71f35a130caf` |
| K-003 | at_risk | id = workers | CS-C-000048 Heat-exposed workers | 1 | `a8e50a9d14e5f44d` |
| K-004 | at_risk | id = farmers | CS-C-000054 Smallholder farmers and farm workers | 1 | `89136fda32cb2580` |
| K-005 | at_risk | id = women | CS-C-000056 Women and gender-excluded groups | 1 | `b239650ff10d2e67` |
| K-006 | at_risk | id = settlements | CS-C-000057 Tenants and informal settlement residents | 1 | `cf7fbbe3d3f9f478` |
| K-007 | at_risk | id = coastal | CS-C-000223 Coastal setting | 1 | `2faee5e3a4dd08cc` |
| K-008 | at_risk | id = remote | CS-C-000226 Rural setting | 1 | `e804249a352a962b` |
| K-009 | businesses | segment = passive-buildings | CS-C-000111 Built-environment measure | 10 | `32faf8e8b3dd7a1e` |
| K-010 | businesses | segment = cool-roofs | CS-C-000113 Cool roof | 13 | `8118ec26faad5659` |
| K-011 | businesses | segment = evaporative-cooling | CS-C-000115 Cooling equipment | 15 | `d027a08d238eb447` |
| K-012 | businesses | segment = personal-cooling | CS-C-000115 Cooling equipment | 8 | `844c240063ea8045` |
| K-013 | businesses | segment = efficient-fans | CS-C-000116 Fan | 22 | `28903eff96333ba6` |
| K-014 | businesses | segment = district-cooling | CS-C-000117 Air conditioning and mechanical cooling | 6 | `f0c21cc4547eb9f3` |
| K-015 | businesses | segment = efficient-ac | CS-C-000117 Air conditioning and mechanical cooling | 37 | `c260d92077c44f43` |
| K-016 | businesses | segment = heat-data-warnings | CS-C-000121 Information and warning | 6 | `5efe6501499a503c` |
| K-017 | businesses | segment = heat-insurance | CS-C-000159 Insurance | 9 | `486d36c690f99fa0` |
| K-018 | businesses | segment = heat-resilient-agriculture | CS-C-000231 Agricultural heat measure | 3 | `3828269cf9a751ad` |
| K-019 | businesses | settings = homes | CS-C-000030 Dwelling | 90 | `d69056d50a743118` |
| K-020 | businesses | settings = work | CS-C-000032 Workplace | 175 | `caf5ae13a675f611` |
| K-021 | businesses | settings = schools | CS-C-000040 School and childcare | 58 | `4bbcb313893276d0` |
| K-022 | businesses | settings = clinics | CS-C-000041 Health facility | 38 | `ab9d891a86d87369` |
| K-023 | businesses | settings = summer | CS-C-000134 Pre-season preparedness | 7 | `19b40f892411cc44` |
| K-024 | cities | (collection) = cities | CS-C-000224 Urban setting | 25 | `de2d64fa75a78b70` |
| K-025 | city_ecosystem_activities | status = proposed | CS-C-000209 Concept | 3 | `d510d804e973d675` |
| K-026 | city_ecosystem_activities | status = announced | CS-C-000210 Announced | 16 | `ef3af714a6a1267c` |
| K-027 | consequences | sys = energy | CS-C-000085 Electricity supply | 7 | `54d8c301084d7b6c` |
| K-028 | consequences | sys = energy \\| power | CS-C-000085 Electricity supply | 2 | `c140dae12ccb0cc6` |
| K-029 | consequences | sys = water | CS-C-000086 Water services | 8 | `3b902c561a1b48ca` |
| K-030 | consequences | sys = health | CS-C-000087 Health services | 13 | `adbc925fd7c00f7c` |
| K-031 | consequences | sys = education | CS-C-000088 Education | 4 | `5230fc78efd49ef2` |
| K-032 | consequences | sys = food | CS-C-000089 Food system | 10 | `943ee96dc9285015` |
| K-033 | consequences | sys = work | CS-C-000090 Work and household economy | 10 | `dd1080729afd14bf` |
| K-034 | consequences | sys = gov | CS-C-000091 Governance and public finance | 9 | `b809281d8a04012e` |
| K-035 | cool_places | id = homes | CS-C-000030 Dwelling | 1 | `ba83bf9ee46e2339` |
| K-036 | cool_places | id = work | CS-C-000032 Workplace | 1 | `e06a53a00b6f687f` |
| K-037 | cool_places | id = markets | CS-C-000034 Market or vending area | 1 | `2f1b5f151ebb3b8e` |
| K-038 | cool_places | id = schools | CS-C-000040 School and childcare | 1 | `cf9522293fcf2206` |
| K-039 | cool_places | id = waiting | CS-C-000042 Transit stop and waiting area | 1 | `85d3ae8b39bb98b3` |
| K-040 | equity_people | id = p-homebased | CS-C-000033 Home-based workplace | 1 | `81d581621ffd0a28` |
| K-041 | equity_people | id = children \\| newborns \\| p-children | CS-C-000044 Children | 1 | `445eed06a1256c4f` |
| K-042 | equity_people | id = older people \\| p-older | CS-C-000045 Older persons | 1 | `fa86f7a4972fbcae` |
| K-043 | equity_people | id = p-pregnancy | CS-C-000046 Pregnant and postpartum women | 1 | `87adb03fc0a0359d` |
| K-044 | equity_people | id = p-disability | CS-C-000047 Persons with disabilities | 1 | `fcbdec47c5985939` |
| K-045 | equity_people | id = p-informal | CS-C-000050 Informal workers | 1 | `2c6d3e6ab29bb62e` |
| K-046 | equity_people | id = home-based workers \\| p-homebased | CS-C-000052 Home-based workers | 1 | `8d1a62b2ff575bf0` |
| K-047 | equity_people | id = migrant workers \\| p-migrant | CS-C-000053 Migrant workers | 1 | `c6c179e36ff284c7` |
| K-048 | equity_people | id = caregivers \\| p-carers | CS-C-000055 Carers | 1 | `5a525d3d2257368e` |
| K-049 | equity_people | id = p-gender | CS-C-000056 Women and gender-excluded groups | 1 | `d973db152479d106` |
| K-050 | equity_people | id = p-tenants | CS-C-000057 Tenants and informal settlement residents | 1 | `bc96914834034528` |
| K-051 | equity_provisions | id = v-sanitation | CS-C-000060 Household water insecurity | 1 | `3fdd3ec5c85fb163` |
| K-052 | equity_provisions | id = v-tenure | CS-C-000061 Insecure tenure | 1 | `caf00e0fb3797edd` |
| K-053 | equity_provisions | id = v-earnings | CS-C-000063 Income insecurity | 1 | `54dfbabdfdb1f456` |
| K-054 | equity_provisions | id = v-access | CS-C-000064 Restricted mobility | 1 | `02943b7bccaf67b1` |
| K-055 | equity_provisions | id = v-participation | CS-C-000065 Limited decision authority | 1 | `30c02097550dd62a` |
| K-056 | equity_provisions | id = v-workrest | CS-C-000068 Insecure work | 1 | `bef84a464173f6ce` |
| K-057 | equity_provisions | id = v-earnings | CS-C-000106 Stabilise income | 1 | `1236b2449650155d` |
| K-058 | equity_provisions | id = v-earnings | CS-C-000201 Income continuity | 1 | `a888caeb0d141c41` |
| K-059 | equity_provisions | id = v-care | CS-C-000204 Reduced care burden | 1 | `e296ce88b7f7a04a` |
| K-060 | equity_provisions | id = v-participation | CS-C-000206 Decision-making agency | 1 | `81fda61329a42cb4` |
| K-061 | equity_provisions | id = v-access | CS-C-000207 Equitable access | 1 | `272fe8497bb5f8ee` |
| K-062 | equity_provisions | id = v-funding | CS-C-000216 Institutionalised | 1 | `375b236b0df174c9` |
| K-063 | evidence_studies | review.result_kind = measured result | CS-C-000187 Field measurement and observation | 19 | `8a6a35823c7e7c94` |
| K-064 | evidence_studies | review.result_kind = modelled result | CS-C-000188 Simulation modelling | 14 | `68fe56e5d788c629` |
| K-065 | funding_organisations | (collection) = funding_organisations | CS-C-000145 Funder | 38 | `04403366acd90e77` |
| K-066 | funding_programmes | instruments = grant | CS-C-000155 Grant | 27 | `f6e282facdf91f64` |
| K-067 | funding_programmes | instruments = equity | CS-C-000158 Equity investment | 1 | `8f0f9bfb70f1761a` |
| K-068 | glossary | id = heatwave | CS-C-000002 Heatwave | 1 | `b8f241e3ffc1d1e3` |
| K-069 | glossary | id = hotnights | CS-C-000003 Hot night | 1 | `372fbf3c6e77432d` |
| K-070 | glossary | id = wetbulb | CS-C-000004 Humid heat | 1 | `ac6f3568cc0ab28f` |
| K-071 | glossary | id = uhi \\| urban heat island | CS-C-000008 Urban heat island | 1 | `49b6d1da9b24dbc9` |
| K-072 | glossary | id = homeheat | CS-C-000009 Indoor overheating | 1 | `11be9645b8482020` |
| K-073 | glossary | id = mrt | CS-C-000010 Radiant heat load | 1 | `a19365b80785f002` |
| K-074 | glossary | id = gridheat | CS-C-000011 Heat during power outage | 1 | `846693eeef69d6b5` |
| K-075 | glossary | id = air temperature \\| airtemp | CS-C-000014 Air temperature | 1 | `a659706646e7bae2` |
| K-076 | glossary | id = heatwave | CS-C-000017 Departure from normal temperature | 1 | `c3aaa34c0a3c42de` |
| K-077 | glossary | id = land surface temperature \\| lst \\| surface temperature | CS-C-000018 Land surface temperature | 1 | `0c0b9c9b33834fc5` |
| K-078 | glossary | id = mean radiant temperature \\| mrt | CS-C-000019 Mean radiant temperature | 1 | `d76a6d91e23df9d7` |
| K-079 | glossary | id = heatstress | CS-C-000021 Heat stress index | 1 | `aa8d5839e38b09d9` |
| K-080 | glossary | id = wet-bulb temperature \\| wetbulb | CS-C-000022 Wet-bulb temperature | 1 | `4d69f269e86f7896` |
| K-081 | glossary | id = wbgt | CS-C-000023 Wet bulb globe temperature (WBGT) | 1 | `28166d77fc8925ee` |
| K-082 | glossary | id = heat index \\| heatindex | CS-C-000025 Heat index | 1 | `b76168a1a29ef803` |
| K-084 | glossary | id = kitchenheat | CS-C-000031 Kitchen and cooking space | 1 | `04cf83e8622db039` |
| K-085 | glossary | id = kidneyheat | CS-C-000069 Heat-sensitive health condition | 1 | `c466da2ab8316f1a` |
| K-086 | glossary | id = heatstroke | CS-C-000071 Heat-related illness | 1 | `dbe45df0a7f73e80` |
| K-087 | glossary | id = heatexhaustion | CS-C-000071 Heat-related illness | 1 | `7f9886c2f63bb88c` |
| K-088 | glossary | id = excess deaths \\| excessdeaths | CS-C-000072 Heat-related death | 1 | `d88fc78c8101c823` |
| K-089 | glossary | id = mindheat | CS-C-000073 Mental health effects | 1 | `c51e2e0876c1cc2a` |
| K-090 | glossary | id = sleepheat | CS-C-000074 Sleep disruption | 1 | `5977cf58e146a5dc` |
| K-091 | glossary | id = learningloss | CS-C-000077 Learning disruption | 1 | `ab21a61ff006b225` |
| K-092 | glossary | id = telecomheat | CS-C-000081 Service interruption | 1 | `ac0c05e3fb47ee32` |
| K-093 | glossary | id = gridheat | CS-C-000081 Service interruption | 1 | `bc68f02359324b1f` |
| K-094 | glossary | id = peakdemand \\| power | CS-C-000085 Electricity supply | 1 | `1af099d75c319b67` |
| K-095 | glossary | id = vicious cycle \\| viciouscycle | CS-C-000092 Heat feedback loop | 1 | `897755980c6fe876` |
| K-096 | glossary | id = kitchenheat | CS-C-000100 Reduce internal heat gains | 1 | `24d39a6c04da2b6e` |
| K-097 | glossary | id = workrest | CS-C-000102 Support body recovery | 1 | `f702252d849ea8ee` |
| K-098 | glossary | id = ews | CS-C-000104 Enable early action | 1 | `849f2d9c1b2b6b94` |
| K-099 | glossary | id = riskcarrier | CS-C-000107 Transfer residual risk | 1 | `f3cb4680f0b3f028` |
| K-100 | glossary | id = nbs | CS-C-000109 Nature-based measure | 1 | `d8a57246588109c5` |
| K-101 | glossary | id = urbantrees | CS-C-000110 Urban trees and green cover | 1 | `c6331b99713a6cc1` |
| K-102 | glossary | id = shade \\| shadegap | CS-C-000112 Shade structure | 1 | `adf7b19e43cfa428` |
| K-103 | glossary | id = cool roof \\| coolroof | CS-C-000113 Cool roof | 1 | `a484a2133bef53fb` |
| K-104 | glossary | id = passivecooling | CS-C-000114 Roof insulation | 1 | `404713bc9b680b46` |
| K-105 | glossary | id = workrest | CS-C-000119 Paid rest break | 1 | `fa366d0eb765a15d` |
| K-106 | glossary | id = ews | CS-C-000121 Information and warning | 1 | `f08667caf0daf3dc` |
| K-107 | glossary | id = firstaid | CS-C-000123 Heat awareness and training | 1 | `59009aaacd659c41` |
| K-108 | glossary | id = cooling centre \\| coolingcentre | CS-C-000124 Cooling place | 1 | `e81a978219133c83` |
| K-109 | glossary | id = socialprotection | CS-C-000126 Social and financial protection measure | 1 | `2c520953bdbdde17` |
| K-110 | glossary | id = shockresponsive | CS-C-000127 Social protection programme | 1 | `85aa42ad8ba25f44` |
| K-111 | glossary | id = hap \\| heat action plan | CS-C-000131 Heat action plan | 1 | `68c892808a1b0c81` |
| K-112 | glossary | id = anticipatory \\| anticipatory action | CS-C-000136 Anticipatory action | 1 | `fa0dfe0661e1ea79` |
| K-113 | glossary | id = chiefheatofficer | CS-C-000151 Convenor | 1 | `f31169e3283d327e` |
| K-114 | glossary | id = risk carrier \\| riskcarrier | CS-C-000152 Risk carrier | 1 | `cf73d622ed815625` |
| K-115 | glossary | id = parametric | CS-C-000160 Parametric insurance | 1 | `2c00ace048716a17` |
| K-116 | glossary | id = riskcarrier | CS-C-000161 Reinsurance | 1 | `35273d32ba7f7491` |
| K-117 | glossary | id = trigger | CS-C-000171 Index trigger | 1 | `af94491e7112f4ac` |
| K-118 | glossary | id = cobenefits | CS-C-000183 Ancillary benefit | 1 | `1d52ff80064778ab` |
| K-119 | glossary | id = thermal comfort \\| thermalcomfort | CS-C-000199 Thermal comfort | 1 | `48cb27cd885529fd` |
| K-120 | glossary | id = excessdeaths | CS-C-000200 Avoided heat illness and death | 1 | `d86cea44917eeaa2` |
| K-121 | glossary | id = coolinggap | CS-C-000205 Affordable access to cooling | 1 | `6e7b3e989f3bb626` |
| K-122 | glossary | id = uhi | CS-C-000227 Dense settlement | 1 | `dee62daf2f1011ae` |
| K-123 | glossary | id = gridheat | CS-C-000230 Unreliable electricity supply | 1 | `0b926bc0a92c32a3` |
| K-124 | hap_archive | document_type = HAP \\| heat action plan | CS-C-000131 Heat action plan | 17 | `29248e0403f454e4` |
| K-125 | hap_archive | document_type = HAP | CS-C-000131 Heat action plan | 68 | `2dc298822139702c` |
| K-126 | heat_economy_flows | channel = energy | CS-C-000085 Electricity supply | 7 | `cd4e11fce5cbee5e` |
| K-127 | heat_economy_flows | channel = water | CS-C-000086 Water services | 1 | `e620c52b33688b0e` |
| K-128 | heat_economy_flows | channel = health | CS-C-000087 Health services | 16 | `5fa5aeab54e4caf0` |
| K-129 | heat_economy_flows | channel = food | CS-C-000089 Food system | 5 | `2e3fed65169c35fb` |
| K-130 | heat_economy_flows | channel = work | CS-C-000090 Work and household economy | 21 | `22a89140be959c07` |
| K-131 | heat_economy_flows | channel = household | CS-C-000090 Work and household economy | 7 | `115cd5d89e233ebe` |
| K-132 | heat_economy_flows | channel = public | CS-C-000091 Governance and public finance | 15 | `e44947c9ee3fdfae` |
| K-133 | heat_economy_flows | method = observed | CS-C-000187 Field measurement and observation | 15 | `08ab1ad2f3f60aa4` |
| K-134 | heat_economy_flows | method = administrative | CS-C-000189 Administrative record | 15 | `2129743113493611` |
| K-135 | heat_tools | heat_metrics = air_temperature | CS-C-000014 Air temperature | 4 | `651d7188bc28c8a9` |
| K-136 | heat_tools | heat_metrics = mean_radiant_temperature | CS-C-000019 Mean radiant temperature | 1 | `76dca30a0e13e838` |
| K-137 | heat_tools | heat_metrics = wbgt | CS-C-000023 Wet bulb globe temperature (WBGT) | 4 | `011a88482190ffe5` |
| K-138 | heat_tools | heat_metrics = utci | CS-C-000024 Universal Thermal Climate Index (UTCI) | 1 | `b80c8acdb58d1a01` |
| K-139 | heat_tools | heat_metrics = heat_index | CS-C-000025 Heat index | 2 | `1b8b19bb18b0f1c4` |
| K-140 | heat_tools | resource_type = warning_service | CS-C-000122 Heat early warning service | 7 | `b9980ddbd0c12eca` |
| K-141 | heatwaves | (collection) = heatwave \\| heatwaves | CS-C-000002 Heatwave | 4 | `abac521f12ae7e24` |
| K-142 | heatwaves | (collection) = heatwaves | CS-C-000002 Heatwave | 6 | `8150beaf8073f7f1` |
| K-143 | insurance_products | category = product version prod-axa_hk_2024 category="direct-heat" | CS-C-000159 Insurance | 1 | `c47c149e25316ecf` |
| K-144 | insurance_products | category = product version prod-ushma_kavach category="direct-heat" | CS-C-000159 Insurance | 1 | `64e43ff759cca69d` |
| K-145 | insurance_products | category = product version prod-sewa_heat_2023 category="direct-heat" | CS-C-000159 Insurance | 1 | `6637a7847867e3f4` |
| K-146 | insurance_products | category = product version prod-sewa_wcs_2024 category="direct-heat" | CS-C-000159 Insurance | 1 | `34f847a304304165` |
| K-147 | insurance_products | category = product version prod-sewa_heat_cyclone_2025 category="direct-heat" | CS-C-000159 Insurance | 1 | `27b5368d272967a0` |
| K-148 | insurance_products | category = product version prod-sewa_heat_rain_2025 category="direct-heat" | CS-C-000159 Insurance | 1 | `2a3bd12333194ce7` |
| K-149 | insurance_products | category = product version prod-vimosewa_heat_2024 category="direct-heat" | CS-C-000159 Insurance | 1 | `06163a5eed253e97` |
| K-150 | insurance_products | category = product version prod-mht_heat_2024 category="direct-heat" | CS-C-000159 Insurance | 1 | `193fad99bb2e46e4` |
| K-151 | insurance_products | category = product version prod-jansahas_digit_2025 category="direct-heat" | CS-C-000159 Insurance | 1 | `c6f5620f8455c975` |
| K-152 | insurance_products | category = product version prod-climatesafe_2025 category="direct-heat" | CS-C-000159 Insurance | 1 | `218a5541cee38215` |
| K-153 | insurance_products | category = product version prod-saral_dairy_2023 category="direct-heat" | CS-C-000159 Insurance | 1 | `9505f840ecf9e001` |
| K-154 | insurance_products | category = product version prod-india_dairy_channels_2023 category="direct-heat" | CS-C-000159 Insurance | 1 | `c8d1569180d455f1` |
| K-155 | insurance_products | category = product version prod-green_delta_dairy category="direct-heat" | CS-C-000159 Insurance | 1 | `6245d5095309e40a` |
| K-156 | insurance_products | category = product version prod-iraq_wfp_2025 category="direct-heat" | CS-C-000159 Insurance | 1 | `98d82f9d60d1295e` |
| K-157 | insurance_products | category = product version prod-france_heat_stress category="direct-heat" | CS-C-000159 Insurance | 1 | `62f93bac4bed943c` |
| K-158 | insurance_products | category = product version prod-uk_dairy_heat_2023 category="direct-heat" | CS-C-000159 Insurance | 1 | `5f948035b7fc366d` |
| K-159 | insurance_products | category = product version prod-axa_climate category="direct-heat" | CS-C-000159 Insurance | 1 | `0af1705a95f62110` |
| K-160 | insurance_products | category = product version prod-descartes_heat category="direct-heat" | CS-C-000159 Insurance | 1 | `5f428f2e4bd5318a` |
| K-161 | insurance_products | category = product version prod-arbol_temperature category="direct-heat" | CS-C-000159 Insurance | 1 | `d4f295d7d98c3876` |
| K-162 | insurance_products | category = product version prod-hillridge_heat category="direct-heat" | CS-C-000159 Insurance | 1 | `253da15e8279fc88` |
| K-163 | insurance_products | category = product version prod-rwbcis_framework category="direct-heat" | CS-C-000159 Insurance | 1 | `08475befc0377310` |
| K-164 | insurance_products | category = product version prod-mht-heat-2026 category="direct-heat" | CS-C-000159 Insurance | 1 | `dcc6b366f05ef55e` |
| K-165 | insurance_products | category = product version prod-hera-india-2026 category="direct-heat" | CS-C-000159 Insurance | 1 | `b0ee2b40557dfa69` |
| K-166 | insurance_products | category = product version prod-vimosewa-heat-v2 category="direct-heat" | CS-C-000159 Insurance | 1 | `9135e251035bd65d` |
| K-167 | insurance_products | category = product version prod-homenet-th-2026 category="direct-heat" | CS-C-000159 Insurance | 1 | `ea9647406a43a6a5` |
| K-168 | insurance_products | category = product version prod-in-digital-retail-heat category="direct-heat" | CS-C-000159 Insurance | 1 | `12b6a24a57850ba1` |
| K-169 | insurance_products | category = product version prod-aidmi-smallbiz-heat-2026 category="direct-heat" | CS-C-000159 Insurance | 1 | `db59fee9dcf52f79` |
| K-170 | insurance_products | partners[].role = funder | CS-C-000145 Funder | 6 | `86851d75dae9b302` |
| K-171 | insurance_products | partners[].role = implementer | CS-C-000147 Implementer | 3 | `8b0f32f7e8f3567b` |
| K-172 | insurance_products | partners[].role = insurer | CS-C-000152 Risk carrier | 15 | `3b3e1ca5076d65c8` |
| K-173 | insurance_products | partners[].role = insurer \\| reinsurer | CS-C-000152 Risk carrier | 3 | `d33873d4d203555a` |
| K-174 | insurance_products | partners[].role = reinsurer | CS-C-000152 Risk carrier | 1 | `a9f2b51746355391` |
| K-175 | insurance_products | partners[].role = pool | CS-C-000152 Risk carrier | 5 | `bf1c52fda39438d5` |
| K-176 | insurance_products | status = product version prod-jpal-gig-heat status="proposed" | CS-C-000209 Concept | 1 | `7e487f1fb2dcc436` |
| K-177 | insurance_products | status = product version prod-homenet-th-2026 status="pilot" | CS-C-000213 Pilot | 1 | `c81e7fe9d37a6adb` |
| K-178 | insurance_products | status = product version prod-aidmi-smallbiz-heat-2026 status="pilot" | CS-C-000213 Pilot | 1 | `8be12543a4c7dbe3` |
| K-179 | insurance_products | status = product version prod-lao_seadrif_2025 status="active" | CS-C-000214 Operational | 1 | `72b6ae21aad7af67` |
| K-180 | insurance_products | status = product version prod-climatesafe_2025 status="active" | CS-C-000214 Operational | 1 | `d1da32fe88ffbbed` |
| K-181 | insurance_products | status = product version prod-axa_climate status="active" | CS-C-000214 Operational | 1 | `28b6d63ea6d137d8` |
| K-182 | insurance_products | status = product version prod-descartes_heat status="active" | CS-C-000214 Operational | 1 | `c8bd5d88268b263d` |
| K-183 | insurance_products | status = product version prod-arbol_temperature status="active" | CS-C-000214 Operational | 1 | `669f603036854ed9` |
| K-184 | insurance_products | status = product version prod-hillridge_heat status="active" | CS-C-000214 Operational | 1 | `ba7a6d3425e47985` |
| K-185 | insurance_products | status = product version prod-ccrif status="active" | CS-C-000214 Operational | 1 | `807aa27aef5477af` |
| K-186 | insurance_products | status = product version prod-arc status="active" | CS-C-000214 Operational | 1 | `b6848e3a32a34c8a` |
| K-187 | insurance_products | status = product version prod-pcric status="active" | CS-C-000214 Operational | 1 | `60aede785173e750` |
| K-188 | insurance_products | status = product version prod-seadrif status="active" | CS-C-000214 Operational | 1 | `c6a4b72af0cf438b` |
| K-189 | insurance_products | status = product version prod-lao_people status="active" | CS-C-000214 Operational | 1 | `c20c4be84b14f752` |
| K-190 | insurance_products | status = product version prod-lao_wfp status="active" | CS-C-000214 Operational | 1 | `6a22d4eb3766076f` |
| K-191 | insurance_products | status = product version prod-nagaland_rain status="active" | CS-C-000214 Operational | 1 | `2512ae4ead41b0d9` |
| K-192 | insurance_products | status = product version prod-celsiuspro-parameterpro status="active" | CS-C-000214 Operational | 1 | `a87a5db8d74c1e61` |
| K-193 | insurance_products | status = product version prod-vimosewa_heat_2024 status="paused" | CS-C-000217 Paused | 1 | `144ccf6acb174536` |
| K-194 | insurance_products | status = product version prod-sewa_heat_2023 status="ended" | CS-C-000218 Discontinued | 1 | `fe45b87459bb2902` |
| K-195 | insurance_products | status = product version prod-sewa_wcs_2024 status="ended" | CS-C-000218 Discontinued | 1 | `7a979e00a8147d8a` |
| K-196 | insurance_products | status = product version prod-sewa_heat_cyclone_2025 status="ended" | CS-C-000218 Discontinued | 1 | `a2f3b3ef17782ad1` |
| K-197 | insurance_products | status = product version prod-sewa_heat_rain_2025 status="ended" | CS-C-000218 Discontinued | 1 | `8f28572162647253` |
| K-198 | insurance_products | status = product version prod-mht_heat_2024 status="ended" | CS-C-000218 Discontinued | 1 | `a707ea6704861031` |
| K-199 | insurance_products | status = product version prod-iraq_wfp_2025 status="ended" | CS-C-000218 Discontinued | 1 | `3226b87671e8b8d7` |
| K-200 | insurance_products | status = product version prod-sl_nndis status="ended" | CS-C-000218 Discontinued | 1 | `4a3c5b24675cd6cd` |
| K-201 | insurance_products | status = product version prod-ph_parametric_pilot status="ended" | CS-C-000218 Discontinued | 1 | `0abda8dcd4661475` |
| K-202 | insurance_products | status = product version prod-ph_catbond2019 status="ended" | CS-C-000218 Discontinued | 1 | `233b88247aadb6d5` |
| K-203 | insurance_products | status = product version prod-mht-heat-2026 status="ended" | CS-C-000218 Discontinued | 1 | `8db79ff5840b6ce3` |
| K-204 | insurance_products | status = product version prod-vimosewa-rain-2024 status="ended" | CS-C-000218 Discontinued | 1 | `9576ea36fbf28508` |
| K-205 | insurance_products | status = product version prod-esewa-heat-2025 status="ended" | CS-C-000218 Discontinued | 1 | `212bfa19052bc9e2` |
| K-206 | levers | id = children \\| childwater | CS-C-000044 Children | 1 | `07e9c5991d3bafe7` |
| K-207 | levers | id = animalcool | CS-C-000080 Livestock and fishery loss | 1 | `5a3025b0f32b3cb4` |
| K-208 | levers | id = greencity | CS-C-000110 Urban trees and green cover | 1 | `cbb61104ab0c39a6` |
| K-209 | levers | id = coolbydesign | CS-C-000111 Built-environment measure | 1 | `de9151b8bf894a41` |
| K-210 | levers | id = efficientac | CS-C-000117 Air conditioning and mechanical cooling | 1 | `ade77d3d07eb8760` |
| K-211 | levers | id = coolingcentres | CS-C-000124 Cooling place | 1 | `12ccc6476846c866` |
| K-212 | levers | id = childwater | CS-C-000125 Drinking water provision | 1 | `0c0edf13c69a1c42` |
| K-213 | levers | id = socialprotection | CS-C-000127 Social protection programme | 1 | `0ad8d72dca7f7762` |
| K-214 | levers | id = coolhousing | CS-C-000129 Building regulation | 1 | `73dff0182e620e3e` |
| K-215 | levers | id = hap | CS-C-000131 Heat action plan | 1 | `7a0439a9424ddb3a` |
| K-216 | levers | id = anticipatory \\| anticipatory action | CS-C-000136 Anticipatory action | 1 | `70fb15805d6e11e4` |
| K-217 | levers | id = coolnights | CS-C-000138 Overnight recovery | 1 | `5932a3b7cf2bd6f7` |
| K-218 | levers | id = heatbudget | CS-C-000164 Public budget | 1 | `972ee62954cba889` |
| K-219 | levers | id = affordable cooling \\| affordablecool | CS-C-000205 Affordable access to cooling | 1 | `1b43d7031a27c074` |
| K-220 | levers | id = heatseed | CS-C-000232 Heat-tolerant crop variety | 1 | `a08a383299ea0fd7` |
| K-221 | levers | id = farmgatecold | CS-C-000233 Farm-gate cold storage | 1 | `e4b2c4a61b00056d` |
| K-222 | levers | id = animalcool | CS-C-000234 Livestock heat measure | 1 | `1f0b92a103395218` |
| K-223 | levers | when = decade | CS-C-000133 Long-term risk reduction | 4 | `7d3611b409df63fd` |
| K-224 | levers | when = years | CS-C-000133 Long-term risk reduction | 23 | `14723e901e26465b` |
| K-225 | lk_claims | status = observed | CS-C-000187 Field measurement and observation | 36 | `70cc4c569fc4001e` |
| K-226 | lk_claims | status = measured | CS-C-000187 Field measurement and observation | 32 | `e3495a8cd62f3d73` |
| K-227 | lk_claims | status = modelled | CS-C-000188 Simulation modelling | 10 | `6ca8edbef5f12bdd` |
| K-228 | lk_practices | climates = hot-humid | CS-C-000221 Humid climate | 44 | `4058ddfc0c9fcf42` |
| K-229 | lk_practices | climates = hot-dry | CS-C-000222 Dry climate | 36 | `b72ffd142502913e` |
| K-230 | lk_practices | heat_type = hot-nights | CS-C-000003 Hot night | 4 | `88c81629791f031f` |
| K-231 | lk_practices | heat_type = humid | CS-C-000004 Humid heat | 49 | `b5e8e3155e54498a` |
| K-232 | lk_practices | heat_type = coastal-humid | CS-C-000004 Humid heat | 4 | `c4cab33b53e130ef` |
| K-233 | lk_practices | heat_type = dry | CS-C-000005 Dry heat | 40 | `9852218733f9e181` |
| K-234 | lk_practices | heat_type = coastal-humid | CS-C-000223 Coastal setting | 4 | `8ce699530aa14f93` |
| K-235 | lk_practices | settings = home | CS-C-000030 Dwelling | 48 | `2493ecc6aa8cfecc` |
| K-236 | lk_practices | settings = work | CS-C-000032 Workplace | 27 | `f44cd6dc5f3b8496` |
| K-237 | lk_practices | settings = public | CS-C-000035 Street and open public space | 14 | `5fafce2967f99cd7` |
| K-238 | lk_practices | settings = neighbourhood \\| public | CS-C-000035 Street and open public space | 1 | `8d475809c23ac0c5` |
| K-239 | loops | (collection) = loops | CS-C-000092 Heat feedback loop | 19 | `853220405ce59633` |
| K-240 | loops | id = soil | CS-C-000006 Concurrent heat and drought | 1 | `5b6103191f6bc706` |
| K-241 | loops | id = energywater | CS-C-000011 Heat during power outage | 1 | `badc3e4d24fde8c4` |
| K-242 | loops | id = energypoverty | CS-C-000059 Energy poverty | 1 | `39c4d11f78d90750` |
| K-243 | loops | id = invisible | CS-C-000072 Heat-related death | 1 | `aafca67aa470c52e` |
| K-244 | loops | id = sleep | CS-C-000074 Sleep disruption | 1 | `6bf97ecd0f827bb9` |
| K-245 | loops | id = school | CS-C-000077 Learning disruption | 1 | `793233e1b5c379b1` |
| K-246 | loops | id = debt | CS-C-000082 Heat-related debt | 1 | `1ca21563438fbdea` |
| K-247 | loops | id = clinic | CS-C-000087 Health services | 1 | `312e7f73b8b5d7bb` |
| K-248 | loops | id = coldgap | CS-C-000089 Food system | 1 | `89b3cfc94086bfba` |
| K-249 | loops | id = reactive | CS-C-000091 Governance and public finance | 1 | `99579945e42e949a` |
| K-250 | loops | id = cooling \\| cooling trap | CS-C-000093 Cooling demand feedback | 1 | `f704020ce4af6b4a` |
| K-251 | loops | id = debt \\| medical-debt trap | CS-C-000094 Heat and debt feedback | 1 | `d7696e407ebac0e8` |
| K-252 | loops | id = farm-debt loop \\| farmdebt | CS-C-000094 Heat and debt feedback | 1 | `98661ce398304597` |
| K-253 | loops | id = school | CS-C-000203 Learning conditions | 1 | `07372cff747f8470` |
| K-254 | loops | id = energywater | CS-C-000229 Unreliable water supply | 1 | `167d337a9d792121` |
| K-255 | loops | id = coldgap | CS-C-000233 Farm-gate cold storage | 1 | `1f1c51a3cc92c611` |
| K-256 | opportunities | instrument = grant | CS-C-000155 Grant | 9 | `09eb5729bf876d35` |
| K-257 | organisations | role = funders | CS-C-000145 Funder | 69 | `ba9b2635dfd49196` |
| K-258 | organisations | role = research | CS-C-000150 Evidence provider | 79 | `69761cc57e67562b` |
| K-259 | signals | stage = announced | CS-C-000210 Announced | 9 | `6dffb4c6bf136656` |
| K-260 | signals | stage = adopted | CS-C-000212 Adopted | 22 | `339d73505a49a496` |
| K-261 | signals | stage = delivered | CS-C-000214 Operational | 7 | `57d1d74d9e60cca8` |
| K-262 | social_protection | (collection) = social_protection | CS-C-000127 Social protection programme | 55 | `c5e9f8ed97fddeff` |
| K-263 | social_protection | type = insurance | CS-C-000159 Insurance | 11 | `e774cdc19e950262` |
| K-264 | solutions | family = Nature-based and rural cooling | CS-C-000109 Nature-based measure | 6 | `6094554d12d6a0a6` |
| K-265 | solutions | family = building_envelope_roofs | CS-C-000111 Built-environment measure | 9 | `0986999503cd3aeb` |
| K-266 | solutions | family = Building envelope: facades, windows and external shading | CS-C-000111 Built-environment measure | 11 | `162c41290e402669` |
| K-267 | solutions | family = ventilation_and_thermal_storage | CS-C-000111 Built-environment measure | 8 | `79c58120e020ebaa` |
| K-268 | solutions | family = materials | CS-C-000111 Built-environment measure | 5 | `cf96967a17b2be5e` |
| K-269 | solutions | family = evaporative_air_cooling | CS-C-000115 Cooling equipment | 2 | `124b087fc4066d39` |
| K-270 | solutions | family = humidity_managed_cooling | CS-C-000115 Cooling equipment | 1 | `2ad681ab5c733a90` |
| K-271 | solutions | family = personal cooling | CS-C-000115 Cooling equipment | 3 | `559706a38dd308ad` |
| K-272 | solutions | family = Fans and fan-assisted cooling | CS-C-000116 Fan | 3 | `3bf2bed572bc6bfb` |
| K-273 | solutions | family = vapour_compression_cooling | CS-C-000117 Air conditioning and mechanical cooling | 1 | `746785c42b4f58b0` |
| K-274 | solutions | family = Work | CS-C-000118 Work arrangement | 7 | `2769dca609c795b3` |
| K-275 | solutions | family = cooled places | CS-C-000124 Cooling place | 1 | `24492a1c0cbd95b2` |
| K-276 | solutions | family = cooled places \\| cooling centre | CS-C-000124 Cooling place | 1 | `0626541c32dd3c68` |
| K-277 | solutions | places = homes | CS-C-000030 Dwelling | 4 | `a9eea5f3095c62aa` |
| K-278 | solutions | places = work | CS-C-000032 Workplace | 1 | `4ffd59982579a87c` |
| K-279 | solutions | places = markets \\| neighbourhoods | CS-C-000034 Market or vending area | 40 | `2afc740b55080a71` |
| K-280 | solutions | places = market \\| markets \\| neighbourhoods | CS-C-000034 Market or vending area | 1 | `8770f321aef99d89` |
| K-281 | solutions | places = markets | CS-C-000034 Market or vending area | 2 | `0fb874d8d2e44031` |
| K-282 | solutions | places = schools | CS-C-000040 School and childcare | 1 | `64dacc8aff2dba6c` |
| K-283 | solutions | places = neighbourhoods \\| waiting | CS-C-000042 Transit stop and waiting area | 11 | `b2a5f42a96f101df` |
| K-284 | solutions | settings = homes | CS-C-000030 Dwelling | 77 | `acc74c158b94ec54` |
| K-285 | solutions | settings = work | CS-C-000032 Workplace | 55 | `3af28516cb1b7c61` |
| K-286 | solutions | settings = schools | CS-C-000040 School and childcare | 61 | `df082315850246eb` |
| K-287 | solutions | settings = school \\| schools | CS-C-000040 School and childcare | 2 | `2c87c89c2bee2efb` |
| K-288 | solutions | settings = clinics | CS-C-000041 Health facility | 51 | `26b31e015be43857` |
| K-289 | solutions | settings = clinic \\| clinics | CS-C-000041 Health facility | 1 | `c832786f67b6f168` |
| K-290 | solutions | settings = summer | CS-C-000134 Pre-season preparedness | 67 | `1b3224f02d119792` |
| K-291 | solutions | systems = energy | CS-C-000085 Electricity supply | 84 | `b214cdcb912481fa` |
| K-292 | solutions | systems = energy \\| power | CS-C-000085 Electricity supply | 1 | `0b3a2ca0b16f2e6e` |
| K-293 | solutions | systems = water | CS-C-000086 Water services | 38 | `43770ad407b8b72c` |
| K-294 | solutions | systems = health | CS-C-000087 Health services | 115 | `ae2101888fed314c` |
| K-295 | solutions | systems = food | CS-C-000089 Food system | 9 | `f90d95bab42deab7` |
| K-296 | solutions | systems = work | CS-C-000090 Work and household economy | 50 | `1f3aea703402abd6` |
| K-297 | solutions | systems = gov | CS-C-000091 Governance and public finance | 75 | `239c91250ddb6abd` |
| K-298 | solutions_sx | climates = hot-humid | CS-C-000221 Humid climate | 15 | `e7a2baecf48471a6` |
| K-299 | solutions_sx | climates = hot-dry | CS-C-000222 Dry climate | 16 | `087d1de520f8e80a` |
| K-300 | solutions_sx | setting = homes | CS-C-000030 Dwelling | 3 | `4678cd5802f7bc82` |
| K-301 | solutions_sx | setting = work | CS-C-000032 Workplace | 3 | `cf7a998d681fb3ae` |
| K-302 | solutions_sx | setting = workplaces | CS-C-000032 Workplace | 2 | `fa434001b33b7b88` |
| K-303 | solutions_sx | setting = farms | CS-C-000037 Farm and field | 10 | `b96e5a58efdee6ce` |
| K-304 | solutions_sx | setting = farms \\| field | CS-C-000037 Farm and field | 1 | `af7b6ce82d9ccbaf` |
| K-305 | solutions_sx | setting = schools | CS-C-000040 School and childcare | 1 | `7b835aac63aab336` |
| K-306 | systems | id = energy | CS-C-000085 Electricity supply | 1 | `ad142d63789ec674` |
| K-307 | systems | id = water | CS-C-000086 Water services | 1 | `aeb75409c758473c` |
| K-308 | systems | id = health | CS-C-000087 Health services | 1 | `ed900a047b26d7bf` |
| K-309 | systems | id = education | CS-C-000088 Education | 1 | `1f3b94deaeff13b0` |
| K-310 | systems | id = food | CS-C-000089 Food system | 1 | `7001d8294c2fc4c4` |
| K-311 | systems | id = work | CS-C-000090 Work and household economy | 1 | `0fa59b9717365941` |
| K-312 | systems | id = gov | CS-C-000091 Governance and public finance | 1 | `9cdd49852b058608` |

Each cohort's rule, target definition, examples, near misses, negative controls and meaning are in `cohort-details.md`.

## Evidence statements from the five investigations

Each statement was read against the application schema (the eighteen predicates' domains and ranges, evidence kind, certainty and limitation). Every source behind them passed its check. 4 are ready as written; the others need a restatement, a move to another layer or a decision on the vocabulary or schema. Each proposed restatement below has been validated. The full table is `evidence-statements.csv`.

| Statement | Claim | As written | State | What it needs |
|---|---|---|---|---|
| ev4a-m01 | The record's evidence rests on one field trial in Pathum Thani, Thailand, comparing trial shade structures built to imitate street market shelters with tree canopies. | valid | ready for a decision | Valid as written. |
| ev4a-m02 | The study measured vertical air temperature and sky view factor profiles beneath each shade structure on winter and summer days. | measuredBy does not start from intervention (allowed: hazard, outcome, consequence) | recoverable: fold into ev4a-m01 | The study measured air temperature beneath each structure. The schema has no study-measures predicate, and measuredBy starts from a hazard, outcome or consequence, not an intervention. Proposed: carry "measures: Air temperature (CS-C-000014)" as a qualifier of ev4a-m01 (the studiedIn statement), with this limitation. |
| ev4a-m03 | Thermal comfort was assessed as physiological equivalent temperature calculated with RayMan 1.2 from the measured inputs. | measuredBy does not start from intervention (allowed: hazard, outcome, consequence); measuredBy does not end at outcome (allowed: measure) | recoverable: fold into ev4a-m01 | Thermal comfort was calculated (PET, RayMan 1.2), not measured, and Thermal comfort is an outcome, not a measure. Proposed: a qualifier of ev4a-m01, "assessed: Thermal comfort (CS-C-000199) as a calculated index (simulation)". |
| ev4a-m04 | Under the study's conditions, the galvanized steel and HDPE tarpaulin shades were cooler than the polycarbonate shade, and the space under a sparse tree canopy was the warmest. | valid | ready for a decision | Valid as written. The claim compares materials at one site; the limitation says so. |
| ev4a-s01 | In June 2026, Chennai announced plans to extend cool roofs to 55 schools. | implements does not start from project (allowed: actor) | recoverable by restatement | implements starts from an actor; the subject is a project. Proposed: the city corporation (organisations:greaterchennaicorp, the record's lead) implements the project. The actor's name is in the project record, not yet in the checked words of the news report, so the report's words need one more source check first. Proposed: `organisations:greaterchennaicorp implements city_ecosystem_activities:chennai/che-school-roofs` (valid). |
| ev4a-s02 | At the time of the report, work had been completed in five government schools. | implements does not start from project (allowed: actor) | recoverable by restatement | As ev4a-s01: the same actor implements the same project, with completion at five schools as its period qualifier. Proposed: `organisations:greaterchennaicorp implements city_ecosystem_activities:chennai/che-school-roofs` (valid). |
| ev4a-s03 | The report names schools as the setting and describes the schools as vulnerable to high temperatures. | intendedFor does not end at setting (allowed: population) | move to record classification | intendedFor ends at a population, and School and childcare is a setting. Proposed: classify the project record with School and childcare (CS-C-000040) as a record classification resting on its place field ("55 schools"), not as an evidence statement. No cohort covers it yet; it would be a single-record classification. |
| ev4a-b01 | An early action protocol for heatwaves (EAP2023BD05) sets its activation on a forecast of at least 38 degrees for two consecutive days together with a heat index of 38. | valid | ready for a decision | Valid as written. A protocol is not an activation; the limitation says so. |
| ev4a-b02 | The protocol was activated for Dhaka on 21 April 2024. | valid | ready for a decision | Valid as written. |
| ev4a-b03 | The final report records multipurpose cash grants to 4,000 slum-dwelling households in Dhaka, BDT 5,000 each. | implements does not end at finance (allowed: project, intervention) | recoverable by restatement | implements cannot end at Household receipt, a finance term. Proposed: the society finances Anticipatory action (CS-C-000136) through multipurpose cash grants, with Household receipt kept as the mode of payment in the claim. Proposed: `organisations:bdrcs finances CS-C-000136` (valid). |
| ev4a-b04 | In the final report's survey, 94 per cent of households said they took action to protect themselves after the warning messages. | contributesTo does not start from actor (allowed: hazard, driver, consequence); contributesTo does not end at intervention or mechanism (allowed: consequence) | needs a vocabulary decision | contributesTo starts from a hazard, driver or consequence, not an actor. The finding (households said they took protective action after the warnings) is a participant-reported behaviour; no published result term names it (the nearest, Reduced exposure, would overstate it). Options: add a result term for reported protective action, or hold. |
| ev4a-v01 | The 2024 heat policy's trigger was temperatures exceeding 43.2 degrees over specified days, read from ERA-5 reanalysis data, with a risk period from 1 April to 31 July 2024. | measuredBy does not start from finance (allowed: hazard, outcome, consequence); measuredBy does not end at finance (allowed: measure) | move to a qualifier | measuredBy starts from a hazard, outcome or consequence; the trigger is a contract term of the product. Proposed: keep it as the product's trigger qualifier (companion record cmp-v01-evidence already holds it), not a graph statement. |
| ev4a-v02 | The report records 2,421 members under the extreme heat insurance, women from the informal sector. | intendedFor does not start from finance (allowed: project, intervention) | needs a schema decision | intendedFor starts from a project or an intervention; an insurance product is a finance record. Options: allow intendedFor from finance (a one-line change to the eighteen predicates' domains), or hold. Coverage is not payout; the limitation says so. |
| ev4a-v03 | The revised policy raised the age limit to 75 years, with a maximum coverage of INR 3500. | intendedFor does not start from finance (allowed: project, intervention) | needs a schema decision | As ev4a-v02. |
| ev4a-i01 | The framework describes itself as a voluntary guide for users. | unknown predicate statesProvision | framework layer, not the graph | statesProvision is a framework-mapping relation (data/taxonomy/framework-mappings), outside the eighteen predicates. It stays in that layer. |
| ev4a-i02 | Common Shade's proposed reading: direct protection from heat may correspond to the framework's adaptation-focused activities, on the condition that sectoral criteria are published. No tier is assigned; officialClassification stays null. | unknown predicate conditional correspondence | framework layer, not the graph | A proposed correspondence by Common Shade, kept in the framework-mapping layer; no tier is assigned. |
| ev4a-i03 | The framework's Do No Significant Harm provision admits no carve-outs and leaves the threshold for significant harm to the sectoral context. | unknown predicate potential significant harm | framework layer, not the graph | As ev4a-i01. |
| ev4a-i04 | Technical screening criteria and quantitative thresholds are to come from the sectoral committees; the framework says they will be recommended where possible. | unknown predicate statesProvision | framework layer, not the graph | As ev4a-i01. |

Material limitations travel with every statement unchanged (see the CSV). The ten documented gaps across the investigations stay gaps: no edge is drawn for income, health outcomes, payouts in the pilot year, roof surface temperature or occupied-hours indoor temperature.

## Consequences of approval

- Each approved member becomes one assignment in the public edition, listed on its term's page ("Where this term is used"), in the record index and in every download; the edition's content version changes.
- A classification says what a record describes. It never reports delivery, effectiveness or measured outcomes, and the page says so beside every one.
- A tag is held automatically the moment its record, the field value, the lookup or the term changes; nothing silently stays public on stale words.
- Approving is reversible: removing a cohort from the decision, or the decision itself, holds its tags at the next build. Downloads of earlier versions stay as they were.
- Evidence statements approved as written appear in the assertions table and on the connections page with their evidence kind, certainty and limitation; none is inferred from another.

## Reject options

- Reject a cohort, a collection or the whole packet; nothing changes on the site.
- Ask for a rule to be narrowed (for example, a field value dropped); the packet is regenerated with a new hash and asked again.
- Hold a cohort for a person's review of each member; it stays in the review queue.
