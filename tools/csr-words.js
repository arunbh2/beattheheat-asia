// Common Shade: the words on /understand/csr/ that rest on no source: the plain-English primer, the tool's choices,
// the questions a CSR committee tends to ask, the checklist, the concept note's headings, readings, limits and links.
// All of it is Common Shade's, labelled as such on the page. The checked lines, country by country, are in
// tools/csr-text.js, which loads this file; both feed the page (tools/build-csr.js) and llms-full.txt.
"use strict";

const ORIGIN = require("./site-origin.js");
const NOT_ADVICE = "This page explains how corporate social responsibility rules are written and where heat protection could sit among them. It is not legal, tax, accounting or financial advice, it does not say whether any spending qualifies under any rule, and it rates no company. Rules change; check the current text, and ask a qualified adviser and the company's own CSR team before acting.";

const PRIMER = [
  ["What CSR means here", "Corporate social responsibility (CSR) is money and work a company gives to people and places beyond its own business. In some countries a law sets how much and on what; in others it is voluntary, and only the reporting is required."],
  ["Three shapes of rule", "Across the seven countries read here, the rules take three shapes: a share of profit set aside by law (India, Nepal), a duty for some sectors or lenders (Indonesia's natural-resource companies, mining in the Philippines, banks in Bangladesh and Nepal), and reporting that asks companies to say what they did (Sri Lanka, Thailand, the Philippines' listed companies)."],
  ["Why heat fits awkwardly", "CSR rules list categories such as health, education, water, the environment and disasters. Heat touches all of them and is named in few. A cool roof can read as health, environment or disaster preparedness, depending on how it is written up."],
  ["Why running costs matter", "CSR money tends to fund things that can be built, opened and photographed. Heat protection often depends on what comes after: a cooling space that stays open at night, a water point that is refilled, an alert that reaches people every season."],
  ["Who reads a proposal", "A company's CSR committee, or the people who prepare its papers, tends to ask three things: does this fit our rules and policy, who will carry it out and account for it, and how will we know it worked. A good proposal answers those before they are asked."],
];

// the tool's choices
const ACTION = [
  ["water", "Drinking water points and refill"],
  ["shade", "Shade, cool roofs and cooler buildings"],
  ["cooling", "Cooling spaces open by day and night"],
  ["warn", "Heat warnings that reach people"],
  ["health", "Health facilities ready for heat"],
  ["income", "Rest without losing a day's income"],
  ["green", "Trees, green and blue spaces"],
  ["data", "Heat risk mapping and local data"],
];
const IMPL = [
  ["company", "The company itself"],
  ["ngo", "A registered NGO, trust or foundation"],
  ["public", "A government department or disaster authority"],
  ["city", "A city or local body"],
];

const QUESTIONS = {
  all: [
    "Which item in our CSR policy does this sit under, and does the policy need to name heat for it to count?",
    "What happens after the first year: who pays for running, staffing and repair, and is that written down?",
    "Who will be reached, how will they be counted, and how are older persons, persons with disabilities, women and outdoor workers included?",
    "What does the city's or district's heat action plan already cover, so that this adds to it rather than repeats it?",
  ],
  by_action: {
    water: ["Who refills, cleans and tests the water points through the hot season, and at whose cost?"],
    shade: ["Who owns the building or roof, who agreed to the change, and who maintains it?"],
    cooling: ["Will the space be open at the hours people need it, including at night, and who staffs it?"],
    warn: ["Who issues the warning, who passes it on, and how will people who do not read or use phones hear it?"],
    health: ["Which facility, which staff and which supplies, and does the health department agree?"],
    income: ["How is a day's income replaced, who decides when it is paid, and how is it kept from becoming a loan?"],
    green: ["Who waters and protects the trees for the first years, and how many are expected to survive?"],
    data: ["Who will use the map or data, for which decision, and who keeps it up to date?"],
  },
  by_impl: {
    company: ["Which team in the company carries it out, and is any part of it for the company's own employees?"],
    ngo: ["Is the organisation registered as the rules require, and does it have a track record in this work?"],
    public: ["Does the department accept CSR money for this, and how will the spending be reported back?"],
    city: ["Is the city body allowed to receive CSR money, and which account and committee will hold it?"],
  },
};

const CHECKLIST = {
  title: "Checklist before submitting",
  all: [
    "Name the heat protection, the place and the people it serves in one sentence.",
    "Cite the item in the company's CSR policy, and the rule it answers to, in the rule's own words.",
    "Show what the local heat action plan or disaster plan already does, and where this fits.",
    "Set out capital cost and running cost separately, with the years each covers.",
    "Name who maintains it after the CSR period ends, with their written agreement.",
    "Say how people will be counted, without collecting more personal data than needed.",
    "Describe how older persons, persons with disabilities, women and outdoor workers can use it.",
    "Agree what will be measured, when, and by whom, before the work starts.",
    "Attach the implementer's registration and the approvals the place requires.",
  ],
  by_impl: {
    ngo: ["Confirm the organisation's registration for receiving CSR money where the rules require one."],
    public: ["Confirm in writing that the department accepts CSR money for this purpose, and how it reports back."],
    city: ["Confirm the city body's account for CSR money and who signs for it."],
    company: ["Keep the company's own employees and business needs apart from the CSR spending."],
  },
};

const NOTE = {
  title: "Concept note for a CSR committee",
  what: "What is proposed", rule: "Where it sits in the rules", reading: "Common Shade's reading, not a legal opinion", why: "Why heat, and why here",
  who: "Who carries it out", cost: "What it costs, and after year one", measure: "How it will be measured", asks: "Questions the committee may ask",
  what_lines: ["To fund {action}, carried out by {impl}.", "Place: [the ward, district or site].", "People served: [who, and roughly how many, by season]."],
  why_lines: ["[The local heat risk, from the city or district heat action plan or the weather service.]", "[What exists now and what is missing.]"],
  who_lines: ["[Name and registration of the implementer.]", "[Who owns and maintains what is built or bought.]"],
  cost_lines: ["Capital cost: [amount and currency].", "Running cost each year: [amount], paid by [whom] from [year].", "What the CSR money covers and what it does not."],
  measure_lines: ["[What will be counted, and how often.]", "[What would show the protection was used in the hottest weeks.]", "[Who reviews the results.]"],
  end: "Prepared with Common Shade's CSR and heat page (" + ORIGIN.HOST + "/understand/csr/). Fill in the bracketed parts; check every rule against its current text.",
};

const TOOL = {
  id: "prepare", h: "Prepare a CSR proposal for heat",
  lede: "Say whether you are preparing a proposal or reading proposals for a company, then choose a country, a heat protection and who would carry it out. You get the checked lines that speak to it, Common Shade's reading of where it could sit and which pot pays for what, a plan for the years after the first, the questions a CSR committee tends to ask, a concept note and a checklist to print, copy or download.",
  nojs: "This tool needs JavaScript. Without it, the country rules below are listed in full, and the checklist is printed at the end of this page.",
  empty: "Choose a country, a heat protection and who would carry it out.",
  none: "None of the checked lines for this country speaks to this choice directly. That describes the lines read here, not the rules.",
  noteLabel: "Not advice", copied: "Copied.", linked: "Link copied.", saved: "Saved.", nocopy: "Copying is not available here; select the text instead.", nosave: "Saving is not available here; copy the text instead.",
  btn: { printNote: "Print the concept note", copyNote: "Copy the concept note", saveNote: "Download the concept note", printCheck: "Print the checklist", copyCheck: "Copy the checklist", saveCheck: "Download the checklist", link: "Copy a link to this choice" },
};

const READING = [
  ["Where a rule lists disaster management, health, water or the environment, heat protection can often be described under one of them. Which one a company accepts is its own decision, and its committee's.", [["/heat-economy/who-keeps-it-running/", "Who keeps it running"]]],
  ["A share of profit, as in India and Nepal, makes the amount predictable but not the purpose. Without a city's own heat plan to point to, money tends to go where it is easiest to show.", [["/plan/national/", "National heat plan workbook"], ["/fund/public-finance/", "Public finance and procurement"]]],
  ["Reporting rules, as in Sri Lanka and Thailand, ask companies what they did, not what they gave. A heat line in a sustainability report can be a place to start a conversation, not a commitment.", [["/understand/corporate-esg/", "Corporate ESG and supply chains"]]],
  ["Running costs are where heat protection most often fails. A proposal that names who pays from year two is more likely to last than one that only builds.", [["/community-cooling-spaces/", "Community cooling spaces"], ["/heat-economy/who-keeps-it-running/", "Who keeps it running"]]],
];
const PRACTICE = [
  ["One-off events", "Distributions of water, caps or umbrellas in a single week are easy to report and quick to end. Lasting protection tends to need a plan for every hot season."],
  ["Counting beneficiaries", "A figure for people reached can count a passer-by and a daily user the same way. Saying how people were counted keeps the figure honest."],
  ["Siting", "Protection placed where it is visible to a company's staff or customers may not be where heat is worst. The city's heat risk maps and its plan help choose."],
  ["Who is left out", "Older persons, persons with disabilities, women and workers paid by the day can find a cooling space or a water point hard to reach. Asking them early helps."],
];
const LIMITS = [
  "This page reads published rules, guidance and reporting in seven countries at the same depth. It is not exhaustive and is weighted to documents in English and Bahasa Indonesia.",
  "Some lines rest on summaries by law firms, accountants or news outlets rather than the legal text itself; each names its source.",
  "No company, sector or country is compared, rated or ranked, and no CSR spending figures are used.",
  "Where a line is missing for a country, it describes the documents read here, not the country's rules.",
];
const LINKS = [["/understand/corporate-esg/", "Corporate ESG and supply chains"], ["/plan/national/", "National heat plan workbook"], ["/heat-economy/who-keeps-it-running/", "Who keeps it running"], ["/fund/public-finance/", "Public finance and procurement"], ["/community-cooling-spaces/", "Community cooling spaces"], ["/heat-network/", "Organisations working on extreme heat"]];

// "Company giving rules here" on country and city pages (tools/build-csr.js context(), between <!--csr-ctx--> markers)
const PLACE = {
  h: country => `Company giving rules in ${country}`,
  lede: "What the corporate social responsibility (CSR) rules read on Common Shade ask of companies here, in their own checked words, and a tool to prepare a proposal for heat protection.",
  city: (city, country) => `These are ${country}'s national rules. They say nothing specific about ${city}; a city or district team can use them to prepare a proposal.`,
  kind: "Kind of rule, as Common Shade reads it:",
  reading: "Common Shade's reading, not the sources':",
  more: k => `${k} more ${k === 1 ? "line" : "lines"} on the page`,
  tool: country => `Prepare a CSR proposal for heat in ${country}`,
  rules: country => `Read ${country}'s rules`,
  note: "Not legal, tax or financial advice.",
};

// Phase 2 of briefs/csr-100x-prompt.md: the workbook beside the concept note. All of it is Common Shade's, labelled.
// "Year two, written down": the reader's own figures for capital and running costs and who pays in each of the first
// three years; no default figures, no conversion, no payback (understand/csr/csr-core.js plan()).
const PLAN = {
  h: "Year two, written down",
  lede: "Heat protection tends to fail when nobody pays to keep it running. Enter your own figures, in one currency, and say who pays in each year. Nothing is filled in for you, nothing is converted, and what you enter stays in this browser.",
  cap: "Capital cost (to build or buy)", run: "Running cost each year (staff, water, power, repair)", cur: "Currency, as you write it",
  capBy: "Capital paid by", year: "Year {n}: running cost paid by", after: "After year 3, kept running by",
  payers: [["csr", "CSR money"], ["city", "A city or local body"], ["public", "A government department or disaster authority"], ["community", "A community group"], ["implementer", "The implementer's own funds"], ["none", "Not decided yet"]],
  choose: "Choose",
  total: "Over three years, capital and running costs come to {t}.",
  csr: "CSR money is set to cover {c} of that {t}.",
  gap: "No payer is named yet for {years}. A committee is likely to ask about it.",
  noAfter: "No one is named yet to keep it running after year 3.",
  nofig: "Enter the capital and running costs to see the three-year total.",
  bad: "Enter a figure of zero or more, without commas or currency signs.",
  saved: "Saved in this browser only.",
  md: "Year two, written down (the proposer's own figures)",
};
// "Which pot pays for what": Common Shade's reading, by protection, of what public money already tends to cover and what
// CSR money could add. A reading of how such programmes are usually set up, never a statement about a place's budget.
const POTS = {
  h: "Which pot pays for what",
  label: "Common Shade's reading, not the sources'",
  lede: "CSR money goes further when it adds to what public money already does. Check the city's or district's heat action plan and budget first; the plan may already name this protection.",
  by_action: {
    water: ["Public water and health programmes often pay for supply and testing.", "CSR money could add points where people wait or work in heat, and their upkeep through the season."],
    shade: ["Housing, school and public works budgets often pay for buildings.", "CSR money could add cool roofs or shade on buildings already planned or standing, with the owner's agreement to maintain them."],
    cooling: ["Disaster and health budgets sometimes pay to open cooling spaces in a declared heatwave.", "CSR money could add the hours, staff and water that keep a space open by day and night through the season."],
    warn: ["Weather services and disaster authorities issue warnings.", "CSR money could add the last step: reaching people who do not read or use phones, in their languages."],
    health: ["Health departments pay for staff and medicines.", "CSR money could add equipment, cool rooms and training that the department agrees to staff and keep."],
    income: ["Social protection and public works programmes, where they exist, decide who is paid in heat.", "CSR money could add rest places and water at work sites; replacing a day's income is usually a public or employer duty."],
    green: ["City parks and forestry budgets often plant trees.", "CSR money could add watering and care in the first years, when most young trees are lost."],
    data: ["Cities and weather services hold most heat data.", "CSR money could add local measurement or mapping that the city agrees to use and keep up to date."],
  },
  public: "What the checked lines say about working with a public body",
  none: "None of the checked lines for this country speaks about working with a public body. That describes the lines read here, not the rules.",
  links: [["/plan/national/", "National heat plan workbook"], ["/fund/public-finance/", "Public finance and procurement"], ["/resources/heat-action-plans/india/", "India heat action plan archive"]],
};
// "Reading a heat proposal": for a company's CSR team. Questions, never a score.
const COMMITTEE = {
  h: "Reading a heat proposal",
  lede: "For a company's CSR team or committee. Questions to read a heat proposal by, from the same checked lines and readings. Nothing is marked or totted up: the decision stays with the committee.",
  roles: [["seek", "I am preparing a proposal"], ["read", "I read proposals for a company"]], role: "I am",
  all: [
    "Which item in our CSR policy and in the rules does this sit under, in the rule's own words?",
    "Does the proposal show who pays to keep it running in years two and three, and after?",
    "Does it add to the city's or district's heat action plan, or repeat what public money already covers?",
    "Will it be open or working in the hottest weeks and at the hours people need it?",
    "How are older persons, persons with disabilities, women and outdoor workers able to use it?",
    "What will be counted, how, and who reviews it, without collecting more personal data than needed?",
    "Is the implementer registered as the rules require, and who owns what is built or bought?",
  ],
  look: "In the running-cost plan, look for",
  lookFor: ["capital and running costs set out apart", "a payer named for each year", "a written agreement from whoever keeps it running after the CSR period"],
  md: "Reading a heat proposal: questions for a CSR committee",
  btn: { print: "Print the questions", copy: "Copy the questions", save: "Download the questions" },
};
// Four questions that recur in every country (Lever 1 of briefs/csr-100x-prompt.md). Each country answers each only
// from a checked line; otherwise "Not found in the sources read" (the owner's wording, 10 December 2026), which
// describes the lines read here, never the country's rules.
const COMMON = [
  { id: "running", q: "Can CSR money pay running costs, such as upkeep, water or power?" },
  { id: "public", q: "Can it go through a government body or a city?" },
  { id: "staff", q: "Can it pay staff?" },
  { id: "years", q: "Can it cover several years?" },
];
const COMMON_W = { h: "Four common questions", lede: "The same four questions, country by country, answered only from the checked lines on this page.", none: "Not found in the sources read", note: "\"Not found in the sources read\" describes the lines read here, not the country's rules. It is not a no." };
// what the checked lines say about the chosen implementer (lines tagged with it, not "all")
const IMPL_H = "What the checked lines say about who carries it out";

module.exports = { COMMON, COMMON_W, PLAN, POTS, COMMITTEE, IMPL_H, PLACE, NOT_ADVICE, PRIMER, ACTION, IMPL, QUESTIONS, CHECKLIST, NOTE, TOOL, READING, PRACTICE, LIMITS, LINKS };
