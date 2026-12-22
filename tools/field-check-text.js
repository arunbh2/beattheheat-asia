// Phase 5.4, "What to check on the ground": the words the field check page (/plan/field-check/), its printed sheet, the
// blocks on city, atlas, solution, plan and workbook pages, "Same afternoon, different work" on /wet-bulb-wall/, the
// reading guide on the India heat action plan archive and llms-full.txt share, so they never differ.
// A line that rests on a document names its claim ids (research/2026-12/field-check/claims.js); tools/build-field-check.js
// shows it only when the source check found every term the claim rests on. A line with `rule` is Common Shade's own
// editorial rule, labelled as such wherever it shows. The checks are original prompts written for this tool; the
// documents are where the reasons come from, not where the questions were copied from.
"use strict";

const PAGE = {
  path: "/plan/field-check/",
  title: "What to check on the ground",
  lede: "There is enough evidence to visit a place. What is still to learn before money is spent there?",
  desc: "Prepare a short field visit for a place, a group of people and a decision: what the map tells you, what it cannot, three questions to take, a printable field sheet and a record of what changed after the visit.",
  short: "Prepare a field visit before money is committed: three answers, a first check, a printable sheet and a record of what changed.",
  privacy: "Your answers stay in this browser. Nothing is sent anywhere. They are kept only while this page is open, unless you press Save on this device; Clear removes them. Do not write names, addresses, health details or contact details: the sheet never asks for them.",
  noscript: "Without JavaScript the three questions, the five pathways and a blank field sheet are below, ready to print and fill in by hand.",
};

const PROMPTS = {
  where: { legend: "1. Where are you looking?", hint: "A city or state Common Shade covers, a kind of setting, or a place not chosen yet. No street address is needed.",
    city: "A city", state: "A state (India)", setting: "A kind of setting", open: "Place still to be chosen" },
  who: { legend: "2. Who is here, and when?", hint: "Start from the people the decision is for and the hours when heat reaches them.", label: "Group (optional, in your own words)", period: "Period (optional, in your own words)" },
  decision: { legend: "3. What decision are you considering?" },
  submit: "Prepare my field sheet",
};

const SETTINGS = { school: "A school", market: "A market or street trading area", clinic: "A clinic or health centre", housing: "Homes in a neighbourhood", farm: "A farm or farm work", workplace: "Another workplace" };

const GROUPS = {
  pupils: { label: "Pupils during lessons", period: "School hours" },
  vendors: { label: "Vendors during trading", period: "Trading hours" },
  workers: { label: "Workers during a shift", period: "The shift" },
  patients: { label: "Patients during clinic hours", period: "Clinic hours" },
  residents: { label: "Residents overnight", period: "Night" },
  other: { label: "Another group and time", period: "" },
};

const DECISIONS = {
  visit: { label: "Prioritise a visit" },
  compare: { label: "Compare interventions" },
  plan: { label: "Review a plan" },
  funding: { label: "Prepare a funding discussion" },
};

// Common Shade's editorial rules, named wherever a question rests on one
const RULES = {
  occupied: "Common Shade's editorial rule: heat matters where and when people are, so a check starts with occupied rooms and hours, not with the surface a satellite sees.",
  control: "Common Shade's editorial rule: a measure people cannot control, afford or keep up is checked before it is costed.",
  reject: "Common Shade's editorial rule: the people affected can turn down or change an option, and the sheet records how.",
  continuity: "Common Shade's editorial rule: a service that people need through heat is checked for what happens when the power or water stops.",
  lead: "Common Shade's editorial rule: a forecast helps only if it arrives before the decision it is meant to change.",
  compare: "Common Shade's editorial rule: a before and after comparison uses the same hours, comparable weather and records what else changed.",
  held: "Common Shade's editorial rule: a question to take to the place. The document it draws on is shown once the source check confirms it.",
};

// the five documents, as the page credits them (their words stay on the page; see `exports` in sources.js)
const DOCS_NOTE = {
  heading: "Where these reasons come from",
  intro: "Five documents shared with Common Shade in December 2026. A line resting on one of them shows only once the source check found the words it rests on in the document at its address. Their words are credited where they are used; tables and figures are not reproduced.",
  restricted: "Lines from documents whose licence is not stated, or does not allow commercial reuse, appear on this page only. They are left out of Common Shade's open data, AI files and feeds.",
  held: "held until the source check confirms it",
};

const LIMITS = "This tool prepares a visit; it does not assess a place, rate a plan, certify anything as safe or replace local knowledge, a clinician or the national weather service. Nothing here is a worked or sample field visit, and the questions are prompts, not a survey instrument. Findings recorded here are the team's own and are never published as evidence.";

// the questions each pathway asks; `why` names claim ids or a rule. Up to three show first; the rest sit in the fold.
const PATHWAYS = {
  school: { label: "School", setting: "school",
    first: { any: { text: "Walk the occupied rooms during afternoon lessons and note which are hottest, and at what time.", why: { claims: ["fc-e-roof"], rule: "occupied" } },
      funding: { text: "Before costing a roof measure, find out which rooms are hottest while pupils are in them, and why.", why: { claims: ["fc-e-roof", "fc-b-roof"] } } },
    questions: [
      { id: "sch-rooms", text: "Which occupied rooms are hottest, and at what times?", why: { rule: "occupied" } },
      { id: "sch-cause", text: "Which surfaces, windows, airflow, occupancy or power conditions might explain it?", why: { claims: ["fc-e-roof"] } },
      { id: "sch-roof", text: "Who can confirm the roof can take a measure, and who will maintain it?", why: { claims: ["fc-b-roof"] } },
    ],
    more: [
      { id: "sch-record", text: "Record indoor readings by room type and time, an outdoor reading for comparison, how many people were in the room and how you measured." },
      { id: "sch-options", text: "Consider external shade, ventilation where it suits the room, roof measures and changes to timetables or room use, side by side." },
      { id: "sch-compare", text: "Compare the same occupied hours under comparable weather, and note anything else that changed.", why: { rule: "compare" } },
    ],
    never: "A satellite class cannot choose the intervention. The sheet never asks for pupils' names.",
    inclusion: { text: "Who was missing when the options were discussed: pupils, teachers, cleaning and kitchen staff, parents? Could the change add unpaid work for any of them, and how can they turn it down or change it?", why: { rule: "reject" } },
    indicators: ["ind-exposure-duration", "ind-adoption-retained", "ind-unintended-burden"] },
  market: { label: "Market", setting: "market",
    first: { any: { text: "Watch where people load, sell and wait during the hottest trading hours, and who uses the shade that exists.", why: { claims: ["fc-b-daytime"], rule: "occupied" } } },
    questions: [
      { id: "mkt-where", text: "Where are people loading, selling and waiting at peak hours?", why: { claims: ["fc-b-daytime"] } },
      { id: "mkt-control", text: "Who controls shade, water and permission to pause?", why: { rule: "control" } },
      { id: "mkt-cost", text: "What income or customer access might a change cost?", why: { claims: ["fc-e-payout"] } },
    ],
    more: [
      { id: "mkt-record", text: "Record who uses shaded spaces by time and group, whether water is there when it is needed, and whether any vendors were moved." },
      { id: "mkt-exclude", text: "Ask whose livelihood a permanent structure could shut out." },
      { id: "mkt-pause", text: "Ask what level and length of heat would lead traders to pause, and what a pause costs them.", why: { claims: ["fc-e-informal"] } },
    ],
    never: "Residential population counts miss the people who are at work in the market in the afternoon.",
    inclusion: { text: "Who controls the stall, the money and the space: the trader, a family member, a landlord, the market body? Could a change move women vendors to worse spots or add unpaid work, and how can traders turn it down or change it?", why: { rule: "reject" } },
    indicators: ["ind-exposure-protected-time", "ind-income-disruption", "ind-unintended-burden"] },
  clinic: { label: "Clinic", setting: "clinic",
    first: { any: { text: "Find out which waiting areas and essential services are exposed during a power cut, and what the fallback is.", why: { rule: "continuity" } } },
    questions: [
      { id: "cln-turn", text: "Can someone move into the shade and still hear or see when it is their turn?", why: { rule: "reject" } },
      { id: "cln-exposed", text: "Which waiting areas and essential services are exposed during outages?", why: { rule: "continuity" } },
      { id: "cln-fallback", text: "What is the fallback, and who is responsible for it?", why: { rule: "continuity" } },
    ],
    more: [
      { id: "cln-records", text: "Where do records miss people, for example care given privately or outside registries?", why: { claims: ["fc-e-private"] } },
      { id: "cln-record", text: "Track interruption hours and service availability in aggregate. No patient data is recorded." },
      { id: "cln-thresh", text: "Ask which heat warnings the clinic acts on, and what those warnings are based on.", why: { claims: ["fc-e-thresh"] } },
    ],
    evidence: { claims: ["fc-d-aor", "fc-d-self", "fc-d-confirm", "fc-d-ac"], label: "An evidence note, kept separate" },
    never: "A facility upgrade is never read as a change in anyone's health. No diagnoses or contact details are recorded.",
    inclusion: { text: "Who waits longest, and who cannot come back another day: older persons, persons with disabilities, people with young children, people who lose a day's pay? How can patients and staff turn down or change the option?", why: { rule: "reject" } },
    indicators: ["ind-continuity-hours", "ind-continuity-restore", "ind-unintended-burden"] },
  housing: { label: "Housing", setting: "housing",
    first: { any: { text: "Ask which rooms stay uncomfortable overnight, and keep day and night observations apart.", why: { claims: ["fc-e-lst"], rule: "occupied" } } },
    questions: [
      { id: "hsg-night", text: "Which rooms remain uncomfortable overnight?", why: { claims: ["fc-e-lst"] } },
      { id: "hsg-tenants", text: "What can tenants change without the owner's permission?", why: { rule: "control" } },
      { id: "hsg-tradeoffs", text: "How do bills, water, care work, privacy and ventilation affect the options?", why: { claims: ["fc-e-roof"], rule: "control" } },
    ],
    more: [
      { id: "hsg-record", text: "Record day and night observations separately, and who bears maintenance or any change in rent." },
      { id: "hsg-land", text: "Where planting is proposed, check that the land is there and who controls it.", why: { claims: ["fc-b-trees-land"] } },
    ],
    never: "One home's observations are never carried to another.",
    inclusion: { text: "Who stays home through the hottest hours, and who decides about the room: tenants, owners, women doing care work, older persons? Could the change raise bills or rents, and how can residents turn it down or change it?", why: { rule: "reject" } },
    indicators: ["ind-exposure-duration", "ind-unintended-cost", "ind-distribution-gap"] },
  agriculture: { label: "Agriculture", setting: "farm",
    first: { any: { text: "Name the task, season and hours that drive exposure, and the last moment a forecast could still change the plan.", why: { claims: ["fc-e-forecast"], rule: "lead" } } },
    questions: [
      { id: "agr-task", text: "Which task, season and time window drive exposure?", why: { rule: "occupied" } },
      { id: "agr-lead", text: "Does a forecast arrive before labour, transport or irrigation decisions are locked in?", why: { claims: ["fc-e-forecast"], rule: "lead" } },
      { id: "agr-earnings", text: "Who can change a work schedule without losing earnings, or shifting the burden to women?", why: { claims: ["fc-e-payout"] } },
    ],
    more: [
      { id: "agr-record", text: "Record separately: the forecast's lead time, whether people could act on it, the action taken and what it did to income." },
    ],
    never: "A forecast of the season is not a forecast of a single heatwave.",
    inclusion: { text: "Who does the hottest tasks, who is paid by the day, and who controls the land, the water and the money? Could a schedule change add unpaid work at home, and how can workers turn it down or change it?", why: { rule: "reject" } },
    indicators: ["ind-exposure-protected-time", "ind-income-pay-retained", "ind-unintended-time"] },
};

const GENERAL = {
  first: { any: { text: "Before any figure, name the place, the people and the hours the decision is about, then check what the map averages away.", why: { claims: ["fc-a-imdaa"], rule: "occupied" } } },
  questions: [
    { id: "gen-scale", text: "This estimate covers many neighbourhoods. Which rooms or spaces stay hot while people use them?", why: { claims: ["fc-a-imdaa", "fc-b-smooth"] } },
    { id: "gen-surface", text: "A satellite sees a dark surface. Is it a roof, a road or a courtyard?", why: { claims: ["fc-e-lst", "fc-b-roof"] } },
    { id: "gen-power", text: "The plan names a cooling space. Who opens it when the power goes off?", why: { rule: "continuity" } },
  ],
  inclusion: { text: "Who was missing from the discussion, who controls the money or the space, could the change add unpaid work, and how can the people affected turn it down or change it?", why: { rule: "reject" } },
};

// the six questions carried into the Heat Investment Note (Assess a heat investment)
const NOTE_Q = {
  evidence: "What evidence justifies investigating this place, and who may be missing?",
  reverse: "What observation would reverse the decision?",
  pays: "Who pays for installation, operation and replacement? Who benefits or loses income?",
  service: "What service has to keep working during heat or an outage?",
  otherwise: "What differs from what would have happened anyway?",
  checked: "Which result will be checked, by whom, and when?",
};

const AFTER = {
  heading: "After the visit",
  kinds: { observation: "Observation", account: "Community account", measurement: "Measurement", document: "Document" },
  status: { recorded: "Recorded", contested: "Contested by another account", "needs-review": "Needs review" },
  note: "Findings are your team's own records. They are not independently verified and are never published as evidence.",
  stale: "Recorded for a different place or option. Kept, not carried across: review it before relying on it.",
  change: "What changed after the visit?",
  choices: { retain: "Retain the option", modify: "Modify it", investigate: "Investigate further", drop: "Drop it" },
  earlier: "Earlier reasoning, kept as it was",
};

const SHEET = {
  title: "Field sheet",
  lowink: "Low-ink version",
  fields: ["Place and scale", "Group and period", "Decision being considered", "What the evidence shows, and its limit", "Check 1", "Check 2", "Check 3",
    "What we saw or heard that points the other way", "Who is responsible", "Next date", "Source keys"],
  appendix: "Sources (optional appendix)",
};

const HANDOFF = {
  heading: "Send to an assessment",
  intro: "Preview exactly what would be added to an assessment in Assess a heat investment. Nothing changes until you press Add. Anything edited in the assessment since the last import is kept unless you choose otherwise.",
  actions: { add: "Will be added", same: "Already there, unchanged", update: "Will be updated (not edited since the last import)", conflict: "Edited in the assessment since the last import" },
  keep: "Keep the assessment's version", replace: "Replace with the field sheet's",
  none: "No assessment saved in this browser yet. Start one in Assess a heat investment; the field sheet stays here.",
};

// "What to check locally" on city and atlas pages. Each line carries where it applies: `scope` ("universal" or "country"),
// `countries` (exact country names from LIVE_CITIES, never a substring), `requires` (a dataset the page itself shows: grid,
// station, districts, district-index, satellite) and, for a line resting on a study made elsewhere, `transfer`. A city whose
// country is not listed never takes a country line, and a missing country is never read as India.
const MAP = {
  heading: "What to check locally",
  tells: { heading: "What the available information tells us", items: [
    { text: "Each figure on this page names its level (country, state, district or city) and its date. A city inside a district never takes the district's label.", elsewhere: "Each figure on this page names its level (country or city) and its date. A country figure is never read as the city's.", rule: "Common Shade's editorial rule", scope: "universal" },
    { text: "A national district index (CEEW, 2025) groups districts into classes for planning. A class compares districts; it is not a forecast or a warning.", claims: ["fc-a-hri", "fc-a-relative"], scope: "country", countries: ["India"], requires: "district-index" },
    { text: "Heat over time on this page comes from one named weather station's daily record, read against that station's own past.", rule: "Common Shade's editorial rule", scope: "universal", requires: "station" },
  ] },
  cannot: { heading: "What it cannot establish on its own", items: [
    { text: "Gridded weather averages streets, roofs and fields into one cell, and a district figure averages again.", elsewhere: "Gridded weather, like the estimate in Heat today, averages streets, roofs and fields into one cell.", claims: ["fc-a-imdaa"], scope: "universal", requires: "grid", transfer: true },
    { text: "Satellite maps mostly show daytime surface temperature, which is not the air indoors at night.", claims: ["fc-e-lst"], scope: "universal", requires: "satellite", transfer: true },
    { text: "Counts of where people live miss who is at work in the afternoon.", claims: ["fc-b-daytime"], scope: "universal", requires: "districts", transfer: true },
    { text: "A weather station's reading is not the heat inside a home or a workplace.", claims: ["fc-e-station"], scope: "universal", requires: "station", transfer: true },
  ] },
  check: { heading: "Questions worth investigating", items: [
    { text: "This estimate covers many neighbourhoods. Which rooms stay hot while people use them?", claims: ["fc-b-smooth"], scope: "country", countries: ["India"], requires: "grid" },
    { text: "A satellite sees a dark surface. Is it a roof, a road or a courtyard?", claims: ["fc-b-roof"], scope: "country", countries: ["India"], requires: "satellite" },
  ] },
  // Common Shade's editorial questions, three or four chosen for each city from the cycles (`loops`) and the groups at
  // higher risk (`risk`) its own profile names; `plan` only where the city's heat plan, as recorded, names cooling spaces
  bank: [
    { id: "plan", text: "The city's heat plan names cooling spaces. Who opens them, and what happens when the power goes off?", plan: /cooling (space|centre|center)/i },
    { id: "night", text: "Do homes cool down overnight, or does the heat stay in the rooms where people sleep?", loops: ["sleep", "cooling", "energypoverty"], risk: ["older", "settlements"] },
    { id: "breaks", text: "Can people who work outdoors or in hot workplaces take a break in the hottest hours without losing income?", loops: ["invisible", "poverty", "squeeze", "farmdebt", "debt"], risk: ["workers", "excluded"] },
    { id: "recover", text: "After a hot shift, where can workers cool down, and what work still awaits them at home?", loops: ["sleep", "squeeze"], risk: ["workers", "women"] },
    { id: "indoor", text: "Which indoor spaces stay hot while people use them: rooms at home, classrooms, workshops?", loops: ["cooling", "school", "energypoverty", "global"], risk: ["settlements", "women"] },
    { id: "wait", text: "Where do people wait or work through the hottest hours, at bus stops, clinic queues and market stalls, and is there shade and somewhere to sit?", loops: ["clinic", "school", "poverty"], risk: ["workers"] },
    { id: "turn", text: "At the clinics people use here, can someone wait in the shade and still keep their turn?", loops: ["clinic"], risk: [] },
    { id: "water", text: "Where can people get safe drinking water in the hottest hours, and who pays for it?", loops: ["pumping", "energywater", "clinic"], risk: ["workers", "settlements"] },
    { id: "access", text: "Can older persons and persons with disabilities reach a cool place, get in and stay as long as they need?", loops: ["clinic", "debt"], risk: ["older", "disability"] },
    { id: "upkeep", text: "Who looks after shade, trees and water points once they are in place, and who pays for that?", loops: ["deadgreen", "greendisplace", "ice", "reactive"] },
  ],
  fill: ["night", "access", "wait"],
  asked: "Common Shade's question, asked because this page describes",
  askedPlan: "Common Shade's question, asked because the plan recorded on this page names cooling spaces",
  askedDefault: "Common Shade's question",
  groups: { workers: "outdoor and informal workers", older: "older persons", settlements: "informal settlements", women: "women", excluded: "people left out of services", disability: "persons with disabilities", coastal: "coastal households" },
  refs: "Sources",
  transfer: "A study made in India, cited for how this kind of data works in general, not as a finding about this place.",
  go: "Prepare a visit: What to check on the ground",
  link: "What to check here",
  elsewhere: "These limits come from studies made in India. They describe how maps and readings work in general, so they apply here as questions to check, not as findings about this city.",
  district: "The district panel on this page describes the whole district. The city sits inside it and does not take its figures.",
};

// the Agra example (CHAITRA, IECC, September 2026)
const AGRA = {
  heading: "An example from Agra: two layers, two different visits",
  lines: [
    { text: "CHAITRA maps Agra's wards in separate layers: a surface hotspot layer, exposed population, a roof proxy, planting opportunity and a combined index. The report says its output is not a ward priority ranking.", claims: ["fc-b-ward"] },
    { text: "Some wards that stand out on the surface hotspot layer rank low on population exposure or vulnerability. A team that targets dark surfaces and a team that targets exposed people could choose different wards to visit.", claims: ["fc-b-agra-hotspot"] },
    { text: "Its rooftop estimate takes half of the dark built surface as roof, an assumption the report states. Roofs, ownership and load are checked on site.", claims: ["fc-b-roof"] },
    { text: "A ward figure is an average of the ward and can hide the buildings that matter; the report says land for planting still needs checking on the ground.", claims: ["fc-b-ward-avg", "fc-b-trees-land"] },
  ],
  indicative: "Indicative only. The layers describe one city's wards relative to each other; they do not rank wards across cities, predict illness or estimate lives saved.",
  table3: "The report also prices rooftop work for government buildings. Its stated total and the product of its own area and rate differ, so neither figure is carried into a field sheet or a proposal here.",
  tool: "CHAITRA, from the India Energy & Climate Center",
};

// "Same afternoon, different work" (EHI-N*, IECC, September 2026), on /wet-bulb-wall/
const SAME = {
  heading: "Same afternoon, different work",
  intro: "Hold the weather still and change the work. The EHI-N* report gives one example condition, 34°C and 60% relative humidity, and reads it for three kinds of work.",
  claims: ["fc-c-same", "fc-c-valid"],
  activity: { legend: "Work", light: "Light work", heavy: "Heavy work" },
  sun: { legend: "Sun", shade: "In shade", sun: "In direct sun" },
  cells: { "light-shade": "Zone 4 of 6", "heavy-shade": "Zone 5 of 6", "heavy-sun": "Zone 6 of 6", "light-sun": null },
  absent: "The report does not give this combination, so Common Shade does not fill it in.",
  changes: "What changes is the question being asked: not how hot the air is, but whether a body doing this work, here, can shed the heat it makes and takes in.",
  modelled: "Modelled, not measured: a heat balance model of a reference adult. The report says its predictions have not yet been validated against laboratory or field measurements.",
  unknown: "Unknown from the model: clothing, wind and shade on the day, rest, water, how long the work lasts, and the person. No zone is a safe hour, a work and rest timetable or a limit for anyone.",
  national: { heading: "One season, four measures", claims: ["fc-c-share", "fc-c-valid"],
    intro: "For April to June in 2020 to 2025, 06:00 to 20:00 IST, the report counts the share of India's land area that reached each measure's highest category at least once.",
    rows: [ { measure: "Air temperature (dry bulb)", category: "Severe (45°C or more)", share: "25%" }, { measure: "NOAA Heat Index", category: "Extreme Danger", share: "16%" },
      { measure: "EHI-6, in shade", category: "Zone 6", share: "44%", term: "44%" }, { measure: "EHI-6*, in direct sun", category: "Zone 6", share: "83%" } ],
    limit: "A share of land area, reached at least once over six seasons. It is not people exposed, how long it lasted, a current warning, cases of illness, the effect of any shade project, or a count of warnings missed. The four measures answer different questions." },
  shram: "The report's authors publish EHI-N* through their SHRAM dashboard, which describes itself as a beta.",
};

// measures compared: inputs, use and limit, each with the primary method record it rests on (identity checked)
const MEASURES = {
  heading: "Seven measures of heat, side by side",
  intro: "Each answers a different question. The source beside each row is the method's own primary record.",
  rows: [
    { id: "air", name: "Air temperature", inputs: "Air temperature in the shade, about 2 m above the ground", use: "Weather records and many heatwave declarations", limit: "Leaves out humidity, sun, wind and the work being done", src: ["fc-c-share"] },
    { id: "hi", name: "Heat Index", inputs: "Air temperature and relative humidity", use: "Public heat advisories in several countries", limit: "Calibrated for a lightly active person in shade", src: ["gc-r192", "fc-c-public"] },
    { id: "wb", name: "Wet-bulb temperature", inputs: "Air temperature and humidity (and air pressure)", use: "How much cooling sweat can give", limit: "Leaves out sun, wind and work; one figure is not a survival limit", src: ["src-hi-psychrolib"] },
    { id: "wbgt", name: "WBGT", inputs: "Natural wet-bulb, globe (sun) and air temperature", use: "Workplace heat stress standards and sport", limit: "Needs instruments or an approximation; estimates from weather data differ from site readings", src: ["ew-iso-7243", "ch-bom-wbgt"] },
    { id: "utci", name: "UTCI", inputs: "Air temperature, humidity, wind and radiation, with a model of a person", use: "Outdoor thermal comfort and stress categories", limit: "A modelled reference person walking outdoors", src: ["gc-r136", "gc-r139"] },
    { id: "ehin", name: "EHI-N*", inputs: "Temperature and humidity, with work rate and sun", use: "Research on heat stress in heavy and outdoor work in India", limit: "Not yet validated against laboratory or field measurements", src: ["fc-c-valid"] },
    { id: "lst", name: "Land surface temperature", inputs: "Satellite thermal readings of surfaces", use: "Finding hot surfaces in a city", limit: "Surface, not air; mostly daytime; can mislead about where people feel heat", src: ["fc-e-lst", "gc-r389"] },
  ],
  warnings: "For a heat warning where you are, follow your national weather service. Common Shade shows official warnings it can read from the WMO register on its open data page; no warning shown is never an all-clear.",
};

// the reading guide on the India heat action plan archive
const HAP = {
  heading: "Read one action in a plan",
  intro: "A voluntary guide for reading one named action in a heat action plan at a time. Answers stay in this browser. Every field starts as not assessed.",
  fields: { plan: "What the plan says", agency: "Responsible agency", budget: "Budget", delivery: "Delivery", maintenance: "Maintenance", outcome: "Outcome", distribution: "Who it reaches" },
  states: { "not-assessed": "Not assessed", documented: "Documented", partly: "Partly documented", "not-found": "Not found in the material reviewed", conflicting: "Conflicting", na: "Not applicable" },
  meaning: { "not-found": "Describes what was read, not what the city did. A budget not found in the plan is not an unfunded action.", conflicting: "Two sources disagree; give the reason.", na: "Give the reason." },
  external: "From a source outside the plan (for example a budget document or an audit), kept apart from the plan's own text",
  why: [{ claims: ["fc-a-haps"] }, { claims: ["fc-e-hap-term", "fc-e-hap-impl"] }],
  ask: { text: "What authority is the coordinating institution given?", claims: ["fc-e-hap-power"] },
  none: "No action has been reviewed with this guide on Common Shade yet.",
};

// a line on each sector workbook of Assess a heat investment (one shared block, not six copies of the tool)
const SECTORS = {
  water: "Is the water service reliable through the hottest hours, and who waits when it is not?",
  energy: "Can households afford the power a measure needs through the hot season?",
  transport: "Where do people wait for transport in the afternoon, and is there shade and water there?",
  health: "Which services in the clinic keep working when the power goes off?",
  agriculture: "Does a forecast arrive before the day's work is fixed?",
  "urban-development": "Which rooms and spaces stay hot while people use them?",
};

const WORDS = {
  why: "Why this appears", editorial: "Common Shade's editorial rule", first: "First check", questions: "Three questions to take", more: "Methods, comparisons and monitoring",
  inclusion: "Gender and inclusion", indicators: "What to watch (from the assessment's indicator list)", never: "Never on this sheet", place: "Place", group: "Group and period", decision: "Decision",
  open: "Place still to be chosen", rationale: "Why this place", change: "What changed", edit: "Edit this answer", skip: "Skip", print: "Print the field sheet", save: "Save on this device",
  clear: "Clear", clearConfirm: "Clear this field sheet from this page and this browser?", saved: "Saved on this device.", cleared: "Cleared.", blocked: "This browser is not keeping saved work (private mode or storage turned off). Your answers last while the page is open.",
  corrupt: "The saved field sheet could not be read, so it was left as it was and a new one started.", newer: "The saved field sheet was made by a newer version of this page, so it was left as it was.",
  costs: "Costs, if you have them", costNote: "Quantity times rate, with any unit conversion written out. A blank stays open and never counts as zero; currencies and price years are never added together.",
  level: "Level", date: "Date", source: "Source", heldLine: "Held until its source passes the check",
};

const FROM = { city: c => `/plan/field-check/?place=${c}`, state: s => `/plan/field-check/?place=state-${s}`, solution: id => `/plan/field-check/?solution=${encodeURIComponent(id)}`, sector: s => `/plan/field-check/?sector=${s}` };

module.exports = { DOCS_NOTE, LIMITS, PAGE, PROMPTS, SETTINGS, GROUPS, DECISIONS, RULES, PATHWAYS, GENERAL, NOTE_Q, AFTER, SHEET, HANDOFF, MAP, AGRA, SAME, MEASURES, HAP, SECTORS, WORDS, FROM };
