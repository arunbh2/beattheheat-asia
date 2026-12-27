// Common Shade: two linked pages from two briefings the owner shared on 6 December 2026 (research/2026-12/esg-workplace/):
//   /understand/corporate-esg/   "Corporate ESG and supply chains: who counts heat?" (Understand, tier 2)
//   /act/workplace-heat-law/     "Workplace heat law in Asia: a practical guide" (Act, tier 2)
// One module holds the words both pages (tools/build-esg-workplace.js) and llms-full.txt share, so they never differ.
// Every fact line names the staged source it rests on and the exact terms verify-sources.yml has to find there (batch
// data/inbox/2026-12-esg-workplace/, staged by research/2026-12/esg-workplace/stage.js from termsBySource() below); a
// line whose terms were not all found is left out and named in the build output. A source already checked in an earlier
// batch keeps its id (ALIAS). The plain-English explainers and the readings are Common Shade's, labelled; proposals are
// labelled proposals; nothing is legal, financial or investment advice; no company, country or firm is ranked or
// scored, and no person is named. The briefings' audit of named companies is not repeated.
"use strict";
const G = require("./source-gate.js");
const SITE = require("./site-origin.js").SITE;

// a source already checked in an earlier batch keeps that id
const ALIAS = {
  "ew-mom-2026-release": "sp-singapore-s19", "ew-mom-faq": "hx-a-sg-mom-rest", "ew-mom-page": "src-sg-mom-page",
  "ew-heat-is-on": "src-fh-heat-is-on", "ew-ilo-sewa": "fin-2026-ilo-sewa-resilience", "ew-cgap-sewa": "hi-a-cgap-sewa",
  "ew-wb-livable": "pub-2026-wb-livable-future", "ew-ph-newswatch": "phla-newswatch", "ew-ph-comp": "csd9-ph-dole-comp",
  "ew-who-qa": "src-he-who-work", "ew-un-whowmo": "csd9-un-whowmo-2025",
};
const id = s => ALIAS[s] || s;
// o.key names a line; o.over names the line it replaces once its own terms are confirmed (a line read from the primary
// text takes the place of one read from a summary; until then the earlier line stays)
// o.fit (law lines only): Common Shade's reading of whom and where a line speaks of, read from the line's own words, for
// "What applies to my workplace": at (a country code, or "all"), where (outdoor, indoor or any), who (employee, platform,
// informal, or any; a list where a line names more than one) and names (measure: names a heat measure or limit; pay: paid
// rest or compensation; order: a local order; context: a figure, not a rule, left out of the tool)
const F = (at, where, who, names = []) => ({ at, where, who: [].concat(who), names });
const ADRA_LAW = require("../research/2026-12/adra-heat/claims.js").LINES.find(l => l.key === "adraLawGig");
const C = (text, terms, src, o = {}) => ({ text, terms, src: [].concat(src).map(id), key: o.key || null, over: o.over || null, fit: o.fit || null });
const via = c => c.src.find(s => G.found(s, c.terms)) || "";
const ok = c => !!(c.terms.length && via(c));
function gate(list) {
  const gone = new Set(list.filter(c => c.over && ok(c)).map(c => c.over)), shown = [], held = [];
  list.forEach(c => { if (c.key && gone.has(c.key)) return; (ok(c) ? shown : held).push(c); });
  return { shown, held };
}

const ESG = { slug: "understand/corporate-esg", title: "Corporate ESG and supply chains: who counts heat?",
  lede: "Companies now report on their environmental, social and governance record to regulators, raters and lenders. Most of that reporting was built to count carbon. Extreme heat asks a different question: how a company's sites, suppliers and workers keep going in the heat that is already here.",
  desc: "A plain-English guide to corporate ESG reporting and extreme heat in Asia: what ESG means, why carbon-only reporting misses heat, the rules that now ask for numbers (India's BRSR Core, IFRS S2, the EU after Omnibus I, Singapore), what raters and lenders look at, and where heat lands in supply chains, in checked sources." };
const LAW = { slug: "act/workplace-heat-law", title: "Workplace heat law in Asia: a practical guide",
  lede: "When heat becomes dangerous at work, the law in each country decides who has to act, what has to be measured and who pays when work stops. This guide sets out what the rules say, in their own checked words, and what they do not yet reach.",
  desc: "A general overview of workplace heat stress law in South and Southeast Asia: binding heat limits, general duties and advisories, how heat is measured (WBGT and the heat index), platform and contract workers, compensation and pay, in checked sources. Not legal advice." };

// ---------- the notes at the top of each page ----------
const NOT_INVEST = "Nothing on this page is investment, financial or legal advice, and nothing here rates a company, a security, a fund or a country. It explains how reporting and law treat heat, so that readers can ask better questions.";
const NOT_LEGAL = "This page is a general legal and policy overview for information only. It is not legal advice, and nothing on it is investment or financial advice. Laws change, and how they apply depends on the workplace, the sector and the facts. Consult qualified local counsel before acting on anything here.";

// ---------- ESG in plain English, from first principles (Common Shade's explainer, no figures) ----------
const PRIMER = [
  ["What ESG is", "ESG stands for environmental, social and governance. It is the set of questions investors, lenders, raters and regulators ask a company beyond its profits. Environmental: what the company does to the planet, and what the planet does to the company. Social: how it treats the people who work for it, in its supply chain and around its sites. Governance: who decides, who is accountable, and whether the board sees the risks."],
  ["The carbon-only blind spot", "Most corporate climate reporting counts emissions: Scope 1 from a company's own sites and vehicles, Scope 2 from the electricity it buys, and Scope 3 from its suppliers and customers. That is mitigation, slowing future warming. Heat is mostly about adaptation: surviving the warming already here. A report can describe emissions in detail and still say little about the heat its workers and sites face this summer."],
  ["Why heat is where E, S and G meet", "Heat is environmental (machines overheat, grids strain, cooling costs rise), social (people work in it, often contract, gig or piece-rate workers, who lose pay when they stop) and governance (it falls between departments: the sustainability team counts carbon, the safety team counts injuries, the buyers set deadlines). When no one owns the whole picture, the board may not see it."],
  ["What is starting to change", "A few rules now ask companies for numbers about their workforce, their value chains and physical climate risk, and some workplace laws now set binding heat controls. The sections below set out what each one says, in checked sources, and what it does not yet ask."],
  ["Why it matters for Common Shade's readers", "For a city official, a union, a health worker or a funder, corporate reporting is one more place where heat can become visible, or stay hidden. Knowing what companies are asked, and not asked, helps people ask for what would protect workers and keep services running."],
];

// ---------- ESG: the rules that ask for numbers ----------
const RULES = [
  C("In July 2023, India's securities regulator issued BRSR Core, a framework for the assurance of key sustainability disclosures by listed companies and for ESG disclosures for their value chains.",
    ["BRSR Core", "value chain"], "ew-sebi-2023", { key: "brsr-core" }),
  C("In March 2025, it allowed either an assessment or assurance of BRSR Core, and made ESG disclosures for the value chain apply to the 250 largest listed entities by market capitalisation, on a voluntary basis, from FY 2025-26.",
    ["assurance or assessment", "top 250", "voluntary basis"], "ew-sebi-2025", { key: "brsr-2025" }),
  C("For this purpose, the value chain covers the top upstream and downstream partners that each make up 2% or more of a company's purchases or sales by value.",
    ["2%", "value chain"], "ew-sebi-2025", { key: "brsr-2pct" }),
  C("India's BRSR reporting format asks companies for safety-related incidents among employees and workers, such as the lost time injury frequency rate and high consequence work-related injuries.",
    ["Lost Time Injury Frequency Rate", "High consequence work-related injury"], "ew-sebi-brsr-format", { key: "brsr-ltifr" }),
  C("IFRS S2, the climate standard of the International Sustainability Standards Board, asks companies to disclose climate-related risks and opportunities, including climate-related physical risks.",
    ["IFRS S2", "climate-related physical risks", "climate-related risks and opportunities"], "ew-ifrs-s2", { key: "ifrs-s2" }),
  C("In August 2025, Singapore's company regulator and exchange regulator extended the timelines for most climate reporting requirements: all listed companies continue to report Scope 1 and 2 emissions, while Straits Times Index (STI) constituents continue with ISSB-based climate disclosures.",
    ["Extended Timelines", "Scope 1 and 2", "STI", "ISSB"], "ew-acra-2025", { key: "sg-acra" }),
  C("The European Union's Omnibus I package narrowed its due diligence directive (CSDDD) to EU companies with over 5,000 employees and over EUR 1.5 billion in global net turnover, removed an EU-wide civil liability regime, capped penalties at 3% of net worldwide turnover and moved application to 2029, a law firm's summary records.",
    ["Omnibus I", "5,000 employees", "EUR 1.5 billion", "civil liability", "3%", "2029"], "ew-eu-omnibus", { key: "eu-omnibus" }),
  C("The European Union's Omnibus I directive of 24 February 2026 narrowed its due diligence directive (CSDDD): it raised the thresholds to 5,000 employees and EUR 1.5 billion in turnover, removed the Union-wide liability regime while requiring Member States to ensure that victims of adverse impacts have effective access to justice, set the maximum penalty at 3% of net worldwide turnover, repealed the provisions on climate transition plans and moved application to 26 July 2029.",
    ["of 24 February 2026", "5 000 employees", "1 500 000 000", "Union-wide liability regime", "effective access to justice", "3 % of the net worldwide turnover", "transition plan for climate change", "26 July 2029"], ["nx-eu-2026-470", "nx-eu-2026-470-oj"], { over: "eu-omnibus" }),
  C("The European Commission's page on the amended directive sets out that its rules apply from 2029 and concern adverse human rights and environmental impacts.",
    ["2029", "adverse impacts", "human rights"], "ew-eu-csddd", { key: "eu-page" }),
];
// ---------- ESG: what raters and lenders look at ----------
const MARKETS = [
  C("Over 22,000 companies disclosed through CDP in 2025, CDP reports: one of the main channels through which companies tell investors and customers about climate risk.",
    ["22,000", "CDP"], "ew-cdp-2026", { key: "cdp" }),
  C("A 2025 working paper from the Grantham Research Institute at LSE studies 701 sustainability-linked finance instruments, in which a loan's or bond's pricing is tied to targets, and compares the topics companies report on with those written into pricing covenants.",
    ["701", "sustainability-linked", "covenants"], "ew-lse-wp429", { key: "lse" }),
  C("A 2026 market study for the Asian Infrastructure Investment Bank looks at bonds that raise money for adaptation and resilience.",
    ["Adaptation and Resilience", "bonds"], "ew-aiib-ar", { key: "aiib" }),
];
// ---------- ESG: where heat lands in supply chains ----------
const CHAINS = [
  C("Exposure in Asia and the Pacific, at 74.7 per cent of the workforce, is above the global average.",
    ["74.7 per cent", "Asia and the Pacific"], "ew-ilo-2024", { key: "ilo-exp" }),
  C("The same report finds that Asia and the Pacific has the highest share of workers exposed to excessive heat.",
    ["Asia and the Pacific", "74.7"], "ew-ilo-2024"),
  C("The World Bank's 2026 report on heat in South Asia's cities finds that earnings fall about 40 percent during a heatwave.",
    ["earnings fall about 40 percent during a heatwave"], "ew-wb-livable", { key: "wb-earnings" }),
  C("The Heat is On, by Cornell's Global Labor Institute and IFC with ILO Better Work, points to allowances in production schedules, so that heat breaks come without penalty or loss of income.",
    ["allowances in production schedules", "without penalty or loss of income"], "ew-heat-is-on", { key: "heat-is-on" }),
  C("The International Accord, a health and safety agreement between garment brands and trade unions, ran a pilot assessing heat stress risks at garment factories in Bangladesh and Pakistan.",
    ["heat stress", "Pakistan"], "ew-accord-pilot", { key: "accord" }),
  C("A 2026 report from NYU Stern's Center for Business and Human Rights examines extreme heat in garment supply chains and what brands ask of their suppliers.",
    ["Too Hot to Ignore", "garment"], "ew-nyu-too-hot", { key: "nyu" }),
  C("A 2026 report from NYU Stern's Center for Business and Human Rights, drawing on factory visits in India in 2025, recommends that apparel brands require suppliers to measure and log temperature and humidity, adjust purchasing practices that intensify heat exposure and share the costs of adaptation with suppliers.",
    ["India Field Research Trip 2025", "Require temperature and humidity monitoring", "purchasing practices that intensify heat exposure", "sharing the costs of adaptation with suppliers"], "nx-nyu-report", { over: "nyu" }),
  C("SEWA's parametric heat cover for informal women workers reached 225,000 women across 34 districts; the ILO's review of the 2025-26 policy reports a loss ratio of about 71 per cent.",
    ["The product covered 225,000 informal women workers across 34 districts", "corresponding to a loss ratio of about 71 per cent"], "ew-ilo-sewa", { key: "sewa" }),
];

// ---------- workplace law, country by country ----------
const SG = [
  C("Singapore's Ministry of Manpower announced on 28 August 2026 enhanced heat stress measures for outdoor work from 1 December 2026, including training.",
    ["1 December 2026", "28 August 2026", "training"], "ew-mom-2026-release", { fit: F("sg", "outdoor", "employee") }),
  C("Its guidance asks employers, at high heat stress levels, to give workers doing heavy physical work a minimum rest break of 10 minutes every hour, counted as paid working hours.",
    ["considered paid working hours", "a minimum rest break of 10 minutes is required every hour"], "ew-mom-faq", { fit: F("sg", "outdoor", "employee", ["pay"]) }),
  C("The guidance also requires employers to acclimatise workers new to Singapore or back from long leave over at least 7 days, and to monitor WBGT every hour, with meters on site at shipyards and larger construction sites.",
    ["7 days", "shipyards"], "ew-mom-page", { fit: F("sg", "outdoor", "employee", ["measure"]) }),
];
const MY = [
  C("Malaysia's Department of Occupational Safety and Health publishes guidelines on managing heat stress at the workplace, based on the wet-bulb globe temperature (WBGT).",
    ["Heat Stress", "WBGT"], "ew-my-dosh-2016", { fit: F("my", "any", "employee", ["measure"]) }),
  C("Under Malaysia's amended Occupational Safety and Health Act, the maximum fine for an employer under its general duties is up to RM500,000; before 1 June 2024 it was RM50,000, a consultancy's guide records.",
    ["RM500,000", "1 June 2024"], "ew-my-ktp", { key: "my-ktp", fit: F("my", "any", "employee") }),
  C("Malaysia's Occupational Safety and Health (Amendment) Act 2022 raised the maximum fine under the general duties of employers and others from fifty thousand to five hundred thousand ringgit, and added a duty on every employer, self-employed person and principal to conduct a risk assessment and implement the controls it shows are needed.",
    ["fifty thousand", "five hundred thousand", "Duty to conduct and implement risk assessment"], "nx-my-a1648", { over: "my-ktp", fit: F("my", "any", ["employee","informal"]) }),
  C("The amended Act came into operation on 1 June 2024, by a notice in the Federal Government Gazette.",
    ["appoints 1 June 2024 as the date on which the Act comes into operation", "Act A1648"], "nx-my-pub128", { fit: F("my", "any", ["employee","informal"]) }),
  C("A legal update from Rajah & Tann Asia sets out what Malaysia's Occupational Safety and Health Act 1994 means for employers managing heat stress.",
    ["Occupational Safety and Health Act 1994", "heat stress"], "ew-my-rajah", { fit: F("my", "any", "employee") }),
];
const PH = [
  C("In October 2026, the Philippines' labour department issued a labor advisory on preventing and managing heat stress at work, with steps tied to the heat index, including flexible work arrangements.",
    ["heat index", "flexible work"], "ew-ph-newswatch", { fit: F("ph", "any", "employee", ["measure"]) }),
  C("Labor Advisory No. 20, Series of 2026, sets guidelines on preventing and managing heat stress during El Niño and other periods of extreme heat.",
    ["Labor Advisory No. 20", "Heat Stress"], "ew-ph-la20", { fit: F("ph", "any", "employee") }),
  C("The department also set rules for compensating heat-related illnesses under the employees' compensation programme.",
    ["heat", "compensation"], "ew-ph-comp", { fit: F("ph", "any", "employee", ["pay"]) }),
  C("Labor Advisory No. 19, Series of 2026, sets guidelines on when heat stress and heat-related illnesses are compensable under the Employees' Compensation Program.",
    ["Employees' Compensation", "Heat-Related Illnesses"], "ew-ph-la19", { fit: F("ph", "any", "employee", ["pay"]) }),
];
const ID_VN_TH = [
  C("Indonesia's Minister of Manpower Regulation No. 5 of 2018 on occupational safety and health in the working environment sets heat exposure limits using a wet-bulb globe temperature index.",
    ["Indeks Suhu Basah dan Bola", "Nomor 5 Tahun 2018"], "ew-id-permenaker", { fit: F("id", "any", "employee", ["measure"]) }),
  C("Viet Nam's national technical regulation QCVN 26:2016/BYT sets permissible values for the microclimate in the workplace.",
    ["QCVN 26:2016/BYT", "microclimate"], "ew-vn-qcvn", { fit: F("vn", "any", "employee", ["measure"]) }),
  C("Viet Nam's national technical regulation on the microclimate, as published by the national institute of occupational safety and health, sets permissible values of the microclimate in the workplace.",
    ["microclimate", "permissible"], "ew-vn-vnniosh", { fit: F("vn", "any", "employee", ["measure"]) }),
  C("Thailand has amended its workplace requirements on heat, noise and lighting.",
    ["heat, noise and lighting"], "ew-th-enviliance", { key: "th-amend", fit: F("th", "any", "employee") }),
  C("In January 2022, Thailand amended its requirements on how heat, noise and lighting at work are measured, an environmental compliance service records.",
    ["heat, noise and lighting measurement", "31 January 2022"], "nx-th-measure", { over: "th-amend", fit: F("th", "any", "employee", ["measure"]) }),
  C("Thailand's Ministerial Regulation of B.E. 2559 (2016) on heat, light and noise requires employers to provide an appropriate working environment related to heat, noise and lighting, kept within the standards set by notification, the same service's summary records.",
    ["B.E.2559 (2016)", "appropriate working environment related to heat, noise and lighting", "not to exceed standard"], "nx-th-2559", { fit: F("th", "any", "employee", ["measure"]) }),
  C("For Cambodia, the Better Work guide to the labour law for the garment industry records that employers have to keep the temperature in the workplace reasonable for employees and keep thermometers in the workplace to monitor it, citing ministry regulations.",
    ["temperature in the workplace is reasonable", "thermometers in the workplace", "PRAKAS 125/01"], "nx-kh-bw-guide", { fit: F("kh", "indoor", "employee", ["measure"]) }),
  C("Myanmar's Occupational Safety and Health Law, 2019 lets inspectors assess and record the impact of noise, illumination, temperature, dust, fumes and hazardous materials on the workplace environment, in an English translation of the law.",
    ["Occupational Safety and Health Law", "illumination, temperature"], "nx-mm-osh", { fit: F("mm", "any", "employee") }),
];
const SOUTH = [
  C("India brought its four labour codes into force on 21 November 2025, among them the Occupational Safety, Health and Working Conditions Code, 2020.",
    ["21st November 2025", "Occupational Safety, Health and Working Conditions Code"], ["nx-in-pib", "nx-in-pib-copy", "ew-in-taxmann"], { fit: F("in", "any", "employee") }),
  C("In March 2026, Odisha's government barred outdoor labour work from 11 am to 3 pm during the heatwave.",
    ["11 am to 3 pm", "outdoor"], "ew-in-odisha", { fit: F("in", "outdoor", "any", ["order"]) }),
  // the GIZ India and ADRA India assessment's account of the NDMA advisory (research/2026-12/adra-heat/claims.js); the
  // advisory itself is staged as a lead (adra-ndma-gig-2025), and a line from its own words would replace this one ({ over })
  C(ADRA_LAW.text, ADRA_LAW.terms, "adra-landscape-2026", { key: "in-ndma-gig", fit: F("in", "outdoor", "platform") }),
  C("Pakistan's Factories Act, 1934 has a section on ventilation and temperature in factories.",
    ["Ventilation and temperature"], ["ew-pk-factories", "ew-pk-factories-2"], { fit: F("pk", "indoor", "employee") }),
  C("Bangladesh's Labour Act, 2006 also has a section on ventilation and temperature.",
    ["Ventilation and temperature"], "ew-bd-labour", { fit: F("bd", "indoor", "employee") }),
  C("Nepal's Labour Act, 2017 requires employers to formulate and implement a policy on safety and health at the workplace, and to make a safe environment for work through appropriate safety and health arrangements.",
    ["formulate and implement a policy on safety and health", "To make safe environment for work by making appropriate safety and health arrangements"], "nx-np-labour", { fit: F("np", "any", "employee") }),
  C("Sri Lanka's Factories Ordinance requires effective provision for securing and maintaining a reasonable temperature in each workroom, and lets the Minister prescribe a standard of reasonable temperature and direct that thermometers be provided.",
    ["securing and maintaining a reasonable temperature in each workroom", "prescribe a standard of reasonable temperature", "direct that thermometers shall be provided"], "nx-lk-factories", { fit: F("lk", "indoor", "employee", ["measure"]) }),
];
// ---------- measuring heat at work ----------
const MEASURE = [
  C("ISO 7243 sets out how to assess heat stress at work with the wet-bulb globe temperature (WBGT) index, which combines the natural wet-bulb temperature, the globe temperature and, outdoors, the air temperature.",
    ["7243", "globe temperature"], "ew-iso-7243", { fit: F("all", "any", "any", ["measure"]) }),
  C("WHO describes workplace heat stress and the value of Occupational Heat Action Programmes, and notes that pregnant women and older workers are among those at higher risk.",
    ["Occupational Heat Action Programmes", "pregnant women", "older workers"], "ew-who-qa", { fit: F("all", "any", "any") }),
];
// ---------- workers beyond the payroll ----------
const BEYOND = [
  C("In 2026, the International Labour Conference adopted a Convention on decent work in the platform economy, with a part on occupational safety and health for digital platform workers.",
    ["platform economy", "occupational safety and health", "platform workers"], "ew-ilo-c193", { fit: F("all", "any", "platform") }),
  C("Singapore's Platform Workers Act gives platform workers protections covering work injury compensation, among others.",
    ["work injury compensation", "platform workers"], "ew-sg-pwa", { fit: F("sg", "any", "platform", ["pay"]) }),
  C("A 2026 paper from ISIS Malaysia examines Malaysia's law on gig workers.",
    ["Gig Workers"], "ew-my-isis-gig", { key: "my-gig", fit: F("my", "any", "platform") }),
  C("Malaysia's Gig Workers Act 2025 has a part on occupational safety and health, under which the Director General of Occupational Safety and Health supervises how contracting entities and gig workers meet their obligations; the ILO's legislation database lists the Act as in force.",
    ["Part IX OCCUPATIONAL SAFETY AND HEALTH", "shall supervise the compliance of obligations by contracting entities and gig workers", "In force"], "nx-ilo-gig-872", { over: "my-gig", fit: F("my", "any", "platform") }),
  C("A WHO and WMO report in 2025 estimated that 2.4 billion workers are exposed to excessive heat.",
    ["2.4 billion", "heat stress"], "ew-un-whowmo", { fit: F("all", "any", "any", ["context"]) }),
];
const PAY = [
  C("SEWA's parametric heat cover pays out to informal women workers when temperatures pass a set trigger; CGAP's case study notes that the trigger might not match the losses each person has.",
    ["the predefined trigger event might not align with the actual losses incurred by individuals"], "ew-cgap-sewa", { fit: F("in", "any", "informal", ["pay"]) }),
];

const ESG_SECTIONS = [
  { id: "rules", h: "The rules that ask for numbers", lede: "Securities regulators and standard setters decide what listed companies report. A few now ask about workforce safety, value chains and physical climate risk.", list: RULES },
  { id: "markets", h: "What raters and lenders look at", lede: "Raters, disclosure platforms and lenders turn reports into scores, prices and loan terms.", list: MARKETS },
  { id: "chains", h: "Where heat lands in supply chains", lede: "Much of the heat a company's business depends on is felt in factories, fields, warehouses and streets it does not own.", list: CHAINS },
];
const LAW_SECTIONS = [
  { id: "singapore", h: "Singapore", lede: "Binding measures for outdoor work, with checks and paid rest at high heat stress.", list: SG },
  { id: "malaysia", h: "Malaysia", lede: "A general duty of care across sectors, with heat stress guidelines.", list: MY },
  { id: "philippines", h: "The Philippines", lede: "Labor advisories tied to the heat index, and compensation for heat-related illness.", list: PH },
  { id: "indonesia-viet-nam-thailand", h: "Indonesia, Viet Nam, Thailand, Cambodia and Myanmar", lede: "Numeric limits set in regulations and technical standards, and general duties on workplace temperature.", list: ID_VN_TH },
  { id: "south-asia", h: "India, Pakistan, Bangladesh, Nepal and Sri Lanka", lede: "General duties in labour and factory law, with advisories and local orders in heatwaves.", list: SOUTH },
  { id: "measure", h: "Measuring heat at work", lede: "A rule is only as good as the number it rests on.", list: MEASURE },
  { id: "beyond", h: "Workers beyond the payroll", lede: "Platform, contract and informal workers are often outside the employer duties that workplace law sets.", list: BEYOND },
  { id: "pay", h: "When work stops, who pays", lede: "A break that costs a day's pay is a break many workers cannot take.", list: PAY },
];

// ---------- Common Shade's explainers on the law page (labelled, no figures) ----------
const KINDS = [
  ["A binding numeric limit", "A rule that names a heat level, usually in WBGT, and what has to happen above it: rest, shade, water, or stopping work."],
  ["A general duty", "A law that requires employers to keep work safe as far as practicable, without naming a heat level. Courts and inspectors decide what that means for heat."],
  ["A guideline or advisory", "Official advice on what to do in hot weather. It helps employers act and inspectors judge, but on its own it may not be enforceable."],
  ["A local order", "A city or state order in a heatwave, such as moving outdoor working hours away from the middle of the day."],
];
const HEAT_INDEX = "The heat index and WBGT are different numbers. The heat index combines air temperature and humidity in the shade. WBGT also counts sun, radiant heat and wind, which is why workplace standards use it. A rule tied to the heat index can read lower than the heat a worker in the sun is under.";

// ---------- "Questions to ask about heat" (Phase 3 of briefs/new-pages-100x-prompt.md): the tool on the ESG page ----------
// Common Shade's suggested questions, by role (buyers and investors first, the owner's choice, 7 December 2026). Each rests
// on one checked line on the page (by its key; a line read from a primary text stands in for the line it replaced), shown
// under the question as "Why ask this", and a question shows only while that line passes the gate. rule: the question
// belongs to one reporting rule and shows only when the reader chooses it. Words only; the filtering is
// understand/corporate-esg/questions-core.js. No company is named, nothing is scored, nothing is investment advice.
const ASK = {
  id: "questions", h: "Questions to ask about heat",
  lede: "Choose who you are and, if you know it, the reporting rule the company works under. The tool gives questions to put to a supplier or a company, each with the checked line on this page that it rests on.",
  nojs: "This tool needs JavaScript. The lines the questions rest on are listed below, section by section.",
  role: [["buyer", "A buyer, asking a supplier"], ["investor", "An investor or lender, asking a company"], ["union", "A union or worker organisation"], ["journalist", "A journalist or researcher"]],
  rule: [["unknown", "Not sure"], ["brsr", "India's BRSR Core"], ["issb", "IFRS S2 (ISSB), as in Singapore's STI"], ["eu", "The EU due diligence directive"]],
  empty: "Choose who you are to see the questions.", why: "Why ask this", label: "Common Shade's suggested questions, each resting on a checked line",
  how: "The questions are Common Shade's. The lines under them are the sources', checked. No company is named or rated.",
  print: "Print these questions", copy: "Copy the questions as text", copied: "Questions copied", link: "Copy link to these questions", linked: "Link copied",
  list: [
    // buyers, asking a supplier
    ["buyer", null, "nyu", "Do you measure and log temperature and humidity where people work, how often, and who sees the log?"],
    ["buyer", null, "heat-is-on", "When heat breaks are needed, is there an allowance in the production schedule, so that a break costs no penalty and no pay?"],
    ["buyer", null, "nyu", "Which of our orders, deadlines or late changes make heat exposure worse at your site, and what would ease them?"],
    ["buyer", null, "nyu", "What would it cost to adapt this site to heat, and which part could we share?"],
    ["buyer", null, "accord", "Has a heat stress risk assessment been done at this site, who took part, and what did it find?"],
    ["buyer", null, "wb-earnings", "When work slows or stops in a heatwave, what happens to the pay of the people doing it?"],
    // investors and lenders, asking a company
    ["investor", null, "ilo-exp", "Where in your own operations and your suppliers do people work in heat, and how do you know?"],
    ["investor", null, "lse", "Do any of your sustainability-linked loans or bonds carry a target on worker safety or heat?"],
    ["investor", null, "cdp", "Does what you report to investors and customers about climate risk describe heat to people as well as heat to sites?"],
    ["investor", null, "nyu", "Do your purchasing practices take account of heat at suppliers' sites, and do you share any of the cost of adapting?"],
    ["investor", "issb", "ifrs-s2", "Among the climate-related physical risks you disclose, is heat to your workforce and your suppliers' workforce counted, or heat to assets only?"],
    ["investor", "brsr", "brsr-ltifr", "In the safety-related incidents you report, can heat illness be told apart from other injuries?"],
    ["investor", "brsr", "brsr-2pct", "Which value chain partners make up 2% or more of your purchases or sales, and do people at those partners work in heat?"],
    ["investor", "brsr", "brsr-2025", "Are your value chain disclosures assured, assessed or neither?"],
    ["investor", "eu", "eu-omnibus", "Is the company within the narrowed due diligence directive, and from when; and whether or not it is, how does it look for heat harm in its supply chain?"],
    ["investor", "unknown", "ifrs-s2", "Which sustainability reporting rules apply to you, from when, and does any of them ask about heat to people?"],
    // unions and worker organisations
    ["union", null, "heat-is-on", "Is rest in heat paid, and is it written into the production schedule?"],
    ["union", null, "accord", "Will workers' representatives take part in measuring heat and in any heat risk assessment?"],
    ["union", null, "brsr-ltifr", "Is heat illness recorded as work-related, so that it shows in the injury figures?"],
    ["union", null, "sewa", "For workers paid by the day or the piece, is there cover that pays when heat stops work?"],
    ["union", null, "nyu", "Do the brands this site supplies share any of the cost of adapting it to heat?"],
    // journalists and researchers
    ["journalist", null, "brsr-ltifr", "Does the company's injury reporting allow heat illness to be seen at all?"],
    ["journalist", null, "nyu", "What do brands ask their suppliers about heat, and what do they pay toward it?"],
    ["journalist", null, "wb-earnings", "What happens to the earnings of the people in this supply chain during a heatwave?"],
    ["journalist", "eu", "eu-omnibus", "What changed for suppliers in Asia when the EU narrowed its due diligence directive?"],
    ["journalist", "brsr", "brsr-2025", "Since value chain disclosures became voluntary, what have companies chosen to report?"],
  ],
};
const ASK_MD = `${ASK.h} (a tool on the page): choose who you are (buyers and investors first, then unions and journalists) and, if known, the reporting rule a company works under (India's BRSR Core, IFRS S2, the EU due diligence directive). It gives Common Shade's suggested questions to put to a supplier or a company, each shown with the checked line it rests on. No company is named or rated, and nothing is investment advice.`;

// ---------- "What applies to my workplace" (Phase 3 of briefs/new-pages-100x-prompt.md): the decision tool on the law page ----------
// Words only; the matching is act/workplace-heat-law/applies-core.js, shared by the page script and the checks. The tool
// draws only on the checked lines above (gate().shown) through each line's fit, gives no score and stores nothing beyond
// the address. "Not found" describes the lines on this page, never a country's law.
const APPLIES = {
  id: "what-applies", h: "What applies to my workplace",
  lede: "Choose a country, where the work happens and how it is arranged. The tool picks the checked lines on this page that speak of that workplace, and says what was not found in them.",
  how: "Matched by Common Shade from each line's own words. Lines for the same country that do not match are listed under the result, so nothing is hidden.",
  nojs: "This tool needs JavaScript. Every line it draws on is listed below, country by country.",
  where: [["outdoor", "Outdoors: sites, farms, streets"], ["indoor", "Indoors: factory, shop, warehouse"], ["home", "At home: home-based work"]],
  who: [["employee", "An employee"], ["contract", "A contract or agency worker"], ["platform", "A platform or gig worker"], ["informal", "Informal or self-employed"]],
  countries: { bd: "Bangladesh", kh: "Cambodia", in: "India", id: "Indonesia", my: "Malaysia", mm: "Myanmar", np: "Nepal", pk: "Pakistan", ph: "The Philippines", sg: "Singapore", lk: "Sri Lanka", th: "Thailand", vn: "Viet Nam" },
  empty: "Choose a country, where the work happens and how it is arranged to see the lines that speak of it.",
  hitH: "Lines that speak of this workplace", noneHit: "None of the checked lines for this country speaks of this workplace in its own words. The other lines for the country are listed below.",
  acrossH: "Across countries", gapH: "Not found in the lines checked here", gapLabel: "Common Shade's reading: it describes the lines on this page, not the country's law",
  qH: "Questions to take to the workplace", qLabel: "Common Shade's suggestions, not the sources'", otherH: "Other lines for this country, for other workplaces",
  print: "Print this result", copy: "Copy link to this result", copied: "Link copied",
  gaps: {
    contract: ["Whether a contract or agency worker is owed these duties, and by which company, depends on the law and the contract. The lines for this country set employers' duties.", [["/rest-without-losing-income/", "Rest without losing income"]]],
    platform: ["No line checked here for this country names platform or gig workers. Whether the employers' duties for this country reach platform work depends on the law and the contract.", [["/rest-without-losing-income/", "Rest without losing income"], ["/paying-when-heat-strikes/insurance/", "Heat insurance and financial protection"]]],
    informal: ["No line checked here for this country reaches work with no employer. Most lines set employers' duties.", [["/home-is-also-the-workplace/", "Home is also the workplace"], ["/rest-without-losing-income/", "Rest without losing income"], ["/paying-when-heat-strikes/insurance/", "Heat insurance and financial protection"]]],
    outdoor: ["No line checked here for this country names outdoor work. A general duty may still reach it; how is a question for the law and the facts.", [["/actions/", "Practical actions"]]],
    home: ["No line checked here for this country speaks of heat in work done at home.", [["/home-is-also-the-workplace/", "Home is also the workplace"]]],
    measure: ["None of the matching lines for this country names a heat measure or a level at which something has to happen.", [["/heat-and-security/", "How wet-bulb and WBGT differ"], ["/wet-bulb-wall/", "The wet-bulb wall"]]],
    pay: ["None of the matching lines for this country says whether rest in heat is paid, or how heat illness is compensated. A rest break protects health; pay during the break decides whether people take it.", [["/rest-without-losing-income/", "Rest without losing income"], ["/paying-when-heat-strikes/insurance/", "Heat insurance and financial protection"]]],
  },
  questions: {
    all: ["Which heat measure is used here, WBGT or the heat index, who reads it, and how often?", "At what heat level do rest, water and shade change, and is that rest paid?", "Is heat illness here recorded as work-related, and who decides?"],
    employee: "Who at the workplace can stop work when heat is dangerous?",
    contract: "Which company answers for safety here: the agency, the contractor or the site?",
    platform: "Does the platform's injury cover include heat illness, and who on its side answers for safety?",
    informal: "In a heatwave, who could pay for a day of rest: a scheme, insurance, a buyer or a fund?",
  },
};
const APPLIES_MD = `${APPLIES.h} (a tool on the page): choose a country, where the work happens (outdoors, indoors, at home) and how it is arranged (employee, contract or agency worker, platform or gig worker, self-employed or informal). It lists the checked lines below that speak of that workplace, what was not found in them (Common Shade's reading, describing the lines, not the law), and questions to take to the workplace. It gives no score, and the not-legal-advice note travels with every result.`;

// ---------- readings (Common Shade's, labelled, links only, no new claims) ----------
const ESG_READING = [
  ["In the reporting formats read here, injuries are reported by kind and severity, not by cause. Heat illness can sit inside those totals without being named.", [["/act/workplace-heat-law/", "Workplace heat law in Asia"]]],
  ["Contract, gig and piece-rate workers are often outside a company's own workforce figures, yet they carry much of the heat its business depends on.", [["/heat-economy/where-costs-land/", "Where heat's costs land"], ["/rest-without-losing-income/", "Rest without losing income"]]],
  ["Two common summaries need care. The EU's due diligence directive was narrowed by Omnibus I in 2026 and applies to fewer companies, later. India's value-chain disclosures under BRSR Core became voluntary in March 2025, so supplier checks are not required by that rule.", [["/fund/banks-regulators/", "Banks and regulators"]]],
  ["Physical risk tools often map hazards to assets: a factory, a warehouse, a port. The people inside those buildings, and their pay when work stops, are a different question.", [["/fund/private-capital/", "Private capital and heat"], ["/paying-when-heat-strikes/insurance/", "Heat insurance"]]],
];
const LAW_READING = [
  ["Most rules protect people with an employer. Platform, contract, home-based and informal workers, who are most of the workforce in much of South Asia, are often reached only by advisories.", [["/home-is-also-the-workplace/", "Home is also the workplace"], ["/rest-without-losing-income/", "Rest without losing income"]]],
  ["A rest break protects health; pay during the break decides whether people take it.", [["/paying-when-heat-strikes/insurance/", "Heat insurance and financial protection"]]],
  ["Limits are set for healthy adults doing standard work. Older workers, pregnant women and persons with disabilities may need protection at lower levels.", [["/heat-and-disability/", "Disability and extreme heat"], ["/wet-bulb-wall/", "The wet-bulb wall"]]],
  ["Heat illness that is not recorded as work-related does not reach compensation, and does not show in company reports either.", [["/understand/corporate-esg/", "Corporate ESG and supply chains"]]],
];
// ---------- proposals (labelled: discussed, not adopted by any regulator) ----------
const ESG_PROPOSALS = [
  "A heat module in sustainability reporting, such as hours lost to heat, heat illness recorded as work-related and spending on cooling, for workers on the payroll and beyond it.",
  "Heat metrics in guidance on physical climate risk, so that workforce exposure is read beside exposure of assets.",
  "Buyers sharing the cost of cooling with suppliers, and heat targets in sustainability-linked loans.",
];
const LAW_PROPOSALS = [
  "Binding standards anchored in WBGT where only general duties apply today.",
  "Paid heat breaks, with parametric wage protection for workers paid by the piece or the day.",
  "Heatstroke and heat-related kidney injury treated as presumed work-related for outdoor and hot-indoor work.",
];
const ESG_LIMITS = [
  "This is a reading of published rules, standards and studies, not an audit of any company. Companies are not compared, rated or named.",
  "Rules change fast. Dates and scopes are as the sources state them; a later change may not show here yet.",
  "Figures stay in their source's frame and are never added together.",
];
const LAW_LIMITS = [
  "This overview is not exhaustive and is weighted to documents in English. A line appears only where the source's own words were found.",
  "Some lines rest on summaries by law firms or news outlets rather than the legal text itself; each names its source.",
  "Countries are not compared or ranked, and no rule here is a measure of a country's protection in practice.",
];
const ESG_LINKS = [["/act/workplace-heat-law/", "Workplace heat law in Asia"], ["/heat-and-security/", "Heat and security"], ["/fund/banks-regulators/", "Banks and regulators"], ["/fund/private-capital/", "Private capital and heat"], ["/understand/cooling-trap/", "The cooling trap"], ["/heat-economy/where-costs-land/", "Where heat's costs land"]];
const LAW_LINKS = [["/understand/corporate-esg/", "Corporate ESG and supply chains"], ["/heat-and-security/", "Heat and security (wet-bulb and WBGT)"], ["/actions/", "Practical actions"], ["/solutions/", "Solutions library"], ["/signals/", "Signals"]];

const ALL_ESG = () => ESG_SECTIONS.flatMap(s => s.list), ALL_LAW = () => LAW_SECTIONS.flatMap(s => s.list);
const ALL = () => [...ALL_ESG(), ...ALL_LAW()];
function heldBack() { return ALL().filter(c => !ok(c)).map(c => `${c.src[0]}: ${c.terms.join(" + ")}`); }
// the terms each staged source has to hold, for the stage script
function termsBySource() { const o = {}; ALL().forEach(c => c.src.forEach(s => { (o[s] = o[s] || []).push(...c.terms); })); Object.keys(o).forEach(k => { o[k] = [...new Set(o[k])]; }); return o; }

function md(site = SITE) {
  const sec = s => { const sh = gate(s.list).shown; return sh.length ? [`${s.h}:`, ...sh.map(c => `- ${c.text}`)] : []; };
  const read = r => r.map(([t, l]) => `- ${t} See: ${l.map(([u, x]) => `${x} ${site}${u}`).join("; ")}`);
  return [`## ${ESG.title}`, `${site}/${ESG.slug}/`, ESG.lede, NOT_INVEST, ASK_MD, "ESG in plain English (Common Shade's explainer):", ...PRIMER.map(([h, t]) => `- ${h}: ${t}`),
    ...ESG_SECTIONS.flatMap(sec), "What reporting does not yet see (Common Shade's reading):", ...read(ESG_READING),
    "Proposals under discussion (not adopted by any regulator):", ...ESG_PROPOSALS.map(t => `- ${t}`), "Limits:", ...ESG_LIMITS.map(t => `- ${t}`),
    "", `## ${LAW.title}`, `${site}/${LAW.slug}/`, LAW.lede, NOT_LEGAL, APPLIES_MD, "Four kinds of rule (Common Shade's explainer):", ...KINDS.map(([h, t]) => `- ${h}: ${t}`), HEAT_INDEX,
    ...LAW_SECTIONS.flatMap(sec), "What these rules do not yet reach (Common Shade's reading):", ...read(LAW_READING),
    "Proposals under discussion (not adopted law):", ...LAW_PROPOSALS.map(t => `- ${t}`), "Limits:", ...LAW_LIMITS.map(t => `- ${t}`)].join("\n");
}

module.exports = { ESG, LAW, ALIAS, id, C, F, APPLIES, APPLIES_MD, ASK, ASK_MD, ok, via, gate, NOT_INVEST, NOT_LEGAL, PRIMER, KINDS, HEAT_INDEX, ESG_SECTIONS, LAW_SECTIONS,
  ESG_READING, LAW_READING, ESG_PROPOSALS, LAW_PROPOSALS, ESG_LIMITS, LAW_LIMITS, ESG_LINKS, LAW_LINKS, ALL, ALL_ESG, ALL_LAW, heldBack, termsBySource, md, SITE };
