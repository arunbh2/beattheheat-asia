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
const SITE = "https://beattheheat.asia";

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

// ---------- the Atom feed of each page's changes ----------
const FEED = { title: short => `Changes to ${short}`, subtitle: "Each reviewed change to this page on Common Shade, from its record of changes" };

module.exports = { SITE, PAGES, READ, REGIONS, DEMONYM, FIG, NUMBERS, MOVING, QUESTIONS, NEW_QUESTIONS, FEED };
