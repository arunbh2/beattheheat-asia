#!/usr/bin/env node
// Common Shade, Living Knowledge Wave 4 (Learning from elsewhere: Africa): logged searches of Europe PMC (open
// access only, so every hit can be read in full and checked by verify-sources.yml through its fullTextXML), and of PMC and
// Frontiers through ../../living-knowledge/platforms.js. One run appends to search-log.json with the date, query, hit count
// and the hits; nothing here is published.   node .../wave2/search.js [epmc|pmc]
"use strict";
const fs = require("fs"), path = require("path"), cp = require("child_process");
const LOG = path.join(__dirname, "search-log.json");
const Q = [
 ["sahel", "Sahel heat coping", '(Niger OR Mali OR "Burkina Faso" OR Chad OR Sahel) AND (heat OR heatwave OR "hot season" OR "high temperature") AND (coping OR adaptation OR practices OR strategies)'],
 ["sahel", "Sahel earthen housing thermal", '(Niger OR Mali OR "Burkina Faso" OR Sahel OR "West Africa") AND (earth OR adobe OR banco OR mud OR "Nubian vault" OR terracotta) AND (thermal OR heat OR comfort OR indoor)'],
 ["sahel", "zeer pot-in-pot", '(zeer OR "pot-in-pot" OR "clay pot cooler" OR "evaporative cooler") AND (Africa OR Nigeria OR Sudan OR Niger OR Mali)'],
 ["east", "Sudan Ethiopia heat", '(Sudan OR "South Sudan" OR Ethiopia OR Eritrea) AND (heat OR "hot weather" OR "high temperature") AND (coping OR adaptation OR housing OR pastoralist)'],
 ["west", "Nigeria Ghana heat", '(Nigeria OR Ghana OR Kano OR Lagos OR Accra) AND (heat OR heatwave OR "heat stress" OR "thermal comfort") AND (coping OR adaptation OR traders OR market OR "informal settlement" OR housing)'],
 ["west", "Senegal Ramadan heat", '(Senegal OR Dakar OR "West Africa") AND (heat OR heatwave) AND (Ramadan OR fasting OR work OR rest)'],
 ["coast", "Swahili coast houses", '(Swahili OR Lamu OR Mombasa OR Zanzibar OR "Stone Town" OR Kenya OR Tanzania) AND (heat OR thermal OR ventilation OR "coral stone") AND (house OR architecture OR building)'],
 ["north", "North Africa windcatcher courtyard", '(Egypt OR Morocco OR Algeria OR Tunisia OR Libya) AND (windcatcher OR malqaf OR mashrabiya OR courtyard OR riad OR vernacular OR ksar) AND (thermal OR heat OR ventilation OR comfort)'],
 ["south", "Southern Africa cool roofs informal", '("South Africa" OR Durban OR Umlazi OR Johannesburg OR Zimbabwe OR Namibia) AND ("cool roof" OR "informal settlement" OR shack OR "indoor temperature") AND heat'],
 ["cross", "Africa heat workers", 'Africa AND ("heat stress" OR heatwave OR "extreme heat") AND (workers OR farmers OR traders OR outdoor) AND (adaptation OR coping OR practices)'],
 ["cross", "Africa heat women older", 'Africa AND (heat OR heatwave OR "hot weather") AND (women OR pregnant OR elderly OR "older people") AND (coping OR adaptation OR practices)'],
 ["cross", "Africa local knowledge heat", 'Africa AND ("indigenous knowledge" OR "local knowledge" OR "traditional knowledge") AND (heat OR temperature) AND (adaptation OR coping)']
];
const get1 = u => JSON.parse(cp.execFileSync("curl", ["-s", "-m", "40", u], { encoding: "utf8", maxBuffer: 1 << 26 }));
const get = u => { for (let i = 0; i < 4; i++) { try { return get1(u); } catch (e) { cp.execSync(`sleep ${2 * (i + 1)}`); } } throw new Error("no answer: " + u); };
const log = fs.existsSync(LOG) ? JSON.parse(fs.readFileSync(LOG, "utf8")) : { about: "Wave 4 searches (Africa, Learning from elsewhere). Hits are leads; a practice reaches the site only through records, staging and verify-sources.yml.", runs: [] };
const mode = process.argv[2] || "epmc";
const run = { date: new Date().toISOString().slice(0, 10), source: mode === "pmc" ? "PMC (NCBI E-utilities, open access subset) and Frontiers (Crossref prefix 10.3389)" : "Europe PMC REST search (OPEN_ACCESS:y)", queries: [] };
if (mode === "pmc") {
  const P = require("../../living-knowledge/platforms.js");
  for (const [band, name, q] of Q) {
    const a = P.pmc(q, null, 15), b = P.frontiers(`heat ${name}`, null, 10);
    run.queries.push(Object.assign({ band, name }, a), Object.assign({ band, name }, b));
    console.log(String(a.hits).padStart(6), String(b.hits).padStart(7), band, name);
  }
} else {
  for (const [band, name, q] of Q) {
    const query = `(${q}) AND OPEN_ACCESS:y AND PUB_YEAR:[2000 TO 2026]`;
    const j = get("https://www.ebi.ac.uk/europepmc/webservices/rest/search?format=json&resultType=lite&pageSize=40&query=" + encodeURIComponent(query));
    run.queries.push({ band, name, query, hits: j.hitCount, top: (j.resultList.result || []).map(r => ({ pmcid: r.pmcid, doi: r.doi, year: r.pubYear, title: r.title, journal: r.journalTitle })) });
    console.log(String(j.hitCount).padStart(6), band, name);
  }
}
log.runs.push(run); fs.writeFileSync(LOG, JSON.stringify(log, null, 1) + "\n");
