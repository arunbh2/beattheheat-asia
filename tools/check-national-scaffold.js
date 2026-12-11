#!/usr/bin/env node
// Common Shade: the national heat resilience scaffold (tools/build-national-scaffold.js; the brief:
// briefs/national-heat-scaffold-prompt.md). Checks the country records (tools/national-model.js: known levers, entries
// that cite staged sources with terms, a line shown only when every term was found), the heat-stress port
// (city-heat/heat-indices-core.js) against thermofeel's reference values, the projections and city figures files,
// "Heat resilience, stage by stage" on every covered country page, the workbook (/plan/national/ and
// plan/national/national-core.js: lifecycle and per-person arithmetic on fixtures, no return-on-investment metric
// calculated, the lenders' note and the no-guarantee line), scaffold.json, llms-full.txt, the Act menu and the voice.
"use strict";
const fs = require("fs"), path = require("path");
const ROOT = path.join(__dirname, ".."), read = p => fs.readFileSync(path.join(ROOT, p), "utf8");
const M = require("./national-model.js"), T = require("./national-text.js"), G = require("./source-gate.js");
const I = require("../city-heat/heat-indices-core.js"), N = require("../plan/national/national-core.js");
const REF = require("../research/2026-12/national-scaffold/indices/reference.json");
const REGIONS = require("./open-data/regions.json").countries;
let fails = 0; const ok = (c, m, fix) => { console.log(`  ${c ? "ok  " : "FAIL"} ${m}${c || !fix ? "" : `\n       fix: ${fix}`}`); if (!c) fails++; };
const BUILD = "node tools/build-static.js";

// 1. the country records
const errs = M.validate();
ok(!errs.length, `country records in data/national/ are well formed${errs.length ? `; ${errs[0]}` : ""}`, "see data/national/README.md");
const recs = T.records();
ok(recs.length === REGIONS.length, `every covered country has a record (${recs.length} of ${REGIONS.length})`, BUILD);
let shownBad = [];
for (const r of recs) for (const [id, v] of Object.entries(r.levers)) for (const e of v.entries) if (!e.sources.length) shownBad.push(`${r.slug}/${id}`);
ok(!shownBad.length, `every entry shown cites at least one checked source${shownBad.length ? `; not: ${shownBad[0]}` : ""}`);
// the gate on a fixture: an entry whose term no source holds is not shown
const fx = { state: "found", text: "fixture", sources: [{ id: "nhs-in-icap", terms: ["a term no source holds 0xC0FFEE"] }] };
ok(!fx.sources.every(s => G.found(s.id, s.terms)), "a line whose term was not found is held back (fixture)");
const ex = recs.filter(r => r.examined).map(r => r.slug).sort();
ok(ex.includes("india") && ex.includes("bangladesh"), `the pilot countries are read lever by lever (${ex.join(", ")})`, "add data/national/<slug>.json");
for (const r of recs.filter(r => r.examined)) {
  const missing = M.LEVERS.filter(l => !r.levers[l.id]).map(l => l.id);
  ok(!missing.length, `${r.name}: every lever has a state${missing.length ? `; missing: ${missing.join(", ")}` : ""}`);
}

// 2. heat stress: the port against thermofeel (ECMWF) reference values
const near = (a, b, t) => Math.abs(a - b) <= t;
ok(REF.wbgt.every(c => near(I.wbgt(...c.in).wbgt, c.wbgt, 0.01)), `WBGT matches thermofeel on ${REF.wbgt.length} cases (within 0.01 °C)`, "node research/2026-12/national-scaffold/indices/make-core.py");
ok(REF.utci.every(c => near(I.utci(...c.in).utci, c.utci, 0.01)), `UTCI matches thermofeel on ${REF.utci.length} cases (within 0.01 °C)`);
ok(REF.mrt.every(c => near(I.mrtFromGlobe(...c.in), c.mrt, 0.01)), `mean radiant temperature from globe matches thermofeel on ${REF.mrt.length} cases`);
const C = JSON.parse(read("data/site/heat-indices-cities.json")), cities = Object.values(C.cities || C);
const badC = cities.filter(c => !c || !c.wbgt || !c.utci || !(c.wbgt.median <= c.wbgt.highest) || !(c.utci.median <= c.utci.highest) || c.wbgt.highest > 40 || c.utci.highest > 55);
ok(cities.length && !badC.length, `city heat-stress figures are in range, median below highest (${cities.length} cities)${badC.length ? `; not: ${badC[0] && badC[0].name}` : ""}`, "node research/2026-12/national-scaffold/indices/cities.js");

// 3. projections
const F = JSON.parse(read("data/site/national-futures.json"));
const noFut = REGIONS.filter(c => !F.countries || !F.countries[c.iso3]).map(c => c.iso3);
ok(!noFut.length, `country-average projections for every covered country${noFut.length ? `; missing: ${noFut.join(", ")}` : ""}`, "node research/2026-12/national-scaffold/futures.js");

// 4. the country pages
for (const c of REGIONS) {
  const f = `countries/${c.slug}/index.html`; if (!fs.existsSync(path.join(ROOT, f))) { ok(false, `${f} exists`); continue; }
  const h = read(f), blocks = (h.match(/<!--nhs-->/g) || []).length;
  ok(blocks === 1 && h.includes(`id="${T.SECTION.id}"`) && M.STAGES.every(s => h.includes(`id="nhs-${s.id}"`)) && h.includes("/plan/national/national.css"),
    `${c.slug}: one "Heat resilience, stage by stage" block with all five stages and its stylesheet`, BUILD);
}
const IN = read("countries/india/index.html");
const held = recs.flatMap(r => r.held || []);
ok(held.every(x => !IN.includes(String(x).split(": ").slice(1).join(": ").slice(0, 60)) || !String(x).startsWith("india/")), "a held line is not on the page");

// 5. the workbook
const W = read("plan/national/index.html");
ok(W.includes('id="nhs-app"') && W.includes('id="nhs-blank"') && W.includes("national-core.js") && W.includes("national.js"), "/plan/national/ has the workbook, its scripts and a worksheet without JavaScript", BUILD);
const s = N.clean({ currency: "INR", actions: [{ name: "Shade", capex: "1000", opex: "100", years: "5", people: "30" }, { name: "Blank" }] });
ok(N.lifecycle(s.actions[0]) === 1500 && N.perPerson(s.actions[0]) === 50, "lifecycle cost and cost per person covered on a fixture (1000 + 100 x 5 = 1500; 1500 / 30 = 50)");
ok(N.lifecycle(s.actions[1]) == null && N.perPerson(s.actions[1]) == null, "no figure is filled in when the team entered none");
const md = Object.keys(N.AUDIENCES).map(a => N.markdown(s, a)).join("\n");
const src = read("plan/national/national-core.js") + read("plan/national/national.js");
ok(!/\b(npv|irr|payback|discount)\s*\(/i.test(src) && !/Math\.pow\([^)]*rate/i.test(src), "the workbook calculates no NPV, IRR, payback or discounting");
ok(md.includes(N.NO_GUARANTEE) && md.includes(N.LENDERS_ASK) && W.includes(N.NO_GUARANTEE), "the outline names what lenders will ask for and says a prospectus does not guarantee funding");
ok(!/\b(score|rank|ranked|ranking|best|worst|leader|laggard)\b/i.test(md), "the outline carries no score or ranking words");
const J = JSON.parse(read("plan/national/scaffold.json"));
ok(J.countries.length === recs.length && J.stages.length === 5, "plan/national/scaffold.json lists every country and five stages", BUILD);

// 7. the money map, unit costs and workbook v2 (briefs/national-workbook-100x-prompt.md, Phases 1 to 4)
const MO = require("./national-money.js"), MD = MO.load();
for (const c of REGIONS) {
  const m = MO.country(c.slug), raw = MD.countries[c.slug] || [];
  ok(raw.every(l => MO.KINDS[l.kind] && l.text && l.sources.length && l.sources.every(x => x.id && x.terms && x.terms.length)), `${c.slug}: every money line has a kind, words and a source with terms`, "see data/national/money.json about");
  ok(m.lines.every(l => l.sources.every(x => x.url)), `${c.slug}: every money line shown links its source`);
}
ok(!MO.gate([MO.fixtures.heldLine]).lines.length, "a money line whose term was not found is held back (fixture)");
const nh = MO.gate([Object.assign({}, MO.fixtures.fundNotNamingHeat, { sources: [{ id: "nw-in-fc16", terms: ["eleven States have already notified heat wave as a State"] }] })]).lines[0];
ok(nh && nh.heat === "not-named" && MO.HEAT["not-named"] === "Heat is not named in the rules read", "a fund that does not name heat reads \"Heat is not named in the rules read\" (fixture)");
ok(W.includes(MO.HEAT["not-named"]) || !REGIONS.some(c => MO.country(c.slug).lines.some(l => l.heat === "not-named")), "the workbook shows the not-named label where a line carries it", BUILD);
ok(REGIONS.every(c => W.includes(`<b>${c.name}</b>`)), "every covered country has a money map entry on /plan/national/, readable without JavaScript", BUILD);
// unit costs: a median only from three awards; one award is listed alone
const H = require("../research/2026-12/national-100x/costs/harvest.js");
const one = H.build({ awards: [{ item: "hand-pump", country: "india", pub: 77, ocid: "fx-1", title: "fixture", count: 2, amount: 300, currency: "INR", year: 2016, level: "State government department" }] }).india.items[0];
ok(one.ranges[0].median === null && one.ranges[0].list.length === 1 && one.ranges[0].list[0].unit_price === 150, "a cost with one award shows that award alone, with no median (fixture)");
const three = H.build({ awards: [100, 200, 900].map((v, k) => ({ item: "hand-pump", country: "india", pub: 77, ocid: "fx-" + k, title: "fixture", count: 1, amount: v, currency: "INR", year: 2016, level: "x" })) }).india.items[0];
ok(three.ranges[0].median === 200 && !three.ranges[0].list, "three awards give a median (fixture: 100, 200, 900 gives 200)");
for (const c of ["india", "indonesia"]) { const f = `data/static/heat-unit-costs-${c}.json`; ok(fs.existsSync(path.join(ROOT, f)) && fs.statSync(path.join(ROOT, f)).size < 100 * 1024, `${f} exists and is under 100 KB`, "node research/2026-12/national-100x/costs/harvest.js"); }
ok(!/"(suppliers?|tenderers?)"\s*:|\b(Pvt\.?|Ltd\.?|Limited|PT\.?|CV\.?)\s/.test(read("data/static/heat-unit-costs-india.json") + read("data/static/heat-unit-costs-indonesia.json")), "the unit-cost files name no supplier");
const rep = require("child_process").spawnSync(process.execPath, ["research/2026-12/national-100x/costs/reproduce.js"], { cwd: ROOT, encoding: "utf8" });
ok(rep.status === 0, `the unit costs reproduce from the cached awards${rep.status ? "; " + (rep.stderr || "").trim().split("\n")[0] : ""}`, "node research/2026-12/national-100x/costs/harvest.js, then review");
// a team figure far outside the range is shown and never blocked
const farNote = N.far(5000, { low: 100, high: 200 });
const kept = N.clean({ actions: [{ lines: [{ what: "x", qty: 1, cost: 5000 }] }] }).actions[0].lines[0].cost;
ok(farNote && kept === 5000, "a team figure far outside the reference range gets a note and stays as entered (fixture)");
// bottom-up lines, ranges, sensitivity
const b = N.clean({ actions: [{ capex: 1000, opex: 100, years: 5, capex_low: 800, capex_high: 1500, opex_high: 300, lines: [{ qty: 4, cost: 25 }, { kind: "running", qty: 2, cost: 10, months: 12 }] }] }).actions[0];
ok(N.lineTotal(b.lines[0]) === 100 && N.lineTotal(b.lines[1]) === 240 && N.lineSums(b).capital === 100 && N.lineSums(b).running === 240, "a budget line is quantity x unit cost x months (fixture: 4 x 25 = 100; 2 x 10 x 12 = 240)");
const rg = N.range(b);
ok(rg.low === 1300 && rg.central === 1500 && rg.high === 3000, "low, central and high lifecycle cost on the team's figures (fixture: 1300, 1500, 3000)");
ok(N.sensitivity(b)[0].input === "Running cost a year", "sensitivity lists the figure that moves the total most first (fixture)");
// a currency with no decimals
ok(N.fmt(1234.56, "VND") === "1,235" && N.fmt(1234.56, "INR") === "1,234.56", "a currency with no minor unit is shown in whole units (fixture: VND)");
// a season crossing the budget year
ok(N.seasonCrosses({ fy_start: 4, season_from: 3, season_to: 6 }) && !N.seasonCrosses({ fy_start: 7, season_from: 3, season_to: 6 }) && N.seasonCrosses({ fy_start: 1, season_from: 11, season_to: 2 }), "a hot season that runs across the start of the budget year is flagged (fixtures: April, July, January)");
const cf = N.cashflow({ fy_start: 4, actions: [{ capex: 1200, opex: 120, years: 1, start: "2027-02", build: 2 }] });
ok(cf.years.length === 2 && cf.years[0].fy === "2026-27" && Math.round(cf.years[0].amount) === 1200 && Math.round(cf.years[1].amount) === 120, "money out falls into the right budget years (fixture: capital Feb-Mar 2027 in 2026-27, running after)");
// continuation
const k = N.continuation(N.clean({ actions: [{ opex: 50, years: 5, grant_years: 2 }] }).actions[0]);
ok(k.covered === 2 && k.uncovered === 3 && k.cost === 150, "years a grant covers and the running cost left after it (fixture: 2 of 5, 150)");
// templates: a column that merges fields joins them in one cell
N.TEMPLATES.fx = { name: "fixture", cols: [["Action / lever", ["name", "lever"]], ["Total", ["line.total"]]] };
const csvx = N.csv({ actions: [{ name: "Shade", lever: "cool-surfaces", lines: [{ qty: 2, cost: 5 }] }] }, "fx"); delete N.TEMPLATES.fx;
ok(csvx.split("\r\n")[1] === "Shade / cool-surfaces,10", "a template column that merges two fields carries both in one cell (fixture)");
ok(N.csv({ actions: [{ name: 'A "quoted", name' }] }, "common").includes('"A ""quoted"", name"'), "CSV quotes a cell holding commas and quotation marks");
// import and sharing
ok(N.parse("not json").error && N.parse('{"x":1}').error && N.parse(JSON.stringify(s)).state.actions.length === 2, "JSON import refuses a file that is not this workbook's and reads one that is");
const tok = N.share(s.actions[0]);
ok(tok && N.unshare(tok).name === "Shade" && N.unshare("%%%") === null, "one action round-trips through the address; a broken token is refused");
ok(N.share({ note: "x".repeat(600), name: "y".repeat(160), basis: "z".repeat(400), lines: Array.from({ length: 30 }, () => ({ what: "w".repeat(160) })) }) === null, "a long action is not put in the address (JSON instead)");
ok(!/\b(score|rank|ranked|ranking)\b/i.test(N.markdown({ actions: [{ name: "x" }], pefa: { "Tracking climate-related expenditure": "yes" } })), "the outline with PEFA notes carries no score");
const PF = MO.pefa();
ok(!PF || W.includes(PF.questions[0].indicator), "the PEFA questions that passed are on the page", BUILD);

// 6. llms, menu, voice
const L = read("llms-full.txt");
ok(L.includes(T.PAGE.title) && recs.filter(r => r.examined).every(r => L.includes(r.name)), "llms-full.txt carries the workbook and the examined countries", BUILD);
ok(read("llms.txt").includes("/plan/national/"), "llms.txt lists the workbook", BUILD);
ok(/"\/plan\/national\/", "National heat plan workbook"[^\]]*, 2\]/.test(read("data/site/nav.json")), "the workbook is in the Act menu, tier 2", "data/site/nav.json");
const sec = (IN.split("<!--nhs-->")[1] || "").split("<!--/nhs-->")[0].replace(/<[^>]+>/g, " ");
const words = (sec + " " + W.replace(/<[^>]+>/g, " ")).replace(/\s+/g, " ");
const bad = (words.match(/\b(should|must|ranked|ranking|best-performing|worst|laggard|leader in)\b|—/gi) || []);
ok(!bad.length, `the section and the workbook keep the voice${bad.length ? `; found: ${[...new Set(bad)].join(", ")}` : ""}`);

console.log(fails ? `check-national-scaffold: ${fails} failed` : "check-national-scaffold: all ok");
process.exit(fails ? 1 : 0);
