// Common Shade: from a heat response plan to a funding decision (Phase 4, December 2026). Fast, no browser.
//   1. an oracle of its own, written from the raw records (data/funding/opportunities.json), never through
//      opportunities/hub-core.js: every organisational listing's kind of support follows the agreed precedence
//      (unpaid contribution, procurement, prize or challenge, readiness and technical assistance, grant or research call,
//      otherwise "Other"), and the published projection (opportunities.json, funding-refs.json) says the same
//   2. a frozen clock: "verified open" needs open and verified together; a date-only deadline is never open after its
//      day; a closed round never offers "Apply"; a tender offers "View procurement notice"; a programme is never called
//      closed because one round closed
//   3. geography, payment and access kept apart: ASIA, GLOBAL and ANY never give a country a positive finding; an
//      unpaid listing is "No payment" only where the record says so; nothing anywhere adds amounts together
//   4. the acceptance listings of the brief (IKI with its programme both ways, the APCRDA tender, three future or
//      rolling rounds, two unpaid calls) are present and read as the brief expects
//   5. the plan side, lifted from script.js and plan/funding-review.js and run on hostile input: the review shape is
//      cleaned, the route takes at most three ids and never guesses, and the decision note never claims money
//   6. negative controls: a deliberately wrong projection is caught by the same comparisons
// Fails, naming the listing, programme or file, when any of this drifts.
"use strict";
const ORIGIN = require("./site-origin.js");
const fs = require("fs"), path = require("path"), vm = require("vm");
const ROOT = path.join(__dirname, ".."), rd = f => fs.readFileSync(path.join(ROOT, f), "utf8"), J = f => JSON.parse(rd(f));
const fails = [], ok = (c, m) => { if (!c) fails.push(m); };
const H = require("../opportunities/hub-core.js");
const NOW = "2026-12-13T06:00:00Z";

/* ---------------- 1. the oracle, from raw records ---------------- */
const raw = J("data/funding/opportunities.json"), RAW = Array.isArray(raw) ? raw : raw.records || [];
const PROC = new Set(["rfp", "rfq", "tender", "consultancy-firm"]);
function oracle(r) {                                   // written from the brief's precedence, independently
  const t = r.type || "", i = r.instrument || "";
  if (i === "none") return t === "" || t === "contribution-call" ? "unpaid" : "other";
  if (t === "contribution-call") return "other";
  if (i === "debt" || i === "equity") return PROC.has(t) ? "other" : "finance";
  if (PROC.has(t)) return i === "grant" ? "other" : "procurement";
  if (t === "eoi") return i === "contract" ? "procurement" : "other";
  if (t === "prize" || t === "accelerator") return "prize";
  if (t === "readiness-window" || t === "ta-call") return "readiness";
  if (t === "grant-call") return i === "contract" ? "other" : "grant";
  if (r.cat === "research-call") return "grant";
  return "other";
}
const pub = J("opportunities/opportunities.json"), items = pub.items || pub.listings || pub.opportunities || [];
const refs = J("opportunities/funding-refs.json");
ok(refs.format === "common-shade-funding-refs" && refs.version === 1, "funding-refs.json: format or version changed");
const org = items.filter(x => x.who === "organisation");
ok(org.length > 0, "opportunities.json holds no organisational listing");
const compare = (purposeFn, list) => list.filter(it => purposeFn(it) !== oracle(it)).map(it => it.id);
const mism = compare(H.purposeOf, org);
ok(!mism.length, `kind of support differs from the oracle for: ${mism.join(", ")}`);
const round = {}; refs.rounds.forEach(r => { round[r.id] = r; });
org.forEach(it => {
  ok(round[it.id], `${it.id}: organisational listing missing from funding-refs.json`);
  ok(it.terms && typeof it.terms.short === "string", `${it.id}: opportunities.json has no payment terms`);
  ok(typeof it.verified_open === "boolean", `${it.id}: opportunities.json has no verified_open flag`);
});
items.filter(x => x.who !== "organisation").forEach(it => ok(H.purposeOf(it) === null, `${it.id}: an individual listing was given an organisational kind of support`));
// every raw organisational record agrees with the oracle too (catches a record the build left out)
RAW.filter(r => r && r.who === "organisation").forEach(r => ok(H.purposeOf(r) === oracle(r), `${r.id}: raw record's kind of support differs from the oracle`));

/* ---------------- 2. a frozen clock ---------------- */
const fxd = o => { const r = Object.assign({ id: "fx", kind: "opportunity", who: "organisation", type: "grant-call", instrument: "grant", cat: "grant", title: "Fixture", official_url: "https://example.org/call", application_url: "https://example.org/apply", stated_status: "open", countries: ["IN"], check: { checked: "2026-12-10", ok: true, confirmed: true } }, o); r.deadlines = r.deadline ? [Object.assign({ stage: "Applications" }, r.deadline)] : []; return r; };
const fx = fxd;
const lastDay = fx({ deadline: { date: "2026-12-12", time: null, tz: null, confirmed: true } });   // its day has not ended everywhere yet
ok(H.lifecycle(lastDay, NOW).status === "closing", "a date-only deadline closes before its day has ended everywhere");
const dayOnly = fx({ deadline: { date: "2026-12-11", time: null, tz: null, confirmed: true } });
ok(!H.isOpen(dayOnly, NOW) && H.isArchived(dayOnly, NOW), "a date-only deadline reads open after its day");
ok(!H.verifiedOpen(dayOnly, NOW), "a passed deadline counts as verified open");
ok(H.sourceAction(dayOnly, NOW).apply === false && !/apply/i.test(H.sourceAction(dayOnly, NOW).label), "a closed round offers Apply");
// the moment of closing: a date with no time lasts until that day has ended everywhere (12:00 UTC on the next day); a time
// with its zone closes at that minute; a new date reopens the round; a rolling one stays open
const at = (o, t) => H.isArchived(fx(o), Date.parse(t)), noTime = { deadline: { date: "2026-12-15", time: null, tz: null, confirmed: true } };
ok(!at(noTime, "2026-12-16T11:59:59Z") && at(noTime, "2026-12-16T12:00:00Z"), "a date-only deadline does not close at 12:00 UTC on the next day");
const timed = { deadline: { date: "2026-12-15", time: "17:00", tz: "IST", confirmed: true } };
ok(!at(timed, "2026-12-15T11:29:00Z") && at(timed, "2026-12-15T11:31:00Z"), "a deadline of 17:00 in India does not close at 11:30 UTC");
ok(!at({ deadline: { date: "2027-06-30", time: null, tz: null, confirmed: true } }, "2026-12-16T12:00:00Z"), "a round with a later deadline stays archived");
const live = fx({ deadline: { date: "2027-02-01", time: null, tz: null, confirmed: true } });
ok(H.verifiedOpen(live, NOW), "an open, freshly checked listing is not verified open");
const stale = fx({ deadline: { date: "2027-02-01" }, check: { checked: "2026-10-01", ok: true, confirmed: true } });
ok(H.isOpen(stale, NOW) && !H.verifiedOpen(stale, NOW), "an open listing not re-checked counts as verified open");
const conflict = fx({ deadline: { date: "2027-02-01" }, conflict: "two dates published" });
ok(!H.verifiedOpen(conflict, NOW) && H.sourceAction(conflict, NOW).apply === false, "conflicting information still offers Apply or counts as verified open");
const tender = fx({ type: "tender", instrument: "contract", deadline: { date: "2027-02-01" } });
ok(H.sourceAction(tender, NOW).label === "View procurement notice", "a tender's action is not \"View procurement notice\"");
ok(H.purposeOf(tender) === "procurement" && /not a grant/.test(H.terms(tender).short) && !/^Grant/.test(H.terms(tender).short), "a tender is shown as a grant");
const noDeadline = fx({ deadline: null });
ok(H.lifecycle(noDeadline, NOW).status !== "rolling", "no deadline reads as rolling");
// a programme is not closed because one round closed: the money page and the plan both say so
const money = rd("heat-economy/money/index.html");
ok(/No linked round in this collection/.test(money), "money page: a programme with no round does not say \"No linked round in this collection\"");
ok(!/Programme closed|programme is closed/i.test(money), "money page: a programme is called closed");
ok(/A round that closed does not close the programme\./.test(money), "money page: the linked-rounds note is missing");

/* ---------------- 3. geography, payment and access apart ---------------- */
["ASIA", "GLOBAL"].forEach(code => {
  const it = fx({ countries: [code], lead_countries: ["ANY"] });
  ["IN", "BD", "ID", "PH"].forEach(c => {
    ok(H.geoFinding(it, c).state !== "named", `${code} gives ${c} a positive country finding`);
    ok(H.leadFinding(it, c).state !== "named", `lead ANY gives ${c} a positive lead finding`);
    ok(H.matchKind(it, { country: c }, NOW) !== "named", `${code} puts ${c} under "Country named in listing"`);
  });
});
const unpaid = fx({ type: "contribution-call", instrument: "none" });
ok(H.terms(unpaid).unpaid && H.terms(unpaid).short === "No payment", "an unpaid contribution is not read as \"No payment\"");
ok(!H.terms(fx({ instrument: "grant" })).unpaid, "a grant with no amount published is read as unpaid");
ok(/not published/i.test(H.terms(fx({ instrument: "grant" })).amount), "an unpublished amount is not said to be unpublished");
const sumWords = /\btotal (?:available|funding|of all)|combined value|in all, (?:US\$|EUR|USD)/i;
["opportunities/index.html", "heat-economy/money/index.html", "plan/funding-review.js", "opportunities/hub.js"].forEach(f => ok(!sumWords.test(rd(f)), `${f}: wording that adds amounts together`));

/* ---------------- 4. the acceptance listings ---------------- */
const need = (id, f, m) => { const r = round[id]; ok(r, `${id}: missing from funding-refs.json`); if (r) ok(f(r), `${id}: ${m}`); };
const prog = {}; refs.programmes.forEach(p => { prog[p.id] = p; });
need("opp-iki-small-2026", r => r.programme === "prog-iki-small" && H.purposeOf(r) === "grant", "not a grant round of prog-iki-small");
ok(prog["prog-iki-small"] && prog["prog-iki-small"].rounds.includes("opp-iki-small-2026"), "prog-iki-small does not link back to its round");
ok(/href="\/plan\/#review-funding\?programme=prog-iki-small"/.test(money), "money page: no Review this programme link for prog-iki-small");
ok(/id="fund-prog-iki-small"/.test(money), "money page: the anchor #fund-prog-iki-small is gone");
need("opp-apcrda-district-cooling-seed-road-2026", r => H.purposeOf(r) === "procurement" && H.sourceAction(r, NOW).label === "View procurement notice", "not read as a procurement notice");
need("opp-apcrda-district-cooling-seed-road-2026", r => { const s = H.screen(r, { work: "ID", type: "consultancy" }, NOW); return s.check.some(x => /Indonesia is not in the listing's country list/.test(x)); }, "screening with work in Indonesia does not say Indonesia is not listed");
need("opp-gcf-readiness-2027", r => H.purposeOf(r) === "readiness", "not technical assistance and readiness");
need("opp-he-envhlth-02-2027", r => H.purposeOf(r) === "grant", "not a grant or research call");
need("opp-liveability-cool-earth-2027", r => H.purposeOf(r) === "prize", "not a prize or challenge");
["opp-ghhinsea-heritage-practices-2026", "opp-plos-climate-heat-health-2026"].forEach(id => need(id, r => H.purposeOf(r) === "unpaid" && H.terms(r).unpaid, "not an unpaid contribution"));
// December 2026 leads, read from the raw records so they hold before and after the source check
const rawById = {}; RAW.forEach(r => { rawById[r.id] = r; });
const rawNeed = (id, f, m) => { const r = rawById[id]; ok(r, `${id}: missing from opportunities.json`); if (r) ok(f(H.item(r, "call", {})), `${id}: ${m}`); };
rawNeed("opp-climafii-india-cohort3-2027", r => H.purposeOf(r) === "finance" && H.terms(r).short === "Loan or debt (not a grant)" && !/grant/i.test(H.purposeOf(r)), "a no-interest loan is not kept apart from grants");
ok(H.purposeOf(fx({ type: "grant-call", instrument: "debt" })) === "finance" && H.purposeOf(fx({ type: "accelerator", instrument: "equity" })) === "finance", "a loan or equity call is read as a grant or a prize");
["opp-ishw-2027-abstracts", "opp-commshealth-extreme-temperatures-2027", "opp-frontiers-heat-sports-2027"].forEach(id => rawNeed(id, r => H.purposeOf(r) === "unpaid" && H.terms(r).unpaid, "a manuscript or abstract call is not an unpaid contribution"));
rawNeed("opp-wri-prize-for-cities-2027", r => H.purposeOf(r) === "prize" && /^USD 250,000, per award$/.test(H.terms(r).amount), "the WRI prize amount is not shown as US$250,000 per award");
rawNeed("opp-solve-sanofi-youth-2027", r => H.purposeOf(r) === "prize" && /^USD 325,000, for the whole programme/.test(H.terms(r).amount), "the Solve prize pool is not shown as US$325,000 for the whole programme");
Object.values(prog).forEach(p => (p.rounds || []).forEach(id => ok(round[id] && round[id].programme === p.id, `${p.id} lists ${id}, which does not link back`)));
refs.rounds.filter(r => r.programme).forEach(r => ok(prog[r.programme] && prog[r.programme].rounds.includes(r.id), `${r.id} names ${r.programme}, which does not list it`));
// listing pages: the action and the separate review link
["opp-iki-small-2026", "opp-apcrda-district-cooling-seed-road-2026"].forEach(id => {
  const f = `opportunities/${id}/index.html`; if (!fs.existsSync(path.join(ROOT, f))) { fails.push(`${f} missing`); return; }
  const h = rd(f);
  ok(h.includes(`href="/plan/#review-funding?ids=${id}"`), `${f}: no "Add to funding review"`);
  ok(/data-screen/.test(h) && /What the terms say/.test(h) && /What to check/.test(h), `${f}: the screening block is missing`);
});
// while open the page offers the notice; once its deadline day has ended everywhere it is archived with the closed listing link (never "Apply")
{ const h = rd("opportunities/opp-apcrda-district-cooling-seed-road-2026/index.html"); ok(/View procurement notice/.test(h) || (/Deadline passed/.test(h) && /View the official listing \(closed/.test(h)), "APCRDA page: neither \"View procurement notice\" nor the archived closed listing"); ok(!/>Apply</.test(h), "APCRDA page: offers Apply"); }
// /fund/ opening
const fund = rd("fund/index.html");
ok(/Start with the cost you have to cover\./.test(fund), "/fund/: the opening line is missing");
[["/plan/#plan-fin", "Work out who could pay"], ["/heat-economy/money/#landscape", "Find a programme or partner route"], ["/opportunities/?view=funding", "Find a call or tender"], ["/opportunities/?view=jobs", "Browse jobs and individual consultancies"]]
  .forEach(([u, t]) => ok(fund.includes(`href="${u}"`) && fund.includes(t), `/fund/: "${t}" (${u}) missing`));
// the plan page carries the sections and loads nothing from elsewhere
const planHtml = rd("plan/index.html"), fr = rd("plan/funding-review.js");
ok(/id="review-funding"/.test(planHtml) && /id="funding-note"/.test(planHtml) && /\/plan\/funding-review\.js\?v=\d+/.test(planHtml), "plan/index.html: the funding review sections or script are missing");
ok(!/fetch\(\s*["'`]https?:/.test(fr) && !new RegExp(String.raw`https?:\/\/(?!${ORIGIN.OWN_RE})[a-z]`).test(fr.replace(/\/\*[\s\S]*?\*\//g, "")), "plan/funding-review.js: reaches a third-party address");
ok(!/localStorage\.setItem/.test(fr), "plan/funding-review.js: writes storage itself instead of through the plan");

/* ---------------- 5. the plan side on hostile input ---------------- */
const sjs = rd("script.js"), grab = (re, name) => { const m = re.exec(sjs); ok(m, `script.js: ${name} not found`); return m ? m[0] : ""; };
const src = [grab(/const PID = [^\n]+/, "cleanId"), grab(/const cleanText = [^\n]+/, "cleanText"), grab(/const R_NEED = [^\n]+/, "R_NEED"), grab(/const R_DEC = [^\n]+/, "R_DEC"), grab(/function cleanReviews\(a\) \{[\s\S]*?return out; \}/, "cleanReviews")].join("\n");
const box = {}; try { vm.runInNewContext(src + "\nthis.cleanReviews = cleanReviews;", box); } catch (e) { fails.push("cleanReviews could not run: " + e.message); }
if (box.cleanReviews) {
  const c = box.cleanReviews;
  const good = { id: "fr1", leverId: "readyclinics", solutionId: null, needId: "run", routeKind: "department", reference: null, costItem: "x", decision: "budget", question: "q", ownerRole: "r", reviewOn: "2027-01-15" };
  ok(JSON.stringify(c([good])[0]) === JSON.stringify(good), "cleanReviews changes a well-formed review");
  const bad = c([good, good, { id: "<script>", decision: "budget" }, { id: "fr2", needId: "salary", routeKind: "grant", decision: "apply", reference: { kind: "award", id: "x" }, reviewOn: "tomorrow", question: 5 }, null, "x"]);
  ok(bad.length === 2, "cleanReviews keeps a duplicate or an unsafe id");
  const b2 = bad[1] || {};
  ok(b2.needId === "" && b2.routeKind === "other" && b2.decision === "terms" && b2.reference === null && b2.reviewOn === "" && b2.question === "", "cleanReviews guesses a value it was not given");
  ok(c(Array.from({ length: 60 }, (_, i) => Object.assign({}, good, { id: "f" + i }))).length === 40, "cleanReviews keeps more than 40 reviews");
  ok(!("amount" in (c([Object.assign({}, good, { amount: 5000, awarded: true })])[0] || {})), "cleanReviews keeps an amount or award field");
}
// the route parser and the note, with a stub page
const stubWin = { CS_PLAN_HOOKS: {}, addEventListener() {}, location: { hash: "", pathname: "/plan/", search: "" } };
const ctx = { window: stubWin, document: { querySelector: () => null, getElementById: () => null, addEventListener() {}, createElement: () => ({}), head: { appendChild() {} }, documentElement: { classList: { add() {}, remove() {} } } }, location: stubWin.location, history: { replaceState() {} }, URLSearchParams, Promise, JSON, Date, Math, String, Array, Object, navigator: {} };
try { vm.runInNewContext(fr, ctx); } catch (e) { fails.push("plan/funding-review.js could not run: " + e.message); }
const FR = stubWin.CS_FUNDING_REVIEW;
if (FR) {
  const p = FR.parseRoute;
  ok(p("#plan-fin") === null && p("") === null, "parseRoute reads another fragment as a review");
  const r1 = p("#review-funding?ids=a,b,b,c,d,<x>,e");
  ok(r1 && r1.ids.join(",") === "a,b,c" && r1.tooMany, "parseRoute does not cap at three, drop repeats and unsafe ids, and say so");
  const r2 = p("#review-funding?programme=prog-x&ids=");
  ok(r2 && r2.programme === "prog-x" && !r2.ids.length, "parseRoute misreads a programme link");
  const r3 = p("#review-funding?programme=../../etc");
  ok(r3 && r3.programme === "", "parseRoute accepts an unsafe programme id");
  // the note, on a plan with one route, never claims money
  const plan = { place: "Fixture town", levers: [], rows: {}, finance: {}, fundingReviews: [{ id: "f1", leverId: null, solutionId: null, needId: "run", routeKind: "department", reference: null, costItem: "Overtime", decision: "budget", question: "Can the budget carry it?", ownerRole: "finance officer", reviewOn: "" }] };
  stubWin.CS_PLAN = { get: () => plan, lever: () => null, payers: ["Not decided yet"] };
  let txt = ""; try { txt = FR.text(); } catch (e) { fails.push("decision note could not be written: " + e.message); }
  ok(/Working draft for discussion/.test(txt) && /not money secured/.test(txt), "the decision note does not say it is a working draft and not money secured");
  ["A. ", "B. DECISION FOR THE MEETING", "C. ROUTES CONSIDERED", "D. STILL UNCOVERED", "E. CHECK THE ORIGINAL TERMS"].forEach(h => ok(txt.includes(h), `the decision note has no section "${h.trim()}"`));
  ok(!/\b(awarded|secured funding|has been funded|approved for funding|we will receive)\b/i.test(txt), "the decision note claims an award or money secured");
  ok(!/\?\./.test(txt), "the decision note doubles punctuation after a question");
}
// the hooks the plan relies on exist in script.js
["finExtra", "finText", "leverRemoved"].forEach(h => ok(sjs.includes(`"${h}"`), `script.js never calls the ${h} hook`));
ok(/#review-\(solutions\|funding\)/.test(sjs), "script.js: the conflict guard does not cover #review-funding");

/* ---------------- 6. negative controls ---------------- */
const wrong = it => { const p = H.purposeOf(it); return p === "unpaid" ? "grant" : p; };            // an unpaid call read as a grant
ok(compare(wrong, org.filter(it => oracle(it) === "unpaid")).length > 0 || !org.some(it => oracle(it) === "unpaid"), "negative control: an unpaid call read as a grant was not caught");
const wrongProc = it => { const p = H.purposeOf(it); return p === "procurement" ? "grant" : p; };
ok(compare(wrongProc, org).length > 0, "negative control: a tender read as a grant was not caught");
const leaky = Object.assign({}, H, { geoFinding: (it, c) => ((it.countries || []).includes("ASIA") ? { state: "named" } : H.geoFinding(it, c)) });
ok(leaky.geoFinding(fx({ countries: ["ASIA"] }), "IN").state === "named", "negative control: a leaky geography finding was not constructed");
ok(H.geoFinding(fx({ countries: ["ASIA"] }), "IN").state !== "named", "negative control: the real finding behaves like the leaky one");

if (fails.length) { console.error("check-funding-review: " + fails.length + " problem(s)\n - " + fails.join("\n - ")); process.exit(1); }
console.log(`check-funding-review: ok (${org.length} organisational listings against the oracle, ${refs.programmes.length} programmes, frozen clock ${NOW.slice(0, 10)}, negative controls caught)`);
