#!/usr/bin/env node
// Common Shade, Living Knowledge Wave 3 (Southeast Asia): logged searches of Europe PMC (open
// access only, so every hit can be read in full and checked by verify-sources.yml through its fullTextXML), and of PMC and
// Frontiers through ../../living-knowledge/platforms.js. One run appends to search-log.json with the date, query, hit count
// and the hits; nothing here is published.   node .../wave3/search.js [epmc|pmc]
"use strict";
const fs = require("fs"), path = require("path"), cp = require("child_process");
const LOG = path.join(__dirname, "search-log.json");
const Q = [
 ["SG", "Singapore heat practices", 'Singapore AND (heat OR "heat stress" OR "thermal comfort") AND (housing OR HDB OR walkway OR workers OR shophouse OR outdoor)'],
 ["ID", "Indonesia vernacular house thermal", 'Indonesia AND (vernacular OR traditional OR "rumah" OR joglo OR kampung OR "stilt house") AND (thermal OR heat OR comfort OR ventilation)'],
 ["ID", "Indonesia heat coping", 'Indonesia AND (heat OR heatwave OR "hot weather" OR "heat stress") AND (coping OR adaptation OR workers OR community)'],
 ["PH", "Philippines heat", 'Philippines AND (heat OR "heat stress" OR "thermal comfort") AND (coping OR housing OR "bahay kubo" OR informal OR school OR workers)'],
 ["TH", "Thailand heat workers", 'Thailand AND ("heat stress" OR heat OR "hot weather") AND (workers OR farmers OR sugarcane OR construction OR coping)'],
 ["TH", "Thai house thermal", 'Thailand AND (vernacular OR traditional OR "Thai house" OR canal OR stilt) AND (thermal OR comfort OR ventilation OR heat)'],
 ["VN", "Vietnam heat", '(Vietnam OR "Viet Nam") AND (heat OR heatwave OR "heat stress") AND (coping OR adaptation OR workers OR housing OR farmers)'],
 ["VN", "Vietnam house thermal", '(Vietnam OR "Viet Nam") AND ("tube house" OR vernacular OR traditional OR courtyard OR stilt) AND (thermal OR comfort OR ventilation)'],
 ["MY", "Malaysia heat", 'Malaysia AND (heat OR "heat stress" OR "thermal comfort") AND (workers OR coping OR "Malay house" OR terrace OR "air well" OR vernacular)'],
 ["KH", "Cambodia heat", 'Cambodia AND (heat OR "heat stress" OR "hot weather") AND (workers OR coping OR housing OR garment OR farmers)'],
 ["MM", "Myanmar heat", 'Myanmar AND (heat OR "heat stress" OR "hot weather" OR heatwave) AND (coping OR workers OR housing OR community)'],
 ["LA", "Lao heat", '(Laos OR "Lao PDR") AND (heat OR "heat stress" OR "hot weather") AND (coping OR workers OR housing OR farmers)'],
 ["TL", "Timor-Leste heat", '("Timor-Leste" OR "East Timor") AND (heat OR temperature OR "hot") AND (housing OR coping OR water OR community)'],
 ["cross", "Southeast Asia local knowledge heat", '("Southeast Asia" OR Indonesia OR Thailand OR Vietnam OR Philippines OR Malaysia OR Cambodia) AND ("local knowledge" OR "indigenous knowledge" OR "traditional knowledge") AND (heat OR drought OR temperature)']
];
const get1 = u => JSON.parse(cp.execFileSync("curl", ["-s", "-m", "40", u], { encoding: "utf8", maxBuffer: 1 << 26 }));
const get = u => { for (let i = 0; i < 4; i++) { try { return get1(u); } catch (e) { cp.execSync(`sleep ${2 * (i + 1)}`); } } throw new Error("no answer: " + u); };
const log = fs.existsSync(LOG) ? JSON.parse(fs.readFileSync(LOG, "utf8")) : { about: "Wave 3 searches (Southeast Asia). Hits are leads; a practice reaches the site only through records, staging and verify-sources.yml.", runs: [] };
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
