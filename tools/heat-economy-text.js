// Common Shade: the words "Where heat's costs land" (/heat-economy/where-costs-land/) shares with llms-full.txt, so they
// never differ. Counts are never typed here: they come from data/heat-economy/flows.json through tools/heat-economy.js.
"use strict";
module.exports = {
  title: "Where heat's costs land",
  short: "Where costs land",
  lede: "Heat's costs fall on bodies, hours, household budgets, care work and public budgets, often far from where the heat was felt. This page follows them, one checked statement at a time.",
  question: "Why does protection that can cost less than the harm it prevents still not reach the people who need it?",
  how: "Each record below rests on one claim the site's source check has already confirmed. Common Shade reads each one for three things: where the cost first falls, where it ends up, and whether anyone counts it. Those readings are editorial and labelled as such. Every figure keeps the frame its source gives (what it measures, the year, the scope and the method), and no figure is added to another: they come from different methods, years and places.",
  limits: [
    "Adaptation reduces harm; it does not remove it. Some heat is beyond what any protection makes safe for outdoor work, and those losses remain.",
    "How much heat the future holds depends on cutting emissions. Cooling that adds to peak demand and emissions can raise the heat it protects from.",
    "A blank here is a gap in the records Common Shade has checked, not proof that a cost does not exist."
  ],
  diagram: { h: "From where a cost first falls, through the economy, to where it ends up", note: "Lines join who a cost first falls on, the part of the economy it travels through, and who ends up carrying it. A thicker line means more checked records, not a larger cost. 'Not stated' means the source does not say who ends up carrying it.", table: "The same diagram as a list" },
  visibility: { h: "Counted, or not counted", lede: "Costs that no one counts rarely get a budget. Each record is read for whether a public budget or programme counts it, whether only a study describes it, or whether it falls outside records and protection altogether." },
  channels: { h: "By part of the economy", none: "No checked record yet for these parts of the economy:", noneNote: "They are in the model and in the research plan; a blank describes the records, not the economy." },
  lands: { h: "Where costs end up", lede: "Grouped by who ends up carrying the cost, as Common Shade reads each record." },
  record: { first: "First falls on", lands: "Ends up with", unstated: "Not stated in the source", reading: "Common Shade's reading", figures: "Figures, in the source's own frame", source: "Source", method: "Kind of evidence" },
  figureCols: ["Figure", "What it measures", "When", "Scope", "Method"],
  next: { h: "Where this goes next", items: ["Who decides, acts, pays, keeps it running and benefits, for every protection on the site, and where those roles do not line up.", "Protections whose running costs no one is named to pay.", "Tools for a worker organisation, a city, an employer and a funder to work through their own figures."] },
  ledger: {
    title: "Who keeps it running", h1: "Who keeps <br>heat protection running.",
    lede: "Protection that works on paper fails when no one pays to keep it going. For each kind of protection: who decides, who acts, who pays to build it, who pays to keep it running, who maintains it and who benefits, and where those roles do not line up.",
    how: "Each row is Common Shade's reading of the evidence beside it: flows from Where heat's costs land, claims confirmed by the site's source check, and Living Knowledge records. An empty role means no one is named for it in the sources read, which describes the records, not the place. The role text on each solution and practice page stays where it is; this view compares across them.",
    orphans: { h: "Running costs no one is named to pay", lede: "Protections whose recurring costs have no named payer, or only a partial one, in the sources read." },
    split: { h: "Where the payer and the beneficiary differ", lede: "Cases where the person who pays, or who could change the arrangement, is not the person who benefits, and no instrument that shares the cost was found in the sources read." },
    unpaid: { h: "Harm that triggers no payment", lede: "Costs the sources describe falling on workers, households and carers that no scheme, budget or employer named in those sources covers." },
    table: "The ledger", none: "None named", evidence: "Evidence", reading: "Common Shade's reading",
    solutions: "Every protection in the solutions library also carries its own who acts, who pays and upkeep notes, and every Living Knowledge practice its own decides, pays, maintains and benefits."
  },
  tools: {
    title: "Work it through", h1: "Work it through: <br>your own figures.",
    lede: "Five ways to put your own figures beside the questions on these pages: what rest costs and who carries it, a household's hot season, what a heat plan costs to run, the costs an employer already carries, and the routes money can take.",
    how: "Each tool works only on the figures you type, in whatever currency you use; none holds a default figure, converts money or recommends an arrangement. Your entries stay in this browser and are sent nowhere. Without JavaScript, the forms print as a worksheet.",
    limits: "The tools add up the figures you enter; they predict nothing about heat, health or earnings, and a sum here is not an estimate of anyone's real costs.",
    rest: { h: "What rest costs, and who carries it", lede: "For a worker paid by the day or by output: how much of the day goes to rest, and who carries that cost when rest is unpaid, counted as paid time, or covered by a higher piece rate.",
      f: [["pay", "Pay for a full day of work"], ["hours", "Hours worked in a day"], ["rest", "Minutes of rest in each hour"], ["days", "Hot days in the season (optional)"]] },
    household: { h: "A household's hot season", lede: "Add up what a hot season costs one household, month by month: cooling, water, health, borrowing and the earnings lost on days too hot to work.",
      f: [["months", "Months the hot season lasts"], ["cooling", "Extra spent on cooling each month (electricity, fans, ice)"], ["water", "Water bought each month"], ["health", "Health costs each month"], ["borrowing", "Interest or fees on money borrowed each month"], ["daysLost", "Days of work lost each month"], ["dayPay", "Earnings for one day of work"], ["income", "Household income each month (optional)"]] },
    plan: { h: "What a heat plan costs to run", lede: "List each measure with its one-time cost, its yearly running cost and who pays each year. Yearly costs with no payer named are flagged: they are where protection lapses.",
      cols: [["measure", "Measure"], ["once", "One-time cost"], ["yearly", "Yearly running cost"], ["payer", "Who pays each year"]] },
    employer: { h: "The employer's ledger", lede: "The costs of heat a workplace already carries, set beside the costs of the measures being weighed, from your own figures.",
      f: [["absenceDays", "Days of absence linked to heat in a year"], ["absenceCost", "Cost of one day of absence"], ["leavers", "Workers who leave because of heat, in a year"], ["replaceCost", "Cost of replacing one worker"], ["defects", "Defects and rework linked to heat, in a year"], ["overtime", "Overtime to catch up after hot days, in a year"], ["measuresOnce", "Measures: one-time cost"], ["measuresYearly", "Measures: yearly running cost"]] },
    routes: { h: "Ways to pay", lede: "The routes money can take to pay for protection, each with what it needs, who carries the risk if it falls short, and an example from the checked records where one exists. Common Shade's summary of the routes; there is no fit score.",
      cols: ["Route", "What it needs", "Who carries the risk if it falls short", "When money arrives", "Checked example on this site"] },
    labels: { arr_unpaid: "Unpaid: pay falls with time not worked", arr_paid: "Counted as paid time", arr_rate: "Piece rate raised to keep daily pay whole",
      restEmpty: "Enter pay, hours worked and minutes of rest an hour to see who carries the cost.", restNote: "Per day, in the currency you entered. A comparison of arrangements, not a recommendation.",
      houseEmpty: "Enter how many months the hot season lasts, then any costs you know.", houseNote: "Your own figures, added up. Illustrative: it predicts nothing and stores nothing beyond this browser.",
      planEmpty: "Add a measure, its one-time cost, its yearly running cost and who pays.", empEmpty: "Enter the costs of heat you already carry, and the costs of the measures you are weighing.",
      empNote: "Your own figures side by side. No return is calculated, and costs workers carry outside the workplace are not counted here." },
    clear: "Clear", print: "Print this page", addrow: "Add a measure"
  },
  here: { h: "Where heat's costs land here", lede: "Checked records of where heat's costs fall in this place: on work and earnings, health and care, household budgets, public budgets and more.",
    summary: "Records by part of the economy", none: "No checked record for this place yet; the records describe what has been found, not the place.",
    note: "Each record links to its source on Where heat's costs land; where a cost lands is Common Shade's reading." },
  editorial: "Common Shade's editorial reading of the cited claim, not a finding of the source.",
  build: "Built from data/heat-economy/flows.json. Each record cites a claim confirmed by a research batch's gate, or a staged source whose quoted words the source check found; a record whose evidence has not passed is held back."
};
