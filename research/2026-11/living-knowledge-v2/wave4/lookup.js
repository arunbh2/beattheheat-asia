#!/usr/bin/env node
// Wave 4 helper: one-off Europe PMC title-and-abstract searches (open access), each logged to search-log.json as its own
// run, and printed. node .../wave4/lookup.js '<query>' ['<query>' ...]
"use strict";
const fs = require("fs"), path = require("path"), cp = require("child_process");
const LOG = path.join(__dirname, "search-log.json");
const log = JSON.parse(fs.readFileSync(LOG, "utf8"));
const run = { date: new Date().toISOString().slice(0, 10), source: "Europe PMC REST search, title and abstract (OPEN_ACCESS:y)", queries: [] };
for (const q of process.argv.slice(2)) {
  const query = `(${q}) AND OPEN_ACCESS:y`;
  const j = JSON.parse(cp.execFileSync("curl", ["-s", "-m", "40", "https://www.ebi.ac.uk/europepmc/webservices/rest/search?format=json&resultType=lite&pageSize=30&query=" + encodeURIComponent(query)], { encoding: "utf8" }));
  const top = (j.resultList.result || []).map(r => ({ pmcid: r.pmcid, doi: r.doi, year: r.pubYear, title: r.title, journal: r.journalTitle }));
  run.queries.push({ query, hits: j.hitCount, top });
  console.log("## " + q + " -> " + j.hitCount); top.forEach(r => console.log("  ", r.pmcid, r.year, (r.title || "").slice(0, 130)));
}
log.runs.push(run); fs.writeFileSync(LOG, JSON.stringify(log, null, 1) + "\n");
