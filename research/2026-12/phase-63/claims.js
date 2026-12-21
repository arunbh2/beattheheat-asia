// Common Shade: lines read from the C40 Knowledge Hub and seven groups of institutions (UNEP and the Cool Coalition,
// IFRC and the Anticipation Hub, the World Bank, ILO, WRI, CGIAR, and insurance bodies), December 2026. The corpora are
// queued and read with tools/ingest-study/harvest.js (manifests here and in research/2026-12/c40/); these are the lines
// that add something a page did not hold. Each shows only when found() in tools/source-gate.js confirms every term it
// names (batch 2026-12-phase-63). Lines keep their kind: measured, modelled, self-reported, the organisation's own
// account, a rule or an announcement.
//   page: as in tools/org-lines.js; "check-<id>" lines stand inside a printable check (tools/heat-checks-text.js)
//   phase: which brief the line answers (c40, b, d, e, f, g, h, i)
"use strict";
const S = (id, title, publisher, year, kind, url, o) => Object.assign({ id, title, publisher, year, kind, url }, o || {});
const WB = "https://documents1.worldbank.org/curated/en/", WBG = "World Bank";
const SOURCES = [
  S("p63-c40-maharashtra", "Scaling urban heat resilience: policy-driven and community-led heat action in Amravati and Chandrapur", "C40 Cities", 2026, "City roadmaps (surveys, demonstrations and simulation)", "https://www.c40knowledgehub.org/s/article/Scaling-urban-heat-resilience-Policy-driven-and-community-led-heat-action-in-Amravati-and-Chandrapur?language=en_US", { render: true }),
  S("p63-c40-indoor", "Mayoral briefing: protecting residents from rising indoor temperatures", "C40 Cities", 2026, "Policy briefing", "https://www.c40knowledgehub.org/s/article/C40-mayoral-briefing-Protecting-residents-from-rising-indoor-temperatures?language=en_US", { render: true }),
  S("p63-c40-workers", "How cities can support workers in extreme heat", "C40 Cities", 2026, "Guidance", "https://www.c40knowledgehub.org/s/article/How-cities-can-support-workers-in-extreme-heat?language=en_US", { render: true }),
  S("cool-2025-unep-global-cooling-watch", "Global Cooling Watch 2025", "UN Environment Programme", 2025, "Report", "https://www.uncclearn.org/wp-content/uploads/library/Global_Cooling_Watch_2025.pdf", { again: true }),
  S("p63-asean-passive", "Roadmap for extreme heat protection through passive cooling in ASEAN region", "ASEAN Centre for Energy", 2026, "Regional roadmap", "https://coolcoalition.org/download/file/8228309b-fa55-4f3b-b342-cd46d1f08495"),
  S("p63-ccc-manual", "Installation and management of community cooling centres", "German Red Cross and Viet Nam Red Cross", 2021, "Manual", "https://www.drk.de/fileadmin/user_upload/02_Hilfe_weltweit/023_Was_wir_tun/Gesundheit/Community_Cooling_Centre_Manual.pdf"),
  S("p63-dhaka-sim", "The story of heatwave anticipatory action in Dhaka, Bangladesh", "Anticipation Hub", 2021, "Programme account (self-reported monitoring)", "https://www.anticipation-hub.org/news/the-story-of-heatwave-anticipatory-action-in-dhaka-bangladesh"),
  S("p63-kyrgyz-2025", "Early Action Protocol activation, heatwave, Kyrgyzstan (MDRKG016)", "Red Crescent Society of Kyrgyzstan and IFRC", 2025, "Activation report", "https://www.anticipation-hub.org/Documents/EAPs/EAP_activation_Kyrgyzstan_heatwave2025.pdf"),
  S("p63-greece-2024", "The Hellenic Red Cross acts ahead of extreme heat in Greece", "Anticipation Hub", 2024, "Programme account", "https://www.anticipation-hub.org/news/the-hellenic-red-cross-acts-ahead-of-extreme-heat-in-greece"),
  S("p63-wb-indonesia-homes", "Thermal resilience by design: combatting extreme heat with passive design solutions for low-income housing", WBG, 2025, "Field test in lived-in homes", WB + "099101325100012491/pdf/P179408-8be195bb-5c2f-4f8e-9373-8eac56af3ab9.pdf"),
  S("p63-wb-nahp-pad", "Indonesia National Affordable Housing Program: project appraisal document (P154948)", WBG, 2017, "Project document", WB + "121201489975262694/pdf/Indonesia-NAHP-PAD-PAD1788-P154948-02282017.pdf"),
  S("p63-wb-nahp-icr", "Indonesia National Affordable Housing Program: implementation completion report (P154948)", WBG, 2023, "Project document", WB + "099091223091011615/pdf/BOSIB0b0e738ff0a20a40708cbc11a3a04c.pdf"),
  S("p63-wb-three-cities", "Prioritizing heat mitigation actions in Indian cities: a cost-benefit analysis under climate change scenarios", WBG, 2024, "Modelled cost-benefit analysis", WB + "099304410282418477/pdf/IDU-4636d4df-ab37-4460-8579-7779c8690438.pdf"),
  S("p63-wb-portfolio", "Combating heat in cities: operationalizing the urban heat agenda at the World Bank", WBG, 2024, "Portfolio review", WB + "099102424152540155/pdf/P177977-03b0e906-115f-4b36-a877-ab599cdd37dc.pdf"),
  S("p63-wb-transport", "Preparing resilient transportation systems for heatwaves", WBG, 2025, "Report", WB + "099091325152519620/pdf/P177201-49413aff-c813-459d-b0c0-c35bbb61e01d.pdf"),
  S("p63-wb-bd-health", "An unsustainable life: the impact of heat on health and the economy of Bangladesh", WBG, 2024, "Survey and estimate", WB + "099111024033034518/pdf/P168901-70ed6ce2-aaea-42b2-afab-8484b7b75125.pdf"),
  S("p63-wb-firms", "Heat, informality, and misallocation: firm adaptation in the short and long run", WBG, 2026, "Working paper (observational)", WB + "099458501082642499/pdf/IDU-f25e6153-5245-489e-abe5-5782be51cc52.pdf"),
  S("p63-ilo-social", "Addressing the impacts of extreme heat through social protection", "International Labour Organization", 2026, "Institution's account", "https://www.ilo.org/resource/article/addressing-impacts-extreme-heat-through-social-protection"),
  S("p63-wri-metrics", "Beyond the thermometer: 5 heat metrics that drive better decision-making", "World Resources Institute", 2025, "Explainer", "https://www.wri.org/insights/beyond-thermometer-measuring-heat"),
  S("p63-wri-jharkhand", "From heat stress to health security: prioritising solar-powered health facilities in Jharkhand", "WRI India", 2026, "Institution's account of its own work", "https://wri-india.org/perspectives/heat-stress-health-security-prioritising-solar-powered-health-facilities-jharkhand"),
  S("p63-wri-hours", "Unpacking urban heat dynamics", "WRI India", 2026, "Data note", "https://wri-india.org/data/unpacking-urban-heat-dynamics"),
  S("p63-cg-bd-school", "Threshold effects of extreme heat on schooling and child labor in rural Bangladesh", "CGIAR", 2025, "Observational study", "https://hdl.handle.net/10568/180558", { check: "https://cgspace.cgiar.org/server/api/core/items/6a2cb051-0fca-4a3c-ad1f-105612d893ec" }),
  S("p63-cg-nepal-maize", "Impact of adoption of heat-stress tolerant maize hybrid on yield and profitability: evidence from Terai region of Nepal", "Frontiers in Sustainable Food Systems", 2023, "Observational study", "https://doi.org/10.3389/fsufs.2023.1101717"),
  S("p63-cg-bihar-wheat", "Sowing time matters: advancing rice and wheat sowing shape system productivity", "CGIAR", 2025, "Field data and satellite study", "https://hdl.handle.net/10568/178987", { check: "https://cgspace.cgiar.org/server/api/core/items/f7c63f31-b27f-4ca8-970a-4b5271c60b0d" }),
  S("p63-cg-bd-fish", "Developing climate information services for aquaculture in Bangladesh: a decision framework for managing temperature and rainfall variability-induced risks", "Frontiers in Sustainable Food Systems", 2021, "Survey", "https://doi.org/10.3389/fsufs.2021.677069"),
  S("p63-cg-odisha", "Empowering women farmers by building resilience to heat stress", "CGIAR", 2024, "Programme account", "https://hdl.handle.net/10568/175496", { check: "https://cgspace.cgiar.org/server/api/core/items/d0511fde-077e-41dd-9bff-d00397c4d0aa" }),
  S("p63-ifc-44700", "Project 44700, Tabreed district cooling company: summary of investment information", "International Finance Corporation", 2021, "Project disclosure", "https://disclosures.ifc.org/project-detail/SII/44700/tabreed-district-cooling-company"),
  S("p63-min-mht", "Index insurance innovation: protecting families against extreme heat in India", "Microinsurance Network", 2024, "Industry account (figures from Mahila Housing Trust)", "https://microinsurancenetwork.org/posts/index-insurance-innovation-protecting-families-against-extreme-heat-in-india"),
  S("p63-axa-hk", "AXA launches heatwave parametric insurance in Hong Kong", "Artemis", 2024, "Trade news (announcement)", "https://www.artemis.bm/news/axa-launches-heatwave-parametric-insurance-in-hong-kong/"),
];
const L = (key, phase, page, at, src, terms, text, o) => Object.assign({ key, phase, page, at, src, terms, text }, o || {});
const LINES = [
  // ---- C40 ----
  L("p6Chandrapur", "c40", "home", "", "p63-c40-maharashtra", ["simulation modelling", "reduce indoor temperatures by 2–6°C", "unreliable power supply"],
    "In low-income settlements in Chandrapur, India, roofs came out as the place where a change does most: cool tiles, reflective coatings and lime plaster lowered indoor temperature by 2 to 6°C. That rests on audits and simulation, so a season of readings in homes people live in is the next step. The same homes face high bills and unreliable power.", { kind: "study", result: "modelled" }),
  L("p6Amravati", "c40", "cooling-trap", "street", "p63-c40-maharashtra", ["Cool Roof Bye-Laws 2025", "mandate cool roofs for select new building categories", "property tax rebates", "analysis shows that large-scale adoption"],
    "Amravati, in Maharashtra, turned a cool roof study into rules: its Cool Roof Bye-Laws 2025 require cool roofs on some new buildings and offer property tax rebates. The savings come from an analysis of what wide use could do; the account does not say how many roofs have been built."),
  L("p6CityWork", "c40", "check-break", "", "p63-c40-workers", ["informal workers", "procurement"],
    "C40's guidance to cities names levers that a city holds itself: its own contracts and procurement, licences for workplaces, and places to rest."),
  L("p6Renters", "c40", "cooling-trap", "standards", "p63-c40-indoor", ["maximum indoor temperature policies", "protecting renters", "Tokyo"],
    "Learning from elsewhere: a C40 briefing for mayors describes cities passing rules on how hot a rented home may get, so the question moves from what a tenant can buy to what a landlord provides. It names Austin, Chicago, Washington D.C. and Tokyo among them."),
  // ---- UNEP and the Cool Coalition ----
  L("p6Free8", "b", "check-outage", "", "cool-2025-unep-global-cooling-watch", ["up to 8 degrees Celsius"],
    "UNEP's 2025 report puts the effect of passive cooling in buildings at up to 8°C lower indoors. That is the upper end, and it does not depend on the grid."),
  L("p6Fan", "b", "check-outage", "", "cool-2025-unep-global-cooling-watch", ["rechargeable model includes built-in batteries", "runs for over 10 ho"],
    "The same report describes a rechargeable fan with its own battery that runs for more than ten hours."),
  L("p6Asean", "b", "check-outage", "", "p63-asean-passive", ["passive cooling remains effective precisely when mechanical systems fail or become unaffordable"],
    "A roadmap for the ASEAN region says passive cooling keeps working precisely when mechanical systems fail or become unaffordable."),
  L("p6AseanHours", "b", "cooling-trap", "street", "p63-asean-passive", ["Unmet Hours during Occupied", "117 Hours", "61 Hours"],
    "In a simulation in the ASEAN passive cooling roadmap, adding passive measures to an air-conditioned room cut the occupied hours that stayed too warm from 117 to 61. It is one modelled room, so a team's own readings would come first."),
  L("p6Centre", "b", "check-outage", "", "p63-ccc-manual", ["Generator", "Fuel jerry can", "Solar lamps"],
    "The Red Cross manual for community cooling centres lists a generator, spare parts, a fuel can and solar lamps among the equipment."),
  L("p6CentreHours", "d", "cooling-spaces", "PUBLIC", "p63-ccc-manual", ["What are the opening hours", "cooling centre open"],
    "The German and Viet Nam Red Cross manual asks two plain questions of any cooling centre: what are the opening hours, and is a centre always open when it is needed?"),
  L("p6Editions", "b", "cooling-trap", "markets", "cool-2025-unep-global-cooling-watch", ["6.1 billion tons of carbon dioxide", "7.2 billion", "extreme heat events will affect the rate"],
    "Two editions of UNEP's Global Cooling Watch give different totals for cooling emissions in 2050 if nothing changes: 6.1 billion tons in 2023 and 7.2 billion in 2025. The model changed between them, and now counts how extreme heat speeds up buying. So the gap is not a two-year trend."),
  // ---- IFRC and anticipatory action ----
  L("p6DhakaInfo", "d", "check-warning", "", "p63-dhaka-sim", ["62%", "simulation"],
    "In a 2021 trial of early action in Dhaka, just over 62% of the people asked said the heat information had reached them. A warning sent is not yet a warning received."),
  L("p6DhakaIncome", "d", "rest", "", "p63-dhaka-sim", ["4,500 BDT", "45% of the beneficiaries", "15 days after"],
    "In a 2021 trial in Dhaka, households received 4,500 taka ahead of heat, during a lockdown. Asked 15 days later, about 45% said it made up for income lost to the heat alone. These are the recipients' own reports, with no comparison group.", { kind: "study", result: "reported" }),
  L("p6Kyrgyz", "d", "check-warning", "", "p63-kyrgyz-2025", ["85th percentile", "Jalal-Abad", "Razzakov", "40°C, KaraSuu", "35°C, and Markaz"],
    "Learning from elsewhere: Kyrgyzstan's Red Crescent sets the trigger by place, at the 85th percentile of local temperature, so 35°C counts in one town and 40°C in another."),
  L("p6Greece", "d", "check-warning", "", "p63-greece-2024", ["three-hour simulation exercise", "the process for transferring funds"],
    "Learning from elsewhere: a month before its June 2024 activation, the Hellenic Red Cross rehearsed for three hours, including how the money would move once the trigger was reached."),
  // ---- World Bank ----
  L("p6IndoFoil", "e", "home", "", "p63-wb-indonesia-homes", ["72-hour period", "Aluminum foil", "2.35", "Baseline 0.86°C"],
    "Sensors placed for 72 hours in low-income homes in Indonesia found the largest gap between outdoor and indoor heat under foil roof insulation, 2.35°C, against 0.86°C in an untreated home. The gain is the difference between the two, about 1.5°C, in a short test.", { kind: "study", result: "measured" }),
  L("p6NahpStart", "e", "check-budget", "", "p63-wb-nahp-pad", ["more frequent heatwaves", "direct climate adaptation co-benefits"],
    "One housing loan followed over time. In 2017 the appraisal of Indonesia's National Affordable Housing Program named heatwaves among the hazards to screen for, and counted all the lending for its first two components as climate adaptation co-benefits."),
  L("p6NahpEnd", "e", "check-budget", "", "p63-wb-nahp-icr", ["US$400.6 million", "ventilation contributed to a healthier living environment"],
    "Its 2023 completion report records US$400.6 million used and says better ventilation made homes healthier. We did not find an amount for heat in either document: a part that is described but not priced."),
  L("p6Ifc", "e", "check-budget", "", "p63-ifc-44700", ["Approved : Aug 6, 2021", "Invested : May 26, 2022", "90,000 refrigeration tons", "proposed to be set up in Singapore", "US$25 million by IFC"],
    "IFC's record for a district cooling company registered in Singapore, with India as its first market, shows US$25 million of equity approved in August 2021 and invested in May 2022. Around 90,000 refrigeration tons is the plan; the record does not say how much has been built."),
  L("p6Portfolio", "e", "check-budget", "", "p63-wb-portfolio", ["heat-potential category", "explicit"],
    "When the World Bank reviewed its own urban projects for heat, most fell into a group it calls heat-potential: activities that could lower heat, with no stated link to it."),
  L("p6ThreeCities", "e", "public-finance", "flows", "p63-wb-three-cities", ["Lucknow, Chennai, and Surat", "benefit-cost ratio of 3:1"],
    "A World Bank model of Lucknow, Chennai and Surat estimates benefits of about three times the cost for greening and more than fifty times for heat warnings. These are modelled ratios. They rest on warnings being acted on, and the paper itself says shifting work hours is hard in practice."),
  L("p6Limewash", "e", "public-finance", "flows", "p63-wb-three-cities", ["ime wash is assumed to be"],
    "The same model assumes lime wash on a roof lasts two years and a membrane five, so a roof budget has a second-year line."),
  L("p6BusStop", "e", "check-sun", "", "p63-wb-transport", ["Austin, Texas", "tree canopy", "Houston Public Media"],
    "Learning from elsewhere: a World Bank review reports that bus shelters in Austin did not clearly offset the fall in passengers on hot days, while tree canopy was linked with a smaller fall, and that people in Houston felt hotter inside a shelter. A roof over a stop is not yet a cool stop."),
  L("p6BdMind", "e", "care", "", "p63-wb-bd-health", ["16.2 percent in winter to 20.0 percent in summer", "25 million lost workdays", "over 16,000 individuals in 2024"],
    "A two-round survey of more than 16,000 people in Bangladesh in 2024 found signs of depression in 20.0% in summer and 16.2% in winter. The report estimates 25 million workdays lost to heat-related illness that year. The seasons differ in more than heat.", { kind: "study", result: "association" }),
  L("p6Firms", "e", "rest", "", "p63-wb-firms", ["11.6 percent", "Displaced workers reallocate to smaller, informal firms", "42 million establishments"],
    "Using records of 42 million firms in India, a World Bank study links a 1°C hotter year with firms that are 11.6% smaller, and with workers moving to smaller, informal firms, where protection at work is harder to find.", { kind: "study", result: "association" }),
  // ---- ILO ----
  L("p6IloWeather", "f", "rest", "", "p63-ilo-social", ["adverse weather unemployment schemes", "exceed 35"],
    "Learning from elsewhere: some countries insure the stoppage itself. ILO describes schemes that let employers stop work in dangerous weather while insurance covers wages; Italian employers can claim when it passes 35°C, or below that when humidity is high.", { kind: "review", result: "review" }),
  L("p6IloFloor", "f", "check-break", "", "p63-ilo-social", ["ability to attribute injuries and illnesses to work", "social protection floor"],
    "ILO notes that heat illness is hard to attribute to work, so protection that depends on proving the link leaves people out. It points to a basic floor of social protection."),
  // ---- WRI ----
  L("p6Jharkhand", "g", "check-outage", "", "p63-wri-jharkhand", ["31 CHCs", "out of 197, for solarisation", "institutional delivery requires reliable electricity"],
    "In Jharkhand, heat, patient numbers and what each service needs electricity for were put together to shortlist 31 of 197 community health centres for solar power. That is a shortlist; the account does not say which centres have been fitted."),
  L("p6HeatHours", "g", "assessment", "", "p63-wri-hours", ["98 hours of extreme heat stress", "Chennai faced 34 hours", "1,464 hours", "926 hours"],
    "The measure decides what a plan sees. In April and May 2024 Delhi had more hours of extreme heat stress (98, against 34 in Chennai), while Chennai had more hours of moderate stress or worse (1,464, against 926 in Delhi), WRI India reports. It puts the difference down to nights that cool Delhi and humid air that keeps Chennai hot."),
  L("p6Lst", "g", "check-sun", "", "p63-wri-metrics", ["Land Surface Temperature", "understanding people", "standing on cool grass"],
    "WRI explains that a satellite map of surface temperature helps compare parts of a city, and says little about what a person feels: someone on cool grass still feels hot in the sun."),
  // ---- CGIAR ----
  L("p6Maize", "h", "food-and-agriculture", "farm", "p63-cg-nepal-maize", ["404", "yields by 16%", "income by 44%"],
    "In Nepal's Terai, a survey of 404 households links heat-tolerant maize with 16% higher yield and 44% higher income in the hot spring season. It asks how the crop did, not how the people working that season did."),
  L("p6Wheat", "h", "check-season", "", "p63-cg-bihar-wheat", ["seven districts of Bihar", "15 November", "above 30", "t/ha in wheat", "12–15 days with mean temperatures above 30"],
    "In seven districts of Bihar, two years of field data link early sowing with 0.5 to 0.6 tonnes more wheat per hectare. Late wheat met 12 to 15 days above 30°C while the grain filled. The date that decides it is in November, months before the heat."),
  L("p6Fish", "h", "check-season", "", "p63-cg-bd-fish", ["800 fish-farming households", "lead time"],
    "Fish farmers count too: a survey of 800 households in Bangladesh drew up a calendar of the pond decisions that heat affects, and asked how early a forecast would have to arrive to be of use."),
  L("p6Girls", "h", "care", "", "p63-cg-bd-school", ["36", "3.1 percentage points", "girls"],
    "In rural Bangladesh, each extra day above 36°C is linked with school attendance 3.1 percentage points lower and more child labour. The effect falls mostly on girls, who take on more work at home.", { kind: "study", result: "association" }),
  L("p6Odisha", "h", "food-and-agriculture", "farm", "p63-cg-odisha", ["Ganjam district", "women farmers", "domestic activities"],
    "In Ganjam district, Odisha, three workshops in 2024 with women farmers covered heat in the field and in work at home. The account describes the training; what changed after it is not reported."),
  // ---- insurance ----
  L("p6Mht", "i", "check-payment", "", "p63-min-mht", ["26,000 women", "$115,000", "$18,750", "2,000", "$650,000", "maximum of $25", "2,000 women in Ahmedabad"],
    "Mahila Housing Trust's 2024 cover for 26,000 women in Ahmedabad, Surat and Vadodara reports all three amounts side by side: US$115,000 in premiums, up to US$650,000 insured and US$18,750 paid, to 2,000 women in Ahmedabad. That is about US$9 each on average, against a maximum of US$25."),
  L("p6MhtTrigger", "i", "check-payment", "", "p63-min-mht", ["five-year return", "two consecutive days"],
    "Its triggers differ by city, set at a level expected about once in five years and a higher one about once in twenty, on two days in a row. The account does not say who paid the premium."),
  L("p6Axa", "i", "check-payment", "", "p63-axa-hk", ["HKD 19.9", "36.0", "three consecutive days", "HKD100 per insured individual"],
    "In Hong Kong, a cover for outdoor workers announced in 2024 pays HKD 100, or a kit, after three days in a row above 36.0°C between August and October. That is an announcement; we have not found a payout record."),
];
const termsBySource = () => { const o = {}; for (const l of LINES) { (o[l.src] = o[l.src] || []).push(...l.terms); } for (const k in o) o[k] = [...new Set(o[k])]; return o; };
const line = key => LINES.find(l => l.key === key);
const on = page => LINES.filter(l => l.page === page);
const source = id => SOURCES.find(s => s.id === id) || null;
const ABOUT = "C40 Knowledge Hub and seven groups of institutions, read in December 2026";
module.exports = { SOURCES, ABOUT, LINES, termsBySource, line, on, source };
