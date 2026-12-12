// Common Shade: two system lenses in the Understand section, /understand/cooling-trap/ (how air conditioning markets,
// refrigerants and passive cooling work together) and /understand/food-and-agriculture/ (how heat moves from seed to
// farm to market to a household's budget). From two page drafts, two source lists and two research reports the owner
// shared on 6 December 2026 (research/2026-12/system-lenses/). One module holds the words the pages
// (tools/build-system-lenses.js), the vicious cycles page, the city pages, the solutions library and llms-full.txt
// share, so they never differ. Every line names the staged source it rests on and the exact terms verify-sources.yml has
// to find there (batch data/inbox/2026-12-system-lenses/, staged by research/2026-12/system-lenses/stage.js from
// termsBySource() below); a line whose terms were not all found is left out and named in the build output. A document on
// the lists already checked in an earlier batch keeps its id (ALIAS) and its terms. The page shape, the three kinds of
// document and the gate are the Fund lenses' (tools/fund-lenses-text.js). The site's own reading is labelled, proposals
// are labelled, nothing is ranked, no person is named, and nothing here is agronomic, medical, engineering or
// investment advice.
"use strict";
const G = require("./source-gate.js");
const F = require("./fund-lenses-text.js");
const SITE = F.SITE;

// a document on the owner's lists already checked in an earlier batch keeps that id (and only its staged terms count)
const ALIAS = {
  "cool-2020-iiphg-mht-ahmedabad-slums": "src-gl-l3-s13",
  "cool-2023-telangana-cool-roof": "pub-2023-telangana-cool-roof",
  "cool-2025-sg-nea-chiller-mees": "pub-2025-sg-nea-mees-chiller",
  "cool-2025-vn-ncap": "pub-2025-vn-ncap",
  "agri-2022-wb-india-cooling-investment": "hr-cooling",
  "agri-2025-cgap-sewa-nexus": "hn-cgap",
};
const id = s => ALIAS[s] || s;
// o.key names a line; a line read from the primary text carries o.over, the key of the line it replaces once its own terms
// are found (Phase 2 of briefs/new-pages-100x-prompt.md); until then the earlier line stays
const C = (text, terms, src, o = {}) => ({ text, terms, src: [].concat(src).map(id), key: o.key || null, over: o.over || null });
const R = (cells, text, terms, src, o) => Object.assign(C(text, terms, src, o), { cells });
const via = c => c.src.find(s => G.found(s, c.terms)) || "";
const ok = c => !!(c.terms.length && via(c));
function gate(list) {
  const gone = new Set(list.filter(c => c.over && ok(c)).map(c => c.over)), shown = [], held = [];
  list.forEach(c => { if (c.key && gone.has(c.key)) return; (ok(c) ? shown : held).push(c); });
  return { shown, held };
}

// Sustainable Energy for All's heat work (research/2026-12/seforall-heat/claims.js, batch 2026-12-seforall-heat):
// each line joins its table or section by `at` and shows only when its terms were found
const SE = require("../research/2026-12/seforall-heat/claims.js");
// and the five organisations' heat work (research/2026-12/five-orgs/claims.js, batch 2026-12-five-orgs-heat)
const FO = require("../research/2026-12/five-orgs/claims.js");
// and the second set of organisations (research/2026-12/heat-orgs-2/claims.js, batch 2026-12-heat-orgs-2)
const H2 = require("../research/2026-12/heat-orgs-2/claims.js");
// every organisation wave in order (tools/org-lines.js), so a later wave needs no change here
const OL = require("./org-lines.js");
const SE_AT = (page, at) => [...SE.on(page), ...OL.on(page)].filter(l => l.at === at).map(l => l.cells ? R(l.cells, l.text, l.terms, l.src) : C(l.text, l.terms, l.src));
const TIERS = {
  1: "Official document: a ministry, regulator or standards body, a national research institute, a central bank, a UN technical agency, or a company's audited report",
  2: "Multilateral or research-network report: a development bank, a UN programme, an intergovernmental centre or a CGIAR or international institute synthesis",
  3: "Independent research: a peer-reviewed study, a field evaluation, a university or a think tank",
};
const TIER_SHORT = F.TIER_SHORT;
const READ = {
  h: "How to read these pages",
  body: "Each line rests on one document, named beside it with its kind: official documents, multilateral or research-network reports, and independent research. A figure stays in the document's own frame: a projection is not a measurement, a trial is not a programme, and a company's own figure is marked as its own. A line appears only where the document's own words were found. A document that does not mention heat does not show how an institution weighs heat.",
  advice: "These pages read published documents for understanding. They are not agronomic, veterinary, engineering, medical or investment advice: a variety, a coating or a cooling system that worked in one place may not suit another, and local advice comes first.",
};

// ---------- /understand/cooling-trap/ ----------
const CT = {
  slug: "understand/cooling-trap", short: "The cooling trap", tag: "Cooling",
  title: "The cooling trap: air conditioners, refrigerants and passive cooling across South and Southeast Asia",
  lede: "An air conditioner cools one room and pushes its heat into the street outside, while most households in the region have none. Read in their own checked words, efficiency standards, utility orders, market audits and field trials show how cooling markets, refrigerants, power grids and building materials work together, and why passive and low-energy cooling reach the many people an air conditioner does not.",
  desc: "How air conditioning markets, efficiency standards, refrigerants, power grids and passive cooling interact across South and Southeast Asia, line by line in the documents' own checked words, with three tiers of cooling, Common Shade's reading of who the market leaves out, labelled proposals, open questions and every document with its check.",
};
CT.TABLE = { id: "tiers", h: "Three tiers of cooling", lede: "Cooling comes in three tiers: the building itself, low-energy active cooling, and high-energy active cooling. Each row is one document and what it shows about a tier. A tier is a way of sorting, not a ranking.",
  go: [["/solutions/#passive_cool_roof_coating", "Solar-reflective roof coatings"], ["/solutions/#passive_roof_bulk_insulation", "Roof insulation"], ["/solutions/#active_bldc_ceiling_fan", "Efficient ceiling fans"], ["/solutions/#active_direct_evaporative_cooler", "Evaporative coolers"], ["/solutions/#active_efficient_inverter_room_ac", "Efficient room air conditioners"], ["/solutions/#system_district_cooling", "District cooling"]],
  cols: ["Tier", "What it includes", "What the document shows"], rows: [
  R(["Passive envelope", "Cool roofs, insulation, shade, ventilation"], "Passive measures account for about 10 percent of the market for cooling solutions in developing economies, according to the World Bank and IFC.",
    ["10 percent of the market for cooling solutions"], "cool-2024-wb-ifc-cooler-finance"),
  R(["Passive envelope", "Roof trials in informal settlements"], "In a field study in Ahmedabad's informal settlements, a translucent Airlite ventilation roof made homes hotter than plain tin and asbestos roofs, while an insulated modular roof kept them cooler: what works depends on the roof it goes on.",
    ["Airlite"], "cool-2020-iiphg-mht-ahmedabad-slums"),
  R(["Low-energy active", "Efficient fans, coolers, higher thermostat settings"], "Delhi's electricity regulator approved a rebate scheme for 5-star air conditioners and BLDC fans, estimating savings of 815 kWh a year for each air conditioner and 141 kWh a year for each fan.",
    ["815 kWh/year for every BEE 5 Star rated Air Conditioner", "141 kWh/year for every BLDC Fan"], "cool-2025-derc-tpddl-dsm"),
  R(["Low-energy active", "Bulk procurement of efficient appliances"], "EESL reports 23.59 lakh energy-efficient fans distributed under its UJALA programme, beside 3,146 air conditioners sold under its super-efficient air conditioner programme.",
    ["23.59 lakh Energy efficient fans distributed", "3,146 nos. ACs sold"], "cool-2026-eesl-corporate-presentation"),
  ...SE_AT("cooling-trap", "TABLE"),
  R(["High-energy active", "Room air conditioners, chillers, district cooling"], "Room air conditioners have been estimated to account for 40-60% of peak electricity load during the hottest hours, India's district cooling roadmap notes.",
    ["40-60% of peak electricity load during the hottest hours"], "cool-2025-bee-dcs-roadmap"),
  R(["High-energy active", "Who owns an air conditioner"], "Only 8 percent of Indian households own air-conditioning units, the World Bank's 2022 report on India's cooling sector notes.",
    ["only 8 percent of Indian households own air-conditioning units"], "agri-2022-wb-india-cooling-investment"),
  R(["High-energy active", "What is sold"], "In 2021, 6.2 million low-efficiency room air conditioners were sold across six Southeast Asian markets, 74% of total sales; in Indonesia, low-efficiency units were 97% of the market.",
    ["6.2 million low efficiency RACs sold", "74% of total sales", "97% of Indonesia"], "cool-2023-unep-clasp-sea-dumping"),
] };
CT.SECTIONS = [
  { id: "street", h: "Heat pushed into the street and the night", lede: "Cooling demand peaks after sunset, when solar output has stopped and people most need to sleep.", list: [
    C("Nighttime temperatures in some dense Bangkok neighbourhoods reach up to 6°C higher than in outlying green rural areas, the World Bank finds.",
      ["reaching up to 6°C higher than in outlying green rural areas"], "cool-2025-wb-cooler-bangkok"),
    C("India's electricity demand passed 270 GW in May 2026, with demand growing at night as cooling use rises, the IEA reports.",
      ["270 GW"], "cool-2026-iea-india-night-cooling"),
    C("Even after solar hours, India's demand stayed high into the evening, with loads between 9 and 11 pm nearing 227 GW, and the grid remains heavily dependent on coal to meet the evening peak, IEEFA finds.",
      ["9–11PM loads nearing 227GW", "heavily dependent on coal to meet the evening peak"], "cool-2025-ieefa-india-peak-power"),
    C("Without policy intervention, demand driven by air conditioners could reach 120 GW by 2030, and power shortages are expected as early as 2028, UC Berkeley's India Energy and Climate Center warns.",
      ["AC-driven peak demand could reach 120 GW by 2030", "power shortages are expected as early as 2028"], "cool-2026-iecc-berkeley-india-ac", { key: "iecc" }),
    C("Without policy intervention, demand driven by air conditioners could reach 120 GW by 2030 and 180 GW by 2035, and even with every generation and storage project now under construction online, power shortages are expected as early as 2028, a May 2026 working paper from UC Berkeley's India Energy and Climate Center estimates.",
      ["AC-driven peak demand could reach 120 GW by 2030 and 180 GW by 2035", "Even with all under-construction generation and storage projects online, power shortages are expected as early as 2028"], "nx-iecc-ac-paper", { over: "iecc" }),
    C("India's Cooling Action Plan projects nationwide cooling demand to grow around 8 times by 2037-38 from its 2017-18 baseline.",
      ["projected to grow around 8 times by 2037-38"], "cool-2019-moefcc-icap"),
    C("Worldwide, installed cooling capacity could more than triple to 68 TW by 2050; a passive-first pathway would cut projected emissions by 64 per cent and bring US$17 trillion in electricity savings, UNEP's Global Cooling Watch estimates.",
      ["68 TW by 2050", "cutting projected emissions by 64 per cent", "US$17 trillion in electricity savings"], "cool-2025-unep-global-cooling-watch"),
    ...SE_AT("cooling-trap", "street"),
  ] },
  { id: "standards", h: "Standards, refrigerants and servicing", lede: "Efficiency is set by standards, decided at the shop counter and kept or lost in servicing.", list: [
    C("By 2030, India's new air conditioner efficiency standards could reduce peak electricity load by 8–10 GW, CLASP estimates.",
      ["peak electricity load by 8–10 GW"], "cool-2025-clasp-india-iseer-2026"),
    C("The ASEAN regional roadmap set a target equivalent to 6.09 Wh/Wh CSPF by 2025, and models meeting it are already available, with more than 400 qualifying models in several segments, the ASEAN Centre for Energy finds.",
      ["set a target equivalent to 6.09 Wh/Wh CSPF by 2025", "more than 400 qualifying models in several segments"], "cool-2026-ace-asean-gpp-rac"),
    C("Electricity demand from room air conditioners in ASEAN is projected to grow from 193 TWh in 2025 to 304 TWh in 2040.",
      ["from 193 TWh in 2025 to 304 TWh in 2040"], "cool-2026-ace-asean-gpp-rac"),
    C("Viet Nam's cooling sector consumed energy representing 25.2% of the country's total generated and purchased power, its National Cooling Action Plan records.",
      ["representing 25.2% of Vietnam"], "cool-2025-vn-ncap"),
    C("Thailand subsidised 70% of equipment and installation costs to replace cooling equipment in 284 hospitals.",
      ["Subsidize 70% for equipment and installation cost", "284 hospitals"], "cool-2024-th-dede-meps"),
    C("India's Eco-Niwas Samhita 2024 is the Energy Conservation and Sustainable Building Code for residential buildings, linked to the country's net zero pathways for buildings.",
      ["The Eco-Niwas Samhita 2024, also known as Energy Conservation and Sustainable Building Code"], "cool-2026-niti-buildings-netzero"),
    C("India's demand for skilled air conditioner technicians will rise from 0.37 million in 2022-23 to around 2 million by 2036-37, as the stock of room air conditioners grows to around 345 million, CEEW estimates.",
      ["rise from 0.37 million in 2022-23 to around 2 million", "around 345 million and 956 million"], "cool-2025-ceew-ac-technician-skilling"),
    ...SE_AT("cooling-trap", "standards"),
  ] },
  { id: "markets", h: "Where money in cooling goes", lede: "Most private money in cooling follows air conditioners and large buildings; passive cooling and shared systems are smaller markets.", list: [
    C("Voltas, an Indian air conditioner maker, reported consolidated revenue from operations of ₹15,413 crores in 2024-25, according to its annual report.",
      ["15,413 crores"], "cool-2025-voltas-annual-report"),
    C("District cooling at GIFT City, Gandhinagar, has a planned capacity of 180,000 TR, which India's district cooling roadmap cites as a proof of concept; planned capacity is not capacity in use.",
      ["planned capacity of 180,000 TR"], "cool-2025-bee-dcs-roadmap"),
    ...SE_AT("cooling-trap", "markets"),
  ] },
];
CT.READING = [
  ["An air conditioner protects one room and moves its heat outside. Where most households have none, the people who carry the extra street heat and the hotter nights are the ones least able to escape them.", [["/loops/#cooling", "The cooling trap, as a vicious cycle"], ["/who-is-at-risk/", "Who heat hits hardest"]]],
  ["Rated efficiency is decided at the shop counter and kept or lost in servicing. Buyers paying cash upfront, and technicians paid by the call, decide how much of a standard reaches the grid.", [["/cooling-investment-india/", "Cooling India, read for action"], ["/heat-economy/businesses/", "Businesses offering protection from heat"]]],
  ["Passive cooling depends on the roof it goes on: a coating that helps on concrete may do little on thin tin, and a skylight can make a room hotter. Field trials where people live matter more than laboratory figures.", [["/solutions/", "Solutions library"], ["/home-is-also-the-workplace/", "When home is also the workplace"]]],
  ["The evening peak ties cooling to the power system and to sleep: a hot night is when solar has stopped, when bills climb and when bodies need to recover.", [["/heat-health-risks/", "How heat harms health"], ["/fund/private-capital/", "Private capital and markets"]]],
];
CT.PROPOSALS = [
  "Repayment for efficient fans and air conditioners through the electricity bill, so tenants and households without savings are not shut out by the upfront price.",
  "Efficiency standards announced years ahead, with tests at the higher outdoor temperatures the region now reaches, and efficiency filters in public procurement.",
  "Cool roof rules for public housing, schools and clinics, with checks of how a roof's reflectance holds after monsoons and recoating planned and funded, for example through women's collectives.",
];
CT.QUESTIONS = [
  { id: "q-cool-roof-ageing", loop: "cooling", q: "How well do cool roofs keep their reflectance after two or more monsoons in South and Southeast Asia?", have: "Laboratory ratings and short field trials; studies of how coatings age come mostly from other climates.", could: "Measure the same roofs' reflectance and indoor temperatures over several monsoon seasons, on tin, asbestos and concrete.", scale: "Two or three cities, three seasons" },
  { id: "q-cool-dealer-margins", loop: "cooling", q: "What do sellers earn on lower-efficiency air conditioners compared with higher-efficiency ones, and how does that shape what buyers are offered?", have: "Market sales data by efficiency; dealer margins and commissions are not published.", could: "Survey retail margins and what buyers are shown, by efficiency level, in a few markets.", scale: "Two countries, one season" },
  { id: "q-cool-refrigerant-leaks", loop: "cooling", q: "How much refrigerant escapes from air conditioners during informal servicing?", have: "Estimates from technician surveys and modelled leak rates, not field measurement.", could: "Measure refrigerant loss at servicing visits, with technicians, across formal and informal servicing.", scale: "One country, a sample of servicing visits" },
];

// ---------- /understand/food-and-agriculture/ ----------
const FA = {
  slug: "understand/food-and-agriculture", short: "Food, seeds and cold chains", tag: "Food",
  title: "From seed to plate: extreme heat across South and Southeast Asia's food system",
  lede: "Heat reaches a city's plate long before the city's own heatwave: in a wheat field in March, a dairy shed at night, a fish pond short of oxygen, a packhouse that was never built. Read in their own checked words, agricultural research, central bank studies, market records and field evaluations show how heat moves from seed to farm to market to a household's budget, and where that chain has been broken.",
  desc: "How extreme heat moves through South and Southeast Asia's food system, from seeds, crops, livestock and fish ponds to cold chains, farm debt, food prices and city households, line by line in the documents' own checked words, with Common Shade's reading, labelled proposals, open questions and every document with its check.",
};
FA.TABLE = { id: "parts", h: "The food system, from field to market", lede: "Each row is one document and what it shows about one part of the food system. Parts are listed from field to market; none is compared with another.",
  go: [["/solutions/#passive_livestock_shade_structures", "Shade shelters for livestock"], ["/solutions/#passive_mobile_farmworker_shade", "Shaded rest for farm workers"], ["/solutions/#passive_crop_shade_nets", "Shade nets for crops"], ["/solutions/#passive_organic_soil_mulch", "Mulch for cooler root zones"], ["/solutions/#passive_crop_agroforestry", "Shade-tree agroforestry"], ["/living-knowledge/", "Local practices for heat"]],
  cols: ["Part", "Where heat bites", "What the document shows"], rows: [
  R(["Wheat", "Heat at grain filling, in spring"], "Mid-March 2022 heat cut India's wheat yields by 10-15 percent, the US Department of Agriculture reported, and on 13 May 2022 the Indian government announced a ban on wheat exports.",
    ["Yields are 10-15 percent down", "announced a ban on wheat exports"], "agri-2022-usda-fas-india-wheat"),
  R(["Wheat", "Late sowing"], "In India's North-Western Plains, late-sown wheat was likely most affected in 2022 even though many varieties carry heat tolerance, CIMMYT notes.",
    ["the area of late-sown wheat is likely to have been most affected even though many varieties carry heat tolerance"], "agri-2022-cimmyt-wheat-vs-heat"),
  R(["Wheat", "Practices that held yields"], "In Bathinda and Faridkot, Punjab, resilient technologies such as timely sowing with a Happy Seeder could produce wheat yields up to 91-97% of the normal year under the 2022 heat, ICAR-CRIDA reports.",
    ["91-97% of the normal year", "Timely sowing with happy seeder"], "agri-2022-icar-crida-heatwave"),
  R(["Rice", "Heat at flowering"], "IRRI's heat-tolerant hybrid IR173374H recorded a 60% increase in grain yield per plant compared with Nagina 22, a known heat-tolerant variety, in its trials.",
    ["IR173374H, recorded a 60% increase in grain yield per plant"], "agri-2026-irri-hybrid-rice"),
  R(["Rice", "Planting dates in an El Niño year"], "FAO's satellite monitoring identified Cambodia as at high risk of severe drought in the 2026 El Niño, and its planting advisories reached over 4 000 farmers.",
    ["identified Cambodia as being at high risk of severe drought", "over 4 000 farmers benefiting from these advisories"], "agri-2026-fao-cambodia-asis"),
  R(["Pulses", "Very hot days"], "ICRISAT developed ICPV 25444, a heat-tolerant pigeonpea that withstands temperatures of up to 45°C.",
    ["ICPV 25444, a heat-tolerant pigeonpea cultivar that withstands temperatures of up to 45°C"], "agri-2025-icrisat-dryland-crops"),
  R(["Dairy", "Hot, humid days"], "In Murrah buffaloes, average milk production, milk fat, protein and solids-not-fat all decreased significantly between seasons as the temperature-humidity index rose, a veterinary study finds.",
    ["average milk production, milk fat, protein and SNF decreased significantly"], "agri-2022-jvas-murrah-buffalo-thi"),
  R(["Dairy", "Practices that held milk"], "In the 2022 heatwave, milk yields fell by up to 15%, and resilient technologies helped achieve milk production of 95% of a normal year, ICAR-CRIDA reports.",
    ["reduction of milk yield up to 15%", "achieving milk production to the extent of 95% of the normal year"], "agri-2022-icar-crida-heatwave"),
  R(["Poultry", "Hot tin sheds"], "The 2022 heat caused a drop in egg production and higher broiler deaths in India, ICAR-CRIDA reports.",
    ["drop in egg production and increased broiler mortality"], "agri-2022-icar-crida-heatwave"),
  R(["Poultry", "Roof coatings"], "A North South University experiment in Bangladesh tested red rust-proof paint on corrugated-iron poultry shed roofs to control the temperature inside.",
    ["red rust-proof"], "agri-2024-nsu-poultry-roof-paint", { key: "nsu" }),
  R(["Poultry", "Roof coatings"], "An experiment in Bangladesh found that coating the corrugated-iron roof sheets of poultry sheds with red rust-proofing significantly reduced heat accumulation, and proposes the paint as a mitigation measure for poultry farms; it measured the sheets' surface temperatures, not the birds or the air inside a working shed.",
    ["Heat accumulation was significantly reduced by coating corrugated-iron sheets with red rust-proofing", "Painting the poultry sheds with red rust-proof paint could be a viable mitigation measure"], "nx-nsu-poultry-abstract", { over: "nsu" }),
  R(["Aquaculture", "Warm water, low oxygen"], "Advisories for fish farmers in Bangladesh include using aerators and adding groundwater to balance pH, dissolved oxygen and water temperature, a study of climate forecasts finds.",
    ["use of aerator, adding ground water"], "agri-2024-frontiers-bd-aquaculture"),
  R(["Aquaculture", "Who depends on fish"], "More than 40 million people in the Lower Mekong Basin depend on or work in fisheries, the Mekong River Commission notes.",
    ["more than 40 million people, are either dependent or engaged in fisheries"], "agri-2024-mrc-mekong-fisheries"),
  R(["Cold chains", "Food lost after harvest"], "India loses about Rs. 1.53 trillion (USD 18.5 billion) of food after harvest every year, a national survey cited by ICRIER estimates.",
    ["Rs. 1.53 trillion (USD 18.5 billion)"], "agri-2024-icrier-post-harvest-loss"),
  R(["Cold chains", "Packhouses near farms"], "India recorded 249 packhouses in 2015, the National Centre for Cold Chain Development notes, against far larger bulk storage built for a few crops.",
    ["which recorded 249 packhouses at that time"], "agri-2025-nccd-cold-chain-transition"),
] };
FA.SECTIONS = [
  { id: "farm", h: "What heat takes from farms", lede: "The losses are measured across whole farm systems, and they fall on the people who work them.", list: [
    C("The loss in global agricultural productivity attributable to heat stress since 1961 is estimated at 21 percent, equivalent to the elimination of seven years of productivity gains, FAO and WMO report.",
      ["heat stress since 1961 is estimated at 21 percent", "equivalent to the elimination of seven years of global productivity gains"], "agri-2026-fao-wmo-extreme-heat"),
    C("Crop losses from combined heatwaves and low rainfall were observed to be nearly triple, at 24.89 percent, FAO and WMO note.",
      ["nearly triple at 24.89 percent"], "agri-2026-fao-wmo-extreme-heat"),
    C("Agricultural workers were found to be 35 times more likely to die from occupational heat exposure than other workers.",
      ["(35 times) more likely to die from occupational heat exposure"], "agri-2026-fao-wmo-extreme-heat"),
    C("IIED surveyed 538 informal worker households in three Indian cities; nearly a fifth (18.7%) reported symptoms of acute kidney injury.",
      ["surveyed 538 informal worker households in three Indian cities", "Nearly a fifth (18.7%) reported such symptoms"], "agri-2026-iied-informal-wages-kidney", { key: "iied-aki" }),
    C("IIED's survey of 538 informal worker households across three heat-exposed cities, Agra, Ajmer and Delhi, found that 18.7% of workers reported symptoms consistent with acute kidney injury; a symptom survey, not a diagnosis.",
      ["survey of 538 informal worker households across three heat-exposed cities", "Agra, Ajmer and Delhi", "18.7% of workers reported symptoms consistent with AKI"], "nx-iied-too-hot", { over: "iied-aki" }),
    C("Extrapolated nationally, heat's cost in lost wages is estimated at US$78 billion, equivalent to 1.99% of India's GDP in 2024, IIED finds.",
      ["US$78 billion in lost wages", "equivalent to 1.99% of India"], "agri-2026-iied-informal-wages-kidney", { key: "iied-wages" }),
    C("Extrapolated nationally, heat exposure costs India's informal workforce 15.59 billion workdays and US$78.02 billion in lost wages each year, close to 2% of GDP, IIED estimates.",
      ["15.59 billion workdays and US$78.02 billion in lost wages each year", "close to 2% of GDP"], "nx-iied-too-hot", { over: "iied-wages" }),
    ...SE_AT("food-and-agriculture", "farm"),
  ] },
  { id: "seeds", h: "Seeds, and why a good variety is not enough", lede: "Heat-tolerant varieties exist; whether farmers grow them depends on water, markets, taste and the seed system.", list: [
    C("Farmers in Odisha choosing rice look for medium slender grains, good straw quality and fewer broken grains, and for taste, market demand and cooking time, a CGIAR study of varietal change finds.",
      ["Medium slender grains, good straw quality", "Taste, market demand, cooking time"], "agri-2025-cgiar-odisha-seeds"),
    C("ICRISAT's heat-tolerant, high-yielding chickpea ICCV 92944 has been released in India, Myanmar and Bangladesh, among others.",
      ["ICCV 92944 was released in India"], "agri-2025-icrisat-dryland-crops"),
  ] },
  { id: "cold", h: "Cold chains at the farm gate", lede: "Cooling near the farm decides whether a harvest is sold or spoiled, and who can afford it.",
    go: [["/solutions/#active_solar_community_cold_room", "Shared solar cold rooms"], ["/solutions/#passive_brick_evaporative_chamber", "Zero-energy brick chambers"], ["/solutions/#passive_clay_pot_produce", "Clay pot coolers"]], list: [
    C("Off-grid solar refrigerators larger than 400 litres cost about US$1,240–3,800, and some off-grid cold-chain technologies are still emerging and unproven in many markets, the World Bank's energy programme notes.",
      ["1,240–3,800", "still emerging and unproven in many markets"], "agri-2024-wb-esmap-offgrid-cooling"),
    C("Haryana adopted its first cold-chain development policy, and a proposed USD 320 million risk-sharing facility with SIDBI would support cold chains and packhouses, UNEP's Cool Coalition reports.",
      ["State of Haryana adopts its first ever cold-chain development policy", "Proposed risk-sharing financing facility (USD 320 million)"], "agri-2026-unep-india-cold-chain"),
    C("A net zero packhouse planned with the Mithila dairy union in Bihar is designed to handle 40 MT a day in two 8-hour shifts.",
      ["Mithila", "Designed to handle 40 MT/day in two 8-hour shifts"], "agri-2026-unep-india-cold-chain"),
    C("Solar cold rooms piloted with apple growers in Himachal Pradesh use thermal storage of at least 100 MJ, enough to precool a tonne of fruit from 30 to 10 °C, GIZ describes.",
      ["Minimum 100 MJ enough to precool 1MT from 30 to 10 °C"], "agri-2025-giz-hp-solar-cold-storage"),
  ] },
  { id: "prices", h: "From a hot field to a city's prices", lede: "Heat in farming areas reaches city budgets through food prices, and the effect lasts longer than many expect.", list: [
    C("A one-unit increase in temperature deviation adds 2.60 to the momentum of India's vegetable prices, against 0.07 for rainfall, an RBI Bulletin study estimates.",
      ["add 0.07 and 2.60, respectively, to the CPI-Vegetables momentum"], "agri-2025-rbi-vegetable-inflation"),
    C("Climate-related food price increases in India remain statistically significant for up to nine months, and temperature shocks produce a delayed but persistent rise in core inflation concentrated in urban markets, CETEx at LSE finds.",
      ["remain statistically significant for up to nine months", "persistent rise in core inflation that is concentrated in urban markets"], "agri-2026-cetex-india-food-inflation"),
    C("The same study suggests the RBI could explicitly incorporate climate resilience into its Priority Sector Lending framework.",
      ["incorporating climate resilience into its Priority Sector Lending framework"], "agri-2026-cetex-india-food-inflation"),
    C("Annual adaptation finance needs in Asia and the Pacific are estimated at between $102 billion and $431 billion, against about $34 billion of tracked adaptation finance committed in 2021–2022, ADB reports.",
      ["between $102 billion and $431 billion", "approximately $34 billion of tracked adaptation finance"], "agri-2024-adb-climate-report"),
  ] },
  { id: "insurance", h: "Insurance and claims", lede: "Crop insurance reaches many farmers, and its delays and data gaps are documented.", list: [
    C("In a field study of weather-based crop insurance in Maharashtra, farmers ranked delay in getting the claim amount (46.66%) among their main constraints, and 73.33% said they lacked trust in the insurance companies.",
      ["delay in getting claim amount (46.66%)", "farmers lacked credibility with the insurance companies (73.33%)"], "agri-2024-preethi-rwbcis-maharashtra"),
    C("Answering in Parliament in July 2026, the agriculture ministry listed Rs. 223.24 crore of PMFBY claims pending in Maharashtra, for crop damage caused by heavy rainfall, drought and hailstorms.",
      ["(Rs. in crore)", "223.24", "due to crop damage caused by heavy rainfall, drought, and hailstorms"], "agri-2026-lok-sabha-q25-pmfby"),
  ] },
];
FA.READING = [
  ["A city's heat plan usually stops at its boundary, but its food does not. The heat that raises vegetable prices in a city may have struck a farming district weeks earlier, and a plan for a city's own heat may miss what its households pay for food.", [["/loops/#farmdebt", "The farm-debt loop"], ["/cities/", "Cities"]]],
  ["A heat-tolerant seed is one part of a system: it needs water, a market that buys its grain, and a seed supply that reaches small farmers. Where those are missing, the variety stays in the trial plot.", [["/living-knowledge/", "Living Knowledge: local practices"], ["/solutions/", "Solutions library"]]],
  ["Livestock, poultry and fish are often in the care of women and smallholders, and losses there rarely appear in crop insurance or disaster counts.", [["/heat-health-and-equity/", "Heat, health and the ability to act"], ["/paying-when-heat-strikes/insurance/", "Heat insurance"]]],
  ["Cold storage built for a few bulk crops does not help a vegetable grower without a packhouse nearby. Who owns farm-gate cooling, and who keeps it running, decides who it serves.", [["/heat-economy/who-keeps-it-running/", "Who keeps it running"], ["/fund/banks-regulators/", "Banks, microfinance and regulators"]]],
];
FA.PROPOSALS = [
  "City heat plans that look out to the farming districts that feed the city: shaded markets, vendor cold storage and packhouses near farms, planned together.",
  "Heat-tolerant seeds offered with what makes them work: early sowing, residue mulching, weather advisories and buyers for the grain.",
  "Credit and guarantees aimed at farm-gate protection owned by producer groups: solar packhouses, refrigerated transport, shed cooling for dairy and poultry, and pond aeration.",
  "Layered protection that pairs local weather data with parametric cover, cash and links to clinics, beside regional grain reserves that soften price shocks across borders.",
];
FA.QUESTIONS = [
  { id: "q-rice-heat-adoption", loop: "farmdebt", q: "Are smallholders in Southeast Asia growing heat-tolerant rice, and what helps or holds back adoption?", have: "Breeding trials and variety releases; few records of what smallholders actually plant, or why.", could: "Follow variety use and the reasons behind it among smallholders over several seasons, beside seed supply and buyers.", scale: "Two or three countries, three seasons" },
];

// what each lens touches on the systems map (ids in data/core; names and summaries are read from there at build time)
CT.MAP = { cycles: ["cooling", "global", "energywater"], routes: ["nightpeak", "squeeze4"], levers: ["efficientac", "coolbydesign", "cleancool", "affordablecool"] };
FA.MAP = { cycles: ["coldgap", "farmdebt", "pumping"], routes: ["field", "squeeze4"], levers: ["heatseed", "farmgatecold", "animalcool", "farmcredit"] };
const MAP_WORDS = { h: "On the map", lede: "Where this lens meets the systems map: the cycles it feeds, the routes heat travels and the points where each can be interrupted. A cycle feeds itself; a route does not return to its start.",
  moving: "Moving now in this field", movingLede: "Developments on Signals that bear on this lens, newest first, with the furthest step each has evidence for. A finding is not a commitment, and a scheduled date is not delivery." };
const PAGES = [CT, FA];
const LINKS = [["/heat-and-security/", "Heat and security"], ["/fund/public-finance/", "Public finance and procurement"], ["/fund/private-capital/", "Private capital and markets"], ["/understand/#lenses", "Institutional and system lenses"]];
const LIMITS = [
  "This is a reading of published documents, not a survey of what farmers, firms or governments do. Much of what happens is not published.",
  "This collection is not exhaustive, and it is weighted to documents in English and to India. A line appears only where the document's own words were found.",
  "Figures stay in their source's frame: a trial is not a programme, a projection is not a measurement, a planned capacity is not capacity in use, and none is added to another or converted.",
  "Countries, companies, varieties and technologies are not compared or ranked, and no document is a measure of a country's preparedness.",
];

// where the two lenses meet the vicious cycles on the map, the Act pages and the cities (the same words everywhere)
const LOOP_READ = {
  cooling: [["/understand/cooling-trap/", "The cooling trap: markets, refrigerants and passive cooling"]],
  farmdebt: [["/understand/food-and-agriculture/", "From seed to plate: heat across the food system"]],
  squeeze: [["/understand/food-and-agriculture/#prices", "From a hot field to a city's prices"]],
  coldgap: [["/understand/food-and-agriculture/#cold", "Cold chains and storage: the food lens"]],
  energypoverty: [["/understand/cooling-trap/#markets", "Who can afford to run cooling: the cooling lens"]],
};
// the three cooling tiers, as the solutions library labels a cooling solution: an editorial sorting by the record's family
// (building envelope, ventilation and materials; fans and evaporative coolers; compressor and network cooling)
const TIER_LABELS = [
  ["passive", "Passive envelope", r => /^(building_envelope_roofs|Building envelope|ventilation_and_thermal_storage|materials)/.test(r.family || "")],
  ["low", "Low-energy active", r => /^(Fans and fan-assisted cooling|evaporative_air_cooling)$/.test(r.family || "")],
  ["high", "High-energy active", r => r.family === "vapour_compression_cooling" || /^(system_district_cooling|active_pv_powered_ac)$/.test(r.id || "")],
];
const tierOfSolution = rec => { const t = TIER_LABELS.find(([, , f]) => f(rec || {})); return t ? { id: t[0], label: t[1] } : null; };
const TIER_NOTE = "Cooling tier, as Common Shade sorts it from the record's own words (an editorial label). In Ahmedabad's informal settlements a translucent roof made homes hotter: a passive measure depends on the roof it goes on.";
// a foodshed line on city pages: the city's food comes from beyond its boundary
const FOODSHED = {
  cities: ["bangkok", "delhi", "dhaka", "singapore"],
  text: "Much of a city's food is grown, cooled and carried from beyond its boundary, so heat in farming districts and the markets and vendors between can reach households here through prices and supply.",
  link: ["/understand/food-and-agriculture/", "From seed to plate: heat across the food system"],
  route: ["/story/#route-squeeze4", "The household squeeze, on the map"],
};

const ALL = p => [...p.TABLE.rows, ...p.SECTIONS.flatMap(s => s.list)];
const EVERY = () => PAGES.flatMap(ALL);
function heldBack(p) { return gate(ALL(p)).held.map(c => `${c.src[0]}: ${c.terms.join(" + ")}`); }
// the terms each staged source has to hold: lines here, and the lines on the Fund lenses that cite these documents
// own: only this module's lines, with the nx- primary texts (research/2026-12/new-pages-100x/stage-systems.js)
function termsBySource(own) { const o = {}; [...EVERY(), ...(own ? [] : F.EVERY())].forEach(c => c.src.forEach(s => { if ((own ? /^nx-/ : /^(cool|agri)-/).test(s)) (o[s] = o[s] || []).push(...c.terms); })); return o; }

function md(p, site = SITE) {
  const sec = s => { const l = gate(s.list).shown; return l.length ? [`${s.h}:`, ...l.map(c => `- ${c.text}`)] : []; };
  const rows = gate(p.TABLE.rows).shown;
  return [`## ${p.title}`, `${site}/${p.slug}/`, p.lede, READ.advice,
    ...(rows.length ? [`${p.TABLE.h}:`, ...rows.map(c => `- ${c.cells.join(", ")}: ${c.text}`)] : []),
    ...p.SECTIONS.flatMap(sec),
    "What these documents do not yet see (Common Shade's reading, not the documents'):", ...p.READING.map(([t, l]) => `- ${t} See: ${l.map(([u, x]) => `${x} ${site}${u}`).join("; ")}`),
    "Proposals, not findings (options the documents point to, not tested here):", ...p.PROPOSALS.map(t => `- ${t}`),
    "Open questions (on the learning agenda):", ...p.QUESTIONS.map(q => `- ${q.q}`),
    "Limits:", ...LIMITS.map(t => `- ${t}`)].join("\n");
}

module.exports = { MAP_WORDS, PAGES, CT, FA, ALIAS, id, TIERS, TIER_SHORT, READ, LINKS, LIMITS, LOOP_READ, TIER_LABELS, tierOfSolution, TIER_NOTE, FOODSHED, ALL, EVERY, ok, via, gate, heldBack, termsBySource, md, SITE };
