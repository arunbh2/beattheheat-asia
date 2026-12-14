// Common Shade: checks for "Assess a heat investment" (/plan/investment/). The pure rules first (plan/investment/core.js):
// the comparison oracle with hard-coded expectations, invariance, edge cases, the record, import, A, D and E; then the
// definitions (tools/heat-investment-text.js) for completeness; then the built pages: routes, blank worksheets, no
// fabricated assessment, no user data in any public file, the method gate and the links into the rest of the site.
"use strict";
const fs = require("fs"), path = require("path");
const ROOT = path.join(__dirname, "..");
const H = require("../plan/investment/review-core.js");
const T = require("./heat-investment-text.js");
let fails = 0, passes = 0;
const ok = (c, m) => { if (c) passes++; else { fails++; console.log("FAIL " + m); } };
const near = (a, b, m, e) => ok(typeof a === "number" && Math.abs(a - b) < (e || 1e-4), m + " (got " + a + ", expected " + b + ")");

// ---------- C7: the comparison oracle ----------
function fixture(A, B, w, extra) {
  const a = H.blankAssessment("t", "2026-12-14");
  a.decision = "test";
  a.compare = { criteria: { capex: { active: true, kind: "rubric" }, opex: { active: true, kind: "rubric" } }, anchors: {}, scenarios: [{ id: "s1", weights: { capex: String(w[0]), opex: String(w[1]) } }], objective: "o", confirmed: true, mode: "numeric" };
  for (const k of H.CRITERIA) if (k !== "capex" && k !== "opex") a.compare.criteria[k] = { active: false, kind: "qualitative" };
  const cell = v => Array.isArray(v) ? { value: String(v[0]), valueHigh: String(v[1]) } : { value: String(v) };
  a.options = [{ id: "a", label: "A", gates: {}, cells: { capex: cell(A[0]), opex: cell(A[1]) }, costs: {} }, { id: "b", label: "B", gates: {}, cells: { capex: cell(B[0]), opex: cell(B[1]) }, costs: {} }];
  if (extra) extra(a);
  return a;
}
let r = H.evaluate(fixture([80, 40], [50, 90], [60, 40]), "s1", []);
ok(r.ranked && r.status === "", "oracle 60/40 ranks");
near(r.rows[0].total, 64, "A total at 60/40"); near(r.rows[1].total, 66, "B total at 60/40");
ok(r.order[0] === "b", "B first at 60/40");
r = H.evaluate(fixture([80, 40], [50, 90], [72, 40]), "s1", []);
near(r.rows[0].total, 65.7142857, "A total at 72/40"); near(r.rows[1].total, 64.2857143, "B total at 72/40");
ok(r.order[0] === "a", "A first at 72/40");
const sp = H.switchPoint({ capex: 80, opex: 40 }, { capex: 50, opex: 90 }, { capex: 60, opex: 40 }, "capex");
ok(sp.kind === "crossing", "switch point found"); near(sp.r, 200 / 3, "switch raw weight 66 2/3"); near(sp.share, 0.625, "switch share 62.5%");
const sh = H.normalise({ capex: 62.5, opex: 37.5 });
near(H.total({ capex: 80, opex: 40 }, sh), 65, "A at 62.5/37.5"); near(H.total({ capex: 50, opex: 90 }, sh), 65, "B at 62.5/37.5");
r = H.evaluate(fixture([[70, 90], 40], [50, 90], [60, 40]), "s1", []);
near(r.rows[0].low, 58, "A low bound"); near(r.rows[0].high, 70, "A high bound");
ok(r.rows[0].total === null && r.status === "ranges", "a range gives no single total");
ok(r.overlap.length === 1 && H.reading(r) === "Evidence ranges overlap", "overlapping ranges read as overlap");
const cv = H.linearValue(125, 200, 100); ok(cv.ok, "cost direction value"); near(cv.value, 75, "cost direction 200 to 100 at 125");
// invariance: scaling every raw weight, reordering options, adding an irrelevant inactive criterion, adding a third option with fixed anchors
r = H.evaluate(fixture([80, 40], [50, 90], [6, 4]), "s1", []); near(r.rows[0].total, 64, "scaling weights changes nothing");
const swapped = fixture([50, 90], [80, 40], [60, 40]); swapped.options[0].id = "b"; swapped.options[1].id = "a";
r = H.evaluate(swapped, "s1", []); ok(r.order[0] === "b", "option order does not change the result");
const lin = fixture([0, 40], [0, 90], [60, 40], a => { a.compare.criteria.capex.kind = "linear"; a.compare.anchors.capex = { least: "200", most: "100" }; a.options[0].cells.capex = { observed: "125" }; a.options[1].cells.capex = { observed: "200" }; });
r = H.evaluate(lin, "s1", []); near(r.rows[0].lo.capex, 75, "linear value in a comparison");
const third = JSON.parse(JSON.stringify(lin)); third.options.push({ id: "c", label: "C", gates: {}, cells: { capex: { observed: "100" }, opex: { value: "10" } }, costs: {} });
const r3 = H.evaluate(H.clean(third), "s1", []); near(r3.rows[0].lo.capex, 75, "adding an option leaves fixed-anchor values unchanged");
// edge cases
ok(H.linearValue(5, 3, 3).why === "equal-anchors", "equal anchors refused");
ok(H.linearValue(250, 200, 100).why === "out-of-range", "outside anchors never silently clipped");
const sat = H.linearValue(250, 200, 100, true); ok(sat.ok && sat.saturated && sat.value === 0, "saturation only when recorded");
ok(H.linearValue("", 200, 100).why === "missing", "blank is missing, never zero");
ok(H.linearValue("1,250", 2000, 1000).ok, "thousands separators read");
r = H.evaluate(fixture([80, 40], [50, 90], [0, 0]), "s1", []); ok(r.status === "weights" && !r.ranked, "nothing computed when W is 0");
r = H.evaluate(fixture([80, 40], [50, 90], ["", 40]), "s1", []); ok(r.status === "weights", "a blank weight is not zero");
r = H.evaluate(fixture([80, 40], [50, 90], [-1, 40]), "s1", []); ok(r.status === "weights", "a negative weight refused");
r = H.evaluate(fixture([80, 40], ["", 90], [60, 40]), "s1", []); ok(r.status === "more-evidence" && r.rows[1].total === null && r.rows[1].low !== null, "unknown cell gives bounds, not a total");
ok(H.reading(r) === "More evidence needed", "unknown reads more evidence needed");
r = H.evaluate(fixture([80, 40], [80, 40], [60, 40]), "s1", []); ok(r.exactTie && r.tie && H.reading(r) === "More evidence needed", "a tie has no hidden tie-breaker");
r = H.evaluate(fixture([80, 40], [50, 90], [60, 40], a => { a.compare.confirmed = false; }), "s1", []); ok(r.status === "qualitative", "unconfirmed objective stays qualitative");
r = H.evaluate(fixture([80, 40], [50, 90], [60, 40], a => { a.options[0].gates = { harm: { status: "unmet" } }; }), "s1", ["harm"]);
ok(r.status === "fewer-than-two" && r.eligibility[0].status === "redesign", "an unmet gate means redesign before weights");
r = H.evaluate(fixture([80, 40], [50, 90], [60, 40], a => { a.options[0].gates = { harm: { status: "na" } }; a.options[1].gates = { harm: { status: "met" } }; }), "s1", ["harm"]);
ok(r.eligibility[0].status === "verify", "not applicable without a reason needs verification");
r = H.evaluate(fixture([80, 40], [50, 90], [60, 40]), "s1", []);
const sens = H.sensitivity(r.rows.filter(x => x.eligible), r.raw);
ok(sens.tests.length === 6 && !sens.stable, "x0.8, x1.2 and leave-one-out run; 60/40 order is not stable");
ok(H.reading(r, sens) === "Order changes with priorities", "unstable order is read as such");
const st = H.evaluate(fixture([90, 90], [50, 40], [60, 40]), "s1", []);
ok(H.reading(st, H.sensitivity(st.rows, st.raw)) === "Preferred under these assumptions", "a dominating option reads preferred under these assumptions");
ok(H.switchPoint({ capex: 1, opex: 1 }, { capex: 1, opex: 1 }, { capex: 1, opex: 1 }, "capex").kind === "tied-everywhere", "identical options tie everywhere");
ok(H.switchPoint({ capex: 90, opex: 90 }, { capex: 50, opex: 40 }, { capex: 60, opex: 40 }, "capex").kind === "no-crossing", "dominance has no crossing");
ok(H.switchPoint({ capex: 80, opex: 40 }, { capex: 50, opex: 90 }, { capex: 60, opex: 40 }, "capex", { min: 0, max: 50 }).kind === "outside-range", "a crossing outside the tested range is named");

// ---------- the record and the store ----------
ok(H.readStore(null).state === "none" && H.readStore("{").state === "malformed", "store: none and malformed");
ok(H.readStore(JSON.stringify({ format: H.FORMAT, version: 99, assessments: [] })).state === "unsupported", "store: newer version refused");
ok(H.readStore(H.writeStore([H.blankAssessment("a1", "2026-12-14")], 1)).state === "empty", "an untouched blank is not work");
const w1 = H.blankAssessment("a1", "2026-12-14"); w1.keep = "x";
ok(H.readStore(H.writeStore([w1], 1)).state === "work", "a started assessment is work");
ok(!H.readImport('{"format":"common-shade-heat-assessment","version":1,"assessments":[{"id":"a","__proto__":{"x":1}}]}').ok, "import refuses __proto__");
ok(!H.readImport(JSON.stringify({ format: H.FORMAT, version: 1, assessments: [w1, w1] })).ok, "import refuses duplicate ids");
ok(!H.readImport(JSON.stringify({ format: "other", version: 1, assessments: [w1] })).ok, "import refuses another format");
ok(H.readImport(JSON.stringify({ format: H.FORMAT, version: 1, assessments: [w1] })).ok, "import accepts its own file");
const dirty = H.clean({ id: "a1", title: "<script>x</script>", sector: "nope", unknownKey: 1, domains: { d1: { state: "made-up" } } });
ok(!("unknownKey" in dirty) && dirty.sector === "" && dirty.domains.d1.state === "unanswered", "clean drops unknown keys and states");
ok(H.esc("<a>") === "&lt;a&gt;" && H.csvCell("=1+1") === "\"'=1+1\"", "escaping and spreadsheet formula guard");
ok(H.note(H.blankAssessment("a2", "2026-12-14"), {}).blank === true, "a blank assessment produces no note");
const n1 = H.note(w1, { domainIds: T.DOMAINS.map(d => d.id) }); ok(!n1.blank && n1.gaps.length > 0, "a thin assessment lists its gaps");
const rv = JSON.parse(JSON.stringify(w1)); rv.note.reviewed = { rev: H.rev(H.noteInputs(H.clean(rv))) }; ok(!H.note(H.clean(rv), {}).stale, "a reviewed note is current");
rv.decision = "changed"; ok(H.note(H.clean(rv), {}).stale, "a change after review flags the note as stale");
const pd = H.planDiff({ levers: ["shade"] }, ["shade", "water", "water"]); ok(pd.add.join() === "water" && pd.already.join() === "shade", "plan diff never inserts twice");

// ---------- A ----------
const g = H.blankAssessment("g", "2026-12-14");
g.domains = { d1: { state: "reported", barrier: true }, d2: { state: "unknown" }, d3: { state: "conflicting" }, d4: { state: "supported", barrier: true } };
g.changes = [{ id: "c1", domain: "d4", status: "proposed" }];
const gi = H.genderItems(H.clean(g), ["d1", "d2", "d3", "d4"]);
ok(gi.drafts.join() === "d1" && gi.questions.join() === "d2" && gi.reviews.join() === "d3", "A: barrier to draft, unknown to question, conflict to review");
ok(H.confirmed(H.clean(g)).length === 0, "A: nothing is accepted for the user");
ok(H.influence({ state: "reported", response: "" }) === "not recorded", "A: attendance alone never establishes influence");
ok(H.coveredMinutes([{ id: "p1", start: "22:00", end: "02:00" }, { id: "p2", start: "01:00", end: "03:00" }]) === 300, "A: overlapping periods across midnight counted once");
ok(H.overlaps([{ id: "p1", start: "22:00", end: "02:00" }, { id: "p2", start: "01:00", end: "03:00" }]).length === 1, "A: overlap across midnight found");

// ---------- D ----------
const wch = { mode: "design", stages: { risk: { plan: "arranged", tested: "2026-03" }, monitor: { plan: "arranged" }, communicate: { plan: "gap" }, able: { plan: "arranged" } } };
const c1 = H.chain(wch); ok(c1.first === "communicate" && c1.untested.join() === "monitor,able", "D: earliest unresolved stage; arranged without a test is flagged");
const ev = { mode: "event", stages: { risk: { event: "observed" }, monitor: { event: "partly" }, protect: { event: "observed" } } };
ok(H.chain(ev).first === "monitor", "D: later success never certifies an earlier stage");
ok(H.margin("2026-05-01T10:00", "2026-05-01T12:00Z", 30).state === "unknown", "D: a time with no zone is refused");
const m1 = H.margin("2026-05-01T10:00+05:30", "2026-05-01T05:00Z", 90); ok(m1.state === "shortfall" && m1.margin === -60, "D: time zones honoured; negative margin is a shortfall");
ok(H.margin("2026-05-01T10:00Z", "2026-05-01T09:00Z", 0).state === "inconsistent", "D: action before warning is inconsistent");
const rc = H.reach({ denominator: "1000", threshold: "10", any: "500", channels: [{ id: "sms", reached: "400" }, { id: "radio", reached: "300" }, { id: "x", reached: "5" }] });
ok(rc.any.rate === 0.5 && rc.channels[2].state === "small", "D: any-channel entered once, small cells flagged");
ok(H.reach({ denominator: "1000", any: "300", channels: [{ id: "sms", reached: "400" }] }).any.state === "impossible", "D: any-channel fewer than one channel refused");
ok(H.reach({ channels: [] }).state === "no-denominator", "D: no denominator, no rate");

// ---------- E ----------
ok(H.proportion(0, 10).value === 0, "E: a zero numerator is valid"); ok(H.proportion("", 10).state === "missing", "E: blank never becomes zero");
ok(H.proportion(1, 0).state === "undefined" && H.proportion(11, 10).state === "impossible", "E: zero denominator undefined; n > d impossible");
near(H.compute({ calc: "gap" }, { n1: 6, d1: 10, n2: 4, d2: 10 }).value, 20, "E: a gap in percentage points");
ok(H.compute({ calc: "change" }, { before: 30, after: 20, unitBefore: "minutes", unitAfter: "hours" }).state === "incompatible", "E: incompatible units refused");
ok(H.suggest(T.INDICATORS, "water").length === 3, "E: a minimal set of three for a sector");
ok(H.search(T.INDICATORS, "warning", { domain: "preparedness" }).length >= 0 && H.search(T.INDICATORS, "", { domain: "income" }).length === 2, "E: search and filters");

// ---------- the definitions ----------
const doms = {}; T.INDICATORS.forEach(d => { doms[d.domain] = (doms[d.domain] || 0) + 1; });
ok(T.IND_DOMAINS.every(([k]) => doms[k] >= 2), "E: at least two definitions in each of the nine domains");
ok(T.INDICATORS.length >= 18, "E: at least 18 definitions");
T.INDICATORS.forEach(d => T.IND_FIELDS.forEach(f => ok(d[f] != null && d[f] !== "", "E: " + d.id + " has " + f)));
T.INDICATORS.forEach(d => ok(d.values === null, "E: " + d.id + " carries no values"));
ok(new Set(T.INDICATORS.map(d => d.id)).size === T.INDICATORS.length, "E: unique indicator ids");
ok(T.SECTOR_LIST.map(s => s.slug).join() === H.SECTORS.join(), "B: six sectors, same order as the engine");
T.SECTOR_LIST.forEach(s => {
  ok(s.prompts.length >= 5 && s.pairs.length >= 2 && s.pathways.length >= 2 && s.pathways.some(p => p[0] === "Operational"), "B: " + s.slug + " has prompts, two compound pairs and an operational alternative");
  ok(s.indicators.length >= 2 && s.indicators.every(id => T.INDICATORS.some(d => d.id === id)), "B: " + s.slug + " indicators exist");
  ok(s.decision && s.unit && s.gender && s.critical && s.maintain && s.delivery.length, "B: " + s.slug + " is complete");
});
ok(T.CRITERIA.map(c => c.id).join() === H.CRITERIA.join(), "C: eleven criteria, same order as the engine");
T.CRITERIA.forEach(c => ok(c.def && c.q && c.dir && c.least && c.mid && c.most, "C: " + c.id + " has a definition, question, direction and three anchors"));
ok(T.STAGE_LIST.map(s => s.id).join() === H.STAGES.join(), "D: six stages, same order as the engine");
ok(T.DOMAINS.length === 10 && T.DOMAINS.every(d => d.q && d.follow && d.evidence && d.response && d.basis && (d.basis.src || /Common Shade design choice/.test(d.basis.why))), "A: ten domains, each with its basis");
ok(T.TRACE.every(t => t.basis || t.kind === "design"), "method: every row names a source or is a design choice");
ok(T.QUICK.length === 3 && T.OPEN.first === "What needs to keep working during extreme heat?", "opening: the first question and three quick questions");
ok(T.CAPS.map(c => c.id).join("") === "ABCDE", "capability manifest A to E");

// ---------- the funding case review (Phase 5.3), isolated synthetic fixtures only ----------
{
  const L = (id, o) => Object.assign({ id, view: "budget", recur: "one-off", currency: "XXX", year: "2026" }, o);
  const base = () => [L("k1", { desc: "direct", amount: "100", alloc: "direct", reason: "r", ref: "doc" }), L("k2", { desc: "shared", amount: "200", alloc: "shared", share: "25", reason: "r", ref: "d", restUnrelated: true }), L("k3", { amount: "100", alloc: "unresolved" }), L("k4", { amount: "100", alloc: "unrelated", reason: "known other use" })];
  let c = H.traceCosts(base(), "budget", "one-off");
  ok(c.state === "ok" && c.total === 500 && c.documented === 150 && c.unresolved === 100 && c.unrelated === 250 && c.share === 30, "09.2: 500 total, 150 documented, 100 unresolved, 250 unrelated, share 30%");
  let x = base(); x[1].ref = ""; c = H.traceCosts(x, "budget", "one-off");
  ok(c.state === "ok" && c.documented === 100 && c.unresolved === 300 && c.share === 20, "09.2: without split evidence the shared 200 is unresolved");
  x = base(); x[0].amount = ""; ok(H.traceCosts(x, "budget", "one-off").state === "withheld", "09.2: a missing amount withholds the share");
  ok(H.traceCosts([L("z", { amount: "0", alloc: "direct", reason: "r", ref: "d" })], "budget", "one-off").state === "withheld", "09.2: a zero total withholds the share");
  x = base(); x[2].year = "2025"; ok(H.traceCosts(x, "budget", "one-off").state === "withheld", "09.2: different price years withheld");
  x = base(); x[2].currency = "YYY"; ok(H.traceCosts(x, "budget", "one-off").state === "withheld", "09.2: different currencies withheld, never converted");
  x = base(); x[1].share = "150"; ok(H.traceCosts(x, "budget", "one-off").state === "withheld", "09.2: an invalid split withheld");
  x = base(); x[2].parent = "k1"; ok(H.traceCosts(x, "budget", "one-off").state === "withheld", "09.2: an overlapping line withheld");
  x = base(); x[3].amount = "-50"; ok(H.traceCosts(x, "budget", "one-off").state === "withheld", "09.2: an unreconciled refund withheld");
  x = base().concat([L("k5", { view: "actual", amount: "999", alloc: "direct", reason: "r", ref: "d" }), L("k6", { recur: "recurrent", amount: "50", alloc: "direct", reason: "r", ref: "d" })]);
  ok(H.traceCosts(x, "budget", "one-off").total === 500 && H.traceCosts(x, "actual", "one-off").total === 999 && H.traceCosts(x, "budget", "recurrent").total === 50, "06: views and one-off or recurrent are never added together");
  // 09.3: a revenue share alone tags nothing; a projection never reads as observed
  const rv = H.cleanReview({ turnover: { answer: "most revenue from the cooling line", state: "reported" }, costs: base() });
  ok(H.traceCosts(rv.costs, "budget", "one-off").share === 30, "09.3: turnover leaves the documented share unchanged");
  const proj = H.claimRead({ path: "plan", projected: "fewer hot hours", target: "", observed: "" });
  ok(!proj.observed && proj.change.state === "missing", "09.3: a projection with no observed value stays a hypothesis");
  // 09B.1 to 09B.3: outputs, outcomes and like with like
  ok(H.claimRead({ provided: "roofs installed", could: "area covered" }).outputOnly, "09B.1: delivery only, comfort left unmeasured");
  const cls = H.cleanReview({ claims: [{ id: "m1", path: "after", target: "28", oValue: "29", oUnit: "C", bValue: "31", bUnit: "C", bMeasure: "indoor air", oMeasure: "indoor air", bPlace: "classroom", oPlace: "classroom", bSeason: "May", oSeason: "May", bHours: "13-15", oHours: "13-15", bGroup: "pupils", oGroup: "pupils", changed: "cooler room" }] }).claims[0];
  const rc = H.claimRead(cls); ok(rc.change.state === "ok" && rc.change.value === -2 && rc.expected === "28", "09B.2: a like-with-like change computed; target and observed kept apart");
  const back = H.cleanReview(JSON.parse(JSON.stringify(H.cleanReview({ claims: [cls] })))).claims[0];
  ok(back.target === "28" && back.oValue === "29", "09B.2: target and observed survive export and reimport");
  const mix = Object.assign({}, cls, { bMeasure: "roof surface", oMeasure: "indoor air" });
  ok(H.claimChange(mix).state === "not-comparable" && /differs/.test(H.claimChange(mix).why.join(" ")), "09B.3: roof surface against indoor air is blocked, with the reason");
  // 09A: risk pathways
  const hz = { level: "regional" };
  const rr = H.cleanReview({ risk: { hazard: hz, boundary: { life: "30", financing: "3" }, sites: { mode: "network", assessed: "1", unassessed: "11 sites", outlier: "the site with the only backup" } } });
  const fl = H.boundaryFlags(rr).join(" ");
  ok(/regional/i.test(fl) && /no indoor temperature, local loss or low-risk label/.test(fl), "09A.1: only regional evidence, no indoor or low-risk reading");
  ok(/useful life/.test(fl) && /funding ends/.test(fl), "09A.6: a short grant on a long-lived asset stays open");
  ok(/11 sites/.test(fl) && /only backup/.test(fl), "09A.8: unassessed sites and the critical exception stay visible");
  const same = H.cleanReview({ pathways: [{ id: "w1", func: "cooling", exposed: "users", evidence: "x", state: "reported", control: "generator on the same grid", controlState: "proposed", sameInput: true, critical: true }] }).pathways[0];
  const rs = H.routeRisk(same, {}); ok(rs.route === "depth" && rs.triggers.some(t => /same supply/.test(t)) && rs.triggers.some(t => /critical dependency/.test(t)), "09A.2 and 09A.4: same supply and untested critical fallback go to review in depth");
  const staff = H.cleanReview(JSON.parse(JSON.stringify({ pathways: [{ id: "w2", exposed: "workforce", disruption: "staff cannot reach the site", consequence: "service stops" }] }))).pathways[0];
  ok(staff.exposed === "workforce" && staff.disruption && staff.consequence, "09A.3: an indirect disruption is kept");
  ok(H.routeRisk(H.cleanReview({ pathways: [{ id: "w3", func: "f", exposed: "users", evidence: "e", state: "supported", monitorBasis: "b", monitorRole: "r" }] }).pathways[0], {}).route === "open", "05A: Monitor needs a basis, a role and a date");
  ok(H.routeRisk(H.cleanReview({ pathways: [{ id: "w3", func: "f", exposed: "users", evidence: "e", state: "supported", monitorBasis: "b", monitorRole: "r", monitorDate: "2027-03-01" }] }).pathways[0], {}).route === "monitor", "05A: Monitor with basis, role and date");
  // 09A.4: the comparison never changes with the review
  const fx = fixture([80, 40], [50, 90], [60, 40]), before = JSON.stringify(H.evaluate(H.clean(fx), "s1", []));
  fx.review = { pathways: [same] }; ok(JSON.stringify(H.evaluate(H.clean(fx), "s1", [])) === before, "09A.4 and 09B.4: the comparison result is unchanged by the review");
  // 09A.5 and 09B.6: one expense shared by pathways or sites is counted once
  const lc = H.linkedCost([{ cost: "k1" }, { cost: "k1" }, { cost: "k1" }], base()); ok(lc.lines === 1 && lc.total === 100, "09A.5: a shared expense is counted once");
  // 09A.7: a drill and a real event both kept
  const ev = H.cleanReview({ events: [{ id: "e1", kind: "drill", date: "2026-04-01" }, { id: "e2", kind: "event", date: "2026-05-10", failed: "fallback", corrective: "move the pump" }] }).events;
  ok(ev.length === 2 && ev[0].kind === "drill" && ev[1].kind === "event" && ev[1].corrective, "09A.7: drill and event kept apart with the corrective action");
  // 09B.5: a closing repair window
  const tf = H.timingFlags(H.cleanReview({ budget: { next: "2027-04", timing: { choice: "next", close: "2027-01" } } })).join(" ");
  ok(/closes before the next budget decision/.test(tf) && !/saving/i.test(tf), "09B.5: the missed sequencing is shown, with no savings invented");
  // 09B.6 and 09B.7: who controls it, a limit without its document
  const tk = H.fundingTalks(H.cleanReview({ budget: { reason: "limit", standard: "yes", f: { control: { a: "no" } } } }));
  ok(tk.shown.some(t => t.k === "limit" && /document/.test(t.missing)) && tk.shown.some(t => t.k === "shared"), "09B.6 and 09B.7: an unsupported limit stays unverified; a supplier-held asset leads to a shared conversation");
  ok(tk.shown.length <= 2, "06B: at most two conversations shown");
  // 09B.8: a funding route never marks an action financed
  const af = H.cleanReview({ funding: { copied: "2026-12-14", items: [{ id: "f1", ref: "x", title: "route", status: "budget" }] }, actions: [{ id: "a1", status: "financed", agreed: "service head" }] });
  ok(H.actionStatus(af.actions[0]).status === "agreed" && /payer/.test(H.actionStatus(af.actions[0]).notes.join(" ")), "09B.8: financed needs a payer and a linked cost, never a route under review");
  ok(H.actionStatus({ status: "shown", agreed: "a", payer: "p", cost: "k1", proof: "test record" }).status === "tested", "07A: shown to work needs its indicator");
  // 09.1 and 09.5: old records, other modules, stale selection, no default judgement
  const old = H.blankAssessment("hia-old", "2026-11-01"); delete old.review;
  const co = H.clean(old); ok(co.review === null && !H.fundingCase(co).blank === false, "09.1: an assessment with no review opens intact");
  const full = H.blankAssessment("hia-r", "2026-12-14"); full.decision = "d"; full.options = [{ id: "o1", label: "A", gates: { access: { status: "unmet" } }, cells: {}, costs: {} }, { id: "o2", label: "B", gates: {}, cells: {}, costs: {} }];
  full.review = { option: "o1", costs: base(), pathways: [same], harms: [{ id: "h1", kind: "maintenance", group: "vendors", residual: "unpaid upkeep moves to vendors" }], agree: [{ id: "p1", asset: "roof", status: "requested" }] };
  full.note.selected = "o2";
  let fc = H.fundingCase(H.clean(full));
  ok(fc.selectionChanged, "09.1: a changed selection is flagged");
  ok(fc.stage.outcome === "" && fc.harms.length === 1 && fc.gates.length === 1, "09.5: no default positive judgement; open harm and unmet condition survive");
  ok(fc.priority && fc.priority.route.route === "depth" && fc.costs[0][0].share === 30, "09A.4: the funding case keeps the unresolved risk beside the traced costs");
  const viaOther = H.clean(Object.assign(JSON.parse(JSON.stringify(full)), { domains: { d1: { answer: "edited elsewhere" } } }));
  ok(viaOther.review.costs.length === 4 && viaOther.review.pathways.length === 1, "09.1: editing another module keeps the review");
  const imp = H.readImport(JSON.stringify({ format: H.FORMAT, version: H.SCHEMA, assessments: [H.clean(full)] }));
  ok(imp.ok && imp.list[0].review && imp.list[0].review.pathways[0].sameInput === true, "09A.2: the common failure survives export and import");
  ok(H.ROUTE.test("/plan/investment/review/"), "09.1: the review resumes through /my/");
  // the brief's fixed words
  ok(T.REVIEW.h1 === "What will this money change?" && T.REVIEW.intro === "Trace the proposed spending to the protection people could use. Record what still needs checking and who will take it forward.", "05: opening words");
  ok(T.REVIEW.shareLabel === "Share of the entered budget traced to heat protection", "06: the share's label");
  ok(Object.entries(T.REVIEW.outcomes).filter(([k]) => k).map(([, v]) => v).join("|") === "Seek more evidence|Revise the proposal|Take forward for review|Set aside", "07: the four outcomes");
  ok(T.REVIEW_TRACE.every(t => t.basis || t.kind === "design"), "method: every review row names a playbook or is a design choice");
  ok(T.CAPS.length === 5 && !T.CAPS.some(cp => cp.key === "review"), "08: five capabilities, no sixth pillar");
  ok(H.SECTORS.every(s => T.REVIEW.sector[s]) && T.REVIEW.school, "08A: a review prompt for each sector, and the school question");
}

// ---------- the built pages ----------
const read = p => { try { return fs.readFileSync(path.join(ROOT, p), "utf8"); } catch (e) { return null; } };
const pages = T.ROUTES.map(r => r.path).concat(T.SECTOR_LIST.map(s => T.BASE + "sectors/" + s.slug + "/"));
for (const p of pages) {
  const h = read(p.replace(/^\//, "") + "index.html");
  ok(h, "page built: " + p);
  if (!h) continue;
  ok(/class="[^"]*hia-method-link|href="\/plan\/investment\/method\/"/.test(h) || p.endsWith("/method/"), "links to the method: " + p);
  ok(!/data-cs-sample|Example assessment|worked example of an assessment/i.test(h), "no fabricated assessment: " + p);
  ok(h.includes("Draft for local review") || !p.endsWith("/note/"), "note page says draft for local review");
}
const home = read("plan/investment/index.html");
if (home) {
  ok(home.includes(T.OPEN.title) && home.includes(T.OPEN.lede) && home.includes(T.OPEN.first), "opening words on the page");
  T.QUICK.forEach(q => ok(home.includes(q.q), "quick question on the page: " + q.q));
  ok(/<ol[^>]*class="[^"]*hia-tasks/.test(home), "the five tasks as an ordered list");
}
const note = read("plan/investment/note/index.html");
if (note) { ok(note.includes("hia-note-blank"), "the note page has a blank state"); ok(note.includes('id="funding-case"') && note.includes('href="/plan/investment/review/"'), "08: the note offers Review the funding case"); }
const cmp = read("plan/investment/compare/index.html"); if (cmp) ok(cmp.includes('href="/plan/investment/review/"'), "08: the comparison links back to the review");
const rvp = read("plan/investment/review/index.html");
if (rvp) {
  ok(rvp.includes(T.REVIEW.intro) && rvp.includes('data-hia-page="review"'), "08: the review page and its opening");
  ok(/<noscript>[\s\S]*?hia-blank/.test(rvp) && /hia-print-only/.test(rvp), "08: blank worksheets without JavaScript and in print");
  const meth = read("plan/investment/method/index.html") || "", G = require("./source-gate.js");
  T.REVIEW_TRACE.filter(t => t.basis).forEach(t => { const src = G.get(t.basis), alt = t.alt && G.get(t.alt), shown = G.found(t.basis, t.terms) || (t.alt && G.found(t.alt, t.terms));
    if (!shown) ok(!(src && meth.includes(src.url)) && !(alt && meth.includes(alt.url)), "09.6: an unconfirmed playbook is not cited: " + t.basis); });
}
// nothing the user enters can reach a public file: the store key appears only in scripts and the method text
const pub = ["llms-full.txt", "llms.txt", "sitemap.xml"].map(read).filter(Boolean).join("\n");
ok(!/"assessments"\s*:\s*\[\s*\{/.test(pub), "no assessment in public files");
// the review's screen and reading load only where it is shown (review, note); every other page stays without them
for (const r of T.ROUTES.map(r => r.path).concat(T.SECTOR_LIST.map(x => T.BASE + "sectors/" + x.slug + "/"))) {
  const h = read(r.replace(/^\//, "") + "index.html"); if (!h) continue;
  const isRv = /\/review\/$/.test(r), isNote = /\/note\/$/.test(r), has = /review-(core|ui)\.js/.test(h), def = /"review":\{/.test(h), full = /"definition":/.test(h);
  ok(isRv ? /review-core\.js/.test(h) && /review-ui\.js/.test(h) && def && h.indexOf("review-ui.js") < h.indexOf("/investment.js") : isNote ? !has && def : !has && !def,
    "08: " + r + (isRv ? " loads the review's scripts before the page script, with its definitions" : isNote ? " carries the review's definitions and loads its scripts only on demand" : " carries no review scripts or definitions"));
  ok(/\/indicators\/$/.test(r) ? full : !full, "08: " + r + (/\/indicators\/$/.test(r) ? " carries the full indicator definitions" : " carries indicator ids and names only"));
}
const js = ["plan/investment/investment.js", "plan/investment/review-ui.js", "plan/investment/review-core.js"].map(read).join("\n");
if (js) {
  ok(!/fetch\(|XMLHttpRequest|sendBeacon|navigator\.sendBeacon|new Image\(/.test(js), "the page script makes no network call");
  ok(/rvLoad/.test(js) && /"\/plan\/investment\/" \+ n \+ "\.js"/.test(js) && /could not be loaded/.test(js), "08: the note loads the review's scripts from this site only, with a stated failure");
  ok(!/location\.(search|hash)\s*=|history\.(push|replace)State\([^)]*(answer|value|text)/.test(js), "the page script writes no answer into the address");
}
console.log((fails ? "FAIL" : "ok") + " check-heat-investment: " + passes + " passed, " + fails + " failed");
process.exit(fails ? 1 : 0);
