// Review routing (D-0048, replacing D-0044). Prompt 05B; in force from Prompt 06 (D-0053, the owner's adoption,
// 19 December 2026). Before that date it was advisory and every item needed its own recorded approval.
//
// In force means routing decides HOW an item is read and recorded; it never approves anything itself. Nothing here
// records a receipt, writes a decision or creates a tag. Sampling alone never authorises promotion: a cohort whose
// sample passed still needs a person's recorded cohort decision, and any error escalates the whole cohort. A change to
// an item's content or to a source version invalidates its approval (stillValid, covers). The routing is read by the
// workbench page, its worksheet export and the tests, from one function; route(item, { inForce }) tests both modes.
//
// Every route is decided from typed fields (kind, dimension, match, collection, field, mapping version, flags),
// never from the wording of a note. Sensitivity is checked before directness, so a direct match never lowers the
// route of a sensitive item. Missing or unknown fields send an item to individual review.
//
//   route(item) -> { route, reasons[], releaseBlocks[], groupKey?, cohortKey?, inForce: false }
//   routes:   individual  one recorded decision per item (the rule in force today for everything)
//             group       medium risk: one decision for a stated scope, membership listed by id and content hash,
//                         exclusions and exceptions recorded; never covers a record added later
//             cohort      low risk: identical exact controlled-field matches; a reproducible sample read first
//             control     a control item: inspected one by one, kept outside every batch, never creates a tag
"use strict";
const crypto = require("crypto");

const VERSION = "0.2.0";   // 0.2.0: in force (D-0053); 0.1.0: advisory (05B)
const IN_FORCE = true;
const IN_FORCE_FROM = "2026-12-19";
const ADVISORY_RULE = "Each item needs its own recorded approval (the rule in force until 19 December 2026).";
const CURRENT_RULE = "Items are routed by D-0048 from typed fields: individual, group (content-bound), cohort (identical exact matches, a reproducible sample of five or every member if fewer) or control. A person records every decision; sampling alone never authorises promotion; any error escalates to individual review; a content or source change invalidates the approval.";
const SAMPLE_MIN = 5;

// Dimensions whose tags change what a record says about people, harm, money or maturity: always read one by one.
const SENSITIVE_DIMENSIONS = {
  T04: "names people or a group (a consequential demographic claim)",
  T05: "names what makes people more at risk (a consequential demographic claim)",
  T06: "names a harm or loss (a consequential safety claim)",
  T11: "names who decides, pays or carries risk (a finance role)",
  T12: "names money or how it moves (a finance tag)",
  T15: "names how far along something is (a status tag, bound to a dated version)"
};
// Predicates that assert one thing changes another.
const CAUSAL_PREDICATES = new Set(["reducesExposureTo", "contributesTo", "causes", "increases", "reduces", "mitigates", "protectsAgainst"]);
const KINDS = new Set(["decision", "alias", "homonym", "tag", "statement", "companion", "rule", "source", "framework mapping", "link"]);

const sha = s => crypto.createHash("sha256").update(String(s)).digest("hex");
const canon = v => Array.isArray(v) ? "[" + v.map(canon).join(",") + "]"
  : v && typeof v === "object" ? "{" + Object.keys(v).sort().map(k => JSON.stringify(k) + ":" + canon(v[k])).join(",") + "}"
  : JSON.stringify(v === undefined ? null : v);
const contentHash = content => sha(canon(content));

function route(item, opts) {
  const inForce = opts && typeof opts.inForce === "boolean" ? opts.inForce : IN_FORCE;
  const m = item && item.meta, reasons = [], blocks = [];
  const out = (r, extra) => Object.assign({ id: item && item.id, route: r, reasons, releaseBlocks: blocks, inForce, promotes: false }, extra || {});
  if (!m || !KINDS.has(m.kind)) { reasons.push("Its kind is missing or unknown, so it is read on its own."); return out("individual"); }
  if (!m.contentHash) { reasons.push("It has no content hash, so an approval could not be bound to what was read."); return out("individual"); }

  // Release blocks hold whatever the reading says: a positive recommendation never lifts them.
  if (m.sourcesFailed && m.sourcesFailed.length) blocks.push(`A source check has not passed (${m.sourcesFailed.join(", ")}); the item cannot be released until it does.`);
  if (m.materialQualifiersMissing && m.materialQualifiersMissing.length) blocks.push(`A material qualifier is not active beside it (${m.materialQualifiersMissing.join(", ")}); the statement would read wrongly without it.`);
  if (m.kind === "link" && m.targetStatus !== "approved") blocks.push("It points to a concept that is still a draft: the link stays out of release in both directions, with anything derived from it.");

  switch (m.kind) {
    case "decision": reasons.push(m.governance ? "A governance decision that changes how approvals work is read on its own." : "A decision is read on its own."); return out("individual");
    case "alias": reasons.push("An other name changes an approved concept: its content hash changes and its approval lapses until it is approved again."); return out("individual");
    case "rule": reasons.push("A reasoning rule is read on its own; it runs only on synthetic cases until then."); return out("individual");
    case "framework mapping": reasons.push("A reading against India's Climate Finance Taxonomy is a finance reading: read on its own, officialClassification stays null."); return out("individual");
    case "link": reasons.push("A withheld link is read on its own."); return out("individual");
    case "source": reasons.push("A source check that has not passed is resolved by the check, not by approval."); return out("individual");
    case "homonym":
      if (m.changesConcept) { reasons.push("It would change an approved concept."); return out("individual"); }
      reasons.push("A record of a word's senses changes no concept; read as one group with the other sense records.");
      return out("group", { groupKey: "search:senses" });
    case "companion":
      if (m.material) { reasons.push("A material qualifier changes how its statement reads: read on its own, with its statement."); return out("individual"); }
      if (!m.parent) { reasons.push("It names no parent statement."); return out("individual"); }
      reasons.push(`Not marked material: read as one group with its parent statement ${m.parent}, and held if the parent is held.`);
      return out("group", { groupKey: "companions:" + m.parent });
    case "statement": {
      if (blocks.length) reasons.push("It has a release block.");
      if (m.sourcesFailed && m.sourcesFailed.length) reasons.push("It rests on a source that has not passed its check.");
      if (m.materialQualifiers && m.materialQualifiers.length) reasons.push(`It carries a material qualifier (${m.materialQualifiers.join(", ")}).`);
      if (CAUSAL_PREDICATES.has(m.predicate)) reasons.push(`It asserts that one thing changes another (${m.predicate}).`);
      const sens = (m.dimensions || []).filter(d => SENSITIVE_DIMENSIONS[d] && !(m.finance && (d === "T11" || d === "T12")));
      if (sens.length) reasons.push(`It ${sens.map(d => SENSITIVE_DIMENSIONS[d]).join("; ")}.`);
      if (m.finance) reasons.push("It concerns money or a finance framework.");
      if (m.reportsDelivery) reasons.push("It reports what was delivered or how far along it is (a status claim, bound to its date).");
      if (m.conflict) reasons.push("Its sources disagree.");
      if (reasons.length) return out("individual");
      if (!m.group) { reasons.push("It names no investigation to be grouped in."); return out("individual"); }
      reasons.push(`A descriptive statement with no material qualifier, causal claim or sensitive subject: read as one group with the other statements of ${m.group}.`);
      return out("group", { groupKey: "statements:" + m.group });
    }
    case "tag": {
      if (m.match === "control") { reasons.push("A control item: inspected on its own, kept outside every batch, and it never creates a tag."); return out("control"); }
      const need = ["collection", "fieldPath", "mappingVersion", "concept", "dimension", "match"];
      const missing = need.filter(k => !m[k]);
      if (missing.length) { reasons.push(`Its ${missing.join(", ")} ${missing.length > 1 ? "are" : "is"} missing.`); return out("individual"); }
      if (SENSITIVE_DIMENSIONS[m.dimension]) { reasons.push(`It ${SENSITIVE_DIMENSIONS[m.dimension]}; a direct match does not lower that.`); return out("individual"); }
      if (m.match !== "direct" || !m.exact) { reasons.push("It matches a word, not an exact controlled value: read on its own."); return out("individual"); }
      reasons.push("An exact controlled value: grouped with identical matches (same collection, field, mapping version and concept).");
      return out("cohort", { cohortKey: [m.collection, m.fieldPath, m.mappingVersion, m.concept].join(" | ") });
    }
  }
  reasons.push("Unknown kind."); return out("individual");
}

// Groups and cohorts: membership with content hashes, a reproducible sample and the cohort hash.
function plan(items, opts) {
  const inForce = opts && typeof opts.inForce === "boolean" ? opts.inForce : IN_FORCE;
  const routed = items.map(i => Object.assign({ item: i }, route(i, { inForce })));
  const groups = {}, cohorts = {};
  for (const r of routed) {
    const member = { id: r.id, contentHash: r.item.meta && r.item.meta.contentHash };
    if (r.route === "group") (groups[r.groupKey] = groups[r.groupKey] || { key: r.groupKey, members: [] }).members.push(member);
    if (r.route === "cohort") (cohorts[r.cohortKey] = cohorts[r.cohortKey] || { key: r.cohortKey, members: [] }).members.push(member);
  }
  for (const g of Object.values(groups)) Object.assign(g, { hash: membershipHash(g.members), exclusions: [], exceptions: [] });
  for (const c of Object.values(cohorts)) Object.assign(c, { hash: membershipHash(c.members), sample: sample(c) });
  const count = k => routed.filter(r => r.route === k).length;
  const ng = Object.keys(groups).length, nc = Object.keys(cohorts).length;
  return {
    version: VERSION, inForce, currentRule: inForce ? CURRENT_RULE : ADVISORY_RULE, routed, groups: Object.values(groups), cohorts: Object.values(cohorts),
    workload: {
      before: { decisions: items.length, itemsRead: items.length, note: "One recorded decision per item (the rule in force)." },
      after: { decisions: count("individual") + ng + nc, individual: count("individual"), groupDecisions: ng, cohortDecisions: nc, controlsInspected: count("control"),
        itemsRead: count("individual") + count("group") + count("control") + Object.values(cohorts).reduce((n, c) => n + c.sample.length, 0),
        note: "Controls are read one by one and never become decisions about tags. Every group item is still read; a cohort is read through its sample." }
    },
    releaseBlocked: routed.filter(r => r.releaseBlocks.length).map(r => ({ id: r.id, blocks: r.releaseBlocks }))
  };
}
function membershipHash(members) { return sha(members.map(m => m.id + ":" + m.contentHash).sort().join("\n")); }
// A reproducible sample: members ordered by sha256(cohort hash + id); the first five, or all if fewer.
// Five is a workflow minimum. It gives no statistical assurance about the members not read.
function sample(cohort) {
  const seed = membershipHash(cohort.members);
  return cohort.members.map(m => m.id).sort((a, b) => sha(seed + a) < sha(seed + b) ? -1 : 1).slice(0, Math.min(SAMPLE_MIN, cohort.members.length));
}

// What a reading of a cohort's sample and the controls would mean. results: { id: "pass" | "fail" }.
// Any failure, any unread sample item or any failed control escalates the whole cohort to individual review.
function evaluateCohort(cohort, results, controls) {
  const why = [];
  for (const id of cohort.sample) { if (!results || !results[id]) why.push(`${id} in the sample was not read.`); else if (results[id] !== "pass") why.push(`${id} in the sample did not pass.`); }
  if (membershipHash(cohort.members) !== cohort.hash) why.push("The cohort's membership changed after its sample was drawn.");
  for (const c of controls || []) if (!c.ok) why.push(`Control ${c.id} failed: ${c.why}`);
  return { cohort: cohort.key, escalate: why.length > 0, to: why.length ? "individual" : "cohort", reasons: why,
    promotes: false, note: "A passing sample lets a person record one cohort decision; it approves nothing by itself." };
}

// Controls. Every control asks whether one field value alone establishes a concept. Its correct reading is that it
// does not ("Underway" alone proves neither pilot nor operational; "season" alone proves neither pre-season nor
// during-event). reading: "accept" | "reject"; a pair answered "reject, reject" is the expected reading.
function evaluateControl(id, reading) {
  if (reading === "reject") return { id, ok: true, liveTag: false, why: "The field value alone does not establish the concept." };
  if (reading === "accept") return { id, ok: false, liveTag: false, why: "Accepted a concept the field value alone cannot establish." };
  return { id, ok: false, liveTag: false, why: "Not read." };
}
function evaluatePair(ids, readings) {
  const res = ids.map(id => evaluateControl(id, readings[id]));
  const accepted = ids.filter(id => readings[id] === "accept");
  return { pair: ids, ok: res.every(r => r.ok), neitherAccepted: accepted.length === 0, bothAccepted: accepted.length === ids.length && ids.length > 1, liveTags: 0, results: res };
}

// Binding: an approval names the content hash and source versions it read; any change invalidates it.
function bind(item) { return { id: item.id, contentHash: item.meta && item.meta.contentHash, sources: (item.meta && item.meta.sourceVersions) || [] }; }
function stillValid(binding, item) {
  const now = bind(item);
  if (binding.id !== now.id || !binding.contentHash || binding.contentHash !== now.contentHash) return { valid: false, why: "The item's content changed after it was read." };
  if (canon(binding.sources) !== canon(now.sources)) return { valid: false, why: "A source version changed after it was read." };
  return { valid: true };
}
// A group decision covers exactly the members it listed, by id and content hash. A record added later is not covered.
function covers(groupDecision, item) {
  const m = (groupDecision.members || []).find(x => x.id === item.id);
  if (!m) return { covered: false, why: "Not a member when the group was decided: it needs its own reading." };
  if (m.contentHash !== (item.meta && item.meta.contentHash)) return { covered: false, why: "Changed since the group was decided." };
  return { covered: true };
}

module.exports = { VERSION, IN_FORCE, IN_FORCE_FROM, ADVISORY_RULE, CURRENT_RULE, SAMPLE_MIN, SENSITIVE_DIMENSIONS, CAUSAL_PREDICATES, contentHash, canon, route, plan, sample, membershipHash, evaluateCohort, evaluateControl, evaluatePair, bind, stillValid, covers };
