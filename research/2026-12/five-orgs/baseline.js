#!/usr/bin/env node
// Common Shade: where the site already cites SEEDS, CEEW, WRI (with WRI India), C40 Cities and Socratus, counted from the
// files (never typed). Writes BASELINE.md beside it: heat network records, staged sources at each organisation's domains
// (by batch, with whether the source check found their terms), Tool Finder records, city ecosystem files, Signals
// records, Evidence map batches and solution records that name them. Rerun after each phase.
//   node research/2026-12/five-orgs/baseline.js
"use strict";
const fs = require("fs"), path = require("path");
const ROOT = path.join(__dirname, "..", "..", "..");
const rd = f => fs.readFileSync(path.join(ROOT, f), "utf8");
const ORGS = [
  { id: "seeds", name: "SEEDS", dom: /seedsindia\.org/i, word: /\bSEEDS\b(?! of)/ },
  { id: "ceew", name: "CEEW", dom: /ceew\.in/i, word: /\bCEEW\b|Council on Energy, Environment and Water/ },
  { id: "wri", name: "WRI (global)", dom: /(^|\/\/|\.)wri\.org/i, word: /World Resources Institute(?! India)|\bWRI\b(?! India)/ },
  { id: "wriindia", name: "WRI India", dom: /wri-india\.org|wriindia\.org/i, word: /WRI India/ },
  { id: "c40", name: "C40 Cities", dom: /c40\.org|c40knowledgehub\.org|c40cities\.org/i, word: /\bC40\b/ },
  { id: "socratus", name: "Socratus", dom: /socratus\.org/i, word: /Socratus/ },
];
const out = Object.fromEntries(ORGS.map(o => [o.id, { network: [], staged: {}, passed: 0, tools: [], cities: [], signals: [], evidence: [], solutions: [] }]));
// heat network
for (const r of JSON.parse(rd("data/core/ORGANISATIONS.json"))) for (const o of ORGS)
  if (o.word.test(r.name) || o.dom.test(r.url || "") || (o.id === r.id)) out[o.id].network.push(`${r.id} (${r.role})`);
// staged sources, by batch, and whether every expected term was found
for (const b of fs.readdirSync(path.join(ROOT, "data/inbox"))) {
  const sf = path.join(ROOT, "data/inbox", b, "sources.json"); if (!fs.existsSync(sf)) continue;
  let S; try { S = JSON.parse(fs.readFileSync(sf, "utf8")); } catch { continue; }
  const lf = path.join(ROOT, "data/inbox", b, "link-check.json");
  const T = fs.existsSync(lf) ? (JSON.parse(fs.readFileSync(lf, "utf8"))._terms || {}) : {};
  for (const s of (Array.isArray(S) ? S : [])) for (const o of ORGS) {
    const u = s.url || ""; if (!o.dom.test(u)) continue;
    (out[o.id].staged[b] = out[o.id].staged[b] || []).push(s.id);
    const t = T[s.resolved || u] || T[u]; if (t && Object.keys(t).length && Object.values(t).every(Boolean)) out[o.id].passed++;
  }
}
// Tool Finder, city ecosystems, Signals, Evidence map, solutions
const cat = JSON.parse(rd("data/heat-tools/catalogue.json")), tools = Array.isArray(cat) ? cat : (cat.records || cat.tools || Object.values(cat).find(Array.isArray));
for (const t of tools) for (const o of ORGS) if (o.word.test(JSON.stringify([t.name, t.provider, t.by, t.owner])) || o.dom.test(t.url || "")) out[o.id].tools.push(t.id);
for (const f of fs.readdirSync(path.join(ROOT, "data/city-ecosystems")).filter(f => f.endsWith(".json"))) { const x = rd("data/city-ecosystems/" + f); for (const o of ORGS) if (o.word.test(x) || o.dom.test(x)) out[o.id].cities.push(f.replace(".json", "")); }
for (const s of JSON.parse(rd("data/site/signals.json")).signals) { const x = JSON.stringify(s); for (const o of ORGS) if (o.word.test(x) || o.dom.test(x)) out[o.id].signals.push(s.id); }
const ev = path.join(ROOT, "data/evidence/inbox"); if (fs.existsSync(ev)) for (const f of fs.readdirSync(ev)) { const x = fs.readFileSync(path.join(ev, f), "utf8"); for (const o of ORGS) if (o.word.test(x) || o.dom.test(x)) out[o.id].evidence.push(f); }
for (const [f, k] of [["active", "active_solutions"], ["passive", "passive_solutions"], ["policy_and_finance", "policy_and_finance_solutions"]])
  for (const s of JSON.parse(rd(`research/2026-10/${f}_solutions.json`))[k]) { const x = JSON.stringify(s); for (const o of ORGS) if (o.word.test(x) || o.dom.test(x)) out[o.id].solutions.push(s.id); }
const L = [`# Five organisations on the site: baseline`, "", `Written by \`baseline.js\` on ${new Date().toISOString().slice(0, 10)}, counted from the files. Rerun after each phase.`, ""];
L.push("| Organisation | Network records | Staged sources (passed) | Batches | Tool Finder | City ecosystems | Signals | Evidence map batches | Solution records |", "|---|---|---|---|---|---|---|---|---|");
for (const o of ORGS) { const r = out[o.id], n = Object.values(r.staged).flat().length;
  L.push(`| ${o.name} | ${r.network.length} | ${n} (${r.passed}) | ${Object.keys(r.staged).length} | ${r.tools.length} | ${r.cities.length} | ${r.signals.length} | ${r.evidence.length} | ${r.solutions.length} |`); }
for (const o of ORGS) { const r = out[o.id]; L.push("", `## ${o.name}`, "", `- Network: ${r.network.join(", ") || "none"}`, `- Staged by batch: ${Object.entries(r.staged).map(([b, ids]) => `${b} (${ids.join(", ")})`).join("; ") || "none"}`,
  `- Tool Finder: ${r.tools.join(", ") || "none"}`, `- City ecosystems: ${r.cities.join(", ") || "none"}`, `- Signals: ${r.signals.join(", ") || "none"}`, `- Evidence map: ${r.evidence.join(", ") || "none"}`, `- Solutions: ${r.solutions.join(", ") || "none"}`); }
fs.writeFileSync(path.join(__dirname, "BASELINE.md"), L.join("\n") + "\n");
console.log(L.slice(4, 4 + 2 + ORGS.length).join("\n"));
