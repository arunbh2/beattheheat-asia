// Common Shade: the words of the national heat resilience scaffold, shared by the country pages' section "Heat
// resilience, stage by stage", the national workbook (/plan/national/), llms-full.txt and the partner API, so they
// never differ. The model (stages, levers, types, the finance questions and the gate) is tools/national-model.js.
"use strict";
const fs = require("fs"), path = require("path");
const M = require("./national-model.js"), G = require("./source-gate.js");
const ROOT = path.join(__dirname, "..");
const SITE = require("./site-origin.js").SITE;
const REGIONS = require(path.join(ROOT, "tools", "open-data", "regions.json")).countries;

const SECTION = {
  id: "stage-by-stage",
  h: "Heat resilience, stage by stage",
  lede: c => `Five questions a national heat plan answers, read from Common Shade's checked records for ${c}. Nothing here scores or ranks a country. Where a line reads "Not found in the sources read", it describes the records read, not the country.`,
  know: {
    rows: [["hd35", "Days above 35 °C a year", "days"], ["tr26", "Nights above 26 °C a year", "nights"], ["txx", "Hottest day of the year", "°C"]],
    then: "1995-2014 (model reference)", later: "2040-2059, middle-of-the-road scenario (SSP2-4.5)",
    note: "Averaged by the World Bank's Climate Change Knowledge Portal over the whole country, from the CMIP6 model ensemble: the median, with the 10th to 90th percentile across models in brackets. A national picture, not the figure for any city or district.",
    first: "Where the national met service publishes its own projections and thresholds, those come first; these figures are context.",
    enso: "El Niño is context for months-ahead preparation, never the trigger for local action."
  },
  see: {
    lede: "Afternoon heat for people in the covered cities, in the hottest month of 2025: estimated wet-bulb globe temperature (WBGT) and the Universal Thermal Climate Index (UTCI), the median and the highest afternoon hour (12:00 to 16:00).",
    note: "Estimates for a place from modelled weather (ERA5 reanalysis, through Open-Meteo) at each city's centre, in full sun: not a measurement and not any person's exposure. WBGT by the Liljegren method; UTCI from its published polynomial, with radiant temperature approximated. No heat-stress category is attached, and PET is not computed. Shade, indoor air and the work being done change what a person carries.",
    none: "No covered city in this country yet."
  },
  protect: "Who is warned, cared for and kept in income, as the checked sources describe it.",
  act: "The levers a national plan can pull, who holds each one, and how money reaches them.",
  money: { h: "How money reaches a heat action here", lede: "Five questions on the finance architecture. A national view sets this architecture; city and county teams work inside it.", credit: "The questions are from SEforALL's Investment Prospectus Guide for Heat and Cooling Action Plans (2026)." },
  holders: { h: "Who holds what, as the sources name them", lede: "A plan moves at the speed of the handoffs between these holders. An empty role means no one is named in the sources read." },
  types: "Intervention type, as SEforALL's guide groups them",
  learn: { lede: "What each lever is expected to change comes from its own source; an evaluation, where one is found, is not proof of cause.", moving: "What is moving here", question: "An open question" },
  workbook: "Turn this into budget lines: the national workbook",
  read: "What was read",
  unexamined: "Not yet examined. The pilot read India and Bangladesh first; this country's levers are read next.",
  held: "Held by"
};

const PAGE = {
  slug: "plan/national",
  title: "National heat plan workbook",
  desc: "A workbook for city and county teams turning a heat plan into budget lines: each action's lever, type, readiness, roles, budget checklist and costs, with exports. Entries stay in your browser.",
  lede: "For a city or county team turning a heat plan into budget lines. For each action: which lever it belongs to, its intervention type, how ready it is, who does what, the budget and planning checklist, and its costs on your own figures. The country's checked records sit beside each lever as reference.",
  stays: "Everything you enter stays in this browser. Nothing is sent anywhere.",
  noscript: "The interactive workbook needs JavaScript. Below is the same worksheet to print and fill in by hand.",
  lenders: "What lenders will ask for",
  public: "Public-good actions are not judged against revenue-generating ones: their value is in cost per person covered and what they prevent. Wider benefits, such as avoided illness, are not cash to repay debt.",
  stages: "The five stages",
  start: "Start from a country"
};

// the workbook's money map, unit costs and planning views (briefs/national-workbook-100x-prompt.md, Phases 1 to 3)
const WORKBOOK = {
  moneyH: "How public money can reach a heat action",
  moneyLede: "Country by country, what the laws, finance commission reports, budget calendars and charts of accounts read so far say about where money for a heat action sits. Each line rests on the words a source check found in the document itself.",
  moneyNote: "Countries are read one at a time and never set side by side. A country with few lines describes the documents read, not its public finances. \"Heat is not named in the rules read\" means the text read lists hazards without heat; it says nothing about how a fund is used in practice.",
  linesN: n => `${n} checked line${n === 1 ? "" : "s"}`,
  print: "Print two pages for",
  cofogH: "Where each lever's spending usually sits (COFOG, Common Shade's reading)",
  costH: "What things have cost in awarded public contracts",
  costLede: "Unit costs read from awarded public contracts that governments and civil society publish as open contracting data: the award value divided by the count the tender title states. They sit beside a cost field as a reference to accept, change or ignore. They are never filled in for a team.",
  costFrom: "Read from",
  costData: "The figures as open data (JSON)",
  costLimitL: "What these figures are, and are not",
  costLimit: "Awarded values, not prices paid in the end. Scope differs between tenders (depth, materials, site), so a range is wide. A median shows only where three or more awards share an item, a currency and a three-year band; with fewer, each award is listed. Nothing is converted between currencies or adjusted for inflation. Buyers are shown as a level of government and suppliers are not named. Open contracting data was found for India and Indonesia; for the other covered countries, none with a reuse licence was found in the registry read.",
  pefaH: "Questions on how public finance treats heat",
  importL: "Read a JSON file from this workbook",
  importH: "It replaces the entries in this browser, after you confirm. The file is read here and sent nowhere.",
  js: {
    money: "How public money can reach a heat action in",
    moneyNote: "Read from the laws and budget documents checked so far. A reference, not legal advice.",
    cofog: "Where this lever's spending usually sits in COFOG (Common Shade's reading):",
    basis: "As the law reads",
    basisHint: "Name the rule, fund or budget head the team expects to use. The checked lines below are a reference, not a ruling.",
    lines: "Build costs up line by line: quantity times unit cost, times months for a running cost. The totals sit beside your capital and running cost; they do not replace them.",
    ref: "Reference from awarded contracts",
    refNote: "A reference, never a default: accept, change or ignore it.",
    rangeH: "Low and high figures, if the team has them",
    sens: "Which of your figures moves the lifecycle cost most:",
    contH: "After the grant",
    flowH: "Money out by budget year",
    flowNone: "Give an action its first month of spending and its costs to see money out by budget year.",
    crosses: "The hot season you named runs across the start of the budget year, so one season's spending sits in two budget years.",
    pefaH: "Questions on how public finance treats heat",
    pefaNote: "From the PEFA climate framework, asked of heat. Your notes stay in this browser. Nothing is scored.",
    sharedH: "An action shared with you",
    taken: "The shared action was added to your workbook.",
    copied: "Link copied. It holds this one action and nothing else.",
    copyFail: "Copy this link by hand:",
    tooLong: "This action is too long to fit in a link. Download it as JSON instead.",
    nostore: "This browser is not keeping entries (a private window, or storage is off). The workbook still works for this visit; download a JSON file to keep your work."
  }
};

const QUESTION = "q-national-handoffs";

// country-average projections for one country, as rows
function know(iso3) {
  const F = JSON.parse(fs.readFileSync(path.join(ROOT, "data", "site", "national-futures.json"), "utf8"));
  const c = F.countries[iso3]; if (!c) return null;
  const v = (ind, k) => c.values[ind][k];
  return SECTION.know.rows.map(([ind, label, unit]) => ({
    ind, label, unit,
    then: { median: v(ind, "historical|1995-2014|median"), p10: v(ind, "historical|1995-2014|p10"), p90: v(ind, "historical|1995-2014|p90") },
    later: { median: v(ind, "ssp245|2040-2059|median"), p10: v(ind, "ssp245|2040-2059|p10"), p90: v(ind, "ssp245|2040-2059|p90") }
  }));
}
// afternoon indices for the covered cities of one country
function see(name) {
  const H = JSON.parse(fs.readFileSync(path.join(ROOT, "data", "site", "heat-indices-cities.json"), "utf8"));
  return Object.entries(H.cities).filter(([, c]) => c.country === name).map(([id, c]) => Object.assign({ id }, c)).sort((a, b) => a.name.localeCompare(b.name));
}
const fig = (x, unit) => x == null ? "not available" : `${Math.round(x * 10) / 10}${unit === "°C" ? " °C" : ""}`;
const span = r => `${fig(r.median, r.unit)} (${fig(r.p10, r.unit)} to ${fig(r.p90, r.unit)})`;
const cityLine = c => `${c.name}, hottest month ${c.month}: WBGT median ${c.wbgt.median} °C, highest ${c.wbgt.highest} °C; UTCI median ${c.utci.median} °C, highest ${c.utci.highest} °C.`;

// the whole record for one country, gated, for the page, the workbook, llms-full.txt and the API
function record(slug) {
  const R = REGIONS.find(r => r.slug === slug); if (!R) return null;
  const c = M.country(slug);
  const strip = e => ({ text: e.text, holder: e.holder || "", state: e.state || "found", sources: e.sources.map(s => { const g = G.get(s.id) || {}; return { id: s.id, title: g.title || "", publisher: g.publisher || "", year: g.year || "", url: g.read || g.url || "" }; }) });
  return {
    slug, iso3: R.iso3, name: R.name, examined: c.examined, date: c.date, read: c.read,
    know: know(R.iso3), see: see(R.name),
    levers: Object.fromEntries(M.LEVERS.map(l => [l.id, { stage: l.stage, name: l.name, types: l.types, state: c.levers[l.id].state, entries: c.levers[l.id].entries.map(strip) }])),
    finance: Object.fromEntries(M.FQ.map(q => [q.id, { q: q.q, state: c.fq[q.id].state, entries: c.fq[q.id].entries.map(strip) }])),
    held: c.held
  };
}
const records = () => REGIONS.map(r => record(r.slug)).filter(Boolean).sort((a, b) => a.name.localeCompare(b.name));
const stateWord = s => s === "unexamined" ? SECTION.unexamined : M.STATE[s];

// llms-full.txt: the same lines as the pages, country by country (alphabetical, never side by side)
function md(site = SITE) {
  const L = [`## ${SECTION.h} (${site}/countries/)`, "", "Each country page carries a section that reads Common Shade's checked records stage by stage: Know (country-average projections), See (afternoon heat for people in covered cities), Protect, Act and fund (a fixed lever checklist with holders, and how money reaches a heat action), and Learn. Nothing scores or ranks a country. The national workbook for city and county teams is at " + site + "/plan/national/.", ""];
  for (const r of records()) {
    L.push(`### ${r.name} (${site}/countries/${r.slug}/#${SECTION.id})`, "");
    if (r.know) { L.push("Know: " + r.know.map(k => `${k.label}: ${span(Object.assign({ unit: k.unit }, k.then))} in ${SECTION.know.then}; ${span(Object.assign({ unit: k.unit }, k.later))} in ${SECTION.know.later}`).join(". ") + ". " + SECTION.know.note, ""); }
    L.push("See: " + (r.see.length ? r.see.map(cityLine).join(" ") : SECTION.see.none) + " " + SECTION.see.note, "");
    for (const st of ["protect", "act"]) for (const l of M.LEVERS.filter(x => x.stage === st)) {
      const v = r.levers[l.id];
      L.push(`- ${l.name}: ${stateWord(v.state)}${v.entries.length ? ". " + v.entries.map(e => `${e.text}${e.holder ? ` (${SECTION.held.toLowerCase()} ${e.holder})` : ""}`).join(" ") : ""}`);
    }
    L.push("");
    const MO = require("./national-money.js"), mo = MO.country(r.slug);
    L.push(`${WORKBOOK.moneyH} (${site}/plan/national/?country=${r.slug}):`);
    if (mo.lines.length) for (const [k, name] of Object.entries(MO.KINDS)) for (const l of mo.by[k]) L.push(`- ${name}: ${l.heat ? MO.HEAT[l.heat] + ". " : ""}${l.text} (${l.sources.map(x => `${x.publisher || x.title}${x.year ? ", " + x.year : ""}`).join("; ")})`);
    else L.push(`- ${MO.NONE}`);
    const uc = MO.costs(r.slug);
    if (uc && !uc.held) for (const it of uc.items) L.push(`- ${WORKBOOK.costH}: ${it.name}, ${it.unit}: ${it.ranges.map(g => { const f = x => require("../plan/national/national-core.js").fmt(x, g.currency); return `${g.years}, ${g.awards} award${g.awards === 1 ? "" : "s"}: ${g.median != null ? `median ${f(g.median)}, ` : ""}${f(g.low)}${g.high !== g.low ? ` to ${f(g.high)}` : ""} ${g.currency}`; }).join("; ")} (${site}/data/static/heat-unit-costs-${r.slug}.json)`);
    L.push("");
    if (r.examined) { L.push(`${SECTION.money.h}:`); for (const q of M.FQ) { const v = r.finance[q.id]; L.push(`- ${q.q} ${v.entries.length ? v.entries.map(e => e.text).join(" ") : M.STATE.none + "."}`); } L.push("", `${SECTION.read}: ${r.read}`, ""); }
  }
  return L.join("\n");
}

module.exports = { SECTION, PAGE, WORKBOOK, QUESTION, SITE, know, see, record, records, stateWord, cityLine, span, fig, md };
