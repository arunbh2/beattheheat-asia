// Common Shade: the World Bank's two 2026 reports on urban heat in South Asia, read for action.
//   /a-livable-future/       "A Livable Future: Protecting Jobs and Growth from Extreme Heat in South Asia's Cities" (July 2026)
//   /heat-risk-assessment/   "Urban Heat: Assessing Risks and Identifying Interventions", a Gap Fund Technical Note (March 2026)
// One module holds the words both pages and llms-full.txt share, so they never differ. Every figure names the staged
// source it rests on and the exact terms verify-sources.yml found there (batch data/inbox/2026-12-wb-heat/, staged by
// research/2026-12/wb-heat/stage.js); a line whose terms were not all found is left out and named in the build output.
// The reports' words are the World Bank's; the site's own reading is labelled. No country, city or plan is ranked: the
// report's examples are examples, and its figures stay in the report's frame.
"use strict";
const G = require("./source-gate.js");
const SITE = require("./site-origin.js").SITE;

const LF = { slug: "a-livable-future", src: "wb-lf",
  title: "A Livable Future, read for action",
  short: "A Livable Future (World Bank, 2026)",
  report: "A Livable Future: Protecting Jobs and Growth from Extreme Heat in South Asia's Cities",
  page: "https://www.worldbank.org/en/region/sar/publication/a-livable-future-protecting-jobs-and-growth-from-extreme-heat-in-south-asia-s-cities",
  lede: "The World Bank's July 2026 report on heat, jobs and growth in South Asia's cities, read for the people who act on it: what it finds, the fifteen interventions it proposes, where it suggests starting, and what each decision-maker can do within powers they already hold.",
  desc: "The World Bank's 2026 report A Livable Future, read for action: its findings on heat, jobs and growth in South Asia's cities with their limits, the fifteen interventions mapped to Common Shade, where to start, and the studies behind it." };
const TN = { slug: "heat-risk-assessment", src: "wb-tn",
  title: "Assessing a city's heat risk",
  report: "Urban Heat: Assessing Risks and Identifying Interventions",
  lede: "A guide for city teams, from a World Bank technical note (March 2026): three levels of heat risk assessment, the questions each part of the risk raises, the methods that answer them, and where Common Shade can help a team start.",
  desc: "Three levels of city heat risk assessment from a World Bank technical note (2026): the questions to ask about heat hazard, health, work and infrastructure, the methods that answer them, and where to start on Common Shade." };

// a claim: words, the source id and the terms it rests on
const C = (text, terms, src = LF.src, page = null) => ({ text, terms, src, page });
const ok = c => G.found(c.src, c.terms);

// ---- what the report finds (each with what it is and is not) ----
const FINDINGS = [
  { fig: "31 million", label: "full-time jobs' worth of work lost to heat each year across South Asia",
    detail: "Workers slow down, stop early or fall ill, while the power, transport and buildings firms depend on fail in the heat.",
    limit: "A full-time-equivalent measure of lost work from the report's own analysis, not a count of people who lost jobs.", ...C("", ["31 million full-time jobs"], LF.src, 12) },
  { fig: "280 million", label: "new working-age people the region needs to absorb by 2050, most of them in cities",
    detail: "The report sets heat inside the region's jobs challenge: the losses concentrate in the cities where the new workforce will look for work.",
    limit: "A demographic projection; heat is one pressure on it among many.", ...C("", ["280 million new working-age people"], LF.src, 12) },
  { fig: "More than 10°C", label: "how much hotter dense urban areas can stay at night than the countryside around them",
    detail: "Cities trap heat after sunset, denying the body the night-time cooling it needs to recover.",
    limit: "\"Can\" marks the upper end; the gap differs by city, season and night.", ...C("", ["more than 10°C hotter at night"], LF.src, 12) },
  { fig: "520 million", label: "people projected to face a month or more of dangerous heat each year by 2070",
    detail: "Four times as many as today, concentrated in cities.",
    limit: "A projection that rests on a warming pathway and on the report's own definition of dangerous heat.", ...C("", ["520 million people", "four times as many as today"], LF.src, 12) },
  { fig: "About 30,000", label: "deaths associated with a single five-day heatwave in India",
    detail: "Heat deaths tend to be recorded as cardiac or renal failure, so they rarely reach the statistics governments act on.",
    limit: "An excess-mortality association for one heatwave, not a yearly total and not a count of certified heat deaths.", ...C("", ["roughly 30,000 deaths", "cardiac or renal failure"], LF.src, 12) },
  { fig: "About 40%", label: "fall in informal workers' earnings during a heatwave",
    detail: "Work becomes unsafe just as the cost of water, cooling and care climbs; a severe season can push households toward distress borrowing, selling assets and taking children out of school.",
    limit: "The figure comes from one study of informal-sector workers in India (Das and Somanathan, 2024).", ...C("", ["about 40 percent during a"], LF.src, 13) },
  { fig: "Close to 7%", label: "smaller GDP for South Asia by 2050 if there is no adaptation",
    detail: "A narrowing tax base and rising spending on health, energy and repairs would turn the human toll into a lasting strain on public budgets.",
    limit: "A modelled projection that assumes no adaptation; it is not a forecast of what will happen.", ...C("", ["close to 7 percent smaller"], LF.src, 13) },
  { fig: "250 million", label: "people in South Asia's informal settlements with little protection from indoor heat",
    detail: "The report points ward-level heat mapping, built on data cities already hold, toward these neighbourhoods first.",
    limit: "A regional estimate of informal housing, not a measure of indoor temperatures.", ...C("", ["250 million South Asians"], LF.src, 14) }
];

// ---- what has already been done, as the report describes it ----
const DONE = [
  C("<b>Ahmedabad</b> has kept a heat action plan with authority across departments since 2013. The report says it is estimated to have cut peak-heat mortality by 47% and saved 2,380 lives in its first two years, citing a pilot evaluation (Hess and others, 2018).", ["47 percent", "2,380 lives"], LF.src, 14),
  C("<b>Early warning in Indian cities:</b> a World Bank cost-benefit analysis found heat early warning systems return roughly US$50 for every US$1 spent on them.", ["US$50 for every US$1"], LF.src, 14),
  C("<b>Dhaka North</b> appointed a Chief Heat Officer, a step the report sets beside Ahmedabad's.", ["Dhaka North"], LF.src, 14),
  C("<b>Colombo:</b> in one assessment, the city's restored wetlands measured some 10°C cooler than nearby built-up areas at the hottest time of day.", ["some 10°C cooler"], LF.src, 14),
  C("<b>Bihar, Tamil Nadu and Madhya Pradesh</b> have notified heatwaves as state disasters by Government Order, which allows compensation from relief funds; India's 16th Finance Commission has recommended national recognition.", ["Bihar, Tamil Nadu, and Madhya Pradesh", "16th Finance Commission"], LF.src, 42),
  C("<b>Tamil Nadu's 2026 cool-roof standard</b>, issued after pilots in government housing, has been extended to 300 schools by administrative action rather than legislation.", ["300 schools"], LF.src, 43),
  C("<b>Bangladesh's producers</b> sold some 550,000 air conditioners in 2025, three times the figure of five years earlier.", ["550,000 air conditioners"], LF.src, 15),
  C("<b>Green building certification:</b> lenders in four of the six countries can already verify building efficiency through the International Finance Corporation's EDGE certification, a ready basis for green mortgages.", ["four of the six countries"], LF.src, 16)
];

// ---- the fifteen interventions (Figure ES1), each with where Common Shade covers it ----
const PILLARS = [
  { id: "p1", name: "Infrastructure investments", aim: "Protect the vulnerable during heatwaves; invest for cooler cities and working infrastructure" },
  { id: "p2", name: "Policies and regulations", aim: "Tackle heat risk through governance and rules" },
  { id: "p3", name: "Private capital", aim: "Turn the heat challenge into jobs and investment" }
];
const I = (n, pillar, kind, name, links) => ({ n, pillar, kind, name, links });
const INTERVENTIONS = [
  I(1, "p1", "Human infrastructure", "Save lives through heat early warning and response systems", [["/actions/#hap", "Heat action plans"], ["/heat-tools/", "Heat Tool Finder"]]),
  I(2, "p1", "Human infrastructure", "Strengthen health systems readiness for extreme heat", [["/actions/#readyclinics", "Heat-ready health services"], ["/actions/#countdeaths", "Count every heat death"]]),
  I(3, "p1", "Human infrastructure", "Protect informal workers and vulnerable households", [["/actions/#heatcash", "Income protection in heatwaves"], ["/social-protection/", "Who could help a household through a hot season"]]),
  I(4, "p1", "Natural infrastructure", "Cool urban spaces through greening, shade and design", [["/actions/#greencity", "Green, cool cities"], ["/living-knowledge/", "Living Knowledge"]]),
  I(5, "p1", "Physical infrastructure", "Secure energy continuity during heatwaves", [["/actions/#drypower", "Power that doesn't need water"], ["/heat-economy/who-keeps-it-running/", "Who keeps it running"]]),
  I(6, "p1", "Physical infrastructure", "Keep urban transport safe and efficient during hot seasons", []),
  I(7, "p1", "Physical infrastructure", "Prevent schools and tourist sites from overheating", [["/actions/#keepinschool", "Keep children in school"]]),
  I(8, "p2", "Policies and regulations", "Mandates and authority for heat resilience", [["/actions/#hap", "Heat action plans"], ["/resources/heat-action-plans/india/", "India heat action plan archive"]]),
  I(9, "p2", "Policies and regulations", "Building codes and passive design standards", [["/actions/#coolbydesign", "Cool by design"], ["/cooling-options/", "Cooling options"]]),
  I(10, "p2", "Policies and regulations", "Shape cooling markets through efficiency standards", [["/actions/#cleancool", "Clean, efficient cooling"]]),
  I(11, "p2", "Policies and regulations", "Fiscal transfers and disaster risk financing", [["/actions/#heatbudget", "Dedicated heat budgets"], ["/paying-when-heat-strikes/", "Paying when heat strikes"]]),
  I(12, "p3", "Private capital", "Expand household access to cooling devices", [["/actions/#affordablecool", "Affordable cooling for the poorest"], ["/heat-economy/businesses/", "Businesses offering protection"]]),
  I(13, "p3", "Private capital", "Deliver cooling to industry, agriculture and healthcare", [["/factory-heat/", "Heat from field to factory"]]),
  I(14, "p3", "Private capital", "Mobilise capital for green and resilient buildings", [["/actions/#heatlending", "Heat-smart lending"], ["/heat-economy/money/", "Funding landscape"]]),
  I(15, "p3", "Private capital", "Transfer heat risks to insurance markets", [["/paying-when-heat-strikes/insurance/", "Heat insurance"], ["/actions/#riskpools", "Shared risk pools"]])
];
const INTERVENTIONS_CLAIM = C("", ["15 priority interventions"], LF.src, 13);

// ---- where to start: the four clusters (Figure 12), as the report's text names them ----
const CLUSTERS = [
  { id: "A", name: "Act This Season", who: "City and national governments", ns: [1, 2, 3, 12],
    text: "Protects people fastest and asks least of institutions, so the report places it first: heatwave warning, health-system preparedness, existing social protection used to shield informal workers from income loss, and wider access to cooling. It turns on one precondition, a working heat action plan under a named lead with a pre-season protocol agreed across agencies." },
  { id: "B", name: "Prepare Critical Systems", who: "Mostly utilities and sector agencies", ns: [5, 13, 6],
    text: "Benefits can show within one season, but setting up takes capital, procurement and coordination, so the report suggests beginning design now, alongside the first cluster: power supply, cooling for industry and health care, and transport networks." },
  { id: "C", name: "Mobilize Private Capital", who: "Mostly national regulators and finance ministries", ns: [10, 9, 11, 15],
    text: "The longest to mature, which the report reads as a reason to lay the rules now: efficiency standards for cooling appliances, building codes against overheating, disaster finance adapted for heat, and insurance, so the cost need not sit on public budgets alone." },
  { id: "D", name: "Invest for Cool Cities", who: "Mostly municipal governments", ns: [4, 7],
    text: "Reshapes the city itself: green and blue infrastructure and design that cool whole districts, schools and public buildings upgraded against heat, and shade at transport stops. Largely invisible at first and decisive later; starting early, even small, costs less than retrofitting." }
];
const CLUSTER_CLAIM = C("", ["Act This Season", "Prepare Critical Systems", "Mobilize Private Capital", "Invest for Cool Cities"], LF.src, 39);
const CLUSTER_NOTE = "The report's figure places all fifteen interventions; the numbers listed here are the ones its text names for each cluster. It notes that positions differ by country and place.";
const TENURE = C("Senior officials in the region typically hold a post for two to three years, the report notes, and the first cluster lies almost entirely within reach of a 12-to-18-month mandate: a pre-season protocol, an administrative circular, a change to an existing social protection scheme or a supply chain for cooling devices can be started, run and handed on within one tenure.", ["two to three years", "12-to-18-month mandate"], LF.src, 41);

// ---- six dimensions of heat governance (Table 4), with the examples the report gives ----
const DIMENSIONS = [
  ["Risk recognition", "Heatwaves notified as state disasters (Bihar, Tamil Nadu, Madhya Pradesh and other states), opening disaster relief funds; national recognition recommended by the 16th Finance Commission."],
  ["Authority, mandate and accountability", "A heat nodal officer and a lead municipal authority coordinating the plan across departments (Ahmedabad); multi-agency frameworks naming who does what across health, disaster management, planning and the weather service (New Delhi, Narayanganj, Colombo)."],
  ["Planning, response and public communication", "Local, threshold-based warnings that trigger colour-coded alerts and actions (Nagpur, Thane); alerts based on weather thresholds and health evidence, with outreach to outdoor workers, older persons, informal settlements and children (Ahmedabad, Odisha, Narayanganj)."],
  ["Funding", "Sustained funding for heatwave emergency management, awareness and exposure reduction (Ahmedabad, Thane); public-private partnerships for urban forests and cool bus stops (Ahmedabad)."],
  ["Cross-sectoral coordination", "Standard operating procedures that set roles for agencies and districts during heatwaves (Odisha); multi-agency task forces linking weather, health, disaster and city agencies (New Delhi, Narayanganj)."],
  ["Monitoring, learning and evaluation", "Universities engaged to review and update the plan from health outcome data, and its effect measured through daily all-cause mortality and published in a peer-reviewed journal (Ahmedabad); local heat-health studies used to target high-risk groups (Nagpur)."]
];
const DIMENSIONS_CLAIM = C("", ["risk recognition", "Extreme Heat Risk Governance Framework"], LF.src, 41);
const DIMENSIONS_NOTE = "These are the examples the report draws from its review of heat action plans, one or two places per dimension. They are not a ranking, and a place left out may well do the same. The report notes the six dimensions are broadly consistent with the global Extreme Heat Risk Governance Framework and Toolkit (GHHIN, UNDRR and WMO, 2025).";

// ---- working within what already exists ----
const SCHEMES = [
  C("<b>Public employment and public works</b>, such as Nepal's National Employment Promotion Program and the rural employment guarantees in India and Bangladesh: during heat alerts, working hours could move away from the hottest part of the day, with shade, water and rest at worksites.", ["National Employment Promotion Program"], LF.src, 43),
  C("<b>Public housing</b>, such as India's Pradhan Mantri Awas Yojana and grant schemes in Bangladesh and Sri Lanka: reflective roofing, ventilation and shading written into scheme-funded construction fix thermal performance for decades at a small cost per home.", ["Pradhan Mantri Awas Yojana"], LF.src, 43),
  C("<b>Grid investments already under way</b>, such as India's Revamped Distribution Sector Scheme and Bangladesh's power-sector programmes: pre-summer audits and priority supply for critical facilities built into projects still being prepared.", ["Revamped Distribution Sector Scheme"], LF.src, 43),
  C("<b>National health programmes</b>, from India's Ayushman Bharat to primary care elsewhere: heat-illness protocols, clinical guidance and temperature-safe storage of medicines at little extra cost.", ["Ayushman Bharat"], LF.src, 43),
  C("<b>Community health workers</b> (accredited social health activists in India, female community health volunteers in Nepal, government and NGO networks in Bangladesh): heat warnings, referral and care through the protocols they already use, reaching people a mass-media alert misses.", ["accredited social health activists"], LF.src, 44),
  C("<b>Budgets:</b> climate budget tagging, which several countries already run, could flag heat spending; performance-based grants to cities, tied to measured results, have a precedent in India's 15th Finance Commission.", ["climate budget tagging", "15th Finance Commission"], LF.src, 44)
];

// ---- what each decision-maker can do now (the report's four readers, in the site's words) ----
const READERS = [
  { id: "city", who: "City leaders", note: "Mayors, municipal commissioners and planners: many of the fastest measures sit within powers they already hold.",
    acts: ["A heat action plan with authority across departments and a named lead.",
      "Permit and licence conditions: shade, water and rest at construction sites, cool rest areas in markets, school hours shifted by circular during alerts.",
      "Ward-level heat mapping from health and weather data the city already holds, to send this work where exposure is highest.",
      "Shade, street trees and restored water where people work, move and trade: markets, transport hubs, outside schools and clinics; and protecting the green space and water a city already has."],
    claim: C("", ["Ward-level heat mapping"], LF.src, 14) },
  { id: "national", who: "National governments and finance ministries", note: "Heat is largely missing from the records they act on: deaths filed under other causes, lost work absent from national accounts, spending scattered across budgets.",
    acts: ["Formal notification of heatwaves as disasters, in most cases an executive decision rather than new law, which opens relief funds and emergency authority.",
      "Heat measures written into the guidelines of employment, housing and health schemes whose budgets are already committed.",
      "Health surveillance that makes the toll visible: daily deaths rising above a city's usual level during a heatwave are the most direct signal.",
      "A yearly cycle: prepare before each season, protect the most exposed during heatwaves, review after it ends."],
    claim: C("", ["minimum heat mortality surveillance"], LF.src, 48) },
  { id: "regulators", who: "Regulators", note: "Most of the region's mid-century cities are not yet built, so standards adopted now set how hot buildings and equipment run for decades.",
    acts: ["Passive design in building codes: reflective roofs, cross-ventilation and limits on solar heat gain, enforced through permits.",
      "Minimum energy performance standards and star labels for air conditioners, fans, air coolers and refrigerators, tightened over time; India's standards-and-labelling programme is the regional model the report names."],
    claim: C("", ["star labeling", "cross-ventilation"], LF.src, 15) },
  { id: "firms", who: "Firms and financiers", note: "The report describes heat as one of the largest investment opportunities in the developing world.",
    acts: ["The mass market for affordable, efficient cooling.",
      "Lending against verified building performance, such as green mortgages linked to certification.",
      "Insurance offered through organisations workers already trust (unions, cooperatives, employers). The report notes parametric heat insurance pays within days of a temperature trigger, and that its reach depends on those organisations and on reliable weather data."],
    claim: C("", ["US$600 billion a year by 2050"], LF.src, 15) }
];
const MARKET = [
  C("The report projects the sustainable cooling market across developing economies to exceed US$600 billion a year by 2050.", ["US$600 billion a year by 2050"], LF.src, 15),
  C("A programme the Government of India is preparing with World Bank support, AHEAD, would expand domestic manufacturing of affordable, efficient cooling devices, a sector the report says could create close to 3.7 million jobs by 2040. AHEAD is proposed, not announced.", ["AHEAD is a proposed program", "3.7 million jobs by 2040"], LF.src, 16)
];

// ---- learning from elsewhere ----
const ELSEWHERE = C("The report finds a rough order of difficulty in other countries' experience: administrative steps first (Japan's designated cool refuges, Chile's sector-specific heat thresholds, the UAE's midday work ban), then rules for new buildings (the United Kingdom's Part O overheating standard, China's district-cooling requirements), then measures that shift whole markets.", ["Part O", "midday work ban"], LF.src, 44);

// ---- limits ----
const LIMITS = [
  C("The report covers six countries: Bangladesh, Bhutan, India, the Maldives, Nepal and Sri Lanka. It does not cover Southeast Asia or Pakistan.", ["Bangladesh, Bhutan, India, the Maldives, Nepal, and Sri Lanka"], LF.src, 12),
  C("Its headline figures come from new analysis for the report (jobs, exposure, GDP). Common Shade has not re-run that analysis; each figure is shown in the report's own frame, with its limit.", ["31 million full-time jobs"], LF.src, 12),
  C("AHEAD is a proposed programme, not an announced one.", ["AHEAD is a proposed program"], LF.src, 16)
];

// ---- the studies behind it: references from both reports, shown once their source check passed ----
const STUDIES = [
  ["wb-das-2024", "The earnings loss for informal workers in heatwaves", "lf"],
  ["wb-debont-2024", "Heatwave deaths across Indian cities", "lf"],
  ["wb-hess-2018", "Ahmedabad's heat action plan and all-cause mortality", "both"],
  ["wb-ebi-2021", "How heat harms health", "lf"],
  ["wb-somanathan-2021", "Heat and productivity in Indian manufacturing", "lf"],
  ["wb-parsons-2021", "Work lost to heat as the world warms", "lf"],
  ["wb-venugopal-2026", "Heat and outdoor work in southern India", "lf"],
  ["wb-vecellio-2023", "Lower limits of human heat tolerance", "both"],
  ["wb-sherwood-2010", "A physical limit to adapting to heat", "both"],
  ["wb-raza-2025", "Heat in the first 1,000 days and childhood stunting in Bangladesh", "lf"],
  ["wb-rekha-2024", "Heat stress in pregnancy (India)", "lf"],
  ["wb-raghavan-2025", "Heat, air pollution and preterm birth", "lf"],
  ["wb-lakhani-2024", "Heat and pregnancy outcomes in low- and middle-income countries", "lf"],
  ["wb-tsuzuki-2023", "How young children's bodies respond to heat", "lf"],
  ["wb-kotharkar-2018", "Urban heat islands in South Asia", "lf"],
  ["wb-wargocki-2019", "Classroom temperature and learning", "lf"],
  ["wb-romanello-2025", "The Lancet Countdown, 2025", "lf"],
  ["wb-zhao-2021", "Deaths linked to non-optimal temperatures worldwide", "tn"],
  ["wb-thiery-2021", "Exposure to climate extremes across generations", "tn"],
  ["wb-fouillet-2006", "France's 2003 heatwave and what changed after it", "tn"],
  ["wb-gasparrini-2011", "Heatwaves and mortality", "tn"],
  ["wb-heaviside-2016", "Deaths attributed to the urban heat island", "tn"],
  ["wb-cordiner-2024", "Adaptation in projections of heat and health", "tn"],
  ["wb-bao-2015", "Building and testing heat vulnerability indices", "tn"],
  ["wb-keith-2021", "Heat officers, policies and metrics", "tn"],
  ["wb-estrada-2017", "The economics of city heat policies", "tn"],
  ["wb-era5-land", "ERA5-Land reanalysis (the climate data behind much of the analysis)", "lf"],
  ["wb-berkeley-2020", "The Berkeley Earth temperature record", "lf"],
  ["wb-nex-gddp-2022", "NASA's downscaled CMIP6 projections", "lf"],
  ["wb-verschuur-2024", "Climate extremes and power outages in India (preprint)", "lf"],
  ["wb-carbonplan-2023", "Modelling extreme heat in a changing climate", "lf"],
  ["wb-ncdc-hri", "India's health-system preparedness for heat-related illness", "lf"],
  ["wb-bd-hri-guideline", "Bangladesh's national guideline on heat-related illness", "lf"],
  ["wb-mongabay-parametric", "India's parametric insurance experiments (news)", "lf"],
  ["wb-mongabay-delhi-ncr", "Heat in low-income neighbourhoods of Delhi NCR (news)", "lf"],
  ["wb-ahead-2025", "The proposed AHEAD programme", "lf"]
];
const studies = which => STUDIES.filter(s => (which === "all" || s[2] === which || s[2] === "both") && G.passed(s[0])).map(([id, use]) => ({ id, use, ...G.get(id) }));

// ---- the technical note: three levels ----
const LEVELS = [
  { n: 1, name: "Preliminary", scale: "A city, or several cities", when: "A city at an early stage of setting a policy agenda on heat.",
    aim: "A baseline of the scale, severity and likelihood of harm from heat, and consensus on addressing it.",
    outcomes: ["Scale, severity and likelihood of harm understood", "Options to reduce harm identified and shortlisted", "Key stakeholders aware and engaged", "Groups at most risk identified"],
    approach: "The hazard assessment can be selective; participatory and consultative methods carry most weight.",
    questions: ["Who is affected by extreme heat, and in what settings?", "How will the severity and likelihood of heat-related harm change in coming decades?", "With that knowledge, which options could reduce harm cost-effectively?"],
    start: [["/plan/", "Plan a response"], ["/who-is-at-risk/", "Who is at risk"]] },
  { n: 2, name: "Strategic", scale: "One city", when: "Once initial policy consensus exists: to prepare a heat action plan and identify investments.",
    aim: "A quantitative picture of present and future risk that can set goals, targets and indicators, and prioritise measures by feasibility, impact and cost-effectiveness.",
    outcomes: ["Present and future heat risks understood in numbers", "Evidence for goals, targets and indicators", "Measures prioritised by feasibility, impact and cost-effectiveness"],
    approach: "A comprehensive hazard assessment; stronger quantitative and qualitative methods; more groups and settings covered.",
    questions: [], start: [["/resources/heat-action-plans/india/", "India heat action plan archive"], ["/heat-futures/", "Heat futures"]] },
  { n: 3, name: "Detailed (project level)", scale: "A project", when: "Further along the project cycle: to design, finance, build and evaluate specific measures.",
    aim: "Information for the design of early warning and emergency response, and of urban cooling investments, with pre-feasibility and economic appraisal.",
    outcomes: ["Early warning and emergency response designed", "Urban cooling investments designed", "Pre-feasibility studies supported", "Economic appraisal of investments supported"],
    approach: "May include micro-climate modelling, detailed exposure and impact work for priority settings, and quantitative methods for design, appraisal and evaluation.",
    questions: [], start: [["/paying-when-heat-strikes/insurance/city-records/", "City trigger records"], ["/heat-economy/work-it-through/", "Work it through"]] }
];
const LEVELS_CLAIM = C("", ["three levels of heat assessment", "preliminary assessment is most appropriate", "strategic assessment can be conducted", "detailed assessment becomes necessary"], TN.src, 9);
const PRELIM_Q_CLAIM = C("", ["Who is affected by extreme heat and in what settings?"], TN.src, 9);

const CHANNELS = C("Heat causes harm through three channels, the note explains (health, labour productivity and infrastructure), and the methods differ for each. Risk combines the hazard with who and what is exposed to it, and how vulnerable they are.", ["infrastructure channel", "labor productivity damage curves"], TN.src, 11);

const PROCESS = [
  C("<b>An action coalition.</b> Miami-Dade County's heat action plan was led by a Chief Heat Officer whose team consulted residents, engaged NGOs and researchers to fill gaps, and argued for heat resilience across government.", ["action coalition", "Miami-Dade"], TN.src, 13),
  C("<b>A process that repeats.</b> Assessment is not done once: each hot season is a chance to take stock of harm and refine the response. Ahmedabad prepared a detailed plan, then revisited and improved it in later years.", ["Iterative process"], TN.src, 13),
  C("<b>Local and central government together.</b> National weather services, whose networks are the basis of early warning, and health departments are essential. The note suggests subsidiarity as a guide: decide locally where possible, at a higher level where necessary.", ["Local-central collaboration", "subsidiarity"], TN.src, 13),
  C("<b>Research partnerships.</b> Local universities played a key role in each city; Cooling Singapore has drawn on university researchers from many disciplines since 2017.", ["Research partnerships", "Cooling Singapore"], TN.src, 13),
  C("<b>Results can come quickly.</b> France lost some 15,000 lives in the 2003 European heatwave; heat-health warnings and action protocols introduced afterwards helped reduce deaths in another intense heatwave three years later (Fouillet and others, 2006).", ["some 15,000 fatalities"], TN.src, 13)
];

// ---- Table 2: aspects of risk, the questions, the methods, and where Common Shade can help a team start ----
const Q = (aspect, q, methods, start, terms) => ({ aspect, q, methods, start, ...C("", terms, TN.src, 14) });
const NONE = "Not covered on Common Shade yet.";
const QUESTIONS = [
  Q("Heat hazard", "How much of the year do outdoor temperatures exceed hazardous levels now?", "Review of meteorological data",
    [["/cities/", "Heat over time on each city page"], ["/wet-bulb-wall/", "The wet-bulb wall"]], ["safety-at-work"]),
  Q("Heat hazard", "Have heatwaves become more frequent and intense over past decades?", "Review of local weather station or climate reanalysis data",
    [["/cities/", "Heat over time (NOAA stations, ERA5-Land as background)"], ["/paying-when-heat-strikes/insurance/city-records/", "City trigger records"]], ["safety-at-work"]),
  Q("Heat hazard", "Are some parts of the city systematically hotter?", "Satellite land surface temperature mapping; urban climate models; measurements on the ground; citizen science; micro-climate modelling",
    [["/cities/", "Districts table on city pages"], ["/heat-tools/", "Heat Tool Finder"]], ["Satellite land surface"]),
  Q("Heat hazard", "Will heat stress become more frequent and intense in future?", "Urban climate models",
    [["/heat-futures/", "Heat futures (a 0.25° grid cell, not an urban climate model)"]], ["Satellite land surface"]),
  Q("Heat hazard", "Are residents and workers exposed to too much heat indoors because of how buildings are made?", "Indoor heat stress measurements; architectural thermal comfort modelling; urban climate models",
    [["/cooling-options/", "Cooling options"], ["/home-is-also-the-workplace/", "Home is also the workplace"]], ["Indoor heat stress", "80% of their time indoors"]),
  Q("Health", "During past heatwaves, did daily deaths from all causes rise above their usual level, and how many excess deaths were there?", "Review of daily all-cause mortality data",
    [["/actions/#countdeaths", "Count every heat death"]], ["Review of daily all-cause"]),
  Q("Health", "Do some residents face a higher chance of dying from heat because of risk factors the city could address?", "Public health analysis: environmental epidemiology",
    [["/who-is-at-risk/", "Who is at risk"], ["/heat-and-disability/", "Disability and extreme heat"]], ["Review of daily all-cause"]),
  Q("Health", "What added burden of death and illness can be expected in future decades?", "Climate health impact assessment",
    [["/evidence-map/", "Evidence map"]], ["Review of daily all-cause"]),
  Q("Work", "Which parts of the workforce are most exposed to outdoor conditions?", "Consultations, occupational health and safety surveys, focus groups with workers' organisations",
    [["/factory-heat/", "Heat from field to factory"], ["/market-heat/", "Heat in markets"]], ["safety-at-work"]),
  Q("Work", "For what share of working hours do temperatures exceed safety-at-work thresholds, now and in future?", "Review of meteorological data; global or urban climate models",
    [["/heat-economy/work-it-through/", "Work it through (on your own figures)"]], ["safety-at-work"]),
  Q("Work", "How much might the city's economic output fall because of heat-related productivity loss?", "Economic modelling",
    [["/heat-economy/where-costs-land/", "Where heat's costs land"]], ["Economic modeling"]),
  Q("Infrastructure", "How were key infrastructure assets affected in past heatwaves?", "Review of infrastructure operator data; key informant interviews",
    [["/heat-economy/who-keeps-it-running/", "Who keeps it running"]], ["Review of infrastructure operator"]),
  Q("Infrastructure", "What is the impact and likelihood of heat damage to the city's infrastructure in future?", "Infrastructure risk assessment (the relevant fields of engineering)",
    [], ["Review of infrastructure operator"])
];
// Sustainable Energy for All's Chilling Prospects work on counting and mapping heat risk where records are thin
// (research/2026-12/seforall-heat/claims.js, batch 2026-12-seforall-heat); each line shows only when its terms were found
// The five organisations' work on mapping heat risk (research/2026-12/five-orgs/claims.js, batch
// 2026-12-five-orgs-heat) joins the same list: CEEW's district assessment, WRI and WRI India's mapping, SEEDS' house-level
// risk scores, and C40's Cool Cities Accelerator
const SE = require("../research/2026-12/seforall-heat/claims.js");
const FO = require("../research/2026-12/five-orgs/claims.js");
// and the second set of organisations (research/2026-12/heat-orgs-2/claims.js, batch 2026-12-heat-orgs-2): CDRI's fellowship on Kathmandu Valley
const H2 = require("../research/2026-12/heat-orgs-2/claims.js");
// every organisation wave in order (tools/org-lines.js), so a later wave needs no change here
const OL = require("./org-lines.js");
const THIN = { h: "Where records are thin", lede: "Most heat deaths in the region are not recorded as heat. Work read beside the note describes ways to count and map heat risk when records are thin; each line names whose work it is, and an example from outside Asia is labelled as learning from elsewhere.",
  list: [...SE.on("assessment"), ...OL.on("assessment")].map(l => C(l.text, l.terms, l.src)) };
const TN_LIMIT = "The note offers methods, not a standard, and describes cities as examples. Where Common Shade suggests a starting point, that is the site's own reading: its data are city-wide or modelled and do not replace a local assessment.";

// the lines a page may show (each claim checked); the build names what was held back
function gate(list) { const shown = [], held = []; list.forEach(c => (ok(c) ? shown : held).push(c)); return { shown, held }; }
function heldBack() {
  const all = [...FINDINGS, ...DONE, INTERVENTIONS_CLAIM, CLUSTER_CLAIM, TENURE, DIMENSIONS_CLAIM, ...SCHEMES, ...READERS.map(r => r.claim).filter(Boolean), ...MARKET, ELSEWHERE, ...LIMITS, LEVELS_CLAIM, PRELIM_Q_CLAIM, CHANNELS, ...PROCESS, ...QUESTIONS, ...THIN.list];
  return all.filter(c => !ok(c)).map(c => `${c.src}: ${c.terms.join(" + ")}`);
}

// llms-full.txt
function md(site = SITE) {
  const f = FINDINGS.filter(ok), lfPdf = G.get(LF.src), tnPdf = G.get(TN.src);
  const out = [`## ${LF.title}`, `${site}/${LF.slug}/ · report: ${lfPdf ? lfPdf.url : LF.page}`, LF.lede,
    "What it finds (each figure in the report's own frame, with its limit):", ...f.map(x => `- ${x.fig} ${x.label}. ${x.detail} Limit: ${x.limit} (report, page ${x.page})`),
    "What has already been done, as the report describes it:", ...gate(DONE).shown.map(c => `- ${strip(c.text)}`),
    ok(INTERVENTIONS_CLAIM) ? "The fifteen interventions, in three pillars:" : "",
    ...(ok(INTERVENTIONS_CLAIM) ? INTERVENTIONS.map(i => `- ${String(i.n).padStart(2, "0")} ${i.name} (${PILLARS.find(p => p.id === i.pillar).name}). On Common Shade: ${i.links.length ? i.links.map(([u, t]) => `${t} ${site}${u}`).join("; ") : "not covered yet"}`) : []),
    ok(CLUSTER_CLAIM) ? "Where to start, in four clusters:" : "", ...(ok(CLUSTER_CLAIM) ? CLUSTERS.map(c => `- ${c.name} (${c.who}; interventions ${c.ns.join(", ")}): ${c.text}`) : []),
    ok(CLUSTER_CLAIM) ? CLUSTER_NOTE : "", ok(TENURE) ? TENURE.text : "",
    ok(DIMENSIONS_CLAIM) ? "Six dimensions of heat governance, with the report's examples:" : "", ...(ok(DIMENSIONS_CLAIM) ? DIMENSIONS.map(([d, e]) => `- ${d}: ${e}`) : []), ok(DIMENSIONS_CLAIM) ? DIMENSIONS_NOTE : "",
    "Working within what already exists:", ...gate(SCHEMES).shown.map(c => `- ${strip(c.text)}`),
    "What each decision-maker can do now:", ...READERS.map(r => `- ${r.who}: ${r.note} ${r.acts.join(" ")}`),
    ...gate(MARKET).shown.map(c => c.text), ok(ELSEWHERE) ? ELSEWHERE.text : "",
    "Limits:", ...gate(LIMITS).shown.map(c => `- ${c.text}`),
    `Studies behind it (each opened and checked): ${studies("all").map(s => `${s.title} (${s.publisher}, ${s.year}) ${s.url}`).join("; ")}`,
    "", `## ${TN.title}`, `${site}/${TN.slug}/ · technical note: ${tnPdf ? tnPdf.url : ""}`, TN.lede,
    ...(ok(LEVELS_CLAIM) ? LEVELS.map(l => `- Level ${l.n}, ${l.name} (${l.scale}): ${l.when} Aim: ${l.aim} Approach: ${l.approach}${l.questions.length && ok(PRELIM_Q_CLAIM) ? ` Questions: ${l.questions.join(" ")}` : ""}`) : []),
    ok(CHANNELS) ? CHANNELS.text : "", "How cities have gone about it:", ...gate(PROCESS).shown.map(c => `- ${strip(c.text)}`),
    "Questions, methods and where to start:", ...gate(QUESTIONS).shown.map(q => `- ${q.aspect}: ${q.q} Methods: ${q.methods}. On Common Shade: ${q.start.length ? q.start.map(([u, t]) => `${t} ${site}${u}`).join("; ") : NONE}`),
    ...(gate(THIN.list).shown.length ? [`${THIN.h}: ${THIN.lede}`, ...gate(THIN.list).shown.map(c => `- ${c.text} (${(G.get(c.src) || {}).title || c.src})`)] : []),
    `Limits: ${TN_LIMIT}`];
  return out.filter(Boolean).join("\n");
}
const strip = s => s.replace(/<[^>]+>/g, "");

module.exports = { SITE, LF, TN, FINDINGS, DONE, PILLARS, INTERVENTIONS, INTERVENTIONS_CLAIM, CLUSTERS, CLUSTER_CLAIM, CLUSTER_NOTE, TENURE,
  DIMENSIONS, DIMENSIONS_CLAIM, DIMENSIONS_NOTE, SCHEMES, READERS, MARKET, ELSEWHERE, LIMITS, STUDIES, studies,
  LEVELS, LEVELS_CLAIM, PRELIM_Q_CLAIM, CHANNELS, PROCESS, QUESTIONS, NONE, TN_LIMIT, THIN, ok, gate, heldBack, md, strip };
