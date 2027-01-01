// Common Shade: the homepage's own words (tools/build-home.js). The homepage is a front door: it names the subject,
// shows the map, opens the collections, the lenses and the routes into action, says how far the evidence goes, and
// keeps the human story one tap away (the five acts live whole at /story/). Every number is read from data at build
// time and filled into these words as a function argument; nothing here is a typed count. The collections and their
// counts are tools/collections.js (shared with the exit card); the six lenses are LENSES in tools/fund-lenses-text.js
// (shared with /understand/#lenses); the hours of the day are HEATWAVE_DAY in data/core.
"use strict";
const P = require("./platform-text.js");   // what the platform is, and where its evidence is from today

const META = {
  title: "Common Shade · Understanding extreme heat, an open evidence platform",
  desc: P.DESCRIPTOR,
};

const OPEN = {
  // the identity row: what this is on the left, the reader's own work on the right (both states go to /my/, tools/home-my.js)
  k: "Free, sourced evidence for cities, clinics and communities",
  my: { href: "/my/", t: "My Common Shade", back: "Continue my work" },
  h: "Understanding extreme heat",
  // the human question: each of its three examples is a consequence on the map, named under the picture (MAP.eg)
  q: "How can one hot day lead to lost wages, power cuts or crowded clinics?",
  lede: P.SHORT,
  sub: "An open evidence platform for city officials, health workers, unions, funders and researchers. Every claim names its source; where the evidence is thin, the pages say so.",
  // where the evidence is from today: a property of the evidence, not a limit on the platform
  cover: P.COVERAGE, coverGo: ["/approach/#coverage", "What is covered"],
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
  // "Start from your work": one row per kind of reader, opened to three steps in order. [label, [[page, what it gives]]]; the build stops when a page
  // does not exist. Plain links, so a row works without JavaScript
  workK: "New here? Start from your work", workGo: "Start from your work", workP: "Free, open evidence on extreme heat for city officials, health workers, unions, community groups, funders and researchers. Every claim names its source.",
  work: [
    ["City or local government", [["/cities/", "See what heat does in your city"], ["/solutions/#start", "See a few measures, with cost and limits"], ["/plan/#one-page", "Get one page for your next meeting"]]],
    ["Health services", [["/who-is-at-risk/", "See who is most at risk"], ["/solutions/together/#start-clinics", "See measures for clinics"], ["/plan/#one-page", "Get one page for your next meeting"]]],
    ["Employer or union", [["/a-week-in-the-heat/", "See what heat does to a working week"], ["/solutions/#start-workers", "See measures for outdoor work"], ["/act/workplace-heat-law/", "Read what the law asks, country by country"]]],
    ["Community organisation", [["/who-is-at-risk/", "See who is exposed, and why"], ["/solutions/together/#start-homes", "See measures for hot homes"], ["/fund/#open-money", "See calls open to organisations now"]]],
    ["Funder", [["/evidence-map/", "See what is known and what is not"], ["/heat-economy/flows/", "See where money flows"], ["/plan/investment/", "Check a heat investment"]]],
    ["Researcher or journalist", [["/evidence-map/", "Find studies by what they measured"], ["/sources/", "Look up the source behind a claim"], ["/story/", "See how one harm leads to another"]]]],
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
  // is no longer on the map. The first is the path the map shows until a reader points at another
  egK: "Follow one consequence",
  eg: [["Lost wages", "lost"], ["Power cuts", "power"], ["Crowded clinics", "hsys"]],
  // the path each one takes on the map: links by their own ids (from>to), solid on the way out and dotted where a link
  // leads back into the cycle; the build stops when one is not on the map. stops name the dots on it (phone: the shorter
  // list small screens show), chain is the same path in words, and the sentences beside the map are those links' own
  // sentences in data/core/LINKS.json (say), never written here
  paths: {
    lost: { edges: ["heat>health", "health>heatstroke", "heatstroke>lost"], back: ["lost>informal", "informal>heatstroke"], say: ["heatstroke>lost"],
      stops: [["health", "Health"], ["heatstroke", "Heat illness"], ["lost", "Lost wages"], ["informal", "Work can’t stop"]], phone: [["heatstroke", "Heat illness"], ["lost", "Lost wages"], ["informal", "Work can’t|stop"]], chain: ["Extreme heat", "heat illness", "lost wages"] },
    power: { edges: ["heat>energy", "energy>demand", "demand>power"], back: [], say: ["demand>power"],
      stops: [["energy", "Energy"], ["demand", "Cooling|demand"], ["power", "Power cuts"]], phone: [["demand", "Cooling|demand"], ["power", "Power cuts"]], chain: ["Extreme heat", "more cooling", "power cuts"] },
    hsys: { edges: ["heat>health", "health>heatstroke", "heatstroke>hsys"], back: ["hsys>heatstroke"], say: ["heatstroke>hsys"],
      stops: [["health", "Health"], ["heatstroke", "Heat illness"], ["hsys", "Crowded|clinics"]], phone: [["heatstroke", "Heat illness"], ["hsys", "Crowded|clinics"]], chain: ["Extreme heat", "heat illness", "crowded clinics"] },
  },
  // a few more consequences named quietly on wide screens, so the map reads as more than its one path
  quiet: [["harvests", "Failing harvests"], ["scarcity", "Water shortages"], ["uhi", "Urban heat islands"], ["schoolclose", "Schools close"], ["migration", "Forced migration"], ["budgets", "Strained budgets"], ["spoilage", "Food spoils"], ["isolation", "Isolated at home"]],
  exK: "One path as an example",
  exNote: "Orange is the path; dotted lines lead back into the cycle; green diamonds are places it can be broken. Other paths reach the same consequence.",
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
    // the drawing beside it (tools/home-draw/market.js): what it shows, in words; no amounts
    art: { alt: "Illustration: late in the afternoon at a small market, a green canopy on two posts throws its shadow to one side. The customer stands in the shade; the vendor, under the canopy, stands in the sun. A ladder reaches a patched corner of the canopy.",
      k: "Illustrative", build: ["Built once", "Posts and canopy"], keep: ["Paid for again next summer", "Cleaning, patching, replacing"], cap: "Late in the day the shadow has moved. The customer is in it; the vendor is not." },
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
  // one line beside the household invitation, for a reader whose question is about a village; each link goes when its page is off
  village: { k: "In a village:", links: [["/when-the-rains-fail/", "Prepare for a dry season"], ["/when-the-rains-fail/cluster-plan/", "Plan a village meeting"], ["/when-the-rains-fail/recovery/", "Check who still goes without"]] },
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
    title: (ok, total) => `${ok} of ${total} records put through the word-for-word check passed it`,
    // two populations, kept apart (tools/check-home.js tests that neither holds the other): the check's records include
    // candidates that were read and never used, and addresses read more than once; many cited sources predate it
    sub: "A record is one page or document read for the exact words a claim would rest on, whether or not the site came to use it. A page that only opened is not evidence.",
    other: (all) => `Counted separately: ${all} sources are cited across the site. Some of them predate this check, and some records in it were never cited.`,
    parts: ["Every word was found", "Not every word found, or the page could not be opened"],
    note: "Lines resting on words not found stay off the pages until their source passes.",
    go: ["/approach/", "How Common Shade checks a claim"],
  },
  // shown only while the Heat Taxonomy's working edition is published (data/taxonomy/release.json)
  lang: Object.assign({ href: "/evidence/heat-taxonomy/" }, require("./heat-taxonomy-text.js").HOME),
  // one real record and the two terms a recorded decision gives it, read from the published edition
  // (tools/build-home.js); the build leaves the example out, and keeps the link, when either is no longer published
  tax: { record: "solutions:passive_public_shade_structures", href: "/solutions/passive_public_shade_structures/", terms: ["CS-C-000112", "CS-C-000040"], k: "One record, two terms", roles: ["What it is", "A possible setting"],
    note: "A working edition. The terms name what the record describes; they do not report that shade was built, used or worked.", classify: ["/evidence/heat-taxonomy/classify/", "Describe your own project"] },
  open: (q) => [["/evidence-map/#questions", `${q} questions nobody has answered yet`], ["/corrections/", "Corrections, made in the open"], ["/sources/", "Every source, listed"]],
};

const DAY = {
  k: "A day in the heat",
  h: "Spend a day in the heat",
  lede: "One hot day in South and Southeast Asia, hour by hour. The people here are illustrative composites, not real individuals; the cycles they are caught in are on the map.",
  watch: "Watch",
  go: ["/story/#day", "Spend the day"],
  end: [["/cite/", "Cite Common Shade"], ["/corrections/", "Corrections, made in the open"], ["/whats-new/", "This month’s briefing"]],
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
  // Dhaka's, in the middle of the other places' time zones, and shows no "now" line.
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
  anyCity: "The hottest hour, in a city with no name.",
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
  // each sector's figure: what it counts, where, when and what it is not. Words only; the numbers arrive from the data
  cap: {
    cooling: { k: "Projection, not an observation", t: "Peak electricity demand from air conditioners in India, without new policy. Gigawatts (GW)." },
    food: { k: "Counted", t: (y) => `Packhouses near farms, recorded across India in ${y}: the first cool stop after the field.` },
    security: { k: "Illustrative", t: "How one failure on a hot day can spread from the power grid. Not a record of an event." },
    finance: { k: "Reviewed", t: (n, y) => `One mark for each of ${n} Indian heat action plans reviewed in ${y}. Discussing funding is not receiving it.`, on: "discuss funding", off: "do not" },
    banks: { k: "Documents read", t: (ok, all) => `One dot for each document this lens reads, by who wrote it. ${ok} of ${all} passed the word-for-word check.` },
    capital: { k: "On record", t: (n) => `One tick for each of ${n} schemes that pay out for heat risk. Not traced means not found in the sources read, not that nobody was paid.`, on: "payout traced", off: "not traced" },
  },
  chain: ["Field", "Packhouse", "Cold store", "Market"],
  flow: ["Power grid", "Water", "Clinics", "Supplies"],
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
