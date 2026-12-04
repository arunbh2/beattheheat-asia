#!/usr/bin/env node
// Common Shade: checks /paying-when-heat-strikes/insurance/city-records/ (tools/trigger-records.js): the return-level
// arithmetic on fixtures, that no level is given from too few years, that a station with a daytime step change is never
// used for levels or the comparison, that every station shows its completeness, the page (every city, the disclaimer,
// the limits, the filter's live count, the downloads), the CSV and JSON, and the llms-full.txt twin.
"use strict";
const fs = require("fs"), path = require("path");
const ROOT = path.join(__dirname, ".."), R = require("./trigger-records.js");
const read = p => fs.readFileSync(path.join(ROOT, p), "utf8");
let fails = 0; const ok = (c, m) => { console.log(`  ${c ? "ok  " : "FAIL"} ${m}`); if (!c) fails++; };

// ---- arithmetic on fixtures ----
const thirty = Array.from({ length: 30 }, (_, i) => 30 + i);   // 30 .. 59
ok(Math.abs(R.returnLevel(thirty, 2) - 44.5) < 1e-9, "fixture: the one-in-two level of 30 evenly spread values is their middle (rank 15.5)");
ok(Math.abs(R.returnLevel(thirty, 5) - 53.8) < 1e-9, "fixture: the one-in-five level interpolates at rank 6.2");
ok(R.returnLevel(thirty.slice(0, 20), 10) === null, `fixture: no one-in-ten level from fewer than ${R.MIN_YEARS[10]} years`);
ok(R.returnLevel([1, 2, null, 3], 2) === null, "fixture: missing years are left out, never filled");
ok(R.pct([1, 2, 3, 4, 5, 6, 7, 8, 9, 10], 95) === 10, "fixture: nearest-rank 95th percentile");
const fx = { city: "fx", name: "Fixture", background: { source: { name: "g", licence: "x" }, model: "m", grid: { lat: 0, lon: 0 }, years: thirty.map((v, i) => ({ year: 1991 + i, hottest: v })) },
  station: { id: "s", name: "S", km_from_centre: 5, valid_years: 30, of: 35, source: { name: "n", licence: "p" }, change: { tmax: { broken: true, year: 2005 } }, years: thirty.map((v, i) => ({ year: 1991 + i, hottest: v + 1 })) } };
const fr = R.cityRecord(fx, { country: "X" });
ok(fr.station.levels === null && fr.basis === null && /step change around 2005/.test(fr.why_no_basis), "fixture: a station with a daytime step change gives no levels and no comparison, and says why");

// ---- the records ----
const L = R.load();
ok(L.length === fs.readdirSync(path.join(ROOT, "data", "city-history")).filter(f => f.endsWith(".json")).length, `one record per city with a heat record (${L.length})`);
ok(L.every(c => c.country), "every city names its country");
ok(L.every(c => !c.station || (c.station.completeness_pct != null && c.station.valid_years <= c.station.of)), "every station shows its completeness");
ok(L.every(c => !c.station || !c.station.daytime_break || (!c.station.levels && !c.basis)), "no station with a daytime step change is used");
ok(L.every(c => c.basis || c.why_no_basis), "every city without a comparison says why");

// ---- the page and downloads ----
const page = read("paying-when-heat-strikes/insurance/city-records/index.html");
ok(L.every(c => page.includes(`id="${c.id}"`)), "the page lists every city without JavaScript");
ok(page.includes("Not actuarial pricing") && page.includes("not an offer or a quote"), "the disclaimer is on the page");
ok(R.T.limits.every(x => page.includes(x.replace(/'/g, "&#39;")) || page.includes(x)), "every limit is on the page");
ok(/aria-live="polite"/.test(page) && page.includes("data-cr-filter"), "the country filter has a live count");
ok(page.includes("city-records.csv") && page.includes("city-records.json"), "the page links both downloads");
ok(!/\bshould\b|\bmust\b|—/.test(page.replace(/<script[\s\S]*?<\/script>/g, "")), "no should, must or em dash in the page's words");
const csv = read("paying-when-heat-strikes/insurance/city-records.csv").split("\r\n").filter(Boolean);
ok(csv.length === L.length + 1, "the CSV has one row per city");
const J = JSON.parse(read("paying-when-heat-strikes/insurance/city-records.json"));
ok(J._meta && J._meta.licence && J._meta.disclaimer && J.data.length === L.length, "the JSON carries its licence, disclaimer and every city");
ok(read("llms-full.txt").includes(`### ${R.T.title}`) && L.every(c => read("llms-full.txt").includes(R.line(c))), "llms-full.txt carries the same lines");
ok(read("paying-when-heat-strikes/index.html").includes("/paying-when-heat-strikes/insurance/city-records/"), "Paying when heat strikes links to the city records");

console.log(fails ? `\n${fails} check(s) failed` : `\ntrigger records: all checks passed (${L.length} cities, ${L.filter(c => c.basis).length} with a station comparison)`);
process.exit(fails ? 1 : 0);
