#!/usr/bin/env node
// Common Shade, Living Knowledge Wave 2: logged OpenAlex searches (open access only), appended to search-log.json beside
// the Europe PMC, PMC and Frontiers runs. Leads only; a source is used only if its full text can be read here.
"use strict";
const fs = require("fs"), path = require("path"), cp = require("child_process");
const LOG = path.join(__dirname, "search-log.json");
const Q = [
 ["LK", "Sri Lanka heat coping", "Sri Lanka heat coping strategies"], ["LK", "Jaffna traditional house", "Jaffna traditional house climate"],
 ["LK", "Sri Lanka traditional house thermal", "Sri Lanka traditional house thermal comfort"], ["LK", "Sri Lanka tea plantation heat", "tea plantation workers heat Sri Lanka"],
 ["LK", "Sri Lanka tank village", "Sri Lanka tank cascade village microclimate"], ["LK", "Colombo heat informal", "Colombo low-income settlement heat"],
 ["BD", "Bangladesh rural house thermal", "Bangladesh rural house thermal comfort"], ["BD", "Bangladesh heatwave coping", "Bangladesh heatwave coping households"],
 ["PK", "Sindh vernacular house", "Sindh vernacular house thermal"], ["PK", "mangh windcatcher Hyderabad", "windcatcher Hyderabad Sindh mangh"],
 ["PK", "Jacobabad heat", "Jacobabad heat coping"], ["NP", "Tharu house thermal", "Tharu house thermal"], ["NP", "Nepal Terai heat coping", "Nepal Terai heat wave coping"]
];
const get = u => { for (let i = 0; i < 4; i++) { try { return JSON.parse(cp.execFileSync("curl", ["-s", "-m", "40", u], { encoding: "utf8", maxBuffer: 1 << 26 })); } catch (e) { cp.execSync("sleep " + (2 * (i + 1))); } } throw new Error("OpenAlex did not answer: " + u); };
const log = JSON.parse(fs.readFileSync(LOG, "utf8"));
const run = { date: new Date().toISOString().slice(0, 10), source: "OpenAlex works search (is_oa:true)", queries: [] };
for (const [band, name, q] of Q) {
  const j = get("https://api.openalex.org/works?per-page=15&filter=is_oa:true&search=" + encodeURIComponent(q));
  run.queries.push({ band, name, query: q, hits: j.meta.count, top: j.results.map(r => ({ doi: r.doi, year: r.publication_year, title: r.title, venue: ((r.primary_location || {}).source || {}).display_name || null, oa_url: (r.open_access || {}).oa_url, pmcid: (r.ids || {}).pmcid || null })) });
  console.log("## " + band + " " + name + " " + j.meta.count);
  run.queries[run.queries.length - 1].top.slice(0, 10).forEach(t => console.log("   ", t.year, (t.pmcid || "").replace(/.*\//, ""), String(t.title).slice(0, 110), "|", String(t.oa_url).slice(0, 70)));
}
log.runs.push(run); fs.writeFileSync(LOG, JSON.stringify(log, null, 1) + "\n");
