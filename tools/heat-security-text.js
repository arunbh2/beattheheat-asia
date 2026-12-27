// Common Shade: /heat-and-security/ ("Heat and security: what defence and intelligence documents see, and what they do
// not yet see"), from a page draft and a list of 26 documents the owner shared on 6 December 2026
// (research/2026-12/heat-security/). One module holds the words the page (tools/build-heat-security.js) and
// llms-full.txt share, so they never differ. Every line names the staged source it rests on and the exact terms
// verify-sources.yml has to find there (batch data/inbox/2026-12-heat-security/, staged by
// research/2026-12/heat-security/stage.js from termsBySource() below); a line whose terms were not all found is left out
// and named in the build output. A document on the list already checked in an earlier batch keeps its id
// (ALIAS). The site's own reading is labelled, agencies' framing of countries or people as threats is not adopted,
// nothing is ranked, and no person is named.
"use strict";
const G = require("./source-gate.js");
const SITE = require("./site-origin.js").SITE;

const PAGE = { slug: "heat-and-security", title: "Heat and security: what defence documents see, and what they miss",
  lede: "Defence and intelligence agencies now write about extreme heat. Read in their own words, their documents follow heat through troops, aircraft, power grids and the chains that link one failure to the next. Read beside the people who live with heat every day, they also show what these models do not yet see.",
  desc: "How defence and intelligence documents describe extreme heat (troops, equipment, energy, cascading failures, displacement), in their own checked words, with Common Shade's reading of what they do not yet see about ordinary people and a list of every document with its check." };

// a document on the owner's list already checked in an earlier batch keeps that id
const ALIAS = { "sec-2025-unescap-apdr": "esc-report" };
const id = s => ALIAS[s] || s;
// an agency as the site names it: institutions only, never a person (the list named one author in brackets)
const agency = a => a.replace(/\s*\(ASPI, [^)]*\)/, " (ASPI)");
const C = (text, terms, src) => ({ text, terms, src: [].concat(src).map(id) });
const via = c => c.src.find(s => G.found(s, c.terms)) || "";
const ok = c => !!(c.terms.length && via(c));
function gate(list) { const shown = [], held = []; list.forEach(c => (ok(c) ? shown : held).push(c)); return { shown, held }; }

// ---------- what the documents see ----------
const BODY = [
  C("NATO's 2024 climate and security assessment reports that personnel of its mission in Iraq faced outdoor temperatures reaching 50 °C and indoor temperatures above 60 °C, pushing equipment and people beyond their limits.",
    ["outdoor temperatures reaching 50°C and indoor temperatures exceeding 60°C", "pushing equipment and personnel beyond their limits"], "sec-2024-nato-impact"),
  C("The same assessment counts \"black flag\" days, when temperatures pass 35 °C and operations are restricted or stopped for health and safety, and finds them increasing, with training and readiness compromised.",
    ["days when temperatures exceed 35°C and operations are restricted or ceased altogether", "compromises training and readiness"], "sec-2024-nato-impact"),
  C("Singapore's Ministry of Defence set up a Heat Resilience and Performance Centre with the National University of Singapore and DSO National Laboratories to address what rising ambient temperature means for training and operational readiness, including research on predicting and managing exertional heat injury.",
    ["address the long-term challenges that rising ambient temperature pose to training and operational readiness", "exertional heat injury"], "sec-2023-singapore-hrpc"),
  C("India's defence research organisation signed agreements in December 2024 for limited series production of extreme heat protective clothing with Indian manufacturers.",
    ["limited series production of Extreme Heat Protective Clothing", "19 DEC 2024"], "sec-2024-india-pib-heatclothing"),
  C("A 2022 laboratory study found that young, healthy adults lost the ability to hold their core temperature steady at wet-bulb temperatures near 30.5 °C in humid conditions, well below the 35 °C long treated as the limit.",
    ["30.55 ± 0.98°C"], "src-hi-vecellio2022"),
];
const KIT = [
  C("NATO's assessment notes that at air temperatures of 40 °C a naval helicopter's maximum take-off weight at sea level is severely affected, limiting the fuel, people and equipment it can carry.",
    ["at air temperatures of 40°C, maximum take-off weight at sea level is severely affected"], "sec-2024-nato-impact"),
  C("It also finds that warmer air raises density altitude and cuts helicopter engine power and rotor efficiency.",
    ["reducing both engine power and rotor efficiency"], "sec-2024-nato-impact"),
  C("India's Ministry of Defence told Parliament in July 2025 that weather analysis is part of every mission plan and that climate change challenges platforms and personnel working in rough or hostile weather at sea; the answer does not single out heat.",
    ["form an essential part of every mission planning", "hostile weather conditions at sea"], "sec-2025-india-rs-q926"),
  C("The US Department of Defense's 2024 to 2027 climate adaptation plan lists, among the questions a planner asks, whether increased heat will reduce training.",
    ["increased heat reduce training"], "sec-2024-dod-cap"),
];
const GRID = [
  C("A 2022 report to the US Congress describes how drought curtailed hydroelectric power in Sichuan, which provides over 80 percent of the province's energy, while the Yangtze fell to its lowest level on record.",
    ["over 80 percent of Sichuan", "lowest level on record"], "sec-2022-uscc-china-energy"),
  C("It records a nearly 14 percent year-on-year drop in Sichuan's hydropower output, and a record heatwave that drove temperatures up to 113 °F (45 °C) in neighbouring Chongqing in August 2022, with demand for air conditioning soaring.",
    ["nearly 14 percent year-on-year drop", "113 degrees in neighboring Chongqing during August 2022", "Residential demand for air conditioning"], "sec-2022-uscc-china-energy"),
  C("The Netherlands' 2025 assessment of threats to critical infrastructure expects global warming to make extreme heat, drought and precipitation more likely, which can disrupt or stop energy supply, water management and transport.",
    ["extreme heat, drought and precipitation", "disruptions or failures of critical processes such as energy supply, water management and transport"], "sec-2025-netherlands-nctv"),
  C("Because critical processes depend on one another, the same assessment explains, a disruption to one can set off chain reactions in others, which it calls cascading effects.",
    ["chain reactions that impact other critical processes", "cascading effects"], "sec-2025-netherlands-nctv"),
];
const WIDER = [
  C("Germany's 2025 national climate risk assessment notes that dangerous wet-bulb temperature zones already occur more often at local level than originally expected.",
    ["dangerous wet-bulb temperature zones already occur more frequently at local level than originally expected"], "sec-2025-germany-nike"),
  C("It also warns that doubts about the climate goals could tempt states to apply geoengineering unilaterally, with large potential for international conflict.",
    ["tempt states to unilaterally apply geoengineering"], "sec-2025-germany-nike"),
  C("A 2021 US National Intelligence Estimate assesses a growing risk of conflict over water and migration as temperatures rise.",
    ["growing risk of conflict over water and migration"], "sec-2021-odni-nie"),
  C("The European Commission's 2023 communication on climate and security cites a UNHCR estimate that an annual average of 21.5 million people have been forcibly displaced by weather-related events such as floods and heatwaves since 2008.",
    ["an annual average of 21.5 million people have been forcibly displaced by weather-related events, such as floods and heatwaves"], "sec-2023-eu-nexus"),
  C("The terms of reference of the United Kingdom's Special Representative for Climate Security include supporting a Five Eyes joint threat assessment and scenario exercise on a near-term risk where climate impacts could have cascading security consequences across countries and regions.",
    ["Five Eyes joint threat assessment and scenario exercise", "cascading security consequences across multiple countries and regions"], "sec-2026-uk-five-eyes-tor"),
  C("The United Kingdom's 2021 Integrated Review expects more frequent and intense extreme heat, storms and rain, amplifying displacement and migration.",
    ["more frequent and intense events such as extreme heat, storms and rain", "amplify displacement and migration"], "sec-2021-uk-ir"),
];

// ---------- Common Shade's reading: what the models do not yet see (labelled, links only, no new claims) ----------
const READING = [
  ["In the documents read here, heat is mostly measured where an institution's own people and machines meet it: troops on exercise, aircraft on hot runways, installations and grids. The people who carry heat every day, at work and at home, appear mainly as displacement or as demand on systems.", [["/who-is-at-risk/", "Who is at risk"], ["/a-city-under-strain/", "A city under strain"]]],
  ["The same chain the Dutch assessment describes, one failure setting off the next, runs through a household: a power cut at night stops a fan, a clinic's cold chain or a water pump, and the next day's work and income. Continuity of essential services is where the security reading and the household reading meet.", [["/story/#loops", "Vicious cycles"], ["/heat-economy/where-costs-land/", "Where heat's costs land"]]],
  ["Militaries plan rest, water, shade and protective clothing for people who train in heat. The documents read here do not ask what would make the same possible for outdoor and informal workers, for whom a break can mean a day's pay lost.", [["/rest-without-losing-income/", "Rest without losing income"], ["/solutions/", "Solutions library"]]],
  ["Limits found in young, healthy volunteers do not describe older persons, persons with disabilities, pregnant women or people working hard. A threshold set for soldiers is not a threshold for a city.", [["/wet-bulb-wall/", "The wet-bulb wall"], ["/heat-and-disability/", "Disability and extreme heat"]]],
  ["Displacement figures count people who leave. They do not count people who stay in heat they cannot escape, or the social protection that could help a household through a hot season.", [["/social-protection/", "Who could help a household through a hot season"], ["/heat-health-and-equity/", "Heat, health and equity"]]],
];
const FRAME = "Some of these documents describe countries or populations as risks to others. Common Shade does not adopt that framing: it reads them for what they show about how heat breaks connected systems, and for what they leave out about the people inside those systems.";
const LIMITS = [
  "This is a reading of published documents, not a survey of what agencies do. Much defence planning is not public, and something absent from a document is not absent from practice.",
  "This collection is not exhaustive, and it is weighted to documents in English. A line appears only where the document's own words were found.",
  "Figures stay in their source's frame: a temperature recorded at one mission, an estimate cited from another body, a drop in one province's output. None is added to another or read as a trend for the region.",
  "Agencies are not compared or ranked, and no document is a measure of a country's preparedness.",
];
const LINKS = [["/heat-economic-risk/", "Heat as an economic risk, read for action"], ["/rising-heat-rising-risk/", "Rising heat across Asia and the Pacific, read for action"], ["/signals/", "Signals"], ["/wet-bulb-wall/", "The wet-bulb wall"], ["/understand/corporate-esg/", "Corporate ESG and supply chains"], ["/act/workplace-heat-law/", "Workplace heat law in Asia"]];

const SECTIONS = [
  { id: "body", h: "People in uniform, and the limits of the body", lede: "Militaries were among the first institutions to measure heat in working bodies. Their documents now record what rising temperatures mean for people who train and work in it.", list: BODY },
  { id: "kit", h: "Aircraft, ships and planning", lede: "Heat changes what machines can lift, carry and do, and enters mission planning.", list: KIT },
  { id: "grid", h: "Power, water and cascading failure", lede: "Heat and drought reach the systems everything else runs on, and one failure can set off the next.", list: GRID },
  { id: "wider", h: "Displacement, conflict and the wider picture", lede: "Intelligence and foreign-policy documents read heat at the scale of states and regions.", list: WIDER },
];
const ALL = () => SECTIONS.flatMap(s => s.list);
function heldBack() { return ALL().filter(c => !ok(c)).map(c => `${c.src[0]}: ${c.terms.join(" + ")}`); }
// the terms each staged source has to hold, for the stage script
function termsBySource() { const o = {}; ALL().forEach(c => c.src.forEach(s => { (o[s] = o[s] || []).push(...c.terms); })); return o; }

function md(site = SITE) {
  const sec = s => { const sh = gate(s.list).shown; return sh.length ? [`${s.h}:`, ...sh.map(c => `- ${c.text}`)] : []; };
  return [`## ${PAGE.title}`, `${site}/${PAGE.slug}/`, PAGE.lede, ...SECTIONS.flatMap(sec),
    "What these documents do not yet see (Common Shade's reading, not the documents'):", ...READING.map(([t, l]) => `- ${t} See: ${l.map(([u, x]) => `${x} ${site}${u}`).join("; ")}`),
    FRAME, "Limits:", ...LIMITS.map(t => `- ${t}`)].join("\n");
}

module.exports = { PAGE, ALIAS, id, agency, SECTIONS, BODY, KIT, GRID, WIDER, READING, FRAME, LIMITS, LINKS, ALL, ok, via, gate, heldBack, termsBySource, md, SITE };
