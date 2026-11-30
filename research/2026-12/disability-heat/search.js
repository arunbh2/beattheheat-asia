#!/usr/bin/env node
// Common Shade, disability and extreme heat: targeted evidence scan, first pass (briefs/disability-and-heat-prompt.md).
// For each of 13 themes: one PMC search limited to South and Southeast Asia, one PMC search without a place limit (for
// mechanisms and global evidence, labelled as needing local assessment), and one Frontiers search. PMC through NCBI
// E-utilities (open-access subset, every word limited to title and abstract, first 20 by relevance); Frontiers through
// Crossref DOI prefix 10.3389 (first 10). Writes search-log.json here; abstracts for screening go to the path given as
// the first argument, outside the repository.
"use strict";
const fs = require("fs"), path = require("path"), cp = require("child_process");
const { pmc, frontiers } = require("../../2026-11/living-knowledge/platforms.js");
const OUT = process.argv[2];
const tiab = q => q.replace(/"[^"]*"|[A-Za-z][\w*.-]*/g, w => /^(AND|OR|NOT)$/.test(w) ? w : `${w}[tiab]`);
const GEO = `(India OR Bangladesh OR Pakistan OR Nepal OR "Sri Lanka" OR Indonesia OR Vietnam OR "Viet Nam" OR Thailand OR Philippines OR Malaysia OR Cambodia OR Myanmar OR Singapore OR "South Asia" OR "Southeast Asia" OR Asia)`;
const H = `(heat OR heatwave OR heatwaves OR "heat wave" OR "heat waves" OR "high temperature" OR "extreme heat" OR "hot weather" OR "ambient temperature")`;
const D = `(disability OR disabilities OR disabled OR impairment OR impairments)`;
const T = {
  1: ["Physiology and clinical risk", `${H} AND ("spinal cord injury" OR "multiple sclerosis" OR "cerebral palsy" OR thermoregulation) AND (disability OR impairment OR injury OR sclerosis)`, `${H} AND (schizophrenia OR "mental disorders" OR "psychosocial disability" OR "intellectual disability" OR "mental illness") AND (mortality OR admissions OR hospitalization)`, "heat thermoregulation spinal cord injury multiple sclerosis"],
  2: ["Warnings and communication", `${H} AND ${D} AND (warning OR alert OR communication OR information OR "early warning")`, `("early warning" OR warning OR alert) AND (deaf OR blind OR "visual impairment" OR "hearing impairment" OR "persons with disabilities") AND (disaster OR emergency OR hazard)`, "disability inclusive early warning disaster"],
  3: ["Getting to cool places", `${H} AND ${D} AND ("cooling centre" OR "cooling center" OR "cooling centres" OR "cooling centers" OR shelter OR transport OR access OR mobility)`, `(disability OR disabled OR wheelchair) AND (evacuation OR shelter OR "emergency shelter") AND (access OR accessibility OR barrier OR barriers)`, "disability heatwave cooling centre access"],
  4: ["Power and devices", `("power outage" OR "power outages" OR blackout OR electricity) AND ("medical device" OR "medical devices" OR "electricity-dependent" OR "durable medical equipment" OR ventilator OR oxygen OR dialysis)`, `${H} AND ("power outage" OR blackout OR electricity) AND (disability OR disabled OR "medical device" OR dependent)`, "electricity dependent medical devices power outage heat"],
  5: ["Assistive devices in heat", `${H} AND (wheelchair OR prosthesis OR prosthetic OR orthosis OR "assistive device" OR "assistive technology" OR amputee OR amputation)`, `(prosthetic OR prosthesis OR "residual limb") AND (sweating OR "skin temperature" OR heat OR thermal)`, "prosthesis heat sweating residual limb"],
  6: ["Homes, institutions and tenure", `${H} AND ("nursing home" OR "nursing homes" OR "residential care" OR "long-term care" OR "psychiatric hospital" OR institution OR institutions) AND (disability OR disabled OR residents)`, `${H} AND ${D} AND (housing OR home OR homes OR indoor)`, "heat residential care facilities residents"],
  7: ["Care and carers", `${H} AND (caregiver OR caregivers OR carer OR carers OR "home care" OR "care workers") AND (disability OR disabled OR dependent OR older)`, `${H} AND ${D} AND (care OR support OR "personal assistance")`, "heatwave caregivers disability home care"],
  8: ["Work, income and social protection", `${H} AND ${D} AND (work OR workers OR employment OR income OR "social protection" OR allowance OR insurance)`, `("persons with disabilities" OR "people with disabilities") AND ("climate change" OR disaster) AND (poverty OR income OR "social protection" OR livelihood) AND ${GEO}`, "persons with disabilities climate change livelihoods social protection"],
  9: ["Children and education", `${H} AND (children OR school OR schools) AND (disability OR disabilities OR "special needs" OR autism OR "special education")`, `("children with disabilities") AND (disaster OR "climate change" OR emergency)`, "children with disabilities climate change disaster"],
  10: ["Data and visibility", `${H} AND ${D} AND (mortality OR deaths OR morbidity OR "risk factor" OR "risk factors" OR vulnerability)`, `("Washington Group" OR "disability-disaggregated" OR "disaggregated data") AND (disaster OR climate OR emergency)`, "heat vulnerability disability risk factor mortality"],
  11: ["Plans and governance", `("heat action plan" OR "heat action plans" OR "heat-health action plan" OR "heat health action plans" OR "heat plan") AND (disability OR disabled OR vulnerable OR inclusion)`, `("disability-inclusive" OR "disability inclusive") AND ("disaster risk reduction" OR "climate adaptation" OR "climate change")`, "disability inclusive disaster risk reduction Asia"],
  12: ["Local and community knowledge", `("persons with disabilities" OR "people with disabilities" OR disabled) AND ("climate change" OR heat OR disaster) AND (experience OR experiences OR qualitative OR "lived experience" OR coping OR adaptation)`, `${D} AND ("climate change" OR heat OR disaster) AND (qualitative OR experiences OR coping) AND ${GEO}`, "lived experience people with disabilities climate change adaptation"],
  13: ["Limits and maladaptation", `${D} AND ("climate change" OR heat OR disaster) AND (exclusion OR excluded OR inequity OR inequality OR "left behind" OR maladaptation)`, `${H} AND ${D} AND (barrier OR barriers OR inaccessible OR "unmet need" OR "unmet needs")`, "disability exclusion climate adaptation barriers"],
};
const log = { scan: "Disability and extreme heat, targeted evidence scan, first pass", searched: new Date().toISOString().slice(0, 10),
  coverage: "all publication years, no date filter; English-language records as each service returns them",
  design: "per theme: PMC with a South and Southeast Asia place limit, PMC without a place limit (global, mechanisms), Frontiers",
  stopping_rule: "first 20 PMC and first 10 Frontiers records per search, by relevance; a theme with fewer than two included records gets one follow-up search, logged here", searches: [] };
const seen = new Map();
const keep = (id, label, r, platform) => r.first.forEach(x => { const k = (x.doi || x.pmcid || "").toLowerCase(); if (!k) return; const s = seen.get(k) || Object.assign({ themes: [], found_by: [] }, x); if (!s.themes.includes(id)) s.themes.push(id); s.found_by.push(platform); seen.set(k, s); });
for (const [id, [label, q1, q2, fq]] of Object.entries(T)) {
  for (const [q, geo] of [[q1, true], [q2, false]]) {
    const term = tiab(geo && !/Asia\)/.test(q) ? `${q} AND ${GEO}` : q);
    let r = pmc(term, null, 20); if (r.error) { cp.execSync("sleep 5"); r = pmc(term, null, 20); }
    log.searches.push(Object.assign({ theme: id, label, place_limit: geo || /Asia\)/.test(q) ? "South and Southeast Asia" : "none (global)" }, r)); keep(id, label, r, "PMC"); cp.execSync("sleep 0.5");
  }
  const f = frontiers(fq, null, 10); log.searches.push(Object.assign({ theme: id, label, place_limit: "none" }, f)); keep(id, label, f, "Frontiers");
  console.log(id, label, log.searches.slice(-3).map(s => s.hits).join(" / "));
}
log.unique_records = seen.size;
fs.writeFileSync(path.join(__dirname, "search-log.json"), JSON.stringify(log, null, 1) + "\n");
const C = [...seen.values()];
const get = u => { try { return JSON.parse(cp.execFileSync("curl", ["-s", "-m", "60", u], { maxBuffer: 1e8 }).toString()); } catch (e) { return null; } };
for (let i = 0; i < C.length; i += 20) {
  const b = C.slice(i, i + 20), q = b.map(x => x.pmcid ? `PMCID:${x.pmcid}` : `DOI:"${x.doi}"`).join(" OR ");
  const j = get(`https://www.ebi.ac.uk/europepmc/webservices/rest/search?query=${encodeURIComponent(q)}&resultType=core&format=json&pageSize=100`);
  (j && j.resultList ? j.resultList.result : []).forEach(r => { const m = b.find(x => (x.pmcid && x.pmcid === r.pmcid) || (x.doi && r.doi && x.doi.toLowerCase() === r.doi.toLowerCase()));
    if (m) Object.assign(m, { pmcid: m.pmcid || r.pmcid || null, abstract: (r.abstractText || "").replace(/<[^>]+>/g, ""), pubtype: ((r.pubTypeList || {}).pubType || []).join("; "), journal: m.journal || (r.journalInfo && r.journalInfo.journal && r.journalInfo.journal.title), year: m.year || r.pubYear, authors: r.authorString, oa: r.isOpenAccess }); });
  cp.execSync("sleep 0.3");
}
C.forEach((c, i) => c.n = i);
if (OUT) fs.writeFileSync(OUT, JSON.stringify(C, null, 1));
console.log(`${log.searches.length} searches, ${C.length} unique records, ${C.filter(c => c.abstract).length} with abstracts`);
