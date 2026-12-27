// Common Shade: the bridge from a city's evidence to the solutions library and the planning workbook (Phase 3,
// December 2026). Fast, no browser. It checks the generated route against an oracle of its own, written from the raw
// files (data/core/*.json and research/2026-10/*_solutions.json with its link check), never through
// tools/city-solutions.js or tools/solution-records.js, so a mistake in those modules cannot hide itself here:
//   1. solutions/city-options.json holds exactly the chain the oracle computes (cities, cycles, options in editorial
//      order, every reason kept, each record's planner actions), and Akola's overwhelmed-clinic cycle gives the four
//      options the brief names, in that order, with the combined Akola and Amravati figure never cut to Akola alone
//   2. the library cards carry the same city:cycle tokens, every city page names the same number of options, and
//      the cities index has its labelled "Find a city" field
//   3. the production builder, run on fixtures: many-to-one (two options under one action), a repeated path
//      collapsed with both reasons kept, an unknown cycle and an unpublished option refused (negative controls)
//   4. the planner's link cleaner and the review route parser, lifted from script.js and plan/city-plan.js and run
//      on hostile input: nothing malformed is guessed, a library link never carries a city, ids are capped at three
//   5. none of the phrases the brief rules out ("best fit", "proven for this city", "AI recommended", "plan ready")
//      appears in the route's files or pages, and no option carries a score
// Fails, naming the city, cycle, option or file, when any of this drifts.
"use strict";
const ORIGIN = require("./site-origin.js");
const fs = require("fs"), path = require("path"), vm = require("vm");
const ROOT = path.join(__dirname, ".."), rd = f => fs.readFileSync(path.join(ROOT, f), "utf8"), J = f => JSON.parse(rd(f));
const fails = [], ok = (c, m) => { if (!c) fails.push(m); };

/* ---------------- 1. the oracle, from raw files ---------------- */
const status = fs.existsSync(path.join(ROOT, "research/2026-10/link-status.json")) ? J("research/2026-10/link-status.json") : {};
const passes = u => typeof u === "string" && u !== "" && status[u] !== "FAIL" && !new RegExp(String.raw`${ORIGIN.OWN_RE}`).test(u);
const text = x => !x ? "" : typeof x === "string" ? x : (x.text || x.result || x.risk || x.logic || x.specific || x.proposed || "");
// a record reaches the library when one of its lines still rests on a source that passed: an evidence line, an
// example (its own source or one named by id), or an effect (with no source of its own, or one that passed)
function reaches(rec) {
  if ((rec.evidence || []).some(e => e && e.source && passes(e.source.url))) return true;
  const byId = {}; (rec.sources || []).forEach(s => { if (s && s.id) byId[s.id] = s; });
  if ((rec.examples || []).some(x => { const s = x && (x.source || byId[x.source_id]); return s && passes(s.url); })) return true;
  return (rec.effect || []).some(e => e && text(e) && (!e.source || passes(e.source.url)));
}
const records = [["passive_solutions.json", "passive_solutions"], ["active_solutions.json", "active_solutions"], ["policy_and_finance_solutions.json", "policy_and_finance_solutions"]]
  .flatMap(([f, k]) => J("research/2026-10/" + f)[k]);
const published = new Map(records.filter(reaches).map(r => [r.id, r]));
const LOOPS = J("data/core/LOOPS.json"), LEVERS = J("data/core/LEVERS.json"), LS = J("data/core/LOOP_SOLUTIONS.json");
const CITIES = J("data/core/LIVE_CITIES.json"), PROFILES = J("data/core/CITY_PROFILES.json");
const loopIds = new Set(LOOPS.map(l => l.id)), leverIds = new Set(LEVERS.map(v => v.id)), cityIds = new Set(CITIES.map(c => c.id));
const oracle = {};
PROFILES.forEach(cp => {
  if (!cityIds.has(cp.id)) return fails.push(`oracle: profile ${cp.id} has no city in LIVE_CITIES`);
  const opts = [], loops = [];
  (cp.loops || []).forEach(x => {
    if (!loopIds.has(x.id)) return fails.push(`oracle: ${cp.id} names cycle ${x.id}, which is not in LOOPS`);
    const here = [];
    ((LS[x.id] || {}).items || []).forEach(i => { if (published.has(i.id) && !here.includes(i.id)) here.push(i.id); });
    loops.push({ id: x.id, options: here });
    here.forEach(id => { if (!opts.includes(id)) opts.push(id); });
  });
  oracle[cp.id] = { loops, options: opts };
});
Object.entries(LS).forEach(([lid, x]) => (x.items || []).forEach(i => ok(published.has(i.id), `LOOP_SOLUTIONS ${lid} lists ${i.id}, which the library does not publish (a broken reference)`)));

const M = J("solutions/city-options.json");
ok(M.format === "common-shade-city-options" && /^[0-9a-f]{12}$/.test(M.version || ""), "solutions/city-options.json: format or version missing");
ok(Object.keys(M.solutions).length === published.size, `manifest holds ${Object.keys(M.solutions).length} options; the oracle publishes ${published.size}`);
published.forEach((r, id) => {
  const s = M.solutions[id]; if (!s) return fails.push(`manifest is missing published option ${id}`);
  const want = (r.levers || []).filter(v => leverIds.has(v));
  ok(JSON.stringify(s.levers) === JSON.stringify(want), `${id}: manifest actions ${s.levers} differ from the record's own ${want}`);
  ok(!("score" in s) && !("rank" in s), `${id}: an option carries a score or rank`);
});
ok(Object.keys(M.cities).length === Object.keys(oracle).length, `manifest has ${Object.keys(M.cities).length} cities; the oracle ${Object.keys(oracle).length}`);
Object.entries(oracle).forEach(([cid, o]) => {
  const c = M.cities[cid]; if (!c) return fails.push(`manifest is missing city ${cid}`);
  ok(JSON.stringify(c.options) === JSON.stringify(o.options), `${cid}: options ${c.options.join(",")} differ from the oracle's ${o.options.join(",")}`);
  o.loops.forEach(l => { const m = c.loops.find(x => x.id === l.id);
    ok(m && JSON.stringify(m.options) === JSON.stringify(l.options), `${cid}/${l.id}: cycle options differ from the oracle's ${l.options.join(",")}`); });
});
// every reason kept: each option on each cycle has the curated reason for that cycle
Object.entries(LS).forEach(([lid, x]) => (x.items || []).filter(i => published.has(i.id)).forEach(i =>
  ok(M.reasons[i.id] && M.reasons[i.id][lid] === (i.why || ""), `${i.id}: the reason for cycle ${lid} was lost or changed`)));
// Akola, the reference journey
const AK = ["nonphysical_clinic_readiness", "nonphysical_surge_referral", "system_health_critical_power", "nonphysical_impact_based_warning"];
const ak = M.cities.akola;
ok(ak && JSON.stringify((ak.loops.find(l => l.id === "clinic") || {}).options) === JSON.stringify(AK), `Akola's overwhelmed-clinic cycle no longer gives the four options in order: ${AK.join(", ")}`);
ok(ak && ak.loops.every(l => !/Akola/.test(l.why) || /Akola and Amravati/.test(l.why)), "Akola: the cycle reason names Akola without Amravati (the figure is combined)");
["nonphysical_clinic_readiness", "nonphysical_surge_referral"].forEach(id => ok(M.solutions[id] && M.solutions[id].levers.includes("readyclinics"), `${id}: no longer offers readyclinics, so the many-to-one journey breaks`));
// the integrity report agrees with the manifest
const IR = J("research/2026-12/city-plan/integrity.json");
ok(IR.errors.length === 0, `integrity report lists ${IR.errors.length} errors`);
ok(IR.published_options === published.size, "integrity report: published options differ from the oracle");
ok(IR.reachable_from_cities === new Set(Object.values(oracle).flatMap(o => o.options)).size, "integrity report: reachable options differ from the oracle");

/* ---------------- 2. the pages carry the same chain ---------------- */
const lib = rd("solutions/index.html"), libCards = require("./solution-pages.js").cardsHtml(), tokens = {};
for (const m of libCards.matchAll(/<details class="sol" id="([^"]+)"([^>]*)>/g)) { if (m[1].startsWith("sx_")) continue; /* sx records are not city options */ const t = /data-cl="([^"]*)"/.exec(m[2]); tokens[m[1]] = t ? t[1].split(" ").filter(Boolean).sort() : []; }
ok(Object.keys(tokens).length === published.size, `the library shows ${Object.keys(tokens).length} cards from the October records; the oracle publishes ${published.size}`);
const wantTok = {};
Object.entries(oracle).forEach(([cid, o]) => o.loops.forEach(l => l.options.forEach(id => (wantTok[id] = wantTok[id] || new Set()).add(`${cid}:${l.id}`))));
published.forEach((r, id) => { const w = [...(wantTok[id] || [])].sort();
  ok(JSON.stringify(tokens[id] || []) === JSON.stringify(w), `library card ${id}: city tokens ${(tokens[id] || []).join(" ")} differ from the oracle's ${w.join(" ")}`); });
ok(/<script type="application\/json" id="sol-cities">/.test(lib) && /\/solutions\/library\.js\?v=\d+/.test(lib), "library: the city names or solutions/library.js are missing");
Object.entries(oracle).forEach(([cid, o]) => {
  const f = `cities/${cid}/index.html`; if (!fs.existsSync(path.join(ROOT, f))) return fails.push(`${f} is missing`);
  const h = rd(f), name = CITIES.find(c => c.id === cid).name, n = o.options.length;
  ok(h.includes(`Options linked to the evidence for ${name}`), `${f}: no "Options linked to the evidence for ${name}" block`);
  ok(h.includes(`Explore options for ${name}`), `${f}: no "Explore options for ${name}" route in the opening`);
  if (n) ok(h.includes(`See all ${n} option${n === 1 ? "" : "s"} linked to ${name}`), `${f}: the page does not name ${n} options`);
  ok(h.includes("Local suitability still needs checking."), `${f}: the options block lost its "What needs checking here" note`);
});
const ci = rd("cities/index.html");
ok(/<label[^>]*for="ct-q"[^>]*>Find a city<\/label>/.test(ci) || /<label[^>]*>\s*Find a city/.test(ci), "cities/index.html: no labelled \"Find a city\" field");
ok(ci.indexOf('id="find"') > -1 && ci.indexOf('id="find"') < ci.indexOf("explainer"), "cities/index.html: the finder no longer comes before the film");
const plan = rd("plan/index.html");
ok(/id="review-solutions"/.test(plan) && /id="meeting-brief"/.test(plan) && /\/plan\/city-plan\.js\?v=\d+/.test(plan), "plan/index.html: the review section, the brief or plan/city-plan.js is missing");

/* ---------------- 3. the production builder on fixtures ---------------- */
const CSOL = require("./city-solutions.js");
const rec = (id, levers) => ({ id, name: id, type: "policy", label: "Plans", rec: { levers, mechanism: "Works this way.", stops_it: "Stops here." } });
const base = () => ({ LOOPS: [{ id: "L1", name: "Loop one" }, { id: "L2", name: "Loop two" }], LEVERS: [{ id: "act" }, { id: "other" }],
  LIVE_CITIES: [{ id: "town", name: "Fixture Town", country: "Nowhere" }],
  CITY_PROFILES: [{ id: "town", loops: [{ id: "L1", why: "Reason one." }, { id: "L2", why: "Reason two." }] }],
  LOOP_SOLUTIONS: { L1: { items: [{ id: "a", why: "A for one" }, { id: "b", why: "B for one" }] }, L2: { items: [{ id: "b", why: "B for two" }] } } });
const pubF = [rec("a", ["act"]), rec("b", ["act", "other", "not-a-lever"])];
const F = CSOL.build(base(), pubF);
ok(F.report.errors.length === 0, "fixture: a clean fixture reported errors");
ok(JSON.stringify(F.manifest.cities.town.options) === '["a","b"]', "fixture: options not in first-seen editorial order");
ok(F.report.duplicate_paths_collapsed === 1, "fixture: a repeated path was not collapsed once");
ok(F.manifest.reasons.b.L1 === "B for one" && F.manifest.reasons.b.L2 === "B for two", "fixture: a collapsed path lost one of its reasons");
ok(JSON.stringify(F.manifest.solutions.b.levers) === '["act","other"]', "fixture: an action the planner does not have was kept");
ok(F.report.gaps.some(g => g.kind === "lever-not-in-planner" && g.id === "b"), "fixture: an unknown action was not reported as a gap");
// many-to-one: two options share one action, so one action carries two options
const many = Object.values(F.manifest.solutions).filter(s => s.levers.includes("act")).length;
ok(many === 2, "fixture: many-to-one did not give two options under one action");
// negative controls: each must be refused
const neg1 = base(); neg1.CITY_PROFILES[0].loops.push({ id: "nope" });
ok(CSOL.build(neg1, pubF).report.errors.some(e => e.kind === "city-cycle-unknown"), "negative control: an unknown cycle was not refused");
const neg2 = base(); neg2.LOOP_SOLUTIONS.L2.items.push({ id: "unpublished" });
ok(CSOL.build(neg2, pubF).report.errors.some(e => e.kind === "option-not-published"), "negative control: an unpublished option was not refused");
const neg3 = base(); neg3.CITY_PROFILES.push({ id: "ghost", loops: [] });
ok(CSOL.build(neg3, pubF).report.errors.some(e => e.kind === "profile-without-city"), "negative control: a profile with no city was not refused");
ok(CSOL.build(base(), pubF).manifest.version === F.manifest.version, "fixture: the manifest is not deterministic");
// the oracle itself must notice a broken publication rule: an option whose only source failed is not published
ok(!reaches({ evidence: [{ source: { url: "https://example.org/x" } }] }) === (status["https://example.org/x"] === "FAIL"), "oracle: publication rule misread");
ok(!reaches({ evidence: [{ source: { url: ORIGIN.SITE + "/x" } }] }), "oracle: the site cited to itself was counted as a source");

/* ---------------- 4. the cleaner and the route parser, on hostile input ---------------- */
const S = rd("script.js"), a0 = S.indexOf("const PID ="), a1 = S.indexOf("return out; }", a0);
ok(a0 > 0 && a1 > a0, "script.js: the link cleaner (const PID … cleanLinks) could not be found");
if (a0 > 0 && a1 > a0) {
  const ctx = {}; vm.createContext(ctx); vm.runInContext(S.slice(a0, a1 + "return out; }".length) + ";this.cleanLinks=cleanLinks;this.cleanId=cleanId;", ctx);
  const C = ctx.cleanLinks;
  const out = C([
    { solutionId: "ok_one", leverId: "act", origin: "city", originCityId: "akola", loopIds: ["clinic", "<x>"], question: "Q", localNote: "N" },
    { solutionId: "ok_one", leverId: "act" },                               // duplicate, dropped
    { solutionId: "lib", leverId: "act", origin: "library", originCityId: "akola" }, // a library link never carries a city
    { solutionId: "<script>", leverId: "act" }, { solutionId: "x", leverId: "" }, null, "text",
    { solutionId: "long", leverId: "act", question: "q".repeat(900), title: "t".repeat(900) }]);
  ok(out.length === 3, `cleanLinks kept ${out.length} links; 3 are valid`);
  ok(out[0] && JSON.stringify(out[0].loopIds) === '["clinic"]' && out[0].originCityId === "akola", "cleanLinks: a city link lost its city or kept a malformed cycle");
  ok(out[1] && out[1].origin === "library" && out[1].originCityId === "", "cleanLinks: a library link kept a city");
  ok(out[2] && out[2].question.length === 400 && out[2].title.length === 200, "cleanLinks: long text was not capped");
  ok(C("nonsense").length === 0 && C(Array(100).fill(0).map((_, i) => ({ solutionId: "s" + i, leverId: "a" }))).length === 60, "cleanLinks: a non-list or an over-long list was not bounded");
}
const CP = rd("plan/city-plan.js"), p0 = CP.indexOf("function parseRoute"), p1 = CP.indexOf("\n  function consume");
ok(p0 > 0 && p1 > p0, "plan/city-plan.js: parseRoute could not be found");
if (p0 > 0 && p1 > p0) {
  const ctx = { URLSearchParams }; vm.createContext(ctx);
  vm.runInContext('var ID = /^[A-Za-z0-9_-]{1,80}$/, MAX = 3;' + CP.slice(p0, p1) + ";this.parseRoute=parseRoute;", ctx);
  const P = h => JSON.parse(JSON.stringify(ctx.parseRoute(h)));
  ok(ctx.parseRoute("#plan") === null && ctx.parseRoute("") === null, "parseRoute: another fragment was read as a review");
  const r = P("#review-solutions?city=akola&loop=clinic&ids=a,b,a,c,d&library=c,z");
  ok(r.city === "akola" && r.loop === "clinic" && JSON.stringify(r.ids) === '["a","b","c"]' && r.tooMany === true, "parseRoute: ids not deduplicated and capped at three");
  ok(JSON.stringify(r.library) === '["c"]', "parseRoute: a library id outside the chosen ids was kept");
  const bad = P("#review-solutions?city=%3Cscript%3E&loop=..%2F&ids=%E0%A4%A,ok_1");
  ok(bad.city === "" && bad.loop === "" && JSON.stringify(bad.ids) === '["ok_1"]', "parseRoute: malformed values were guessed rather than dropped");
  ok(JSON.stringify(P("#review-solutions").ids) === "[]", "parseRoute: an empty review did not parse to no ids");
}

/* ---------------- 5. words the brief rules out ---------------- */
const BAN = /best fit|proven for this city|AI[- ]recommended|plan ready/i;   // a score is checked on the data itself, above
["solutions/library.js", "plan/city-plan.js", "tools/city-solutions.js", "solutions/city-options.json"].forEach(f => { const m = BAN.exec(rd(f)); ok(!m, `${f}: uses "${m && m[0]}"`); });
["cities/akola/index.html", "plan/index.html"].forEach(f => { const m = /best fit|proven for this city|AI[- ]recommended|plan ready/i.exec(rd(f)); ok(!m, `${f}: uses "${m && m[0]}"`); });
["Options to explore", "Why this appears", "What needs checking here", "Review in plan", "Decisions still open"].forEach(w =>
  ok(rd("solutions/library.js").includes(w) || rd("plan/city-plan.js").includes(w) || rd("cities/akola/index.html").includes(w), `the required words "${w}" are missing`));
ok(rd("solutions/library.js").includes("You can compare three options at a time. Remove one to add another."), "solutions/library.js: the fourth-option message changed");
ok(rd("script.js").includes("This browser could not save the plan. Download the editable file before leaving."), "script.js: the storage-failure message changed");

const reached = new Set(Object.values(oracle).flatMap(o => o.options)).size;
if (fails.length) { console.log(`city plan: ${fails.length} problem(s)`); fails.forEach(f => console.log("  - " + f)); process.exit(1); }
console.log(`city plan: ok (${Object.keys(oracle).length} cities, ${reached} of ${published.size} published options reachable, Akola's four in order, fixtures and negative controls refused as expected)`);
