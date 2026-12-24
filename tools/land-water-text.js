// Common Shade: the words of the land, water and heat guide (/cities/land-water-and-heat/), its city invitations and its
// printed briefs. Questions, layers and places are records in data/land-water-heat/; the rules are
// cities/land-water-and-heat/core.js; the builder is tools/build-land-water.js.
"use strict";
const URL = "/cities/land-water-and-heat/";
const PAGE = {
  slug: "cities/land-water-and-heat", eyebrow: "Land, water and heat", title: "Where will the water and shade come from?",
  desc: "Plan a visit to a market, clinic, pond or farm before the hot season: what a map can show, whom to ask, what to look at and a one-page brief to take to a meeting.",
  lede: "A tap, a tree or a canopy only helps if it lasts through the hottest weeks and people can use it. Pick a question, check one map if it helps, then go and ask.",
  pick: "What are you trying to decide?",
  pickNote: "Each question has five short steps. Skip any you do not need.",
  site: "I already know the site", wide: "I need to understand the wider area",
  siteNote: "Go straight to the missing link and the walk.", wideNote: "Look at the area on a map first, in India.",
  scene: "An invented example",
  steps: ["Choose the place", "Look at the wider area", "Check the missing link", "Walk the site together", "Decide what to do next"],
  can: "What it can show", cannot: "What it cannot show", bring: "What to bring back",
  how: "How to open it, step by step", good: "How far to trust it",
  india: "These maps cover India only. Anywhere else, go to step 3.",
  fails: "If a map does not open, go to step 3. You can finish a useful brief without it.",
  more: "Other tools for land, water and shade", moreUrl: "/heat-tools/?decision=check_land_water",
  firstRecord: "Ask for this first", whoHolds: "Who may hold it", askList: "Questions to settle",
  unknownLabel: "If no one can say, write", unknownBtn: "Add this line to my brief",
  look: "What to look at", askPeople: "What to ask people", instead: "Instead of a visit",
  care: "Go at a cooler time where you can. Ask before you count or note anything, say what it is for, and let people say no. No photos of faces, and no names.",
  options: "Three ways to go from here", measure: "One thing to measure", top: "Count", bottom: "Out of", not: "What it does not show",
  costs: "Costs to ask about", costNote: "An unknown cost is not zero.",
  sols: "Actions to compare", next: "Where to take it", briefBtn: "Write the field brief",
  apart: "Write these down separately",
};
const PLACES = {
  h: "What we found, city by city", id: "places",
  lede: "We looked at two things for each Indian city with a page here: whether the map lists the area, and what a record says about where the city’s water comes from.",
  mapH: "On the map", supplyH: "Where the city’s water comes from", unknownH: "Still to find out",
  around: (n, x) => `Around ${n}: in the Landscape Explorer choose ${x.state}, then ${x.district}, then ${x.tehsils.length > 1 ? "one of " + x.tehsils.join(", ") : x.tehsils[0]}. Figures loaded there in our test on ${x.day}${x.units ? ` (${x.units})` : ""}. They describe that area, not the city.`,
  part: (n, x) => `${x.note} Use the field steps for the rest of ${n}.`,
  not: x => `${x.note} We looked on ${x.day}. Use the field steps, which need no map.`,
  noSupply: "No document on this was read for this guide. Ask the water utility for its supply plan.",
  tap: "None of this says which source fills a particular tap, market or clinic, or whether it was working on a given day.",
  other: "Somewhere else in India? Look for the district in the Explorer’s own list. If it is missing, do not use a neighbour’s figures. Outside India, start at step 3 of any question.",
};
// for people who plan or build with these tools: what else exists, and what it cannot be used for here
const TEAMS = {
  h: "For planning and technical teams", id: "teams",
  lede: "CoRE Stack has other parts. None of them is needed for a field brief.",
  parts: [
    ["Planning with communities", "Commons Connect is an app that organisations use with villages, for rural land and water work. The pages we read do not say which languages it offers or whether an outside team can sign in, so ask its team first.", ["kyl-connect", "cc-equity"]],
    ["Who gains from the work", "A finished structure does not show who can use it. These field accounts show why to ask.", ["pond-exist", "mp-late", "mp-equity"]],
    ["Old or relative figures", "Look for the year before you use a village figure, and never use it as a score for a ward today.", ["ant-not", "man-field"]],
    ["Building with the data", "Common Shade reads none of these services. The pages we read name a licence for the software and none for the data, so ask before you copy a layer.", ["hyd-valid", "api-key", "lic-agpl"]]
  ]
};
const BRIEF = {
  h: "Your field brief", id: "brief", lede: "One page for a meeting. Leave out names, home addresses and anything that points to one person.",
  privacy: "Nothing you type is sent anywhere. It goes when you close this page, unless you press Save.",
  noscript: "This form needs JavaScript. The printed sheet has the same questions.",
  show: "Show my brief", copy: "Copy as text", print: "Print", save: "Save in this browser", del: "Delete the saved brief", open: "Open the saved brief", clear: "Clear the form",
  blank: "Print a blank sheet", example: "See a filled-in example",
  carry: "Want a longer check? Copy your brief first, then open What to check on the ground. Your answers do not move with you.",
  correct: "Know a better source for one of these cities? Tell us through Corrections. Your brief is not attached.",
};
const EXAMPLE = {
  title: "An invented example: a second water point at a market",
  note: "Everything here is made up to show how the sheet can be used. Nothing was measured, and no real market is described.",
  a: {
    place: "The east side of a vegetable market, 11 am to 3 pm in May. Decision: a second water point, or longer hours at the first one.",
    who: "Vendors, porters and shoppers, including people who cannot carry water far. The market committee and the water utility decide.",
    map: "Not used. The district is not in the map’s list, and a neighbour’s figures would not describe this place.",
    supply: "We have not established which source supplies this tap. The market office says it keeps a refill log. We have not seen it.",
    said: "Two vendors said the tap runs dry on some afternoons. One said leaving the stall to queue means losing sales.",
    seen: "The tap was open when we visited. It stands behind a step. We have not yet counted the queue.",
    unknown: "How often it ran dry last May. When the water was last tested. Whether the vendors we met are typical.",
    action: "Try one refilled, shaded point for two weeks. Alternative: extend the hours of the tap that is already there.",
    burden: "Whoever refills it, if the time is unpaid. People who cannot manage the step. Women who cannot leave a stall.",
    upkeep: "Proposed: the market committee, not yet asked. Costs of the tank, refills, testing, repairs and staff time are unknown.",
    measure: "Hours with a working point people can reach, out of all agreed trading hours, over the two weeks. Proposed: a log kept by the committee.",
    next: "Our team’s water lead asks the market office for the refill log before the next committee meeting. Date to be agreed.",
  },
};
const SHEETS = {
  blank: { slug: "land-water-field-brief", title: "Field brief: water and shade", lede: "Twelve questions to answer before choosing a water point, a canopy or a planting site.", for: "City teams, market committees, schools, clinics and community groups" },
  example: { slug: "land-water-field-brief-example", title: "Field brief: a filled-in example", lede: "An invented market, to show how the sheet can be used. Nothing here was measured.", for: "Anyone using the field brief for the first time" },
};
// the one invitation on a city page. Keyed by the place's first question and by whether the area is on the map
const INVITE = {
  "market-water": { h: "Can the water point keep working through summer?", landscape: n => `Public data can help you see when ponds around ${n} held water. Ask the water team what supplies this market. Then walk the route with someone who works here.`, field: () => "Before choosing a water point, find out who will refill it and whether vendors can reach it during the busiest hour.", go: "Plan a market visit" },
  "waiting-shade": { h: "Will people have shade while they wait?", landscape: () => "At a school or clinic, count who is waiting in the sun at the busiest hour. Ask who controls the ground before choosing between a canopy and trees.", field: () => "At a school or clinic, count who is waiting in the sun at the busiest hour. Ask who controls the ground before choosing between a canopy and trees.", go: "Plan a school or clinic visit" },
  "water-service": { h: "Is that lake connected to your tap?", landscape: n => `Public data can help you see when ponds around ${n} held water. Only the water team can show you which source serves your street.`, field: () => "Before repairing a pond to help a tap, ask the water team which source serves your street.", go: "Plan a water visit" },
};
module.exports = { URL, PAGE, PLACES, TEAMS, BRIEF, EXAMPLE, SHEETS, INVITE };
