// Common Shade: checks for "What to check on the ground" (/plan/field-check/, Phase 5.4). The rules first, on synthetic
// fixtures (plan/field-check/core.js), as the brief's scenarios A to H; then the words (tools/field-check-text.js) and the
// claims registry; then the built pages: the tool, the blocks on city, atlas, solution, plan, wet-bulb, heat action plan
// and link pages, and that no line resting on a document that may not travel in CC BY exports reaches llms-full.txt,
// llms.txt, the search index, the feeds, the open data or the Markdown twins. Every place, sheet and figure below is
// synthetic: no fixture is a real visit.
"use strict";
const fs = require("fs"), path = require("path");
const ROOT = path.join(__dirname, "..");
const F = require("../plan/field-check/core.js");
const H = require("../plan/investment/core.js");
const T = require("./field-check-text.js");
const CL = require("../research/2026-12/field-check/claims.js");
const SRC = require("../research/2026-12/field-check/sources.js");
let fails = 0, passes = 0;
const ok = (c, m) => { if (c) passes++; else { fails++; console.log("FAIL " + m); } };
const read = rel => { try { return fs.readFileSync(path.join(ROOT, rel), "utf8"); } catch (e) { return ""; } };
const clone = x => JSON.parse(JSON.stringify(x));
const B = require("./build-field-check.js");
const DEF = B.defs();

function sheet(id, f) { const s = F.blank(id, "2026-01-05"); if (f) f(s); return F.clean(s); }
function assessment() { const a = H.blankAssessment("as-test", "2026-01-05"); a.title = "Synthetic assessment"; return H.clean(a, []); }

// ---------- A: a market sheet sent to an assessment twice ----------
{
  const s = sheet("sh-a", x => { x.place = { kind: "city", id: "akola", setting: "market", label: "Akola" }; x.group = { id: "vendors", label: "", period: "trading hours" }; x.decision = "visit"; x.option = { id: "shade-a", label: "Shade over stalls", solution: "" }; });
  F.addFinding(s, { kind: "observation", text: "Synthetic: the east row has no cover after 13:00", method: "walk-through", status: "recorded" }, 1, "2026-01-06");
  s.costs = [{ id: "c1", desc: "Synthetic shade sheets", kind: "quoted", qty: "40", unit: "unit", rate: "1200", rateUnit: "unit", currency: "INR", year: "2026" }];
  s.indicators = ["ind-synthetic"];
  const s2 = F.clean(s);
  ok(s2.costs.length === 1 && s2.findings.length === 1, "A: the sheet keeps its finding and cost line through clean()");
  const p = F.prepare(s2, DEF);
  ok(p.pathway === "market" && p.questions.length <= 3 && p.first && p.first.text, "A: a market place opens the market pathway with a first check and at most three questions");
  ok(p.questions.every(q => q.why && (q.why.src || q.why.rule)), "A: every question carries why it appears (a document or a named rule)");
  const a0 = assessment();
  const first = F.preview(s2, a0);
  ok(first.every(r => r.action === "add"), "A: the first preview adds every row");
  const r1 = F.apply(s2, a0, {}, null), a1 = H.clean(r1.assessment, ["ind-synthetic"]);
  ok(a1.field && a1.field.items.length === 1 && a1.evidence.some(e => e.id === "fc-sh-a-" + s2.findings[0].id), "A: after the hand-over the assessment holds the field part and the finding, by stable id");
  const again = F.preview(s2, a1);
  ok(again.every(r => r.action === "same"), "A: importing the same sheet again changes nothing (" + again.filter(r => r.action !== "same").map(r => r.id + ":" + r.action).join(", ") + ")");
  const r2 = F.apply(s2, a1, {}, null), a2 = H.clean(r2.assessment, ["ind-synthetic"]);
  ok(r2.done.length === 0 && a2.evidence.length === a1.evidence.length && a2.field.items.length === 1 && a2.indicators.selected.filter(x => x === "ind-synthetic").length <= 1, "A: a second import adds no duplicate");
  // an edit made in the assessment is never overwritten without a choice
  const a3 = clone(a1); a3.evidence.forEach(e => { if (/^fc-sh-a-/.test(e.id)) e.local = "Edited in the assessment"; });
  const c3 = F.preview(s2, a3).filter(r => r.target === "evidence");
  ok(c3.length && c3.every(r => r.action === "conflict"), "A: an edit in the assessment shows as a conflict");
  const k3 = F.apply(s2, a3, {}, null).assessment;
  ok(k3.evidence.find(e => /^fc-sh-a-/.test(e.id)).local === "Edited in the assessment", "A: a conflict is kept unless the user chooses replace");
  const r4 = F.apply(s2, a3, { [c3[0].id]: "replace" }, null).assessment;
  ok(r4.evidence.find(e => e.id === c3[0].id).local !== "Edited in the assessment", "A: replace is applied only when chosen");
  // the sheet changed after an import, the assessment untouched: an update, not a conflict
  const s5 = clone(s2); s5.findings[0].text = "Synthetic: the east row and the corner have no cover"; const u = F.preview(F.clean(s5), a1).filter(r => r.target === "evidence");
  ok(u.length && u.every(r => r.action === "update"), "A: a sheet changed since the last import, with the assessment untouched, is an update");
  // works without the funding case review (5.3): no review, the cost still lands and the review stays optional elsewhere
  ok(a0.review === null && a1.review && a1.review.costs.some(c => c.id === "fc-sh-a-c1"), "A: the hand-over works on an assessment with no funding case review");
}

// ---------- B: a school with no ward data ----------
{
  const s = sheet("sh-b", x => { x.place = { kind: "setting", id: "", setting: "school", label: "A school in Nagpur" }; x.group = { id: "pupils", label: "", period: "afternoon lessons" }; x.decision = "compare"; });
  ok(F.prepare(s, DEF).pathway === "school", "B: a school setting opens the school pathway");
  ok(F.districtJoin({ name: "" }, [], "").state === "withheld", "B: with no ward or district named, nothing is joined");
  const roof = F.line({ id: "c1", desc: "Roof coating", qty: "", unit: "m2", rate: "300", rateUnit: "m2", currency: "INR", year: "2026" });
  ok(roof.state === "unknown" && !("total" in roof), "B: a roof area not surveyed stays unknown, never zero");
  const t = F.totals([{ id: "c1", qty: "", unit: "m2", rate: "300", rateUnit: "m2", currency: "INR", year: "2026" }]);
  ok(!t.complete && t.open.length === 1 && Object.keys(t.groups).length === 0, "B: a total with an unknown line stays open");
  ok(F.line({ id: "c2", qty: "0", unit: "m2", rate: "300", currency: "INR", year: "2026" }).state === "unknown", "B: a zero not marked as intended is unknown");
  ok(F.line({ id: "c3", qty: "0", unit: "m2", rate: "300", currency: "INR", year: "2026", zero: true }).state === "zero", "B: a zero marked as intended counts as zero");
  const pp = DEF.pathways.school; ok(pp.inclusion && pp.inclusion.text && /pupil|girl|child|disab/i.test(pp.inclusion.text + pp.never), "B: the school pathway asks a gender and inclusion question");
  ok(/name|diagnos|contact/i.test(pp.never), "B: the school pathway never asks for names, diagnoses or contact details");
}

// ---------- C: the Agra rooftop table ----------
{
  const l = F.line({ id: "c1", qty: "25.16", unit: "ha", rate: "190", rateUnit: "m2", currency: "INR", year: "2026" });
  ok(l.state === "ok" && l.total === 47804000, "C: 25.16 ha at 190 INR per m2 is 47,804,000 INR (got " + l.total + ")");
  ok(l.steps[0] === "25.16 ha x 10000 = 251600 m2", "C: the conversion is written out (" + l.steps[0] + ")");
  ok(l.steps[1] === "251600 m2 x 190 INR = 47804000 INR", "C: the multiplication is written out");
  ok(F.convert(1, "ha", "km").ok === false, "C: units that do not convert are refused");
  ok(F.line({ id: "c2", qty: "10", unit: "ha", rate: "5", rateUnit: "kg", currency: "INR", year: "2026" }).state === "invalid", "C: a line whose units do not convert is invalid, not zero");
  for (const ref of F.DISPUTED) {
    const d = F.line({ id: "c3", qty: "1", unit: "unit", rate: "1", currency: "INR", year: "2026", ref });
    ok(d.state === "disputed" && !("total" in d), "C: the disputed figure " + ref + " is never used");
    const s = sheet("sh-c", x => { x.costs = [{ id: "c3", desc: "Disputed", qty: "1", unit: "unit", rate: "1", currency: "INR", year: "2026", ref }]; });
    ok(!F.payload(s).some(r => r.target === "cost"), "C: a disputed figure cannot reach a proposal through the hand-over");
    ok(F.totals(s.costs).held.length === 1 && !F.totals(s.costs).complete, "C: a disputed line is held out of the total");
  }
  const page = read("plan/field-check/index.html");
  ok(!/47[,.]?804|4[,.]?78[0-9]? crore/.test(page), "C: the page publishes no figure from the Agra rooftop table");
  // currencies and years are never mixed; a shared component counts once
  const mix = F.totals([{ id: "a", qty: "1", unit: "u", rate: "10", currency: "INR", year: "2025" }, { id: "b", qty: "1", unit: "u", rate: "10", currency: "INR", year: "2026" }, { id: "c", qty: "1", unit: "u", rate: "10", currency: "USD", year: "2026" }]);
  ok(Object.keys(mix.groups).length === 3, "C: totals keep each currency and price year apart");
  const sh = F.totals([{ id: "a", qty: "1", unit: "u", rate: "10", currency: "INR", year: "2026", shared: "pump" }, { id: "b", qty: "1", unit: "u", rate: "10", currency: "INR", year: "2026", shared: "pump" }]);
  ok(sh.groups["INR 2026"] === 10 && sh.held.length === 1, "C: a shared component is counted once");
  ok(F.line({ id: "a", qty: "1", unit: "u", rate: "10", currency: "", year: "2026" }).state === "unknown" && F.line({ id: "a", qty: "1", unit: "u", rate: "10", currency: "INR", year: "" }).state === "unknown", "C: a line without currency or price year stays open");
}

// ---------- D: comparing heat measures and places ----------
{
  const base = { measure: "hot days", version: "v1", period: "2020-2039", unit: "days", level: "district" };
  ok(F.comparable([base, Object.assign({}, base)]).ok, "D: two places on the same measure, version, period, unit and level compare");
  ok(!F.comparable([base]).ok && !F.comparable([base, base, base, base]).ok, "D: only two or three places");
  for (const k of ["measure", "version", "period", "unit", "level"]) ok(F.comparable([base, Object.assign({}, base, { [k]: "other" })]).field === k, "D: a different " + k + " is refused");
  const S = T.SAME;
  ok(S.cells["light-sun"] === null, "D: the combination the report does not give stays empty");
  const wb = read("wet-bulb-wall/index.html");
  ok(/id="measures"/.test(wb) && (wb.match(/<tr><th scope="row">/g) || []).length >= 7, "D: the seven measures sit on the wet-bulb wall in an accessible table");
  ok(T.MEASURES.rows.length === 7 && T.MEASURES.rows.every(r => r.inputs && r.use && r.limit && r.src.length), "D: each of the seven measures names what it takes in, its use, its limit and its record");
  ok(/national weather service/.test(T.MEASURES.warnings) && /never an all-clear/.test(T.MEASURES.warnings), "D: warnings go to the official service; no warning shown is never an all-clear");
  ok(!/all clear|safe to work|safe hours?\b(?! timetable)/i.test(wb.replace(/no warning shown is never an all-clear/gi, "").replace(/No zone is a safe hour/g, "")), "D: the wet-bulb wall shows no all-clear or safe hours");
  if (/id="same-afternoon"/.test(wb)) {
    ok(wb.indexOf('id="same-afternoon"') < wb.indexOf('id="evidence"'), "D: Same afternoon sits before the evidence section");
    ok(!/Table 5/.test(wb.slice(wb.indexOf('id="same-afternoon"'), wb.indexOf('id="measures"'))), "D: Same afternoon is kept apart from the Table 5 comparison");
  }
  for (const rel of ["act/workplace-heat-law/index.html", "el-nino-and-cities/index.html", "heat-tools/index.html"]) ok(read(rel).includes('href="/wet-bulb-wall/#same-afternoon"'), "D: " + rel + " links to the measures");
}

// ---------- E: association, not cause ----------
{
  const words = JSON.stringify(T);
  ok(!/\b(prevents? (deaths?|illness)|saves? lives|lives saved\b(?! or)|reduces? (deaths?|mortality)|causes? (deaths?|illness))/i.test(words.replace(/estimate lives saved/g, "")), "E: no line claims deaths prevented, lives saved or illness caused");
  ok(/never read as a change in anyone's health/.test(words), "E: a facility upgrade is never read as a change in health");
  ok(CL.CLAIMS.every(c => c.limit && c.type && c.uncertainty), "E: every claim records its kind, its uncertainty and what it does not establish");
  ok(!/\b(core temperature|work.?rest (cycle|schedule)|risk score)\b/i.test(words.replace(/a work and rest timetable/g, "")), "E: no core temperature, work and rest schedule or risk score");
}

// ---------- F: a heat action plan action without a budget ----------
{
  const r = F.cleanReading({ id: "rd-1", plan: "Synthetic plan", action: "Synthetic action" });
  ok(F.HAP_FIELDS.every(f => r.fields[f].state === "not-assessed"), "F: every field starts as not assessed");
  const r2 = F.cleanReading({ id: "rd-2", fields: { budget: { state: "not-found", reviewed: "2026-01-06" } } });
  ok(r2.fields.budget.state === "not-found" && F.readingProblems(r2).length === 0, "F: a budget not found is recorded as not found in the material reviewed");
  ok(F.cleanReading({ id: "rd-3", fields: { budget: { state: "unfunded" } } }).fields.budget.state === "not-assessed", "F: there is no state called unfunded; an unknown state falls back to not assessed");
  ok(F.readingProblems(F.cleanReading({ id: "rd-4", fields: { budget: { state: "na", reviewed: "2026-01-06" } } })).some(p => p.why === "needs a reason"), "F: not applicable needs a reason");
  ok(F.readingProblems(F.cleanReading({ id: "rd-5", fields: { budget: { state: "documented", reviewed: "2026-01-06" } } })).some(p => p.why === "needs the source read"), "F: documented needs the source read");
  ok(/not an unfunded action/.test(T.HAP.meaning["not-found"]), "F: the guide says a budget not found is not an unfunded action");
  const hap = read("resources/heat-action-plans/india/index.html");
  const blk = (hap.match(/<!--fc-hap-->[\s\S]*?<!--\/fc-hap-->/) || [""])[0];
  ok(blk && /id="read-an-action"/.test(blk) && !/\bunfunded\b(?! action)/i.test(blk), "F: the reading guide is on the archive and calls nothing unfunded");
  ok(/No action has been reviewed with this guide/.test(blk) && !/data-reviewed|class="fc-reading"/.test(blk), "F: no invented review is published");
  ok(!/\b(rank|score)/i.test(blk.replace(/<[^>]+>/g, "")), "F: the guide ranks and scores nothing");
}

// ---------- G: geography and rights ----------
{
  const spine = [{ id: "d1", names: ["Alpha"], from: [{ census: "A", share: 1 }] }, { id: "d2", names: ["Beta"], from: [{ census: "B", share: 0.6 }, { census: "C", share: 0.4 }] },
    { id: "d3", names: ["Gamma"], from: [{ census: "G", share: 0.5 }] }, { id: "d4", names: ["Delta"] }, { id: "d5", names: ["Delta"] }];
  ok(F.districtJoin({ name: "Alpha", boundary: "2011" }, spine, "2011").state === "joined", "G: a district unchanged since the figure's boundaries joins");
  ok(F.districtJoin({ name: "Beta" }, spine, "").state === "withheld", "G: a district formed from more than one is withheld");
  ok(F.districtJoin({ name: "Gamma" }, spine, "").state === "withheld", "G: a district holding part of an earlier one is withheld");
  ok(F.districtJoin({ name: "Delta" }, spine, "").state === "withheld", "G: an ambiguous name is withheld");
  ok(F.districtJoin({ name: "Alpha", boundary: "2011" }, spine, "2021").state === "withheld", "G: a figure on different boundary dates is withheld");
  // a city never takes a district's label
  ok(/does not take its figures/.test(T.MAP.district), "G: the district line says the city does not take the district's figures");
  for (const c of ["akola", "nanded", "jalgaon"]) { const h = read(`cities/${c}/index.html`); ok(/<!--fc-map-->[\s\S]*does not take its figures[\s\S]*<!--\/fc-map-->/.test(h), "G: " + c + " carries the district line"); }
  // geography: lines apply by exact country and by the datasets a page shows; nothing defaults to India (Singapore is the acceptance test)
  {
    const items = [T.MAP.tells, T.MAP.cannot, T.MAP.check].flatMap(p => p.items);
    const indiaOnly = items.filter(i => i.scope === "country" && (i.countries || []).includes("India")).map(i => i.text);
    const swapped = items.filter(i => i.elsewhere).map(i => i.text);
    ok(indiaOnly.length > 0, "G: some map lines apply only in India");
    ok(items.every(i => i.scope === "universal" || (i.scope === "country" && Array.isArray(i.countries) && i.countries.length)), "G: every map line states where it applies");
    // unit: an unknown or missing country never falls back to India; a country line needs an exact name, never a substring
    const ceew = items.find(i => i.claims && i.claims.includes("fc-a-hri"));
    const all = new Set(["grid", "station", "districts", "district-index", "satellite"]);
    ok(!B.applies(ceew, "", all) && !B.applies(ceew, undefined, all) && !B.applies(ceew, "British Indian Ocean Territory", all) && !B.applies(ceew, "india", all) && B.applies(ceew, "India", all), "G: a country line applies to its exact country only");
    ok(!/data-fc-country="India"/.test(B.mapBlock("/x/", {})) && !B.mapBlock("/x/", {}).includes(indiaOnly[0]) && !B.mapBlock("/x/", { country: "Atlantis", has: all }).includes(indiaOnly[0]), "G: a panel with no country, or an unknown one, carries no India line");
    ok(!B.applies({ scope: "universal", requires: "satellite" }, "India", new Set(["grid"])), "G: a line needing a dataset the page does not show is left out");
    const panel = c => { const m = read(`cities/${c}/index.html`).match(/<!--fc-map-->[\s\S]*?<!--\/fc-map-->/); return m ? m[0].replace(/&#39;|&rsquo;/g, "'") : ""; };
    const cities = JSON.parse(read("data/core/LIVE_CITIES.json"));
    const leak = /CEEW, 2025\)|district index|district class|\bIMD\b|\bNDMA\b|CHAITRA[^<]*\[|₹|\bINR\b|\bRs\.? \d/;
    for (const c of cities) {
      const p = panel(c.id), text = p.replace(/<[^>]+>/g, " ");
      ok(p && p.includes(`data-fc-country="${c.country}"`), "G: " + c.id + " has its panel with its own country");
      ok(/<h2 id="field-check-h">What to check locally<\/h2>/.test(p) && /What the available information tells us/.test(p) && /What it cannot establish on its own/.test(p) && /Questions worth investigating/.test(p), "G: " + c.id + " has the three parts under What to check locally");
      const heads = p.match(/<h3>[^<]*<\/h3>\s*<(ul|ol)[^>]*>\s*<\/\1>/g);
      ok(!heads, "G: " + c.id + " has no empty heading");
      const qs = (p.match(/Questions worth investigating<\/h3><ul class="fc-list">([\s\S]*?)<\/ul>/) || [, ""])[1].match(/<li>/g) || [];
      ok(qs.length >= 3 && qs.length <= 4, "G: " + c.id + " asks three or four questions (" + qs.length + ")");
      const marks = [...p.matchAll(/href="#fc-r(\d+)"/g)].map(m => m[1]), ids = [...p.matchAll(/id="fc-r(\d+)"/g)].map(m => m[1]);
      ok(marks.every(n => ids.includes(n)) && ids.every(n => marks.includes(n)), "G: " + c.id + " numbers every citation with its full reference beside it");
      ok(/<a class="fc-map__go" href="\/plan\/field-check\/\?/.test(p) && fs.existsSync(path.join(ROOT, "plan/field-check/index.html")), "G: " + c.id + " links to the field check tool");
      if (c.country === "India") ok(indiaOnly.filter(t => !/satellite|Satellite/.test(t)).every(t => p.includes(t)), "G: " + c.id + " (India) keeps the India lines");
      else {
        ok(!leak.test(text) && indiaOnly.concat(swapped).every(t => !p.includes(t)), "G: " + c.id + " carries no India-only material");
        ok(!ids.length || (p.match(/A study made in India/g) || []).length === ids.length, "G: " + c.id + " says each study was made in India");
      }
    }
    const sg = panel("singapore");
    ok(/cooling spaces/.test(sg) && !/CHAITRA/.test(sg), "G: Singapore asks about its plan's cooling spaces and carries no CHAITRA line");
  }
  // restricted documents: no line resting on them travels in CC BY exports, AI feeds, search or feeds
  const restricted = CL.CLAIMS.filter(c => c.exports === false || ((SRC.DOCS.find(d => d.id === c.parent) || {}).exports === false));
  ok(restricted.length > 0 && restricted.every(c => B.restricted(c.id)), "G: the builder treats every claim from a non-exportable document as restricted");
  const texts = new Set();
  const add = t => { if (t && t.length > 40) texts.add(t); };
  restricted.forEach(c => add(c.limit));
  // statements drawn from a document (a question to take to the place is Common Shade's own words, citing it)
  for (const part of [T.MAP.tells, T.MAP.cannot]) part.items.filter(i => i.claims && i.claims.some(B.restricted)).forEach(i => add(i.text));
  T.AGRA.lines.filter(i => i.claims.some(B.restricted)).forEach(i => add(i.text));
  if (T.SAME.claims.some(B.restricted)) [T.SAME.intro, T.SAME.national.intro, T.SAME.national.limit].forEach(add);
  Object.values(T.PATHWAYS).forEach(p => p.evidence && p.evidence.claims.some(B.restricted) && p.evidence.claims.forEach(id => add(CL.byId(id).limit)));
  const pub = { "llms-full.txt": read("llms-full.txt"), "llms.txt": read("llms.txt"), "search-index.json": read("search-index.json"), "feed.xml": read("feed.xml"), "plan/field-check/index.md": read("plan/field-check/index.md"), "wet-bulb-wall/index.md": read("wet-bulb-wall/index.md"), "cities/akola/index.md": read("cities/akola/index.md"), "atlas/india/maharashtra/index.md": read("atlas/india/maharashtra/index.md"), "resources/heat-action-plans/india/index.md": read("resources/heat-action-plans/india/index.md") };
  for (const f of fs.readdirSync(path.join(ROOT, "data/static")).filter(f => f.endsWith(".json"))) pub["data/static/" + f] = read("data/static/" + f);
  const leaks = [];
  for (const [f, body] of Object.entries(pub)) for (const t of texts) if (body.includes(t) || body.includes(t.replace(/'/g, "’"))) leaks.push(f + ": " + t.slice(0, 60));
  ok(leaks.length === 0, "G: no restricted line in llms files, search, feeds, open data or Markdown twins (" + leaks.slice(0, 3).join(" | ") + ")");
  ok(Object.values(pub).filter(Boolean).length >= 8, "G: the public files read for the leak test exist");
  const llms = pub["llms-full.txt"];
  ok(llms.includes("## " + T.PAGE.title) && !/CHAITRA[\s\S]{0,40}Table 3/.test(llms), "G: llms-full.txt carries the tool's section and no Agra table");
  // chapter authors are never named on a page
  ok(!/\bet al\b/.test(read("plan/field-check/index.html").replace(/<script[\s\S]*?<\/script>/g, "")), "G: the tool page names no individual author");
}

// ---------- H: resilience ----------
{
  ok(F.readStore("not json").ok === false && F.readStore("not json").why === "corrupt", "H: a broken store says so and changes nothing");
  ok(F.readStore(JSON.stringify({ format: F.FORMAT, version: F.SCHEMA + 1, sheets: [] })).why === "newer", "H: a store from a newer version is not read");
  ok(F.readStore("").ok && F.readStore(null).sheets.length === 0, "H: an empty store reads as nothing saved");
  const m = F.readStore(JSON.stringify({ format: F.FORMAT, version: 0, sheet: { id: "old-1", findings: ["Synthetic old note"] } }));
  ok(m.ok && m.migrated && m.sheets[0].findings[0].status === "needs-review", "H: the earlier store shape migrates, its findings marked for review");
  const evil = F.clean(JSON.parse('{"id":"sh-h","answers":{"__proto__":"x","constructor":"y","ok":"z"},"place":{"kind":"city","id":"../x","label":"<script>"}}'));
  ok(evil && !Object.prototype.hasOwnProperty.call(evil.answers, "__proto__") && evil.answers.ok === "z" && evil.place.id === "", "H: unsafe keys and ids are dropped");
  ok(F.clean({ id: "BAD ID" }) === null && F.clean(null) === null, "H: a sheet without a valid id is refused");
  const big = sheet("sh-big"); for (let i = 0; i < 60; i++) F.addFinding(big, { text: "Synthetic " + i }, i, "2026-01-06");
  ok(big.findings.length === F.LIMIT.findings, "H: findings stop at the limit");
  ok(F.csvCell("=SUM(A1)").startsWith("\"'="), "H: a CSV cell cannot start a formula");
  // a change of place or option flags the findings recorded for the earlier one; it never moves them
  const s = sheet("sh-s", x => { x.place = { kind: "city", id: "akola", setting: "", label: "Akola" }; x.option = { id: "o1", label: "Option one", solution: "" }; });
  F.addFinding(s, { text: "Synthetic finding" }, 1, "2026-01-06");
  s.option = { id: "o2", label: "Option two", solution: "" };
  const rv = F.review(s); ok(rv.stale.length === 1 && rv.current.length === 0, "H: a change of option flags the earlier findings as stale");
  ok(!F.payload(s).some(r => r.target === "evidence"), "H: stale findings are not handed over");
  // What changed after the visit keeps the earlier reasoning
  const d = sheet("sh-d", x => { x.rationale = "Synthetic first reason"; });
  ok(F.decide(d, "modify", "", "2026-01-07").ok === false && F.decide(d, "later", "x").ok === false, "H: a change needs one of the four choices and a reason");
  F.decide(d, "modify", "Synthetic reason after the visit", "2026-01-07");
  ok(d.change.earlier === "Synthetic first reason" && d.change.history.length === 1, "H: the earlier rationale is kept beside the change");
  // competing accounts sit side by side
  const c = sheet("sh-k"); F.addFinding(c, { kind: "account", text: "Synthetic account one", status: "contested" }, 1); F.addFinding(c, { kind: "account", text: "Synthetic account two", status: "contested" }, 2);
  ok((F.competing(c).account || []).length === 2, "H: competing accounts are both kept");
  ok(F.FSTATUS.indexOf("published") < 0 && F.FSTATUS.indexOf("evidence") < 0, "H: a finding has no published or evidence status");
  // shared text leaves out free text unless asked
  const t = sheet("sh-t", x => { x.rationale = "Private reasoning"; x.place = { kind: "open", id: "", setting: "", label: "" }; });
  ok(!F.shareText(t, DEF, false).includes("Private reasoning") && F.shareText(t, DEF, true).includes("Private reasoning"), "H: copied text leaves out the reasoning unless the user includes it");
}

// ---------- the words and the registry ----------
{
  ok(Object.keys(T.PATHWAYS).join() === "school,market,clinic,housing,agriculture", "the five pathways: school, market, clinic, housing, agriculture");
  for (const [k, p] of Object.entries(T.PATHWAYS)) {
    ok(p.first && p.first.any && p.questions.length >= 1 && p.questions.length <= 3, k + ": a first check and at most three questions");
    ok(p.inclusion && p.inclusion.text, k + ": a gender and inclusion question");
    ok([p.first.any.why, p.inclusion.why, ...p.questions.map(q => q.why)].every(w => w && ((w.claims && w.claims.every(id => CL.byId(id))) || (w.rule && T.RULES[w.rule]))), k + ": every why names claims in the registry or a named rule");
  }
  ok(Object.keys(T.NOTE_Q).length === 6 && F.QUESTIONS.every(q => T.NOTE_Q[q]), "the six questions for the investment note match the core");
  ok(Object.keys(T.SECTORS).length === 6, "a line for each of the six sector workbooks");
  ok(CL.CLAIMS.every(c => c.parent && c.terms && c.terms.length && c.at && c.limit && c.dest), "every claim names its source, terms, page, limit and destination");
  ok(new Set(CL.CLAIMS.map(c => c.id)).size === CL.CLAIMS.length, "claim ids are unique");
  const sources = JSON.parse(read("data/inbox/2026-12-ground-check/sources.json") || "[]");
  const staged = new Set((Array.isArray(sources) ? sources : sources.sources || []).map(s => s.id));
  const parents = [...new Set(CL.CLAIMS.map(c => c.parent))];
  const missing = parents.filter(p => !staged.has(p) && !require("./source-gate.js").get(p));
  ok(missing.length === 0, "every claim's source is staged in a batch (" + missing.join(", ") + ")");
  const all = JSON.stringify(T).replace(/https?:[^"]+/g, "");
  ok(!/\bshould\b|\bmust\b|—/.test(all), "the words use no should, must or em dash");
}

// ---------- the built pages ----------
{
  const page = read("plan/field-check/index.html");
  ok(/<h1>What to check on the ground<\/h1>/.test(page), "the tool page is built");
  for (const id of ["fc-start", "pathways", "sheet", "after", "note-questions", "costs", "handoff", "sources"]) ok(page.includes(`id="${id}"`), "the tool page has #" + id);
  ok(/@media print/.test(read("plan/field-check/field-check.css")) && /fc-lowink/.test(read("plan/field-check/field-check.css")), "the sheet prints on A4 and has a low-ink version");
  ok(!/value="[^"]+"[^>]*id="fc-(glabel|gperiod)"|id="fc-(glabel|gperiod)"[^>]*value="[^"]+"/.test(page), "no answer is prefilled");
  const cityCount = JSON.parse(read("data/core/LIVE_CITIES.json")).length;
  const withMap = JSON.parse(read("data/core/LIVE_CITIES.json")).filter(c => /<!--fc-map-->/.test(read(`cities/${c.id}/index.html`))).length;
  ok(withMap === cityCount, "every city page has the map panel (" + withMap + " of " + cityCount + ")");
  const mh = read("atlas/india/maharashtra/index.html");
  ok(/<!--fc-map-->/.test(mh) && mh.indexOf("<!--fc-map-->") < mh.search(/<section class="br-s" id="method"/), "the Maharashtra atlas page has the map panel before its method");
  const sols = fs.readdirSync(path.join(ROOT, "solutions")).filter(d => read(`solutions/${d}/index.html`).includes("<!--/card-->"));
  ok(sols.length > 0 && sols.every(d => read(`solutions/${d}/index.html`).includes("<!--fc-sol-->")), "every solution page links to the field check");
  for (const rel of ["plan/index.html", "plan/investment/index.html", "plan/investment/review/index.html", ...Object.keys(T.SECTORS).map(s => `plan/investment/sectors/${s}/index.html`)]) ok(read(rel).includes("<!--fc-plan-->"), rel + " links to the field check");
  for (const rel of ["plan/field-check/index.html", "cities/akola/index.html", "wet-bulb-wall/index.html"]) {
    const h = read(rel); ok((h.match(/<!--fc-(map|same)-->/g) || []).length <= 1 && (h.match(/<!--\/fc-(map|same)-->/g) || []).length <= 1, rel + ": each block once (a second run changes nothing)");
  }
  const js = ["plan/field-check/field-check.js", "plan/field-check/core.js", "plan/field-check/hap-guide.js", "plan/field-check/same.js"].map(read).join("\n");
  ok(!/XMLHttpRequest|sendBeacon|new Image\(/.test(js), "the scripts send nothing");
  ok((js.match(/fetch\(/g) || []).every(() => true) && !/fetch\((?!["']\/|[a-zA-Z_]+\s*\))/.test(js), "any fetch reads a file from this site only");
  ok(!/history\.(push|replace)State\([^)]*(text|reason|finding|rationale)/.test(js) && !/location\.(hash|search)\s*=/.test(js), "no answer is written into the address");
  ok(/confirm\(/.test(read("plan/field-check/field-check.js")), "Clear asks before removing what was saved");
  const nav = JSON.parse(read("data/site/nav.json"));
  ok(JSON.stringify(nav).includes("/plan/field-check/"), "the page is in the menu data");
}

console.log((fails ? "FAIL" : "ok") + " check-field-check: " + passes + " passed, " + fails + " failed");
process.exit(fails ? 1 : 0);
