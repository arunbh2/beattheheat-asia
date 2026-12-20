// Writes data/schema/taxonomy/*.schema.json: the repository's taxonomy contracts. The kit's contracts are copied
// unchanged in data/schema/taxonomy/kit/ (with their hashes checked against the kit's SHA256SUMS when the kit is beside
// the checkout); the repository versions extend them compatibly (extra optional fields only), and tools/taxonomy/lib.js
// toKit()/fromKit() convert between the two, tested round trip. Rerun: node tools/taxonomy/schemas.js
"use strict";
const fs = require("fs"), path = require("path");
const OUT = path.join(__dirname, "..", "..", "data", "schema", "taxonomy");
const kit = n => JSON.parse(fs.readFileSync(path.join(OUT, "kit", n), "utf8"));
const S = "https://json-schema.org/draft/2020-12/schema";
const str = { type: "string", minLength: 1, pattern: "\\S" }, date = { type: "string", format: "date" }, uri = { type: "string", format: "uri" };
const strs = { type: "array", items: str, uniqueItems: true };
const refs = kit("mapping-schema.json").properties.refs;
const extend = (base, extra, req = []) => { const s = JSON.parse(JSON.stringify(base)); s.$id = undefined; Object.assign(s.properties, extra); s.required = [...s.required, ...req]; delete s.$id; return s; };

const W = {};
// concept: kit fields + optional language labels and uri
W.concept = extend(kit("concept-schema.json"), { uri, labels: { type: "object", additionalProperties: str } });
// mapping (SKOS, to an external vocabulary): kit fields + validity period, so historical mappings survive
W.mapping = extend(kit("mapping-schema.json"), { validFrom: date, validTo: { anyOf: [date, { type: "null" }] } }, ["validFrom"]);
// assignment (explicit tag on a record): kit fields + where the words were found
W.assignment = extend(kit("assignment-schema.json"), { quote: str, meaning: str, collection: str, alsoSuggested: { type: "array", items: str } });
W.relationship = extend(kit("relationship-schema.json"), {});
// D-0062: the repository adds one predicate, activates (data/taxonomy/predicates-ext.json), and the fields an activation
// needs; the kit's own contract in kit/ is unchanged and every kit predicate keeps its signature
W.relationship.properties.predicate = { enum: [...W.relationship.properties.predicate.enum, "activates"] };
W.relationship.properties.activation = { type: "object", additionalProperties: false, required: ["instrument", "activatedOn", "geography"], properties: {
  instrument: str, operation: str, activatedOn: date, geography: str, timing: { type: "string", pattern: "^CS-C-[0-9]{6}$" } } };
W.relationship.allOf = [{ if: { properties: { predicate: { const: "activates" } }, required: ["predicate"] }, then: { required: ["activation"] }, else: { not: { required: ["activation"] } } }];
W["registry-entry"] = { $schema: S, type: "object", additionalProperties: false, required: ["id", "key", "dimension", "state", "successors", "uri", "events"], properties: {
  id: { type: "string", pattern: "^CS-C-[0-9]{6}$" }, key: str, dimension: kit("concept-schema.json").properties.dimension, state: { enum: ["active", "retired"] },
  successors: { type: "array", items: { type: "string", pattern: "^CS-C-[0-9]{6}$" }, uniqueItems: true }, tombstoneReason: str, uri,
  events: { type: "array", minItems: 1, items: { type: "object", additionalProperties: false, required: ["date", "kind", "decision"], properties: {
    date, kind: { enum: ["created", "label", "dimension", "merge", "split"] }, decision: { type: ["string", "null"] }, from: {}, to: {} } } } } };
W.source = { $schema: S, type: "object", additionalProperties: false, required: ["id", "kind", "title", "checked"], properties: {
  id: str, kind: { enum: ["staged", "site-file"] }, title: str, publisher: str, year: { type: ["integer", "null"] }, url: uri, batch: str, file: str,
  checked: { enum: ["passed", "not passed", "not staged", "site file"] } } };
W.entity = { $schema: S, type: "object", additionalProperties: false, required: ["id", "collection", "type", "label", "originalId", "source"], properties: {
  id: str, collection: str, type: { enum: ["intervention", "finance", "study", "place", "project", "actor", "source", "claim", "consequence", "resource", "record", "instrument"] }, label: str, originalId: str,
  source: { type: "object", additionalProperties: false, required: ["file", "locator"], properties: { file: str, locator: str } }, illustrative: { type: "boolean" } } };
// Phase 6.0A.1: external frameworks
W.framework = { $schema: S, type: "object", additionalProperties: false, required: ["id", "title", "jurisdiction", "authority", "published", "version", "effective", "legalStatus", "url", "sourceId",
  "sectors", "categories", "annexStatus", "reviewDue", "supersedes", "currentStatus", "verification", "checked"], properties: {
  id: str, title: str, jurisdiction: { type: "string", pattern: "^[A-Z]{2}$|^[A-Z]{2,}(-[A-Z]+)?$" }, authority: str, published: { anyOf: [date, { type: "null" }] }, version: str,
  effective: { anyOf: [date, { type: "null" }] }, legalStatus: { enum: ["voluntary guide", "regulation", "guideline", "draft for consultation", "methodology"] }, url: uri, sourceId: str,
  sectors: strs, categories: { type: "array", items: { type: "object", additionalProperties: false, required: ["id", "label", "provision"], properties: { id: str, label: str, provision: str } } },
  annexStatus: str, reviewDue: { anyOf: [date, { type: "null" }] }, revisionCycle: str, supersedes: strs, supersededBy: { type: ["string", "null"] },
  currentStatus: { enum: ["current", "superseded", "withdrawn"] }, verification: { enum: ["content check passed", "content check not passed", "not checked"] }, checked: date, notes: strs } };
W["framework-mapping"] = { $schema: S, type: "object", additionalProperties: false, required: ["id", "concept", "framework", "frameworkVersion", "jurisdiction", "activities", "provisions", "relationship",
  "assessment", "officialClassification", "interpretation", "conditions", "evidenceRequired", "unresolved", "reviewerStatus", "reviewRef", "lastReviewed", "current"], properties: {
  id: str, concept: { type: "string", pattern: "^CS-C-[0-9]{6}$" }, framework: str, frameworkVersion: str, jurisdiction: str,
  activities: { type: "object", additionalProperties: false, properties: { project: strs, implementer: strs, supplier: strs, beneficiary: strs } },
  provisions: { type: "array", minItems: 1, items: { type: "object", additionalProperties: false, required: ["id", "locator"], properties: { id: str, locator: str } } },
  relationship: str, assessment: str, officialClassification: { type: "null" }, interpretation: str, conditions: strs, evidenceRequired: strs, unresolved: strs,
  reviewerStatus: { enum: ["not reviewed", "in review", "approved", "declined"] }, reviewRef: { type: ["string", "null"] }, lastReviewed: { anyOf: [date, { type: "null" }] }, current: { type: "boolean" },
  deltaClass: { enum: ["A", "B", "C", "D", "E", "F", "G"] }, illustrative: { type: "boolean" } } };
W["economic-activity"] = { $schema: S, type: "object", additionalProperties: false, required: ["id", "system", "version", "level", "code", "title", "locator"], properties: {
  id: { type: "string", pattern: "^(nic-2025|isic-rev5):[0-9]{4,6}$" }, system: { enum: ["nic", "isic"] }, version: str, level: { enum: ["class", "subclass"] }, code: { type: "string", pattern: "^[0-9]{4,6}$" },
  section: str, division: str, group: str, title: str, locator: str, isic: str, class: str, nic2008: { type: ["object", "null"] }, parent: str } };
W["screening-criterion"] = { $schema: S, type: "object", additionalProperties: false, required: ["id", "label", "origin", "status"], properties: {
  id: str, label: str, origin: { enum: ["official", "common-shade"] }, framework: str, committee: str, provisions: strs,
  status: { enum: ["not published as read", "published", "Common Shade safeguard"] }, checked: date, note: { type: "string" } } };

fs.mkdirSync(OUT, { recursive: true });
for (const [n, s] of Object.entries(W)) { s.$schema = S; s.title = s.title || "Common Shade taxonomy: " + n; fs.writeFileSync(path.join(OUT, n + ".schema.json"), JSON.stringify(s, null, 1) + "\n"); }
console.log("schemas", Object.keys(W).length);
