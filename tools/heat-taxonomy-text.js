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
const UNKNOWN = "This edition defines terms and how they connect. It does not yet link records, findings or readings of frameworks to them, so where a page shows none, the answer is unknown, not none.";
const NOT_ADVICE = "A self-assessment from your own answers. Not advice, not a rating, not a tier, not an eligibility or suitability finding and not a certification.";

// the working edition label and what it explains; n holds the snapshot's own counts
function edition(rel, n) {
  return {
    label: rel.label,
    summary: `${rel.label} ${rel.version}, published ${rel.releaseDate}.`,
    scope: `${n.concepts} terms in ${n.facets} facets, with ${n.hierarchy} broader links and ${n.related} related pairs. Each term has a definition, what it includes and leaves out, an example and a near miss.`,
    notYet: `Not in this edition: records tagged with terms, findings linked to terms, and readings of external frameworks such as India's Climate Finance Taxonomy. Their tables are published empty, with their schemas, so tools can rely on their shape.`,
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
    `\n- One page per term: ${SITE}${BASE}concept/<id>/\n- Downloads (CSV, JSON, JSON-LD, SKOS Turtle, XLSX, README, citation, version history and a SHA-256 manifest): ${SITE}${BASE}downloads/\n\n` +
    `How terms connect, in plain words: ${RELATIONS.map(([k, v]) => `${k}: ${v}`).join(" ")}\n\n${NO_MATCH}\n\nCite as: ${e.cite}\n\n${e.licence} ${e.rights}\n`;
}

module.exports = { BASE, TITLE, QUESTION, INTRO, DESC, ROUTES, RELATIONS, NO_MATCH, NOT_EVIDENCE, UNKNOWN, NOT_ADVICE, edition, md };
