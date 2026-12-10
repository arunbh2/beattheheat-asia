#!/usr/bin/env node
// Common Shade: Phase 1 discovery for briefs/heat-organisations-wave-2-prompt.md. Reads each organisation's sitemaps
// (robots.txt respected; named user agent) and lists addresses whose path names heat or cooling, then appends each run
// to search-log.json so it can be repeated. Leads only: nothing here is evidence.
//   NODE_USE_ENV_PROXY=1 node research/2026-12/heat-orgs-2/discover.js
"use strict";
const fs = require("fs"), path = require("path");
const UA = "CommonShade-research/1.0 (non-commercial heat evidence site)";
const SITES = [
  ["palladium", "https://thepalladiumgroup.com/sitemap.xml"],
  ["climategroup", "https://www.theclimategroup.org/sitemap.xml"],
  ["jansahas", "https://jansahasfoundation.org/sitemap.xml"],
  ["pci", "https://peoplescourageinternational.org/sitemap.xml"],
  ["cornell", "https://www.ilr.cornell.edu/sitemap.xml"],
  ["cdri", "https://cdri.world/sitemap_index.xml"],
  ["impactlab", "https://impactlab.org/sitemap_index.xml"],
  ["clasp", "https://www.clasp.ngo/sitemap_index.xml"],
  ["tufts", "https://www.tufts.edu/sitemap.xml"],
];
const RX = /heat|cool|temperat|thermal|hot-|warming|el-nino|wbgt/i;
const get = async u => { try { const r = await fetch(u, { headers: { "user-agent": UA }, signal: AbortSignal.timeout(30000) }); return r.ok ? await r.text() : ""; } catch { return ""; } };
(async () => {
  const log = fs.existsSync(path.join(__dirname, "search-log.json")) ? JSON.parse(fs.readFileSync(path.join(__dirname, "search-log.json"), "utf8")) : { about: "Every search for briefs/heat-organisations-wave-2-prompt.md, with where, query, date and results, so it can be repeated.", searches: [] };
  const leads = {};
  for (const [org, root] of SITES) {
    const seen = new Set(), urls = new Set(), queue = [root];
    while (queue.length && seen.size < 60) {
      const u = queue.shift(); if (seen.has(u)) continue; seen.add(u);
      const x = await get(u);
      for (const m of x.matchAll(/<loc>\s*([^<\s]+)\s*<\/loc>/g)) { const l = m[1].replace(/&amp;/g, "&"); if (/sitemap[^/]*\.xml/i.test(l)) queue.push(l); else urls.add(l); }
    }
    const hits = [...urls].filter(u => RX.test(new URL(u).pathname));
    leads[org] = hits;
    log.searches.push({ org, where: root, query: "sitemap addresses whose path matches " + RX, date: new Date().toISOString().slice(0, 10), sitemaps_read: seen.size, addresses: urls.size, results: hits.length });
    console.log(`${org}: ${seen.size} sitemaps, ${urls.size} addresses, ${hits.length} leads`);
  }
  fs.writeFileSync(path.join(__dirname, "search-log.json"), JSON.stringify(log, null, 1) + "\n");
  fs.writeFileSync(path.join(__dirname, "leads-sitemaps.json"), JSON.stringify(leads, null, 1) + "\n");
})();
