"use strict";
// The public application schema for connections in the Heat Taxonomy (Phase 6.2A). It reuses the eighteen typed
// predicates in data/taxonomy/predicates.json unchanged and adds, for each, what a reader needs to use it: what it means,
// its inverse reading, the classes at each end (as facets of the vocabulary or kinds of Common Shade record), whether a
// statement needs evidence, and the time and provenance fields it carries. It is an application profile in JSON, separate
// from the SKOS vocabulary: no OWL, no inference, every predicate non-transitive, and nothing inferred from navigation.
// validate() is the one check a statement passes before it can be published; fixtures() tests it.
const fs = require("fs"), path = require("path");
const ROOT = path.join(__dirname, "..", "..");
const KIT = JSON.parse(fs.readFileSync(path.join(ROOT, "data", "taxonomy", "predicates.json"), "utf8")).predicates;
// Common Shade's additive extensions (D-0062: activates); the kit's eighteen stay as they are
const EXT = (() => { try { return JSON.parse(fs.readFileSync(path.join(ROOT, "data", "taxonomy", "predicates-ext.json"), "utf8")).predicates; } catch (e) { return []; } })();
const P = KIT.concat(EXT);
const VERSION = "0.1.0-beta.2";

// the classes at the ends of a statement: a facet of the vocabulary, or a kind of record the site publishes
const CLASSES = {
  hazard: { label: "Kind of heat", facets: ["T01"] },
  measure: { label: "Way heat or harm is measured", facets: ["T02"] },
  setting: { label: "Place where people meet heat", facets: ["T03"] },
  population: { label: "People and circumstances", facets: ["T04"] },
  driver: { label: "What makes heat harder to bear", facets: ["T05"] },
  consequence: { label: "What heat costs people", facets: ["T06"], records: ["consequences"] },
  resource: { label: "System heat runs through", facets: ["T07"], records: ["systems"] },
  intervention: { label: "Way to reduce harm", facets: ["T08", "T09"], records: ["solutions", "solutions_sx", "levers", "lk_practices"] },
  mechanism: { label: "How a measure works", facets: ["T08"] },
  role: { label: "Role in deciding, paying or acting", facets: ["T11"] },
  actor: { label: "Organisation or public body", facets: ["T11"], records: ["organisations", "funding_organisations", "businesses"] },
  finance: { label: "Money and how it moves", facets: ["T12"], records: ["funding_programmes", "insurance_products"] },
  study: { label: "Study or report", facets: ["T13"], records: ["evidence_studies"] },
  outcome: { label: "Result to look for", facets: ["T14"] },
  place: { label: "Place and conditions", facets: ["T16"], records: ["cities", "national"] },
  project: { label: "Plan, programme or project", facets: [], records: ["hap_archive", "social_protection", "city_ecosystem_activities"] },
  // D-0062: a documented, pre-established protocol or plan that an institution can activate (an Early Action Protocol);
  // it is a document with an identifier, not a service, a project being delivered or a measured result
  instrument: { label: "Pre-established protocol or plan that is activated", facets: [], records: ["instruments"] },
  // D-0062: when action happens (facet T10, such as anticipatory action); a timing term classifies an event's timing and is
  // never the thing carried out, paid for or kept running
  timing: { label: "When action happens", facets: ["T10"] },
  claim: { label: "Evidence statement", facets: [] },
  source: { label: "Checked source", facets: [] }
};

// what each predicate means, read in both directions; evidence: whether a statement needs an evidence kind, certainty
// and limitation (a statement about cause, exposure or effect always does)
const MEANING = {
  increasesExposureTo: ["raises how much heat people meet", "is made worse by", true],
  contributesTo: ["is documented as one cause of", "has, as one documented cause,", true],
  exacerbates: ["makes worse", "is made worse by", true],
  reducesExposureTo: ["is documented to lower how much heat people meet from", "is lowered by", true],
  enables: ["makes possible", "is made possible by", true],
  requires: ["needs, to work as described,", "is needed by", false],
  finances: ["pays for, in a documented amount or arrangement,", "is paid for by", false],
  implements: ["carries out", "is carried out by", false],
  maintains: ["keeps running", "is kept running by", false],
  measuredBy: ["is measured by", "measures", false],
  supportedBy: ["rests on", "supports", false],
  mayConflictWith: ["may work against", "may be worked against by", true],
  usesMechanism: ["works through", "is how this works:", false],
  intendedFor: ["is meant for", "is the intended group of", false],
  operatesIn: ["works in", "is where this works:", false],
  observedIn: ["was observed in", "is where this was observed:", true],
  hasRole: ["takes the role of", "is a role taken by", false],
  studiedIn: ["was studied in", "studied", false],
  activates: ["put into effect, on a stated date for a stated place,", "was put into effect by", false]
};
// the evidence kinds and certainty words of the existing evidence gate (tools/taxonomy/evidence.js), reused unchanged
const EVIDENCE_KINDS = require("./evidence.js").KINDS;
const CERTAINTY = ["documented", "reported", "proposed"];
// a term's facet says which classes it can stand for at either end of a statement
const FACET_CLASSES = { T01: ["hazard"], T02: ["measure"], T03: ["setting"], T04: ["population"], T05: ["driver"], T06: ["consequence"], T07: ["resource"],
  T08: ["intervention", "mechanism"], T09: ["intervention"], T10: ["timing"], T11: ["role", "actor"], T12: ["finance"], T13: ["study"], T14: ["outcome"], T15: [], T16: ["place"] };
// a record's collection says which class it stands for
const RECORD_CLASSES = Object.fromEntries(Object.entries(CLASSES).flatMap(([c, v]) => (v.records || []).map(r => [r, c])));
Object.assign(RECORD_CLASSES, { solution: "intervention", "insurance-product": "finance", study: "study" });
// the classes an end can stand for: a term by its facet, a record by its collection
function classesOf(id, facetOf) {
  const s = String(id);
  if (/^CS-C-\d{6}$/.test(s)) return FACET_CLASSES[facetOf(s)] || [];
  const col = s.split(":")[0]; return RECORD_CLASSES[col] ? [RECORD_CLASSES[col]] : [];
}

function schema() {
  const miss = P.filter(p => !MEANING[p.id]); if (miss.length) throw new Error(`graph schema: no meaning for ${miss.map(p => p.id).join(", ")}`);
  const bad = P.flatMap(p => [...p.from, ...p.to].filter(c => !CLASSES[c])); if (bad.length) throw new Error(`graph schema: unknown classes ${[...new Set(bad)].join(", ")}`);
  return {
    "@context": { skos: "http://www.w3.org/2004/02/skos/core#", cs: "https://beattheheat.asia/evidence/heat-taxonomy/schema/#" },
    id: "https://beattheheat.asia/evidence/heat-taxonomy/connections/application-schema.json", version: VERSION,
    title: "Heat Taxonomy: application schema for connections",
    scope: "How Common Shade records a connection between a record, a term and a source. An application profile in JSON, separate from the SKOS vocabulary. No OWL and no inference: every predicate is non-transitive, a reversed statement is a different statement, and nothing is inferred from navigation links.",
    kinds: [
      { id: "navigation", label: "Reading links", meaning: "Editorial links between pages (\"Where to go next\"). Never evidence, never counted as a connection, never exported here." },
      { id: "assignment", label: "Record classification", meaning: "A recorded decision that a record describes something a term names. It says what the record is about; it does not report delivery, effectiveness or measured outcomes.", fields: ["id", "record", "concept", "field", "quote", "meaning", "decision", "sourceFingerprint"] },
      { id: "assertion", label: "Evidence statement", meaning: "A typed statement between two ends, using one predicate below, resting on checked sources, with its evidence kind, certainty and limitation.", fields: ["id", "subject", "predicate", "object", "claim", "evidenceKind", "certainty", "limitation", "refs", "validFrom", "validTo", "observedAt", "decision"] },
      { id: "mapping", label: "External mapping", meaning: "A SKOS exactMatch or closeMatch to a term in another published vocabulary, each with its justification." }
    ],
    facetClasses: FACET_CLASSES,
    classes: Object.entries(CLASSES).map(([id, c]) => ({ id, label: c.label, facets: c.facets, records: c.records || [] })),
    extensions: EXT.map(p => ({ id: p.id, decision: p.decision, since: p.since, requires: p.requires || [], note: p.note })),
    predicates: P.map(p => Object.assign({ id: p.id, meaning: MEANING[p.id][0], inverse: MEANING[p.id][1], domain: p.from, range: p.to, transitive: false, symmetric: false,
      evidence: MEANING[p.id][2] ? { required: true, kinds: EVIDENCE_KINDS, certainty: CERTAINTY, limitation: "required" } : { required: false, limitation: "required when the source names one" },
      provenance: { refs: "at least one checked source, each with a locator and the words it rests on", decision: "the recorded decision that approved the statement" },
      time: { validFrom: "optional date", validTo: "optional date", observedAt: p.id === "observedIn" ? "required date or period" : "optional" },
      exceptions: ["Never inferred from a reading link or from another statement", "A reversed statement is a separate statement and needs its own evidence"] },
      p.decision ? { extension: { decision: p.decision, since: p.since, requires: p.requires || [], note: p.note } } : {})),
    structuredFields: { concept: ["definition", "include", "exclude", "example", "nearMiss"], note: "Include, exclude, example and near miss are separate structured fields of each term, never folded into the definition." }
  };
}

// a statement is { subject: { id, class }, predicate, object: { id, class }, refs: [...], evidenceKind, certainty, limitation, observedAt }
function validate(s) {
  const out = [], p = P.find(x => x.id === (s && s.predicate));
  if (!p) return [`unknown predicate ${s && s.predicate}`];
  const cl = e => e ? (e.classes || (e.class ? [e.class] : [])).filter(c => CLASSES[c]) : [];
  const sc = cl(s.subject), oc = cl(s.object);
  if (!sc.length) out.push("the subject has no known class");
  if (!oc.length) out.push("the object has no known class");
  if (sc.length && !sc.some(c => p.from.includes(c))) out.push(`${p.id} does not start from ${sc.join(" or ")} (allowed: ${p.from.join(", ")})`);
  if (oc.length && !oc.some(c => p.to.includes(c))) out.push(`${p.id} does not end at ${oc.join(" or ")} (allowed: ${p.to.join(", ")})`);
  if (!Array.isArray(s.refs) || !s.refs.length || s.refs.some(r => !r.sourceId || !r.locator)) out.push("unsupported: every statement rests on at least one checked source with a locator");
  if (MEANING[p.id][2]) {
    if (!EVIDENCE_KINDS.includes(s.evidenceKind)) out.push(`${p.id} needs an evidence kind (${EVIDENCE_KINDS.join(", ")})`);
    if (!CERTAINTY.includes(s.certainty)) out.push(`${p.id} needs a certainty (${CERTAINTY.join(", ")})`);
    if (!s.limitation || String(s.limitation).trim().length < 10) out.push(`${p.id} needs its limitation in words`);
  }
  if (p.id === "observedIn" && !s.observedAt) out.push("observedIn needs the date or period it was observed");
  if (p.id === "activates") out.push(...activationRules(s));
  else if (s.activation) out.push("only an activates statement carries activation fields");
  return out;
}

// D-0062: an activation is one dated event for one place. It names the instrument by its own identifier, may carry a timing
// term (T10) as a classification, and never reads as delivery, receipt, a measured outcome or a standing service.
const DELIVERY = /\b(deliver(ed|s|y)?|distribut(ed|es|ion)|reached|transferr?ed|paid|cash|received|recipients?|beneficiar(y|ies))\b/i;
const OUTCOME = /\b(reduc(ed|es|tion)|prevent(ed|s)|avert(ed|s)|saved|lives|deaths?|improv(ed|es|ement)|protected|losses? avoided|avoided)\b/i;
const STANDING = /\b(operates|runs|maintains|provides)\b[^.]*\b(forecast(ing)?|early warning|warning service)\b/i;
function activationRules(s) {
  const out = [], a = s.activation || {}, facet = s.facetOf || (() => null);
  if (!a.instrument || !String(a.instrument).trim()) out.push("an activation names the instrument by its own identifier");
  if (!/^\d{4}-\d{2}-\d{2}$/.test(a.activatedOn || "")) out.push("an activation has its date (YYYY-MM-DD)");
  if (!a.geography || !String(a.geography).trim()) out.push("an activation names the place it covers");
  if (a.timing && s.facetOf && facet(a.timing) !== "T10") out.push("an activation's timing is a timing term (T10)");
  const words = [s.claim || ""].join(" ");
  if (DELIVERY.test(words)) out.push("an activation is not delivery: the claim speaks of delivery or receipt");
  if (OUTCOME.test(words)) out.push("an activation is not a measured outcome: the claim speaks of an effect");
  if (STANDING.test(words)) out.push("one activation is not a standing forecasting or warning service");
  if (!s.limitation || String(s.limitation).trim().length < 10) out.push("an activation needs its limitation in words");
  return out;
}

// four fixtures per predicate: valid, reversed, unsupported and wrong type. Reversed fails on type unless both ends share
// a class, in which case it stays a distinct statement (its key differs) and never inherits the original's evidence.
function fixtures() {
  const res = [];
  for (const p of P) {
    const ev = MEANING[p.id][2] ? { evidenceKind: "association", certainty: "documented", limitation: "One place and one season; not a general result." } : {};
    const ok = Object.assign({ subject: { id: "x:1", class: p.from[0] }, predicate: p.id, object: { id: "y:1", class: p.to[0] }, refs: [{ sourceId: "src", locator: "p. 1" }] }, ev, p.id === "observedIn" ? { observedAt: "2025" } : {},
      p.id === "activates" ? { claim: "Fictional: an institution activated its protocol.", limitation: "One activation; not delivery or an outcome.", activation: { instrument: "FX-1", activatedOn: "2025-01-01", geography: "Fictional city" } } : {});
    const rev = Object.assign({}, ok, { subject: ok.object, object: ok.subject });
    const uns = Object.assign({}, ok, { refs: [] });
    const wrongClass = Object.keys(CLASSES).find(c => !p.to.includes(c));
    const wrong = Object.assign({}, ok, { object: { id: "y:1", class: wrongClass } });
    const key = s => [s.subject.id, s.predicate, s.object.id].join(" ");
    res.push({ predicate: p.id, valid: !validate(ok).length, reversed: validate(rev).length > 0 || key(rev) !== key(ok), unsupported: validate(uns).length > 0, wrongType: validate(wrong).length > 0 });
  }
  return res;
}

// the public data dictionary: every field of every table a connection is exported in, then every predicate
const FIELDS = [
  ["assignment", "id", "Stable id of the classification."], ["assignment", "record", "The record classified, as <collection>:<id>."],
  ["assignment", "concept", "The term's id (CS-C-nnnnnn)."], ["assignment", "field", "The record's own field the classification rests on."],
  ["assignment", "quote", "The words or value read in that field."], ["assignment", "meaning", "What the classification says about the record, and what it does not say."],
  ["assignment", "decision", "The recorded decision that approved it."], ["assignment", "sourceFingerprint", "Fingerprint of the record when it was approved; a later change holds the classification."],
  ["assertion", "subject", "The record or term the statement is about."], ["assertion", "predicate", "One of the predicates below."], ["assertion", "object", "What the statement links it to."],
  ["assertion", "claim", "The statement in words."], ["assertion", "evidenceKind", "One of: " + EVIDENCE_KINDS.join(", ") + "."], ["assertion", "certainty", "One of: " + CERTAINTY.join(", ") + "."],
  ["assertion", "limitation", "What the statement does not show."], ["assertion", "refs", "Checked sources, each with a locator and the words it rests on."],
  ["assertion", "validFrom / validTo / observedAt", "When the statement holds or was observed."],
  ["assertion", "activation.instrument", "activates only (D-0062): the identifier of the pre-established protocol or plan, as the source writes it."],
  ["assertion", "activation.activatedOn", "activates only: the date of activation (YYYY-MM-DD)."], ["assertion", "activation.geography", "activates only: the place the activation covers."],
  ["assertion", "activation.operation", "activates only, optional: the operation number the activation was recorded under."],
  ["assertion", "activation.timing", "activates only, optional: a timing term (T10) classifying the event, never the thing activated."],
  ["qualifier", "about", "statement (the default) or instrument: a protocol's trigger conditions describe the instrument a statement names."], ["mapping", "concept", "The term's id."],
  ["mapping", "predicate", "skos:exactMatch or skos:closeMatch."], ["mapping", "target", "The other vocabulary's term address."], ["mapping", "justification", "Why the two terms match, in words."],
  ["record-index", "collections[].state", "classified or not yet classified, for every collection read."], ["record-index", "records[].concepts[]", "The terms a record carries, each with its field, words, meaning and decision."],
  ["record-index", "concepts{}", "For each term, the records that carry it (the way back from a term to its records)."]
];
const csvCell = v => /[",\n]/.test(String(v)) ? `"${String(v).replace(/"/g, '""')}"` : String(v);
function dictionaryCsv(sc = schema()) {
  const rows = [["table", "name", "meaning", "inverse", "domain", "range", "transitive", "evidence_required", "time", "provenance"]];
  for (const [t, n, m] of FIELDS) rows.push([t, n, m, "", "", "", "", "", "", ""]);
  for (const p of sc.predicates) rows.push(["predicate", p.id, p.meaning, p.inverse, p.domain.join(" | "), p.range.join(" | "), "false", String(p.evidence.required), "validFrom, validTo" + (p.id === "observedIn" ? ", observedAt (required)" : ""), "refs with locator; decision"]);
  return rows.map(r => r.map(csvCell).join(",")).join("\n") + "\n";
}

module.exports = { KIT, EXT, activationRules, schema, validate, fixtures, dictionaryCsv, FIELDS, classesOf, CLASSES, FACET_CLASSES, RECORD_CLASSES, MEANING, VERSION };
