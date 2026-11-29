// Common Shade, Living Knowledge Wave 5 (domains the first edition could not fill: clothing, work and rest, livestock and
// warning knowledge, November 2026): sources read in full for the fifth wave, within South and Southeast Asia. Found
// through the logged searches in research/2026-11/living-knowledge-v2/wave5/search-log.json (Europe PMC, open access).
// One record per underlying study; authors are not named (Common Shade's rule). Each was checked against every earlier
// sources*.js file by DOI, title and PMC id before it was added. Staged by stage.js into
// data/inbox/2026-11-lk-wave5-domains/ and checked with verify-sources.yml (month 2026-11-lk-wave5-domains). `expect`
// lists the exact words the claims in records-wave5.js rest on.
"use strict";
const B = "2026-11-lk-wave5-domains";
const EPMC = id => `https://www.ebi.ac.uk/europepmc/webservices/rest/${id}/fullTextXML`;
const PMC = id => [`https://pmc.ncbi.nlm.nih.gov/articles/${id}/`];
const base = { batch: B, funding: "See the article", conflicts: "See the article", corrections: "None found", kind: "study" };
const S = o => Object.assign({}, base, o);
module.exports = [
 S({ id: "madhesh-household-heat", title: "Negotiating household heat: thermal labor, energy justice, and women's health in Nepal's Madhesh Province", publisher: "Frontiers in Public Health",
   doi: "10.3389/fpubh.2025.1657267", pmcid: "PMC12328437", url: "https://doi.org/10.3389/fpubh.2025.1657267", check_url: EPMC("PMC12328437"), copies: PMC("PMC12328437"),
   language: "English", published: "2025", design: "Perspective article", site: "Madhesh Province, Nepal", climate: "Hot and humid", sample: "Not applicable (perspective drawing on cited studies and census data)",
   outcomes: "Household heat, cooking labour and energy access", limits: "A perspective article; figures are cited from other studies and census microdata, not newly measured.",
   access: "Full text (Europe PMC, open access)", licence: "Open access (Frontiers); licence not stated in the Europe PMC record", kind: "perspective",
   expect: ["women spend about four hours per day cooking on traditional biomass stoves", "only 4% of Dalit households in the Terai use clean cooking fuels"] }),
 S({ id: "bd-rmg-factories", title: "Heat impacts on health and productivity: the case of two ready-made garment factories in tropical Bangladesh", publisher: "Environmental and Occupational Health Practice",
   doi: "10.1539/eohp.2024-0009", pmid: "40568029", pmcid: "PMC12188113", url: "https://doi.org/10.1539/eohp.2024-0009", check_url: EPMC("PMC12188113"), copies: PMC("PMC12188113"),
   language: "English (as published)", published: "2025-04-01", issue: "2025, vol. 7, issue 1, 2024-0009",
   design: "Qualitative study: focus group discussions with production-line workers and key-informant interviews", site: "Two ready-made garment factories in Bangladesh",
   climate: "Hot and humid", sample: "Production-line workers in focus groups, and key informants from the factories, government, industry and NGOs", outcomes: "Heat impacts on health and productivity; barriers to heat adaptation",
   limits: "Two factories; perceptions, not measurements. Factories that agreed to take part may differ from others.",
   access: "Full text (Europe PMC, open access)", licence: "CC BY-NC (as listed by Europe PMC)",
   expect: ["Drinking water stations are available for workers on every floor", "Lunch time is the only break for the workers- there are no morning or afternoon breaks", "often sacrifice frequent water breaks when they need to refill their water bottles", "some supervisors scolding workers for taking breaks", "social norms require women to wear multiple layers"] }),
 S({ id: "chennai-kilns", title: "Climate change-induced heat risks for migrant populations working at brick kilns in India: a transdisciplinary approach", publisher: "International Journal of Biometeorology",
   doi: "10.1007/s00484-017-1476-0", pmid: "29189970", pmcid: "PMC5854725", url: "https://doi.org/10.1007/s00484-017-1476-0", check_url: EPMC("PMC5854725"), copies: PMC("PMC5854725"),
   language: "English", published: "2017-11-30", issue: "2018, vol. 62, issue 3, 347-358", fieldwork: "Summer (June to July 2013, March to April 2014) and winter (2013 and 2015) visits, as tabulated in the article",
   design: "Transdisciplinary case study: WBGT measurement, clothing insulation estimates, questionnaires and a review of social and building context", site: "Brick kilns near Chennai, India",
   climate: "Hot and humid", sample: "Migrant brick kiln workers (questionnaire returns: 87 in summer, 61 in winter)", outcomes: "Heat exposure; clothing insulation; self-reported health and productivity impacts",
   limits: "Clothing insulation values are estimates, not measured on each worker; a small case study at kilns near one city.",
   access: "Full text (Europe PMC, open access)", licence: "CC BY (as listed by Europe PMC)",
   expect: ["brick kilns near Chennai, India", "churidars and saris are commonly worn at the kilns by women", "0.58 clo for the churidar to 0.96 clo for a sari with a protective shirt and towel on the head", "Men usually wear a shirt and trousers with an average clothing insulation of 0.61 clo", "clothing adds further heat stress in particular for females", "There is typically a lack of basic facilities, such as access to clean drinking water and sanitation", "Families, including young children, work in harsh, low-paying conditions, commonly compensated piece by piece"] }),
 S({ id: "ahmedabad-traffic-police", title: "Effects of Occupational Heat Exposure on Traffic Police Workers in Ahmedabad, Gujarat", publisher: "Indian Journal of Occupational and Environmental Medicine",
   doi: "10.4103/ijoem.IJOEM_125_18", pmid: "30647516", pmcid: "PMC6309351", url: "https://doi.org/10.4103/ijoem.IJOEM_125_18", check_url: EPMC("PMC6309351"), copies: PMC("PMC6309351"),
   language: "English", published: "2018-09-01", issue: "2018, vol. 22, issue 3, 144-151", fieldwork: "June and July 2015",
   design: "Six-week cohort with area WBGT and personal temperature monitoring, a baseline survey and weekly symptom follow-up", site: "Four traffic junctions in Ahmedabad, Gujarat, India",
   climate: "Hot and semi-arid, with a humid monsoon", sample: "16 traffic police, all men", outcomes: "Heat exposure; heat-related symptoms; coping; water and toilet access; views on uniforms",
   limits: "A convenience sample of 16 men at four junctions over six weeks.",
   access: "Full text (Europe PMC, open access)", licence: "CC BY-NC-SA (as listed by Europe PMC)",
   expect: ["All the traffic police chosen for this study were men", "94% of them cope with heat exhaustion by taking rest breaks and 31% of them cope by drinking a cold drink like lassi or buttermilk", "no additional breaks are institutionalized during the heat season", "50% of participants responded that water was accessible at work", "Heavy traffic load was indicated as a reason for not drinking water even when the participant is thirsty", "50% of participants noted that improvements could be made by switching to breathable cotton material", "exposed to WBGT levels higher than the recommended threshold limit value"] }),
 S({ id: "punjab-buffalo-cooling", title: "Heat Stress Mitigation: Impact of Increased Cooling Sessions on Milk Yield and Welfare of Dairy Buffaloes in a Semiarid Summer", publisher: "Animals (MDPI)",
   doi: "10.3390/ani13213315", pmid: "37958069", pmcid: "PMC10649221", url: "https://doi.org/10.3390/ani13213315", check_url: EPMC("PMC10649221"), copies: PMC("PMC10649221"),
   language: "English", published: "2023-10-25", issue: "2023, vol. 13, issue 21, 3315", fieldwork: "June and July 2022",
   design: "Randomised trial of three cooling routines (handheld hose twice daily, sprinklers three or five times daily)", site: "Livestock Experiment Station, Haroonabad, Punjab, Pakistan",
   climate: "Semi-arid, hot summer", sample: "18 Nili Ravi dairy buffaloes", outcomes: "Milk yield and composition; respiration rate; body temperature; feeding time; cortisol",
   limits: "Animals only, at one research station; says nothing about the people who tend them. Costs of sprinklers were not measured.",
   access: "Full text (Europe PMC, open access)", licence: "CC BY (as listed by Europe PMC)",
   expect: ["Haroonabad, Punjab, Pakistan", "farmers employ handheld hoses to spray water on buffaloes to cool them down during the summers", "decreasing availability of potholes and ponds in rural areas have led to restricted or even nonexistent opportunities for water buffaloes to engage in wallowing", "The 5CS group produced 1.6 and 3.2 kg more milk per day than 3CS and CTL, respectively", "may require infrastructure investment and ongoing operational costs"] }),
 S({ id: "sg-military-heat", title: "A History of Heat Health Management Policies in the Singapore Military", publisher: "Healthcare (MDPI)",
   doi: "10.3390/healthcare11020211", pmid: "36673577", pmcid: "PMC9858648", url: "https://doi.org/10.3390/healthcare11020211", check_url: EPMC("PMC9858648"), copies: PMC("PMC9858648"), kind: "review",
   language: "English", published: "2023-01-10", issue: "2023, vol. 11, issue 2, 211",
   design: "Historical review of policy documents, reports and essays", site: "Singapore Armed Forces training",
   climate: "Hot and humid", sample: "Not applicable", outcomes: "Heat health policies and their reported effect on heat injury",
   limits: "A history of one military's policies; reported falls in heat injury are not evidence of cause. Soldiers' working conditions differ from informal work.",
   access: "Full text (Europe PMC, open access)", licence: "CC BY (as listed by Europe PMC)",
   expect: ["15 min of rest for every 60 min of continuous physical exertion", "which enforced pre-strenuous exercise liquid consumption", "to 1.4 per 1,000 soldiers in 1996, compared to 6.9 per 1000 soldiers in 1987"] }),
 S({ id: "satkhira-women", title: "The health impact of climate change on the women in reproductive age: a study of coastal communities in Satkhira, Bangladesh", publisher: "Frontiers in Public Health",
   doi: "10.3389/fpubh.2025.1560498", pmid: "40630409", pmcid: "PMC12234526", url: "https://doi.org/10.3389/fpubh.2025.1560498", check_url: EPMC("PMC12234526"), copies: PMC("PMC12234526"),
   language: "English (as published)", published: "2025-06-24", issue: "2025, vol. 13, 1560498",
   design: "Qualitative study: in-depth interviews and key-informant interviews with health workers and medical officers", site: "Five unions of Shyamnagar upazila, Satkhira district, coastal Bangladesh",
   climate: "Hot and humid, coastal, with saline groundwater", sample: "25 women aged 14 to 49 and 5 married men, with key informants", outcomes: "Climate-related health problems of women; water access; mental health",
   limits: "A small qualitative study in one upazila; drinking and bathing are described, not measured.",
   access: "Full text (Europe PMC, open access)", licence: "CC BY (as listed by Europe PMC)",
   expect: ["Shyamnagar upazila in Satkhira district", "every day, I drink at least 5 liters of water", "in summer, all the ponds dry up, and we cannot even get fresh water for bathing", "Women also bear an encountered burden in their struggle to acquire water and good health, including limited hygiene facilities and maternal care", "the burden of collecting water and managing household tasks weighs heavily on women"] })
];
