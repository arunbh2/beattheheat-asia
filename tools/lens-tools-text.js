// Common Shade: the words for the remaining Phase 3 tools of briefs/new-pages-100x-prompt.md, one module shared by the
// pages (tools/build-lens-tools.js), the page script (lens-tool/lens-tool.js, through the data the build passes in) and
// llms-full.txt (md() below), so they never differ:
//   "Find heat in a budget" (/fund/public-finance/)
//   "Where heat enters a loan or an investment" (/fund/banks-regulators/ and /fund/private-capital/)
//   "Choose a cooling tier for a place" (/understand/cooling-trap/)
//   "Follow one crop from seed to plate" (/understand/food-and-agriculture/)
//   "What a continuity plan for people would add" (/heat-and-security/)
//   "Use this report in a meeting" (the six report pages)
// A reader makes one or two choices and gets Common Shade's suggestions, each resting on a line of the page that passed
// the source check. An item names its line by a short piece of that line's own words (`b`); the build finds the one line
// that holds it on the page (failing, with the words, when none or more than one does), follows a primary-text line that
// replaced it, and drops the item while the line is held. Items without suggestions (`q: null`) show the checked line
// itself. Nothing here is a score, a rating or a recommendation; readings and suggestions are labelled as Common Shade's.
"use strict";
const SITE = require("./site-origin.js").SITE;

// an item: its group, the choices it fits ({ dim: [values] }, absent = every choice), Common Shade's words (or null to
// show the line itself), the words of the line it rests on, and where Common Shade covers it
const I = (g, t, q, b, go = []) => ({ g, t: t || {}, q, b, go });
const ALL = null;

const NOT_FIN = "These are questions for reading documents, not financial, legal, regulatory, credit or investment advice. Nothing here is an offer, a rating or a recommendation to buy, lend, insure or budget.";
const NOT_COOL = "These are questions for a first conversation about a place, not engineering, health or purchasing advice. The tiers are Common Shade's editorial label, and nothing here recommends a product, a brand or a supplier.";
const NOT_FOOD = "These are questions for following heat through a food chain, not agronomic, veterinary or financial advice. A line from one place describes that place; check what holds where you are.";
const NOT_SEC = "Common Shade's reading, not the documents'. It reads published defence and security documents for what they plan, and suggests what a plan for people would add. Nothing here assesses any country, force or agency.";
const NOT_MEET = "The findings are the report's, in its own frame and with its limits. The questions are Common Shade's suggestions for a meeting. Nothing here is policy, legal, medical or investment advice.";

// the words every tool shares; each tool can replace any of them
const WORDS = {
  label: "Common Shade's suggestions, each resting on a checked line",
  why: "Why ask this", seen: "From the checked document", go: "Where Common Shade covers it",
  print: "Print", copy: "Copy as text", link: "Copy link", copied: "Copied.", linked: "Link copied.",
  how: "Your choice stays in this page's address only; nothing is sent anywhere. A line is shown only once its document was checked, so a missing item can return later.",
  noteLabel: "Not advice",
};

// ---------- Find heat in a budget (/fund/public-finance/) ----------
const LEVEL = [["national", "A national budget"], ["state", "A state or provincial budget"], ["city", "A city budget"]];
const BUDGET = {
  page: "fund/public-finance", id: "find-heat", h: "Find heat in a budget",
  lede: "Choose the budget you are reading. Each suggestion names a place in a budget where heat can sit, and the checked line that shows why it is worth looking there.",
  nojs: "With JavaScript on, this section lets you choose a budget and see where heat can sit in it. Without it, every line it rests on is listed in the sections below.",
  dims: [{ name: "level", label: "The budget you are reading", ph: "Choose a budget", opts: LEVEL }],
  empty: "Choose a budget to see where heat can sit in it.",
  note: NOT_FIN, noteLabel: "Not advice",
  groups: [["disaster", "Disaster and relief funds"], ["lines", "Health, labour and social protection lines"], ["power", "Power, cooling and buildings"], ["buying", "What gets bought, and how"], ["spent", "From allocation to spending"]],
  items: [
    I("disaster", { level: ["national", "state"] }, "Is heat named in the list of disasters the relief and mitigation funds can pay for, or only inside a wider category?", "Recommends adding heatwaves and lightning", [["/paying-when-heat-strikes/", "Paying when heat strikes"]]),
    I("disaster", { level: ["state", "city"] }, "Does the mitigation fund list heat projects as eligible, and has any been sanctioned in this budget?", "heat wave mitigation projects are eligible", [["/plan/", "Plan a response"]]),
    I("disaster", { level: ["national", "state"] }, "How much of the mitigation fund allocated in the last period was spent, and on what?", "23.8%", [["/heat-economy/who-keeps-it-running/", "Who keeps it running"]]),
    I("lines", ALL, "Is there a line, scheme or tag that carries heat by name, or does heat sit inside wider climate or disaster lines?", "no dedicated national budget framework", [["/heat-economy/where-costs-land/", "Where heat's costs land"]]),
    I("lines", { level: ["national"] }, "Does the climate budget report name heat as a budget line, or only among the health impacts it describes?", "BDT 41,208.97 crore", []),
    I("lines", { level: ["city"] }, "Does the city's climate budget name urban heat, and which capital works does it count against it?", "urban heat is named among the city's five key", [["/cities/", "City pages"]]),
    I("lines", { level: ["state", "city"] }, "Does local climate budget tagging give heat its own tag, so heat spending can be found?", "local climate budget tagging", []),
    I("lines", ALL, "Do labour or health lines pay for rescheduled work, water and rest during heat advisories?", "nationwide heatwave advisory for workers", [["/rest-without-losing-income/", "Rest without losing income"]]),
    I("lines", ALL, "Does any line reach the earnings informal workers lose in a heatwave?", "earnings fall about 40 percent", [["/social-protection/", "Who could help a household through a hot season"]]),
    I("power", { level: ["national"] }, "Is cooling's share of power demand visible in the energy budget or a national cooling plan?", "71.38 TWh", [["/understand/cooling-trap/", "The cooling trap"]]),
    I("power", ALL, "Do public building and housing budgets carry efficiency or cooling standards, and is the result reported?", "72% improvement in energy efficiency", [["/cooling-options/", "Cooling options compared"]]),
    I("buying", { level: ["state", "city"] }, "When the government buys cooling for its own buildings, what contract form, length and demand target does it use?", "32-year public-private concession", [["/understand/cooling-trap/", "The cooling trap"]]),
    I("buying", { level: ["national", "state"] }, "Do public housing schemes buy efficient appliances or cooler roofs with the house?", "E-NIRMAN", [["/solutions/", "Solutions library"]]),
    I("buying", ALL, "Do household support programmes cover efficient fans or appliances, and who is eligible?", "Climate Friendly Households Programme", []),
    I("spent", ALL, "How long do funded projects take between approval and delivery, and how many are extended?", "21 of 51", []),
    I("spent", { level: ["national", "state"] }, "Where is relief spending booked in the accounts, so heat relief can be traced?", "major head 2245", []),
    I("spent", ALL, "Does any review count what an early warning returns against what it costs?", "benefit-cost ratio of 50:1", [["/a-livable-future/", "A Livable Future, read for action"]]),
  ],
};

// ---------- Where heat enters a loan or an investment (/fund/banks-regulators/, /fund/private-capital/) ----------
const ROLE_FIN = [["supervisor", "A supervisor or regulator"], ["lender", "A bank or lender"], ["mfi", "A microfinance lender"], ["insurer", "An insurer"], ["investor", "An investor or fund"]];
const LOAN = {
  page: ["fund/banks-regulators", "fund/private-capital"], id: "where-heat-enters", h: "Where heat enters a loan or an investment",
  lede: "Choose who you are. Each suggestion names a place where heat can enter a loan, a cover or an investment, and the checked line that shows it.",
  nojs: "With JavaScript on, this section lets you choose who you are and see where heat can enter a loan or an investment. Without it, every line it rests on is listed on this page and its sister page.",
  dims: [{ name: "role", label: "Who you are", ph: "Choose who you are", opts: ROLE_FIN }],
  empty: "Choose who you are to see where heat can enter.",
  note: NOT_FIN, noteLabel: "Not advice",
  groups: [["tests", "Stress tests and disclosure"], ["income", "The borrower's income and repayment"], ["assets", "Assets, property and collateral"], ["prices", "Prices and the wider economy"], ["cover", "Cover and products already working"], ["where", "Where capital is moving"]],
  items: [
    I("tests", { role: ["supervisor", "lender"] }, "Which hazards does the climate stress test use: is heat in the scenario, or only flood and cyclone?", "the hazards chosen for the banks' exercise", [["/fund/banks-regulators/", "Banks, microfinance and regulators"]]),
    I("tests", { role: ["supervisor", "lender"] }, "Does the method ask how heat changes borrowers' ability to repay and the value of collateral?", "repayment ability", []),
    I("tests", { role: ["supervisor"] }, "Which chronic and acute events does a bank choose to disclose, and is heat among them?", "chronic and acute events", []),
    I("tests", { role: ["lender", "investor"] }, "Does the bank's own disclosure name heat among acute physical risks, and say what it does to borrowers?", "UOB's 2024 sustainability report", []),
    I("income", { role: ["lender", "mfi"] }, "How much of the portfolio sits in farming and outdoor work, where heat cuts income?", "60% of India's", [["/understand/food-and-agriculture/", "From seed to plate"]]),
    I("income", { role: ["mfi"] }, "Does the collection record show the heat months, told apart from other pressures?", "collection efficiency", []),
    I("income", { role: ["mfi", "lender"] }, "Is heat a named hazard in credit appraisal, and what changes for a borrower when it is?", "13 key climate hazards", []),
    I("income", { role: ["investor"] }, "Do supplier factories measure what heat costs in working time?", "4.1% loss in working-time productivity", [["/factory-heat/", "Heat from field to factory"]]),
    I("assets", { role: ["investor", "lender"] }, "How much of the portfolio's real assets will be exposed to extreme heat by mid-century?", "89% of the index's assets", []),
    I("assets", { role: ["investor", "lender"] }, "How much of an asset's power goes to cooling, and how efficiently does it run?", "400,000 refrigeration tons", [["/understand/cooling-trap/", "The cooling trap"]]),
    I("prices", { role: ["supervisor"] }, "Does the inflation outlook read temperature shocks in food prices, and how long they last?", "2.60 to the momentum", [["/understand/food-and-agriculture/#prices", "From a hot field to a city's prices"]]),
    I("prices", { role: ["supervisor", "lender"] }, "Could lending rules direct credit to resilience against heat, and on what terms?", "Priority Sector Lending framework", []),
    I("cover", { role: ["insurer"] }, "Do the rules for parametric cover allow temperature and humidity triggers, with a fallback when the data fail?", "temperature and relative humidity", [["/paying-when-heat-strikes/insurance/", "Heat insurance and financial protection"]]),
    I("cover", { role: ["insurer", "mfi"] }, "Who is covered, how often did the cover pay, and what did members earn from it?", "21,000 members", [["/paying-when-heat-strikes/insurance/products/", "Products, version by version"]]),
    I("cover", { role: ["insurer"] }, "Does the rural coverage obligation reach the places where heat falls hardest?", "25,000 gram panchayats", []),
    I("cover", { role: ["mfi", "lender"] }, "Do housing loans pay for cooler roofs for the families who live under them?", "Mahila Housing Trust", [["/solutions/", "Solutions library"]]),
    I("where", { role: ["investor"] }, "Is the money reaching shared cooling and cold chains, or only room air conditioners?", "district cooling company", []),
    I("where", { role: ["investor"] }, "Are guarantees or blended finance bringing adaptation money in, and for whom?", "For every $1 of guarantees", []),
    I("where", { role: ["investor", "lender"] }, "For farm and rural cooling, has the technology been shown to work in this market?", "emerging and unproven in many markets", []),
  ],
};

// ---------- Choose a cooling tier for a place (/understand/cooling-trap/) ----------
const COOL = {
  page: "understand/cooling-trap", id: "choose-tier", h: "Choose a cooling tier for a place",
  lede: "Choose a place and how reliable its power is. The three tiers come back in the order the cooling trap reads them, passive first, each with questions to ask before anything is bought.",
  nojs: "With JavaScript on, this section lets you choose a place and see questions for each cooling tier. Without it, the tiers and every line they rest on are in the table below.",
  dims: [{ name: "place", label: "The place", ph: "Choose a place", opts: [["informal", "A home in an informal settlement"], ["home", "Another home"], ["work", "A workplace: factory, shop or workshop"], ["public", "A public building: school, clinic or hospital"]] },
    { name: "power", label: "Its power", ph: null, opts: [["steady", "Power is mostly steady"], ["cuts", "Power cuts are common"]] }],
  empty: "Choose a place to see the questions for each tier.",
  note: NOT_COOL, noteLabel: "Not advice",
  groups: [["passive", "Passive envelope: roofs, shade, ventilation"], ["low", "Low-energy active: fans, coolers, settings"], ["high", "High-energy active: air conditioners, chillers, shared cooling"], ["any", "Whatever the tier"]],
  items: [
    I("passive", ALL, "Which passive measures does the building already have, and which are missing?", "about 10 percent of the market", [["/solutions/", "Solutions library, cooling tiers"]]),
    I("passive", { place: ["informal", "home"] }, "Has a roof material been tried in a similar setting? A material can make a home hotter.", "made homes hotter than plain tin", [["/cooling-options/", "Cooling options compared"]]),
    I("passive", { place: ["informal", "home"] }, "Does the residential building code set passive design, and is it applied here?", "Eco-Niwas Samhita", []),
    I("low", ALL, "Are efficient fans part of the plan, and is a bulk or rebate programme available?", "23.59 lakh", []),
    I("low", { place: ["home", "work"], power: ["steady"] }, "Is there a rebate for efficient fans and air conditioners in this area?", "rebate scheme for 5-star air conditioners", []),
    I("low", { power: ["cuts"] }, "With frequent cuts, which measures keep working when the power is off, and when in the evening is the grid most stretched?", "227 GW", [["/heat-economy/who-keeps-it-running/", "Who keeps it running"]]),
    I("high", { place: ["informal", "home"] }, "Who in the household could use an air conditioner, and who pays to run it?", "Only 8 percent of Indian households", [["/heat-economy/work-it-through/", "Work it through, on your own figures"]]),
    I("high", { place: ["home", "work"] }, "If an air conditioner is bought, is it a high-efficiency model? Low-efficiency units still lead sales in parts of the region.", "6.2 million low-efficiency", []),
    I("high", { place: ["public"] }, "For a hospital or clinic, is support available to replace old cooling equipment?", "284 hospitals", []),
    I("high", { place: ["work", "public"] }, "Could shared or district cooling serve a cluster of buildings nearby?", "180,000 TR", []),
    I("high", ALL, "Who services the equipment, and is a trained technician within reach?", "skilled air conditioner technicians", []),
    I("any", ALL, "What will more air conditioning do to the street and the night outside?", "Nighttime temperatures in some dense Bangkok", [["/heat-health-risks/", "How heat harms health, read for action"]]),
    I("any", ALL, "What does the local efficiency standard say a good unit looks like?", "8–10 GW", []),
  ],
};

// ---------- Follow one crop from seed to plate (/understand/food-and-agriculture/) ----------
const FOOD = {
  page: "understand/food-and-agriculture", id: "follow-a-crop", h: "Follow one crop from seed to plate",
  lede: "Choose a food. Its path comes back stage by stage, from seed to market, with the checked lines for that food and a question at each stage.",
  nojs: "With JavaScript on, this section lets you choose a food and follow it stage by stage. Without it, every line is in the table and sections below.",
  dims: [{ name: "food", label: "The food", ph: "Choose a food", opts: [["wheat", "Wheat"], ["rice", "Rice"], ["pulses", "Pulses"], ["dairy", "Milk"], ["poultry", "Eggs and chicken"], ["fish", "Fish"]] }],
  empty: "Choose a food to follow it from seed to plate.",
  note: NOT_FOOD, noteLabel: "Not advice",
  groups: [["seed", "Seed and breed"], ["field", "In the field, the shed or the pond"], ["work", "The people who do the work"], ["store", "After harvest: storage and cold chains"], ["market", "Market and prices"], ["cover", "Insurance and claims"]],
  more: [["/story/#loop-coldgap", "The storage gap, a cycle on the map"], ["/story/#route-field", "From the field, a route on the map"], ["/actions/#heatseed", "Heat-tolerant seed"], ["/actions/#farmgatecold", "Cold storage at the farm gate"]],
  items: [
    I("seed", { food: ["wheat"] }, "Is the variety sown on time, and does it carry heat tolerance?", "late-sown wheat was likely most affected"),
    I("seed", { food: ["rice"] }, "Which heat-tolerant varieties are in trials or released here?", "IR173374H"),
    I("seed", { food: ["rice"] }, "Does a new variety also meet what farmers look for: grain, straw, taste and market?", "medium slender grains"),
    I("seed", { food: ["pulses"] }, "Which heat-tolerant pigeonpea or chickpea varieties reach farmers here?", "ICPV 25444"),
    I("seed", { food: ["pulses"] }, null, "ICCV 92944"),
    I("field", { food: ["wheat"] }, "When does heat arrive against the crop's grain filling?", "Mid-March 2022 heat"),
    I("field", { food: ["wheat"] }, null, "Happy Seeder"),
    I("field", { food: ["rice"] }, "Do planting advisories reach farmers before a hot, dry season?", "planting advisories reached"),
    I("field", { food: ["dairy"] }, "How does milk change on hot, humid days, and which practices held it?", "Murrah buffaloes"),
    I("field", { food: ["dairy"] }, null, "milk yields fell by up to 15%"),
    I("field", { food: ["poultry"] }, "How hot do the sheds get, and what would cool the roof?", "drop in egg production"),
    I("field", { food: ["poultry"] }, null, "red rust-proofing"),
    I("field", { food: ["fish"] }, "What keeps oxygen and water temperature in balance on the hottest days?", "aerators"),
    I("work", ALL, "Who works in the heat at this stage, and what water, shade and rest do they have?", "35 times more likely", [["/act/workplace-heat-law/", "Workplace heat law in Asia"]]),
    I("work", ALL, null, "15.59 billion workdays"),
    I("store", { food: ["wheat", "rice", "pulses"] }, "How much is lost after harvest, and is there storage near the farm?", "Rs. 1.53 trillion"),
    I("store", { food: ["wheat", "rice", "pulses"] }, null, "249 packhouses"),
    I("store", { food: ["dairy"] }, "How far is the nearest chilling or packhouse, and how much can it take in a day?", "Mithila dairy union"),
    I("store", { food: ["dairy", "poultry", "fish"] }, "What would off-grid cold storage cost here, and has it been shown to work in this market?", "US$1,240–3,800"),
    I("store", ALL, "Does the state have a cold-chain policy, and does it reach small farms?", "Haryana adopted its first cold-chain development policy"),
    I("market", ALL, "Is the price of this food read against temperature? The study cited here reads vegetable prices.", "2.60 to the momentum", [["/fund/banks-regulators/#prices", "Heat, food prices and monetary policy"]]),
    I("market", { food: ["fish"] }, "Who depends on the catch for food and work?", "40 million people in the Lower Mekong"),
    I("cover", { food: ["wheat", "rice", "pulses"] }, "How long do crop insurance claims take to pay after heat damage?", "delay in getting the claim amount", [["/paying-when-heat-strikes/insurance/", "Heat insurance and financial protection"]]),
    I("cover", { food: ["wheat", "rice", "pulses"] }, null, "PMFBY claims pending"),
  ],
};

// ---------- What a continuity plan for people would add (/heat-and-security/) ----------
const SECURITY = {
  page: "heat-and-security", id: "continuity", h: "What a continuity plan for people would add",
  lede: "Choose a system. The documents' own planning comes first, in their checked words; then Common Shade's reading of what a plan built around the people who live with heat would add.",
  nojs: "With JavaScript on, this section lets you choose a system and set what the documents plan beside what a plan for people would add. Without it, the documents' lines are in the sections below, and the reading is in \"What they do not yet see\".",
  dims: [{ name: "system", label: "The system", ph: "Choose a system", opts: [["people", "People at work"], ["kit", "Equipment and transport"], ["grid", "Power and critical infrastructure"], ["wider", "Displacement and wider security"]] }],
  empty: "Choose a system to set what the documents plan beside what a plan for people would add.",
  note: NOT_SEC, noteLabel: "Common Shade's reading", label: "Common Shade's reading, each resting on a checked line", why: "What it builds on",
  groups: [["seen", "What the documents plan for"], ["add", "What a continuity plan for people would add"]],
  items: [
    I("seen", { system: ["people"] }, null, "black flag"),
    I("seen", { system: ["people"] }, null, "Heat Resilience and Performance Centre"),
    I("add", { system: ["people"] }, "The same stop-work logic for outdoor workers, street vendors and care workers: a level at which work pauses, with pay kept.", "black flag", [["/rest-without-losing-income/", "Rest without losing income"], ["/act/workplace-heat-law/", "Workplace heat law in Asia"]]),
    I("add", { system: ["people"] }, "Limits read from young, healthy adults do not hold for older persons, children or persons with disabilities; a plan for people would set its own.", "young, healthy adults", [["/heat-and-disability/", "Disability and extreme heat"], ["/wet-bulb-wall/", "The wet-bulb wall"]]),
    I("seen", { system: ["kit"] }, null, "maximum take-off weight"),
    I("seen", { system: ["kit"] }, null, "reduce trai"),
    I("add", { system: ["kit"] }, "The same question for ambulances, buses and water tankers: will heat cut what they carry or how long they run, and who waits when it does?", "reduce trai", [["/heat-economy/who-keeps-it-running/", "Who keeps it running"]]),
    I("seen", { system: ["grid"] }, null, "curtailed hydroelectric power"),
    I("seen", { system: ["grid"] }, null, "chain reactions"),
    I("add", { system: ["grid"] }, "Which households lose cooling, water pumping or medical devices first when power fails in heat, and how they are told.", "chain reactions", [["/heat-and-disability/", "Disability and extreme heat"], ["/care-through-heat/", "Care through heat"]]),
    I("seen", { system: ["wider"] }, null, "21.5 million people"),
    I("seen", { system: ["wider"] }, null, "amplifying displacement and migration"),
    I("add", { system: ["wider"] }, "Support that reaches people where heat hits, before they move: cash, work and cool places, beside counting those displaced.", "21.5 million people", [["/social-protection/", "Who could help a household through a hot season"], ["/paying-when-heat-strikes/", "Paying when heat strikes"]]),
  ],
};

// ---------- Use this report in a meeting (the six report pages) ----------
const ROLE_MEET = [["city", "A city or state official"], ["health", "A health department or health worker"], ["money", "A finance ministry, funder or investor"], ["community", "A union, NGO or community group"]];
const meet = (page, report, items) => ({
  page, id: "in-a-meeting", h: "Use this report in a meeting", report,
  lede: `Choose who you are. You get findings from ${report} in its own frame, questions to bring, and where Common Shade covers each, on one printable sheet.`,
  nojs: "With JavaScript on, this section makes a one-page meeting sheet for who you are. Without it, the findings and their limits are in the sections below.",
  dims: [{ name: "role", label: "Who you are", ph: "Choose who you are", opts: ROLE_MEET }],
  empty: "Choose who you are to make a meeting sheet.",
  note: NOT_MEET, noteLabel: "Not advice", label: "Questions to bring: Common Shade's suggestions, each resting on a checked finding",
  groups: [["finds", "Findings, in the report's frame"], ["ask", "Questions to bring"]],
  items,
});
const MEET = [
  meet("a-livable-future", "the World Bank's A Livable Future (2026)", [
    I("finds", { role: ["city", "community"] }, null, "More than 10°C"),
    I("finds", { role: ["city", "money"] }, null, "31 million"),
    I("finds", { role: ["health", "community"] }, null, "About 40%"),
    I("finds", { role: ["health", "city"] }, null, "About 30,000"),
    I("finds", { role: ["money"] }, null, "Close to 7%"),
    I("ask", ALL, "Which of the report's fifteen interventions already sit within our powers or budget?", "31 million", [["/a-livable-future/#fifteen", "The fifteen interventions, mapped"]]),
    I("ask", { role: ["city"] }, "Do we map heat ward by ward from the health and weather data we already hold?", "250 million", [["/cities/", "City pages, districts table"]]),
    I("ask", { role: ["city"] }, "Is our heat action plan led across departments, with a named lead?", "has kept a heat action plan with authority", [["/plan/", "Plan a response"]]),
    I("ask", { role: ["health"] }, "Do we count deaths above the usual level during a heatwave, or only certified heat deaths?", "About 30,000", [["/actions/#countdeaths", "Count every heat death"]]),
    I("ask", { role: ["health"] }, "Do community health workers carry heat-illness guidance into homes?", "Community health workers", [["/care-through-heat/", "Care through heat"]]),
    I("ask", { role: ["money"] }, "Could budget tagging flag heat spending in schemes already funded?", "climate budget tagging", [["/fund/public-finance/#find-heat", "Find heat in a budget"]]),
    I("ask", { role: ["money"] }, "Which share of the cooling market reaches households that cannot afford it today?", "US$600 billion a year by 2050", [["/understand/cooling-trap/", "The cooling trap"]]),
    I("ask", { role: ["community"] }, "What do members lose in earnings in a heatwave, and who could cover it?", "About 40%", [["/rest-without-losing-income/", "Rest without losing income"]]),
    I("ask", { role: ["community"] }, "Which public works or employment schemes could add shade, water and rest at work sites?", "Public employment and public works", [["/social-protection/", "Who could help a household through a hot season"]]),
  ]),
  meet("heat-risk-assessment", "the World Bank Gap Fund's technical note on assessing heat risk (2026)", [
    I("finds", ALL, null, "A process that repeats"),
    I("finds", { role: ["city", "health"] }, null, "Local and central government together"),
    I("finds", { role: ["money", "community"] }, null, "Results can come quickly"),
    I("ask", ALL, "Who holds the data for each part of the assessment, and who is missing from the table?", "An action coalition", [["/heat-risk-assessment/#process", "How the assessment runs"]]),
    I("ask", { role: ["city"] }, "Are some parts of our city systematically hotter, and do we know which?", "Are some parts of the city systematically hotter", [["/cities/", "Districts table on city pages"]]),
    I("ask", { role: ["city"] }, "How were key infrastructure assets affected in past heatwaves?", "How were key infrastructure assets affected", [["/heat-economy/who-keeps-it-running/", "Who keeps it running"]]),
    I("ask", { role: ["health"] }, "Did daily deaths rise above their usual level during past heatwaves?", "did daily deaths from all causes rise", [["/actions/#countdeaths", "Count every heat death"]]),
    I("ask", { role: ["health"] }, "Which risk factors that the city could address raise residents' chance of dying from heat?", "risk factors the city could address", [["/who-is-at-risk/", "Who is at risk"]]),
    I("ask", { role: ["money"] }, "How much might the city's output fall through heat-related productivity loss?", "productivity loss", [["/heat-economy/where-costs-land/", "Where heat's costs land"]]),
    I("ask", { role: ["money"] }, "Is the assessment repeated each hot season, and is it funded to be?", "A process that repeats", []),
    I("ask", { role: ["community"] }, "Which parts of the workforce are most exposed outdoors, and were their organisations consulted?", "most exposed to outdoor conditions", [["/market-heat/", "Heat in markets"]]),
    I("ask", { role: ["community"] }, "Are residents and workers too hot indoors because of how buildings are made?", "too much heat indoors", [["/home-is-also-the-workplace/", "Home is also the workplace"]]),
  ]),
  meet("heat-health-risks", "The Lancet's review of heat and health (2021)", [
    I("finds", ALL, null, "Excess deaths and many heat-related health risks are preventable"),
    I("finds", { role: ["health", "city"] }, null, "heart and blood-vessel illness"),
    I("finds", { role: ["community", "money"] }, null, "paid by the piece"),
    I("finds", { role: ["city"] }, null, "grows stronger at night"),
    I("ask", ALL, "Which of the people at highest risk does our plan reach before the heat, not after?", "living alone", [["/who-is-at-risk/", "Who is at risk"]]),
    I("ask", { role: ["city"] }, "Do we know where in the city heat differs, not only city against countryside?", "Differences in heat within a city", [["/cities/", "City pages"]]),
    I("ask", { role: ["city"] }, "Does more air conditioning push heat into the street at night here?", "more air conditioning releases more", [["/understand/cooling-trap/", "The cooling trap"]]),
    I("ask", { role: ["health"] }, "Are infants and newborns named in our heat-health guidance?", "newborns above all", [["/care-through-heat/", "Care through heat"]]),
    I("ask", { role: ["health"] }, "Is kidney harm from repeated dehydration followed in outdoor workers?", "chronic kidney disease", []),
    I("ask", { role: ["money"] }, "What would rest breaks cost against the output lost to heat?", "Rest breaks that lower the heat", [["/heat-economy/work-it-through/", "Work it through"]]),
    I("ask", { role: ["money"] }, "Are the risks in our region probably underestimated because data are missing?", "Information is missing from Africa and parts of Asia", []),
    I("ask", { role: ["community"] }, "Who sets the pace of work in the heat, and is pay by the piece making rest harder?", "paid by the piece", [["/act/workplace-heat-law/", "Workplace heat law in Asia"]]),
    I("ask", { role: ["community"] }, "Are persons with spinal cord injury and others who cannot control body temperature reached?", "spinal cord injury", [["/heat-and-disability/", "Disability and extreme heat"]]),
  ]),
  meet("cooling-investment-india", "the World Bank's report on India's cooling sector (2022)", [
    I("finds", ALL, null, "Only 8 percent of Indian households own an air conditioner"),
    I("finds", { role: ["community", "money"] }, null, "380 million people"),
    I("finds", { role: ["health"] }, null, "25 percent of vaccines"),
    I("finds", { role: ["city", "money"] }, null, "Only 4 percent of fresh produce"),
    I("ask", ALL, "Who in our area has no access to cooling at all, and what reaches them first?", "Only 8 percent of Indian households own an air conditioner", [["/cooling-options/", "Cooling options compared"]]),
    I("ask", { role: ["city"] }, "Does our building and housing work follow the India Cooling Action Plan's aim of cooling for all?", "India Cooling Action Plan (2019)", [["/understand/cooling-trap/", "The cooling trap"]]),
    I("ask", { role: ["city"] }, "Where would cold storage cut food losses in our markets?", "Only 4 percent of fresh produce", [["/understand/food-and-agriculture/", "From seed to plate"]]),
    I("ask", { role: ["health"] }, "How secure is the cold chain for vaccines and medicines in our facilities?", "25 percent of vaccines", []),
    I("ask", { role: ["health"] }, "Is humid heat, not only high temperature, in our heat-health planning?", "humid heat", [["/wet-bulb-wall/", "The wet-bulb wall"]]),
    I("ask", { role: ["money"] }, "Which cooling investments reach households and workers, not only buildings that are already cool?", "Thermal comfort is not a luxury", [["/heat-economy/businesses/", "Businesses offering protection"]]),
    I("ask", { role: ["money"] }, "What does heat cost in heavy labour lost, and who carries it?", "101 billion hours", [["/heat-economy/where-costs-land/", "Where heat's costs land"]]),
    I("ask", { role: ["community"] }, "Do members working in heat have water, shade and rest, and who provides them?", "380 million people", [["/rest-without-losing-income/", "Rest without losing income"]]),
    I("ask", { role: ["community"] }, "Is thermal comfort treated as a right in the plans that affect members?", "Thermal comfort is not a luxury", []),
  ]),
  meet("heat-economic-risk", "the economic risk reports read on this page (World Economic Forum, IMF, McKinsey Global Institute, 2024 to 2026)", [
    I("finds", ALL, null, "489,000 people die from extreme heat"),
    I("finds", { role: ["money", "city"] }, null, "about 9% of economic loss"),
    I("finds", { role: ["community", "health"] }, null, "60% see an increase in unpaid work"),
    I("finds", { role: ["money"] }, null, "once-in-100-year heatwave"),
    I("ask", ALL, "Which losses from heat does no one insure here, and who carries them?", "about 9% of economic loss", [["/heat-economy/where-costs-land/", "Where heat's costs land"]]),
    I("ask", { role: ["city"] }, "Does early warning reach urban outdoor workers and farm labourers?", "early warning for urban outdoor workers", [["/heat-tools/", "Heat Tool Finder"]]),
    I("ask", { role: ["city"] }, "Have we mapped heat-risk hotspots, weighing exposure with who lives there?", "HEAT) Toolkit", []),
    I("ask", { role: ["health"] }, "Do our heat plans count the extra unpaid care women take on in heatwaves?", "60% see an increase in unpaid work", [["/care-through-heat/", "Care through heat"]]),
    I("ask", { role: ["health"] }, "Is humid heat tracked, as wet-bulb temperatures rise?", "wet-bulb temperatures have climbed", [["/wet-bulb-wall/", "The wet-bulb wall"]]),
    I("ask", { role: ["money"] }, "What are the limits of parametric cover here, and who carries basis risk?", "parametric insurance has limits", [["/paying-when-heat-strikes/insurance/how-it-works/", "How heat insurance works"]]),
    I("ask", { role: ["money"] }, "What share of adaptation spending goes to heat, and what does it return?", "about seven times its cost", []),
    I("ask", { role: ["community"] }, "Would insurance alone, or insurance with cash, help members through a heat season?", "46,000 women", [["/paying-when-heat-strikes/insurance/", "Heat insurance and financial protection"]]),
    I("ask", { role: ["community"] }, "Which ideas beyond insurance, such as loans for cooling before a heatwave, could reach members?", "air conditioner loans", []),
  ]),
  meet("rising-heat-rising-risk", "ESCAP's Asia-Pacific Disaster Report 2025", [
    I("finds", ALL, null, "short-term and reactive"),
    I("finds", { role: ["city"] }, null, "2°C to 7°C"),
    I("finds", { role: ["health", "community"] }, null, "misclassified"),
    I("finds", { role: ["money"] }, null, "needs no new separate fund"),
    I("ask", ALL, "Does our response move from warning and counting to preparing in advance?", "short-term and reactive", [["/plan/", "Plan a response"]]),
    I("ask", { role: ["city"] }, "Which neighbourhoods are hottest, and does green space reach them?", "Bandung", [["/cities/", "City pages"]]),
    I("ask", { role: ["city"] }, "Could a forecast release funds before the heat, as in Viet Nam in 2018?", "six-day advance forecast", [["/paying-when-heat-strikes/", "Paying when heat strikes"]]),
    I("ask", { role: ["health"] }, "Are heat deaths among migrant and informal workers recorded as heat deaths?", "misclassified", [["/actions/#countdeaths", "Count every heat death"]]),
    I("ask", { role: ["health"] }, "Which low-cost measures, prepared in advance, are ready before this season?", "simple and low-cost", []),
    I("ask", { role: ["money"] }, "Can heat resilience be funded inside the adaptation and disaster budgets we already have?", "needs no new separate fund", [["/fund/public-finance/#find-heat", "Find heat in a budget"]]),
    I("ask", { role: ["money"] }, "How would we know it worked: who was reached, how quickly, what losses were avoided?", "who was reached, how quickly", []),
    I("ask", { role: ["community"] }, "Does support triggered by heat include paid rest for members?", "Equity-first social protection", [["/rest-without-losing-income/", "Rest without losing income"]]),
    I("ask", { role: ["community"] }, "Which members report fatigue, dehydration or other harm in the heat, and to whom?", "fatigue, dehydration", [["/act/workplace-heat-law/", "Workplace heat law in Asia"]]),
  ]),
];

const TOOLS = [BUDGET, LOAN, COOL, FOOD, SECURITY, ...MEET];
const pagesOf = t => [].concat(t.page);
const forPage = slug => TOOLS.find(t => pagesOf(t).includes(slug));
// every tool's words with WORDS under them
const words = t => Object.assign({}, WORDS, t);

// the tool as text for llms-full.txt and the Markdown twins, from the items the build resolved (see build-lens-tools.js)
function md(slug, resolved, site = SITE) {
  const t = forPage(slug); if (!t || !resolved) return "";
  const W = words(t), dim = t.dims.map(d => `${d.label}: ${d.opts.map(o => o[1]).join("; ")}`).join(". ");
  const opt = (d, v) => (d.opts.find(o => o[0] === v) || [, v])[1];
  const fits = x => Object.keys(x.t).map(k => x.t[k].map(v => opt(t.dims.find(d => d.name === k), v)).join(", ")).join("; ") || "every choice";
  return [`${t.h} (${site}/${slug}/#${t.id}): ${t.lede}`, `Choices. ${dim}.`, `${W.noteLabel}: ${t.note}`,
    ...t.groups.flatMap(([g, h]) => { const l = resolved.filter(x => x.g === g); return l.length ? [`${h}:`, ...l.map(x => `- ${x.q ? `${x.q} (${W.why}: ${x.basis.text})` : `${W.seen}: ${x.basis.text}`} [for: ${fits(x)}]`)] : []; })].join("\n");
}

module.exports = { TOOLS, BUDGET, LOAN, COOL, FOOD, SECURITY, MEET, WORDS, forPage, pagesOf, words, md, SITE };
