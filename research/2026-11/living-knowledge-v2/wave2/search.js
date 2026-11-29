#!/usr/bin/env node
// Common Shade, Living Knowledge Wave 2 (Bangladesh, Pakistan, Nepal and Sri Lanka): logged searches of Europe PMC (open
// access only, so every hit can be read in full and checked by verify-sources.yml through its fullTextXML), and of PMC and
// Frontiers through ../../living-knowledge/platforms.js. One run appends to search-log.json with the date, query, hit count
// and the hits; nothing here is published.   node .../wave2/search.js [epmc|pmc]
"use strict";
const fs = require("fs"), path = require("path"), cp = require("child_process");
const LOG = path.join(__dirname, "search-log.json");
const Q = [
 ["BD", "Bangladesh heat coping", 'Bangladesh AND (heat OR heatwave OR "heat stress" OR "hot weather") AND (coping OR adaptation OR practices OR strategies)'],
 ["BD", "Dhaka informal workers heat", '(Dhaka OR Bangladesh) AND ("heat stress" OR heatwave OR "extreme heat") AND (workers OR rickshaw OR vendors OR garment OR slum)'],
 ["BD", "Bangladesh homestead house thermal", 'Bangladesh AND (homestead OR courtyard OR "rural house" OR "traditional house" OR vernacular OR "mud house") AND (thermal OR heat OR comfort)'],
 ["BD", "Bangladesh women older heat", 'Bangladesh AND (heat OR heatwave) AND (women OR elderly OR "older people" OR pregnant)'],
 ["BD", "Bangladesh coastal char heat", 'Bangladesh AND (coastal OR char OR saline) AND (heat OR temperature) AND (household OR community)'],
 ["PK", "Pakistan heat coping", 'Pakistan AND (heat OR heatwave OR "heat stress") AND (coping OR adaptation OR practices OR strategies)'],
 ["PK", "Jacobabad Sindh heat", '(Jacobabad OR Sindh OR Karachi OR Hyderabad) AND (heat OR heatwave OR "extreme heat")'],
 ["PK", "Pakistan vernacular windcatcher", '(Pakistan OR Sindh OR Balochistan) AND (vernacular OR traditional OR windcatcher OR mangh OR "wind catcher") AND (thermal OR ventilation OR heat)'],
 ["PK", "Pakistan farmers workers heat", 'Pakistan AND ("heat stress" OR heatwave) AND (farmers OR workers OR labourers OR brick OR livestock)'],
 ["NP", "Nepal heat coping", 'Nepal AND (heat OR heatwave OR "heat stress" OR "hot weather") AND (coping OR adaptation OR practices OR perception)'],
 ["NP", "Terai Tharu house", '(Terai OR Tharu OR Nepal) AND (house OR dwelling OR vernacular OR traditional OR mud) AND (thermal OR heat OR temperature)'],
 ["NP", "Nepal workers heat", 'Nepal AND ("heat stress" OR heat) AND (workers OR farmers OR labourers OR migrant OR brick)'],
 ["LK", "Sri Lanka heat coping", '"Sri Lanka" AND (heat OR "heat stress" OR "hot weather") AND (coping OR adaptation OR practices OR perception)'],
 ["LK", "Sri Lanka vernacular thermal", '"Sri Lanka" AND (vernacular OR traditional OR courtyard OR Jaffna OR "tank village" OR cascade) AND (thermal OR heat OR comfort OR cooling)'],
 ["LK", "Sri Lanka workers heat", '"Sri Lanka" AND ("heat stress" OR heat) AND (workers OR farmers OR plantation OR "tea pluckers" OR outdoor)'],
 ["LK", "Colombo urban heat", '(Colombo OR "Sri Lanka") AND ("urban heat" OR "thermal comfort" OR "outdoor thermal")'],
 ["cross", "South Asia local knowledge heat", '(Bangladesh OR Pakistan OR Nepal OR "Sri Lanka") AND ("indigenous knowledge" OR "local knowledge" OR "traditional knowledge") AND (heat OR temperature OR drought)']
];
const get1 = u => JSON.parse(cp.execFileSync("curl", ["-s", "-m", "40", u], { encoding: "utf8", maxBuffer: 1 << 26 }));
const get = u => { for (let i = 0; i < 4; i++) { try { return get1(u); } catch (e) { cp.execSync(`sleep ${2 * (i + 1)}`); } } throw new Error("no answer: " + u); };
const log = fs.existsSync(LOG) ? JSON.parse(fs.readFileSync(LOG, "utf8")) : { about: "Wave 2 searches (Bangladesh, Pakistan, Nepal, Sri Lanka). Hits are leads; a practice reaches the site only through records, staging and verify-sources.yml.", runs: [] };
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
