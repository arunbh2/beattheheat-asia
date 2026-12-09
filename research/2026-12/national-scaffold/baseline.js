#!/usr/bin/env node
// Common Shade: Phase 0 baseline for the national heat resilience scaffold (briefs/national-heat-scaffold-prompt.md).
// For each country with a snapshot (tools/open-data/regions.json), counts what the site already holds at each of the five
// stages (Know, See, Protect, Act and fund, Learn), read from the data files, never typed. Writes BASELINE.md beside it.
// A count of "records naming the country" is a plain text match on the file's records, stated as such.
//   node research/2026-12/national-scaffold/baseline.js
"use strict";
const fs = require("fs"), path = require("path");
const ROOT = path.join(__dirname, "..", "..", ".."), rd = p => JSON.parse(fs.readFileSync(path.join(ROOT, p), "utf8"));
const ex = p => fs.existsSync(path.join(ROOT, p));
const REG = rd("tools/open-data/regions.json").countries;
const LIVE = rd("data/core/LIVE_CITIES.json");
const HF = rd("data/site/heat-futures.json");
const SIG = rd("data/site/signals.json").signals;
const live = f => ex(`data/live/${f}.json`) ? JSON.stringify(rd(`data/live/${f}.json`)) : "";
const records = (p, key) => { if (!ex(p)) return []; const j = rd(p); const a = Array.isArray(j) ? j : (key ? j[key] : Object.values(j).find(Array.isArray)) || []; return a; };
const naming = (arr, name) => arr.filter(r => JSON.stringify(r).includes(name)).length;
const PROG = records("data/funding/programmes.json", "records"), ORGS = records("data/core/ORGANISATIONS.json");
const BUS = ex("heat-economy/data/businesses.csv") ? fs.readFileSync(path.join(ROOT, "heat-economy/data/businesses.csv"), "utf8").split("\n").slice(1) : [], INS = records("paying-when-heat-strikes/insurance/products.json", "products");
const LEARN = records("data/site/learning.json"), OPP = records("data/funding/opportunities.json"), CAR = records("data/funding/careers.json");
const pageText = p => ex(p) ? (fs.readFileSync(path.join(ROOT, p), "utf8").match(/<main[\s\S]*<\/main>/) || [""])[0].replace(/<[^>]+>/g, " ") : "";
const LAW = pageText("act/workplace-heat-law/index.html");

const rows = REG.map(c => {
  const cities = LIVE.filter(x => x.country === c.name);
  const stations = cities.filter(x => { const f = `data/city-history/${x.id}.json`; return ex(f) && rd(f).station; });
  const cells = cities.filter(x => HF.cities && HF.cities[x.id]);
  const sigs = SIG.filter(r => (r.places || []).includes(c.slug));
  return { c, k: {
    "Know: covered cities": cities.length,
    "Know: cities with projection cells (/heat-futures/)": cells.length,
    "Know: cities with a station that passed the history rules": stations.length,
    "See: open-data country figures (World Bank, ILOSTAT, WHO)": ["worldbank", "ilostat-informal", "who-gho"].filter(f => live(f).includes(c.iso3) || live(f).includes(`"${c.iso2}"`)).length + " of 3 feeds",
    "See: cities read for open-map places": cities.filter(x => live("osm-places").includes(`"${x.id}"`)).length,
    "Protect: social protection file": ex(`data/social-protection/${c.slug}.json`) ? "yes" : "no",
    "Protect: heat insurance products naming it": naming(INS, c.name),
    "Act: Signals records with the country as a place": sigs.length,
    "Act: mentions on the workplace heat law page": LAW.split(c.name).length - 1,
    "Act: heat action plan archive": c.iso2 === "IN" ? "yes (India archive)" : "no",
    "Fund: funding programmes naming it": naming(PROG, c.name),
    "Fund: businesses naming it": BUS.filter(l => l.includes(c.name)).length,
    "Fund: open opportunities and careers naming it": naming(OPP, c.name) + naming(CAR, c.name),
    "Who: organisations naming it": naming(ORGS, c.name),
    "Learn: learning agenda entries naming it": naming(LEARN, c.name),
  } };
});
const keys = Object.keys(rows[0].k);
const md = [`# National heat resilience scaffold: baseline`, ``,
  `Written by \`baseline.js\` on ${new Date().toISOString().slice(0, 10)} from the data files (never typed). Countries are alphabetical, one column each; a number describes the records Common Shade holds, not the country. "Naming it" is a plain text match on each file's records.`, ``,
  `| What the site holds | ${rows.map(r => r.c.name).join(" | ")} |`, `|---|${rows.map(() => "---").join("|")}|`,
  ...keys.map(k => `| ${k} | ${rows.map(r => r.k[k]).join(" | ")} |`), ``,
  `## What this shows for the scaffold`, ``,
  `- Know and See can be filled for every country from data the site already reads, plus the country-level projections of the World Bank Climate Change Knowledge Portal (Phase 1).`,
  `- Protect, Act and fund is where the records are uneven: the levers need a per-country reading against checked documents (Phase 3), piloted in India and Bangladesh (the owner's decision, 9 December 2026).`,
  `- Learn: learning agenda entries are added per pilot country in Phase 5.`, ``].join("\n");
fs.writeFileSync(path.join(__dirname, "BASELINE.md"), md);
console.log(md);
