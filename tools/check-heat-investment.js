// Common Shade: checks for "Assess a heat investment" (/plan/investment/). The pure rules first (plan/investment/core.js):
// the comparison oracle with hard-coded expectations, invariance, edge cases, the record, import, A, D and E; then the
// definitions (tools/heat-investment-text.js) for completeness; then the built pages: routes, blank worksheets, no
// fabricated assessment, no user data in any public file, the method gate and the links into the rest of the site.
"use strict";
const fs = require("fs"), path = require("path");
const ROOT = path.join(__dirname, "..");
const H = require("../plan/investment/core.js");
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
if (note) ok(note.includes("hia-note-blank"), "the note page has a blank state");
// nothing the user enters can reach a public file: the store key appears only in scripts and the method text
const pub = ["llms-full.txt", "llms.txt", "sitemap.xml"].map(read).filter(Boolean).join("\n");
ok(!/"assessments"\s*:\s*\[\s*\{/.test(pub), "no assessment in public files");
const js = read("plan/investment/investment.js");
if (js) {
  ok(!/fetch\(|XMLHttpRequest|sendBeacon|navigator\.sendBeacon|new Image\(/.test(js), "the page script makes no network call");
  ok(!/location\.(search|hash)\s*=|history\.(push|replace)State\([^)]*(answer|value|text)/.test(js), "the page script writes no answer into the address");
}
console.log((fails ? "FAIL" : "ok") + " check-heat-investment: " + passes + " passed, " + fails + " failed");
process.exit(fails ? 1 : 0);
