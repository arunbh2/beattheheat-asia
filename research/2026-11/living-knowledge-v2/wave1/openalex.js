#!/usr/bin/env node
// Common Shade, Living Knowledge Wave 1: logged OpenAlex searches (open access only, so a full text can be read here and
// checked by verify-sources.yml). Appends a run to search-log.json beside the Europe PMC runs. Leads only.
"use strict";
const fs = require("fs"), path = require("path"), cp = require("child_process");
const LOG = path.join(__dirname, "search-log.json");
const Q = [
 ["hot-dry", "bhunga Kutch thermal", "bhunga Kutch thermal"], ["hot-dry", "Kutch vernacular house", "Kutch vernacular house climate"],
 ["hot-dry", "Jaisalmer vernacular thermal", "Jaisalmer vernacular thermal comfort"], ["hot-dry", "Rajasthan traditional cooling", "Rajasthan traditional passive cooling"],
 ["humid-coastal", "Kerala traditional house thermal", "Kerala traditional house thermal comfort"], ["humid-coastal", "nalukettu", "nalukettu courtyard"],
 ["humid-coastal", "Chettinad house thermal", "Chettinad house thermal"], ["humid-coastal", "Odisha heat coping", "Odisha heatwave coping strategies"],
 ["humid-coastal", "Odisha vernacular house", "Odisha vernacular house thermal"], ["humid-coastal", "Konkan vernacular house", "Konkan vernacular house climate"],
 ["humid-coastal", "Goa vernacular house", "Goa traditional house climate"], ["humid-coastal", "coastal Andhra heat coping", "Andhra Pradesh heat wave coping"],
 ["plains", "Bihar heatwave coping", "Bihar heat wave coping"], ["plains", "Uttar Pradesh heat coping", "Uttar Pradesh heat coping households"],
 ["plains", "Punjab farmers heat", "Punjab farmers heat stress adaptation practices"], ["plains", "Delhi heat coping slum", "Delhi heat coping slum"],
 ["northeast", "Assam stilt house thermal", "Assam stilt house thermal"], ["northeast", "Mising chang ghar", "Mising chang ghar"],
 ["northeast", "Tripura bamboo house", "Tripura bamboo house climate"], ["northeast", "Manipur traditional house", "Manipur traditional house climate"],
 ["cities", "Ahmedabad pol house thermal", "Ahmedabad pol house thermal"], ["cities", "Hyderabad heat coping", "Hyderabad heat coping informal"],
 ["cities", "Kolkata heat coping", "Kolkata heat coping"], ["cities", "Chennai heat coping", "Chennai heat coping"],
 ["hot-dry", "Telangana heat coping", "Telangana heatwave coping"], ["hot-dry", "Vidarbha heat coping", "Vidarbha heat coping"],
 ["cross", "India indigenous knowledge heat", "indigenous knowledge heat India"], ["cross", "India traditional summer drinks", "traditional summer drinks India heat"],
 ["cross", "India livestock heat traditional", "traditional practices livestock heat stress India farmers"], ["cross", "India salt pan workers heat", "salt pan workers heat India"]
];
const get = u => { for (let i = 0; i < 4; i++) { try { return JSON.parse(cp.execFileSync("curl", ["-s", "-m", "40", u], { encoding: "utf8", maxBuffer: 1 << 26 })); } catch (e) { cp.execSync("sleep " + (2 * (i + 1))); } } throw new Error("OpenAlex did not answer: " + u); };
const log = JSON.parse(fs.readFileSync(LOG, "utf8"));
const run = { date: new Date().toISOString().slice(0, 10), source: "OpenAlex works search (is_oa:true)", queries: [] };
for (const [band, name, q] of Q) {
  const j = get("https://api.openalex.org/works?per-page=25&filter=is_oa:true&search=" + encodeURIComponent(q));
  run.queries.push({ band, name, query: q, hits: j.meta.count, top: j.results.map(r => ({ doi: r.doi, year: r.publication_year, title: r.title, venue: ((r.primary_location || {}).source || {}).display_name || null, oa_url: (r.open_access || {}).oa_url, type: r.type })) });
  console.log(String(j.meta.count).padStart(6), band, name);
}
log.runs.push(run); fs.writeFileSync(LOG, JSON.stringify(log, null, 1) + "\n");
