// Common Shade: what a second set of organisations' own work on extreme heat adds to existing pages (the brief is
// briefs/heat-organisations-wave-2-prompt.md, the owner's decisions of 10 December 2026 in its section 8). Group A:
// Palladium, Climate Group, Jan Sahas, People's Courage International, the ILO, Cornell ILR's Global Labor Institute,
// CDRI, CLASP and Tufts; group B: Climate Impact Lab and its GDPCIR dataset (the El Niño tracker is on hold, D3).
// No page for any organisation: each line joins a list an existing page already has, by `page` and `at`, and shows
// only when found() in tools/source-gate.js confirms every term it names in batch 2026-12-heat-orgs-2 (stage.js
// stages every document below; verify-sources.yml checks them).
// Rules kept here: an organisation's own figures are reported as its own, with the kind of document, never added
// together or compared across organisations; a modelled, planned or proposed item says so; heat-specific work only,
// plus general work where a heat document rests on it (D6); only work from December 2020 on (D9). No staff member is
// named or quoted by name (institutions only). Lines are in the site's words. What was read and left out is in
// MAP.md and dropped.md beside this file.
"use strict";
const CDRI = "Coalition for Disaster Resilient Infrastructure (CDRI)", GLI = "Cornell University ILR School, Global Labor Institute";
const CL = "https://www.clasp.ngo/";
// tier follows the Fund lenses' three kinds (2 = multilateral or industry, 3 = independent research or civil society)
const SOURCES = [
  // ---- Climate Group (Under2 Coalition)
  { id: "h2-cg-telangana", org: "climategroup", publisher: "Climate Group (Under2 Coalition)", tier: 3, year: 2024, date: "2024-01-16", kind: "Case study of a state policy",
    title: "Telangana's cool roof policy: pilot demonstration to policy implementation",
    url: "https://www.theclimategroup.org/our-work/publications/telanganas-cool-roof-policy-pilot-demonstration-policy-implementation" },
  // ---- CDRI
  { id: "h2-cdri-power", org: "cdri", publisher: CDRI + " with Prayas (Energy Group)", tier: 2, year: 2025, kind: "Scoping note (summary page)",
    title: "Navigating the Indian Power Sector in the Face of Extreme Heat: A Scoping Note",
    url: "https://cdri.world/navigating-the-indian-power-sector-in-the-face-of-extreme-heat-a-scoping-note/" },
  { id: "h2-cdri-jodhpur", org: "cdri", publisher: CDRI + " (Fellowship Programme)", tier: 2, year: 2025, kind: "Fellowship project summary",
    title: "Comprehensive Heat Risk Framework for Elderly Commuters in Jodhpur, India",
    url: "https://cdri.world/fellowship/comprehensive-heat-risk-framework-for-elderly-commuters-in-jodhpur-india/" },
  { id: "h2-cdri-transport", org: "cdri", publisher: CDRI + " (Community of Practice)", tier: 2, year: 2025, kind: "Policymakers' summary of a community of practice",
    title: "Community of Practice for Extreme Heat Management in Public Transport Systems: Policymakers' Summary",
    url: "https://cdri.world/community-of-practice-for-extreme-heat-management-in-public-transport-systems-policymakers-summary/" },
  { id: "h2-cdri-nepal", org: "cdri", publisher: CDRI + " (Fellowship Programme)", tier: 2, year: 2025, kind: "Fellowship project summary",
    title: "Urban Cooling: Green Spaces and Water Bodies' Effectiveness in Nepal",
    url: "https://cdri.world/fellowship/urban-cooling-green-spaces-and-water-bodies-effectiveness-in-nepal/" },
  // ---- CLASP
  { id: "h2-clasp-ac26", org: "clasp", publisher: "CLASP", tier: 3, year: 2026, date: "2026-08-12", kind: "Interview with its India programme",
    title: "To Combat Extreme Heat, India Is Becoming a Global Leader in AC Efficiency",
    url: CL + "about/insights/to-combat-extreme-heat-india-is-becoming-a-global-leader-in-ac-efficiency/" },
  { id: "h2-clasp-ac22", org: "clasp", publisher: "CLASP", tier: 3, year: 2022, date: "2022-10-19", kind: "News article",
    title: "Increasing Access to Air Conditioners in a Heating India", url: CL + "updates/increasing-access-to-air-conditioners-in-a-heating-india/" },
  { id: "h2-clasp-fans", org: "clasp", publisher: "CLASP", tier: 3, year: 2023, date: "2023-11-21", kind: "Article (first published in an EESL newsletter)",
    title: "Cooling India: Energy-efficient fans for a greener tomorrow", url: CL + "updates/cooling-india-energy-efficient-fans-for-a-greener-tomorrow/" },
  { id: "h2-clasp-gap", org: "clasp", publisher: "CLASP", tier: 3, year: 2025, date: "2025-01-27", kind: "Research paper (preprint, modelled)",
    title: "Bridging the Cooling Gap: Energy Efficiency as a Driver for Appliance Access", url: CL + "research/all/bridging-the-cooling-gap/" },
  // ---- Cornell ILR Global Labor Institute
  { id: "h2-gli-news", org: "cornell", publisher: GLI, tier: 3, year: 2026, date: "2026-09-23", kind: "University news report on its research",
    title: "Cooling Investments in Apparel Factories Can Pay for Themselves", url: "https://ilr.cornell.edu/news/research/cooling-investments-apparel-factories-can-pay-themselves" },
  { id: "h2-gli-six", org: "cornell", publisher: GLI, tier: 3, year: 2026, kind: "Report summary",
    title: "Six Seasons, Four Summers: How to solve fashion's high heat problem",
    url: "https://ilr.cornell.edu/global-labor-institute/report-summary/six-seasons-four-summers-how-solve-fashions-high-heat-problem" },
  // ---- People's Courage International
  { id: "h2-pci-gcrc", org: "pci", publisher: "People's Courage International", tier: 3, year: 2026, kind: "Programme page",
    title: "Global Climate Resilience Collective", url: "https://peoplescourageinternational.org/global-climate-resilience-collective" },
  // ---- Climate Impact Lab
  { id: "h2-cil-health", org: "cil", publisher: "Climate Impact Lab", tier: 3, year: 2026, date: "2026-03-25", kind: "Research report (modelled projections)",
    title: "Adaptation Roadmap: Human Health. Measuring the impact of rising temperatures on mortality to target adaptation planning",
    url: "https://impactlab.org/research/human-health-measuring-the-impact-of-rising-temperatures-on-mortality-to-target-adaptation-planning/" },
  { id: "h2-gdpcir", org: "cil", publisher: "Climate Impact Lab (data), hosted on the Microsoft Planetary Computer", tier: 3, year: 2022, kind: "Dataset description (CC BY 4.0 collection)",
    title: "CIL Global Downscaled Projections for Climate Impacts Research (GDPCIR)",
    url: "https://planetarycomputer.microsoft.com/api/stac/v1/collections/cil-gdpcir-cc-by",
    read: "https://planetarycomputer.microsoft.com/dataset/group/cil-gdpcir" },
];

// what each document is, in its own words (staged so the record of what was read rests on the text too)
const ABOUT = {
  "h2-cg-telangana": ["Under2 Coalition signatory state"],
  "h2-cdri-power": ["This document by CDRI and Prayas (Energy Group)"],
  "h2-cdri-nepal": ["satellite land surface temperature data from 2003–2020", "urban parks, ponds, and forests"],
  "h2-clasp-gap": ["India, Indonesia, and Nigeria", "Avoid more than 420,000 premature deaths"],
  "h2-cil-health": ["Pakistan is projected to see a net increase in mortality of 51 deaths per 100,000 people by 2050"],
  "h2-gdpcir": ["trend-preserving bias correction and downscaling", "25 global climate models on a 1/4-degree regular global grid", "Climate Impact Lab"],
  "h2-pci-gcrc": ["climate-affected informal workers"],
};

// page: assessment (tools/wb-heat-text.js, "Where records are thin"), public-finance (tools/fund-lenses-text.js, `at`),
// cooling-trap (tools/system-lenses-text.js, `at`), cooling-spaces (tools/cooling-spaces-text.js, `at`),
// home / rest / care (tools/health-equity-text.js, placed by key in tools/build-health-equity.js)
const LINES = [
  // ---- the cooling trap: standards and the street
  { key: "h2CgTelangana", page: "cooling-trap", at: "standards", src: "h2-cg-telangana",
    text: "Telangana's Cool Roof Policy 2023-28 mandates cool roofs for all government, non-residential and commercial buildings, growing out of an earlier pilot in Hyderabad, Climate Group's Under2 Coalition case study records; it cites indoor air temperatures as much as 2.1 to 4.3 °C lower than under traditional roofs.",
    terms: ["Cool Roof Policy 2023-28", "The policy mandates cool roofs for all the government, non-residential, and commercial buildings", "initial pilot in Hyderabad city", "2.1°C to 4.3°C"] },
  { key: "h2ClaspFans", page: "cooling-trap", at: "standards", src: "h2-clasp-fans",
    text: "India sells nearly 41 million ceiling fans a year, but only three in every 100 households use an energy-efficient one, CLASP notes; the Bureau of Energy Efficiency made star-rating labels mandatory for ceiling fans in 2022, and a 5-star fan uses up to 50 percent less power than an unlabelled or lower-rated one.",
    terms: ["nearly 41 million units of ceiling fans are sold every year", "only three in every 100 households use energy-efficient ceiling fans", "made it mandatory in 2022 for ceiling fans to be manufactured with star-rating labels", "up to 50% less power"] },
  { key: "h2ClaspAc22", page: "cooling-trap", at: "standards", src: "h2-clasp-ac22",
    text: "Air conditioner access in India grew slowly, from less than 1 percent of households in 2000 to 8 percent in 2021, CLASP reported in 2022; mandatory efficiency policies raised the market share of energy-efficient inverter air conditioners from 1 percent in 2015 to close to 60 percent in 2019.",
    terms: ["from less than 1% in 2000 to only 8% in 2021", "increased the market share of energy-efficient inverter ACs from 1% in 2015 to close to 60% in 2019"] },
  { key: "h2ClaspAc26", page: "cooling-trap", at: "standards", src: "h2-clasp-ac26",
    text: "In a 2026 interview, CLASP's India programme put air conditioner ownership in Indian homes at about 13 percent, against an average price of about ₹35,000 and a median household income of roughly ₹14,000 a month; from 2028, India's minimum efficiency requirement for air conditioners rises to what CLASP describes as among the highest levels anywhere.",
    terms: ["AC penetration in Indian homes is only about 13%", "average price of an air conditioner in India is ₹35,000 INR", "median household income is roughly ₹14,000 INR", "Starting in 2028, the minimum efficiency requirement for ACs will rise"] },
  { key: "h2ClaspPeak", page: "cooling-trap", at: "street", src: "h2-clasp-ac26",
    text: "Cooling appliances are among the largest contributors to India's peak electricity demand, CLASP notes, and the sharpest peaks come for only a few hours a year during heat waves; building capacity for them is paid for through tariffs, a hidden cost of inefficient air conditioners.",
    terms: ["Cooling appliances are one of the largest contributors to India’s peak demand", "this only occurs for a few hours in a year", "paid as part of people’s electricity tariffs"] },
  { key: "h2CdriGrid", page: "cooling-trap", at: "street", src: "h2-cdri-power",
    text: "Extreme heat raises electricity demand, especially for cooling, while transmission and distribution networks lose capacity and suffer faults, and thermal, solar and wind plants all generate less efficiently, a CDRI and Prayas (Energy Group) scoping note on India's power sector finds.",
    terms: ["Extreme heat drives higher electricity demand, especially for cooling", "Transmission and distribution networks suffer reduced capacity, faults, and costly maintenance needs", "Power generation efficiency declines in thermal, solar, and wind plants"] },

  // ---- public finance: from allocation to delivery
  { key: "h2CdriDeficit", page: "public-finance", at: "flows", src: "h2-cdri-power",
    text: "Weak distribution company finances, with a deficit the CDRI and Prayas (Energy Group) scoping note puts at ₹6.48 lakh crore, hold back investment in a power system that keeps working through heat; the note calls for cost-benefit analyses and coordination across ministries.",
    terms: ["₹6.48 lakh crore", "hinder resilience investments", "urging cost-benefit analyses and multi-ministerial coordination"] },

  // ---- community cooling spaces (public places)
  { key: "h2CdriStops", page: "cooling-spaces", at: "PUBLIC", src: "h2-cdri-transport",
    text: "Upgrading transit stops with shade, cooling and real-time information is one of the actions a CDRI community of practice on extreme heat in public transport puts to policymakers, beside retrofitting vehicles with cooling and planning for vulnerable passengers.",
    terms: ["Upgrade transit stops with shade, cooling, and real-time data", "Retrofit vehicles with cooling", "heat-resilient urban planning for vulnerable populations"] },

  // ---- assessing a city's heat risk where records are thin
  { key: "h2CdriNepal", page: "assessment", src: "h2-cdri-nepal",
    text: "A CDRI fellowship project reads heatwave patterns in Kathmandu Valley from satellite land surface temperature data for 2003 to 2020, and uses machine learning to estimate how much urban parks, ponds and forests cool their surroundings, as a guide for planning green infrastructure.",
    terms: ["heatwave patterns in Kathmandu Valley", "satellite land surface temperature data from 2003–2020", "assesses the cooling benefits of urban parks, ponds, and forests"] },

  // ---- care through heat (health and equity)
  { key: "h2CdriJodhpur", page: "care", src: "h2-cdri-jodhpur", kind: "report", result: "",
    text: "In Jodhpur, a CDRI fellowship project built HEAT SAFE, a heat risk framework for older people who use public transport, from travel patterns, microclimate, gaps in infrastructure and heat-health vulnerability; it proposes shaded walkways, cooling zones and adjusted schedules. These are proposals, not evaluated results.",
    terms: ["HEAT SAFE", "elderly commuters in Jodhpur", "shaded walkways, cooling zones, and schedule adjustments"] },

  // ---- home is also the workplace (health and equity)
  { key: "h2GliHome", page: "home", src: "h2-gli-news", kind: "report", result: "reported",
    text: "Garment workers in the Dhaka region found little relief at home, Cornell's Global Labor Institute reports: most also faced rising heat stress there, limiting recovery, and surveyed workers described borrowing money, pawning belongings or cutting spending to pay for fans, electricity and healthcare in the hottest months.",
    terms: ["most workers also experience rising heat stress at home, limiting recovery time", "borrowing money, pawning belongings or cutting spending to afford fans, electricity and healthcare"] },

  // ---- rest without losing income (health and equity)
  { key: "h2GliSeasons", page: "rest", src: "h2-gli-six", kind: "report", result: "measured",
    text: "Dhaka had a seven-month heat stress season in 2025, and heat stress inside garment factories consistently exceeded the outdoor reading, a year-long study in eight Dhaka-region factories and three dozen workers' homes by Cornell's Global Labor Institute found; in cutting and ironing or finishing sections, workers spent all their working time in the hottest months in the caution, high and severe heat stress zones.",
    terms: ["seven-month heat stress season", "factory heat stress consistently exceeding outdoor temperatures", "eight Dhaka-region apparel factories and three dozen workers’ homes", "cutting and ironing / finishing sections"] },
  { key: "h2GliPayback", page: "rest", src: "h2-gli-six", kind: "report", result: "modelled",
    text: "The same study estimates that one participating factory lost about 4.1 percent of its annual revenue to high heat stress, and that cooling investments in Bangladesh's apparel factories pay back in one to four years on average. These are the researchers' estimates, not a measured health outcome.",
    terms: ["lost an estimated 4.1 percent of its annual revenue to high heat stress", "average payback period of one to four years"] },
  { key: "h2PciSlow", page: "rest", src: "h2-pci-gcrc", kind: "report", result: "",
    text: "Climate responses for informal workers mostly focus on sudden extremes, with limited attention to slow-onset events such as heat and drought, People's Courage International observes; its Global Climate Resilience Collective works on climate-responsive social protection for informal workers in South and Southeast Asia.",
    terms: ["interventions mostly focus on responses to climate extremes", "limited focus on slow onset events (e.g., heat, droughts)", "climate-responsi"] },
];

const termsBySource = () => { const o = {}; for (const [k, v] of Object.entries(ABOUT)) (o[k] = o[k] || []).push(...v); LINES.forEach(l => (o[l.src] = o[l.src] || []).push(...l.terms)); for (const k in o) o[k] = [...new Set(o[k])]; return o; };
const line = key => LINES.find(l => l.key === key);
const on = page => LINES.filter(l => l.page === page);
const source = id => SOURCES.find(s => s.id === id);
module.exports = { SOURCES, ABOUT, LINES, termsBySource, line, on, source };
