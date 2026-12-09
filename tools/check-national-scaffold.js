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
