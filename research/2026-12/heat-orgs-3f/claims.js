// Common Shade: wave F of the organisation waves, the heat work of HERA (Heat Resilience Action, formerly Climate
// Resilience for All), read on the owner's request of 11 December 2026 ("I need extreme credit wherever possible by
// linking their work to relevant sections"), from a research workbook prepared for the owner the same day and checked
// here against HERA's own pages and its partners' documents. The wave decisions of 10 December 2026 hold: no page for
// any organisation, heat-specific work only, work from December 2020 on, and work outside Asia labelled "Learning from
// elsewhere" with its place.
// What the workbook held that is not used, and why, is in dropped.md: finances, governance, people, funders' amounts and
// the workbook's own inferences stay off the site; a count is shown only in the frame of the source that gives it.
// Each line joins a list an existing page already has, by `page` and `at` (tools/org-lines.js gathers every wave), and
// shows only when found() in tools/source-gate.js confirms every term it names in batch 2026-12-heat-orgs-3f
// (stage.js stages every document below; verify-sources.yml checks them). No person is named (institutions only).
// Each line names HERA and links its own document, so the credit travels with the evidence.
"use strict";
// tier follows the Fund lenses' three kinds (1 = official, 2 = multilateral or industry, 3 = independent research or civil society)
const SOURCES = [
  { id: "w3f-hera-india", publisher: "HERA (Heat Resilience Action)", tier: 3, year: 2026, date: "2026", kind: "Programme page",
    title: "India: Innovative heat insurance for women on the frontlines",
    url: "https://heranow.org/case-studies/india/" },
  { id: "w3f-hera-pakistan", publisher: "HERA (Heat Resilience Action)", tier: 3, year: 2026, date: "2026-11-25", kind: "Programme page",
    title: "Pakistan: community organisations and heat resilience in Khyber Pakhtunkhwa",
    url: "https://heranow.org/case-studies/pakistan/" },
  { id: "w3f-hera-thailand", publisher: "HERA (Heat Resilience Action)", tier: 3, year: 2026, date: "2026-11-03", kind: "Programme page",
    title: "Thailand: building heat literacy and a foundation for action",
    url: "https://heranow.org/case-studies/thailand/" },
  { id: "w3f-hera-freetown", publisher: "HERA (Heat Resilience Action)", tier: 3, year: 2026, date: "2026-03-02", kind: "Programme page",
    title: "Sierra Leone: cooling Freetown's markets",
    url: "https://heranow.org/case-studies/sierra-leone/" },
  { id: "w3f-hera-seadrif", publisher: "HERA (Heat Resilience Action)", tier: 3, year: 2026, date: "2026-10-09", kind: "Press release",
    title: "HERA and SEADRIF partner to accelerate solutions to extreme heat across Southeast Asia",
    url: "https://heranow.org/hera-and-seadrif-partner-to-accelerate-solutions-to-extreme-heat-across-southeast-asia/" },
  { id: "w3f-hera-materna", publisher: "HERA (Heat Resilience Action)", tier: 3, year: 2026, date: "2026-06-23", kind: "Press release",
    title: "HERA launches the world's first heat-pregnancy insurance to protect expectant mothers from extreme heat",
    url: "https://heranow.org/hera-launches-the-worlds-first-heat-pregnancy-insurance-to-protect-expectant-mothers-from-extreme-heat/" },
  { id: "w3f-hera-eval-release", publisher: "HERA (Heat Resilience Action)", tier: 3, year: 2026, date: "2026-11-18", kind: "Press release",
    title: "Heat insurance with resilience measures for poor working women is effective for protecting health, financial security, and building adaptive capacity",
    url: "https://heranow.org/heat-insurance-with-resilience-measures-for-poor-working-women-is-effective-for-protecting-health-financial-security-and-building-adaptive-capacity/" },
  { id: "w3f-hera-eval", publisher: "George Washington University Center of Excellence in Maternal and Child Health, for HERA", tier: 3, year: 2026, date: "2026-11", kind: "Evaluation report",
    title: "HERInsura evaluation study",
    url: "https://heranow.org/wp-content/uploads/2026/11/HERInsura-Evaluation-Study.pdf" },
  { id: "w3f-hera-cost", publisher: "HERA (Heat Resilience Action)", tier: 3, year: 2026, date: "2026-06-25", kind: "Press release (report launch)",
    title: "Extreme heat costing poor women workers over $57 billion in earnings a year (Counting the Cost of Heat)",
    url: "https://heranow.org/extreme-heat-costing-poor-women-workers-over-57-billion-in-earnings-a-year/" },
  { id: "w3f-hera-cba", publisher: "HERA (Heat Resilience Action)", tier: 3, year: 2026, date: "2026", kind: "Online tool",
    title: "City Heat Solutions Calculator",
    url: "https://heat-cba-tool.heranow.org/" },
  { id: "w3f-hera-hotline", publisher: "HERA (Heat Resilience Action)", tier: 3, year: 2026, date: "2026-10-30", kind: "Service page",
    title: "Heat Science Hotline: expert answers for a hotter world",
    url: "https://heranow.org/heat-science-hotline-expert-answers-for-a-hotter-world/" },
  { id: "w3f-hera-africa-grants", publisher: "HERA (Heat Resilience Action)", tier: 3, year: 2025, date: "2025-09-10", kind: "Press release",
    title: "Four African cities awarded HERA's African Urban Heat Resilience Grants",
    url: "https://heranow.org/four-african-cities-awarded-heras-african-urban-heat-resilience-grants/" },
  { id: "w3f-hera-summit", publisher: "HERA (Heat Resilience Action)", tier: 3, year: 2025, date: "2025-02-06", kind: "Press release",
    title: "African Heat Initiative launched at first African Urban Heat Summit in Freetown",
    url: "https://heranow.org/african-heat-initiative-launched-at-first-african-urban-heat-summit-in-freetown/" },
  { id: "w3f-cgap-sewa", publisher: "CGAP", tier: 2, year: 2026, date: "2026-05", kind: "Case study",
    title: "Confronting the climate and health nexus: lessons from SEWA",
    url: "https://www.cgap.org/sites/default/files/publications/Case%20Study_SEWA_Final.pdf" },
  { id: "w3f-prudence-thailand", publisher: "Prudence Foundation (Prudential plc)", tier: 2, year: 2026, date: "2026", kind: "Article",
    title: "How extreme heat is reshaping women's lives in Thailand",
    url: "https://www.prudentialplc.com/en/sustainability-social-impact/prudence-foundation/news-and-publications/How-Extreme-Heat-is-Reshaping-Womens-Lives-in-Thailand/" },
];

// a few terms that say what each document is, copied from its own text
const ABOUT = {
  "w3f-hera-india": ["HERA is the new name for Climate Resilience For All"],
  "w3f-hera-pakistan": ["Khyber Pakhtunkhwa"],
  "w3f-hera-thailand": ["Building Heat Literacy and a Foundation for Action"],
  "w3f-hera-freetown": ["Cooling Freetown"],
  "w3f-hera-seadrif": ["HERA (Heat Resilience Action) and the Southeast Asia Disaster Risk Insurance Facility (SEADRIF) Insurance Company"],
  "w3f-hera-materna": ["HERA Materna"],
  "w3f-hera-eval-release": ["George Washington University Center of Excellence in Maternal and Child Health"],
  "w3f-hera-eval": ["HERInsura"],
  "w3f-hera-cost": ["Counting the Cost of Heat"],
  "w3f-hera-cba": ["City Heat Solutions Calculator"],
  "w3f-hera-hotline": ["Heat Science Hotline"],
  "w3f-hera-africa-grants": ["African Urban Heat Resilience Grant Program"],
  "w3f-hera-summit": ["African Urban Heat Summit"],
  "w3f-cgap-sewa": ["Women’s Climate Shock Insurance and Livelihoods Initiative"],
  "w3f-prudence-thailand": ["HERA (formerly Climate Resilience for All)"],
};

const LINES = [
  // ---- rest without losing income (health and equity)
  { key: "f3HerinsuraIndia", page: "rest", src: "w3f-hera-india", kind: "report", result: "reported",
    text: "HERA (Heat Resilience Action, formerly Climate Resilience for All) built the Women's Climate Shock Insurance and Livelihood Initiative with the Self-Employed Women's Association (SEWA) and the All India Disaster Mitigation Institute: when heat passes a set threshold, insurance pays out directly to enrolled women, and at lower but still dangerous temperatures small cash transfers help cover lost income. HERA reports that record heat in May 2024 triggered the first insurance payments, to 92% of participants, and that every member received a one-time cash payment. HERA's own figures.",
    terms: ["Working closely with the Self-Employed Women’s Association (SEWA) and the All India Disaster Mitigation Institute", "When heat passes a set threshold, insurance pays out directly to women enrolled in the program", "At lower (but still dangerous) temperatures, small cash transfers help cover lost income", "Record heat in India in May 2024 triggered both heat insurance and direct cash payments", "92% of participants", "100% of members received a one-time cash payment"] },
  { key: "f3CgapSeason", page: "rest", src: "w3f-cgap-sewa", kind: "report", result: "reported",
    text: "CGAP's case study of SEWA's heat insurance describes the 2024-25 season as covering 50,000 women across 22 districts in Gujarat, Rajasthan and Maharashtra, co-designed and funded by SEWA and HERA, with payouts after two consecutive days of extreme heat at district thresholds between 41.6°C and 46.1°C; payouts came in 17 of the 22 districts and reached around 92 percent of insured women. CGAP credits HERA with a catalytic role in turning early pilot learning into more responsive protection, and says SEWA's Climate Welfare Facility draws on that collaboration.",
    terms: ["expanded to cover 50,000 women across 22 districts in Gujarat, Rajasthan, and Maharashtra", "co-designed and funded by SEWA and HERA", "after two consecutive days of extreme heat", "between 41.6°C and 46.1°C", "in 17 of the 22 districts", "around 92 percent of the 50,000 insured women", "HERA (formerly Climate Resilience for All) has played a catalytic role", "The vision for the CWF is directly informed by SEWA’s deep collaboration with CRA"] },
  { key: "f3EvalFindings", page: "rest", src: "w3f-hera-eval-release", kind: "report", result: "reported",
    text: "An evaluation of HERInsura's 2025 season, led by the George Washington University Center of Excellence in Maternal and Child Health and published by HERA, compared 584 participating women with 438 who received no heat-related financial help in 10 districts of Gujarat and Rajasthan: 8.7% of participants reported stopping mandatory household payments such as utility bills in extreme heat, against 14.9% in the comparison group, and 65% of those who received cash used it for heat-adaptation measures. Self-reported answers at one point in time; the study design is set out in the report.",
    terms: ["only 8.7% of HERInsura participants reported stopping mandatory household payments such as utility bills", "(14.9%) seen among women in the control group", "65% of the women surveyed who received cash assistance put the payments toward heat-adaptation measures", "1,022 women across 10 districts in Gujarat and Rajasthan, comparing 584 women participating in HERInsura during the 2025 heat season with 438 women in the control group"] },
  { key: "f3EvalDesign", page: "rest", src: "w3f-hera-eval", kind: "report", result: "",
    text: "The evaluation report describes a quasi-experimental case-control design with two study arms, one that received direct cash assistance and/or parametric heat insurance and one that did not; it is not a randomised trial, and its findings rest on what women reported.",
    terms: ["quasi-experimental case-control design with two study arms", "received direct cash assistance and/or parametric heat insurance"] },
  { key: "f3ThaiWorkshops", page: "rest", src: "w3f-hera-thailand", kind: "report", result: "reported",
    text: "In Thailand, HERA and grassroots partners such as HomeNet held 20 workshops and focus groups with more than 260 women informal workers, who described their own ways of lessening the heat, such as working at night, wetting clothing, taking extra baths and seeking shade; HERA says these accounts are shaping income protection, workplace adaptation and community health responses.",
    terms: ["grassroots partners like HomeNet", "convened 20 workshops and focus groups, engaging more than 260 women informal workers across Thailand", "working at night, wetting clothing, taking extra baths, and seeking shade", "income protection mechanisms and workplace adaptation strategies to community-based health solutions"] },
  { key: "f3PrudenceThai", page: "rest", src: "w3f-prudence-thailand", kind: "report", result: "reported",
    text: "The Prudence Foundation, HERA's partner in Thailand, reports HERA's findings from workshops with 299 women workers across eight provinces, who described headaches, dizziness, fainting and heat rashes they link to extreme heat; the two counts come from HERA's page and the foundation's article and are not added together.",
    terms: ["New findings from HERA (formerly Climate Resilience for All)", "Through workshops with 299 women workers across eight provinces", "headaches, dizziness, fainting, heatstroke, nosebleeds, painful heat rashes"] },

  // ---- home is also the workplace
  { key: "f3PakistanHome", page: "home", src: "w3f-hera-pakistan", kind: "report", result: "reported",
    text: "In Khyber Pakhtunkhwa, Pakistan, HERA with Khwendo Kor and UK Frok has set up or strengthened 30 women's and men's community organisations that act as hubs for planning around heat, HERA reports; emerging work includes heat early warning, solar panels, fans and batteries through Shariah-compliant microfinance, and support for women-led home enterprises.",
    terms: ["In partnership with Khwendo Kor and UK Frok, HERA has established and strengthened 30 women’s and men’s community organizations", "Solar panels, fans, and battery systems through Shariah-compliant microfinance", "Support for women-led home enterprises"] },

  // ---- care through heat
  { key: "f3Materna", page: "care", src: "w3f-hera-materna", kind: "report", result: "",
    text: "HERA Materna, announced by HERA in June 2026, is heat insurance for pregnancy: payouts are set to trigger at lower temperatures than standard heat cover, alongside early warnings, solar-powered fans and maternal health education. HERA says it will launch in the 2027 heat season with Mahila Housing Trust and its members in Gujarat and Delhi, with women enrolling through the clinics where they receive prenatal care. Announced, not yet in use.",
    terms: ["Payouts trigger at lower temperatures than traditional heat coverage", "targeted early warning systems, solar-powered fans and other cooling solutions, and maternal health education", "HERA Materna will launch in heat season 2027 with HERA’s partner Mahila Housing Trust and its members across Gujarat and Delhi", "Women receiving prenatal care in local clinics may enroll and verify confidentially through those clinics"] },

  // ---- community cooling spaces: daytime places of livelihood
  { key: "f3FreetownMarkets", page: "cooling-spaces", at: "DAY", src: "w3f-hera-freetown",
    text: "Learning from elsewhere: in Freetown, Sierra Leone, HERA is co-creating shade and cooling with market women, engineers and the city in three markets, Bombay Street, Congo and Dove Cot: shade structures, solar-powered lights, and cold storage and fans to protect health and goods, as HERA's page describes them. Planned and under way; no results are reported yet.",
    terms: ["HERA is co-creating shade and cooling infrastructure with market women, engineers, and the city", "Bombay Street, Congo, and Dove Cot", "Shade structures to block scorching sun", "Cold storage and fans to protect health and goods"] },

  // ---- assessing a city's heat risk: where records are thin
  { key: "f3Calculator", page: "assessment", src: "w3f-hera-cba",
    text: "HERA's City Heat Solutions Calculator gives indicative cost-benefit ratios for a package of urban heat measures, among them a heat response plan, cool roofs, green space, labour protections and income loss insurance, to help city teams build the business case for action; HERA states that it is not for specific investment decisions and that more detailed analysis comes first.",
    terms: ["This tool is designed to help local policymakers, practitioners, and stakeholders build the business case for action", "indicative cost-benefit ratios for urban heat interventions", "More granular analysis is required before using these findings to inform investment decisions", "this tool should not be used to support specific investment decisions"] },
  { key: "f3CountingCost", page: "assessment", src: "w3f-hera-cost",
    text: "HERA's report Counting the Cost of Heat (June 2026) models heat's economic toll in four cities with different climates, Ahmedabad and Bangkok among them; in Bangkok, it estimates, heat-driven productivity losses reduce the city's GDP by an average of 4% a year, and heat reduces women's annual spending on their children by $500. These are HERA's modelled estimates, not observed losses.",
    terms: ["Counting the Cost of Heat: The Case for Urgent Solutions for Cities", "Ahmedabad in India, Bangkok in Thailand, Monterrey in Mexico, and Freetown in Sierra Leone", "In Bangkok, heat-driven productivity losses reduce the city’s GDP by an average of 4% a year", "In Bangkok, extreme heat reduces women’s annual spending on their children by $500"] },
  { key: "f3Hotline", page: "assessment", src: "w3f-hera-hotline",
    text: "HERA's Heat Science Hotline is a free, rapid-response service that puts questions from practitioners, policymakers, community organisations, the media and donors to a multidisciplinary board of experts, and adds every answer to a searchable public library.",
    terms: ["The free, rapid-response service connects practitioners, policymakers, community organizations, the media, and donors with a multidisciplinary board of experts", "All responses are added to a searchable public library"] },
  { key: "f3AfricaGrants", page: "assessment", src: "w3f-hera-africa-grants",
    text: "Learning from elsewhere: in September 2025 HERA named Accra, Paynesville, Monrovia and Kassa as the first cities in its African Urban Heat Resilience Grant Program, each to receive $40,000 for heat quantification and planning, including urban heat island and vulnerability mapping and a community heat awareness campaign. A grant announced is not a plan delivered.",
    terms: ["Each city selected for the Heat Resilience Grant Program will receive $40,000 to support the science and data analysis essential for heat quantification", "urban heat island (UHI) and vulnerability mapping", "community-driven heat awareness campaign"] },
  { key: "f3FreetownSummit", page: "assessment", src: "w3f-hera-summit",
    text: "Learning from elsewhere: HERA and Freetown City Council co-hosted the first African Urban Heat Summit in February 2025, where Freetown launched its first Heat Action Plan; HERA describes it as Africa's first and offers it as a model for other cities' plans.",
    terms: ["was co-hosted by HERA and Freetown City Council", "The summit culminated in the launch of Freetown's first-ever Heat Action Plan", "Africa's first-ever plan"] },

  // ---- public finance: how money reaches heat
  { key: "f3Seadrif", page: "public-finance", at: "flows", src: "w3f-hera-seadrif",
    text: "In October 2026 HERA and the SEADRIF Insurance Company, part of a regional platform established and owned by ASEAN+3 countries, announced an Extreme Heat Insurance Accelerator to develop parametric insurance for extreme heat, drawing on HERA's HERInsura work and SEADRIF's experience placing parametric disaster insurance for ASEAN governments. An announcement describes intent; it is not a record of insurance placed.",
    terms: ["Extreme Heat Insurance Accelerator", "develop and deliver parametric insurance for extreme heat", "designing and placing parametric disaster insurance for ASEAN governments and partners", "established and owned by ASEAN+3 countries"] },
];

const termsBySource = () => { const o = {}; for (const [k, v] of Object.entries(ABOUT)) (o[k] = o[k] || []).push(...v); LINES.forEach(l => (o[l.src] = o[l.src] || []).push(...l.terms)); for (const k in o) o[k] = [...new Set(o[k])]; return o; };
const line = key => LINES.find(l => l.key === key);
const on = page => LINES.filter(l => l.page === page);
const source = id => SOURCES.find(s => s.id === id);
module.exports = { SOURCES, ABOUT, LINES, termsBySource, line, on, source };
