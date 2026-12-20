// Common Shade: the homepage's own words (tools/build-home.js). The homepage is a front door: it names the subject,
// shows the map, opens the collections, the lenses and the routes into action, says how far the evidence goes, and
// keeps the human story one tap away (the five acts live whole at /story/). Every number is read from data at build
// time and filled into these words as a function argument; nothing here is a typed count. The collections and their
// counts are tools/collections.js (shared with the exit card); the six lenses are LENSES in tools/fund-lenses-text.js
// (shared with /understand/#lenses); the hours of the day are HEATWAVE_DAY in data/core.
"use strict";

const META = {
  title: "Common Shade · Extreme heat in Asia, an open evidence platform",
  desc: "An open evidence platform on extreme heat in South and Southeast Asia: how heat breaks the systems people rely on, who it reaches first, and what helps.",
};

const OPEN = {
  // the identity row: the region on the left, the reader's own work on the right (both states go to /my/, tools/home-my.js)
  k: "South & Southeast Asia",
  my: { href: "/my/", t: "My Common Shade", back: "Continue my work" },
  h: "Extreme heat in Asia",
  // the human question: each of its three examples is a consequence on the map, named under the picture (MAP.eg)
  q: "How can one hot day lead to lost wages, power cuts or crowded clinics?",
  lede: "How heat breaks the systems people rely on, who it reaches first, and what helps.",
  sub: "An open evidence platform for city officials, health workers, unions, funders and researchers. Every claim names its source; where the evidence is thin, the pages say so.",
  // one plain line under the opening, after the jump links
  line: "Follow a connection on the map, then check the evidence or find a response.",
  searchLabel: "Search Common Shade",
  searchHint: "City, topic or question",
  searchGo: "Search",
  tryK: "Try",
  // [label, page]: the build stops when a page does not exist
  tries: [["Dhaka", "/cities/dhaka/"], ["India", "/countries/india/"], ["Heat action plans", "/resources/heat-action-plans/india/"], ["Heat insurance", "/paying-when-heat-strikes/insurance/"], ["Workplace heat law", "/act/workplace-heat-law/"]],
  ways: [["/paths/", "Short paths for your role"]],
  // four linked measures, in this order; each number is read at build time (tools/build-home.js), never typed here.
  // [label, page, key, accessible name from the figure]: cities are the published city profiles (CITY_PROFILES), the
  // rest come from data/site/counts.json
  counts: [["Cities", "/cities/", "cities", (n) => `${n} cities with a profile`], ["Solutions", "/solutions/", "solutions", (n) => `${n} solutions in the library`],
    ["Studies", "/evidence-map/", "studies", (n) => `${n} studies on the evidence map`], ["Sources", "/sources/", "sources", (n) => `${n} sources cited`]],
  // six tasks, row by row
  tasks: [["/cities/", "Find my city"], ["/solutions/", "Compare solutions"], ["/plan/", "Plan a response"], ["/fund/", "Find funding"], ["/evidence-map/", "Check the evidence"], ["/story/", "Read the story"]],
  // jump links to the bands below; the day band is the Heat Clock while CLOCK.on, otherwise A day in the heat
  jumpK: "On this page",
  jump: (clock) => [["do", "Fieldwork, planning & finance"], ["sectors", "Sectors"], ["scale", "Collections"], ["evidence", "Evidence checks"], ["day", clock ? "Heat Clock" : "A day in the heat"]],
};

const MAP = {
  label: "The map of extreme heat: heat at the centre, the systems around it and their consequences in the outer rings",
  caption: (n) => `Extreme heat at the centre, ${n.systems} systems around it, ${n.consequences} consequences, ${n.loops} vicious cycles and ${n.levers} places where a cycle can be broken. Every link is sourced; where the evidence is thin, the map says so.`,
  go: "Open the interactive map",
  // three consequences named in the question, each a dot on the map ([label, consequence id]); the build stops if an id
  // is no longer on the map, and the dot beside each takes its system's colour
  egK: "Follow one consequence",
  eg: [["Lost wages", "lost"], ["Power cuts", "power"], ["Crowded clinics", "hsys"]],
  key: (n) => `All ${n} systems and how to read the map`,
  sysK: "Start from a system",
  text: ["/the-web/", "The same map as text, one consequence at a time"],
};

const SCALE = {
  k: "Explore the evidence base",
  h: "The scale of Common Shade",
  lede: "One open evidence base, built source by source. Every figure opens its collection.",
};

const SECTORS = {
  k: "Where heat enters your world",
  h: "Explore heat by sector",
  lede: "Cooling markets, food systems, defence planners, treasuries, banks and investors each see heat through their own models. Each lens reads their documents in their own checked words, then asks what it does not yet see about the people who live with heat.",
  all: ["/understand/#lenses", "Every lens, side by side"],
  // which system of the map each lens sits closest to: its wedge is drawn on the card (an editorial reading, aria-hidden)
  sys: { "/understand/cooling-trap/": "energy", "/understand/food-and-agriculture/": "food", "/heat-and-security/": "society", "/fund/public-finance/": "gov", "/fund/banks-regulators/": "gov", "/fund/private-capital/": "work" },
};

const DO = {
  k: "Planning and finance",
  h: "What are you trying to decide?",
  // three decisions open the band (Phase 5A.1), in this order, each one direct link with a short explanation; the second
  // is Assess a heat investment, whose five tasks and school question sit beside them (lead and school, below). [id,
  // page, label, what it does]; the build stops when a page does not exist, and tools/check-home.js checks the order
  decide: [
    ["field", "/plan/field-check/", "Prepare a field visit", "Choose a place, who uses it and when. Print a sheet of questions to check locally."],
    ["invest", "/plan/investment/", "Assess a heat investment", "Compare options, see who can use them and choose what to measure."],
    ["review", "/plan/investment/review/", "Review a funding case", "Trace what the money would pay for, who benefits and what still needs evidence. Draft a one-page note."]],
  // one learning feature after the decisions: a fictional teaching case, never a real place. The number of cases is read
  // from the course's own list and its status line is the course's own (tools/heat-finance-lab-text.js PAGE.pilot)
  c2c: { id: "heat-finance-lab", was: "climate-to-capital", k: "The Heat Finance Lab", q: "A city can pay for shade in a market. Who pays to keep it working next summer?",
    p: (n) => `A good idea is only the beginning. Explore what it costs, who benefits, who pays, what could go wrong and whether the investment can sustain itself. Work through ${n} illustrative projects or bring one of your own.`,
    go: ["/fund/heat-finance-lab/", "Explore the Heat Finance Lab"], market: ["/fund/heat-finance-lab/workspace/?case=market", "Try the market case"] },
  routes: (n) => [
    { id: "plan", h: "Plan a response", p: "Build a heat plan for a city, district or country. What you enter stays in your browser.",
      lead: ["/plan/", "Open the planning workbook"],
      more: [["/plan/national/", "National heat plan workbook"], ["/solutions/", `${n.solutions} solutions, each with its evidence and limits`], ["/heat-tools/", `${n.heatTools} tools in the Heat Tool Finder`]] },
    { id: "fund", h: "Find funding", p: "Explore calls, grants and the organisations paying for heat protection.",
      lead: ["/opportunities/", "Open calls, grants, tenders and jobs"],
      more: [["/heat-economy/money/#landscape", "The funding landscape"], ["/paying-when-heat-strikes/", "Paying when heat strikes"], ["/understand/csr/", "Company giving and heat"]] },
    { id: "brief", h: "Brief a colleague", p: "Take a sourced summary into a meeting.",
      lead: ["/whats-new/", "State of the field, the monthly briefing"],
      more: [["/print/", "Printable sheets"], ["/use-with-ai/", "Evidence packs for your own AI"], ["/cite/", "How to cite Common Shade"]] }],
  // one quiet text link back to what a reader kept in this browser (Phase 5)
  my: { href: "/my/", t: "My Common Shade", p: "Return to the places, evidence and decisions you saved in this browser." },
  // Assess a heat investment (Phase 5A), the second decision: its testing note, its five tasks and one school question.
  // The five routes and their order come from tools/heat-investment-text.js (CAPS and ROUTES, which also write
  // plan/investment/capabilities.json); each label here names which of their own words to show ("action" or "h1")
  lead: { go: ["/plan/investment/", "Assess a heat investment"], note: "Testing with practitioners is still pending.", more: "Investment assessment tools",
    label: { gender: "action", sectors: "action", compare: "h1", warnings: "h1", indicators: "action" } },
  // shown only while the Heat Taxonomy's working edition is published (data/taxonomy/release.json): the shared vocabulary,
  // reached from the investment decision it serves (V2 amendment, December 2026)
  terms: { q: "Find the right terms for a heat project", href: "/evidence/heat-taxonomy/classify/",
    note: "A working edition of the Heat Taxonomy. It names what a project describes; it does not rate it." },
  // shown only while /solutions/together/ publishes a schools group (tools/solution-pathways.js)
  school: { q: "Which measures could work together at a school?", href: "/solutions/together/#schools", group: "schools",
    note: "The library groups these measures for comparison. It does not establish their combined effect." },
};

const EVIDENCE = {
  k: "What we know and what we don't",
  h: "How far does the evidence go?",
  lede: "Every claim names its source. Where the evidence is thin, the pages say so, and missing public evidence is never read as missing action.",
  kinds: {
    title: (peer, total) => `${peer} of the ${total} studies on the evidence map are peer-reviewed`,
    sub: "Studies on the evidence map, by kind, from each study's own description. It grades the knowledge, never a place.",
    src: ["/evidence-map/studies.csv", "Download the studies (CSV)"],
    go: ["/evidence-map/", "Open the evidence map"],
  },
  checks: {
    title: (ok, total) => `${ok} of the ${total} sources put through an automated word-for-word check passed it`,
    sub: (all) => `The automated check covers the sources staged for it, a part of all ${all} sources cited. Each is read for the exact words a claim rests on; a page that only opened is not evidence.`,
    parts: ["Every word a claim rests on was found", "Not every word found, or the page could not be opened automatically"],
    note: "Lines resting on words not found stay off the pages until their source passes.",
    go: ["/approach/", "How Common Shade checks a claim"],
  },
  // shown only while the Heat Taxonomy's working edition is published (data/taxonomy/release.json)
  lang: Object.assign({ href: "/evidence/heat-taxonomy/" }, require("./heat-taxonomy-text.js").HOME),
  open: (q) => [["/evidence-map/#questions", `${q} questions nobody has answered yet`], ["/corrections/", "Corrections, made in the open"], ["/sources/", "Every source, listed"]],
};

const DAY = {
  k: "A day in the heat",
  h: "Spend a day in the heat",
  lede: "One hot day across the region, hour by hour. The people here are illustrative composites, not real individuals; the cycles they are caught in are on the map.",
  watch: "Watch",
  go: ["/story/#day", "Spend the day"],
  story: ["/story/", "Read the whole story, in five acts"],
  storyNote: "About fifteen minutes",
};

// The Heat Clock (the owner's request, 13 December 2026): the day band read as a clock. It opens on the moment whose
// place is nearest that hour now, by the place's own time. Everything it tells comes from data/core/HEATWAVE_DAY.json
// (story, film, fact and source, cycles and actions); only the questions and place names are new words.
// To switch it off, set on: false and rebuild: the day band returns exactly as it was, with no strip and no script.
const CLOCK = {
  on: true,
  k: "The Heat Clock",
  // by the record's time; tz is the place's own clock. The unnamed city has no clock of its own, so it is found by
  // Dhaka's, in the middle of the region's time zones, and shows no "now" line.
  moments: {
    "02:00": { place: "Dhaka", tz: "Asia/Dhaka", inPlace: "in Dhaka", q: "How do you start work at seven when your room never cooled down?", draw: "fan" },
    "06:00": { place: "Mekong Delta", tz: "Asia/Ho_Chi_Minh", inPlace: "in the Mekong Delta", q: "What happens when the water you need for your crop becomes unusable?", draw: "water" },
    "09:00": { place: "Madhesh", tz: "Asia/Kathmandu", inPlace: "in Madhesh", q: "Can a farmer afford to wait for a cooler day?", draw: "field" },
    "12:00": { place: "Rural Bangladesh", tz: "Asia/Dhaka", inPlace: "in Bangladesh", q: "When the school closes, who takes care of the children?", draw: "bell" },
    "13:00": { place: "Jakarta", tz: "Asia/Jakarta", inPlace: "in Jakarta", q: "What does a delivery rider lose by declining the next order?", draw: "phone" },
    "15:00": { place: "A city under strain", tz: "Asia/Dhaka", inPlace: "", q: "What happens when everyone needs electricity at the same time?", draw: "meter" },
    "18:00": { place: "Bangkok", tz: "Asia/Bangkok", inPlace: "in Bangkok", q: "Who absorbs the cost of a day of unsold food?", draw: "shutter" },
    "22:00": { place: "Chennai", tz: "Asia/Kolkata", inPlace: "in Chennai", q: "Who notices when someone living alone stops answering the phone?", draw: "ring" },
  },
  now: (time, inPlace) => `It is ${time} ${inPlace} now.`,
  anyCity: "The hottest hour, in any city of the region.",
  composite: "Composite scene, built from documented conditions, not one named person.",
  stops: "Choose an hour",
  minute: "Spend a minute here",
  next: "Next hour",
  motionOn: "Motion: on",
  motionOff: "Motion: off",
  leave: "Leave",
  watch: "Watch the scene",
  fact: "What the evidence shows",
  source: "Source",
  evidence: "Read the evidence",
  loops: "The cycles it belongs to",
  levers: "What could break them",
  story: ["/story/", "Read the five-act story"],
  strip: "Spend a minute",
};

// The homepage made tactile (the owner's request, 13 December 2026, reversible like the clock): a small drawing of each
// sector's own checked figure on its card, a sample record behind every part of the two evidence bars, and a snapshot of
// any city in the live ticker. Set on to false and rebuild: the homepage is exactly as it was. Numbers are never typed
// here; tools/home-lively/build.js reads each from the data or from the terms the source check found.
const LIVELY = {
  on: true,
  cap: {
    cooling: (a, b, y1, y2) => `Projected peak demand from air conditioners in India: ${a} GW by ${y1}, ${b} GW by ${y2}, without policy intervention`,
    food: (n, y) => `Packhouses near farms: India recorded ${n} in ${y}`,
    security: "Illustrative: how one failure in a heatwave can travel from the grid to water, clinics and supplies",
    finance: (k, n, y) => `Of ${n} Indian heat action plans reviewed in ${y}, ${k} discussed funding`,
    banks: (parts, ok) => `Documents read for this lens: ${parts}. ${ok} checked word for word`,
    capital: (k, n) => `Heat risk-finance schemes on record: a payout traced for ${k} of ${n}`,
  },
  chain: ["Field", "Packhouse", "Cold store", "Market"],
  flow: ["Grid", "Water", "Clinics", "Supplies"],
  sample: { k: "A record from this part", another: "Show another", close: "Close", loading: "Loading a record…", fail: "The records could not be loaded just now.", empty: "No record to show here.", open: "Open the source", of: (i, n) => `${i} of ${n} shown here` },
  why: {
    kind: k => `Its kind, ${k}, comes from the study's own description.`,
    limit: "Limit, in the evidence map's words:",
    found: "Every word a claim rests on was found on the page, including:",
    missing: "The page opened, but this was not found on it:",
    closed: "The page could not be opened automatically, so no word could be confirmed.",
  },
  status: { found: "Every word found", missing: "Not every word found", closed: "Could not be opened" },
  city: { open: n => `Open the ${n} dossier`, local: "Local time", t: "Temperature", feels: "Feels like", wbgt: "Measured WBGT", model: "Model estimate from Open-Meteo, not an official warning.", none: "No live reading just now.", close: "Close", plan: "Heat action plan" },
};

module.exports = { META, OPEN, MAP, SCALE, SECTORS, DO, EVIDENCE, DAY, CLOCK, LIVELY };
