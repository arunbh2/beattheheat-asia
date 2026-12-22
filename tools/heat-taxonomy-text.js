// Words for the heat taxonomy's working edition (/evidence/heat-taxonomy/), shared by the pages (tools/build-heat-taxonomy.js),
// the compact entries on other pages and llms-full.txt, so they never differ. Counts are passed in from the release snapshot,
// never typed here. The site's voice rules apply: no should or must, no em dashes, no blame words, nothing ranked.
"use strict";

const BASE = "/evidence/heat-taxonomy/";
// the one name, used everywhere the vocabulary is named (pages, menu, breadcrumbs, search, share, metadata, llms files);
// the site's voice uses "-" where the owner's brief wrote a long dash
const NAME = { short: "Heat Taxonomy", subtitle: "A shared language for heat", full: "Heat Taxonomy - A shared language for heat" };
const TITLE = NAME.short;
const OPENING = [
  "A municipal officer calls it shade. A public health practitioner calls it exposure reduction. A development bank calls it an adaptation investment. A street vendor might simply call it the difference between working and losing a day's income.",
  "All four may be describing the same intervention.",
  "The Heat Taxonomy brings these perspectives together, helping people working across disciplines, institutions and geographies describe, compare and connect their work on extreme heat."
];
const CLOSING = "The Heat Taxonomy is a working resource. It will evolve as new evidence, practical experience and perspectives become available. We welcome corrections, suggestions and examples from practice.";
const QUESTION = "How does a hot market stall connect to a city budget?";
const INTRO = "Explore how heat affects people, compare ways to protect them and identify what you still need to know about a project.";
const HOME = { h: NAME.full, say: "How do researchers, communities, governments and investors describe the same heat problem? Explore a shared vocabulary for understanding risks, responses and investment.", cta: "Explore the Heat Taxonomy" };
const DESC = "Heat Taxonomy, a shared language for heat: Common Shade's working vocabulary of terms for heat, people, places, protection, money and results, with definitions, connections, four tools and open downloads.";

const ROUTES = [
  { id: "explore", path: "explore/", label: "Explore the connections", say: "Start with a person, a place, a kind of heat, a way to protect people, an institution, a way to pay or an outcome, and move one connection at a time." },
  { id: "classify", path: "classify/", label: "Classify a project", say: "Describe a project in your own words or choose terms field by field. Suggestions show the words that triggered them, and nothing leaves this browser." },
  { id: "invest", path: "invest/", label: "Check a heat investment", say: "Ten questions on whether an investment protects people from heat, as a checklist you fill in yourself. No tier, rating, advice or eligibility finding." },
  { id: "gaps", path: "gaps/", label: "Name what you still need to know", say: "Write one evidence question about a population, a setting, a measure and an outcome, then print or save it with the evidence it needs and the next measurement." }
];

const RELATIONS = [
  ["Broader", "A wider idea this term sits inside. Use it to move up."],
  ["Narrower", "A more specific idea inside this term. Use it to move down."],
  ["Related", "Worth reading alongside. A related term is a way to move around the vocabulary, not a cause and not a finding."]
];
const NO_MATCH = "No match means the vocabulary has no term for those words yet. It is different from no evidence.";
const NOT_EVIDENCE = "Broader, narrower and related terms help you move around the vocabulary. They are not evidence that one thing causes or changes another.";
const UNKNOWN = "Where a page shows no classified record, finding or reading of a framework for a term, the answer is unknown, not none: it has not been reviewed yet.";
const NOT_ADVICE = "A self-assessment from your own answers. Not advice, not a rating, not a tier, not an eligibility or suitability finding and not a certification.";

// the working edition label and what it explains; n holds the snapshot's own counts
function edition(rel, n) {
  return {
    label: rel.label,
    summary: `${rel.label} ${rel.version}, published ${rel.releaseDate}.`,
    scope: `${n.concepts} terms in ${n.facets} facets, with ${n.hierarchy} broader links and ${n.related} related pairs. Each term has a definition, what it includes and leaves out, an example and a near miss.`,
    notYet: n.assignments || n.assertions
      ? `In this edition: ${n.assignments} record classification${n.assignments === 1 ? "" : "s"} and ${n.assertions} evidence statement${n.assertions === 1 ? "" : "s"}, each resting on a recorded owner decision. A classification says what a record describes; it is not evidence of delivery or effectiveness. Not in this edition yet: readings of external frameworks such as India's Climate Finance Taxonomy, and matches to other vocabularies; those tables are published empty, with their schemas, so tools can rely on their shape.`
      : `Not in this edition: records tagged with terms, findings linked to terms, and readings of external frameworks such as India's Climate Finance Taxonomy. Their tables are published empty, with their schemas, so tools can rely on their shape.`,
    method: `Each term is written from pages and sources Common Shade had already checked, and its sources are listed on its page. A term appears here only once it carries a recorded approval that matches its current words; a term whose words change waits until it is approved again. Names in other scripts wait until a speaker confirms them.`,
    english: "Labels are in English in this edition.",
    licence: rel.licence + ".",
    rights: rel.rights,
    cite: rel.cite,
    contentVersion: rel.contentVersion,
    corrections: "Something wrong or missing? The corrections page says how to tell us, and every correction is listed there."
  };
}

function md(SITE, rel, n) {
  if (!rel) return "";
  const e = edition(rel, n);
  return `\n## ${NAME.full} (${rel.label.toLowerCase()})\n\n${SITE}${BASE}\n\n${OPENING.join(" ")}\n\n${WHY.h}: ${WHY.say.join(" ")}\n\n${ENABLES.h}: ${ENABLES.items(n).map(([k, v]) => `${k}. ${v}`).join(" ")} ${ENABLES.limit}\n\n${CLOSING}\n\n${e.summary} ${e.scope}\n\n${e.notYet} ${UNKNOWN}\n\n${e.method} ${e.english}\n\n` +
    ROUTES.map(r => `- ${r.label} (${SITE}${BASE}${r.path}): ${r.say}`).join("\n") +
    `\n- ${CONNECT.title} (${SITE}${BASE}connections/): ${CONNECT.desc} Files: ${CONNECT.files.map(f => SITE + BASE + "connections/" + f[0]).join(", ")}.` +
    `\n- ${ASSERT.indexTitle} (${SITE}${BASE}assertion/): ${ASSERT.indexSay}\n- One page per term: ${SITE}${BASE}concept/<id>/\n- Downloads (CSV, JSON, JSON-LD, SKOS Turtle, XLSX, README, citation, version history and a SHA-256 manifest): ${SITE}${BASE}downloads/\n\n` +
    `How terms connect, in plain words: ${RELATIONS.map(([k, v]) => `${k}: ${v}`).join(" ")}\n\n${NO_MATCH}\n\nCite as: ${e.cite}\n\n${e.licence} ${e.rights}\n`;
}

// how records connect to terms (/evidence/heat-taxonomy/connections/)
const CONNECT = {
  title: "How records connect to terms",
  desc: "Which Common Shade records the heat taxonomy classifies, the four kinds of connection kept apart, the typed predicates and the open files behind them.",
  lede: "A term is useful when it leads to the records it describes and back. This page shows how far that goes in this edition, and keeps four kinds of connection apart so a reading link is never mistaken for evidence.",
  kindsH: "Four kinds of connection",
  kinds: [
    ["navigation", "Reading links", "Links between pages, such as \"Where to go next\". They help a reader move on; they are never evidence and are never counted here."],
    ["assignment", "Record classifications", "A recorded decision that a record describes something a term names, resting on the record's own words. It does not report delivery, effectiveness or measured outcomes."],
    ["assertion", "Evidence statements", "A typed statement between two ends, resting on checked sources, with its kind of evidence, certainty and limitation."],
    ["mapping", "External mappings", "A match to a term in another published vocabulary, each with its justification."]],
  navCount: "Not counted",
  count: (t, r) => `${t} classification${t === 1 ? "" : "s"} on ${r} record${r === 1 ? "" : "s"}`,
  none: (k, what) => k ? `${k} ${k === 1 ? what.replace(/s$/, "") : what}` : `None yet: no ${what} have been reviewed`,
  stH: "Evidence statements in this edition",
  ask: ["What was studied?", "Who was responsible?", "What was measured?", "What do we still need to verify?"],
  notStudy: "Nothing was studied: this records one dated event.",
  noRole: "The statement names no one who built, paid for or looks after it.",
  within: "In the homes, places or people studied, and only there:",
  noMeasure: "The statement records no measurement.",
  inStudy: "The statement links the measure to the study and does not repeat its results. Open the study to read what it measured.",
  noMatchH: "When a place, action or organisation is missing",
  noMatch: "Only what a checked source shows, and a person has approved, appears here. A missing place, action or organisation means Common Shade has no approved statement about it yet. It does not mean that nothing was studied or done there, and a result from one place is never shown as if it came from another.",
  stSay: "Each statement rests on a checked source and a recorded owner decision. It says what that source shows, where and when, and keeps its limitation beside it; it is not a general result, and it does not report delivery elsewhere, health benefits or income protection.",
  roundH: "From a record to its terms and back",
  round: ["Start from a record:", "It carries these terms, each resting on a field of the record:", "Each term's page lists the records that carry it, so the way back leads to the same record."],
  noRound: "No record is classified in this edition yet.",
  colH: "Every collection read",
  colSay: (k, t) => `${k} of the ${t} collections read have no classification in this edition yet. Not yet classified means not yet reviewed, not that nothing matches.`,
  predH: "Typed predicates",
  predSay: "An evidence statement uses exactly one of these. None is transitive, a reversed statement is a separate statement with its own evidence, and nothing is inferred from a reading link.",
  filesH: "Open files",
  files: [["application-schema.json", "the application schema: the four kinds, the classes at each end, every predicate with its meaning, inverse, domain, range, evidence, time and provenance fields"],
    ["data-dictionary.csv", "every field of every table and every predicate, one row each"],
    ["record-index.json", "every record classified in this edition with its terms, the way back from each term, every collection read with its state, and the evidence statements with their sources, scope and limitations"],
    ["statement-lookup.json", "the same evidence statements found by record or term, by source, by study and by relationship, in both directions, each under its one statement ID"]],
  filesSay: "The schema is published apart from the vocabulary's SKOS files, which stay as they are. It has no OWL and draws no inference."
};
// one page per published evidence statement (/evidence/heat-taxonomy/assertion/<id>/)
const ASSERT = {
  kick: "Evidence statement",
  indexTitle: "Evidence statements",
  indexSay: "Every evidence statement this edition publishes, each on its own permanent page with its sources, where and when it applies, its limitation and any notes on what was measured.",
  none: "This edition publishes no evidence statement yet.",
  // the index grouped by the question a statement answers; a relationship with no group of its own goes last
  groups: [["studiedIn", "Where was it studied?"], ["implements", "Who carried it out?"], ["activates", "Who put a protocol into effect?"], ["finances", "Who pays?"], ["intendedFor", "Whom is it meant for?"], ["increasesExposureTo", "What raises the heat people meet?"]],
  groupOther: "Other connections",
  // a reader meets the claim in a tab or a search result, never a code
  pageTitle: claim => { const c = String(claim).replace(/\.\s*$/, ""); return c.length <= 72 ? c : c.slice(0, 72).replace(/[\s,;:]+\S*$/, "") + "…"; },
  labels: { subject: "Subject", relation: "Relationship", entity: "Linked to", where: "Where and what", when: "When", certainty: "Certainty", limitation: "Limitation", decision: "Recorded decision", page: "This page",
    instrument: "Protocol or plan activated", operation: "Operation", activatedOn: "Date of activation", geography: "Place covered", timing: "When the action happens (classification)" },
  certainty: { documented: "Documented: the source reports it directly", reported: "Reported: the source reports what others say", modelled: "Modelled: an estimate from a model", inferred: "Inferred: read from the source by Common Shade" },
  sourcesH: "Sources",
  sourcesSay: "Each source with the place in it the statement rests on and its kind. A statement shows only while every source has passed the source check.",
  qH: "Notes on what was measured",
  qSay: "These notes say what the source measured, under which conditions, and where sources disagree. They sit beside the statement and never change it; figures that disagree are kept side by side, never added up or chosen between.",
  qkind: { finding: "What the study measured and found", conditions: "The conditions a protocol sets", delivery: "What reports of delivery say" },
  role: { outcome: "What was measured", finding: "What it found", condition: "Condition", "pre-activation": "Pre-activation stage (readiness)", activation: "Activation stage", unit: "Unit", corroborated: "Where sources agree", disagreement: "Where sources differ", reader: "How to read the difference", not: "What it is not", limitation: "Limitation" },
  // D-0062: an activation statement says one dated event happened; the chain around it is kept apart
  actH: "The activation",
  actSay: "One activation of a protocol or plan that was written in advance: who activated it, which one, when and where. The timing term classifies the event; it is not the thing activated.",
  chainH: "What this statement does and does not cover",
  chain: ["Forecast", "Protocol", "Trigger", "Activation", "Delivery", "Receipt", "Protective action", "Measured outcome"],
  chainSay: "These are separate steps, each needing its own evidence. This statement records the activation. The notes below give the protocol's written trigger conditions and what reports of delivery say. Nothing here records the forecast that was met, receipt confirmed by others, protective action people took or a measured outcome, and one activation does not show a standing forecasting or warning service.",
  chainHere: { Protocol: "the notes below", Trigger: "the notes below (as written in the protocol)", Activation: "this statement", Delivery: "the notes below (as reported)" },
  chainNone: "not recorded here",
  relatedH: "Terms for the record",
  relatedSay: "The terms this edition classifies the record with. A classification says what the record describes; it is not evidence that anything was delivered or worked.",
  idH: "Permanent ID",
  idSay: "The ID and URI stay the same in every edition. A change to the statement's words, scope or limitation is a new version under the same ID, and earlier editions keep their own files.",
  corrH: "If something here is wrong",
  corrSay: "Tell us what and where, with the source you are reading. Corrections are listed with their date and what changed.",
  corrLink: "Corrections"
};
// why the vocabulary was built and what it helps a reader do (the landing, its Markdown twin and llms-full.txt); each
// capability says how far this edition supports it, from the snapshot's own counts
const WHY = {
  h: "Why we built it",
  say: [
    "Extreme heat cuts across health, livelihoods, housing, infrastructure, energy, water and finance. Yet each sector uses its own language, measures different outcomes and often works with different definitions of risk and resilience.",
    "This makes it difficult to compare interventions, identify gaps, connect research with practice and understand where investment is needed.",
    "The Heat Taxonomy provides a common reference point while recognising that local conditions, lived experiences and institutional responsibilities differ."
  ]
};
const plural = (k, w) => `${k} ${w}${k === 1 ? "" : "s"}`;
const ENABLES = {
  h: "What it helps you do",
  items: n => [
    ["Understand the terms", `See what a term includes, what it excludes and where its boundaries lie. In this edition: ${n.concepts} terms, each with a definition, an example and a near miss.`],
    ["Connect different perspectives", `Explore how heat risks, people, places, interventions, institutions and financing relate to one another. In this edition the links between terms are ways to move around the vocabulary (${n.hierarchy} broader links and ${n.related} related pairs), not evidence of cause.`],
    ["Compare approaches", "Describe projects using consistent terminology across different sectors and geographies. Classify a project suggests terms from your own words; it does not score, rank or certify anything."],
    ["Examine the evidence", `Distinguish intended protection, implementation and demonstrated outcomes. In this edition: ${plural(n.assertions || 0, "evidence statement")} and ${plural(n.assignments || 0, "record classification")}, each resting on a recorded decision; most terms have no evidence statement yet.`],
    ["Identify what is missing", "Recognise unanswered questions and opportunities for further investigation. The worksheet records what a project still needs to know; an unknown is never counted as none."],
    ["Reuse the knowledge", "Access structured terminology and available open data for research, planning and institutional use: CSV, JSON, JSON-LD and SKOS Turtle under CC BY 4.0, with English labels in this edition."]
  ],
  limit: "This is a working edition. It has not been independently validated, it does not cover every collection or place, and a term describes: it does not certify, score or rank a project, a place or an organisation."
};
const CITE = {
  h: "How to cite",
  say: "Cite the edition you read, with its version; earlier editions keep their own files and addresses.",
  statement: (id, rel, url) => `Common Shade (${rel.releaseDate.slice(0, 4)}). Evidence statement ${id}. Common Shade heat taxonomy, ${rel.label.toLowerCase()} ${rel.version} (${rel.releaseDate}). ${url}`,
  statementH: "How to cite this statement"
};
const gapLine = (n, t) => n ? `Not yet documented in the content reviewed so far for ${n} of the ${t} questions this vocabulary asks of a term.` : "Every question this vocabulary asks of a term has an answer here.";
module.exports = { NAME, OPENING, CLOSING, HOME, WHY, ENABLES, CITE, ASSERT, CONNECT, gapLine, BASE, TITLE, QUESTION, INTRO, DESC, ROUTES, RELATIONS, NO_MATCH, NOT_EVIDENCE, UNKNOWN, NOT_ADVICE, edition, md };
