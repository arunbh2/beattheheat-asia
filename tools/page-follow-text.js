// Common Shade: the words for Phase 4 of briefs/new-pages-100x-prompt.md ("For your place" and "Following, not only
// reading") on the fourteen pages first published on 5 and 6 December 2026, shared by tools/build-page-follow.js and
// llms-full.txt, so they never differ:
//   "Read on the newest pages" on city and country pages: the checked lines of those pages that name the place
//   "In numbers, for your country" on each page: open figures already read on a schedule (data/live), one country at a
//     time, each with its year, source and what it is not
//   "Moving now" on each page: Signals records under the page's topics
//   open questions sent to the learning agenda (data/site/learning.json), and an Atom feed of each page's changes
// Counts are read at build time, never typed. A place a page does not name is "Not found yet", describing the page.
"use strict";
const SITE = require("./site-origin.js").SITE;

// the fourteen pages, in menu order, with their short names and the Signals topics their "Moving now" reads
const PAGES = [
  { slug: "understand/cooling-trap", short: "The cooling trap", topics: ["cooling"], has: { moving: true } },
  { slug: "understand/food-and-agriculture", short: "From seed to plate", topics: ["food"], has: { moving: true } },
  { slug: "heat-and-security", short: "Heat and security", topics: ["labour", "cooling"] },
  { slug: "understand/corporate-esg", short: "Corporate ESG and supply chains", topics: ["esg"] },
  { slug: "act/workplace-heat-law", short: "Workplace heat law in Asia", topics: ["labour"] },
  { slug: "fund/public-finance", short: "Public finance and procurement", topics: ["labour", "cooling"] },
  { slug: "fund/banks-regulators", short: "Banks, microfinance and regulators", topics: ["esg", "food"] },
  { slug: "fund/private-capital", short: "Private capital and markets", topics: ["esg", "cooling"] },
  { slug: "a-livable-future", short: "A Livable Future, read for action", topics: ["labour"] },
  { slug: "heat-risk-assessment", short: "Assessing a city's heat risk", topics: ["labour"] },
  { slug: "heat-health-risks", short: "How heat harms health, read for action", topics: ["labour"] },
  { slug: "cooling-investment-india", short: "Cooling India, read for action", topics: ["cooling"] },
  { slug: "heat-economic-risk", short: "Heat as an economic risk, read for action", topics: ["esg", "labour"] },
  { slug: "rising-heat-rising-risk", short: "Rising heat across Asia and the Pacific, read for action", topics: ["labour", "cooling"] },
  // added by Phase 4 of briefs/csr-100x-prompt.md; place: false keeps it out of "Read on the newest pages", since
  // country and city pages carry its own block, "Company giving rules here" (tools/build-csr.js context())
  { slug: "understand/csr", short: "Company giving and heat", topics: ["csr", "esg"], place: false },
];

// ---------- "Read on the newest pages" on city and country pages ----------
const READ = {
  h: "Read on the newest pages",
  lede: n => `The lines on Common Shade's newest pages that name this place, each in its document's own checked words. ${n}`,
  count: (k, n, place) => k ? `${k} of the ${n} newest pages name ${place}.` : `None of the ${n} newest pages names ${place} yet.`,
  more: k => `${k} more ${k === 1 ? "line" : "lines"}`, moreLead: "On the page:", source: "Source:",
  none: (place) => `Not found yet: the checked lines on this page do not name ${place}. This describes the page, not the place.`,
  noneAll: (place) => `Not found yet: the checked lines on these pages do not name ${place}. This describes the pages, not the place.`,
  region: "Each new page is shown, with what it says, or does not yet say, about this city, its region and its state.",
  regionNote: "A line that names the state or the country is about a wider area, not this city.",
};
// the three Maharashtra cities are the first test (briefs/three-cities-el-nino-news-prompt.md): their region and state
const REGIONS = { akola: ["Vidarbha", "Maharashtra"], nanded: ["Marathwada", "Maharashtra"], jalgaon: ["Khandesh", "Maharashtra"] };
// the words a country's lines use for it
const DEMONYM = { India: ["Indian"], Bangladesh: ["Bangladeshi"], Indonesia: ["Indonesian"], Nepal: ["Nepali", "Nepalese"], Philippines: ["Philippine", "Filipino"], "Sri Lanka": ["Sri Lankan"], Thailand: ["Thai"] };

// ---------- "In numbers, for your country" ----------
// each figure the panel can show: the feed, the series, and what it is not (Common Shade's reading of the figure's limits)
const FIG = {
  informal: { feed: "ilostat-informal", series: "SEX_T", not: "A national share of all employment, not a count of who works in heat." },
  power: { feed: "worldbank", series: "EG.ELC.ACCS.ZS", not: "A connection, not hours of supply or enough power to run cooling." },
  older: { feed: "worldbank", series: "SP.POP.65UP.TO.ZS", not: "A national share of the population, not who is at risk in a city." },
  urban: { feed: "worldbank", series: "SP.URB.TOTL.IN.ZS", not: "Each country defines urban in its own way." },
  under5: { feed: "who-gho", series: "MDG_0000000007", not: "Deaths from all causes, not deaths from heat." },
  ncd: { feed: "who-gho", series: "NCDMORT3070", not: "From all four main noncommunicable diseases, not from heat." },
};
const NUMBERS = {
  id: "in-numbers", h: "In numbers, for your country",
  lede: "Background figures from open data read on a schedule, one country at a time. Each keeps its own year and source, and says what it is not. They sit beside the documents above; they are not findings of those documents, and they do not compare countries.",
  label: "Country", ph: "Choose a country",
  nojs: "Every country's figures are listed below; with JavaScript on, choose one.",
  empty: "Choose a country to see its figures.",
  missing: "Not reported in this source.",
  stale: d => `The last fetch failed; this is the copy fetched ${d}.`,
  more: "Open data feeds: sources, dates and what they miss",
  byPage: {
    "understand/cooling-trap": ["power", "urban", "older"],
    "understand/food-and-agriculture": ["informal", "urban"],
    "heat-and-security": ["power", "urban"],
    "understand/corporate-esg": ["informal"],
    "act/workplace-heat-law": ["informal", "older"],
    "fund/public-finance": ["informal", "urban", "older"],
    "fund/banks-regulators": ["informal", "urban"],
    "fund/private-capital": ["power", "urban"],
    "a-livable-future": ["informal", "urban", "older"],
    "heat-risk-assessment": ["urban", "older", "ncd"],
    "heat-health-risks": ["older", "under5", "ncd"],
    "cooling-investment-india": ["power", "urban"],
    "heat-economic-risk": ["informal", "older"],
    "rising-heat-rising-risk": ["urban", "older", "informal"],
    "understand/csr": ["informal", "urban"],
  },
};

// ---------- "Moving now" ----------
const MOVING = {
  id: "moving-now", h: "Moving now",
  lede: topics => `Developments Common Shade follows on Signals under ${topics}, newest step first, each with how far its evidence reaches.`,
  none: "No development under these topics is tracked on Signals yet.",
  all: n => `All ${n} on Signals`,
};

// ---------- open questions, also on the learning agenda ----------
const QUESTIONS = {
  id: "open-questions", h: "Open questions",
  lede: "What the documents read here do not yet measure. Each question is also on the learning agenda, dated, with what could answer it.",
  have: "What there is", link: "On the learning agenda",
};
// one question per page that did not carry its own. Each is also in data/site/learning.json, word for word (added there
// by hand, dated, then advanced like any other question); tools/build-page-follow.js stops when one is missing there,
// and tools/check-page-follow.js compares the words. The system lenses keep theirs in tools/system-lenses-text.js
const NEW_QUESTIONS = {
  "fund/public-finance": { id: "q-heat-budget-reach", loop: "protection", q: "How much heat-related public spending reaches informal and outdoor workers and tenants in informal settlements, and through which budget lines?", have: "Climate budget tags, disaster fund records and audits; none read here counts spending by who it reaches.", could: "Trace heat-related lines in a few state and city budgets from allocation to the people served.", scale: "Three states or cities, two budget years" },
  "fund/banks-regulators": { id: "q-heat-repayment", loop: "debt", q: "How do hot months change repayment for small borrowers, told apart from elections, debt levels and other pressures?", have: "Industry reviews and rating notes name heat beside other factors; none read here separates heat's share.", could: "Read monthly repayment records against local heat days for several lenders, with their consent.", scale: "Three lenders, two hot seasons" },
  "fund/private-capital": { id: "q-cooling-spillover", loop: "cooling", q: "When cooling is financed for one building or site, what happens to heat and evening power demand in the streets and homes around it?", have: "Project records count cooling delivered on site; effects beyond the site are not measured in the documents read.", could: "Measure night temperatures and evening demand around a few financed sites, before and after.", scale: "Two or three sites, two summers" },
  "heat-and-security": { id: "q-household-continuity", loop: "energywater", q: "When power fails in a heatwave, which household services stop first, such as fans, medicine cold chains and water pumps, and for how long?", have: "Security assessments model failures between infrastructure systems; household effects are described only in general.", could: "Log outages during heatwaves beside household and clinic reports in a few cities.", scale: "Three cities, one hot season" },
  "understand/corporate-esg": { id: "q-heat-injury-recorded", loop: "invisible", q: "How much heat illness at work is recorded as heat illness in company and injury reports?", have: "Reporting formats count injuries by kind and severity, not by cause.", could: "Set workplace injury records beside clinic records for the same workers in a hot season.", scale: "A few workplaces in two sectors" },
  "act/workplace-heat-law": { id: "q-paid-rest-uptake", loop: "squeeze", q: "Where rest in heat is paid, do workers take more of it than where it is not?", have: "Laws and guidance; few studies of the rest workers actually take.", could: "Compare rest taken during heat alerts in workplaces with and without paid rest.", scale: "Two countries, one hot season" },
};

// ---------- Phase 5: "In short" at each page's opening, and a two-page sheet to print ----------
// the 50-word openings, one per page, in the site's own words: what the page reads and what a reader can do there,
// with no figures and no claim beyond the page. They open each page, travel as "Copy for WhatsApp" and print on the
// sheet. Drafts in seven languages are in research/2026-12/new-pages-100x/translations/, unpublished until a speaker
// has reviewed each (the folder is kept off the site by _config.yml).
const SHORT = {
  "understand/cooling-trap": "Heat sells air conditioners, and air conditioners heat the street. This page reads what markets, efficiency standards, refrigerant rules and power grids say about cooling, in their own checked words, with three tiers of cooling, passive first, and a tool to choose a tier for a place.",
  "understand/food-and-agriculture": "Heat reaches the plate long before the market. This page follows extreme heat from seeds, crops, livestock and fish ponds through cold chains, farm debt and food prices to city households, in the documents' own checked words, with a tool to follow one food stage by stage.",
  "heat-and-security": "Defence and intelligence documents plan for heat: troops, equipment, power grids, cascading failure. This page reads them in their own checked words, then sets out, as Common Shade's reading, what a continuity plan for people would add: the household, the clinic and the water pump when power fails.",
  "understand/corporate-esg": "When companies report on climate, heat often goes uncounted. A plain-English guide to ESG reporting and extreme heat in Asia: the rules that now ask for numbers, what raters and lenders look at, where heat lands in supply chains, and questions buyers and investors can ask. Not investment advice.",
  "act/workplace-heat-law": "What does the law say about working in heat? A general overview of workplace heat stress law in South and Southeast Asia, country by country, in checked sources, with a tool showing which lines speak to your workplace and questions to take to it. Not legal advice; consult local counsel.",
  "fund/public-finance": "Where does heat sit in a public budget? This page reads what finance ministries, finance commissions, cities and audits say about heat, in their own checked words, with a tool to find heat in a national, state or city budget and to tell a budget line from money spent.",
  "fund/banks-regulators": "How do central banks, lenders, microfinance institutions and insurance regulators see extreme heat? Their own checked words, the instruments already working, and a tool that walks a supervisor, lender, insurer or investor through where heat enters a loan or an investment. Nothing here is financial advice.",
  "fund/private-capital": "What do investors price when it comes to extreme heat, and what do they miss? Asset owners, infrastructure and venture investors, development finance and reinsurers, in their own checked words, with a tool showing where heat enters an investment. Nothing here is financial advice.",
  "a-livable-future": "The World Bank's 2026 report on heat, jobs and growth in South Asia's cities, read for action: its findings with their limits, its interventions mapped to where Common Shade covers them, and a one-page meeting sheet with three questions for city teams, health workers, funders or community groups.",
  "heat-risk-assessment": "How can a city team assess its heat risk? Three levels of assessment from a World Bank technical note, with the questions to ask about hazard, health, work and infrastructure, the methods that answer them, where to start on Common Shade, and a meeting sheet for each kind of reader.",
  "heat-health-risks": "How does heat harm the body, and who carries more risk? The Lancet's 2021 review in plain language: work, sport, cities and the future, with a reading for South and Southeast Asia, every reference checked, and three questions to bring to a meeting for your role.",
  "cooling-investment-india": "Who in India has cooling, and where could investment go? The World Bank's 2022 report on India's cooling sector, read for action: the India Cooling Action Plan, investment opportunities with figures kept in the report's frame, limits, every reference checked, and a meeting sheet for your role.",
  "heat-economic-risk": "Heat is becoming an economic risk. A World Economic Forum report on insurance, IMF working papers on heat and growth, an Asia-Pacific story with the Asian Development Bank and McKinsey studies of India, read for action: each figure in its own frame, every endnote checked, and a meeting sheet.",
  "rising-heat-rising-risk": "ESCAP's Asia-Pacific Disaster Report 2025, Rising Heat, Rising Risk, read for action: cities, health, work, power and warnings, a regional heat-resilience framework and how to pay for it, each figure in its own frame, every bibliography entry checked, and a meeting sheet for your role.",
  "understand/csr": "Company giving rules rarely name heat, yet heat protection can sit under health, water, environment and disaster. This page reads the CSR rules of seven countries in their own checked words, and helps prepare a concept note and a checklist for a CSR committee. Not legal, tax or financial advice.",
};
const IN_SHORT = {
  label: "In short", copy: "Copy for WhatsApp", copied: "Copied. Paste it into a chat.", failed: "Copying did not work here; select the text above instead.",
  open: "Open in WhatsApp", print: "Print a two-page sheet",
  chat: (text, url) => `${text}\n\n${url}`,
};
const SHEET = {
  kind: "Read for action · Two pages, for meetings and noticeboards",
  lines: "What the documents say, in their own checked words",
  linesNote: "The first lines of the page, each with its source number. The page holds the rest, each with its check.",
  ask: "Questions to bring", open: "An open question", moving: "Moving now, on Signals",
  noteLabel: "Read this first",
  movingNone: "No development under these topics is tracked on Signals yet.",
};

// ---------- the Atom feed of each page's changes ----------
const FEED = { title: short => `Changes to ${short}`, subtitle: "Each reviewed change to this page on Common Shade, from its record of changes" };

// the pages read on city and country pages ("Read on the newest pages")
const PLACE = PAGES.filter(p => p.place !== false);
module.exports = { SITE, PLACE, SHORT, IN_SHORT, SHEET, PAGES, READ, REGIONS, DEMONYM, FIG, NUMBERS, MOVING, QUESTIONS, NEW_QUESTIONS, FEED };
