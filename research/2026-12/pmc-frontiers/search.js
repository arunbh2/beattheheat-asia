#!/usr/bin/env node
// Common Shade, PMC and Frontiers targeted evidence scan (first pass, 30 November 2026).
// Runs the logged searches in protocol.md: for each theme A to N, two searches of PMC (NCBI E-utilities, open-access
// subset, relevance order, first 20 records) and one of Frontiers (Crossref DOI prefix 10.3389, first 10 records).
// Writes search-log.json (queries, dates, filters, hit counts, records returned) in this folder. Abstracts for
// screening are fetched from Europe PMC and written to the path given as the first argument (outside the repository:
// abstracts stay out of git, as in data/evidence/README.md).
//   node research/2026-12/pmc-frontiers/search.js /path/to/candidates.json
"use strict";
const fs = require("fs"), path = require("path"), cp = require("child_process");
const { pmc, frontiers } = require("../../2026-11/living-knowledge/platforms.js");
const OUT = process.argv[2];
const GEO = `(India OR Bangladesh OR Pakistan OR Nepal OR "Sri Lanka" OR Indonesia OR Vietnam OR "Viet Nam" OR Thailand OR Philippines OR Malaysia OR Cambodia OR Myanmar OR Singapore OR "South Asia" OR "Southeast Asia")`;
const H = `(heat[tiab] OR "high temperature"[tiab] OR "extreme heat"[tiab] OR heatwave*[tiab] OR "heat wave*"[tiab] OR "heat stress"[tiab])`;

// theme: [label, [PMC term, PMC term], Frontiers query]
const THEMES = {
  A: ["Health and physiological limits", [`${H} AND (kidney OR dehydration OR "core temperature" OR "heart rate") AND workers AND ${GEO}`, `${H} AND (mortality OR hospital) AND ${GEO} AND (time-series OR case-crossover)`], "heat stress kidney workers South Asia"],
  B: ["Gender, pregnancy and care", [`${H} AND (pregnan* OR preterm OR stillbirth OR maternal) AND ${GEO}`, `${H} AND (women OR gender) AND (care OR "unpaid work" OR household) AND ${GEO}`], "heat exposure pregnancy women South Asia"],
  C: ["Children, older people and disability", [`${H} AND (school OR classroom OR children OR learning) AND ${GEO}`, `${H} AND (elderly OR "older adults" OR "older people" OR disab*) AND ${GEO}`], "heat children school classroom temperature Asia"],
  D: ["Work, income and social protection", [`${H} AND (informal OR "street vendor*" OR construction OR garment OR "brick kiln*" OR agricultur*) AND (productivity OR income OR wage* OR earnings) AND ${GEO}`, `${H} AND (workers OR occupational) AND (rest OR break* OR intervention OR "cooling vest*" OR shade) AND ${GEO}`], "occupational heat stress informal workers income India"],
  E: ["Homes, buildings and urban form", [`("indoor temperature" OR overheating OR "indoor heat") AND (housing OR slum OR "informal settlement*" OR roof*) AND ${GEO}`, `("cool roof*" OR "passive cooling" OR "natural ventilation" OR "roof coating") AND (indoor OR health) AND ${GEO}`], "indoor overheating housing passive cooling tropical"],
  F: ["Indigenous, traditional and local knowledge", [`${H} AND ("traditional knowledge" OR "indigenous knowledge" OR "local knowledge" OR vernacular OR "traditional practice*") AND ${GEO}`, `("vernacular architecture" OR "traditional house*" OR courtyard) AND (thermal OR temperature) AND ${GEO}`], "traditional knowledge heat adaptation vernacular architecture"],
  G: ["Food systems and value chains", [`${H} AND (farmworker* OR "farm worker*" OR "agricultural workers" OR cotton OR livestock OR dairy) AND ${GEO}`, `${H} AND ("food safety" OR "food security" OR "post-harvest" OR market*) AND ${GEO}`], "heat stress agricultural workers South Asia"],
  H: ["Water, energy and cooling", [`${H} AND ("power outage*" OR "power cut*" OR electricity OR "air condition*" OR "cooling access" OR fan*) AND ${GEO}`, `${H} AND (water OR sanitation OR toilet*) AND (access OR shortage) AND ${GEO}`], "air conditioning access heat energy poverty Asia"],
  I: ["Ecosystems and nature-based adaptation", [`("urban tree*" OR "green space" OR vegetation OR "green infrastructure" OR "blue-green") AND ("thermal comfort" OR "air temperature" OR "heat island") AND ${GEO}`, `("urban greening" OR "street tree*" OR park*) AND (heat OR temperature) AND (health OR equity OR maintenance) AND ${GEO}`], "urban trees thermal comfort humid tropical city"],
  J: ["Compound and cascading risks", [`${H} AND ("air pollution" OR PM2.5 OR ozone OR drought OR flood*) AND (interaction OR compound OR joint) AND ${GEO}`, `("compound event*" OR "compound hazard*" OR cascading) AND (heat OR temperature) AND ${GEO}`], "compound heat air pollution mortality Asia"],
  K: ["Early warning and anticipatory action", [`("heat action plan*" OR "heat warning*" OR "early warning" OR "heat alert*") AND ${GEO}`, `${H} AND ("risk perception" OR awareness OR "protective behavio*" OR "adaptive behavio*") AND ${GEO}`], "heat warning protective behaviour risk perception"],
  L: ["Institutions, finance and collective action", [`${H} AND (governance OR "health system*" OR implementation OR "social protection" OR "cash transfer*" OR insurance) AND ${GEO}`, `("heat action plan*" OR "heat health action plan*") AND (evaluation OR implementation OR barrier*)`], "heat action plan implementation evaluation"],
  M: ["Adaptation limits and unintended consequences", [`(maladaptation OR "unintended consequence*" OR "green gentrification" OR "adaptation limit*") AND (heat OR cooling OR climate) AND ${GEO}`, `("air condition*" OR cooling) AND (inequality OR equity OR emissions OR "energy poverty") AND ${H}`], "maladaptation heat cooling equity"],
  N: ["Shared resilience and communities of fate", [`("communities of fate" OR "community of fate") AND (climate OR heat OR disaster)`, `${H} AND ("social capital" OR "social network*" OR "community-based" OR neighbourhood OR neighborhood OR "collective action") AND ${GEO}`], "social capital community resilience heatwave"],
};

const log = { scan: "PMC and Frontiers targeted evidence scan, first pass", searched: new Date().toISOString().slice(0, 10), coverage: "all publication years (no date filter), English-language records as returned by each service",
  stopping_rule: "per search, the first 20 PMC records and the first 10 Frontiers records by the service's relevance order are screened; a theme is extended with a follow-up search only when fewer than two records were included from its first three searches", searches: [] };
// run 2: every word or phrase is limited to title and abstract ([tiab]); run 1 (kept in search-log.json as superseded)
// let content words match anywhere in the full text, and heatwave climatology papers crowded out every theme.
const tiab = q => q.replace(/"[^"]*"(\[tiab\])?|[A-Za-z][\w*.-]*(\[tiab\])?/g, w => /^(AND|OR|NOT)$/.test(w) || /\[tiab\]$/.test(w) ? w : `${w}[tiab]`);
const seen = new Map();
for (const [id, [label, terms, fq]] of Object.entries(THEMES)) {
  for (const t0 of terms) {
    const t = tiab(t0);
    let r = pmc(t, null, 20); if (r.error) { cp.execSync("sleep 5"); r = pmc(t, null, 20); } log.searches.push(Object.assign({ theme: id, label }, r));
    r.first.forEach(x => { const k = x.doi ? x.doi.toLowerCase() : x.pmcid; const s = seen.get(k) || Object.assign({ themes: [], found_by: [] }, x); if (!s.themes.includes(id)) s.themes.push(id); s.found_by.push("PMC"); seen.set(k, s); });
    cp.execSync("sleep 0.5");
  }
  const f = frontiers(fq, null, 10); log.searches.push(Object.assign({ theme: id, label }, f));
  f.first.forEach(x => { const k = x.doi.toLowerCase(); const s = seen.get(k) || Object.assign({ themes: [], found_by: [] }, x); if (!s.themes.includes(id)) s.themes.push(id); s.found_by.push("Frontiers"); seen.set(k, s); });
  console.log(id, label, log.searches.slice(-3).map(s => s.hits).join(" / "));
}
log.unique_records = seen.size;
const prev = fs.existsSync(path.join(__dirname, "run1-superseded.json")) ? "run1-superseded.json" : null;
log.run = 2; log.superseded_run = prev ? { file: prev, why: "terms were not limited to title and abstract; heatwave climatology papers crowded out the themes, so the run was repeated" } : null;
fs.writeFileSync(path.join(__dirname, "search-log.json"), JSON.stringify(log, null, 1) + "\n");

// abstracts for screening, from Europe PMC (core result type), in batches
const C = [...seen.values()];
const get = u => { try { return JSON.parse(cp.execFileSync("curl", ["-s", "-m", "60", u], { maxBuffer: 1e8 }).toString()); } catch (e) { return null; } };
for (let i = 0; i < C.length; i += 20) {
  const b = C.slice(i, i + 20), q = b.map(x => x.pmcid ? `PMCID:${x.pmcid}` : `DOI:"${x.doi}"`).join(" OR ");
  const j = get(`https://www.ebi.ac.uk/europepmc/webservices/rest/search?query=${encodeURIComponent(q)}&resultType=core&format=json&pageSize=100`);
  (j && j.resultList ? j.resultList.result : []).forEach(r => { const m = b.find(x => (x.pmcid && x.pmcid === r.pmcid) || (x.doi && r.doi && x.doi.toLowerCase() === r.doi.toLowerCase()));
    if (m) Object.assign(m, { pmcid: m.pmcid || r.pmcid || null, abstract: (r.abstractText || "").replace(/<[^>]+>/g, ""), pubtype: ((r.pubTypeList || {}).pubType || []).join("; "), journal: m.journal || (r.journalInfo && r.journalInfo.journal && r.journalInfo.journal.title), year: m.year || r.pubYear, authors: r.authorString, pmid: r.pmid || null, epmc_id: r.id, src: r.source }); });
  cp.execSync("sleep 0.3");
}
if (OUT) fs.writeFileSync(OUT, JSON.stringify(C, null, 1));
console.log(`${log.searches.length} searches, ${C.length} unique records, ${C.filter(c => c.abstract).length} with abstracts`);
