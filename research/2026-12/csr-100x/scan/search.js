#!/usr/bin/env node
// Company giving and heat, 100x, Phase D: a logged, targeted evidence scan (not a systematic review) for studies of
// company-funded (CSR, corporate philanthropy, employer) heat protection in the seven covered countries.
// Europe PMC (full index, relevance order, first 25) and Crossref (title and abstract match, first 25) for each query.
// Writes search-log.json (query, date, hit count, records returned with title, year, DOI or id) in this folder;
// screen.json beside it holds a person's screening decisions. Nothing here reaches a page: a study reaches
// /understand/csr/ only once staged in a batch, checked by verify-sources.yml and cited in tools/csr-text.js.
//   node research/2026-12/csr-100x/scan/search.js
"use strict";
const fs = require("fs"), path = require("path");
const UA = "CommonShade-research/1.0 (non-commercial heat evidence site)";
const GEO = `(India OR Bangladesh OR Nepal OR "Sri Lanka" OR Indonesia OR Thailand OR Philippines OR "South Asia" OR "Southeast Asia")`;
const HEAT = `(heat OR heatwave OR "heat wave" OR "extreme heat" OR "heat stress" OR "high temperature")`;
const Q = [
  ["csr-heat", `("corporate social responsibility" OR CSR) AND ${HEAT} AND ${GEO}`],
  ["csr-climate-adapt", `("corporate social responsibility" OR CSR) AND ("climate adaptation" OR "climate resilience" OR "disaster risk") AND ${GEO}`],
  ["csr-water-health", `("corporate social responsibility" OR CSR) AND ("drinking water" OR "public health" OR "health camp") AND ${GEO}`],
  ["csr-mandate-india", `("mandatory CSR" OR "section 135" OR "Companies Act 2013") AND (spending OR expenditure) AND India`],
  ["philanthropy-heat", `("corporate philanthropy" OR "private sector" OR employer*) AND ("heat action plan" OR "cool roof" OR "heat stress") AND ${GEO}`],
  ["workplace-heat-employer", `employer* AND "heat stress" AND (intervention OR programme OR program) AND ${GEO}`]
];
const CR = [
  ["cr-csr-heat", "corporate social responsibility heat India Bangladesh Indonesia Thailand Philippines Nepal Sri Lanka"],
  ["cr-csr-climate-adapt", "corporate social responsibility climate adaptation South Asia Southeast Asia"],
  ["cr-csr-mandate", "mandatory corporate social responsibility India spending section 135"]
];
const get = async u => { for (let i = 0; i < 3; i++) { try { const r = await fetch(u, { signal: AbortSignal.timeout(30000), headers: { "User-Agent": UA } }); if (r.ok) return r.json(); } catch {} await new Promise(r => setTimeout(r, 1500 * (i + 1))); } return null; };
(async () => {
  const date = new Date().toISOString().slice(0, 10), log = { about: "Targeted evidence scan for company-funded heat protection in the seven covered countries. Not a systematic review: two indexes, fixed queries, first 25 records each, relevance order.", date, searches: [] };
  for (const [id, q] of Q) {
    const j = await get(`https://www.ebi.ac.uk/europepmc/webservices/rest/search?query=${encodeURIComponent(q)}&format=json&pageSize=25&resultType=lite`);
    log.searches.push({ id, index: "Europe PMC", query: q, filters: "relevance, first 25", hits: j ? j.hitCount : null, ok: !!j,
      records: j ? j.resultList.result.map(r => ({ id: r.pmid ? "PMID:" + r.pmid : r.id, doi: r.doi || null, title: r.title, year: r.pubYear, journal: r.journalTitle || r.bookOrReportDetails?.publisher || null })) : [] });
  }
  for (const [id, q] of CR) {
    const j = await get(`https://api.crossref.org/works?query.bibliographic=${encodeURIComponent(q)}&rows=25&select=DOI,title,issued,container-title,type`);
    log.searches.push({ id, index: "Crossref", query: q, filters: "query.bibliographic, first 25", hits: j ? j.message["total-results"] : null, ok: !!j,
      records: j ? j.message.items.map(r => ({ id: "DOI:" + r.DOI, doi: r.DOI, title: (r.title || [""])[0], year: r.issued?.["date-parts"]?.[0]?.[0] || null, journal: (r["container-title"] || [null])[0], type: r.type })) : [] });
  }
  fs.writeFileSync(path.join(__dirname, "search-log.json"), JSON.stringify(log, null, 1) + "\n");
  for (const s of log.searches) console.log(`${s.id} (${s.index}): ${s.hits} hits, ${s.records.length} read`);
})();
