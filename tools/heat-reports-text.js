// Common Shade: two reports the owner shared on 5 December 2026, read for action, and a third followed on Signals.
//   /heat-health-risks/          The Lancet, 2021: "Hot weather and heat extremes: health risks" (Heat and Health Series, paper 1)
//   /cooling-investment-india/   World Bank, 2022: "Climate Investment Opportunities in India's Cooling Sector"
//   Signals record sig-gfdrr-annual-report-2025: the GFDRR Annual Report 2025 (World Bank, 2026)
// One module holds the words both pages and llms-full.txt share, so they never differ. Every line names the staged
// sources it may rest on and the exact terms verify-sources.yml has to find there (batch data/inbox/2026-12-heat-reports/,
// staged by research/2026-12/heat-reports/stage.js, terms in its terms.js); a line whose terms were not all found is left
// out and named in the build output. Every reference the two reports print is listed with its own check: a reference is
// linked only once its source passed. The Lancet paper is © Elsevier: it is read here in Common Shade's words, with short
// quotes. The site's own reading is labelled, figures stay in their report's frame, and nothing is ranked.
"use strict";
const fs = require("fs"), path = require("path");
const G = require("./source-gate.js");
const SITE = "https://beattheheat.asia";
const DIR = path.join(__dirname, "..", "research", "2026-12", "heat-reports");

const LAN = { slug: "heat-health-risks", title: "How heat harms health, read for action",
  report: "Hot weather and heat extremes: health risks", journal: "The Lancet, volume 398, pages 698 to 708 (August 2021)",
  doi: "https://doi.org/10.1016/S0140-6736(21)01208-3",
  lede: "The first paper of The Lancet's 2021 series on heat and health, read for the people who act on it: how heat harms the body, who carries more of the risk, what it means for work, sport and cities, what the future holds, and every study the paper rests on.",
  desc: "The Lancet's 2021 review of heat and health risks, read for action: how heat harms the body, who is at higher risk, work, sport, cities and the future, with a reading for South and Southeast Asia and every reference it cites, each checked." };
const COOL = { slug: "cooling-investment-india", title: "Cooling India, read for action",
  report: "Climate Investment Opportunities in India's Cooling Sector", publisher: "World Bank, November 2022 (CC BY 3.0 IGO)",
  okr: "https://openknowledge.worldbank.org/handle/10986/38340",
  lede: "The World Bank's 2022 report on climate investment in India's cooling sector, read for the people who act on it: why cooling decides health, work and food, the goals India set itself, the eight opportunities the report identifies, what each figure is and is not, and every study it cites.",
  desc: "The World Bank's 2022 report on India's cooling sector, read for action: who has cooling, the India Cooling Action Plan's goals, eight investment opportunities with their figures in the report's frame, limits, and every reference it cites, each checked." };

// sources a line may rest on: the first that holds every term decides
const S = { lan: ["hr-lancet-full", "hr-lancet"], abs: ["hr-lancet", "hr-lancet-full"], cool: ["hr-cooling", "hr-cooling-okr"], pr: ["hr-cooling-pr"], gf: ["hr-gfdrr"],
  ins: ["hr2-wef-ins"], story: ["hr2-wef-story"], m26: ["hr2-mck-2026"], m20: ["hr2-mck-2020"],
  imf26: ["hr2-imf-2026", "hr2-imf-2026-page", "hr2-imf-2026-doi"], imf26f: ["hr2-imf-2026"], imf24: ["hr2-imf-2024"] };
const C = (text, terms, src) => ({ text, terms, src });
const via = c => c.src.find(id => G.found(id, c.terms)) || "";
const ok = c => !!via(c);

// ================= The Lancet, 2021 =================
const LAN_KEY = [
  C("Almost half of the world's population, and more than a billion workers, are exposed to high heat episodes, and about a third of exposed workers have negative health effects.", ["Almost half of the global population and more than 1 billion workers are exposed to high heat episodes", "about a third of all exposed workers have negative health effects"], S.abs),
  C("Excess deaths and many heat-related health risks are preventable, the authors write, with better preparedness and less exposure.", ["excess deaths and many heat-related health risks are preventable"], S.abs),
  C("People suffer and die in the heat unnecessarily, and the health risk to populations and the vulnerability of communities often go unrecognised.", ["People are unnecessarily suffering and dying in the heat"], S.lan),
  C("The body's limits for tolerating heat are finite, and many cofactors lower them; with further warming those limits will be reached regularly.", ["The physiological limits of heat tolerance are finite", "physiological limits related to heat tolerance (survival) will be reached regularly"], S.lan),
];
const LAN_BODY = [
  C("Heart and blood-vessel illness of every kind is the main cause of death during heatwaves, which puts any densely populated place at risk when extreme heat arrives.", ["all-cause cardio", "primary cause of death during heatwaves"], S.lan),
  C("Sweating without enough water strains the heart and can injure the kidneys. Repeated dehydration can lead to chronic kidney disease, a concern for outdoor workers in India, Mesoamerica and other regions.", ["outdoor workers in Mesoamerica, India"], S.lan),
  C("Harm from heat does not always end when the heat does: after a severe heat injury, damage to thinking and to organs can last for years, and the person can carry a two to three times greater risk of death for decades.", ["two to three-times greater risk of death"], S.lan),
  C("Heat is also linked to adverse pregnancy outcomes and to poorer motor and thinking performance.", ["adverse pregnancy outcomes", "motor-cognitive performances"], S.abs),
  C("Heat can raise the risk of infectious disease indirectly. In many tropical countries, the heat is the main reason people do not sleep under a mosquito net, which adds to the risk of dengue and malaria.", ["hot temperatures are the leading barrier to overnight mosquito-net use"], S.lan),
];
const LAN_WHO = [
  C("Infants, and newborns above all, face higher death rates in extreme heat. Their bodies take up heat from hot air faster, with a surface area for their weight that can be far greater than an adult's.", ["Infants could be at a higher risk"], S.lan),
  C("Higher death rates in extreme heat are associated with being confined to bed, living alone, being unable to care for oneself, not leaving home to cool down, and living with a mental health condition.", ["confined to bed", "living alone", "pre-existing mental health condition"], S.lan),
  C("Persons with spinal cord injury (paraplegia and tetraplegia) can be unable to control their body temperature in hot conditions, at rest or in exercise, however fit they are.", ["paraplegia and tetraplegia"], S.lan),
];
const LAN_WORK = [
  C("A meta-analysis the paper cites, covering more than 447 million workers in over 40 occupations and 30 countries, found that about a third of workers exposed to heat stress at work had negative effects.", ["447 million workers"], S.lan),
  C("Workers who keep a fixed pace set by someone else, or are paid by the piece, face more heat strain than workers free to set their own pace.", ["Workers following a ", "externally dictated pace"], S.lan),
  C("For manual labour, such as farming and construction, productivity starts to fall at around 20°C and keeps falling as it gets hotter.", ["productivity begins to decline at around 20°C"], S.lan),
  C("Rest breaks that lower the heat the body makes are an effective protection, the paper finds, though some employers hold back over lost output; without them, efficiency falls and accidents and sick leave rise.", ["Rest breaks that lower metabolic heat production"], S.lan),
];
const LAN_SPORT = [
  C("Fixed air-temperature limits for stopping play are unwise, the authors write, because the strain a given temperature causes depends on humidity, wind, sun, clothing and effort.", ["temperature thresholds for the suspension of play are inadvisable"], S.lan),
  C("Estimated wet-bulb globe temperature (WBGT) values that leave out the sun will underestimate heat stress for people working or playing in direct sun with little wind.", ["underestimate the risk of heat stress for people directly exposed to the sun"], S.lan),
];
const LAN_CITY = [
  C("The urban heat island grows stronger at night, when heat stored in the day is released, and with the size and density of a city.", ["The urban heat island is amplified at night"], S.lan),
  C("Differences in heat within a city predict what people actually face better than the city-against-countryside gap, so the aim is to reduce dense pockets of urban heat, not only the heat island figure.", ["intra-urban heat intensities are more predictive"], S.lan),
  C("Heat from vehicles, industry and buildings adds to city temperatures, and more air conditioning releases more of it outdoors, in what the paper calls a positive feedback spiral.", ["Urban temperatures are further enhanced by anthropogenic heat", "positive feedback spiral"], S.lan),
];
const LAN_FUTURE = [
  C("In some regions, a hottest day of the year that comes once in 20 years could come once in two years by the end of this century.", ["1-in-20-year annual hottest day could become a 1-in-2-year event"], S.lan),
  C("Information is missing from Africa and parts of Asia, so the risks there are probably underestimates.", ["missing information from Africa and parts of Asia"], S.lan),
  C("Heat action plans with early warning and response systems reduce vulnerability, the paper notes; keeping people safe in a hotter future takes more of them, at greater scale.", ["Heat action plans that incorporate early warning and response systems are essential"], S.lan),
];
// Common Shade's own reading for South and Southeast Asia (labelled as such on the page)
const LAN_READING = [
  ["The paper's gap in Asian data is the region's own gap: counting heat deaths and illness where they happen is a first step.", [["/actions/#countdeaths", "Count every heat death"], ["/evidence-map/", "Evidence map"]]],
  ["Work set by someone else's pace, paid by the piece, is common across the region's farms, kilns, factories and building sites.", [["/factory-heat/", "Heat inside factories"], ["/rest-without-losing-income/", "Rest without losing income"]]],
  ["The night-time heat island and dense pockets of urban heat point to the neighbourhood, not the city average.", [["/cities/", "City pages"], ["/heat-risk-assessment/", "Assessing a city's heat risk"]]],
  ["Risk that rises with living alone, being confined to bed or living with a disability depends on care and on barriers around a person, which others can change.", [["/heat-and-disability/", "Disability and extreme heat"], ["/care-through-heat/", "Care through heat"]]],
  ["An estimated heat index that leaves out the sun reads low for people in the open; local measurements and their limits matter.", [["/wet-bulb-wall/", "The wet-bulb wall"], ["/heat-tools/", "Heat Tool Finder"]]],
];

// ================= World Bank, 2022: India's cooling sector =================
const COOL_WHY = [
  C("Only 8 percent of Indian households own an air conditioner, according to analysis in the India Cooling Action Plan, and a unit can cost between US$260 and US$500 in a country where two-thirds of people live on less than US$2 a day.", ["only 8 percent of Indian households own air-conditioning units", "between US$260 and US$500", "two-thirds of the population live on less"], S.cool),
  C("Up to 75 percent of India's workforce, about 380 million people, depend on work exposed to heat.", ["380 million people"], S.cool),
  C("By 2030, India may account for 34 million of the 80 million jobs' worth of work projected to be lost worldwide to heat stress.", ["34 million of the projected 80 million global job losses"], S.cool),
  C("A study the report cites found more than 101 billion hours of heavy labour lost in India each year to heat exposure.", ["101 billion hours"], S.cool),
  C("A study the report cites attributes nearly 740,000 excess deaths a year in India to abnormal hot and cold temperatures.", ["740,000 excess deaths"], S.cool),
  C("India's wet-bulb temperature during the worst heatwaves rarely, if ever, exceeds 32°C today, the report notes, while humid heat is rising.", ["rarely, if ever, exceeds 32°C"], S.cool),
];
const COOL_CHAIN = [
  C("Only 4 percent of fresh produce in India is covered by cold chain facilities, and food losses are estimated at US$13 billion a year.", ["only 4 percent of fresh produce", "US$13 billion"], S.cool),
  C("In 2019, India lost about 20 percent of temperature-sensitive medical products and 25 percent of vaccines to broken cold chains, losses of US$313 million a year.", ["percent of vaccines due to broken cold chains", "US$313 million a year"], S.cool),
];
const COOL_ICAP = [
  C("The India Cooling Action Plan (2019) aims to provide sustainable cooling and thermal comfort for all, including a cut in cooling demand across sectors of up to 25 percent by 2037-38.", ["by up to 25 percent by 2037-38"], S.cool),
  C("The report puts it plainly: \"Thermal comfort is not a luxury but a human right for all.\"", ["Thermal comfort is not a luxury but a human right for all"], S.cool),
];
// the eight opportunities, by sector (each with the figures the report gives and what they are)
const COOL_SECTORS = [
  { id: "space", name: "Space cooling", lines: [
    C("Thermal comfort in affordable housing: the report proposes using India's flagship housing programme, Pradhan Mantri Awas Yojna, to bring passive cooling into affordable homes, with about 10 million new homes needed each year.", ["Pradhan Mantri Awas Yojna", "new homes required to be built annually"], S.cool),
    C("Super-efficient cooling appliances: the stock of fans could grow from 450 million to 950 million units by 2037-38, and efficiency could save 20 terawatt hours by 2038.", ["to 950 million units", "20 terawatt hours"], S.cool),
    C("District cooling: in India it can use 20-30 percent less power than the most efficient conventional systems, and about 60-80 percent less than an average 3-star room air conditioner.", ["20-30 percent less power", "about 60-80 percent, when compared to"], S.cool),
    C("Passive cooling in urban planning: measures such as cool roofs and nature-based solutions can be written into city planning frameworks.", ["Mainstreaming passive cooling measures in urban planning", "cool roofs"], S.cool),
  ], figs: [
    C("US$1.5 trillion: the market potential and investment opportunity in space cooling by 2040, of which about US$1.25 trillion for residential and US$228 billion for commercial green buildings.", ["US$1.5 trillion by 2040", "US$1.25 trillion", "US$228 billion"], S.cool),
    C("Over 200 million tons of carbon dioxide equivalent a year by 2040: the emissions the report finds sustainable space cooling could avoid.", ["over 200 million tons of carbon dioxide"], S.cool),
    C("45 percent of India's peak electricity demand in 2050 could come from space cooling alone, the report notes.", ["peak electricity demand in 2050"], S.cool),
  ] },
  { id: "coldchain", name: "Cold chain and refrigeration", lines: [
    C("Closing gaps in the cold chain: the national cold chain centre found a gap of 3.27 million metric tons of storage for fresh produce in 2015.", ["gap of 3.27 million metric ton"], S.cool),
  ], figs: [
    C("US$29 billion by 2038: the market potential and investment opportunity in cold chain and refrigeration, with emissions savings of 77 million tons of carbon dioxide equivalent a year by 2038.", ["US$29 billion by 2038", "77 mtCO2e annually by 2038"], S.cool),
    C("1.7 million jobs: what the agricultural cold chain alone could create, the report estimates.", ["1.7 million jobs"], S.cool),
  ] },
  { id: "transport", name: "Passenger transport", lines: [
    C("More efficient air conditioning in cars and buses, through standards and labelling for vehicles.", ["US$8 billion"], S.cool),
  ], figs: [
    C("US$8 billion: the market potential and investment opportunity in passenger transport cooling, with emissions savings of 14 million tons of carbon dioxide equivalent a year by 2038.", ["US$8 billion", "reduction potential of 14 mtCO2e"], S.cool),
  ] },
  { id: "refrigerants", name: "Refrigerants and servicing", lines: [
    C("Lower-impact refrigerants: studies the report cites estimate India's yearly refrigerant demand could fall 31 percent from business as usual by 2038.", ["31 percent from a BAU scenario by 2038"], S.cool),
    C("Skilled servicing: jobs for air-conditioning technicians are expected to grow tenfold, from 0.2 million in 2017 to 2 million.", ["from a base of 0.2 million technicians in 2017"], S.cool),
  ], figs: [] },
];
const COOL_EIGHT = C("", ["eight key clustered"], S.cool);
const COOL_LAB = C("The report proposes \"living laboratories\" for thermal comfort: spaces where users and researchers develop affordable, energy-efficient cooling together.", ["living laboratories"], S.cool);
const COOL_PR = C("The World Bank's press release for the report gives a combined figure of about US$1.6 trillion by 2040 across these sectors, with 3.7 million jobs. The report's own figures are by sector and are given above in its frame.", ["1.6 trillion", "3.7 million jobs"], S.pr);
const COOL_READING = "Read beside the low share of homes with air conditioning, the report's emphasis on thermal comfort in affordable housing, passive design in planning and efficient fans points to protection that reaches most households first. That is Common Shade's reading: the report's own figures are by sector, and it does not set a share of households that will still lack air conditioning in 2040.";
const COOL_LINKS = [["/cooling-options/", "Cooling options compared"], ["/solutions/", "Solutions library"], ["/heat-economy/businesses/", "Businesses offering protection"], ["/heat-economy/money/", "The funding landscape"], ["/living-knowledge/", "Living Knowledge"], ["/wet-bulb-wall/", "The wet-bulb wall"]];
const COOL_LIMITS = [
  "An investment opportunity is a market estimate, not money committed or spent; the report's figures are for 2038 or 2040 and rest on its own scenarios.",
  "Figures are in US dollars as the report gives them, never converted or added together across sectors.",
  "The report dates from November 2022; programmes it names may have changed since.",
  "Lines on this page are Common Shade's reading of the report; its own wording decides.",
];
const LAN_LIMITS = [
  "This is a review of studies from many countries; few of them were set in South or Southeast Asia, as the paper itself notes.",
  "The paper is general guidance on risk, not personal medical advice. No single temperature threshold suits everyone.",
  "Lines on this page are Common Shade's reading of the paper, with short quotes; the paper's own wording decides.",
];


// ================= Heat as an economic risk (second set, shared the same day) =================
const ECON = { slug: "heat-economic-risk", title: "Heat as an economic risk, read for action",
  lede: "Six documents from insurance, development finance, economics and consulting read heat as a risk to growth, jobs, budgets and insurability: a World Economic Forum report on insuring against extreme heat, two IMF working papers, a World Economic Forum story with the Asian Development Bank, and two McKinsey Global Institute studies of India. What each finds, in its own frame, and where the gaps lie.",
  desc: "Heat as an economic risk, read for action: a World Economic Forum report on insuring against extreme heat, two IMF working papers on heat and growth, an Asia-Pacific story with the Asian Development Bank, and two McKinsey studies of India's heat and adaptation costs, with each figure in its own frame and every endnote checked." };
const DOCS = { ins: { id: "hr2-wef-ins", name: "Insuring Against Extreme Heat: Navigating Risks in a Warming World", by: "World Economic Forum, with Allianz, January 2025" },
  story: { id: "hr2-wef-story", name: "Extreme heat is the next big economic risk for Asia and the Pacific. Resilience is key", by: "World Economic Forum story, written with the Asian Development Bank, June 2026" },
  m20: { id: "hr2-mck-2020", name: "Will India get too hot to work?", by: "McKinsey Global Institute, 2020" },
  imf26: { id: "hr2-imf-2026-page", name: "The Growth Effects of Natural Disasters: Evidence From A Novel Global Dataset Over 1970-2023", by: "IMF Working Paper 2026/106, June 2026 (the authors' views, not necessarily the IMF's)" },
  imf24: { id: "hr2-imf-2024", name: "Rising Temperature, Nuanced Effects: Evidence from Seasonal and Sectoral Data", by: "IMF Working Paper 2024/202, September 2024 (the authors' views, not necessarily the IMF's)" },
  m26: { id: "hr2-mck-2026", name: "Addressing India's climate adaptation gap", by: "McKinsey Global Institute, February 2026 (first published in Mint), drawing on its December 2025 report Advancing adaptation", also: "hr2-mgi-adapt" } };
const ECON_WORLD = [
  C("An estimated 489,000 people die from extreme heat each year, the report says, and heat is projected to cause $2.4 trillion in productivity losses a year by 2030.", ["489,000", "$2.4 trillion in productivity losses annually by 2030"], S.ins),
  C("Insurance covers little of what disasters cost in India: about 9% of economic loss from natural disasters is insured there, against about 58% in North America, a gap the report calls the insurance protection gap.", ["only 9% in India", "insurance protection gap"], S.ins),
];
const ECON_ASIA = [
  C("Asia is warming almost twice as fast as the global average, the story notes, citing the World Meteorological Organization.", ["almost twice as fast as the global average"], S.story),
  C("Around 75% of workers in Asia and the Pacific were already exposed to excessive heat in 2020, above the global 71%, and heat stress could cost the equivalent of 13 million jobs across ASEAN economies by 2030 (both figures from the International Labour Organization).", ["Around 75% of its workers", "13 million jobs across ASEAN"], S.story),
  C("Women carry more during heatwaves: the story reports that 60% see an increase in unpaid work, as caregiving, water and food duties grow.", ["60% seeing an increase in unpaid labour"], S.story),
  C("Heat strains the power that cooling depends on: solar panels lose efficiency above 25°C, and the region accounts for around 62% of cooling-related emissions worldwide.", ["Solar panels lose efficiency above 25", "62% of cooling-related emissions"], S.story),
  C("The Asian Development Bank's Urban Heat and Health (HEAT) Toolkit was used in Jakarta to map heat-risk hotspots, weighing heat exposure with vulnerability, informal settlements, critical infrastructure and access to cooling and health care.", ["Urban Heat and Health (HEAT) Toolkit", "In Jakarta"], S.story),
];
const ECON_GROWTH = [
  C("Across 196 countries from 1970 to 2023, storms, floods, droughts and heatwaves each reduce GDP growth in the year they strike, by roughly 0.1 to 0.2 percentage points on average, with the largest effects in emerging markets and developing economies, an IMF working paper finds.", ["storms, floods, droughts, and heatwaves significantly reduce growth on impact", "196 countries over the period 1970"], S.imf26),
  C("Severe events cost far more: a once-in-100-year heatwave is associated with growth about 0.5 percentage points lower, and the loss is often not made up quickly.", ["storms or heatwaves reducing growth by ~0.5pp"], S.imf26),
  C("In its estimates, a heatwave one standard deviation more intense than usual lowers growth by about 1.14 percentage points; advanced economies seem less harmed, so the effect mostly reflects more vulnerable countries.", ["would lower growth by ~1.14pp", "advanced economies seem less harmed"], S.imf26f),
  C("Heatwaves are frequent in its data, in about 68% of country-years, and often go unrecorded in disaster databases because they may not trigger a formal emergency declaration.", ["About 68% of years see at least one heatwave", "may not trigger formal emergency declarations"], S.imf26f),
  C("The growth hit from heatwaves on impact has eased in recent decades, which the authors link to adaptation such as wider air conditioning and shifts away from heat-exposed work; droughts have grown more damaging.", ["contemporaneous growth impact of storms and heatwaves has attenuated", "increased air-conditioning penetration"], S.imf26f),
  C("A second IMF working paper reads temperature by season: in emerging markets and developing economies, hotter springs and summers slow growth in manufacturing and, above all, agriculture.", ["hotter spring and summer temperatures reduce growth in real value-added of manufacturing", "seasonal temperature is a better approximation of weather than annual temperature"], S.imf24),
  C("A spring 1°C hotter lowers year-on-year agricultural growth by about 0.8 percentage points in the same season, and the harm of a hot spring is larger and lasts longer than the benefit of a warmer winter.", ["by about 0.8 percentage points", "larger and more persistent than the positive effect of a warmer winter"], S.imf24),
];
const ECON_INDIA = [
  C("Without targeted adaptation, around 160-200 million people in India could face a 5 percent chance each year of a lethal heat wave as early as 2030, the 2020 study estimates.", ["160-200 million", "5 percent chance of being exposed to a lethal heat wave"], S.m20),
  C("It estimates outdoor working hours lost rising by about 15 percent by 2030, a risk to GDP it puts at $150-250 billion, and capital costs of up to $110 billion to address some of the lethal-heat risk with air conditioning.", ["approximately 15 percent by 2030", "$150-250 billion", "capital costs of up to $110 billion"], S.m20),
  C("Across India, maximum wet-bulb temperatures have climbed over 30 years with rising humidity, while maximum air temperatures have not.", ["maximum air temperatures have not increased"], S.m20),
  C("India spends about $13 billion a year on climate adaptation, the 2026 article estimates; at 2°C of warming its yearly adaptation costs could pass $200 billion, about $125 per person.", ["about $13 billion a year on climate adaptation", "about $125 per person"], S.m26),
  C("Nearly 80% of that spending would go to heat stress and drought, through active and passive cooling and irrigation, as debilitating heat stress could last more than a month longer where it already occurs.", ["Nearly 80% of the spending would address heat stress and drought", "average duration of debilitating heat stress"], S.m26),
  C("Adaptation returns about seven times its cost in avoided damage at 2°C, the article finds, yet at current trends India would cover only about one-quarter of what is needed.", ["seven times its cost", "only one-quarter of the required amount"], S.m26),
  C("It points to early warning for urban outdoor workers and farm labourers among the steps public authorities can take.", ["early warning systems could help urban outdoor workers"], S.m26),
];
const ECON_INS = [
  C("In 2024 a programme with SEWA combined heat parametric insurance with direct cash for 46,000 women in informal work, triggered by set high temperatures in three Indian states, alongside a heat early warning system.", ["46,000 informal female workers", "Triggered by specific high temperatures in three states in India"], S.ins),
  C("The report is clear that parametric insurance has limits: products can become financially unsustainable as payouts grow more frequent, and awareness of how they work is still low.", ["Though parametric insurance presents many benefits, it has limits", "more frequent payouts", "lack of awareness of the potential benefits of parametric solutions"], S.ins),
  C("Early warning systems have helped cut deaths from natural disasters by 76% since the 1970s, the report notes, and can work together with parametric insurance.", ["reduce the number of people killed by natural disasters by 76% since the 1970s"], S.ins),
  C("It describes public-private ideas beyond insurance itself: air conditioner loans before an expected heatwave, subsidised access to privately owned cool spaces, and cooling stations, shared water tanks and shaded workspaces.", ["air conditioner loans before an expected heatwave", "subsidized access to privately owned cool spaces", "cooling stations, shared water tanks and shaded workspaces"], S.ins),
  C("It recalls that India's first heat action plan followed a 2010 heatwave in Ahmedabad that brought a 43% increase in mortality.", ["43% increase in mortality"], S.ins),
];
// how security institutions read the same warming: one labelled note, the documents' framing not adopted
const SECURITY = [
  C("A 2021 US National Intelligence Estimate assesses a growing risk of conflict over water and migration as temperatures rise, particularly after 2030, and a growing chance that a country will unilaterally test and deploy large-scale solar geoengineering.", ["growing risk of conflict over water and migration", "unilaterally test and deploy large-scale solar geoengineering"], ["hr2-nie-2021"]),
  C("A 2022 Army University Press book reads climate change for military readers, noting among wider pressures that heat stress strikes livestock and food production as well as people.", ["frames climate change from the perspective of soldiers", "livestock also suffer from heat stress"], ["hr2-army-2022"]),
];
const SECURITY_NOTE = "Security institutions are another audience reading the same warming. These documents say little about heat itself, and Common Shade does not adopt their framing of countries as risks; they are noted here so readers know how heat enters those conversations.";
const ECON_LINKS = [["/paying-when-heat-strikes/insurance/", "Heat insurance and financial protection"], ["/heat-economy/where-costs-land/", "Where heat's costs land"], ["/a-livable-future/", "A Livable Future, read for action"], ["/cooling-investment-india/", "Cooling India, read for action"], ["/wet-bulb-wall/", "The wet-bulb wall"], ["/rest-without-losing-income/", "Rest without losing income"]];
const ECON_LIMITS = [
  "These are estimates from an industry forum, a consultancy and IMF staff, built on their own models and scenarios. IMF working papers are research in progress, in their authors' views; none of these documents is a peer-reviewed study, and Common Shade has not re-run them.",
  "Figures stay in their document's frame and year, in US dollars as given; they are never added together or converted.",
  "A projection of risk is not a forecast of what will happen; the 2020 study's figures assume no targeted adaptation.",
  "Where a story reports another body's figure (the International Labour Organization, the World Meteorological Organization), the original is that body's.",
];

// ================= GFDRR Annual Report 2025 (Signals) =================
const GFDRR = [
  C("GFDRR moved into the World Bank's Infrastructure Vertical in 2025, to bring resilience into large infrastructure investment.", ["GFDRR was moved to the World Bank's Infrastructure Vertical in 2025"], S.gf),
  C("It reports scaling up support for extreme heat resilience: tools, analytics and policy guidance from heatwave alerting and response systems to urban cooling.", ["scaling up its support for work on extreme heat resilience", "from heatwave alerting and response systems to urban cooling initiatives"], S.gf),
  C("In Surat it supported community-based urban heat mapping that combined satellite data with citizen observations to find neighbourhood heat risk.", ["In Surat, GFDRR supported a pioneering community", "combined satellite data with citizen observations"], S.gf),
  C("In Bangkok it supported an urban heat risk study led with the Bangkok Metropolitan Administration, whose actions run from cooling corridors and shelters to heat resilience in planning and building codes.", ["Bangkok Metropolitan Administration", "expanding cooling corridors and shelters"], S.gf),
  C("It funded a method to assess heat risk in schools and work on heatwave impacts on transport systems.", ["heat resilience in schools", "address heatwave impacts on transport systems"], S.gf),
];

// ================= references as printed, each with its own check =================
const refs = file => JSON.parse(fs.readFileSync(path.join(DIR, file), "utf8"));
function references(which) {
  const [file, prefix] = { lancet: ["refs-lancet.json", "hr-lan-"], cooling: ["refs-cooling.json", "hr-cool-"], wef: ["refs-wef.json", "hr-wef-"], imf: ["refs-imf.json", ""] }[which];
  return refs(file).map((r, i) => {
    const id = r.reuse || (which === "imf" ? `hr-${r.paper}-${r.n}` : prefix + r.n), s = G.get(id);
    const status = !s ? "not staged" : G.passed(id) ? "checked" : (s.url ? "not confirmed" : "no link found");
    return { n: which === "imf" ? i + 1 : r.n, id, title: r.title.replace(/\s*\u2014\s*/g, " - "), year: r.year, kind: r.kind, url: s && s.url, status };
  });
}
const STATUS = { checked: "Opened and checked", "not confirmed": "Not yet confirmed", "no link found": "No link found", "not staged": "Not staged" };

function gate(list) { const shown = [], held = []; list.forEach(c => (ok(c) ? shown : held).push(c)); return { shown, held }; }
const ALL_LAN = () => [...LAN_KEY, ...LAN_BODY, ...LAN_WHO, ...LAN_WORK, ...LAN_SPORT, ...LAN_CITY, ...LAN_FUTURE];
const ALL_ECON = () => [...ECON_WORLD, ...ECON_GROWTH, ...ECON_ASIA, ...ECON_INDIA, ...ECON_INS, ...SECURITY];
const ALL_COOL = () => [...COOL_WHY, ...COOL_CHAIN, ...COOL_ICAP, ...COOL_SECTORS.flatMap(s => [...s.lines, ...s.figs]), COOL_EIGHT, COOL_LAB, COOL_PR];
function heldBack() { return [...ALL_LAN(), ...ALL_COOL(), ...ALL_ECON(), ...GFDRR].filter(c => !ok(c)).map(c => `${c.src[0]}: ${c.terms.join(" + ")}`); }
const strip = s => s.replace(/<[^>]+>/g, "");

// llms-full.txt
function md(site = SITE) {
  const sec = (h, list) => { const s = gate(list).shown; return s.length ? [h, ...s.map(c => `- ${c.text}`)] : []; };
  const rl = which => references(which).filter(r => r.status === "checked").map(r => `${r.title} (${r.year}) ${r.url}`).join("; ");
  const count = which => { const R = references(which); return `${R.filter(r => r.status === "checked").length} of ${R.length}`; };
  return [`## ${LAN.title}`, `${site}/${LAN.slug}/ · the paper: ${LAN.doi}`, LAN.lede,
    ...sec("Key messages:", LAN_KEY), ...sec("How heat harms the body:", LAN_BODY), ...sec("Who carries more of the risk:", LAN_WHO),
    ...sec("Work:", LAN_WORK), ...sec("Sport and heat indices:", LAN_SPORT), ...sec("Cities:", LAN_CITY), ...sec("The future:", LAN_FUTURE),
    "A reading for South and Southeast Asia (Common Shade's, not the paper's):", ...LAN_READING.map(([t, l]) => `- ${t} See: ${l.map(([u, x]) => `${x} ${site}${u}`).join("; ")}`),
    "Limits:", ...LAN_LIMITS.map(t => `- ${t}`),
    `References checked (${count("lancet")}): ${rl("lancet")}`,
    "", `## ${COOL.title}`, `${site}/${COOL.slug}/ · the report: ${COOL.okr}`, COOL.lede,
    ...sec("Why cooling matters, as the report finds:", COOL_WHY), ...sec("Cold chains:", COOL_CHAIN), ...sec("The India Cooling Action Plan:", COOL_ICAP),
    ...(ok(COOL_EIGHT) ? ["Eight opportunities in four sectors:"] : []),
    ...COOL_SECTORS.flatMap(s => { const l = gate(s.lines).shown, f = gate(s.figs).shown; return l.length || f.length ? [`${s.name}:`, ...l.map(c => `- ${c.text}`), ...f.map(c => `- Figure: ${c.text}`)] : []; }),
    ok(COOL_LAB) ? COOL_LAB.text : "", ok(COOL_PR) ? COOL_PR.text : "", `Common Shade's reading: ${COOL_READING}`,
    "Limits:", ...COOL_LIMITS.map(t => `- ${t}`),
    `References checked (${count("cooling")}): ${rl("cooling")}`,
    "", `## ${ECON.title}`, `${site}/${ECON.slug}/`, ECON.lede,
    ...sec("The world, as the insurance report finds:", ECON_WORLD), ...sec("What heat does to growth (IMF working papers):", ECON_GROWTH), ...sec("Asia and the Pacific:", ECON_ASIA), ...sec("India:", ECON_INDIA), ...sec("Insurance, and what sits beside it:", ECON_INS),
    ...(gate(SECURITY).shown.length ? ["How security institutions read it (a labelled note, their framing not adopted):", ...gate(SECURITY).shown.map(c => `- ${c.text}`), SECURITY_NOTE] : []),
    "Limits:", ...ECON_LIMITS.map(t => `- ${t}`),
    `Endnotes of the insurance report checked (${count("wef")}): ${rl("wef")}`,
    `References of the two IMF working papers checked (${count("imf")}): ${rl("imf")}`].filter(Boolean).join("\n");
}

// a pointer on the insurance hub (/paying-when-heat-strikes/insurance/), shown only once its line passed
function hubNote(esc) {
  const c = ECON_INS[1]; if (!ok(c)) return "";
  return `<div class="cs-note cs-note--watch" id="wef-2025"><p class="cs-note__label">Read beside this</p><p>${esc(c.text)} The World Economic Forum's 2025 report on insuring against extreme heat is read, with its limits and every endnote checked, in <a href="/${ECON.slug}/">${esc(ECON.title)}</a>.</p></div>`;
}

module.exports = { SECURITY, SECURITY_NOTE, hubNote, ECON, DOCS, ECON_WORLD, ECON_GROWTH, ECON_ASIA, ECON_INDIA, ECON_INS, ECON_LINKS, ECON_LIMITS, ALL_ECON, SITE, LAN, COOL, S, ok, via, gate, strip, heldBack, md, references, STATUS,
  LAN_KEY, LAN_BODY, LAN_WHO, LAN_WORK, LAN_SPORT, LAN_CITY, LAN_FUTURE, LAN_READING, LAN_LIMITS,
  COOL_WHY, COOL_CHAIN, COOL_ICAP, COOL_SECTORS, COOL_EIGHT, COOL_LAB, COOL_PR, COOL_READING, COOL_LINKS, COOL_LIMITS, GFDRR, ALL_LAN, ALL_COOL };
