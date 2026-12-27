// Common Shade: the words of "India, district by district" (/atlas/india/ and /atlas/india/<state>/), shared by the
// builder (tools/build-atlas-india.js), the page script (through window.IHA), the print sheets and llms-full.txt, so the
// page and the text an AI agent reads never differ. The brief is briefs/india-heat-atlas-prompt.md; the rules are in
// atlas/india/atlas-core.js. Every figure on the pages is computed by the pipeline in research/2026-12/india-heat-atlas/;
// every sentence about a source shows only when tools/source-gate.js found() confirms the terms it rests on.
"use strict";
const ORIGIN = require("./site-origin.js");
const G = require("./source-gate.js"), fs = require("fs"), path = require("path");
// projections appear in the words only once the ensemble has written them (data/atlas-india/projections/)
const PD = path.join(__dirname, "..", "data", "atlas-india", "projections");
const PROJ = fs.existsSync(PD) && fs.readdirSync(PD).some(f => f.endsWith(".json"));

const SLUG = "atlas/india";
const TITLE = "India, district by district: how the hot season has changed";
const NAV = "India's heat, district by district";
const H1 = NAV;
const DESC = `Days over 40 °C, nights above 26 °C and 30 °C and the hottest day, in every Indian district where the record can tell districts apart: observed since 1979${PROJ ? ", projected to 2060" : ""}, each figure with its period, its source and the check it passed.`;
const LEDE = "How many days pass 40 °C from March to May, how many nights stay above 26 °C and 30 °C, and how hot the hottest day of the year gets, district by district where the data can tell districts apart, and state by state where it cannot. Each figure carries its period and its source, and an observed figure appears only where it passed a check against India Meteorological Department's own gridded record.";
const INDICATIVE = "Boundaries are indicative. They are drawn to place the figures, not to settle any boundary.";

// the indicators. line: the fixed counting line's source, a sentence shown only when its terms were found
const IND = {
  hot40: { label: "Days over 40 °C, March to May", short: "Days over 40 °C", unit: "days a year", d: 0,
    lines: [{ id: "iha-cckp-docs", terms: ["Number of Hot Days (Tmax > 40°C)"], text: "The World Bank's Climate Change Knowledge Portal counts days with a maximum over 40 °C as one of its hot-day measures." },
      { id: "iha-imd-faq", terms: ["or more for Plains"], text: "India Meteorological Department's heat wave criteria start from a maximum of 40 °C or more in the plains." }] },
  night26: { label: "Nights above 26 °C", short: "Nights above 26 °C", unit: "nights a year", d: 0,
    lines: [{ id: "iha-cckp-docs", terms: ["Number of Tropical Nights (T-min > 26°C)"], text: "The World Bank's Climate Change Knowledge Portal counts tropical nights with a minimum above 26 °C." }] },
  night30: { label: "Nights above 30 °C", short: "Nights above 30 °C", unit: "nights a year", d: 0,
    lines: [{ id: "iha-tca-km", terms: ["Nights above 30"], text: "The Telangana Climate Atlas counts nights above 30 °C." }] },
  run: { label: "Longest run of days over 40 °C, March to May", short: "Longest run over 40 °C", unit: "days in a row", d: 0, observedOnly: true, lines: [] },
  hottest: { label: "The hottest day of the year", short: "Hottest day", unit: "°C", d: 1, lines: [] }
};
const LINE_NOTE = "Each line is a counting line with its source, not a medical limit or a safety threshold.";

// what the map can show
const VIEWS = [
  { id: "normal", label: "Average a year, 1991-2020", kind: "observed" },
  { id: "recent", label: "Average a year, the last ten years", kind: "observed" },
  { id: "change", label: "Change across the record", kind: "observed", diverging: true },
  { id: "ssp245|2041-2060", label: "Projected change by 2041-2060, middle path (SSP2-4.5)", kind: "projected", diverging: true },
  { id: "ssp585|2041-2060", label: "Projected change by 2041-2060, high emissions (SSP5-8.5)", kind: "projected", diverging: true },
  { id: "gwl:2", label: "Projected change at 2 °C of global warming", kind: "projected", diverging: true }
];
const WINDOWS = [
  ["ssp245|2021-2040", "2021-2040, SSP2-4.5"], ["ssp245|2041-2060", "2041-2060, SSP2-4.5"],
  ["ssp585|2021-2040", "2021-2040, SSP5-8.5"], ["ssp585|2041-2060", "2041-2060, SSP5-8.5"],
  ["gwl:1.5", "1.5 °C of global warming"], ["gwl:2", "2 °C of global warming"]
];

const W = {
  held: "Not shown here: the record and the observations disagree by more than the test allows.",
  heldShort: "Not shown: did not pass the check",
  stateOnly: "Shown for the state as a whole",
  noCells: "Not shown: too small for the grid",
  partGrid: "Not shown: too little of the district lies on the record's land cells",
  subTitle: n => `${n}: sub-districts, projected change`,
  subLede: n => `The projections' finer grid can tell ${n}'s sub-districts apart, so their projected changes have a page of their own. Observed figures stay at district level.`,
  subOpen: "Open the sub-district map and tables",
  subBack: n => `Back to ${n}, district by district`,
  subDesc: n => `${n}, sub-district by sub-district: projected change in hot days, warm nights and the hottest day by 2041-2060, the median of the models with their spread.`,
  notComputed: "Not computed yet",
  areaWeighted: "Averaged over the area",
  peopleWeighted: "Weighted by where people live",
  people: "Weighted by where people live (WorldPop 2020) gives",
  clear: "a clear trend (modified Mann-Kendall test, 5% level)",
  unclear: "not a clear trend at the 5% level",
  agree: (a, n) => `${a} of ${n} models agree on the direction`,
  robust: "at least 80% of models agree on the direction",
  notRobust: "fewer than 80% of models agree on the direction",
  reference: "Change from the models' own 1995-2014 average. Projected figures are not joined to the observed record.",
  absolute: (v, u) => `about ${v} ${u} in the models`,
  noAbsolute: "Shown as a change only: the models' own 1995-2014 average is not close enough to the record here to give a level.",
  plans: "Heat action plans in the archive",
  noPlans: "No plan for this state in the archive yet. Not found in the sources read.",
  equity: "documented health and equity provisions",
  print: "Print this state on two pages",
  csv: "Download the districts as CSV",
  nojs: "The map shows the first view. Every figure is in the tables below.",
  loading: "Loading the figures…",
  offline: "The figures could not load. Check the connection and try again; every figure is also in the tables below.",
  empty: "No figure for this choice here.",
  condH: "Who lives there, in 2011",
  condNav: "Who lives there",
  condLede: "Five conditions that decide whether protection from heat can be used, as the census recorded them in 2011. Each is shown with what it is a sign of and what it is not.",
  overlapNav: "Where the lines meet",
  overlapLimit: "What this does not say",
  notRead: "Not read",
  condPanel: "Who lives there, 2011",
  pick: "Choose a district on the map or in the table to see its figures."
};

const METHOD = [
  ["The places", "District boundaries from geoBoundaries (gbOpen, 2021), state boundaries from the DataMeet India community, both indicative. Each district's Census 2011 population is carried to today's districts by area share, so every state adds up exactly to its Census 2011 total."],
  ["The observed record", "NOAA's CPC Global Unified Temperature analysis, daily, on a 0.5-degree grid (about 55 km), from 1979 to the latest full year. A district's figure weights each grid cell by the share of its area inside the district, with the figure weighted by where people live beside it. A state's figure is computed from the grid cells, never by averaging its districts."],
  ["Complete years only", "A year counts in a grid cell with at most 15 missing days, and no more than 3 in any month; a district's year counts only when every one of its cells is complete."],
  ["The check", "Before any figure was seen, the test was fixed: for each state and measure, the yearly counts are set against India Meteorological Department's gridded record (1 degree) and every NOAA GSOD weather station in the state that passes the same completeness rules. A measure shows in a state only when its bias, its year-to-year correlation and, for days over 40 °C, the share of hot days caught, all pass. The scores are listed state by state below."],
  ["The finest unit the data supports", "A figure is published for districts only where the median district holds at least one whole grid cell; otherwise the state's figure alone is shown, with the reason. The projections, on a finer grid, reach sub-districts in a few states for the same reason."],
  ["Trends", "Theil-Sen slopes, tested with a modified Mann-Kendall test that allows for one year resembling the next (Hamed and Rao, 1998). A change is the slope across the whole record; it is called clear only at the 5% level."],
  PROJ && ["The projections", "NASA's NEX-GDDP-CMIP6, daily, downscaled and bias-corrected to 0.25 degree, every model with the scenarios used. Each model's change is measured from its own 1995-2014 average; the page shows the median model, the 10th to 90th percentile across models and how many agree on the direction (the IPCC AR6 Atlas's simple approach: at least 80% of at least five models). Warming levels use each model's own 20-year window from the IPCC Atlas's table."],
  PROJ && ["Levels from the models", "A projected level (not only a change) appears only where the indicator passed the observed check and the models' own 1995-2014 median sits close enough to the record for the same years."],
  ["A rerun", "The pipeline is a set of scripts with fixed inputs; rerunning it from the cached raw files gives the same files, byte for byte."]
].filter(Boolean);
// the working files, for people who want to check or reuse the figures (names of files stay in the addresses only)
const FILES = {
  h: "Download the files behind this atlas", lede: "These are the working figures the pages are drawn from. All of them cover India only. They are averages for districts and states, never readings for a village, a street or a home.",
  one: [
    ["spine.json", "Districts, then and now", "Which 2011 census district each present-day district came from, and how its people were shared out. Boundaries change, so a shared-out figure is an estimate."],
    ["conditions.json", "Who lives there", "Households with water on the premises and other measures from the 2011 census. They are old, and describe no household today."],
    ["subdistricts.json", "Sub-districts", "Only where the projections are fine enough to say something."],
    ["weights/cpc050.json", "How the half-degree weather grid meets each district", "The share of each square counted for each district. It covers the observed figures."],
    ["weights/nex025.json", "How the quarter-degree model grid meets each district", "The same, for the projections."],
    ["weights/nex025-sub.json", "How the model grid meets each sub-district", "The same, for sub-districts."],
    ["weights/imd100.json", "How the one-degree grid meets each district", "Used only to compare the figures with India Meteorological Department records. It holds shares, not the department’s temperatures."]
  ],
  stateH: "State by state", kinds: [
    ["observed", "Observed", "Temperature measures from the NOAA global grid. Each file names its first and last year, and which measures passed the comparison with other records. A measure that did not pass is still marked in the file and stays off the pages."],
    ["projections", "Projected", "Changes from a set of climate models, each against its own 1995 to 2014 average, with the spread between models. A projection is not a forecast for a year."],
    ["geometry", "Outlines", "Simplified district outlines for drawing the map. They are not fit for deciding where a boundary runs."]
  ],
  rights: "The sources are named with their own terms under Sources. Please credit them as well as Common Shade. The daily weather files they come from are not copied here; their publishers hold them."
};
const LIMITS = [
  `A grid cell covers about 55 km on a side for the observed record${PROJ ? " and about 27 km for the projections" : ""}. ${PROJ ? "Neither sees" : "It does not see"} a city's own heat, a street or a building; a district figure describes the district's area as the grid sees it.`,
  "The observed record is an analysis built from weather stations. Where stations are few, such as in the mountains and the northeast, it fills in between them, which is one reason the check exists.",
  "Heat stress measures that include humidity, wind and sun (WBGT, UTCI) are not shown by district: the hourly data they need could not be read for every district without an account. They stay out until they can be computed and checked the same way.",
  PROJ && "Projections describe what climate models give for a scenario, not a forecast for any year. The spread between models is shown, never hidden behind a single number.",
  "Nothing here is a warning, a safety threshold or advice. For today's heat, follow India Meteorological Department and the local authority.",
  "Nothing is ranked. Tables are in alphabetical order, and the colours show a value, not a grade.",
  "Colours use one scale for the whole country, so a colour means the same figure on every page of the atlas."
].filter(Boolean);
const CREDIT = { id: "iha-tca-climate", terms: ["15 NEX-GDDP-CMIP6 models"], text: "The Telangana Climate Atlas, by the Bharti Institute of Public Policy at the Indian School of Business, showed what a state's climate atlas can be, and is this atlas's benchmark: its own figures for Telangana are set beside the ones computed here, with every difference named." };
// The benchmark beside the credit. Each figure from the Telangana atlas is gated by the words it rests on; this
// atlas's figures come from research/2026-12/india-heat-atlas/telangana-benchmark.json (ensemble.js), never typed.
// The reasons for the gap in warm nights are set out in research/2026-12/india-heat-atlas/telangana-comparison.md.
const BENCH = {
  h: "This atlas beside the Telangana Climate Atlas",
  rows: [
    { id: "iha-tca-km", terms: ["26.7 a year"], ind: "hot40", win: "tcaBase", label: "Days above 40 °C, March to May, 1985-2014", theirs: "26.7 a year" },
    { id: "iha-tca-km", terms: ["39.2 in 2027"], ind: "hot40", win: "ssp245", label: "Days above 40 °C, March to May, 2027-2047, SSP2-4.5", theirs: "39.2 a year" },
    { id: "iha-tca-km", terms: ["Nights above 30", "0.2 a year"], ind: "night30", win: "tcaBase", label: "Nights above 30 °C, 1985-2014", theirs: "0.2 a year" }
  ],
  cols: ["Measure and period", "Telangana Climate Atlas", "This atlas: median of the models (10th to 90th percentile)"],
  why: "Days above 40 °C agree within the tolerance this atlas uses. Warm nights differ in level for three reasons of method, not of climate. The Telangana atlas takes the median of its models at each grid point and year before averaging, which pulls a rare count towards none; this atlas counts each model's nights first and takes the median last. The Telangana atlas shows a state's median grid point; this atlas averages the whole state. This atlas counts warm nights over the whole year.",
  note: "The two answer slightly different questions: the typical place, and the state as a whole."
};
const STUDIES = [
  { id: "iha-shah-2025", terms: ["India's districts", "1981-2023"], text: "A study of heat stress exposure across India's districts from 1981 to 2023 (Nature Communications, 2025)." },
  { id: "iha-kishore-2022", terms: ["large increase in the heat waves"], text: "A study of human influence on the risk of heat waves over India (Scientific Reports, 2022), which reports a large increase in heat waves." },
  { id: "iha-ratnam-2016", terms: ["rising trend of number of intense heatwaves"], text: "A study of how Indian heat waves form (Scientific Reports, 2016), which reports a rising trend in the number of intense heat waves." }
];
const QUESTION = "q-atlas-india-districts";

// the district panel on a city page (Akola, Nanded and Jalgaon): the city's own district, read from the atlas
const CITY = {
  cities: { akola: { state: "maharashtra", district: "akola" }, nanded: { state: "maharashtra", district: "nanded" }, jalgaon: { state: "maharashtra", district: "jalgaon" } },
  h: (district) => `${district} district in the India heat atlas`,
  blank: "Not computed for this measure.",
  obsOnly: "No projection is made for this measure.",
  barsH: "1991-2020 and 2041-2060",
  barO: "the 1991-2020 level;",
  barP: "the change by 2041-2060 (median), on the same scale. The change is from the models' own 1995-2014 average, so the two are not added.",
  lede: (district, state, proj) => `How the hot season has changed across ${district} district, ${state}, from a gridded daily record checked against India Meteorological Department's own${proj ? ", and how it may change by 2041-2060" : ""}. A district average, which describes the district, not a street or a household.`,
  observed: "Observed, 1991-2020, a year",
  change: "Change across the record",
  projected: "By 2041-2060, SSP2-4.5",
  open: (district) => `Open ${district} on the state map, with every measure and its check`,
  note: "Not a forecast, a warning or advice.",
};

// who lives there (Phase 5): a short set of conditions that decide whether protection can be used, each from Census 2011
// with what it is a sign of and what it is not. No composite: the Telangana atlas made the same choice, and no weights
// have been agreed. NFHS district tables download only after a login or a form asking for personal details, so they are not read.
const COND = {
  electricity: { label: "Households lit by electricity", short: "Electricity", unit: "% of households", src: "iha-census-hl14",
    is: "a connection to the grid reaching the home", not: "whether power holds through a hot afternoon or night, or whether a household can afford to run a fan or a cooler" },
  water: { label: "Households with drinking water within the premises", short: "Water within premises", unit: "% of households", src: "iha-census-hl14",
    is: "a source of drinking water inside the home or its compound, so no walk to fetch it in the heat", not: "whether it flows in May, how much there is, or whether it is safe to drink" },
  fuel: { label: "Households cooking with gas, electricity or biogas", short: "Clean cooking fuel", unit: "% of households", src: "iha-census-hl14",
    is: "cooking without a wood, crop or dung fire in the kitchen", not: "whether the cylinder is refilled, or whether it is used for every meal" },
  schooling: { label: "Women aged 15 and above with secondary schooling or more", short: "Women, secondary or more", unit: "% of women 15 and above", src: "iha-census-c08",
    is: "one of the ways written warnings and advice can be read and used", not: "whether warnings reach women, or what say women have in how a household responds to heat" },
  older: { label: "People aged 60 and above", short: "Aged 60 and above", unit: "% of everyone", src: "iha-census-c14",
    is: "how many older people live in the district", not: "whether they live alone, have care, or can reach a cool place" }
};
const COND_YEAR = "Census of India 2011, the latest census whose district tables are published. A district drawn since 2011 carries the figures of the districts it came from, weighted by where people lived, and only where those districts cover at least 95% of it.";
const COND_NOTE = "These describe conditions as the census recorded them in 2011, not a government's work, and not how any household copes. They are not added together into a score.";
// the overlap view: the owner's two fixed lines (atlas-core.js RULES.overlap), each with its source; no classes, no order
const OVERLAP = {
  h: "Where the two fixed lines meet",
  lede: (n, w) => `Two lines, fixed before any figure was seen: the yearly count of days over 40 °C from March to May rose by at least ${n} days across the observed record, and fewer than ${w}% of households had drinking water within the premises in 2011. A district meets both or it does not. Districts are listed in alphabetical order.`,
  heat: "The first line reads the observed record of this atlas (NOAA CPC, checked against India Meteorological Department's record); it is used only where days over 40 °C passed that check.",
  water: "The second line reads Census 2011 table HL-14.",
  not: "Meeting both lines is not a measure of risk, need or any government's work, and the two records come from different years. It points to where heat that has grown meets a water source outside the home, a question for people who know the district.",
  meets: "Meets both lines", nope: "Does not meet both", missing: "Not in both records", col: "Both lines",
  none: "No district here meets both lines in the records read.",
  held: "Not shown here: days over 40 °C did not pass the check in this state, or the conditions have not been read yet."
};

// gate a list of { id, terms, text }: shown when found() confirms every term
const gate = list => ({ shown: list.filter(l => G.found(l.id, l.terms)), held: list.filter(l => !G.found(l.id, l.terms)) });
const src = id => G.get(id);

// numbers in words: a figure with its unit
function fig(v, ind, opts) {
  if (v == null || !isFinite(v)) return "not shown";
  const I = IND[ind], d = I.unit === "°C" ? 1 : 0, r = +(+v).toFixed(d) || 0, s = (opts && opts.sign && r > 0 ? "+" : "") + r.toFixed(d);
  if (I.unit === "°C") return `${s} °C`;
  const u = opts && opts.sign ? (I.unit === "days in a row" ? "days" : I.unit.replace(" a year", "")) : I.unit;
  return `${s} ${Math.abs(Math.round(v)) === 1 ? u.replace(/^days/, "day").replace(/^nights/, "night") : u}`;
}

// llms-full.txt: what the atlas is, its method and limits, and every state's checked figures in words
function llms(data) {
  const out = [`## ${TITLE}`, "", `${DESC} ${INDICATIVE}`, "", `Page: ${ORIGIN.SITE}/${SLUG}/`, ""];
  out.push("### What is counted", ...Object.values(IND).map(i => `- ${i.label} (${i.unit})${i.observedOnly ? ", observed only" : ""}.`), `- ${LINE_NOTE}`, "");
  out.push("### Method", ...METHOD.map(([h, t]) => `- ${h}: ${t}`), "", "### Limits", ...LIMITS.map(t => `- ${t}`), "");
  const ck = Object.keys(COND).filter(k => G.passed(COND[k].src));
  if (ck.length) out.push("### Who lives there, in 2011", COND_YEAR, ...ck.map(k => `- ${COND[k].label} (${COND[k].unit}): a sign of ${COND[k].is}; not a sign of ${COND[k].not}.`), `- ${COND_NOTE}`, "");
  const cr = gate([CREDIT]).shown; if (cr.length) out.push(`### Inspiration and benchmark`, cr[0].text, "");
  if (data && data.states) {
    out.push("### State by state (alphabetical)");
    data.states.forEach(s => out.push(`- ${s.name} (${ORIGIN.SITE}/${SLUG}/${s.id}/): ${s.summary}`));
    out.push("");
  }
  return out.join("\n") + "\n";
}

module.exports = { COND, COND_YEAR, COND_NOTE, OVERLAP, SLUG, TITLE, NAV, H1, DESC, LEDE, INDICATIVE, IND, LINE_NOTE, VIEWS, WINDOWS, W, METHOD, FILES, LIMITS, CREDIT, BENCH, STUDIES, QUESTION, CITY, gate, src, fig, llms };
