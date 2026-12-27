// The Heat Finance Lab: the words the pages, the downloadable files and llms-full.txt share. The name, address and
// question come from one identity (LAB, defined in fund/heat-finance-lab/c2c-core.js, via tools/heat-finance-lab-identity.js).
// Re-exports the cases, weeks and review modules so a builder or check reads one place.
"use strict";
const ORIGIN = require("./site-origin.js");
const { CASES, ORDER } = require("./heat-finance-lab-cases-text.js");
const { WEEKS, TRANSFER, GATES } = require("./heat-finance-lab-weeks-text.js");
const R = require("./heat-finance-lab-review-text.js");
const LAB = require("./heat-finance-lab-identity.js");
const WORD = ["no", "one", "two", "three", "four", "five", "six", "seven", "eight", "nine", "ten", "eleven", "twelve"];
const cap = w => w[0].toUpperCase() + w.slice(1);
const NCASES = WORD[ORDER.length], NWEEKS = WORD[WEEKS.length];

const BASE = LAB.basePath;
const PAGE = {
  eyebrow: "Common Shade / Fund",
  title: LAB.name,
  short: LAB.shortName,
  question: LAB.question,
  descriptor: LAB.description,
  question2: LAB.question2,
  promise: LAB.promise,
  intro: "A practical learning environment for people who design, assess, finance and implement climate projects.",
  deck: "Explore the economics of an intervention, examine who benefits and who pays, test what could go wrong, and develop a financing proposition you can defend.",
  transfer: "Learn through extreme heat. Apply the methods across climate action.",
  summary: "Learn how to assess costs, test assumptions, understand risk and structure financing through illustrative heat projects.",
  description: `Learn how to cost, assess and finance heat resilience projects through practical cases, editable financial models and a ${NWEEKS}-week programme.`,
  searchLine: "Learn how to cost, test and finance climate projects through illustrative heat resilience cases and editable models.",
  // the named resources, each "The Heat Finance Lab: ..." where a file or a heading needs the full name
  resources: { programme: `${cap(NWEEKS)}-week programme`, handbook: "A practitioner's guide", facilitator: "Facilitator's guide", model: "Financial model", committee: "Investment committee simulation", programmePack: "Programme design pack", example: "Filled synthetic example" },
  full: r => `${LAB.name}: ${r}`,
  pilot: "Educational pilot. No independent professional review has taken place yet.",
  fictional: "Fictional setting. Every figure is an invented exercise.",
  notAdvice: "Educational material, not financial, tax or legal advice. Illustrative figures are not prices, benchmarks or lender terms. Real decisions need local review.",
  actions: { primary: "Try a financing challenge", secondary: "Bring your own project", quiet: ["Choose another case", "Learn the basics", "Facilitate a cohort"], resume: "Resume on this device" },
  // page titles (h1) and the short labels of the course navigation, by route
  heads: { cases: `${cap(NCASES)} financing challenges`, weeks: `${cap(NWEEKS)} weeks of applied learning`, workspace: "Build your financing proposition", methods: "How the calculations work", facilitator: `Facilitate the ${LAB.shortName}`, downloads: "Models, templates and teaching resources" },
  explore: [["cases/", `Explore the ${NCASES} cases`], ["weeks/", `Follow the ${NWEEKS}-week programme`], ["workspace/", "Open the financial workspace"], ["methods/", "Understand the methods"], ["facilitator/", "Facilitate a programme"], ["downloads/", "Download resources"]],
  routes: [
    { id: "start", path: BASE, title: "Start" },
    { id: "cases", path: BASE + "cases/", title: `${cap(NCASES)} cases` },
    { id: "weeks", path: BASE + "weeks/", title: `${cap(NWEEKS)} weeks` },
    { id: "workspace", path: BASE + "workspace/", title: "Workspace" },
    { id: "methods", path: BASE + "methods/", title: "Methods" },
    { id: "facilitator", path: BASE + "facilitator/", title: "Facilitator guide" },
    { id: "downloads", path: BASE + "downloads/", title: "Downloads" }
  ],
  views: [{ id: "understand", label: "Understand it" }, { id: "try", label: "Try it in heat" }, { id: "elsewhere", label: "Apply it elsewhere" }],
  // three states kept apart everywhere a result or a document is shown
  states: { draft: "Saved draft", checked: "Internally checked", reviewed: "Independently reviewed" },
  modes: { fixture: "Illustrative practice", illustrative: "Illustrative practice", own: "Own project", reviewed: "Reviewed live project" },
  decisions: { proceed: "Proceed", "proceed-with-conditions": "Proceed with conditions", redesign: "Redesign", investigate: "Investigate further", stop: "Stop" },
  routesNote: "Two ways through, with the same ideas and the same record: a short route through one case, or the twelve-week programme. You can switch between them without losing anything.",
  shortRoute: ["Make the first decision on the market case", "See the annual gap appear when stewards are paid", "Test a shock and a reverse stress", "Rehearse three committee questions", "Download the proposition, workbook and pitch"],
  storage: { ask: "Keep this project on this device?", explain: "Your work stays in this browser's memory until you choose to keep it. If you keep it, it is saved on this device only, in this browser, and nothing is sent anywhere. Anyone using this device and browser could see it.", yes: "Keep on this device", no: "Not now", saved: "Kept on this device", unsaved: "Not kept: closing the tab loses it", cleared: "Removed from this device", blocked: "This browser does not allow saving. Download a backup to keep your work." }
};

// From a problem to an investment decision: eight stages, each pointing to material that already exists
// (weeks, case sections, methods, the workspace) and to Common Shade tools a practitioner needs at that point.
// "lab" paths are relative to BASE; "site" paths are site routes, checked to exist by check-heat-finance-lab-pages.js.
const STAGES = {
  h: "From a problem to an investment decision",
  lede: "A financing decision begins long before someone opens a spreadsheet. It begins with a problem, the people experiencing it and a judgement about what could change.",
  note: "A sequence for finding your way, not a set of steps to complete in order. You can start at any stage.",
  list: [
    { n: "01", name: "Understand", q: "What problem are we trying to solve, for whom and why?", lab: [["weeks/w01/", "Week 1: What decision needs money?"], ["weeks/w02/", "Week 2: Where does value go?"]], site: [["/story/#explore", "the systems map"], ["/loops/", "vicious cycles"], ["/cities/", "city profiles"]] },
    { n: "02", name: "Design", q: "What intervention could change the outcome?", lab: [["weeks/w03/", "Week 3: What would change anyway?"], ["cases/market/#sc-h", "a case's alternatives and counterfactual"]], site: [["/solutions/", "the solutions library"], ["/practical/", "practical actions"]] },
    { n: "03", name: "Cost", q: "What will it cost to deliver and sustain?", lab: [["weeks/w04/", "Week 4: What does it cost to keep working?"], ["weeks/w05/", "Week 5: Whose cash flow?"]], site: [["/plan/investment/sectors/", "sector workbooks"], ["/plan/investment/review/", "the funding case review"]] },
    { n: "04", name: "Value", q: "Who benefits, and how do we establish that value?", lab: [["weeks/w06/", "Week 6: What is a credible return?"], ["methods/#cv-h", "calculation conventions"]], site: [["/plan/investment/gender/", "who can use it"], ["/heat-economy/where-costs-land/", "where heat's costs land"]] },
    { n: "05", name: "Test", q: "Which assumptions could cause the project to fail?", lab: [["weeks/w07/", "Week 7: What could fail?"], ["weeks/w08/", "Week 8: When does the decision change?"], ["workspace/?case=market", "stress tests in the workspace"]], site: [["/evidence-map/", "the Evidence map"], ["/sources/", "sources"]] },
    { n: "06", name: "Finance", q: "Who can pay, through which instruments and on what terms?", lab: [["weeks/w09/", "Week 9: What capital fits?"], ["weeks/w10/", "Week 10: What does catalytic capital unlock?"]], site: [["/fund/public-finance/", "public finance"], ["/fund/banks-regulators/", "banks and regulators"], ["/fund/private-capital/", "private capital"], ["/paying-when-heat-strikes/insurance/", "financial protection"]] },
    { n: "07", name: "Defend", q: "Can the investment withstand independent scrutiny?", lab: [["weeks/w11/", "Week 11: Would a committee support it?"], ["methods/#cm-h", "the committee rehearsal"]], site: [["/plan/investment/compare/", "comparing options"]] },
    { n: "08", name: "Learn", q: "How will we know whether it worked?", lab: [["weeks/w12/", "Week 12: What are we asking for?"], ["cases/market/#in-h", "one indicator, in full"]], site: [["/plan/investment/indicators/", "what to measure"], ["/plan/field-check/", "what to check on the ground"]] }
  ]
};

// Four questions behind every investment, each tied to a case whose base metric shows it
const QUESTIONS = {
  h: "Four questions behind every investment",
  list: [
    { q: "Is it worth doing?", a: "Economic appraisal considers the wider benefits and costs to society, including outcomes that do not generate revenue.", see: [["cases/factory/", "the factory case"], ["cases/school/", "the school case"], ["weeks/w06/", "Week 6"]] },
    { q: "Can we afford it?", a: "Affordability considers whether the responsible institution can meet initial and recurring expenditure without undermining other essential commitments.", see: [["cases/market/", "the market case"], ["weeks/w05/", "Week 5"]] },
    { q: "Can it repay borrowing?", a: "Financial viability considers whether the relevant cash flows can meet financing obligations when they fall due. Borrowing is only one possible financing arrangement.", see: [["cases/storage/", "the storage case"], ["weeks/w09/", "Week 9"]] },
    { q: "Is it fair?", a: "Distributional analysis examines who receives the benefits, who bears the costs, who carries the risks and who participates in decisions.", see: [["cases/housing/", "the housing case"], ["cases/warning/", "the warning case"], ["weeks/w02/", "Week 2"]] }
  ],
  observation: "A project can create substantial public value without generating enough revenue to repay a loan. Understanding that distinction changes how it might be financed.",
  pairsH: "Pairs that are easy to confuse",
  pairs: ["Economic value and financial return", "Public benefit and commercial revenue", "Financing and funding", "Affordability and profitability", "Revenue and avoided expenditure", "Financial viability and social desirability", "A positive net present value and enough cash in each period", "Capital expenditure and lifecycle expenditure", "Project viability and creditworthiness", "Evidence of effectiveness and modelled assumptions"]
};

// Four ways in: each points to pages that already exist; none needs registration or a sequence
const PATHWAYS = {
  h: "Four ways to use the Lab",
  note: "No registration, no email address and no required order.",
  list: [
    { id: "a", who: "I want to understand a financing decision.", text: "Read an illustrative case and its financing dilemma, then change one assumption and see the decision move.", links: [["cases/", `The ${NCASES} cases`], ["cases/market/", "Start with the market"]] },
    { id: "b", who: "I want to develop my own project.", text: "Start a blank project in the workspace, with its assumption and risk registers, and check it against Common Shade's assessment tools.", links: [["workspace/?case=blank", "Bring your own project"], ["/plan/investment/", "Assess a heat investment"], ["/plan/field-check/", "What to check on the ground"]] },
    { id: "c", who: "I want to learn systematically.", text: `Follow the ${NWEEKS} weeks, the methods and the exercises, in order or a week at a time.`, links: [["weeks/", `The ${NWEEKS} weeks`], ["methods/", "Methods and glossary"]] },
    { id: "d", who: "I want to teach or facilitate a programme.", text: "Use the facilitator guide, run sheets, answer keys, committee cards and the downloadable teaching files.", links: [["facilitator/", "Facilitator guide"], ["downloads/", "Downloads"]] }
  ]
};

// The first decision on the start page (the market case's choice, so the page and the case never differ)
const FIRST = { setting: PAGE.fictional, question: "A market has 500 stalls. The city can pay for shade this year. Who will pay to keep it working next summer?", ...CASES.market.choice, change: "Change my answer", next: "Next: an installation fully funded to build can still face a gap every year. See it in the market case." };

// The single evolving memo: each section names the week that grows it.
const MEMO = [
  { key: "decision", title: "Decision and alternatives", week: "w01" },
  { key: "climate", title: "Climate rationale", week: "w01" },
  { key: "baseline", title: "Baseline and counterfactual", week: "w03" },
  { key: "gaps", title: "Evidence gaps", week: "w03" },
  { key: "users", title: "Users and who decides", week: "w02" },
  { key: "delivery", title: "Delivery parties", week: "w02" },
  { key: "prices", title: "Price assumptions", week: "w04" },
  { key: "findings", title: "Financial and economic findings", week: "w06", auto: true },
  { key: "financing", title: "Financing options", week: "w09" },
  { key: "additionality", title: "Additionality", week: "w10" },
  { key: "distribution", title: "Distribution", week: "w02" },
  { key: "risk", title: "Risk", week: "w07" },
  { key: "maintenance", title: "Maintenance", week: "w04" },
  { key: "outcomes", title: "Outcomes and verification", week: "w03" },
  { key: "conditions", title: "Unresolved conditions", week: "w11" },
  { key: "next90", title: "Next 90 days", week: "w12" },
  { key: "references", title: "References", week: "w03" }
];
const PROPOSITION = ["Decision", "Funding request by source and timing", "Payer", "Service", "Evidence", "Distribution", "Binding risk", "Next commitment"];
const SLIDES = ["Decision sought", "Problem and counterfactual", "Design and delivery roles", "Economics", "Financing and additionality", "Downside and inclusion", "Outcomes and verification", "Conditions and next step"];
const MISSING = "Not yet written.";

const list = a => (a || []).join("; ");
// Words for one case's downloadable files. Case words are illustrative and labelled so; an own project gets none,
// and every section it has not written stays "Not yet written." (nothing is invented to fill it).
function forDocs(id) {
  const c = CASES[id];
  if (!c) return { id: "own", title: "My project", mode: PAGE.modes.own, memo: {}, proposition: {}, slides: SLIDES.map(t => ({ title: t, bullets: [], notes: "" })), missing: MISSING, labels: PAGE, sections: MEMO, fields: PROPOSITION };
  const fin = (c.financing || []).map(f => `${f.name}: ${f.fit} Downside: ${f.downside}`);
  const memo = {
    decision: `${c.memo.decision} Alternatives considered: ${list(c.alternatives)}.`,
    climate: c.scene,
    baseline: c.counterfactual,
    gaps: `Still to check in the field: ${c.fieldCheck} ${c.changeCourse}`,
    users: (c.groups || []).map(g => `${g.who}: ${g.priority}`).join(" "),
    delivery: c.owner,
    prices: c.assumptions,
    financing: fin.concat(c.unsuitable ? [`Not suitable here: ${c.unsuitable.name}. ${c.unsuitable.why}`] : []).join(" "),
    additionality: c.additionality || "",
    distribution: c.inclusion,
    risk: (c.shocks || []).map(s => s.label).join("; ") + (c.compound ? `; combined: ${c.compound.label}.` : "."),
    maintenance: c.maintenance || "",
    outcomes: c.indicator ? `${c.indicator.name}: ${c.indicator.definition} Responsible: ${c.indicator.role}. If it worsens: ${c.indicator.trigger}` : "",
    conditions: c.memo.funded,
    next90: c.fieldCheck,
    references: "Illustrative teaching case. The setting and every figure are invented; no source applies."
  };
  Object.keys(memo).forEach(k => { if (!memo[k]) delete memo[k]; });
  const p = {
    Decision: c.memo.decision,
    "Funding request by source and timing": list((c.financing || []).map(f => f.name)),
    Payer: c.owner,
    Service: c.title + ".",
    Evidence: c.fieldCheck,
    Distribution: c.inclusion,
    "Binding risk": `${c.metric}. ${c.reverse ? c.reverse.question : ""}`.trim(),
    "Next commitment": c.changeCourse
  };
  const pitch = c.pitch || [];
  const slides = [
    { title: SLIDES[0], bullets: [c.memo.decision], notes: "Open with the decision and who makes it. Twenty seconds." },
    { title: SLIDES[1], bullets: [c.scene, c.counterfactual], notes: "Say what happens without the project. Thirty seconds." },
    { title: SLIDES[2], bullets: [c.owner].concat((c.system && c.system.nodes) || []), notes: "Name who builds, who runs and who keeps it working. Thirty seconds." },
    { title: SLIDES[3], bullets: pitch.slice(1, 2), table: true, notes: "Read the table: the result, the entity and the rate. Say what it does not show. Forty-five seconds." },
    { title: SLIDES[4], bullets: fin.slice(0, 3), notes: "Compare options on the same uses. Say what would happen without support. Forty-five seconds." },
    { title: SLIDES[5], bullets: [(c.shocks || []).map(s => s.label).join("; "), c.inclusion], notes: "Name the shock that breaks the decision first, and who carries the downside. Forty-five seconds." },
    { title: SLIDES[6], bullets: c.indicator ? [`${c.indicator.name}: ${c.indicator.definition}`, `Method: ${c.indicator.method}`] : [], notes: "Say how you will know, and what decision follows if it worsens. Thirty seconds." },
    { title: SLIDES[7], bullets: pitch.slice(3).concat([c.changeCourse]), notes: "End with the ask and the next commitment. Thirty seconds." }
  ];
  return { id, title: c.title, mode: PAGE.modes.fixture, memo, proposition: p, slides, missing: MISSING, labels: PAGE, sections: MEMO, fields: PROPOSITION };
}

// for llms-full.txt and the Markdown twin: a plain description that never repeats a fixture figure as a fact
function llms() {
  const lines = [`## ${PAGE.title}`, "", `${PAGE.question} ${PAGE.descriptor}`, "", PAGE.description, "", PAGE.transfer, "", `${PAGE.pilot} ${PAGE.notAdvice}`, "", `Start: ${ORIGIN.SITE}${BASE}`, "", `### ${cap(NCASES)} financing challenges (illustrative)`];
  ORDER.forEach(id => lines.push(`- [${CASES[id].title}](${ORIGIN.SITE}${BASE}cases/${id}/): ${CASES[id].teaches}`));
  lines.push("", `### ${cap(NWEEKS)} weeks of applied learning (60 learning hours: 18 hours of instruction, 42 of application)`);
  WEEKS.forEach(w => lines.push(`- [W${String(w.n).padStart(2, "0")} ${w.title}](${ORIGIN.SITE}${BASE}weeks/${w.id}/): ${w.capability}${w.gate ? ` Gate ${w.gate.slice(1)}.` : ""}`));
  lines.push("", "### Method", ...R.METHOD.conventions.map(x => `- ${x}`), "", R.METHOD.limits, "");
  return lines.join("\n");
}

module.exports = { LAB, NCASES, NWEEKS, BASE, PAGE, STAGES, QUESTIONS, PATHWAYS, FIRST, MEMO, PROPOSITION, SLIDES, MISSING, forDocs, llms, CASES, ORDER, WEEKS, TRANSFER, GATES, ...R };
