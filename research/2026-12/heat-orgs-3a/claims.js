// Common Shade: wave A, heat work in the places the site covers thinly
// (Bangladesh, Indonesia, Nepal, the Philippines, Sri Lanka and Thailand), read on the owner's decisions of
// 10 December 2026: the agent builds the list, nothing is left out but campaigning organisations, and a wave may
// propose Signals records. No page for any organisation: each line joins a list an existing page already has, by
// `page` and `at` (tools/org-lines.js gathers every wave), and shows only when found() in tools/source-gate.js
// confirms every term it names in batch 2026-12-heat-orgs-3a (stage.js stages every document below;
// verify-sources.yml checks them).
// Rules kept here: an institution's figures are reported as its own, with the kind of document, never added together
// or compared across institutions or countries; a modelled, planned or proposed item says so; heat-specific work
// only; work from December 2020 on. No person is named or quoted by name (institutions only). Lines are in the
// site's words. What was read and left out is in MAP.md and dropped.md beside this file.
"use strict";
const GSA = "Global Heat Health Information Network (GHHIN) South Asia Hub";
// tier follows the Fund lenses' three kinds (1 = official, 2 = multilateral or industry, 3 = independent research or civil society)
const SOURCES = [
  // ---- Bangladesh
  { id: "w3a-rimes-bd", publisher: "Regional Integrated Multi-Hazard Early Warning System (RIMES), with the Bangladesh Meteorological Department", tier: 2, year: 2026, date: "2026-05", kind: "Event report",
    title: "Bangladesh Strengthens Heatwave Preparedness through Impact-Based Forecasting and Sectoral Advisory Development",
    url: "https://www.rimes.int/bangladesh-strengthens-heatwave-preparedness-through-impact-based-forecasting-and-sectoral-advisory-development/" },
  { id: "w3a-ghhin-bd", publisher: GSA, tier: 3, year: 2026, date: "2026-10", kind: "Report",
    title: "Living with Heat in Bangladesh: Heat-health Risks, Vulnerability, and Emerging Responses",
    url: "https://www.ceew.in/sites/default/files/ceew-living-with-heat-bangladesh-heat-health.pdf" },
  { id: "w3a-dghs-hri", publisher: "Directorate General of Health Services, Bangladesh, with UNICEF", tier: 1, year: 2024, date: "2024", kind: "National clinical guideline",
    title: "National Guideline on Heat-Related Illness", url: "https://heathealth.info/wp-content/uploads/National-Guideline-on-Heat-Related-Illness_FINAL.pdf" },
  { id: "w3a-concern-bd", publisher: "Concern Worldwide (study by Associates for Innovative Research and Development, funded by the Z Zurich Foundation as part of the Zurich Climate Resilience Alliance)", tier: 3, year: 2025, date: "2025-08", kind: "Study (survey, focus groups and interviews)",
    title: "Extreme Heat in Bangladesh: A study about heat wave exposure, vulnerability, impact and response options",
    url: "https://admin.concern.org.uk/sites/default/files/documents/2025-08/HEAT%20study%20v%2017072025%20FINAL%20with%20frontpage.pdf" },
  { id: "w3a-brac-survey", publisher: "BRAC (BRAC USA)", tier: 3, year: 2024, date: "2024-05-20", kind: "News report on a rapid survey and seminar",
    title: "Life in a heatwave: what it's like, and what we need to do", url: "https://www.bracusa.org/news/life-in-a-heatwave-what-its-like-and-what-we-need-to-do/" },
  { id: "w3a-brac-emergency", publisher: "BRAC (BRAC USA)", tier: 3, year: 2024, date: "2024-04-24", kind: "Press release",
    title: "Bangladesh heat emergency: BRAC schools closed for the week; 50,000 community health workers mobilized", url: "https://bracusa.org/bangladesh_heat_emergency/" },
  // ---- Indonesia
  { id: "w3a-pmi-medan", publisher: "Indonesian Red Cross (PMI), American Red Cross, Red Cross Red Crescent Climate Centre and IFRC", tier: 3, year: 2025, date: "2025-10", kind: "Household survey report",
    title: "Heat Perception Study for Medan, Indonesia", url: "https://preparecenter.org/wp-content/uploads/2026/04/IFRC-RCCC-Heat-perception-report-Indonesia-Medan_V2.pdf" },
  { id: "w3a-kemkes", publisher: "Ministry of Health, Indonesia", tier: 1, year: 2026, date: "2026-01-22", kind: "Ministry announcement of a national action plan",
    title: "National Action Plan for Climate Change Mitigation and Adaptation in the Health Sector 2025-2030",
    url: "https://kemkes.go.id/eng/national-action-plan-for-climate-change-mitigation-and-adaptation-in-the-health-sector-2025-2030" },
  // ---- Nepal
  { id: "w3a-ghhin-np", publisher: GSA, tier: 3, year: 2026, date: "2026-10", kind: "Report",
    title: "Living with Heat in Nepal: Heat-health Risks, Vulnerability, and Emerging Responses",
    url: "https://www.ceew.in/sites/default/files/ceew-nepal-warming-world-heat-health-action.pdf" },
  { id: "w3a-mc-np", publisher: "Mercy Corps, now Prosper Global, a member of the Zurich Climate Resilience Alliance", tier: 3, year: 2025, date: "2025-09", kind: "Policy brief",
    title: "Extreme Heat in Nepal: Risks and Response", url: "https://europe.mercycorps.org/sites/default/files/2025-09/extreme-heat-nepal-policy-brief.pdf" },
  // ---- Philippines
  { id: "w3a-pagasa", publisher: "PAGASA (Department of Science and Technology), Philippines", tier: 1, year: 2025, date: "2025-04-04", kind: "Press release on a public platform",
    title: "DOST-PAGASA Launches iHeatMap: An Online Heat Index Monitoring Platform", url: "https://pagasa.dost.gov.ph/press-release/174" },
  { id: "w3a-ph-hews", publisher: "Zurich Climate Resilience Alliance and Red Cross Red Crescent Climate Centre (PreventionWeb record)", tier: 3, year: 2026, kind: "Case study (publication record)",
    title: "Heat early warning system in the Philippines: Current status and recommendations", url: "https://www.preventionweb.net/quick/104209" },
  // ---- Sri Lanka
  { id: "w3a-ilo-lk", publisher: "International Labour Organization", tier: 2, year: 2026, date: "2026-10", kind: "Brief (factsheet, modelled estimates)",
    title: "Impacts of heat stress on jobs and productivity in Sri Lanka", url: "https://www.ilo.org/sites/default/files/2026-10/SriLanka_Factsheet.pdf",
    read: "https://ilo.org/resource/brief/impacts-heat-stress-jobs-and-productivity-sri-lanka" },
  { id: "w3a-slycan", publisher: "SLYCAN Trust", tier: 3, year: 2026, date: "2026-04-08", kind: "Article on two case studies",
    title: "Extreme heat impacts on urban informal settlements and the rural handloom sector in Sri Lanka",
    url: "https://knowledge.slycantrust.org/post/extreme-heat-impacts-on-urban-informal-settlements-and-the-rural-handloom-sector-in-sri-lanka" },
  { id: "w3a-csf", publisher: "Centre for a Smart Future (Colombo Urban Lab)", tier: 3, year: 2025, date: "2025-07-01", kind: "Policy brief (qualitative interviews)",
    title: "Heat Stress in Colombo: Understanding Impacts and Planning for the Future", url: "https://www.csf-asia.org/heat-stress-in-colombo/" },
  // ---- Thailand and the region
  { id: "w3a-adb-th", publisher: "Asian Development Bank", tier: 2, year: 2026, date: "2026-06", kind: "Report",
    title: "The Increasing Impacts of Heat in Thailand and Southeast Asia: Challenges and Emerging Solutions",
    url: "https://www.adb.org/sites/default/files/publication/1155851/heat-crisis-thailand-southeast-asia.pdf",
    read: "https://www.adb.org/publications/heat-crisis-thailand-southeast-asia" },
  { id: "w3a-dcj-th", publisher: "Disease Control Journal (Department of Disease Control, Thailand)", tier: 1, year: 2025, date: "2025-12-29", kind: "Peer-reviewed article (surveillance data)",
    title: "Surveillance of heat related deaths in Thailand during 2018-2023", url: "https://he01.tci-thaijo.org/index.php/DCJ/article/view/280686" },
  { id: "w3a-cane-th", publisher: "Naresuan University and The University of Manchester", tier: 3, kind: "University research story (field measurements in 2023)",
    title: "Protecting Thailand's sugarcane workers from dangerous heat", url: "https://www.bmh.manchester.ac.uk/stories/protecting-thailand-sugarcane-workers/" },
  { id: "w3a-ghhin-sea", publisher: "GHHIN Southeast Asia Hub (National University of Singapore)", tier: 3, year: 2025, kind: "Forum summary report",
    title: "First GHHIN Southeast Asia Heat Health Forum: Summary Report", url: "https://heathealth.info/wp-content/uploads/First-GHHIN-Southeast-Asia-Heat-Health-Forum-Summary-Report.pdf" },
];

// what each document is, in its own words (also what a Signals record or the Evidence map rests on)
const ABOUT = {
  "w3a-rimes-bd": ["Heatwave Impact-Based Forecasting and Sectoral Advisory Development"],
  "w3a-ghhin-bd": ["Living with Heat in Bangladesh"],
  "w3a-dghs-hri": ["National Guideline on Heat"],
  "w3a-concern-bd": ["Extreme Heat in Bangladesh"],
  "w3a-brac-survey": ["Life in a heatwave"],
  "w3a-brac-emergency": ["Bangladesh heat emergency"],
  "w3a-pmi-medan": ["HEAT PERCEPTION STUDY FOR MEDAN"],
  "w3a-kemkes": ["National Action Plan for Climate Change Mitigation and Adaptation in the Health Sector 2025-2030", "HK.01.07-MENKES-777-2025", "heat-related illnesses"],
  "w3a-ghhin-np": ["Living with Heat in Nepal"],
  "w3a-mc-np": ["Extreme Heat in Nepal"],
  "w3a-pagasa": ["iHeatMap"],
  "w3a-ph-hews": ["Heat early warning system in the Philippines"],
  "w3a-ilo-lk": ["Impacts of heat stress on jobs and productivity in Sri Lanka"],
  "w3a-slycan": ["rural handloom sector in Sri Lanka"],
  "w3a-csf": ["Heat Stress in Colombo"],
  "w3a-adb-th": ["Thailand and Southeast Asia"],
  "w3a-dcj-th": ["Surveillance of heat related deaths in Thailand during 2018-2023"],
  "w3a-cane-th": ["sugarcane workers"],
  "w3a-ghhin-sea": ["Southeast Asia Heat Health Forum"],
};

const LINES = [
  // ---- assessing a city's heat risk where records are thin
  { key: "a3RimesThresholds", page: "assessment", src: "w3a-rimes-bd",
    text: "In Bangladesh, the meteorological department, with technical help from RIMES, held district consultations in Lalmonirhat and Rajshahi and a training in Dhaka in May 2026 to turn temperature forecasts into advisories for each sector; the sessions worked on percentile-based thresholds and noted that heatwave thresholds need updating region by region, because impacts differ across places.",
    terms: ["translate temperature forecasts into sector-specific, action-oriented advisories", "percentile-based threshold calculations", "heatwave thresholds need to be updated and region-specific"] },
  { key: "a3BdNoPlan", page: "assessment", src: "w3a-ghhin-bd",
    text: "Bangladesh has no national heat action plan or central body for heat risk yet, with responsibilities spread across institutions, a 2026 GHHIN South Asia Hub report records; the Narayanganj City Corporation's heat action plan combines early warning, preparedness, urban planning, community awareness and identifying who is most exposed.",
    terms: ["does not yet have a national heat action plan or a centralised governance mechanism specifically dedicated to heat risk", "The Narayanganj City Corporation Heat Action Plan combines early warning, preparedness"] },
  { key: "a3NepalGaps", page: "assessment", src: "w3a-ghhin-np",
    text: "In Nepal, heat has no established local warning thresholds, no sector advisories like those for floods, and no data in the national disaster information portal (BIPAD), a 2026 GHHIN South Asia Hub report finds; in one study it cites, only 14.3 per cent of people with heat illness sought care at a health facility, which is why it suggests heat-health surveillance that reaches cases clinics never see.",
    terms: ["Heat has no established localised warning thresholds", "Building Information Platform Against Disaster (BIPAD)", "only 14.3 per cent sought care at a health facility", "capture cases that may not reach health facilities"] },
  { key: "a3MedanWarnings", page: "assessment", src: "w3a-pmi-medan",
    text: "A household survey in Medan by the Indonesian Red Cross (PMI), with the American Red Cross, the Climate Centre and the IFRC, found that only 22 per cent of respondents consistently took protective action in extreme heat, and almost 80 per cent took no action on the warnings they received. A warning that arrives is not yet protection.",
    terms: ["only 22 per cent of respondents consistently change their behaviour", "Almost 80 per cent of respondents did not take any action based on the warnings they received"] },
  { key: "a3PagasaMap", page: "assessment", src: "w3a-pagasa",
    text: "In the Philippines, PAGASA's iHeatMap, launched in April 2025, gives nationwide, high-resolution gridded heat index information with colour-coded alerts and hourly forecasts, for decisions such as class schedules, road works and heat breaks for outdoor workers.",
    terms: ["Interactive Heat Index Mapping and Prediction (iHeatMap)", "High-resolution, gridded heat index information", "Hourly forecasts", "outdoor workers, such as traffic enforcers and street sweepers, are provided heat breaks"] },
  { key: "a3PhHews", page: "assessment", src: "w3a-ph-hews",
    text: "A 2026 case study of the Philippines' heat early warning system by the Zurich Climate Resilience Alliance and the Red Cross Red Crescent Climate Centre finds a national heat-index monitoring system and established warning channels, with preparedness spread across sectors rather than under a national heat action plan.",
    terms: ["national Heat Index-based monitoring system", "rather than unified under a national Heat Action Plan"] },
  { key: "a3IloLankaWbgt", page: "assessment", src: "w3a-ilo-lk",
    text: "Air temperature alone may understate heat risk in south-western Sri Lanka, where Colombo is, an ILO brief finds, and it suggests WBGT as a sounder basis for occupational safety guidelines in agriculture, construction and transport.",
    terms: ["Relying solely on ambient temperature data may understate heat risks", "Employing WBGT as a heat assessment measure"] },
  { key: "a3ThaiDeaths", page: "assessment", src: "w3a-dcj-th",
    text: "Thailand's Department of Disease Control keeps a surveillance database of heat-related deaths; a study of it for 2018 to 2023 counted 139 deaths, about seven men for every woman, reported mostly among men, outdoor workers, older people and people with underlying conditions, and rising year on year with temperature.",
    terms: ["surveillance database of heat-related deaths at the Epidemiology Division, Department of Disease Control", "There were 139 heat-related deaths", "with a male-to-female ratio of 7", "Males, outdoor workers, the elderly, and those with underlying health conditions were predominantly reported", "increased each year with rising temperatures"] },
  { key: "a3GhhinSea", page: "assessment", src: "w3a-ghhin-sea",
    text: "The first GHHIN Southeast Asia Heat Health Forum, held in Singapore in January 2025, named standardised metrics for heat stress and localised climate data among its priorities for early warning and heat governance in the region.",
    terms: ["7-10 January 2025", "standardised metrics for heat stress", "Early Warning Systems & Heat Governance"] },

  // ---- public finance: where money for heat could flow
  { key: "a3NepalFundLine", page: "public-finance", at: "flows", src: "w3a-ghhin-np",
    text: "Nepal's Disaster Management Fund has no dedicated financing line for heat, the GHHIN South Asia Hub report notes; it records that Madhesh Province and five municipalities committed 5 per cent of sectoral budgets to adaptation and disaster risk reduction, with support from the Zurich Climate Resilience Alliance through Practical Action and Mercy Corps.",
    terms: ["dedicated financing line within the Disaster Management Fund", "committing 5 per cent of sectoral budgets to adaptation and disaster risk reduction"] },
  { key: "a3NepalMcBudget", page: "public-finance", at: "flows", src: "w3a-mc-np",
    text: "A 2025 policy brief on extreme heat in Nepal by Mercy Corps (now Prosper Global), a member of the Zurich Climate Resilience Alliance, proposes that governments at all levels set aside pre-approved, dedicated resources for heat preparedness and response, and that the Disaster Management Fund, often used for floods, be expanded to heat-related hazards; it notes that local and provincial governments often lack staff to interpret weather information.",
    terms: ["pre-approved, dedicated resources", "should be expanded to include heat-related hazards", "lack the adequate and skilled human resources necessary to interpret weather information"] },
  { key: "a3AdbThaiFinance", page: "public-finance", at: "flows", src: "w3a-adb-th",
    text: "For Thailand, an ADB report (June 2026) notes that climate finance for heat-specific measures such as cooling centres and green roofs remains scarce, and suggests consistent budget allocations written into five-year plans, added to by development, philanthropic and climate funds; it closes with a proposed road map toward a national heat action plan.",
    terms: ["Climate finance for heat-specific interventions (e.g., cooling centers, green roofs) remains scarce", "enshrined in 5-year plans", "proposing a road map for developing a heat action plan for Thailand"] },

  // ---- community cooling spaces (public places)
  { key: "a3Nepalgunj", page: "cooling-spaces", at: "PUBLIC", src: "w3a-ghhin-np",
    text: "Nepalgunj's heat action plan, Nepal's first at city level, was developed in 2023 by the sub-metropolitan city with the Nepal Red Cross Society; its measures include community-level cooling centres and restored green spaces.",
    terms: ["Nepalgunj Heat Action Plan, the country’s first city-level heat action plan", "community-level cooling centres, restoration of green spaces"] },

  // ---- home is also the workplace (health and equity)
  { key: "a3SlycanLoom", page: "home", src: "w3a-slycan", kind: "report", result: "reported",
    text: "In Maruthamunai, Sri Lanka, handloom weaving happens in homes and small workshops, and the April to July heat forces weavers to cut their working hours; only 36% of surveyed workers had natural ventilation and 23% used electric fans, a SLYCAN Trust case study found.",
    terms: ["handloom production is typically carried out in home-based or small workshop environments", "forces weavers to reduce their total working hours", "only 36% of surveyed workers had access to natural ventilation, and 23% used electric fans"] },
  { key: "a3SlycanColombo", page: "home", src: "w3a-slycan", kind: "report", result: "reported",
    text: "In Colombo's informal settlements, most surveyed households live in one or two rooms, many under asbestos or tin roofs, and families spend more on electricity and water to cope with the heat, the same organisation's second case study found.",
    terms: ["small dwellings consisting of only one or two rooms", "asbestos sheets for roofing", "families are compelled to spend more on electricity and water"] },

  // ---- rest without losing income (health and equity)
  { key: "a3BracRickshaw", page: "rest", src: "w3a-brac-survey", kind: "report", result: "reported",
    text: "In a rapid survey in May 2024, BRAC found rickshaw pullers, electric rickshaw drivers and street vendors in urban Bangladesh unable to work their usual hours in the heat; pedal rickshaw pullers worked an average of two hours less a day, a 22% loss in income.",
    terms: ["were unable to work their usual hours because of the heat", "an average of two hours less per day, resulting in a 22% loss in income"] },
  { key: "a3IloLankaJobs", page: "rest", src: "w3a-ilo-lk", kind: "report", result: "modelled",
    text: "Workplace heat stress cost Sri Lanka the equivalent of over 120,000 more full-time jobs in 2023 than in an average year of the reference period, the ILO estimates, nearly half of them in agriculture; the brief points to regulated work-rest cycles and access to cooling. These are modelled estimates.",
    terms: ["Over 120,000 more full-time jobs were lost due to workplace heat stress during 2023", "48% in agriculture", "regulated work-rest cycles, access to cooling measures"] },
  { key: "a3ThaiCane", page: "rest", src: "w3a-cane-th", kind: "report", result: "measured",
    text: "Sugarcane workers measured over the 2023 harvest in Thailand's Nakhon Sawan Province worked in unsafe heat, against international occupational guidelines, for 73% of working time in the cooler months and 91% in the hottest period, Naresuan University and the University of Manchester report; fewer stalks were cut per hour as heat rose, which means lower income for workers paid by output.",
    terms: ["300 sugarcane workers in Thailand's Nakhon Sawan Province", "Compared with international occupational guidelines", "73% of working time during the cooler months, rising to 91% during the hottest period", "For workers paid according to output, this can mean lower income"] },
  { key: "a3CsfColombo", page: "rest", src: "w3a-csf", kind: "report", result: "reported",
    text: "Informal and outdoor workers interviewed at six sites in Colombo between May 2024 and March 2025 earn nothing if they do not go out to work, whatever the weather, a Centre for a Smart Future policy brief reports.",
    terms: ["50 qualitative interviews conducted from May 2024 - March 2025", "simply do not earn an income if they do not go out to work"] },
  { key: "a3ConcernFarm", page: "rest", src: "w3a-concern-bd", kind: "report", result: "reported",
    text: "In Gaibandha and Lalmonirhat, farmers working outdoors with little shade or cooling lose productivity and labour capacity in the heat, and with them crop yields, a 2025 study for Concern Worldwide found from a survey of 576 people, focus groups and interviews.",
    terms: ["prolonged exposure affects farmers working outdoors with limited shade or cooling options", "a survey with 576 participants"] },

  // ---- care through heat (health and equity)
  { key: "a3DghsTraining", page: "care", src: "w3a-dghs-hri", kind: "report", result: "",
    text: "Bangladesh's National Guideline on Heat-Related Illness (Directorate General of Health Services, with UNICEF, 2024) asks for clinicians, nurses, community health workers and midwives to be trained before the predictable hot months to prevent, diagnose and treat heat illness, and for facilities to prepare for more emergency admissions. This is guidance, not a record of training done.",
    terms: ["clinicians, nurses, community health workers and midwives", "trained to prevent, diagnose, and treat heat-related illnesses", "higher admission rates to emergency wards"] },
  { key: "a3ConcernDistance", page: "care", src: "w3a-concern-bd", kind: "report", result: "reported",
    text: "Rural respondents in the same Bangladesh study lived an average of 4.48 km from the nearest health facility, some up to 28 km, with delays from limited transport that weigh most on older people and children.",
    terms: ["Rural respondents live an average of 4.48 km from the nearest healthcare facility", "ranging up to 28 km"] },
  { key: "a3BracChw", page: "care", src: "w3a-brac-emergency", kind: "report", result: "",
    text: "During the April 2024 heat emergency in Bangladesh, BRAC's 50,000 community health workers spread awareness, particularly among families with pregnant mothers, and BRAC's own schools and centres closed for more than 200,000 children and young people.",
    terms: ["50,000 community health workers are spreading awareness, particularly among families with pregnant mothers", "closures have impacted more than 200,000 children and young people"] },
];

const termsBySource = () => { const o = {}; for (const [k, v] of Object.entries(ABOUT)) (o[k] = o[k] || []).push(...v); LINES.forEach(l => (o[l.src] = o[l.src] || []).push(...l.terms)); for (const k in o) o[k] = [...new Set(o[k])]; return o; };
const line = key => LINES.find(l => l.key === key);
const on = page => LINES.filter(l => l.page === page);
const source = id => SOURCES.find(s => s.id === id);
module.exports = { SOURCES, ABOUT, LINES, termsBySource, line, on, source };
