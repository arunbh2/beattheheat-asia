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
  editorial: "Common Shade's editorial reading of the cited claim, not a finding of the source.",
  build: "Built from data/heat-economy/flows.json. Each record cites a claim confirmed by a research batch's gate, or a staged source whose quoted words the source check found; a record whose evidence has not passed is held back."
};
