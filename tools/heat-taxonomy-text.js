// Words for the heat taxonomy's working edition (/evidence/heat-taxonomy/), shared by the pages (tools/build-heat-taxonomy.js),
// the compact entries on other pages and llms-full.txt, so they never differ. Counts are passed in from the release snapshot,
// never typed here. The site's voice rules apply: no should or must, no em dashes, no blame words, nothing ranked.
"use strict";

const BASE = "/evidence/heat-taxonomy/";
const TITLE = "A shared language for heat";
const QUESTION = "How does a hot market stall connect to a city budget?";
const INTRO = "Explore how heat affects people, compare ways to protect them and identify what you still need to know about a project.";
const DESC = "A shared language for heat: Common Shade's working vocabulary of terms for heat, people, places, protection, money and results, with definitions, connections, four tools and open downloads.";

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
  return `\n## ${TITLE} (heat taxonomy, ${rel.label.toLowerCase()})\n\n${SITE}${BASE}\n\n${QUESTION} ${INTRO}\n\n${e.summary} ${e.scope}\n\n${e.notYet} ${UNKNOWN}\n\n${e.method} ${e.english}\n\n` +
    ROUTES.map(r => `- ${r.label} (${SITE}${BASE}${r.path}): ${r.say}`).join("\n") +
    `\n- ${CONNECT.title} (${SITE}${BASE}connections/): ${CONNECT.desc} Files: ${CONNECT.files.map(f => SITE + BASE + "connections/" + f[0]).join(", ")}.` +
    `\n- One page per term: ${SITE}${BASE}concept/<id>/\n- Downloads (CSV, JSON, JSON-LD, SKOS Turtle, XLSX, README, citation, version history and a SHA-256 manifest): ${SITE}${BASE}downloads/\n\n` +
    `How terms connect, in plain words: ${RELATIONS.map(([k, v]) => `${k}: ${v}`).join(" ")}\n\n${NO_MATCH}\n\nCite as: ${e.cite}\n\n${e.licence} ${e.rights}\n`;
}

// how records connect to terms (/evidence/heat-taxonomy/connections/)
const CONNECT = {
  title: "How records connect to terms",
  desc: "Which Common Shade records the heat taxonomy classifies, the four kinds of connection kept apart, the eighteen typed predicates and the open files behind them.",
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
  stSay: "Each statement rests on a checked source and a recorded owner decision. It says what that source shows, where and when, and keeps its limitation beside it; it is not a general result, and it does not report delivery elsewhere, health benefits or income protection.",
  roundH: "From a record to its terms and back",
  round: ["Start from a record:", "It carries these terms, each resting on a field of the record:", "Each term's page lists the records that carry it, so the way back leads to the same record."],
  noRound: "No record is classified in this edition yet.",
  colH: "Every collection read",
  colSay: (k, t) => `${k} of the ${t} collections read have no classification in this edition yet. Not yet classified means not yet reviewed, not that nothing matches.`,
  predH: "Eighteen typed predicates",
  predSay: "An evidence statement uses exactly one of these. None is transitive, a reversed statement is a separate statement with its own evidence, and nothing is inferred from a reading link.",
  filesH: "Open files",
  files: [["application-schema.json", "the application schema: the four kinds, the classes at each end, every predicate with its meaning, inverse, domain, range, evidence, time and provenance fields"],
    ["data-dictionary.csv", "every field of every table and every predicate, one row each"],
    ["record-index.json", "every record classified in this edition with its terms, the way back from each term, every collection read with its state, and the evidence statements with their sources, scope and limitations"]],
  filesSay: "The schema is published apart from the vocabulary's SKOS files, which stay as they are. It has no OWL and draws no inference."
};
const gapLine = (n, t) => n ? `Not yet documented in the content reviewed so far for ${n} of the ${t} questions this vocabulary asks of a term.` : "Every question this vocabulary asks of a term has an answer here.";
module.exports = { CONNECT, gapLine, BASE, TITLE, QUESTION, INTRO, DESC, ROUTES, RELATIONS, NO_MATCH, NOT_EVIDENCE, UNKNOWN, NOT_ADVICE, edition, md };
