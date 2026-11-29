#!/usr/bin/env node
// Common Shade, Living Knowledge Wave 4 (Africa): logged OpenAlex searches (open access only), appended to search-log.json beside
// the Europe PMC, PMC and Frontiers runs. Leads only; a source is used only if its full text can be read here.
"use strict";
const fs = require("fs"), path = require("path"), cp = require("child_process");
const LOG = path.join(__dirname, "search-log.json");
const Q = [
 ["coast", "Swahili stone house thermal", "Swahili stone house thermal comfort"], ["coast", "Lamu house climate", "Lamu old town house climate ventilation"],
 ["coast", "Zanzibar Stone Town thermal", "Zanzibar Stone Town thermal comfort"], ["north", "Egypt windcatcher malqaf", "malqaf windcatcher Egypt thermal"],
 ["north", "mashrabiya thermal", "mashrabiya thermal performance"], ["north", "Morocco courtyard house thermal", "Moroccan courtyard house riad thermal"],
 ["north", "ksar earthen Algeria thermal", "ksar earthen architecture thermal Algeria"], ["sahel", "Nubian vault thermal", "Nubian vault earth roof thermal Sahel"],
 ["sahel", "adobe banco house Mali thermal", "adobe house Mali thermal comfort"], ["sahel", "zeer pot cooler", "zeer pot-in-pot evaporative cooler"],
 ["west", "Kano mud architecture thermal", "Kano traditional mud house thermal"], ["west", "Ghana household heat coping", "Ghana urban households heat coping strategies"],
 ["south", "Zimbabwe women heat photovoice", "Zimbabwe women extreme heat photovoice"], ["west", "Senegal heat Ramadan work", "Senegal heatwave Ramadan"],
 ["east", "Sudan earthen house thermal", "Sudan traditional house thermal comfort"], ["east", "Ethiopia tukul thermal", "Ethiopia traditional house tukul thermal"]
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
