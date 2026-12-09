// Common Shade: what Sustainable Energy for All's (SEforALL) work on extreme heat adds to existing pages, each line tied
// to the exact words of the document it rests on. The owner shared five SEforALL links on 9 December 2026 and asked for
// their evidence to strengthen existing sections (no separate page). stage.js stages every document below with every
// term the lines name in data/inbox/2026-12-seforall-heat/; verify-sources.yml checks them; a line reaches a page only
// when found() in tools/source-gate.js confirms all its terms. Lines are written in the site's words.
// Rules kept here: SEforALL's own estimates stay labelled as its own; its "high-impact countries" grouping is reported
// as its grouping, never as a ranking; no staff member is named or quoted (institutions only); figures from other
// regions are not carried onto pages about South and Southeast Asia. What was read and left out is in MAP.md.
"use strict";
const DS = "https://www.seforall.org/chilling-prospects-special-edition-data-story/";
const PUB = "Sustainable Energy for All (SEforALL)";
// kind is how the document describes itself; tier follows the Fund lenses' three kinds (2 = multilateral or industry)
const SOURCES = [
  { id: "se-cp-workers", title: "Chilling Prospects data story: Addressing the dangers of heat for outdoor workers", year: 2026, date: "2026-01-16", kind: "Data analysis",
    url: "https://www.seforall.org/data-stories/chilling-prospects-data-story-addressing-the-dangers-of-heat-for-outdoor-workers" },
  { id: "se-cp-mortality", title: "Chilling Prospects Special: Heat vulnerability and mortality", year: 2026, date: "2026-08-07", kind: "Data analysis",
    url: "https://www.seforall.org/our-work/research-analysis/chilling-prospects-series/chilling-prospects-special-heat-vulnerability-mortality" },
  { id: "se-cp-kills", title: "Chilling Prospects Special: How heat kills and who is at risk", year: 2026, date: "2026-08-07", kind: "Data analysis", url: DS + "how-heat-kills-who-is-at-risk" },
  { id: "se-cp-measure", title: "Chilling Prospects Special: Measuring heat-related mortality", year: 2026, date: "2026-08-07", kind: "Data analysis", url: DS + "measuring-heat-related-mortality" },
  { id: "se-cp-access", title: "Chilling Prospects Special: Cooling access and heat mortality", year: 2026, date: "2026-08-07", kind: "Data analysis", url: DS + "cooling-access-and-heat-mortality" },
  { id: "se-cp-passive", title: "Chilling Prospects Special: Passive and nature-based cooling", year: 2026, date: "2026-08-07", kind: "Data analysis", url: DS + "passive-and-nature-based-cooling" },
  { id: "se-cp-lowenergy", title: "Chilling Prospects Special: Low-energy and mechanical solutions", year: 2026, date: "2026-08-07", kind: "Data analysis", url: DS + "low-energy-solutions" },
  { id: "se-cp-resilience", title: "Chilling Prospects Special: Heat resilience, cooling access and mortality", year: 2026, date: "2026-08-07", kind: "Data analysis", url: DS + "heat-resilience-cooling-access" },
  { id: "se-cp-hva", title: "Chilling Prospects data story: Heat vulnerability assessments in low-income countries and cities", year: 2026, date: "2026-02-28", kind: "Data analysis",
    url: "https://www.seforall.org/data-stories/chilling-prospects-data-story-heat-vulnerability-assessments-in-low-income-countries" },
  { id: "se-gca", title: "Global Cooling Access Dashboard", year: 2026, kind: "Dashboard", url: "https://www.seforall.org/global-cooling-access" },
  { id: "se-gca-launch", title: "Sustainable Energy for All launches first-of-its-kind global dashboard on heat-related needs", year: 2026, date: "2026-08-13", kind: "News release",
    url: "https://www.seforall.org/news/sustainable-energy-for-all-launches-first-of-its-kind-global-dashboard-on-heat-related-needs" },
  { id: "se-prospectus", title: "Investment Prospectus Guide for Heat and Cooling Action Plans", year: 2026, date: "2026-11-05", kind: "Guide (knowledge brief)",
    url: "https://www.seforall.org/system/files/2026-11/SEforALL-Investment%20Prospectus%20Guide%20for%20Heat%20and%20Cooling%20Action%20Plans.pdf",
    read: "https://www.seforall.org/publications/investment-prospectus-guide-for-heat-and-cooling-action-plans" },
  { id: "se-threads", title: "Threads of Transformation: Fashion, energy and women at the intersection of climate action", year: 2025, date: "2025-06-09", kind: "Research report",
    url: "https://www.seforall.org/system/files/2025-06/SEforALL_report-threads-of-transformation-2025.pdf",
    read: "https://www.seforall.org/publications/threads-of-transformation-fashion-energy-women-at-the-intersection-of-climate-action" },
].map(s => Object.assign({ publisher: PUB, tier: 2 }, s));

// what each document is, in its own words (staged so the record of what was read rests on the text too)
const ABOUT = {
  "se-cp-mortality": ["546K estimated annual heat-related deaths"],
  "se-gca-launch": ["Since 2018, Sustainable Energy for All has shone a spotlight on heat-related challenges", "data for over 130 countries in Africa, Asia, Latin America and the Pacific", "gender disaggregated data"],
  "se-prospectus": ["A step-by-step guide for subnational governments to turn Heat Action Plans into finance-ready projects", "While informed by experience in Kenya"],
  "se-threads": ["Cornell University"],
  "se-cp-access": ["over 1 billion of the world's rural and urban poor are currently at high risk of lacking access to cooling", "the most equitable, scalable first line of protection"],
};

// page: cooling-spaces (tools/cooling-spaces-text.js, list named in `at`), cooling-trap (tools/system-lenses-text.js),
// public-finance (tools/fund-lenses-text.js), assessment (tools/wb-heat-text.js), rest (tools/health-equity-text.js),
// factory (research/2026-11/factory-heat/claims.json, cited there with "checked")
const LINES = [
  // ---- community cooling spaces: the night problem
  { key: "seNightZones", page: "cooling-spaces", at: "NIGHT", src: "se-cp-kills",
    text: "SEforALL's Chilling Prospects special sets out indicative night-time zones: below a minimum of 25 °C the body can recover thermally, from 25 to 28 °C sleep quality is impaired, and above 28 °C thermal recovery is significantly impaired.",
    terms: ["Below 25°C", "body can recover thermally", "sleep quality impaired", "thermal recovery significantly impaired"] },
  { key: "seNightFans", page: "cooling-spaces", at: "NIGHT", src: "se-cp-kills",
    text: "The same review finds fans still reduce perceived heat stress during sleep below about 38 °C, which makes them a tool for nights that are too warm for full recovery.",
    terms: ["Fans remain effective at reducing perceived thermal stress during sleep", "below approximately 38°C dry-bulb"] },
  // ---- community cooling spaces: the daytime livelihood problem
  { key: "seWorkersRelief", page: "cooling-spaces", at: "DAY", src: "se-cp-workers",
    text: "For outdoor workers, SEforALL's data story names simple measures (hydration stations, shaded rest areas and cooled public rooms) and markets and stalls designed with passive cooling: reflective white roofs, natural ventilation and shade.",
    terms: ["hydration stations, shaded rest areas, and cooled public rooms", "markets and stalls designed with passive cooling strategies"] },
  { key: "seWorkersIncome", page: "cooling-spaces", at: "DAY", src: "se-cp-workers",
    text: "Over the longer term, it adds, social protection such as financial support or income guarantees during heatwaves can help workers manage lost earnings.",
    terms: ["financial support or income guarantees during heatwaves", "manage lost earnings"] },
  // ---- community cooling spaces: public space as a network
  { key: "seInclusive", page: "cooling-spaces", at: "PUBLIC", src: "se-cp-passive",
    text: "Community-level cooling, such as shaded public spaces, cooling centres and tree canopy, can be more inclusive than household solutions because it does not depend on what a household can buy or on an electricity connection, SEforALL's review argues.",
    terms: ["can be inherently more inclusive than household-level solutions", "do not depend on individual purchasing power or electricity connection"] },
  { key: "seJodhpur", page: "cooling-spaces", at: "PUBLIC", src: "se-cp-passive",
    text: "The review cites experience from Jodhpur, India: people used community cooling more when the spaces were familiar, accessible, community managed, linked to trusted community organisations and tied to everyday services.",
    terms: ["Experience from Jodhpur, India", "community managed, linked to trusted community organizations and tied to everyday services"] },
  { key: "seRunningCosts", page: "cooling-spaces", at: "PUBLIC", src: "se-prospectus",
    text: "SEforALL's guide to turning heat action plans into finance-ready projects asks for the running years to be costed too: servicing cooling centres, staff, and the electricity and water they use, estimated each year over the asset's whole life.",
    terms: ["servicing cooling centres", "Utilities: electricity for cooling centres", "These costs should be estimated annually and projected over the full asset lifetime"] },

  // ---- the cooling trap
  { key: "seFanRow", page: "cooling-trap", at: "TABLE", cells: ["Low-energy active", "Electric fans"], src: "se-cp-lowenergy",
    text: "Electric fans cool at less than 5 percent of the energy an air conditioner uses, and in India 90 percent of people rely on fans as their only form of space cooling, SEforALL's Chilling Prospects special notes.",
    terms: ["less than 5 percent of the energy consumed by air-conditioning", "In India, 90 percent of the population rely on fans as their only form of space cooling"] },
  { key: "seCheapest", page: "cooling-trap", at: "standards", src: "se-cp-lowenergy",
    text: "In low-income markets, the cheapest fans and air conditioners are often the least efficient, raising running costs and straining fragile grids; minimum energy performance standards address both at once, SEforALL notes.",
    terms: ["the cheapest fans and air conditioners are frequently the least efficient", "running up operating costs and straining fragile grids"] },
  { key: "seBills", page: "cooling-trap", at: "street", src: "se-cp-lowenergy",
    text: "Low-income families who are most exposed to heat can use as much electricity as higher-income families, or more, and are less able to afford it, the same review notes.",
    terms: ["consume quantities of electricity that are similar to or higher than those consumed by higher-income families"] },
  { key: "seDashboard", page: "cooling-trap", at: "street", src: "se-gca",
    text: "SEforALL's Global Cooling Access Dashboard estimates that 1.09 billion people, the rural and urban poor in 77 countries, were at high risk of lacking viable cooling in 2025, and that a further 2.43 billion face limited purchasing choices; these are its own estimates and risk groups.",
    terms: ["1.09B", "Rural and urban poor, likely to lack viable cooling", "2.43B", "limited purchasing choices"] },

  // ---- public finance: from allocation to delivery
  { key: "seFinanceReady", page: "public-finance", at: "flows", src: "se-prospectus",
    text: "Heat action plans often lack the financial detail needed to assess investment needs and raise money, SEforALL's investment prospectus guide notes; finance-ready does not have to mean commercially bankable, since some measures will rely on public budgets or grants and others on concessional or blended finance.",
    terms: ["often lack the financial detail required to assess investment needs", "Financing-ready does not necessarily mean commercially bankable", "some interventions will appropriately rely on public budgets or grants"] },
  { key: "seLifetime", page: "public-finance", at: "flows", src: "se-prospectus",
    text: "The guide, informed by work with county governments in Kenya, asks for running costs to be estimated each year over an asset's full life, including staff, utilities and maintenance such as repairing shading and replacing compressors.",
    terms: ["While informed by experience in Kenya", "These costs should be estimated annually and projected over the full asset lifetime", "repair of shading, compressor or unit replacement"] },

  { key: "seFinanceAhead", page: "public-finance", at: "flows", src: "se-cp-resilience",
    text: "SEforALL's mortality review argues for treating heat deaths not as a crisis but as a recurring and predictable risk, anticipated and financed in advance, with poverty alleviation, social safety nets and energy access as the structural base.",
    terms: ["a recurring and predictable risk that is anticipated and financed for in advance", "poverty alleviation, social safety nets and energy access as structural enablers"] },

  // ---- assessing a city's heat risk
  { key: "seMiscoded", page: "assessment", src: "se-cp-measure",
    text: "Because heat deaths are routinely recorded under other causes, such as cardiac arrest or kidney failure, the burden decision-makers see is a fraction of the true toll; SEforALL calls better measurement an intervention in itself.",
    terms: ["heat deaths are routinely miscoded", "Improving measurement is therefore itself an intervention"] },
  { key: "seDefinitions", page: "assessment", src: "se-cp-measure",
    text: "A scoping review SEforALL cites found 116 different definitions of extreme heat in use across 237 studies, and thresholds set on European or North American populations misrepresent risk when used elsewhere.",
    terms: ["237 studies found 116 different definitions of extreme heat", "routinely misrepresent risk when applied elsewhere"] },
  { key: "seCommunityCount", page: "assessment", src: "se-cp-measure",
    text: "In India, the Mahila Housing Trust has reported that networks of community health workers and local women's groups can identify and document heat-related illness and death where formal cause-of-death systems miss them.",
    terms: ["Mahila Housing Trust has reported", "networks of community health workers and local women"] },
  { key: "seVerbal", page: "assessment", src: "se-cp-measure",
    text: "Where deaths are not registered, verbal autopsy is not designed to capture heat; asking about time outdoors, sleep disruption, housing and hydration makes heat attribution more feasible.",
    terms: ["current instruments are not designed to capture heat as a contributing factor", "asking about time outdoors, sleep disruption, housing conditions and hydration"] },
  { key: "seSimpleIndex", page: "assessment", src: "se-cp-hva",
    text: "A simple, transparent heat vulnerability index built from a few strong indicators is often more useful than a complex model that cannot easily be updated, SEforALL's data story on low-income countries argues.",
    terms: ["a simple, transparent heat vulnerability index built from a small number of strong indicators is more actionable"] },
  { key: "seValidation", page: "assessment", src: "se-cp-hva",
    text: "Validation of heat vulnerability indices remains limited, largely by data; where indices have been tested against health outcomes, they generally correlate with heat-related illness and death.",
    terms: ["Validation of heat vulnerability indices remains limited", "they generally show correlations with heat-related illness and mortality"] },
  { key: "seFloor", page: "assessment", src: "se-cp-kills",
    text: "SEforALL's mortality review reads the heat death figures that exist as a floor, not a ceiling, of the true toll.",
    terms: ["should be understood as a floor, not a ceiling"] },

  // ---- rest without losing income
  { key: "seIncome", page: "rest", src: "se-cp-workers", kind: "report", evidence: "proposal",
    text: "SEforALL's data story on outdoor workers proposes social protection, such as financial support or income guarantees during heatwaves, to help workers manage lost earnings, and notes that data on outdoor workers is still lacking, especially in low-income countries.",
    terms: ["financial support or income guarantees during heatwaves", "data is still notably lacking especially in low-income countries"] },

  // ---- heat inside factories
  { key: "seDhaka", page: "factory", src: "se-threads", where: "Understand the heat",
    text: "In Dhaka, the temperature on upper garment factory floors often exceeds 30 °C and tops 35 °C on an average of 110 days a year, SEforALL's report on fashion, energy and women reports, citing a Bangladesh study.",
    terms: ["In Dhaka, the temperature in upper garment factory floors often exceeds 30°C", "topping 35°C on an average of 110 days a year"] },
];

const termsBySource = () => { const o = {}; for (const [k, v] of Object.entries(ABOUT)) (o[k] = o[k] || []).push(...v); LINES.forEach(l => (o[l.src] = o[l.src] || []).push(...l.terms)); for (const k in o) o[k] = [...new Set(o[k])]; return o; };
const line = key => LINES.find(l => l.key === key);
const on = page => LINES.filter(l => l.page === page);
const source = id => SOURCES.find(s => s.id === id);
module.exports = { SOURCES, ABOUT, LINES, termsBySource, line, on, source };
