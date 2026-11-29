#!/usr/bin/env node
// Common Shade, Living Knowledge Wave 3 (Southeast Asia): logged OpenAlex searches (open access only), appended to
// search-log.json beside the Europe PMC runs. Leads only; a source is used only if its full text can be read here.
//   node .../wave3/openalex.js ['query' ...]   (no arguments: the standing list below)
"use strict";
const fs = require("fs"), path = require("path"), cp = require("child_process");
const LOG = path.join(__dirname, "search-log.json");
const Q = [
 ["ID", "rumah panggung thermal", "rumah panggung thermal comfort"], ["ID", "joglo thermal", "joglo traditional house thermal"],
 ["ID", "kampung heat", "kampung heat Jakarta"], ["ID", "Minangkabau house thermal", "Minangkabau rumah gadang thermal"],
 ["PH", "bahay kubo thermal", "bahay kubo thermal comfort"], ["PH", "Philippines classroom heat", "Philippines classroom heat students"],
 ["TH", "Thai traditional house thermal", "traditional Thai house thermal comfort"], ["TH", "Bangkok canal community heat", "Bangkok canal community heat"],
 ["VN", "Vietnam tube house thermal", "tube house Vietnam thermal ventilation"], ["VN", "Hoi An courtyard house", "Hoi An house courtyard thermal"],
 ["MY", "Malay house thermal", "Malay traditional house thermal comfort"], ["MY", "shophouse courtyard Malacca", "shophouse air well Malacca thermal"],
 ["SG", "five-foot way shophouse", "five-foot way shophouse shade"], ["SG", "HDB void deck thermal", "HDB void deck thermal comfort"],
 ["KH", "Cambodia stilt house thermal", "Cambodia traditional house thermal"], ["MM", "Myanmar traditional house thermal", "Myanmar traditional house thermal"],
 ["LA", "Lao traditional house thermal", "Lao traditional house climate"], ["TL", "Timor-Leste traditional house", "Timor-Leste traditional house uma lulik climate"]
];
const args = process.argv.slice(2), list = args.length ? args.map(q => ["ad hoc", q, q]) : Q;
const get = u => { for (let i = 0; i < 4; i++) { try { return JSON.parse(cp.execFileSync("curl", ["-s", "-m", "40", u], { encoding: "utf8", maxBuffer: 1 << 26 })); } catch (e) { cp.execSync("sleep " + (2 * (i + 1))); } } throw new Error("OpenAlex did not answer: " + u); };
const log = JSON.parse(fs.readFileSync(LOG, "utf8"));
const run = { date: new Date().toISOString().slice(0, 10), source: "OpenAlex works search (is_oa:true)", queries: [] };
for (const [band, name, q] of list) {
  const j = get("https://api.openalex.org/works?per-page=12&filter=is_oa:true&search=" + encodeURIComponent(q));
  run.queries.push({ band, name, query: q, hits: j.meta.count, top: j.results.map(r => ({ doi: r.doi, year: r.publication_year, title: r.title, venue: ((r.primary_location || {}).source || {}).display_name || null, oa_url: (r.open_access || {}).oa_url, pmcid: (r.ids || {}).pmcid || null })) });
  console.log("## " + band + " " + name + " " + j.meta.count);
  run.queries[run.queries.length - 1].top.slice(0, 8).forEach(t => console.log("   ", t.year, (t.pmcid || "").replace(/.*\//, ""), String(t.title).slice(0, 100), "|", String(t.oa_url).slice(0, 80)));
}
log.runs.push(run); fs.writeFileSync(LOG, JSON.stringify(log, null, 1) + "\n");
