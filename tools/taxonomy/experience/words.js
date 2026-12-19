// Words for the four taxonomy experiences (Phase 6.0, Prompt 05). One module holds the copy every preview page reads,
// so a page and any later text twin never differ. Plain language; the site's voice rules apply (no should or must, no
// em dashes, no blame words, nothing ranked). Code and words only: no concept, record or finding is stored here.
"use strict";

const COPY = {
  title: "A shared language for heat",
  question: "How does a hot market stall connect to a city budget?",
  intro: "Explore how extreme heat affects people, what can protect them, who makes it possible and what the evidence tells us.",
  doors: [
    { id: "explore", label: "Explore the connections", say: "Start with a person, a place, a hazard, a way to protect people, an institution, a kind of money or an outcome, and move one connection at a time." },
    { id: "classify", label: "Classify a project", say: "Describe a project in your own words or by choosing terms. Suggestions show the exact words that triggered them, and nothing leaves this browser." },
    { id: "invest", label: "Examine a heat investment", say: "Ten questions on whether an investment protects people from heat, with India's Climate Finance Taxonomy read beside it. No eligibility verdict, rating or certification." },
    { id: "gaps", label: "Find gaps in the evidence", say: "Set two ways of looking side by side and see where records are, where none were located and where nothing has been assessed yet." }
  ]
};

// The sixteen facets in plain words. Never shown all at once: seven are ways in, the rest wait under "More ways in".
const FACETS = {
  T01: { name: "Kinds of heat", ask: "What kind of heat is it?" },
  T02: { name: "How heat is measured", ask: "How is the heat measured?" },
  T03: { name: "Places where people meet heat", ask: "Where are people exposed?" },
  T04: { name: "People and circumstances", ask: "Who is exposed?" },
  T05: { name: "What makes heat harder to bear", ask: "What makes some people more at risk?" },
  T06: { name: "What heat costs people", ask: "What is lost or harmed?" },
  T07: { name: "Systems heat runs through", ask: "Which systems carry the effects?" },
  T08: { name: "Ways to reduce harm", ask: "How does the protection work?" },
  T09: { name: "Kinds of action", ask: "What is done?" },
  T10: { name: "When action happens", ask: "When does it happen?" },
  T11: { name: "Who decides, pays and acts", ask: "Who makes it possible?" },
  T12: { name: "Money and how it moves", ask: "How is it paid for?" },
  T13: { name: "How we know", ask: "How was it studied?" },
  T14: { name: "Results to look for", ask: "What would change for people?" },
  T15: { name: "How far along it is", ask: "How mature is it?" },
  T16: { name: "Place and conditions", ask: "In what conditions?" }
};
const START = [
  { id: "T04", label: "A person or group" },
  { id: "T03", label: "A place" },
  { id: "T01", label: "A kind of heat" },
  { id: "T09", label: "A way to protect people" },
  { id: "T11", label: "An institution" },
  { id: "T12", label: "A way to pay" },
  { id: "T14", label: "An outcome" }
];

// The eleven questions, in reading order. The first two open; the rest wait behind "More about this".
const QUESTIONS = [
  { id: "what", q: "What is it?" },
  { id: "how", q: "How does it work?" },
  { id: "problem", q: "What problem does it address?" },
  { id: "who", q: "Who could benefit?" },
  { id: "conditions", q: "What conditions are necessary?" },
  { id: "resources", q: "What resources does it depend on?" },
  { id: "evidence", q: "What evidence supports it?" },
  { id: "limits", q: "What might limit its effectiveness?" },
  { id: "side", q: "What unintended consequences are possible?" },
  { id: "unknown", q: "What remains unknown?" },
  { id: "change", q: "What would change our understanding?" }
];
const EMPTY = "Not yet documented in the content reviewed so far.";
// Release view (05B, D-0045): how much has been reviewed, and why an empty answer is unknown rather than none
const UNREVIEWED = (records, statements) => `Reviewed so far: 0 of ${records} records have reviewed tags, and 0 of ${statements} draft evidence statements have been reviewed. Where this view shows nothing, the answer is unknown, not none: it does not mean that no project, place or intervention involves this.`;

// The six states a cell or a record can be in. Missing Common Shade data is never a gap in the world.
const STATES = {
  found: { label: "Records found", say: "Records in the collection carry both terms." },
  none: { label: "No relevant records found", say: "The records that were assessed hold no record with both terms. This describes the collection, not the world." },
  unassessed: { label: "Not yet assessed", say: "Records exist but have not been read against these terms, or their tags await review." },
  partial: { label: "Incomplete research coverage", say: "Only part of the collections that could hold such records has been read." },
  thin: { label: "Insufficient evidence", say: "Records exist, but none carries a study that measured a result." },
  absent: { label: "Documented absence", say: "A source states that this does not exist or was looked for and not found." },
  na: { label: "Not applicable", say: "The two terms cannot meet, as the vocabulary defines them." }
};

const MODES = {
  release: { label: "Release-equivalent preview", say: "Approved content only. Where content is still a draft, the page says it is not yet documented. Nothing here is published." },
  dev: { label: "Development preview with synthetic examples", say: "Every record, statement and mapping on these pages is fictional, made to exercise the design. None is evidence and none describes a real place, project or person." }
};

module.exports = { COPY, FACETS, START, QUESTIONS, EMPTY, UNREVIEWED, STATES, MODES };
