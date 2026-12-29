// Common Shade: how the platform describes itself, once (CS-GLOBAL-01, December 2026). Every surface that says what the
// platform is reads these words: the homepage, the footer, /approach/, /for-ai/ and its files, llms.txt, openapi.json,
// the feeds, and, through tools/build-api-bundle.js, the partner API and MCP server.
// The rule: where the evidence comes from is a property of the evidence, not a boundary of the platform. So the identity
// lines name no region; COVERAGE says where the evidence is from; a page about one place keeps that place in its name.
// The places are data/site/coverage.json. tools/check-platform-scope.js keeps all of this true. See docs/platform-scope.md.
"use strict";
const COVER = require("../data/site/coverage.json");
const REGIONS = COVER.regions.map(r => r.name);                       // "South Asia", "Southeast Asia"
// "South and Southeast Asia": the shared last word is said once; other names are joined as they are
const last = n => n.split(" ").pop();
const regionList = names => names.length === 2 && names[0].split(" ").length > 1 && last(names[0]) === last(names[1])
  ? `${names[0].split(" ").slice(0, -1).join(" ")} and ${names[1]}`
  : names.length < 2 ? names.join("") : `${names.slice(0, -1).join(", ")} and ${names[names.length - 1]}`;
const WHERE = regionList(REGIONS);

const NAME = "Common Shade";
const TAGLINE = "Protection from extreme heat, built together.";
const SUBJECT = "how it affects the systems people rely on, who it reaches first, and what helps.";
const DESCRIPTOR = `${NAME} is an open evidence platform on extreme heat: ${SUBJECT}`;
// the same words where the name already stands beside them
const SHORT = `An open evidence platform on extreme heat: ${SUBJECT}`;
const FOOTER = "A shared map for everyone working to protect people from extreme heat.";
const PRINCIPLE = `${NAME} is for anyone working to protect people from extreme heat, wherever they are. Its evidence grows place by place, source by source.`;

// where the evidence is from today, in one sentence
const COVERAGE = `The evidence gathered so far comes mainly from ${WHERE}, and it grows place by place, source by source.`;
const NO_RECORD = "A place with no record here has not been covered yet. That says nothing about the heat there, or about what is being done.";
// for an AI assistant or a program: what it can and cannot take from the above
const FOR_MACHINES = `Open to evidence from any place. ${COVERAGE} It does not hold checked evidence for every country: each record names its place, and a finding from one place may not hold in another.`;

// /approach/#coverage: three things kept apart
const SCOPE = {
  h: "Where the evidence comes from",
  lede: PRINCIPLE,
  parts: (n) => [
    ["What the platform is for", "Extreme heat, in any place. How heat moves through power, water, health, work and homes is a question people ask in many climates and cities."],
    ["What it covers today", `Mainly ${WHERE}: ${n.cities} city profiles and ${n.countries} country snapshots, all in these regions, and studies, laws, plans and funding records that each name their own place. Some studies and examples come from elsewhere and say so.`],
    ["What comes next", "More places, as credible sources are found and checked. A place is added when its evidence is ready, never to fill a map."]],
  note: NO_RECORD,
};

module.exports = { NAME, TAGLINE, DESCRIPTOR, SHORT, FOOTER, PRINCIPLE, COVERAGE, NO_RECORD, FOR_MACHINES, SCOPE, REGIONS, WHERE, regionList };
