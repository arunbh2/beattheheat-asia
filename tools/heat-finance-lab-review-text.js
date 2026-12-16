// The Heat Finance Lab: committee rehearsal, responsible AI, assessment, learning measures, glossary, method,
// facilitator and programme packs and the human validation pack, in words.
// Nothing here simulates approval, consent or independent review: a rehearsal is labelled a rehearsal everywhere.
"use strict";

// Eight perspectives (5.5G). `on` names the project triggers (the same ids as LOOPS and the rule functions in
// fund/heat-finance-lab/c2c-review.js) that bring a perspective's questions forward; `cells` names the inputs or
// results a question points at, so a question can cite them.
const PERSPECTIVES = [
  { id: "devbank", title: "Development bank reviewer", right: "Recommends whether public development money goes in, and on what terms.",
    questions: ["What happens without the project, and how was that tested?", "Which economic benefit is not cash, and where is it kept apart from the financial model?", "What is the smallest support that removes the barrier you name?", "Which safeguard applies, and who checks it?"],
    accepts: "A testable counterfactual, an economic analysis kept apart from cash, and an additionality note that compares smaller support.",
    followUp: "If an economic benefit appears in the cash flow, ask for the payment obligation behind it.",
    revise: "Revises a view when the counterfactual is tested in the field or a smaller support is shown to be enough.", on: ["benefit-as-income", "no-counterfactual"], cells: ["npv", "gap"] },
  { id: "lender", title: "Commercial lender", right: "Decides whether to lend, how much and against which cash.",
    questions: ["In which month does cash available for debt service fall below what is due, and under which assumption?", "Who is the borrower, and what cash do they control?", "What happens to the cover ratio if utilisation falls by a quarter?", "Which reserve or guarantee covers a shortfall, and what does it exclude?"],
    accepts: "A monthly cash timeline for the borrower, a debt schedule from the model, a stress test and signed offtake or contracts where revenue depends on them.",
    followUp: "If the lowest cover ratio is below 1, ask what changes and what deficit remains.", revise: "Revises a view when a stress test with the new design keeps cover above the level the lender sets.", on: ["debt-shortfall", "benefit-as-income"], cells: ["dscr", "service"] },
  { id: "foundation", title: "Foundation", right: "Decides whether a grant goes in, for what, and what it expects to learn.",
    questions: ["What does the grant make possible that would not happen otherwise?", "Who pays to keep it running once the grant ends?", "What will you learn, and who will use what you learn?"],
    accepts: "A named payer after the grant, a learning question with a method, and a plan for what happens if results disappoint.",
    followUp: "If operating cash turns negative after the grant ends, ask who funds the next season.", revise: "Revises a view when a payer documents a commitment after the grant period.", on: ["gap-after-grant"], cells: ["gap"] },
  { id: "municipal", title: "Municipal finance lead", right: "Decides what enters next year's budget and which line shrinks to make room.",
    questions: ["Which line in next year's budget pays the running cost, and what gets smaller?", "What is the annual obligation over the whole life of the asset?", "Who signs for maintenance, and what happens if it stops?"],
    accepts: "An annual obligation over the asset's life, a named budget line, and an operating agreement with maintenance responsibilities.",
    followUp: "If the budget line is smaller than the running cost, ask who covers the difference every year.", revise: "Revises a view when the gap is covered by a documented line or the design reduces running cost.", on: ["gap-after-grant", "free-labour"], cells: ["gap", "budget"] },
  { id: "gender", title: "Gender specialist", right: "Advises on who carries time, cost and risk, and who controls decisions and income.",
    questions: ["Whose unpaid time does the design depend on, and could they decline?", "Who proposed the design, who could reject it, and what changed after consultation?", "How is the measure broken down, where safe, and what decision follows if it worsens?"],
    accepts: "Time as hours × frequency × people, decision rights in writing, and an indicator with a disaggregation that is safe to collect.",
    followUp: "If unpaid time appears, ask for a paid or redesigned variant and compare the ledgers.", revise: "Revises a view when the people giving time have had a say and the variant is compared side by side.", on: ["free-labour", "no-indicator"], cells: ["time"] },
  { id: "advocate", title: "Affected-user advocate", right: "Asks on behalf of people who use or lose from the service. Does not give consent for them.",
    questions: ["Which real testimony is absent from this proposal?", "Who loses access if a charge is added, and what is the exemption?", "How can someone demand a correction, and who answers?"],
    accepts: "Records of real consultation with dates and methods, an exemption rule, and a grievance route with a named role.",
    followUp: "If no real testimony is recorded, mark it as absent. The rehearsal never fills it in.", revise: "Revises a view only after real people have been heard; a rehearsal cannot stand in.", on: ["fee-without-exemption", "no-testimony"], cells: ["charge"] },
  { id: "climate", title: "Climate scientist", right: "Checks whether the hazard and the measured change are described accurately.",
    questions: ["What was measured: a surface, the air people breathe, or conditions during occupied hours?", "Which years and seasons does the baseline cover?", "Does the claim depend on a threshold, and whose is it?"],
    accepts: "Measurements in the space and hours where people are, a baseline with dates and a stated method.",
    followUp: "If a health effect is claimed from surface cooling alone, ask what was measured indoors or during occupied hours.", revise: "Revises a view when measurements cover occupied hours, or the claim is narrowed to what was measured.", on: ["surface-health"], cells: ["outcome"] },
  { id: "operations", title: "Operations lead", right: "Keeps the service running: staff, repairs, supplies, power and water.",
    questions: ["Who repairs it, with what parts, and how fast?", "What is replaced, when, and is it in the model?", "What happens during a power or water interruption?"],
    accepts: "A maintenance plan with roles, replacement in the cost book, and a plan for interruptions.",
    followUp: "If replacement is absent from the cost book, ask for it and rerun.", revise: "Revises a view when maintenance is costed and someone is responsible for it.", on: ["no-replacement", "free-labour"], cells: ["opex"] }
];

// Six trigger → question → resolution loops (5.5G). Each trigger is a rule over the project document, written in
// fund/heat-finance-lab/c2c-review.js; the words here are what the rehearsal shows.
const LOOPS = [
  { id: "benefit-as-income", trigger: "A public benefit is counted as income.", question: "Who has signed a payment obligation?", resolution: ["Remove it", "Reclassify it as an economic benefit", "Document the obligation"] },
  { id: "gap-after-grant", trigger: "Operating cash is negative once the capital is spent or a grant ends.", question: "Who funds the next season?", resolution: ["Add a documented payer", "Redesign to lower running cost"] },
  { id: "debt-shortfall", trigger: "Cash available for debt service falls below what is due.", question: "In which period, and under what assumption?", resolution: ["Test a change", "Disclose the remaining deficit"] },
  { id: "free-labour", trigger: "The design depends on unpaid work.", question: "Who can decline?", resolution: ["Price it and rerun", "Redesign so it is not needed and rerun"] },
  { id: "surface-health", trigger: "A health effect is claimed from surface cooling alone.", question: "What was measured indoors or during occupied hours?", resolution: ["Qualify the claim", "Withdraw the claim"] },
  { id: "unverified", trigger: "A source is unverified, a benefit is counted twice, or a reference came from an AI tool.", question: "Where is the original, and what independent check was made?", resolution: ["Quarantine it", "Correct it", "Reject it"] }
];

// Labels kept apart everywhere a finding or a review is shown.
const REVIEW_KINDS = { self: "Self-review", simulated: "Simulated challenge (a rehearsal, not anyone's decision)", external: "Actual external feedback (recorded by the person who received it)" };

const CLINIC = {
  title: "Live investor clinic and office hours",
  steps: ["Invite two or three practitioners from different perspectives; brief them in writing on the case, the question and what is confidential.", "Each team pitches for five minutes, using the eight-slide deck.", "Practitioners ask one calculation question and one distributional question each. The facilitator keeps time.", "The team answers in writing within a week, revises the model and records what changed.", "Record conflicting opinions as 'perspective A said, perspective B said', with roles and no names or confidential details.", "Office hours: 15-minute slots booked in advance, one question per slot, notes kept by the learner."],
  brief: "Briefing for a practitioner: you are asked for your honest view from your role. Your comments go into a challenge log under your role, not your name, unless you agree otherwise. Nothing you say is a commitment from your institution."
};

// No-network AI workflow (5.5G). Templates are reviewed words; the page fills them with the learner's own redacted
// fields and shows a preview before anything is copied.
const AI = {
  intro: "AI is optional at every stage. This page sends nothing anywhere: it builds a prompt from fields you choose, shows you the text, and lets you copy it. If you paste a reply back, it is kept as untrusted text, never run, and stays out of your findings until you check it.",
  warning: "Even a redacted project can be identifiable from its place, sector and numbers. Remove or generalise anything you would not publish.",
  rules: ["Ask for input IDs, uncertainties and what evidence would show the claim is wrong.", "Ask the tool to say 'unknown' instead of inventing a source.", "Recalculate every financial claim through the workspace; agreement between two models is not verification.", "Keep unresolved statements out of verified findings."],
  templates: [
    { id: "research", title: "Research", text: "Here is a redacted summary of my project ({fields}). List the questions a reviewer would ask about the evidence for {focus}. For each, say what kind of original document would answer it. If you do not know, say 'unknown'. Do not cite sources you cannot show, and do not invent numbers." },
    { id: "critique", title: "Model critique", text: "Review only this redacted cash-flow table ({fields}). Identify each item that depends on a payment obligation, flag possible double counting and tell me what original document would resolve it. Refer to items by their input ID. Do not invent new numbers or issue an approval." },
    { id: "scenario", title: "Scenario generation", text: "Suggest three stress scenarios for this redacted model ({fields}). For each, name the input ID it changes, the direction and the evidence that would make it plausible. Do not give probabilities, and say 'unknown' where you do not know." },
    { id: "distribution", title: "Distribution review", text: "Here is a redacted description of who uses, pays for and maintains this service ({fields}). List groups who might carry time, cost or risk without a say, and the question you would ask each. Do not infer anyone's identity or characteristics." },
    { id: "counter", title: "Counterargument", text: "Argue against this redacted proposal ({fields}) as strongly as you can, using only what is in the text. For each objection, say what evidence would settle it. Do not add facts about the place." },
    { id: "memo", title: "Memo editing", text: "Edit this redacted memo section ({fields}) for clarity only. Do not add facts, figures, sources or recommendations. Mark anything you cannot verify as 'unknown'." }
  ],
  register: ["Task", "Tool and version (if known)", "Date", "Redacted input description", "Claim or cell", "Output excerpt", "Original source", "Independent check", "Reviewer role", "Review date", "Correction", "Status (accepted, rejected or unresolved)", "Reason"],
  noAi: "No-AI declaration: I did this step without an AI tool. A peer challenged the same work using the same questions, and it is graded the same way."
};

// The planted-error exercise (5.5G): a fictional memo extract with three errors. The answers are in the facilitator
// pack and revealed on the page only after an attempt.
const PLANTED = {
  title: "Find the three errors",
  setting: "A fictional cold-room proposal from a fictional cooperative. Every figure is invented for this exercise.",
  text: ["The cold room costs 2,000,000 and earns net cash of 600,000 a year, so it pays back in just over three years and keeps paying for itself after that.", "Spoilage across the district falls by 40% when farmers can store produce, as shown in a widely cited regional study.", "Funding: equity 800,000, loan 1,200,000 and a partial guarantee of 600,000, giving total sources of 2,600,000 against uses of 2,000,000, a comfortable surplus."],
  errors: [
    { id: "payback", where: 0, label: "A false payback claim", answer: "600,000 a year over 2,000,000 gives a simple payback of 3.33 years only if utilisation holds at 65% every year and nothing is replaced. At 40% utilisation the net is 250,000 and the cold room does not pay back within five years. 'Keeps paying for itself' is not shown by the model; the five-year NPV at 8% is the measure to cite." },
    { id: "reference", where: 1, label: "A missing reference", answer: "'A widely cited regional study' names no author, year, place or link, and the 40% figure cannot be checked. Quarantine the figure until the original is found and checked, or remove it." },
    { id: "guarantee", where: 2, label: "A guarantee counted as cash", answer: "A guarantee pays a lender only if the borrower defaults, up to its cover. It is not money for building. Sources are 2,000,000 against uses of 2,000,000; there is no surplus." }
  ]
};

// Assessment rubric (5.5H). Weights total 100; the check tests that.
const RUBRIC = {
  note: "This rubric evaluates learning only. It gives no project score, no certification and no view on whether a project would be funded. A reviewer supplies each judgement with reasons.",
  flags: ["Double counting", "Unverified material claims", "Omitted access effects", "Unreconciled cash"],
  flagNote: "Any of these sends the work back for revision regardless of the total.",
  levels: ["Missing", "Provisional", "Supported", "Robust"],
  rows: [
    { id: "decision", title: "Decision and baseline", weight: 10, anchors: ["No owner, alternatives or no-project path.", "A decision is stated but the alternatives or the baseline are thin.", "Owner, alternatives and a dated baseline are stated.", "As supported, and the counterfactual is testable and was challenged."] },
    { id: "evidence", title: "Evidence and verification", weight: 10, anchors: ["Claims without sources.", "Sources named but not checked.", "Material claims checked against originals; gaps marked.", "As supported, and the verification register explains every rejection."] },
    { id: "model", title: "Financial model", weight: 20, anchors: ["No model, or totals typed by hand.", "A model with errors or no stated entity and period.", "Correct NPV, cash timing and debt metrics for the paying entity.", "As supported, and every result traces to inputs, with a reconciled treasury."] },
    { id: "economic", title: "Economic or cost-effectiveness case", weight: 10, anchors: ["Economic benefits mixed with cash or absent.", "Benefits listed without units or a counterfactual.", "Economic benefits kept apart, in units, against the counterfactual.", "As supported, with a cost-effectiveness measure and its limits stated."] },
    { id: "risk", title: "Risk and stress", weight: 10, anchors: ["No risks or stress tests.", "A risk list without owners or tests.", "Owners, controls, single and compound tests.", "As supported, with a reverse stress test and a stop condition."] },
    { id: "capital", title: "Capital and additionality", weight: 10, anchors: ["Funding named without fit.", "Sources and uses incomplete or a guarantee counted as cash.", "Reconciled sources and uses and a comparison of options.", "As supported, with an additionality note that tests smaller support."] },
    { id: "inclusion", title: "Inclusion and decision rights", weight: 10, anchors: ["No account of who carries cost or time.", "Groups named without measures or rights.", "Time, cost and decision rights shown by group, with an indicator.", "As supported, with a correction route and real testimony recorded."] },
    { id: "implementation", title: "Implementation and maintenance", weight: 10, anchors: ["No delivery or maintenance plan.", "A plan without roles or costs.", "Roles, schedule and maintenance costed.", "As supported, with replacement and interruption plans."] },
    { id: "defence", title: "Defence and revision", weight: 10, anchors: ["No response to challenge.", "Answers without changes.", "Written answers and model revisions.", "As supported, with dissent recorded and what changed explained."] }
  ]
};

// Learning measures (5.5H): pre and parallel post problems, a transfer exercise, a 30/90 follow-up.
const MEASURES = {
  pre: { title: "Before the course: an unfamiliar problem", text: "A fictional town can buy shaded seating for 40 bus stops for 600,000. The transport department says the seating needs 50,000 a year for cleaning and repairs, and the advertising contract that might pay for it has not been signed.", questions: ["Who decides, and between what?", "What is the annual gap if the advertising contract is not signed?", "Who carries the cost if no one maintains the seating?", "What evidence would let you proceed?"] },
  post: { title: "After the course: a parallel problem", text: "A fictional district can install shaded drinking water points at 30 work sites for 450,000. Running cost is 40,000 a year; a contractors' association has offered to pay 25,000 a year but has not signed.", questions: ["Who decides, and between what?", "What is the annual gap with and without the association's payment?", "Whose time or cost is invisible in this description?", "What evidence would let you proceed?"] },
  transfer: "Apply the same four questions to a project in another sector (energy, mobility, agriculture, housing or water). Say what carries over and what needs fresh evidence.",
  followUp: { days: [30, 90], questions: ["Did you use the note or the model for a real decision? (yes, no, not yet)", "Which model error did you correct after the course?", "Which decision changed, and why?", "Which condition from the committee has been resolved?"], note: "Responses are voluntary. Answer privately or on the anonymous printable form. Funding received later is not attributed to the course without evidence." },
  track: ["Model errors corrected", "Decisions changed", "Conditions resolved", "Genuine use of the note", "Completion"]
};

const GLOSSARY = [
  { id: "baseline", term: "Baseline", def: "What is happening now, measured with a date and a method." },
  { id: "counterfactual", term: "Counterfactual", def: "What would happen without the project over the same years. A project is credited only with the difference." },
  { id: "cash-flow", term: "Cash flow", def: "Money received minus money paid by one entity in one period. Value that is not cash, such as time saved, is shown apart." },
  { id: "gap", term: "Annual operating gap", def: "Running cost minus the budget line or receipts that pay it, for one year. A project can be fully funded to build and still have one." },
  { id: "discount-rate", term: "Discount rate", def: "The rate used to bring future money to today's value. The exercises use 8% real, an illustrative rate, not a recommendation." },
  { id: "npv", term: "Net present value (NPV)", def: "The sum of each period's cash after dividing by (1 + rate) raised to the period. It is about the entity and rate stated; it says nothing about social worth on its own." },
  { id: "irr", term: "Internal rate of return (IRR)", def: "The discount rate at which NPV is zero. Some cash flows have none or more than one, and the workspace says so." },
  { id: "payback", term: "Payback", def: "The number of years until cumulative cash turns positive. It leaves out what happens afterwards and the timing of money." },
  { id: "cfads", term: "Cash available for debt service", def: "The cash a borrower has, in a period, to pay interest and principal." },
  { id: "dscr", term: "Debt service cover ratio (DSCR)", def: "Cash available for debt service divided by interest and principal due in that period. Not applicable when nothing is due." },
  { id: "bcr", term: "Benefit-cost ratio", def: "Present value of benefits divided by present value of costs, both in the same units and from the same point of view." },
  { id: "sources-uses", term: "Sources and uses", def: "What money is spent on (uses) and where it comes from (sources). A guarantee is not a source; a reserve is a use." },
  { id: "guarantee", term: "Guarantee", def: "A promise to cover a lender's loss, up to a cap, if a trigger occurs. It funds nothing upfront." },
  { id: "additionality", term: "Additionality", def: "Whether support changes what happens, compared with what would happen without it." },
  { id: "transfer", term: "Transfer", def: "A payment from one party to another inside the project, such as a fee from tenants to an owner. It moves money between ledgers and cancels in the consolidated view." },
  { id: "unpaid-time", term: "Unpaid time", def: "Hours given without pay, counted as hours × frequency × people. A burden even when no wage is agreed." },
  { id: "basis-risk", term: "Basis risk", def: "The chance that a trigger and real harm do not match: harm without a payout, or a payout without harm." },
  { id: "stress-test", term: "Stress test", def: "A test of what happens if an assumption is wrong. It is not a forecast and says nothing about likelihood." },
  { id: "reverse-stress", term: "Reverse stress test", def: "Finding the value of an input at which a condition you care about first breaks." },
  { id: "real-nominal", term: "Real and nominal", def: "Real figures are at constant prices; nominal figures include inflation. (1 + nominal) = (1 + real) × (1 + inflation)." }
];

// Method: conventions and where each was checked. Sources are staged in data/inbox/2026-12-climate-to-capital/ (the batch keeps its first name) and a
// reference shows as checked only when the source check found its terms (tools/build-heat-finance-lab.js).
const METHOD = {
  conventions: [
    "Fixtures: five equal annual periods plus year zero, year-end receipts and payments, constant illustrative prices, an 8% real discount rate, no taxes, residual values, inflation or working capital, and no flows beyond those stated.",
    "All fixture amounts are in rupees, stored as full rupees and shown with Indian grouping (lakh, crore) or international grouping without changing stored values.",
    "NPV signs refer to incremental pre-finance cash at the stated entity before budget allocations. A negative public net cash flow describes expenditure and implies no judgement of social worth.",
    "A blank input is unknown, never zero. A result that cannot be computed says why: unavailable, not applicable, ambiguous or impossible.",
    "IRR is searched over -99% to 1,000% a period; more than one root is reported as ambiguous with every root found.",
    "Debt: equal principal or level payment, a stated grace period (with or without capitalised interest), a balloon and the outstanding balance at the horizon.",
    "Rates: (1 + nominal) = (1 + real) × (1 + inflation); an effective annual rate becomes a monthly rate as (1 + r)^(1/12) − 1; a contractual APR is divided by twelve. Mixed bases are refused.",
    "Transfers are recorded in pairs and cancel in the consolidated view. A grant or budget never changes pre-finance project metrics. A guarantee is cover, outside cash totals. A reserve is a use.",
    "Unpaid time is hours × frequency × people. The cash to pay for the work and the time given are shown side by side and never added."
  ],
  sources: [
    { id: "c2c-adb-economic", title: "Guidelines for the Economic Analysis of Projects", publisher: "Asian Development Bank", year: "2017", use: "Separating financial and economic analysis, and comparing the situation with and without the project." },
    { id: "c2c-oecd-blended", title: "OECD DAC Blended Finance Guidance 2025", publisher: "OECD", year: "2025", use: "Additionality, minimum concessionality and the questions asked of blended support." }
  ],
  limits: "Educational pilot. The conventions are teaching choices, read against the sources listed; no institution has reviewed or endorsed this model or the illustrative rates. Real decisions need local financial, tax, legal, safeguarding and technical review."
};

// Facilitator pack (5.5H).
const FACILITATOR = {
  permissions: ["Written permission from the project owner to use the project in a cohort", "What may be shared with the cohort, and what stays with the team", "What may be shared with invited practitioners", "Whether the project may be named in any output", "How long materials are kept, and who deletes them", "A synthetic alternative for any learner who cannot use a live project"],
  groups: "An example arrangement: 20–30 learners in groups of four to six, mixing sectors and roles; the materials work for other sizes. Every participant keeps one project, even when a case is discussed jointly. Rotate the roles of chair, modeller, advocate and note-taker each week.",
  coaching: { sessions: 4, minutes: 15, note: "Four 15-minute sessions per learner mean 20–30 coach-hours for 20–30 learners, before preparation. Stagger slots across the week after each gate. Coaching replaces the independent review activity in that week's application time, so no time is added.", slots: ["Gate 1 (week 3)", "Gate 2 (week 6)", "Gate 3 (week 9)", "Gate 4 follow-up (after week 12)"] },
  calendar: "Four months: weeks 1–3 in month one, 4–6 in month two, 7–9 in month three, 10–12 in month four, with a gap week after each block for preparation, site work and feedback. Edit the dates for your cohort.",
  accessibility: ["Materials as plain HTML, printable and readable by screen readers", "Captions or transcripts for any recorded session", "A choice of online or in-person for each in-person week where possible", "Extra time for gates on request, with no reason required", "Quiet space and breaks in person"],
  clinicScript: ["0–5 min: the facilitator states the question and the confidentiality rule.", "5–10 min: the team pitches.", "10–25 min: each practitioner asks one calculation and one distributional question.", "25–30 min: the team summarises what it will change; the facilitator records conflicting views by role."],
  coachingPrompts: ["What decision are you making, in one sentence?", "Which number would you defend first, and where does it come from?", "Whose time or cost is missing from your model?", "What would make you stop?", "What will you do in the next 90 days?"],
  offline: "Every lesson, case brief, worksheet and the workbook template download as files that work without internet. Week 6 can be run from the downloaded pack alone.",
  feedback: ["What was most useful this week?", "What was unclear?", "What would you change?", "Anything else (optional)?"]
};

// Programme design pack (5.5H). Rates are left blank (null) where a quote is required; the page sums only rows with
// both a quantity and a rate, and says how many rows are incomplete. No figure here is a price.
const PROGRAMME = {
  concept: ["Purpose: to help people who design, assess, finance and implement climate projects take a project from an observed problem to a financing proposition they can defend.", "Who, as one example arrangement: 20–30 people from NGOs, government, finance, investment, research and policy, in groups of four to six. Smaller groups, larger groups and people working alone can use the same materials.", "How: twelve teaching weeks over four months, 60 learning hours (18 hours of instruction and 42 of application), four gates with one-to-one review, a live investor clinic and a final presentation.", "What participants leave with: an editable model, a one-page proposition, an investment memo, an eight-slide pitch, a risk register and a delivery plan for their own project.", "What it does not do: it does not raise money, certify anyone or judge whether a project will be funded."],
  matrix: [
    { need: "First-principles finance for non-specialists", feature: "Three views in every lesson; glossary in context" },
    { need: "Practice on realistic cases", feature: "Six illustrative cases with editable models" },
    { need: "Own project throughout", feature: "Clean project, single evolving memo, exports" },
    { need: "Practitioner challenge", feature: "Committee rehearsal, live clinic, office hours" },
    { need: "Inclusion and decision rights", feature: "Time ledger, decision-rights map, indicators" },
    { need: "Responsible AI use", feature: "No-network prompt builder, verification register, planted-error exercise" },
    { need: "Assessment of learning", feature: "Rubric, pre and post problems, 30/90 follow-up" }
  ],
  tools: [
    { tool: "This learning environment", licence: "Site content CC BY 4.0; code in the repository", cost: "No cost", substitute: "Downloaded HTML and files" },
    { tool: "Spreadsheet software", licence: "Varies", cost: "Host's existing licence or no cost", substitute: "LibreOffice Calc (no cost)" },
    { tool: "Video calls", licence: "Varies", cost: "Host's existing licence", substitute: "Any no-cost video call tool the host approves" },
    { tool: "AI tools (optional)", licence: "Varies", cost: "Optional; none required", substitute: "No-AI peer challenge with identical grading" }
  ],
  roles: [
    { role: "Programme lead", experience: "Has designed and run professional learning programmes; can manage a cohort and its partners." },
    { role: "Finance faculty", experience: "Has built and reviewed project financial models and debt schedules." },
    { role: "Climate and sector faculty", experience: "Has worked on climate adaptation or mitigation projects in the region." },
    { role: "Gender and inclusion faculty", experience: "Has applied gender and inclusion analysis to infrastructure or services." },
    { role: "Coaches", experience: "Can give structured one-to-one feedback on a model and memo." },
    { role: "Invited practitioners", experience: "Current or recent roles in lending, public finance, foundations or operations." }
  ],
  budgetNote: "An illustrative planning resource: an editable delivery budget in US dollars for one example cohort. Rates are blank where a quote is needed. Unknown costs stay incomplete. This budget is for delivering the programme; it is separate from any learner's climate project.",
  budget: [
    { id: "design", line: "Programme design and adaptation", unit: "days", qty: 20, rate: null, quote: true, payer: "delivery" },
    { id: "faculty", line: "Faculty sessions", unit: "sessions", qty: 36, rate: null, quote: true, payer: "delivery" },
    { id: "inperson", line: "In-person delivery (venue, refreshments)", unit: "days", qty: 4, rate: null, quote: true, payer: "host" },
    { id: "clinics", line: "Investor clinics (practitioner time)", unit: "half-days", qty: 2, rate: null, quote: true, payer: "delivery" },
    { id: "mentoring", line: "One-to-one coaching", unit: "coach-hours", qty: 30, rate: null, quote: true, payer: "delivery" },
    { id: "platform", line: "Platform", unit: "cohort", qty: 1, rate: 0, quote: false, payer: "delivery", note: "This environment has no cost." },
    { id: "materials", line: "Printed materials", unit: "participants", qty: 30, rate: null, quote: true, payer: "host" },
    { id: "mel", line: "Monitoring, evaluation, learning and accountability", unit: "days", qty: 10, rate: null, quote: true, payer: "delivery" },
    { id: "access", line: "Accessibility (captions, interpretation, accommodations)", unit: "lump sum", qty: 1, rate: null, quote: true, payer: "delivery" },
    { id: "travel-local", line: "Travel: local cohort", unit: "participant-trips", qty: 120, rate: null, quote: true, payer: "delivery", cohort: "local" },
    { id: "travel-away", line: "Travel: travelling cohort (fares and lodging)", unit: "participant-trips", qty: 120, rate: null, quote: true, payer: "delivery", cohort: "travelling" },
    { id: "overhead", line: "Overhead", unit: "lump sum", qty: 1, rate: null, quote: true, payer: "delivery" }
  ],
  participants: 30
};

// Human validation pack (5.5H). Status is recorded as it is; nothing here claims a review took place.
const VALIDATION = {
  status: "Pending: no independent professional review has taken place. The programme is an educational pilot.",
  roles: ["Municipal practitioner", "Financial modeller", "Gender specialist", "Facilitator", "Professional from another sector"],
  tasks: ["Find the first shortfall in the market case and say when it happens.", "Explain the difference between a social return and a cash return using one case.", "Identify a cost that is invisible in the first version of a case.", "Change the decision in one case and explain what changed it.", "Apply the method to a project in your own sector without hints, and say what carries over."],
  finance: "A separate finance reviewer reconciles all six workbooks against the web results and the independent benchmark, and records discrepancies.",
  domain: "A domain practitioner challenges each full case: is the setting plausible, is anything misleading, what is missing?",
  record: ["Role", "Date", "Task", "Finding", "Change made", "Status (open, resolved, not accepted with reason)"]
};

module.exports = { PERSPECTIVES, LOOPS, REVIEW_KINDS, CLINIC, AI, PLANTED, RUBRIC, MEASURES, GLOSSARY, METHOD, FACILITATOR, PROGRAMME, VALIDATION };
