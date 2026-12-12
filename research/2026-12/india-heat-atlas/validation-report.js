#!/usr/bin/env node
// Writes VALIDATION.md from the judged observed records (data/atlas-india/observed/*.json): every state and measure,
// alphabetical, with each test's value and limit as observed.js recorded them. Counted from the records, never typed.
// Run after observed.js. States are listed in alphabetical order and never compared.
"use strict";
const fs = require("fs"), path = require("path");
const ROOT = path.join(__dirname, "../../.."), D = path.join(ROOT, "data/atlas-india/observed");
const A = require(path.join(ROOT, "atlas/india/atlas-core.js"));
const recs = fs.readdirSync(D).filter(f => f.endsWith(".json")).map(f => JSON.parse(fs.readFileSync(path.join(D, f), "utf8")))
  .sort((a, b) => a.name.localeCompare(b.name));
const IND = A.IND, f = (x, d) => x == null ? "-" : (+x).toFixed(d);
const out = ["# India heat atlas: how the observed record was checked", "",
  "Written by `validation-report.js` from `data/atlas-india/observed/`. Rules: `RULES.validation` in `atlas/india/atlas-core.js` (fixed 2026-12-12).",
  "Each measure is shown for a state only where every test passed. States are in alphabetical order; nothing here compares one state with another.", ""];
out.push("## In all", "", "| Measure | States judged | Passed | Held: too few years | Held: a test failed |", "|---|---|---|---|---|");
IND.forEach(ind => {
  const v = recs.map(r => r.validation[ind]).filter(Boolean);
  out.push(`| ${ind} | ${v.length} | ${v.filter(x => x.pass).length} | ${v.filter(x => x.held === "too-few-years").length} | ${v.filter(x => !x.pass && x.held !== "too-few-years").length} |`);
});
out.push("", "## Districts with no figure from the grid", "",
  "A district keeps its figures only where the record's land cells hold at least the share of its area that the conservation rule asks for; a coast the land mask leaves out is named here.", "");
recs.forEach(r => {
  const g = r.districts.filter(d => d.partGrid || d.noCells);
  if (g.length) out.push(`- ${r.name}: ${g.map(d => `${d.name}${d.partGrid ? ` (${Math.round(d.inGrid * 100)}% on land cells)` : " (no cell)"}`).join(", ")}`);
});
out.push("", "## State by state", "");
recs.forEach(r => {
  out.push(`### ${r.name}`, "", `Record ${r.firstYear}-${r.lastYear}; figures by ${r.unit.unit}${r.unit.reason ? ` (${r.unit.reason})` : ""}; ${r.stations.length} GSOD stations; IMD years missing: ${(r.imdMissingYears || []).length}.`, "",
    "| Measure | Passed | Years | Bias (limit) | Correlation (limit) | Hit rate (limit) | Stations (limit) |", "|---|---|---|---|---|---|---|");
  IND.forEach(ind => {
    const v = r.validation[ind]; if (!v) return;
    const t = n => { const x = (v.tests || []).find(y => y.name === n); return x ? `${f(x.value, 3)} (${f(x.limit, 3)})${x.pass ? "" : " fail"}${x.note ? "*" : ""}` : "-"; };
    out.push(`| ${ind} | ${v.pass ? "yes" : "no" + (v.held ? `: ${v.held}` : "")} | ${v.years} | ${t("bias")} | ${t("correlation")} | ${t("hit-rate")} | ${t("stations")} |`);
  });
  out.push("");
});
out.push("\\* hit rate not tested for this measure: the day-by-day comparison was kept for days over 40 °C only.", "");
fs.writeFileSync(path.join(__dirname, "VALIDATION.md"), out.join("\n"));
console.log(`validation-report: ${recs.length} states written to VALIDATION.md`);
