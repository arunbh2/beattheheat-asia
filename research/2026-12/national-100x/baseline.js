#!/usr/bin/env node
// Writes BASELINE.md beside it: what the national workbook (/plan/national/) rests on, counted from the code and
// data, never typed (briefs/national-workbook-100x-prompt.md, Phase 0). Rerun after each source check.
//   node research/2026-12/national-100x/baseline.js
"use strict";
const fs = require("fs"), path = require("path");
const ROOT = path.join(__dirname, "..", "..", "..");
const G = require(path.join(ROOT, "tools", "source-gate.js"));
const MO = require(path.join(ROOT, "tools", "national-money.js"));
const N = require(path.join(ROOT, "plan", "national", "national-core.js"));
const REG = require("./ocds-registry.json");
const SRC = require(path.join(ROOT, "data", "inbox", "2026-12-national-100x", "sources.json"));
const REGIONS = require(path.join(ROOT, "tools", "open-data", "regions.json")).countries;
const L = ["# National workbook 100x: baseline", "", "Counted by `baseline.js` from the code and data; never typed. Rerun after each source check.", ""];

// A-D sources: staged, opened, every term found
const pass = SRC.filter(s => G.found(s.id, s.expect)), opened = SRC.filter(s => (G.get(s.id) || {}).ok);
L.push("## Sources (batch 2026-12-national-100x)", "", `- staged: ${SRC.length}`, `- opened in the source check: ${opened.length}`, `- every term found: ${pass.length}`);
const part = SRC.filter(s => !G.found(s.id, s.expect));
if (part.length) L.push(`- some terms not found: ${part.map(s => s.id).join(", ")}`);
L.push("");

// open contracting registry
L.push("## Open contracting data (OCP Data Registry, read " + REG.read + ")", "", "| Country | Publication | Licence | Used |", "|---|---|---|---|");
for (const p of REG.publications) L.push(`| ${p.country} | ${p.pub}: ${p.publisher} | ${p.licence || "none declared"} | ${p.used ? "yes" : "no: " + p.why} |`);
L.push("", `No publication found for: ${REG.none_found.join(", ")}.`, "");

// unit-cost library
L.push("## Unit-cost library", "");
for (const c of REGIONS.map(r => r.slug).sort()) {
  const d = MO.costs(c); if (!d) continue;
  if (d.held) { L.push(`- ${c}: held (registry entries not yet confirmed: ${d.feeds.join(", ")})`); continue; }
  for (const it of d.items) L.push(`- ${c}, ${it.id}: ${it.awards} awards; ${it.ranges.map(r => `${r.currency} ${r.years}: ${r.awards} award(s)${r.median != null ? ", median shown" : ", listed one by one"}`).join("; ")}`);
}
L.push("");

// HAP budget annexes: a table with quantities and unit costs
const dir = path.join(ROOT, "research", "hap-text"), files = fs.readdirSync(dir).filter(f => f.endsWith(".txt")).sort();
const annex = files.filter(f => { const t = fs.readFileSync(path.join(dir, f), "utf8"); return /unit\s*cost|rate\s*per\s*unit|cost\s*per\s*unit/i.test(t) && /quantity|\bqty\b|no\.\s*of\s*units/i.test(t) && /budget/i.test(t); });
L.push("## India heat action plans: printed budget annexes", "", `- plan texts read: ${files.length}`, `- with a budget table giving quantities and unit costs: ${annex.length}${annex.length ? " (" + annex.join(", ") + ")" : ""}`, "");

// money map lines by country
L.push("## Money map lines (shown once every term was found)", "", "| Country | Shown | Held | Kinds shown |", "|---|---|---|---|");
for (const c of REGIONS.map(r => r.slug).sort()) { const m = MO.country(c); L.push(`| ${c} | ${m.lines.length} | ${m.held.length} | ${[...new Set(m.lines.map(l => l.kind))].join(", ") || "none"} |`); }
const pf = MO.pefa();
L.push("", `- COFOG reading shown: ${MO.cofog() ? "yes" : "no"}`, `- PEFA climate questions shown: ${pf ? pf.questions.length : 0}${pf && pf.held ? `, held ${pf.held}` : ""}`, "");

// the workbook, field by field
const a = N.cleanAction({}), s = N.clean({});
L.push("## The workbook, field by field", "", `- workbook-level fields: ${Object.keys(s).filter(k => k !== "actions").join(", ")}`, `- per action: ${Object.keys(a).filter(k => !["raci", "check", "lines"].includes(k)).join(", ")}`,
  `- budget line fields: ${Object.keys(N.cleanLine({})).join(", ")}`, `- roles: ${N.RACI.map(r => r[1]).join(", ")}`, `- budget checklist: ${N.CHECK.map(c => c[1]).join(", ")}`,
  `- outlines: ${Object.values(N.AUDIENCES).map(x => x.name).join("; ")}`, `- CSV layouts: ${Object.values(N.TEMPLATES).map(t => t.name).join("; ")}`, "");
fs.writeFileSync(path.join(__dirname, "BASELINE.md"), L.join("\n") + "\n");
console.log("wrote research/2026-12/national-100x/BASELINE.md");
