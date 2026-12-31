// Common Shade: the Institutional Lenses on money, three Fund pages that read how public finance, banks and regulators,
// and private capital see extreme heat in South and Southeast Asia: /fund/public-finance/, /fund/banks-regulators/ and
// /fund/private-capital/. From three page drafts and two source lists the owner shared on 6 December 2026
// (research/2026-12/fund-lenses/). One module holds the words the pages (tools/build-fund-lenses.js), the Understand
// hub's lenses grid and llms-full.txt share, so they never differ. Every line names the staged source it rests on and
// the exact terms verify-sources.yml has to find there (batch data/inbox/2026-12-fund-lenses/, staged by
// research/2026-12/fund-lenses/stage.js from termsBySource() below); a line whose terms were not all found is left out
// and named in the build output. A table row is a line too, with the same gate. A document on the lists already checked
// in an earlier batch keeps its id (ALIAS). The site's own reading is labelled, proposals are labelled, nothing is
// ranked, no person is named, and nothing here is financial, legal, regulatory or investment advice.
"use strict";
const G = require("./source-gate.js");
const SITE = require("./site-origin.js").SITE;

// a document on the owner's lists already checked in an earlier batch keeps that id
const ALIAS = { "fin-2024-swissre-sewa-payout": "hi-a-sr-women-workers" };
const id = s => ALIAS[s] || s;
// o.key names a line; o.over names the line a primary-text line replaces, once its own terms are found (the pattern of
// tools/esg-workplace-text.js, Phase 2); until then the earlier line stays
const C = (text, terms, src, o = {}) => ({ text, terms, src: [].concat(src).map(id), key: o.key || null, over: o.over || null });
// a table row: cells the site writes, then the line (the last cell) with its gate
const R = (cells, text, terms, src, o) => Object.assign(C(text, terms, src, o), { cells });
const via = c => c.src.find(s => G.found(s, c.terms)) || "";
const ok = c => !!(c.terms.length && via(c));
// a line named by a passing primary-text line (over) is replaced, so it is neither shown nor held
function gate(list) {
  const gone = new Set(list.filter(c => c.over && ok(c)).map(c => c.over)), shown = [], held = [];
  list.forEach(c => { if (c.key && gone.has(c.key)) return; (ok(c) ? shown : held).push(c); });
  return { shown, held };
}

// the three kinds of document, shown beside every line (the tiers in the shared lists)
// Sustainable Energy for All's heat work (research/2026-12/seforall-heat/claims.js, batch 2026-12-seforall-heat)
const SE = require("../research/2026-12/seforall-heat/claims.js");
// and the five organisations' heat work (research/2026-12/five-orgs/claims.js, batch 2026-12-five-orgs-heat)
const FO = require("../research/2026-12/five-orgs/claims.js");
// and the second set of organisations (research/2026-12/heat-orgs-2/claims.js, batch 2026-12-heat-orgs-2)
const H2 = require("../research/2026-12/heat-orgs-2/claims.js");
// every organisation wave in order (tools/org-lines.js), so a later wave needs no change here
const OL = require("./org-lines.js");
const SE_AT = (page, at) => [...SE.on(page), ...OL.on(page)].filter(l => l.at === at).map(l => C(l.text, l.terms, l.src));
const TIERS = {
  1: "Official document: a budget, a finance commission report, a regulator's circular or rules, a standard-setter's framework, or a project record",
  2: "Multilateral, industry or company report: a development bank, the IMF or ILO, a rating agency, a reinsurer or a bank's own disclosure",
  3: "Independent research: a university, a think tank, an association or the press",
};
const TIER_SHORT = { 1: "Official", 2: "Multilateral or industry", 3: "Independent" };
const READ = {
  h: "How to read these pages",
  body: "Each line rests on one document, named beside it with its kind: official documents, multilateral, industry or company reports, and independent research. A rule is described as binding only where its own words make it so. A line appears only where the document's own words were found. A document that does not mention heat does not show how an institution weighs heat: much risk work and spending is not published, and what is missing from public papers may still happen inside institutions.",
  advice: "These pages read published documents for understanding. They are not financial, legal, regulatory, credit or investment advice, and nothing here is an offer, a rating or a recommendation to buy, lend or insure.",
};

// ---------- /fund/public-finance/ ----------
const PF = {
  slug: "fund/public-finance", short: "Public finance and procurement", tag: "Public finance",
  title: "Public finance and extreme heat: what budgets show, and what they do not yet see",
  lede: "Heat reaches treasuries in two ways: through relief and power bills when it strikes, and through the money that could prepare for it. Read in their own words, budgets, finance commissions and audits across South and Southeast Asia show where heat has entered public finance, where it sits inside wider disaster and climate lines, and how money moves, or waits, between a fund and a ward.",
  desc: "How ministries of finance, finance commissions, cities and audits in South and Southeast Asia budget and buy for extreme heat, line by line in their own checked words, with Common Shade's reading of who public budgets do not yet reach, labelled proposals and every document with its check.",
};
PF.TABLE = { id: "snapshot", h: "Where heat sits in public finance, place by place", lede: "Each row is one document and what it shows. Places are listed alphabetically; a missing place means no line from it passed the check yet, not that nothing happens there.",
  cols: ["Place", "Instrument", "What the document shows"], rows: [
  R(["Bangladesh", "Climate budget report, Finance Division, 2025-26"], "Of the money allocated to the ministries and divisions it counts as climate-relevant, BDT 41,208.97 crore is designated specifically for climate-related initiatives. Heat appears among the health impacts the report describes, not as a budget line.",
    ["BDT 41,208.97 crore (BDT 412.09 billion) is designated specifically for climate-related initiatives", "extreme heat and cold-related diseases"], "pub-2025-bd-mof-climate-budget"),
  R(["India", "Sixteenth Finance Commission, 2026 to 2031"], "Recommends adding heatwaves and lightning to the national list of disasters.",
    ["we have recommended the inclusion of heatwaves and lightning among the national disasters"], "pub-2026-in-16fc-vol1"),
  R(["India", "Explanatory memorandum on the Commission's report"], "Records a recommended corpus of ₹2,04,401 crore for the State Disaster Response and Mitigation Funds together, and ₹79,406 crore for the national funds, for 2026-27 to 2030-31.",
    ["corpus of ₹2,04,401 crore for State Disaster Response Fund", "₹79,406 crore for award period 2026-27 to 2030-31"], "pub-2026-in-16fc-explanatory-memo"),
  R(["India", "Answer in Parliament, August 2026"], "The Ministry of Home Affairs has included heatwaves and lightning in the list of notified natural calamities, and heat wave mitigation projects are eligible under the disaster mitigation funds.",
    ["Ministry of Home Affairs has included heatwaves and lightning in the list of notified natural calamities", "Heat Wave Mitigation Projects are eligible under the Disaster Mitigation Funds"], "pub-2026-in-lok-sabha-q2541"),
  R(["India (Mumbai)", "Municipal climate budget, 2026-27"], "An estimated ₹20,730.04 crore of the city's capital expenditure is identified as climate-aligned, and urban heat is named among the city's five key climate risks.",
    ["an estimated ₹20,730.04 crore has been identified as climate-aligned", "urban heat, urban flooding, air pollution, coastal risk, and landslides, are five key climate risks"], "pub-2026-bmc-climate-budget"),
  R(["Philippines", "Local climate budget tagging"], "A joint circular of the budget department, the Climate Change Commission and the local government department introduced local climate budget tagging in 2015, so local governments can code climate-related programmes and projects.",
    ["local climate budget tagging was introduced in 2015"], "pub-2025-wb-ph-ccet-audit"),
  R(["Singapore", "Building energy efficiency"], "The buildings authority reports that its highest-performing buildings have reached a 72% improvement in energy efficiency from 2005 levels, against an 80% target for 2030, and that more than 40 buildings have adopted alternative cooling technologies.",
    ["achieved 72% improvement in energy efficiency from 2005 levels", "More than 40 buildings in Singapore have adopted ACTs"], "pub-2026-sg-bca-ee-study"),
  R(["Sri Lanka", "IMF programme review, 2026"], "The review gives access to about US$695 million and records that prior actions on restoring fuel and electricity cost-recovery pricing were met.",
    ["about US$695 million", "restoring fuel and electricity cost-recovery pricing were met"], "pub-2026-imf-sri-lanka-eff"),
  R(["Viet Nam", "National Cooling Action Plan, 2025"], "Cooling used 71.38 TWh, 25.2% of the country's generated and purchased power, and the plan expects the sector's emissions to double by 2050.",
    ["71.38 TWh", "representing 25.2% of Vietnam", "Emissions to double by 2050"], "pub-2025-vn-ncap"),
] };
PF.SECTIONS = [
  { id: "india", h: "India: heat enters the disaster funds, and the question of spending", lede: "Naming heat as a disaster opens money for relief and for preparation. How fast the preparation money moves is a separate question.", list: [
    C("A World Bank review prepared for the Commission found that around 23.8% of the State Disaster Mitigation Fund allocated in the previous award period had been used by 31 March 2024.",
      ["around 23.8% of funds have been utilized, as on 31st March 2024"], "pub-2025-wb-16fc-drm-review"),
    C("The Commission read States' spending on disaster relief from what they booked under major head 2245 of their accounts, the line that makes relief spending visible.",
      ["major head (MH) 2245"], "pub-2026-in-16fc-vol1"),
    C("A 2026 study by the Centre for Budget and Governance Accountability with Greenpeace India tracked ₹8.57 lakh crore across 130 Union schemes and found around 10% allocated to schemes directly relevant to heat.",
      ["tracked across 130 schemes", "around 10% is allocated to schemes identified as directly relevant"], "pub-2026-cbga-greenpeace-budget"),
    C("The same study reports that India has no dedicated national budget framework or scheme focused only on heat.",
      ["India currently has no dedicated national budget framework or financial scheme"], "pub-2026-cbga-greenpeace-budget"),
    C("Prayas notes that heat stress comes from humidity, warm nights and long exposure, not maximum daytime temperature alone, and that a singular focus on heatwave thresholds can miss it.",
      ["interplay of humidity, warm nights, and prolonged exposure to heat", "A singular focus on heatwave thresholds stands to disregard"], "pub-2026-prayas-heat-notification"),
    C("It cites studies suggesting that a 1 °C rise in mean temperature can reduce the incomes of informal workers by up to 16%.",
      ["reduce the incomes of informal workers by up to 16%"], "pub-2026-prayas-heat-notification"),
  ] },
  { id: "flows", h: "From allocation to delivery", lede: "Money allocated is not money spent. Audits and reviews show where it slows.", list: [
    C("Transparency International Bangladesh's 2025 study of climate finance found that 21 of 51 internationally funded projects it examined were extended, with their average duration rising from 1,958 to 2,978 days.",
      ["21 out of 51 (41.2 percent were extended", "average duration increasing from 1,958 to 2,978 days"], "pub-2025-tib-bd-climate-governance"),
    C("The same study examined 891 projects under the Bangladesh Climate Change Trust.",
      ["Data on 891 projects under the Bangladesh Climate Change Trust"], "pub-2025-tib-bd-climate-governance"),
    ...SE_AT("public-finance", "flows"),
  ], go: [["/heat-economic-risk/#benefit-figure", "How to read a benefit figure before it goes into a budget note"], ["/plan/#money-to-people", "From money spent to people protected"]] },
  { id: "procurement", h: "Buying cooling at public scale", lede: "Where subsidies meet budget limits, public buyers shape markets through concessions, codes and their own buildings.", list: [
    C("Andhra Pradesh tendered district cooling for its government complex in 2018 as a 32-year public-private concession for 20,000 RT; Tabreed was selected and the concession was signed in 2019.",
      ["32-year public-private partnership (PPP) concession, targeting a capacity of 20,000 RT", "concession was signed in 2019"], "pub-2024-iki-amaravati-dcs"),
    C("Tabreed committed to design the system for a 50% reduction in electricity demand for cooling.",
      ["deliver 50% electricity demand reduction for cooling"], "pub-2024-iki-amaravati-dcs"),
    C("The same document records a 32-year concession, secured in 2023, for 125,000 RT of district cooling at Hyderabad.",
      ["32-year concession to develop", "125,000 RT"], "pub-2024-iki-amaravati-dcs"),
    C("EESL's E-NIRMAN offers a package of energy-efficient appliances for new PMAY homes, under an agreement for 5 lakh houses in Andhra Pradesh; its super-efficient air conditioner programme records 3,146 air conditioners sold. Bundling efficiency into public housing reaches households that buying one appliance at a time does not.",
      ["Modern Appliances for New PMAY Homes", "(5 Lac Houses)", "3,146 nos. ACs sold"], "cool-2026-eesl-corporate-presentation"),
    C("Singapore's Climate Friendly Households Programme, a joint initiative of the National Environment Agency and PUB, lets eligible households claim a total of $400 (Singapore dollars) in Climate Vouchers towards 12 types of energy- and water-efficient appliances and fittings; the vouchers are valid until 31 December 2027.",
      ["joint initiative by NEA and PUB", "can claim a total of $400 worth of Climate Vouchers", "12 types of energy- and water-efficient appliances and fittings", "The Climate Vouchers are valid until 31 December 2027"], "nx-sg-cfhp"),
  ] },
  { id: "missed", h: "Who public budgets reach, and who they do not yet reach", lede: "Heat costs fall hardest where public money is thinnest.", list: [
    C("The World Bank's A Livable Future reports that informal workers' earnings fall about 40 percent during a heatwave.",
      ["earnings fall about 40 percent during a heatwave"], "pub-2026-wb-livable-future"),
    C("It finds that almost 250 million people across South Asia live in informal housing that provides essentially no protection from heat.",
      ["almost 250 million people live in informal housing that provides essentially no protection from heat"], "pub-2026-wb-livable-future"),
    C("It reports that heat early warning systems have a benefit-cost ratio of 50:1 in Indian cities.",
      ["Heat early warning systems have a", "cost ratio of 50:1 in Indian cities"], "pub-2026-wb-livable-future"),
    C("In April 2026 India's Ministry of Labour and Employment issued a nationwide heatwave advisory for workers, setting out measures such as rescheduled working hours, drinking water, rest areas and cooling of workplaces.",
      ["Issues Nationwide Heatwave Advisory to Protect Workers and Labourers", "provision for rest areas and cooling of work places"], "pub-2026-in-labour-advisory"),
  ] },
];
PF.READING = [
  ["In the budgets read here, heat mostly sits inside wider lines: disaster relief, climate tags, power subsidies. Naming heat as a disaster makes relief possible; a line that tracks what is spent on preparing for heat, from allocation to delivery, is harder to find.", [["/plan/", "Plan a heat response"], ["/heat-economy/where-costs-land/", "Where heat's costs land"]]],
  ["Relief money moves when a disaster is declared. Preparation money, for cool roofs, shade, shelters and warnings, depends on projects being ready and audit rules being clear, which is where local governments say they need help.", [["/solutions/", "Solutions library"], ["/heat-economy/who-keeps-it-running/", "Who keeps it running"]]],
  ["Most of the people heat harms most are outside the budget lines read here: informal and outdoor workers, tenants in informal settlements, small towns without credit ratings, rural clinics, persons with disabilities and the women who carry care through hot weeks.", [["/rest-without-losing-income/", "Rest without losing income"], ["/heat-and-disability/", "Disability and extreme heat"], ["/care-through-heat/", "Care through heat"]]],
  ["Heat pushes power demand up just as it pushes earnings down, so treasuries feel it on both sides: in the cost of keeping power on, and in the incomes and taxes that fall.", [["/heat-economic-risk/", "Heat as an economic risk"], ["/social-protection/", "Who could help a household through a hot season"]]],
];
PF.PROPOSALS = [
  "A heat or cooling sub-code inside the financial management systems treasuries already run, so spending on preparation can be followed from allocation to delivery.",
  "Ready-made project designs for heat mitigation that local governments can adapt, so mitigation windows can be spent without fear of audit findings.",
  "Public buildings, schools and clinics as first buyers of passive cooling and efficient fans and chillers, with codes linked to building permits.",
  "Moving part of emergency spending toward arrangements agreed before the heat: early warning, targeted cooling support for households and co-funded wage protection for informal workers.",
];

// ---------- /fund/banks-regulators/ ----------
const BR = {
  slug: "fund/banks-regulators", short: "Banks, microfinance and regulators", tag: "Banks and regulators",
  title: "Banks, microfinance and regulators: how financial supervision sees extreme heat",
  lede: "Heat reaches a loan before it reaches a balance sheet: a hot week cuts a borrower's earnings, and repayments follow. Read in their own words, the circulars, stress tests, insurance rules and industry reviews across South and Southeast Asia show where heat has entered financial supervision, where it sits beside floods and cyclones, and where the last mile of credit is still outside the frame.",
  desc: "How central banks, banks, microfinance institutions and insurance regulators in South and Southeast Asia treat extreme heat, line by line in their own checked words, with instruments already working, Common Shade's reading of what supervision does not yet see, labelled proposals and every document with its check.",
};
BR.TABLE = { id: "supervisors", h: "What supervisors have written about heat", lede: "Each row is one document and what its words show. Jurisdictions are listed alphabetically; none is compared with another.",
  cols: ["Jurisdiction", "Document", "What it says"], rows: [
  R(["Bangladesh", "Bangladesh Bank, climate risk management guideline, 2025"], "Names heat stress among the climate risks the country faces, with cyclones, flooding and droughts, and lists heatwaves among physical risks that can impair asset quality and reduce collateral values.",
    ["cyclones, flooding, droughts, heat stress", "physical risks (e.g., floods, cyclones, heatwaves)", "impair asset quality, reduce collateral values"], "fin-2025-bb-climate-risk-guideline"),
  R(["Bangladesh", "Bangladesh Bank, sustainable finance policy, 2023"], "Lists heat and temperature management, and air ventilation and circulation efficiency, among eligible activities; records a sustainable finance target of 20% of total loan disbursement and a BDT 4 billion refinance scheme for environment-friendly products.",
    ["Heat and temperature management", "Air ventilation and circulation efficiency", "Sustainable Finance target is 20% of total loan disbursement", "Refinance Scheme for Environment Friendly Products/Projects/Initiatives (BDT 04 billion)"], "fin-2023-bb-sfd-policy"),
  R(["Global", "Basel Committee on Banking Supervision, 2025"], "Published a framework for the voluntary disclosure of climate-related financial risks.",
    ["A framework for the voluntary disclosure of climate-related financial risks"], "fin-2025-bcbs-voluntary-disclosure", { key: "bcbs" }),
  R(["Global", "Basel Committee on Banking Supervision, framework, June 2025"], "Its framework for the voluntary disclosure of climate-related financial risks asks banks to describe the chronic and acute events they select, giving flooding, subsidence, coastal erosion, rising sea levels, hurricanes and wildfires as examples, and leaves the regions subject to physical risk to national supervisors.",
    ["A framework for the voluntary disclosure of climate-related financial risks", "flooding, subsidence, coastal erosion, rising sea levels, hurricanes and wildfires", "are as determined by national supervisors at a jurisdictional level"], "nx-bcbs-framework", { over: "bcbs" }),
  R(["India", "Reserve Bank of India, climate stress test, 2024"], "Frames heatwaves among acute physical risks, but the hazards chosen for the banks' exercise were flood and cyclone.",
    ["floods, heatwaves, landslides, storms, and wildfires", "chosen physical risk hazards, i.e., Flood and Cyclone"], "fin-2024-rbi-climate-vast"),
  R(["India", "Reserve Bank of India, climate directions, 2025"], "For the purpose of these directions, commercial banks exclude small finance banks, payment banks and local area banks.",
    ["other than Small Finance Banks, Payment Banks, and Local Area Banks"], "fin-2025-rbi-climate-master-directions"),
  R(["India", "Reserve Bank of India, priority sector lending directions"], "Sets a total priority sector target of 40 per cent of adjusted net bank credit, across categories including agriculture, small enterprises, housing, social infrastructure and renewable energy.",
    ["Total Priority Sector 40 per cent of ANBC", "categories under priority sector are as follows"], "fin-2025-rbi-psl-master-directions"),
  R(["India", "IRDAI, rural and social sector obligations"], "Insurers together are to cover 25,000 gram panchayats in 2025-26, rising to 50,000 in 2026-27.",
    ["collectively cover 25,000 GPs", "the target increases to 50,000 GPs"], "fin-2025-irdai-rsso-circular", { key: "irdai" }),
  R(["India", "IRDAI, master circular on rural, social sector and motor third party obligations, July 2025"], "The 2025 master circular has insurers together cover 25,000 gram panchayats in 2025-26 and 50,000 in 2026-27, working toward full saturation of each gram panchayat, and are to capture each village's local government code when they underwrite, to measure the rural obligation.",
    ["IRDAI/NL/CIR/RSS/85/07/2025", "2025-26 25000", "2026-27 50000", "full saturation of the Gram Panchayat", "capture Village LGD Code at underwriting level"], "nx-irdai-rsso", { over: "irdai" }),
  R(["Indonesia", "OJK, Climate Risk and Banking Resilience Assessment, 2026"], "Released to strengthen the banking sector's resilience against transition and physical risks from climate change.",
    ["Climate Risk and Banking Resilience Assessment (CBRA)", "resilience against transition and physical risks"], "fin-2026-ojk-cbra-crms"),
  R(["Malaysia", "Bank Negara Malaysia, climate risk stress test methodology, 2024"], "Names heatwaves among acute physical risks, asks banks to assess quantitatively how climate risk could change borrowers' repayment ability, collateral value or loan recovery, and notes that households' probability of default can rise through loss of income.",
    ["heatwaves, landslides, floods, wildfires and storms", "repayment ability, collateral value, or loan recovery", "probability of default (e.g., loss of income)"], "fin-2024-bnm-crst-methodology"),
  R(["Philippines", "Insurance Commission, Circular Letter 2015-53"], "Its rules for parametric microinsurance allow triggers built on temperature and relative humidity, require a fallback mechanism if the primary data source fails, and require claims to be paid within ten working days of a complete submission.",
    ["Temperature (degrees Celcius)", "Relative humidity (percentage)", "fallback mechanism to determine the trigger", "claims shall be payable within ten (10) working days"], "fin-2015-ph-ic-cl53-microagri"),
  R(["Thailand", "Bank of Thailand, annual report, 2024"], "Its first pilot test in 2024 focused on physical risk with 11 banks, preparing for a scenario of severe and sudden major flooding in 2030.",
    ["initial pilot test in 2024 focused on physical risk and involved 11 banks", "severe and sudden major flooding in 2030"], "fin-2024-bot-annual-report"),
] };
BR.SECTIONS = [
  { id: "banks", h: "Banks' own disclosures", lede: "Banks increasingly describe physical climate risk; figures for heat-related losses are harder to find.", list: [
    C("UOB's 2024 sustainability report lists heat waves among acute physical risks, notes that more frequent and severe heat waves could have wide-ranging economic effects, and describes a bottom-up climate stress test approach developed in 2022.",
      ["such as heat waves, typhoons, floods and bushfires", "heat waves could have wide-ranging economic effects", "bottom-up climate stress test modelling approach in 2022"], "fin-2024-uob-sustainability"),
    C("Bank Negara Malaysia's methodology suggests institutions may study the correlation between near-surface air temperature, heat waves and mortality rates.",
      ["correlation between near-surface air temperature, heat waves, and mortality rates"], "fin-2024-bnm-crst-methodology"),
    C("A 2026 commentary in Mongabay India, whose views are its author's, reports that Union Bank of India now treats heat as one of 13 key climate hazards, and describes the draft climate risk disclosure directions as requiring banks to map and stress-test heat exposure.",
      ["now treats heat as one of 13 key climate hazards", "Draft Climate Risk Disclosure directions compel banks to map and stress-test heat exposure"], "fin-2026-mongabay-banks-heat-commentary"),
  ] },
  { id: "microfinance", h: "Microfinance: heat in the repayment story", lede: "In India's microfinance sector, heat appears in the industry's own account of a hard year, beside other causes.", list: [
    C("The Microfinance Industry Network's 2025 review describes 2024-25 as a year of challenge, citing a combination of heatwave and other pressures, and notes the long and extreme heatwave of the year's first quarter.",
      ["A combination of heatwave", "long and extreme heatwave during the first quarter of FY 2024-25"], "fin-2025-mfin-micro-matters"),
    C("CRISIL Ratings attributes a fall in average monthly collection efficiency to about 96% in the first quarter to a blend of factors that includes elections and an intense heat wave.",
      ["elections and intense heat wave", "collection efficiency dropping to ~96%"], "fin-2024-crisil-mfi-heat"),
    C("The same commentary reports that approximately 60% of India's ₹3.81 trillion microfinance portfolio is in agriculture and allied activities, and that the borrowers most exposed to heat stress include microfinance clients, agricultural households and gold-loan borrowers.",
      ["Approximately 60%", "₹3.81 trillion microfinance portfolio is concentrated in agriculture and allied activities", "borrower segments most exposed to heat stress", "agricultural households, gold-loan borrowers and self-employed workers in the informal economy"], "fin-2026-mongabay-banks-heat-commentary"),
  ] },
  { id: "prices", h: "Heat, food prices and monetary policy", lede: "Central bank research now traces heat into food prices, the part of inflation that weighs most on poorer households.", list: [
    C("A one-unit increase in temperature deviation adds 2.60 to the momentum of India's vegetable prices, against 0.07 for rainfall, an RBI Bulletin study estimates.",
      ["add 0.07 and 2.60, respectively, to the CPI-Vegetables momentum"], "agri-2025-rbi-vegetable-inflation"),
    C("Climate-related food price increases in India remain statistically significant for up to nine months, and temperature shocks produce a delayed but persistent rise in core inflation concentrated in urban markets, CETEx at LSE finds.",
      ["remain statistically significant for up to nine months", "persistent rise in core inflation that is concentrated in urban markets"], "agri-2026-cetex-india-food-inflation"),
    C("The same study suggests the RBI could explicitly incorporate climate resilience into its Priority Sector Lending framework, to direct concessional credit towards adaptation.",
      ["incorporating climate resilience into its Priority Sector Lending framework"], "agri-2026-cetex-india-food-inflation"),
  ] },
  { id: "working", h: "Instruments already working", lede: "Some instruments that reach people facing heat already exist. Each is described as its own record shows.", list: [
    C("SEWA's heat and excessive rainfall cover, assessed by the ILO, covered 21,000 members from April 2025 to April 2026, with weekly heat phases, a premium of ₹633 (US$ 7.44) per member and payouts at a loss ratio of about 71 per cent.",
      ["covered 21,000 members from 25 April 2025 to 24 April 2026", "The premium was ₹633 (US$ 7.44) per member", "corresponding to a loss ratio of about 71 per cent"], "fin-2026-ilo-sewa-resilience"),
    C("Its heat and cyclone cover reached 225,000 informal women workers across 34 districts; the cyclone layer, added for 51,000 members, paid out at a loss ratio of about 2.27 per cent.",
      ["The product covered 225,000 informal women workers across 34 districts", "A cyclone layer was added for 51,000 members", "yielding a loss ratio of approximately 2.27 per cent"], "fin-2026-ilo-sewa-resilience"),
    C("Mahila Housing Trust, a 2026 Earthshot Prize finalist, uses reflective roof coatings that can lower indoor temperatures by up to 5°C, and 49,000 women across Delhi and Gujarat have received its parametric heat insurance.",
      ["The Earthshot Prize 2026 Finalist", "lower indoor temperatures by up to 5°C", "49,000 women across Delhi and Gujarat have received this insurance"], "fin-2026-earthshot-mht"),
    C("The Green Climate Fund's FP241 finances mitigation and adaptation projects in Indian small and medium enterprises.",
      ["Financing Mitigation and Adaptation Projects (FMAP) in Indian MSMEs"], "fin-2024-gcf-sidbi-fp241"),
  ] },
];
BR.READING = [
  ["In the supervisory documents read here, heat is often named among physical risks, but the exercises that turn risk into numbers mostly model floods and cyclones. A hot season that cuts earnings for weeks does not look like a flood on a balance sheet.", [["/story/#loops", "Vicious cycles"], ["/heat-economy/where-costs-land/", "Where heat's costs land"]]],
  ["Heat reaches lenders through borrowers' working hours, health and stock. The industry reviews read here name heat beside elections and debt stress, so its own share in missed repayments is not separated out.", [["/finance/#fin-lenders", "When heat reaches lenders, a short film"], ["/rest-without-losing-income/", "Rest without losing income"], ["/who-is-at-risk/", "Who is at risk"]]],
  ["The lenders closest to people living with heat, small banks, cooperatives and microfinance institutions, sit partly outside the climate rules read here. That is where a heat shock is felt first.", [["/paying-when-heat-strikes/", "Paying when heat strikes"], ["/social-protection/", "Who could help a household through a hot season"]]],
  ["Rules for parametric insurance already exist in the region. Whether a payout reaches a worker in time, and matches the heat that stopped their work, depends on the trigger and the data behind it.", [["/paying-when-heat-strikes/insurance/", "Heat insurance and financial protection"], ["/paying-when-heat-strikes/insurance/how-it-works/", "How it works"]]],
];
BR.PROPOSALS = [
  "A heat module inside existing climate stress tests that turns local temperature, humidity and lost working hours into borrower cash-flow shocks, and lets verified cooling investments reduce stressed losses.",
  "Naming heat adaptation and passive cooling as eligible inside existing priority lending and green finance categories.",
  "Counting parametric heat and wage cover, with independent data and prompt payouts, toward existing rural and social insurance obligations.",
  "An agreed approach for short repayment deferrals when a verified heat trigger fires, so lenders closest to borrowers do not carry the shock alone.",
];

// ---------- /fund/private-capital/ ----------
const PC = {
  slug: "fund/private-capital", short: "Private capital and markets", tag: "Private capital",
  title: "Private capital and extreme heat: what investors price, and what they cannot yet see",
  lede: "Private money already moves where heat threatens contracted cash flows: district cooling, cold chains, efficient buildings. Read in their own words, investors' studies, deal records and development finance documents show where capital is going, what it measures, and why the losses heat causes in homes and informal work remain hard to finance.",
  desc: "How asset owners, infrastructure and venture investors, development finance and reinsurers see extreme heat in South and Southeast Asia, line by line in their own checked words, with Common Shade's reading of what markets do not yet see, labelled proposals and every document with its check.",
};
PC.TABLE = { id: "deals", h: "Where capital is moving", lede: "Each row is one record of an investment, fund or platform, as its own document describes it. Listed by kind of protection, then by name; none is compared with another.",
  cols: ["Kind", "Record", "What it shows"], rows: [
  R(["Climate venture capital", "ADB Ventures Investment Fund 2"], "Invests in early-stage, technology-driven companies that enhance climate resilience, up to $4 million per investment, and aims to mobilise at least $200 million in private capital through co-investments.",
    ["invests in early-stage, technology-driven companies that enhance climate resilience", "up to $4 million per investment", "mobilize at least $200 million in private capital"], "fin-2025-adb-ventures-fund-2"),
  R(["Cold chains", "Celcius Logistics, Series B, 2025"], "Raised Rs 250 crore in Series B funding to expand its cold chain network.",
    ["Celcius Logistics raises Rs 250 Cr in Series B funding to expand cold chain network"], "fin-2025-celcius-series-b"),
  R(["Cooling efficiency", "Actis and bbp, 2025"], "Actis acquired bbp, which reports more than 400,000 refrigeration tons of cooling systems optimised across 9 markets and says space cooling typically uses up to 60% of an asset's energy in Asia.",
    ["Actis acquires", "more than 400,000 RT of cooling systems optimised across 9 markets", "Space cooling typically consumes up to 60%"], "fin-2025-actis-bbp-acquisition"),
  R(["District cooling", "IFC and Tabreed Asia"], "IFC's project record describes an equity investment of US$25 million for a 25% stake in a district cooling company, to deploy around 90,000 refrigeration tons of cooling in India and other Asian markets.",
    ["equity investment of US$25 million by IFC for a 25% stake in a District Cooling Company", "around 90,000 refrigeration tons (RT) of cooling capacity"], "fin-2024-ifc-tabreed-asia"),
  R(["Energy as a service", "PIDG and August Energy, 2025"], "Launched a USD 30 million platform for decarbonisation through energy-as-a-service across Southeast Asia.",
    ["PIDG and August Energy launch USD 30 million platform", "energy-as-a-service across Southeast Asia"], "fin-2025-pidg-august-energy-sea"),
  R(["Guarantees", "ADB IF-CAP"], "For every $1 of guarantees, ADB says it can accelerate up to $5 of climate finance, for mitigation and adaptation.",
    ["For every $1 of guarantees, ADB will be able to accelerate up to $5"], "fin-2024-adb-ifcap"),
  R(["Sustainability fund", "Green Climate Fund, SAP037"], "The Green Climate Fund supports the Avaana Sustainability Fund, a cross-cutting project under implementation.",
    ["SAP037: Avaana Sustainability Fund", "Under implementation"], "fin-2024-gcf-avaana-sap037"),
] };
PC.SECTIONS = [
  { id: "models", h: "Where investors' models already see heat", lede: "Asset owners and researchers now tie heat to costs, working time and asset values.", list: [
    C("A 2024 study by S&P Global, published with GIC, estimates that physical climate risks could cost up to US$559 billion by 2050, 28% of the real estate asset value in the S&P Global REIT Index, under a medium-high scenario.",
      ["could cost up to US$559 billion by 2050", "28% of real estate asset value in the S&P Global REIT Index"], "fin-2024-gic-sp-reit-heat"),
    C("It estimates that 89% of the index's assets will be materially exposed to extreme heat by the 2050s.",
      ["89% of S&P REIT Index constituent assets will be materially exposed to extreme heat"], "fin-2024-gic-sp-reit-heat"),
    C("Cornell's Global Labor Institute found heat stress associated with an average 4.1% loss in working-time productivity in the Bangladeshi garment factories it studied, and estimated USD 239 million in capital expenditure to remediate high heat stress across the export industry, with an average payback of 4.4 years in its worst-case scenario.",
      ["associated with an average 4.1% loss in", "USD 239 million in capital expenditure", "the average payback period is 4.4 years"], "fin-2026-cornell-gli-garments"),
    C("The World Bank's A Livable Future estimates that extreme heat already erases the equivalent of 31 million full-time jobs a year in South Asia.",
      ["erasing the equivalent of 31 million full-time jobs a year in South Asia"], "pub-2026-wb-livable-future"),
    C("It projects the sustainable cooling market across developing economies to exceed US$600 billion a year by 2050, with India alone an estimated US$1.6 trillion opportunity by 2040.",
      ["projected to exceed US$600 billion a year by 2050", "US$1.6 trillion opportunity by 2040"], "pub-2026-wb-livable-future"),
  ] },
  { id: "risk", h: "Insurance and risk transfer", lede: "Reinsurance has begun to reach people facing heat through parametric cover, paired with trusted local organisations.", list: [
    C("In 2024, 92% of the 50,000 workers enrolled in a women's climate shock insurance initiative with SEWA received insurance payments after extreme heat, Swiss Re reports.",
      ["Ninety-two percent of the 50,000 at-risk workers enrolled in the Women's Climate Shock and Insurance and Livelihoods Initiative (WCS) received insurance payments"], "fin-2024-swissre-sewa-payout"),
    C("The workers in that initiative earn an average of three dollars a day.",
      ["earning an average of three dollars per day"], "fin-2024-swissre-sewa-payout"),
  ] },
  { id: "shared-cooling", h: "Shared cooling and cooling at the farm gate", lede: "Planned capacity and proven business models are not the same thing; the documents say where each stands.", list: [
    C("District cooling at GIFT City, Gandhinagar, has a planned capacity of 180,000 TR, which India's district cooling roadmap cites as a proof of concept; planned capacity is not capacity in use.",
      ["planned capacity of 180,000 TR"], "cool-2025-bee-dcs-roadmap"),
    C("For off-grid farm and rural cooling, the World Bank's energy programme notes that some technologies are still emerging and unproven in many markets, and points to working capital finance for suppliers among the ways to reach small farmers.",
      ["still emerging and unproven in many markets", "working capital finance to suppliers"], "agri-2024-wb-esmap-offgrid-cooling"),
  ] },
];
PC.READING = [
  ["Capital moves where heat threatens a contract: a building's power bill, a cold store's spoiled stock, a factory's lost output. Losses that fall in homes and informal work, a worker's lost day or a clinic visit, produce no cash flow to finance against.", [["/heat-economy/where-costs-land/", "Where heat's costs land"], ["/heat-economy/businesses/", "Businesses offering protection from heat"]]],
  ["Even where cooling pays for itself within a few years, smaller suppliers may lack long-term local-currency loans, and the buyers who would gain from cooler factories are rarely the ones asked to pay.", [["/market-heat/", "Market heat"], ["/heat-economy/who-keeps-it-running/", "Who keeps it running"]]],
  ["Cooling bought without passive design and clean power can push heat and peak demand onto the streets and homes around it. What protects one building is not always what protects a neighbourhood.", [["/solutions/", "Solutions library"], ["/cooling-investment-india/", "Cooling India, read for action"]]],
  ["Concessional and public money often takes the first risk so private money can follow. Where it does, who benefits, and who keeps the protection running, is worth asking each time.", [["/opportunities/", "Heat Opportunities"], ["/heat-economy/money/", "Money for heat resilience"]]],
];
PC.PROPOSALS = [
  "First-loss and guarantee capital from public and development funders to make smaller cooling and retrofit loans bankable.",
  "Aggregating many small retrofits into one portfolio, through utilities or cooling-as-a-service contracts, so they reach the size investors look for.",
  "Risk pools that pair parametric wage protection with physical passive cooling, so a payout and a cooler home arrive together.",
];

const PAGES = [PF, BR, PC];
const LINKS = [["/paying-when-heat-strikes/", "Paying when heat strikes"], ["/opportunities/", "Heat Opportunities"], ["/heat-economic-risk/", "Heat as an economic risk, read for action"], ["/understand/#lenses", "Institutional and system lenses"], ["/understand/corporate-esg/", "Corporate ESG and supply chains"]];
const LIMITS = [
  "This is a reading of published documents, not a survey of what institutions do. Much budgeting, lending and risk work is not public.",
  "This collection is not exhaustive, and it is weighted to documents in English. A line appears only where the document's own words were found.",
  "Figures stay in their source's frame and currency: an allocation is not spending, a target is not an outcome, a fund's size is not money reaching people, and none is added to another or converted.",
  "Places, institutions, funds and companies are not compared or ranked, and no document is a measure of a country's preparedness.",
];

// ---------- the lenses: Understand's bridge to the institutional readings ----------
const LENSES = {
  id: "lenses", h: "Institutional and system lenses: how power sees extreme heat",
  lede: "Defence ministries, treasuries, central banks and investors each read heat through their own models, and cooling markets and food systems carry heat in their own ways. These pages read the documents in their own checked words, then ask what each lens does not yet see about the people who live with heat.",
  cards: [
    { u: "/understand/cooling-trap/", t: "The cooling trap", d: "How air conditioners, refrigerants, power grids and passive cooling work together, and who the market leaves out." },
    { u: "/understand/food-and-agriculture/", t: "Food, seeds and cold chains", d: "How heat moves from seed to farm to market to a household's budget, and where that chain has been broken." },
    { u: "/heat-and-security/", t: "Heat and security", d: "What defence and intelligence documents see about heat, and what they miss." },
    { u: "/fund/public-finance/", t: "Public finance and procurement", d: "What budgets, finance commissions and audits show about heat, and who they do not yet reach.", tag: "Fund" },
    { u: "/fund/banks-regulators/", t: "Banks, microfinance and regulators", d: "How financial supervision and lenders see heat, and where the last mile is outside the frame.", tag: "Fund" },
    { u: "/fund/private-capital/", t: "Private capital and markets", d: "What investors price, where capital is moving, and what markets cannot yet see.", tag: "Fund" },
  ],
};

const ALL = p => [...p.TABLE.rows, ...p.SECTIONS.flatMap(s => s.list)];
const EVERY = () => PAGES.flatMap(ALL);
function heldBack(p) { return gate(ALL(p)).held.map(c => `${c.src[0]}: ${c.terms.join(" + ")}`); }
// the terms each staged source has to hold, for the stage script
function termsBySource() { const o = {}; EVERY().forEach(c => c.src.forEach(s => { (o[s] = o[s] || []).push(...c.terms); })); return o; }
const tierOf = (sid, docs) => { const d = docs.find(x => x.sid === sid); return d ? d.tier : 0; };

function md(p, site = SITE) {
  const sec = s => { const l = gate(s.list).shown; return l.length ? [`${s.h}:`, ...l.map(c => `- ${c.text}`)] : []; };
  const rows = gate(p.TABLE.rows).shown;
  return [`## ${p.title}`, `${site}/${p.slug}/`, p.lede, READ.advice,
    ...(rows.length ? [`${p.TABLE.h}:`, ...rows.map(c => `- ${c.cells.join(", ")}: ${c.text}`)] : []),
    ...p.SECTIONS.flatMap(sec),
    "What these documents do not yet see (Common Shade's reading, not the documents'):", ...p.READING.map(([t, l]) => `- ${t} See: ${l.map(([u, x]) => `${x} ${site}${u}`).join("; ")}`),
    "Proposals, not findings (options the documents point to, not tested here):", ...p.PROPOSALS.map(t => `- ${t}`),
    "Limits:", ...LIMITS.map(t => `- ${t}`)].join("\n");
}
function lensesMd(site = SITE) {
  return [`## ${LENSES.h}`, `${site}/understand/#lenses`, LENSES.lede, ...LENSES.cards.map(c => `- ${c.t}: ${c.d} ${site}${c.u}`)].join("\n");
}

module.exports = { PAGES, PF, BR, PC, ALIAS, id, TIERS, TIER_SHORT, READ, LINKS, LIMITS, LENSES, ALL, EVERY, ok, via, gate, heldBack, termsBySource, tierOf, md, lensesMd, SITE };
