#!/usr/bin/env node
// Follow-up searches under the stopping rule (protocol.md): themes with fewer than two included records from their first
// searches, and Frontiers searches phrased closer to the question, since Crossref's relevance order drifts. Appends to
// search-log.json (follow_up: true) and adds new records to the candidates file given as the first argument.
"use strict";
const fs = require("fs"), path = require("path"), cp = require("child_process");
const { pmc, frontiers } = require("../../2026-11/living-knowledge/platforms.js");
const OUT = process.argv[2], LOG = path.join(__dirname, "search-log.json");
const tiab = q => q.replace(/"[^"]*"|[A-Za-z][\w*.-]*/g, w => /^(AND|OR|NOT)$/.test(w) ? w : `${w}[tiab]`);
const H = `(heat OR heatwave OR heatwaves OR "heat wave" OR "extreme heat" OR "hot weather" OR "high temperature" OR "ambient temperature")`;
const F = [
  ["1", "pmc", `${H} AND ("spinal cord injury" OR tetraplegia OR paraplegia)`],
  ["1", "pmc", `${H} AND ("multiple sclerosis") AND (symptoms OR fatigue OR sensitivity OR Uhthoff)`],
  ["1", "pmc", `${H} AND (schizophrenia OR psychosis OR "mental disorder" OR "mental disorders" OR "psychiatric") AND (mortality OR death OR deaths) AND (review OR "meta-analysis" OR cohort)`],
  ["1", "pmc", `${H} AND ("intellectual disability" OR "intellectual disabilities" OR "developmental disabilities" OR dementia) AND (risk OR mortality OR hospital)`],
  ["4", "pmc", `${H} AND ("electricity-dependent" OR "power-dependent" OR "durable medical equipment" OR "home oxygen" OR "home ventilation")`],
  ["10", "pmc", `(heatwave OR "heat wave" OR "extreme heat") AND (disability OR disabled OR "activity limitation" OR "functional limitation") AND (mortality OR "emergency department" OR hospitalization OR admissions)`],
  ["12", "pmc", `("persons with disabilities" OR "people with disabilities" OR disabled) AND (heatwave OR "heat wave" OR "extreme heat" OR "hot weather")`],
  ["2", "frontiers", "heatwave people with disabilities"],
  ["12", "frontiers", "persons with disabilities climate change Asia"],
  ["1", "frontiers", "heat sensitivity multiple sclerosis temperature"],
  ["7", "frontiers", "children with disabilities climate caregiving"],
  ["11", "frontiers", "disability inclusive disaster risk reduction"],
];
const log = JSON.parse(fs.readFileSync(LOG, "utf8")), C = OUT ? JSON.parse(fs.readFileSync(OUT, "utf8")) : [];
const key = x => (x.doi || x.pmcid || "").toLowerCase(), have = new Map(C.map(c => [key(c), c]));
const get = u => { try { return JSON.parse(cp.execFileSync("curl", ["-s", "-m", "60", u], { maxBuffer: 1e8 }).toString()); } catch (e) { return null; } };
const fresh = [];
for (const [theme, plat, q] of F) {
  const r = plat === "pmc" ? pmc(tiab(q), null, 20) : frontiers(q, null, 10);
  log.searches.push(Object.assign({ theme, follow_up: true, place_limit: "none (global)" }, r));
  r.first.forEach(x => { const k = key(x); if (!k) return; const c = have.get(k); if (c) { if (!c.themes.includes(theme)) c.themes.push(theme); return; }
    const n = Object.assign({ themes: [theme], found_by: [plat === "pmc" ? "PMC" : "Frontiers"], n: C.length + fresh.length }, x); have.set(k, n); fresh.push(n); });
  console.log(theme, plat, r.hits, q.slice(0, 70)); cp.execSync("sleep 0.6");
}
for (let i = 0; i < fresh.length; i += 20) {
  const b = fresh.slice(i, i + 20), q = b.map(x => x.pmcid ? `PMCID:${x.pmcid}` : `DOI:"${x.doi}"`).join(" OR ");
  const j = get(`https://www.ebi.ac.uk/europepmc/webservices/rest/search?query=${encodeURIComponent(q)}&resultType=core&format=json&pageSize=100`);
  (j && j.resultList ? j.resultList.result : []).forEach(r => { const m = b.find(x => (x.pmcid && x.pmcid === r.pmcid) || (x.doi && r.doi && x.doi.toLowerCase() === r.doi.toLowerCase()));
    if (m) Object.assign(m, { pmcid: m.pmcid || r.pmcid || null, abstract: (r.abstractText || "").replace(/<[^>]+>/g, ""), pubtype: ((r.pubTypeList || {}).pubType || []).join("; "), journal: m.journal || (r.journalInfo && r.journalInfo.journal && r.journalInfo.journal.title), year: m.year || r.pubYear, authors: r.authorString, oa: r.isOpenAccess }); });
}
log.unique_records = C.length + fresh.length;
fs.writeFileSync(LOG, JSON.stringify(log, null, 1) + "\n");
if (OUT) fs.writeFileSync(OUT, JSON.stringify(C.concat(fresh), null, 1));
console.log(`${F.length} follow-up searches, ${fresh.length} new records`);
fresh.forEach(c => console.log(c.n, c.themes.join(","), c.year, "|", (c.pubtype || "").slice(0, 16), "|", (c.title || "").slice(0, 140)));
