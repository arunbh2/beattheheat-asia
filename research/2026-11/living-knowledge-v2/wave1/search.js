#!/usr/bin/env node
// Common Shade, Living Knowledge Wave 1 (India in depth): logged searches of Europe PMC (open access only, so every hit
// can be read in full and checked by verify-sources.yml through its fullTextXML). One run appends to search-log.json with
// the date, query, hit count and the hits; nothing here is published. node .../wave1/search.js
"use strict";
const fs = require("fs"), path = require("path"), https = require("https");
const LOG = path.join(__dirname, "search-log.json");
const Q1 = [
 ["hot-dry", "Kutch bhunga", '(bhunga OR "Kutch" OR "Kachchh") AND (house OR dwelling OR architecture) AND (thermal OR heat)'],
 ["hot-dry", "Rajasthan vernacular", '(Jaisalmer OR Barmer OR Bikaner OR Churu OR Phalodi OR Thar) AND (vernacular OR traditional) AND (heat OR thermal)'],
 ["hot-dry", "Vidarbha Marathwada", '(Vidarbha OR Marathwada OR Nagpur OR Akola OR Chandrapur) AND heat AND (coping OR adaptation OR practice)'],
 ["hot-dry", "Telangana Rayalaseema", '(Telangana OR Rayalaseema OR Anantapur OR Hyderabad) AND heat AND (coping OR adaptation OR traditional)'],
 ["humid-coastal", "Odisha", '(Odisha OR Orissa OR Bhubaneswar) AND (heat OR heatwave) AND (coping OR adaptation OR traditional OR practice)'],
 ["humid-coastal", "Kerala vernacular", '(Kerala) AND (vernacular OR traditional OR nalukettu OR laterite) AND (thermal OR heat)'],
 ["humid-coastal", "Tamil Nadu", '("Tamil Nadu" OR Chennai OR Madurai) AND (heat OR thermal) AND (traditional OR vernacular OR coping)'],
 ["humid-coastal", "coastal Andhra", '("Andhra Pradesh" OR Visakhapatnam OR Vijayawada) AND heat AND (coping OR adaptation OR traditional)'],
 ["humid-coastal", "Mumbai Konkan", '(Mumbai OR Konkan) AND heat AND (coping OR adaptation OR traditional OR informal)'],
 ["humid-coastal", "West Bengal Sundarbans", '(Sundarbans OR "West Bengal" OR Kolkata) AND heat AND (coping OR adaptation OR traditional)'],
 ["humid-coastal", "coastal Gujarat", '(Saurashtra OR "coastal Gujarat" OR Surat) AND heat AND (coping OR traditional OR house)'],
 ["plains", "Uttar Pradesh Bihar", '("Uttar Pradesh" OR Bihar OR Lucknow OR Patna) AND (heat OR heatwave) AND (coping OR adaptation OR traditional)'],
 ["plains", "Punjab Haryana", '(Punjab OR Haryana) AND (heat OR heatwave) AND (coping OR adaptation OR farmers OR traditional)'],
 ["plains", "Delhi informal", '(Delhi) AND (heat OR heatwave) AND (coping OR informal OR slum OR street vendor OR traditional)'],
 ["northeast", "Assam stilt", '(Assam OR Tripura OR Manipur OR Mizoram OR Meghalaya OR Nagaland) AND (stilt OR bamboo OR vernacular OR traditional) AND (thermal OR heat)'],
 ["cross", "India vernacular thermal comfort", 'India AND (vernacular OR traditional) AND ("thermal comfort" OR "passive cooling") AND (house OR dwelling)'],
 ["cross", "India heat coping qualitative", 'India AND (heat OR heatwave) AND (coping OR "coping strategies") AND (qualitative OR interviews OR "focus group")'],
 ["cross", "India workers heat practices", 'India AND (heat OR "heat stress") AND (workers OR labourers OR vendors) AND (coping OR practices OR "self-protective")'],
 ["cross", "India livestock farmers heat", 'India AND ("heat stress") AND (farmers OR livestock OR dairy) AND (traditional OR indigenous OR "farmers\' practices")'],
 ["cross", "India women heat home", 'India AND (heat OR heatwave) AND (women OR household OR home-based) AND (coping OR practices)']
];
const Q2 = [
 ["hot-dry", "bhunga", 'bhunga OR bhungas OR "Banni"'],
 ["hot-dry", "kuccha house heat", '(kuccha OR kutcha OR "mud house" OR "earthen house") AND India AND (heat OR thermal OR temperature)'],
 ["hot-dry", "jaali stepwell haveli", '(jaali OR jali OR stepwell OR haveli OR "pol house") AND (thermal OR heat OR ventilation)'],
 ["humid-coastal", "Kerala traditional house thermal", 'Kerala AND ("traditional house" OR "traditional building" OR nalukettu OR "laterite") AND (thermal OR ventilation OR comfort)'],
 ["humid-coastal", "Odisha heatwave", '(Odisha OR Orissa) AND (heatwave OR "heat wave" OR "extreme heat")'],
 ["humid-coastal", "Chennai heat informal", '(Chennai OR "Tamil Nadu") AND ("extreme heat" OR heatwave OR "heat stress") AND (women OR workers OR household OR community)'],
 ["humid-coastal", "Sundarbans heat", 'Sundarbans AND (heat OR temperature OR "heat stress")'],
 ["plains", "Indo-Gangetic heat community", '("Uttar Pradesh" OR Bihar OR Punjab OR Haryana) AND (heatwave OR "heat wave" OR "extreme heat") AND (community OR household OR perception)'],
 ["northeast", "chang ghar Mising stilt", '("chang ghar" OR Mising OR "stilt house" OR "bamboo house") AND (India OR Assam OR Manipur OR Tripura)'],
 ["northeast", "northeast heat", '(Assam OR Tripura OR Manipur OR Guwahati OR Agartala) AND (heatwave OR "heat wave" OR "extreme heat" OR "heat stress")'],
 ["cities", "hot nights India city", 'India AND ("night-time" OR nighttime OR "hot nights" OR "warm nights") AND (heat OR temperature) AND (sleep OR household OR slum OR roof)'],
 ["cities", "rooftop sleeping India", '("sleeping outdoors" OR "sleep outside" OR "sleeping on the roof" OR rooftop) AND India AND heat'],
 ["cross", "India pregnancy heat adaptation", 'India AND (pregnan* OR antenatal) AND (heat OR heatwave) AND (adapt* OR coping OR practices)'],
 ["cross", "India heat perception adaptation survey", 'India AND (heatwave OR "heat wave") AND ("adaptive measures" OR "adaptation measures" OR "protective measures") AND (survey OR household)']
];
const Q = process.argv[2] === "2" ? Q2 : Q1;
// node .../wave1/search.js pmc : every Q1 and Q2 query through PMC (open access) and Frontiers (platforms.js), one run
if (process.argv[2] === "pmc") {
  const P = require("../../living-knowledge/platforms.js"), log = JSON.parse(fs.readFileSync(LOG, "utf8"));
  const run = { date: new Date().toISOString().slice(0, 10), source: "PMC (NCBI E-utilities, open access subset) and Frontiers (Crossref prefix 10.3389)", queries: [] };
  for (const [band, name, q] of [...Q1, ...Q2]) {
    const a = P.pmc(`(${q}) AND India`, null, 15), b = P.frontiers(`heat ${name} India`, null, 10);
    run.queries.push(Object.assign({ band, name }, a), Object.assign({ band, name }, b));
    console.log(String(a.hits).padStart(6), String(b.hits).padStart(7), band, name);
  }
  log.runs.push(run); fs.writeFileSync(LOG, JSON.stringify(log, null, 1) + "\n"); process.exit(0);
}
// curl goes through the session proxy reliably; Node's own https sometimes does not
const get1 = u => Promise.resolve(JSON.parse(require("child_process").execFileSync("curl", ["-s", "-m", "40", u], { encoding: "utf8", maxBuffer: 1 << 26 })));
const _unused = u => new Promise((res, rej) => https.get(u, r => { let d = ""; r.on("data", c => d += c); r.on("end", () => { try { res(JSON.parse(d)); } catch (e) { rej(e); } }); }).on("error", rej));
const get = async u => { for (let i = 0; i < 4; i++) { try { return await get1(u); } catch (e) { await new Promise(r => setTimeout(r, 2000 * (i + 1))); } } throw new Error("Europe PMC did not answer: " + u); };
(async () => {
  const log = fs.existsSync(LOG) ? JSON.parse(fs.readFileSync(LOG, "utf8")) : { about: "Wave 1 searches of Europe PMC, open access only. Hits are leads; a practice reaches the site only through records, staging and verify-sources.yml.", runs: [] };
  const run = { date: new Date().toISOString().slice(0, 10), source: "Europe PMC REST search (OPEN_ACCESS:y)", queries: [] };
  for (const [band, name, q] of Q) {
    const query = `(${q}) AND OPEN_ACCESS:y AND PUB_YEAR:[2000 TO 2026]`;
    const u = "https://www.ebi.ac.uk/europepmc/webservices/rest/search?format=json&resultType=lite&pageSize=40&query=" + encodeURIComponent(query);
    const j = await get(u);
    run.queries.push({ band, name, query, hits: j.hitCount, top: (j.resultList.result || []).map(r => ({ pmcid: r.pmcid, doi: r.doi, year: r.pubYear, title: r.title, journal: r.journalTitle })) });
    console.log(String(j.hitCount).padStart(6), band, name);
  }
  log.runs.push(run); fs.writeFileSync(LOG, JSON.stringify(log, null, 1) + "\n");
})();
