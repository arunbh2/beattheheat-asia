#!/usr/bin/env node
// Common Shade, Living Knowledge Wave 5 (domains the first edition could not fill, South and Southeast Asia): logged
// Europe PMC title-and-abstract searches (open access only, so every hit can be read in full and checked through its
// fullTextXML), one query family per domain, so architecture papers do not crowd them out. Appends a run to
// search-log.json; nothing here is published.   node .../wave5/search.js
"use strict";
const fs = require("fs"), path = require("path"), cp = require("child_process");
const LOG = path.join(__dirname, "search-log.json");
const ASIA = 'ABSTRACT:(India OR Bangladesh OR Pakistan OR Nepal OR "Sri Lanka" OR Bhutan OR Maldives OR Afghanistan OR Indonesia OR Philippines OR Thailand OR Vietnam OR "Viet Nam" OR Malaysia OR Cambodia OR Myanmar OR Laos OR Singapore OR "Timor-Leste")';
const H = '(TITLE:heat OR TITLE:heatwave OR TITLE:heatwaves OR TITLE:"heat wave" OR TITLE:"hot weather" OR TITLE:"heat stress" OR TITLE:"extreme heat")';
const Q = [
 ["clothing", "work wear and head coverings", `${ASIA} AND ${H} AND (clothing OR "head covering" OR scarf OR turban OR headscarf OR "work wear" OR uniform OR fabric OR clo)`],
 ["food", "seasonal foods and drinks", `${ASIA} AND ${H} AND ("seasonal food" OR diet OR "traditional food" OR drink OR beverage OR "cooling food" OR fasting)`],
 ["care", "pregnancy and postpartum", `${ASIA} AND ${H} AND (pregnan* OR postpartum OR postnatal OR lactating OR breastfeeding) AND (coping OR practices OR adaptation OR qualitative)`],
 ["care", "infants and children at home", `${ASIA} AND ${H} AND (infant OR newborn OR child*) AND (coping OR practices OR caregivers OR mothers)`],
 ["care", "older people and disability", `${ASIA} AND ${H} AND (elderly OR "older people" OR "older adults" OR disability OR disabled) AND (coping OR practices OR adaptation OR qualitative)`],
 ["care", "night heat and sleep", `${ASIA} AND ${H} AND (sleep OR night OR nocturnal) AND (coping OR practices OR household OR qualitative)`],
 ["work", "workers' own arrangements and unions", `${ASIA} AND ${H} AND (workers OR labourers OR vendors) AND (union OR cooperative OR "rest shelter" OR "work hours" OR collective)`],
 ["work", "garment and factory workers", `${ASIA} AND ${H} AND (garment OR factory OR textile) AND workers AND (coping OR adaptation OR practices)`],
 ["care", "schools and children", `${ASIA} AND ${H} AND (school OR schools OR classroom OR students OR pupils) AND (timetable OR closure OR shade OR water OR uniform OR adaptation)`],
 ["neighbourhood", "shared and sacred spaces", `${ASIA} AND ${H} AND (temple OR mosque OR pagoda OR "community hall" OR banyan OR "sacred grove" OR stepwell)`],
 ["neighbourhood", "local heat indicators and warnings", `${ASIA} AND ${H} AND ("local knowledge" OR "traditional knowledge" OR "indigenous knowledge" OR "early warning" OR indicators) AND (perception OR community)`],
 ["agriculture", "livestock shelter and herders", `${ASIA} AND ${H} AND (livestock OR cattle OR buffalo OR goats OR dairy OR herders OR pastoralists) AND (shelter OR shade OR water OR farmers OR practices)`],
 ["agriculture", "farm work timing", `${ASIA} AND ${H} AND (farmers OR "agricultural workers" OR "farm workers") AND ("working hours" OR "work timing" OR coping OR adaptation)`]
];
const log = JSON.parse(fs.readFileSync(LOG, "utf8"));
const run = { date: new Date().toISOString().slice(0, 10), source: "Europe PMC REST search, title and abstract (OPEN_ACCESS:y)", queries: [] };
for (const [domain, label, q] of Q) {
  const query = `(${q}) AND OPEN_ACCESS:y`;
  let j = null;
  try { j = JSON.parse(cp.execFileSync("curl", ["-s", "-m", "40", "https://www.ebi.ac.uk/europepmc/webservices/rest/search?format=json&resultType=lite&pageSize=40&query=" + encodeURIComponent(query)], { encoding: "utf8" })); } catch (e) { /* logged as no response */ }
  if (j && !j.resultList) { console.log("ERR", JSON.stringify(j).slice(0, 300)); j = null; }
  const top = j ? (j.resultList.result || []).map(r => ({ pmcid: r.pmcid, doi: r.doi, year: r.pubYear, title: r.title, journal: r.journalTitle })) : [];
  run.queries.push({ domain, label, query, hits: j ? j.hitCount : null, error: j ? null : "no response", top });
  console.log(`## [${domain}] ${label} -> ${j ? j.hitCount : "no response"}`);
  top.forEach(r => console.log("  ", r.pmcid, r.year, (r.title || "").slice(0, 120)));
}
log.runs.push(run);
fs.writeFileSync(LOG, JSON.stringify(log, null, 1) + "\n");
