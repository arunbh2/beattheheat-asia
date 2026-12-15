// Climate to Capital: the words the pages, the downloadable files and llms-full.txt share.
// Re-exports the cases, weeks and review modules so a builder or check reads one place.
"use strict";
const { CASES, ORDER } = require("./climate-to-capital-cases-text.js");
const { WEEKS, TRANSFER, GATES } = require("./climate-to-capital-weeks-text.js");
const R = require("./climate-to-capital-review-text.js");

const BASE = "/fund/climate-to-capital/";
const PAGE = {
  eyebrow: "Common Shade / Fund",
  title: "Climate to Capital",
  deck: "Take a climate project from its first assumption to a funding decision. Practise with extreme heat or bring your own project.",
  description: "A free, self-paced and cohort-ready course: take a climate project from its first assumption to a funding decision, with six illustrative heat cases, an editable model, a committee rehearsal and downloadable files.",
  pilot: "Educational pilot. No independent professional review has taken place yet.",
  fictional: "Fictional setting. Every figure is an invented exercise.",
  notAdvice: "Educational material, not financial, tax or legal advice. Illustrative figures are not prices, benchmarks or lender terms. Real decisions need local review.",
  actions: { primary: "Try the market case", secondary: "Bring my project", quiet: ["Choose another case", "Learn the basics", "Facilitate a cohort"], resume: "Resume on this device" },
  routes: [
    { id: "start", path: BASE, title: "Start" },
    { id: "cases", path: BASE + "cases/", title: "The six cases" },
    { id: "weeks", path: BASE + "weeks/", title: "Twelve weeks" },
    { id: "workspace", path: BASE + "workspace/", title: "Workspace" },
    { id: "methods", path: BASE + "methods/", title: "Methods and glossary" },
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
  const lines = [`## ${PAGE.title}`, "", PAGE.description, "", `${PAGE.pilot} ${PAGE.notAdvice}`, "", `Start: https://beattheheat.asia${BASE}`, "", "### The six cases (illustrative)"];
  ORDER.forEach(id => lines.push(`- [${CASES[id].title}](https://beattheheat.asia${BASE}cases/${id}/): ${CASES[id].short}`));
  lines.push("", "### Twelve weeks (60 learning hours: 18 hours of instruction, 42 of application)");
  WEEKS.forEach(w => lines.push(`- [W${String(w.n).padStart(2, "0")} ${w.title}](https://beattheheat.asia${BASE}weeks/${w.id}/): ${w.capability}${w.gate ? ` Gate ${w.gate.slice(1)}.` : ""}`));
  lines.push("", "### Method", ...R.METHOD.conventions.map(x => `- ${x}`), "", R.METHOD.limits, "");
  return lines.join("\n");
}

module.exports = { BASE, PAGE, FIRST, MEMO, PROPOSITION, SLIDES, MISSING, forDocs, llms, CASES, ORDER, WEEKS, TRANSFER, GATES, ...R };
