// Common Shade: the words for Phase 5.8, "Who protects people before, during and after a hot day?", shared by the pages
// (tools/build-urban-heat-risk.js), llms-full.txt (md()) and the open data. Every finding is a line in
// research/2026-12/urban-heat-risk/claims.js, named here by its key and shown only when found() confirms its terms; a table
// cell that rests on a line disappears with it, and the cell then says "Not found in the sources read" (never a zero).
// Three kinds of protection stay apart: prevention (before summer), forecast-based action (before the hottest day) and
// financial protection (after a loss). Nothing here totals money, limits, premiums, allocations or payouts across rows,
// ranks a group, a country or a city, or presents the vendor at her stall as a real place where all three operate.
"use strict";
const AS_OF = "17 December 2026";
const NF = "Not found in the sources read";
const NONE = `No qualifying public heat-specific evidence located in the sources reviewed as of ${AS_OF}.`;
const NYE = "Not yet examined";

// the passage that joins the three tools (one per page, the same words on each)
const PASSAGE = {
  h: "Before summer. Before the hottest day. After a loss.",
  lede: "Picture a vendor at her stall through one hot season. It is an illustrative situation, not a place where all three of these are known to work together. Three kinds of protection could reach her, at three different times, and each is a different question with its own evidence.",
  steps: [
    { k: "shade", when: "Before summer", what: "Prevention: is there shade over the stall when the sun is hottest and people are there?", href: "/plan/field-check/#shade-time", tool: "Where does the shade fall when people need it?" },
    { k: "time", when: "Before the hottest day", what: "Forecast-based action: once a forecast is out, can anyone authorise, release and deliver help before the heat arrives?", href: "/plan/investment/warnings/#act-in-time", tool: "Can anyone act before the heat arrives?" },
    { k: "pay", when: "After a loss", what: "Financial protection: if the heat costs her a week's takings, would the cover she holds pay, and when?", href: "/paying-when-heat-strikes/insurance/tools/#pay-when", tool: "Would the protection pay when the loss occurs?" }
  ],
  note: "The three are kept apart on purpose: shade is not a payout, a payout is not early action, and early action is not compensation."
};

// ---- the three tools ----
const TOOLS = {
  shade: {
    id: "shade-time", h: "Where does the shade fall when people need it?",
    lede: "Count people and shade in short intervals through the hot hours, then read the share of person-time spent in shade. Coverage = the sum of (people in shade × minutes) divided by the sum of (all people counted × minutes).",
    rules: ["Intervals of the same kind cannot overlap; the tool refuses ones that do.", "A blank count is missing, never zero: the interval's minutes are reported as missing and left out of both sides.", "With no people counted, coverage is unavailable, not 0%.", "Observed, simulated and hypothetical counts are kept apart and never added together."],
    example: "Worked example (invented figures): 10 people for 30 minutes with 4 in shade, then 20 people for 15 minutes with 16 in shade. Shaded person-minutes are 4 × 30 + 16 × 15 = 360; all person-minutes are 10 × 30 + 20 × 15 = 600; coverage is 360 ÷ 600 = 60%.",
    transfer: "To use this in a smaller city in Maharashtra, such as a weekly market in a district town, count your own market on your own hottest afternoons. Delhi's figures describe Delhi's markets as a satellite overlay; they are not a starting value for anywhere else.",
    limit: "Coverage describes the minutes you counted, not the whole day or the whole season, and shade changes the heat people feel more than it changes air temperature.",
    plan: "Before and after: record the same hours on a comparable day before a change (a canopy, trees, a moved stall) and after it, and compare like with like: observed against observed."
  },
  pay: {
    id: "pay-when", h: "Would the protection pay when the loss occurs?",
    lede: "Enter a run of daily values, a rule (a threshold and a number of consecutive days), the date and size of a loss, and how long payment takes. The tool says whether the rule triggered, on which day, and how the payment meets the loss.",
    rules: ["A blank day is missing. If a missing day could decide the answer, the result is indeterminate, not 'no trigger'.", "If a fully observed run qualifies later, the rule triggered, but the earliest date may be uncertain.", "Choose whether a day counts when it is at the threshold (inclusive) or only above it (strict)."],
    cases: ["A loss with no payout: the heat hurt, the rule did not trigger.", "A payout with no loss: the rule triggered, no loss followed.", "A late payment: the money comes after the time it was needed.", "Missing data: a gap in the record decides the outcome."],
    basis: "Basis risk is the gap between the index a contract pays on and the loss a person has. A grid or a distant station measures the place's weather, not the stall's afternoon.",
    limit: "Invented values only. No real policy terms, premiums or payout amounts are used, and the result is not a quote, an offer or a prediction."
  },
  time: {
    id: "act-in-time", h: "Can anyone act before the heat arrives?",
    lede: "Enter when a forecast is issued and when the heat is expected, each with its time zone, and the hours each step takes. The tool reports the hours available, the hours needed and the margin.",
    rules: ["Each time carries a time zone offset, such as +05:30 or +06:00; a time without one is refused rather than guessed.", "Steps that run at the same time share a group; a group counts its longest step, never the sum.", "A blank step is unknown, not zero, so the margin is unknown too.", "Flags: the heat before the forecast, a missing step, delivery after onset, no one to authorise, no one to release money or supplies, and no one to check delivery."],
    example: "Worked example (invented figures): a forecast 36 hours before the heat, then authorisation 4 hours, release 8 hours, and mobilisation and delivery 20 hours, one after another: 32 hours needed, a margin of 4 hours. Add a 6-hour delay and delivery comes 2 hours after the heat arrives.",
    limit: "A planning exercise. It sends no alerts, reads no live forecast, and a margin on paper is not delivery on the day."
  }
};

// ---- Stream A: the CSE Delhi report, read claim by claim (cities/delhi) ----
const DELHI = {
  id: "delhi-heat-map", dz: "Heat map, read closely", h: "Delhi's heat map, read claim by claim",
  lede: "The Centre for Science and Environment's 2026 roadmap maps where Delhi's ground runs hottest and overlays markets, construction sites and settlements. Each line below says what kind of statement it is and what it does not show.",
  keys: ["a-method", "a-area", "a-green", "a-diurnal", "a-ac", "a-construction", "a-markets", "a-bastis", "a-sim", "t-mrt", "t-envimet", "a-bocw", "a-sewa"],
  note: "Surface temperature, air temperature and heat felt are different measures. A share of markets or sites is not a share of vendors or workers, and a simulation is a model of a design, not a measurement."
};

// ---- Stream A: the AMRUT 2.0 pilot (fund/public-finance) ----
const PILOT = {
  id: "heat-pilot-stages", h: "India's heat resilient cities pilot, stage by stage",
  lede: "Under AMRUT 2.0, the Ministry of Housing and Urban Affairs has named 12 cities for \"Building Heat Resilient Cities: A Strategic Pilot for Urban India\". Each stage of public money needs its own evidence; a city named is not a city funded.",
  cities: ["Bengaluru", "Bhopal", "Dehradun", "Ghaziabad", "Gurugram", "Guwahati", "Gwalior", "Jodhpur", "Ludhiana", "Nashik", "Vadodara", "Visakhapatnam"],
  stages: ["Named", "Assessed", "Plan approved", "Sanctioned", "Released", "Contracted", "Delivered", "Maintained", "Outcomes measured"],
  // a stage is found only where a shown line says it, city by city; "reported" marks news, not an order
  found: { Named: { all: "p-pilot" } },
  reported: { Ludhiana: { line: "l-ludhiana", text: "Funding reported in the news (Rs 5 crore), not a sanction order" } },
  note: "\"Not found in the sources read\" describes the documents read, not the city's progress. CSE's training page says the 12 cities are receiving funding; the ministry's release describes an assessment. No sanction, release or contract was found for any city.",
  keys: ["p-pilot", "h-funding", "l-ludhiana", "p-hap"]
};

// ---- Stream B: who carries heat risk in insurance (paying-when-heat-strikes/insurance) ----
// the ten groups open reporting names from AM Best's 2026 edition (financial year 2025), five from each of AM Best's two
// lists; GIC Re, screened as the Asian reinsurer behind much of India's market, sits outside the ten
const QUESTIONS = [
  "Is it a risk carrier for a heat cover in South or Southeast Asia?",
  "Which layer does it carry (insurer, reinsurer)?",
  "Is the trigger and its data source published?",
  "Is a payout record published?",
  "Does it publish research or a model on heat?",
  "Is there an independent evaluation?"
];
const GROUPS = [
  { name: "Munich Re", list: "IFRS 17", a: [NONE, NONE, NONE, NONE, NONE, NONE], searched: true },
  { name: "Swiss Re", list: "IFRS 17", a: [{ k: "s-2024", t: "Yes: reinsurer of the SEWA heat cover, 2024 to 2025" }, { k: "s-2024", t: "Reinsurer, behind ICICI Lombard" }, { k: "s-trigger", t: "Percentile thresholds from a reanalysis data set" }, { k: "s-2024-sr", t: "92 percent of 50,000 paid after May 2024 (its own account)" }, NYE, NYE] },
  { name: "Hannover Re", list: "IFRS 17", a: [NONE, NONE, NONE, NONE, NONE, NONE], searched: true },
  { name: "SCOR", list: "IFRS 17", a: [NONE, NONE, NONE, NONE, { k: "r-scor", t: "Research on heat and insured lives (United Kingdom)" }, NYE], searched: true },
  { name: "China Re", list: "IFRS 17", a: [NYE, NYE, NYE, NYE, NYE, NYE] },
  { name: "Lloyd's", list: "Other (not IFRS 17)", a: [NYE, NYE, NYE, NYE, NYE, NYE] },
  { name: "Berkshire Hathaway", list: "Other (not IFRS 17)", a: [NYE, NYE, NYE, NYE, NYE, NYE] },
  { name: "RGA", list: "Other (not IFRS 17)", a: [NYE, NYE, NYE, NYE, NYE, NYE] },
  { name: "Everest", list: "Other (not IFRS 17)", a: [NYE, NYE, NYE, NYE, NYE, NYE] },
  { name: "RenaissanceRe", list: "Other (not IFRS 17)", a: [NYE, NYE, NYE, NYE, NYE, NYE] },
  { name: "GIC Re (India; outside the ten named)", list: "Not in the open lists", a: [NONE, NONE, NONE, NONE, NONE, NONE], searched: true }
];
const RANKING = {
  id: "who-carries-reinsurance", h: "Reinsurers and heat: what the largest groups publish",
  lede: "Reinsurers carry part of the risk behind many covers. AM Best's 2026 World's 50 Largest Reinsurers (financial year 2025) is the denominator: 50 groups in two lists that are not comparable, one for groups reporting under IFRS 17 and one for the rest. Open reporting names ten of them, five from each list; the full table is a subscriber report.",
  keys: ["r-edition", "r-named"],
  note: "Listed in AM Best's own order within each list, which is a measure of size, not of heat work. Nothing here ranks a group. \"" + NONE + "\" describes the sources reviewed, not the group's business; \"" + NYE + "\" means the sources were not read."
};
const YEARS = {
  id: "sewa-policy-years", h: "One heat cover, three policy years",
  lede: "The heat cover for women informal workers enrolled through SEWA changed carrier, trigger and scale from year to year, so a figure from one year does not describe another.",
  cols: ["Policy year", "Insurer", "Reinsurer", "People covered", "Trigger", "Payout record", "Who paid the premium"],
  rows: [
    { k: "s-2023", c: ["2023", "ICICI Lombard", "Zurich Re", "21,000 women, five districts of Gujarat", "Three consecutive hot days, district thresholds", "Did not pay out in 2023", "A grant (USD 12.14 a member)"] },
    { k: "s-2024", c: ["9 April 2024 to 31 March 2025", "ICICI Lombard", "Swiss Re", "50,000 insured women, 22 districts", "Two consecutive days above 41.6°C to 46.1°C by district", "Payouts in 17 of 22 districts to about 92 percent", NF] },
    { k: "s-2025", c: ["15 April 2025 to 14 April 2026", "United India Insurance", "None named", "Over 225,000 women", "District thresholds; a separate one-time cash layer above 38°C", "INR 36,13,607 in 2025 (loss ratio about 3 percent)", NF] }
  ],
  keys: ["s-delay", "a-sewa"],
  note: "A payout shows the contract worked as written, not that lost income was covered. Amounts stay in their own currency and year and are never added across years."
};

// ---- Stream C: humanitarian early action, country by country (paying-when-heat-strikes) ----
const COUNTRIES = ["Bangladesh", "India", "Indonesia", "Nepal", "Pakistan", "Philippines", "Sri Lanka", "Viet Nam"];
const OPS = {
  Bangladesh: [
    { code: "MDRBD032", kind: "Early Action Protocol (forecast-based)", status: "Approved 2023; activated 21 April 2024", keys: ["c-bd-eap", "c-bd-act", "c-bd-fr"] },
    { code: "MDRBD034", kind: "DREF response (after the heat arrived)", status: "Response, May to August 2024", keys: ["c-bd034"] }
  ],
  Nepal: [{ code: "MDRNP020", kind: "Simplified Early Action Protocol (forecast-based)", status: "Approved 28 November 2025; no activation document listed", keys: ["c-np"] }],
  "Viet Nam": [{ code: "MDRVN022", kind: "Early Action Protocol (forecast-based)", status: "Never activated in its validity period (April 2021 to August 2026)", keys: ["c-vn"] }]
};
const HUMANITARIAN = {
  id: "early-action-heat", h: "Red Cross Red Crescent heat operations, country by country",
  lede: "The IFRC's Disaster Response Emergency Fund (DREF) pays for two different things: early action under a protocol agreed in advance, released when a forecast meets its trigger, and a response once the heat has arrived. A protocol on file is not an activation, and neither is insurance or compensation.",
  none: `No heat-wave operation listed in IFRC GO when read (${AS_OF}).`,
  keys: ["c-register"],
  others: "The heat early action of other agencies named in the brief (the Anticipation Hub, Start Network, OCHA and CERF, WFP, FAO, UNDRR, WMO, WHO, GHHIN, ILO, UNICEF, UN-Habitat, C40, ICLEI, ICRC and Practical Action) is not yet examined here.",
  note: "IFRC GO lists IFRC operations only; heat work by governments, by National Societies on their own funds or by other agencies is not in it. Amounts stay in Swiss francs or local currency as reported."
};

// ---- "Who carries the heat risk?": a searchable comparison (paying-when-heat-strikes) ----
// fields: what, kind (prevention / forecast / financial), decides, pays, delivers, verifies, carrier, money (as stated, never
// summed), status (the furthest step the sources show), keys (the lines it rests on; a row shows only when all are shown)
const KIND = { prevention: "Prevention (before summer)", forecast: "Forecast-based action (before the hottest day)", response: "Response (once the heat has arrived)", financial: "Financial protection (after a loss)" };
const ROWS = [
  { what: "Building Heat Resilient Cities pilot, India (12 cities)", kind: "prevention", decides: "Ministry of Housing and Urban Affairs", pays: NF, delivers: NF, verifies: NF, carrier: "Not applicable (public budget)", money: NF, status: "Announced: cities named for assessment", keys: ["p-pilot"] },
  { what: "Construction workers' welfare cess fund for heat emergencies, Delhi", kind: "financial", decides: "Construction workers' welfare board (proposal only)", pays: "The cess fund, if adopted", delivers: NF, verifies: NF, carrier: "Not applicable (welfare fund)", money: "Rs 8,000 was paid in 2024 for the pollution ban; no heat amount set", status: "Recommendation, not adopted", keys: ["a-bocw"] },
  { what: "SEWA heat cover, 2023", kind: "financial", decides: "Trigger written into the policy", pays: "ICICI Lombard (insurer)", delivers: "SEWA (enrolment)", verifies: NF, carrier: "ICICI Lombard; Zurich Re as reinsurer", money: "Sum insured INR 7,600 a member", status: "In force; no payout in 2023", keys: ["s-2023"] },
  { what: "SEWA heat cover, 2024 to 2025", kind: "financial", decides: "Trigger written into the policy", pays: "ICICI Lombard (insurer)", delivers: "SEWA (enrolment)", verifies: NF, carrier: "ICICI Lombard; Swiss Re as reinsurer", money: NF, status: "Paid in 17 of 22 districts", keys: ["s-2024"] },
  { what: "SEWA heat cover, 2025 to 2026", kind: "financial", decides: "Trigger written into the policy", pays: "United India Insurance (insurer)", delivers: "SEWA (enrolment)", verifies: NF, carrier: "United India Insurance; no reinsurer named", money: "INR 36,13,607 paid in 2025", status: "Paid in 2025", keys: ["s-2025"] },
  { what: "Dhaka heatwave Early Action Protocol (MDRBD032)", kind: "forecast", decides: "Trigger in the protocol (forecast of 38°C for two days, heat index 38)", pays: "IFRC DREF, anticipatory pillar", delivers: "Bangladesh Red Crescent Society", verifies: "Post-distribution survey by the implementer (households' own report)", carrier: "Not applicable (a fund, not insurance)", money: "CHF 249,271 allocated automatically at the trigger", status: "Activated 21 April 2024; final report published", keys: ["c-bd-eap", "c-bd-act", "c-bd-fr"] },
  { what: "Bangladesh heatwave DREF response (MDRBD034)", kind: "response", decides: "IFRC DREF approval after the event", pays: "IFRC DREF", delivers: "Bangladesh Red Crescent Society", verifies: "Implementer's final report", carrier: "Not applicable (a fund, not insurance)", money: NF, status: "Delivered as reported: an estimated 460,000 reached of 500,000 targeted", keys: ["c-bd034"] },
  { what: "Viet Nam heat wave Early Action Protocol (MDRVN022)", kind: "forecast", decides: "Trigger in the protocol", pays: "IFRC DREF, anticipatory pillar", delivers: "Viet Nam Red Cross Society", verifies: NF, carrier: "Not applicable (a fund, not insurance)", money: NF, status: "Never activated; thresholds not met", keys: ["c-vn"] },
  { what: "Nepal heatwave simplified Early Action Protocol (MDRNP020)", kind: "forecast", decides: "Trigger in the protocol", pays: "IFRC DREF, anticipatory pillar", delivers: "Nepal Red Cross Society", verifies: NF, carrier: "Not applicable (a fund, not insurance)", money: NF, status: "Approved 28 November 2025; no activation listed", keys: ["c-np"] }
];
const COMPARE = {
  id: "who-carries-heat-risk", h: "Who carries the heat risk?",
  lede: "Who decides, who pays, who delivers and who checks, for each kind of protection in the sources read. Search or filter by kind. Figures stay as each source states them, in their own currency, and are never added up.",
  search: "Search the rows", all: "Every kind", empty: "No row matches. Clear the search to see every row.",
  cols: ["What", "Kind", "Who decides", "Who pays", "Who delivers", "Who checks", "Risk carrier", "Money, as stated", "Furthest step shown"],
  note: "A risk carrier is the organisation that pays when a claim falls due; a fund, a budget or a welfare board is not insurance. An approval is not a release, an allocation is not a payment, and an activation is not an outcome."
};

const OPEN = {
  file: "who-carries-heat-risk",
  note: "Maintenance: rows come from tools/urban-heat-risk-text.js and lines from research/2026-12/urban-heat-risk/claims.js; a row is included only while found() confirms every line it rests on (batch 2026-12-urban-heat-risk). To update, read the new document, add or change the line with its terms, stage, run verify-sources.yml and rebuild. Never total the money column. The worked examples of the three tools are synthetic and are not included."
};

module.exports = { AS_OF, NF, NONE, NYE, PASSAGE, TOOLS, DELHI, PILOT, QUESTIONS, GROUPS, RANKING, YEARS, COUNTRIES, OPS, HUMANITARIAN, KIND, ROWS, COMPARE, OPEN };
