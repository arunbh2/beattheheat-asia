#!/usr/bin/env node
// Common Shade, PMC and Frontiers targeted evidence scan, second pass (1 December 2026). Follows gaps.md items 1, 9
// and 12 of the first pass: compound and cascading risks (J), adaptation limits and unintended consequences (M),
// shared resilience (N) and Southeast Asian countries (S). Same platforms, filters and stopping rule as the first
// pass (../protocol.md): per search, the first 20 PMC records (open-access subset, every word in title or abstract,
// relevance order) and the first 10 Frontiers records (Crossref, DOI prefix 10.3389). Records already screened in
// the first pass are marked, not screened again. Writes search-log.json here; titles for screening go to argv[2].
"use strict";
const fs = require("fs"), path = require("path"), cp = require("child_process");
const { pmc, frontiers } = require("../../../2026-11/living-knowledge/platforms.js");
const GEO = `(India OR Bangladesh OR Pakistan OR Nepal OR "Sri Lanka" OR Indonesia OR Vietnam OR "Viet Nam" OR Thailand OR Philippines OR Malaysia OR Cambodia OR Myanmar OR Singapore OR "South Asia" OR "Southeast Asia")`;
const H = `(heat OR "high temperature" OR "extreme heat" OR heatwave* OR "heat wave*" OR "heat stress")`;
const HO = `(heat OR temperature OR heatwave*) AND (mortality OR hospital* OR health OR morbidity)`;
const S = [
  ["J", "Compound and cascading risks", `${H} AND ("power outage*" OR blackout* OR "power failure*") AND (mortality OR health OR hospital* OR vulnerab*)`, "global: outages are studied mostly outside Asia"],
  ["J", "Compound and cascading risks", `${H} AND (PM2.5 OR ozone OR "air pollution") AND (interact* OR modif* OR joint OR synerg*) AND ${GEO}`, ""],
  ["J", "Compound and cascading risks", `${H} AND (drought OR "water shortage*" OR "water scarcity" OR "water insecurity") AND health AND ${GEO}`, ""],
  ["J", "Compound and cascading risks", `${H} AND (flood* OR cyclone* OR typhoon*) AND (compound OR successive OR sequential OR consecutive) AND ${GEO}`, ""],
  ["M", "Adaptation limits and unintended consequences", `("green gentrification" OR "eco-gentrification" OR "environmental gentrification" OR (greening AND (rent* OR displacement)))`, "global: the mechanism is studied mostly outside Asia"],
  ["M", "Adaptation limits and unintended consequences", `("air condition*" OR "air-condition*") AND ("waste heat" OR "anthropogenic heat" OR "heat island") AND temperature`, "global"],
  ["M", "Adaptation limits and unintended consequences", `("air condition*" OR "cooling access" OR "space cooling") AND (inequalit* OR "energy poverty" OR afford* OR income) AND ${GEO}`, ""],
  ["M", "Adaptation limits and unintended consequences", `${H} AND (migration OR displacement OR relocat* OR "mobility") AND ${GEO}`, ""],
  ["N", "Shared resilience and communities of fate", `${H} AND ("cooling centre*" OR "cooling center*" OR "cooling space*" OR "cool space*" OR "cool refuge*" OR "climate shelter*")`, "global"],
  ["N", "Shared resilience and communities of fate", `${H} AND ("social isolation" OR "living alone" OR "social capital" OR "social cohesion" OR "social network*") AND (mortality OR health OR vulnerab*)`, "global"],
  ["N", "Shared resilience and communities of fate", `${H} AND ("community health worker*" OR volunteer* OR "community-based" OR "community engagement") AND ${GEO}`, ""],
  ["S", "Southeast Asian countries", `${HO} AND (Indonesia OR Jakarta OR Java)`, ""],
  ["S", "Southeast Asian countries", `${HO} AND (Vietnam OR "Viet Nam" OR Hanoi OR "Ho Chi Minh")`, ""],
  ["S", "Southeast Asian countries", `${HO} AND (Philippines OR Manila)`, ""],
  ["S", "Southeast Asian countries", `${HO} AND (Myanmar OR Cambodia OR Laos OR "Lao PDR")`, ""],
  ["S", "Southeast Asian countries", `${HO} AND (Malaysia OR "Kuala Lumpur")`, ""],
];
const F = [["J", "heat wave power outage health"], ["J", "compound heat PM2.5 exposure Asia"], ["M", "air conditioning waste heat urban temperature"], ["M", "green gentrification heat equity"],
  ["N", "cooling centres heat vulnerable populations access"], ["S", "heat health Vietnam"], ["S", "heat stress workers Indonesia"]];
const tiab = q => q.replace(/"[^"]*"(\[tiab\])?|[A-Za-z][\w*.-]*(\[tiab\])?/g, w => /^(AND|OR|NOT)$/.test(w) || /\[tiab\]$/.test(w) ? w : `${w}[tiab]`);
const first = JSON.parse(fs.readFileSync(path.join(__dirname, "..", "search-log.json"), "utf8"));
const before = new Set(first.searches.flatMap(s => s.first.map(x => (x.doi || x.pmcid || "").toLowerCase())));
const log = { scan: "PMC and Frontiers targeted evidence scan, second pass", searched: new Date().toISOString().slice(0, 10), coverage: "all publication years (no date filter), English-language records as returned by each service",
  stopping_rule: "as the first pass: per search, the first 20 PMC and the first 10 Frontiers records by relevance; records already screened in the first pass are marked and not screened again", searches: [] };
const seen = new Map();
const add = (theme, x) => { const k = (x.doi || x.pmcid || "").toLowerCase(); if (!k) return; const s = seen.get(k) || Object.assign({ themes: [], first_pass: before.has(k) }, x); if (!s.themes.includes(theme)) s.themes.push(theme); seen.set(k, s); };
for (const [t, label, q, note] of S) { let r = pmc(tiab(q), null, 20); if (r.error) { cp.execSync("sleep 5"); r = pmc(tiab(q), null, 20); } log.searches.push(Object.assign({ theme: t, label, note }, r)); r.first.forEach(x => add(t, x)); console.log(t, r.hits); cp.execSync("sleep 0.5"); }
for (const [t, q] of F) { const r = frontiers(q, null, 10); log.searches.push(Object.assign({ theme: t }, r)); r.first.forEach(x => add(t, x)); console.log(t, "F", r.hits); }
log.unique_records = seen.size; log.already_screened_in_first_pass = [...seen.values()].filter(x => x.first_pass).length;
fs.writeFileSync(path.join(__dirname, "search-log.json"), JSON.stringify(log, null, 1) + "\n");
if (process.argv[2]) fs.writeFileSync(process.argv[2], JSON.stringify([...seen.values()], null, 1));
console.log(`${seen.size} unique records, ${log.already_screened_in_first_pass} already screened`);
