// Common Shade, Living Knowledge: search platforms added on the owner's request (28 November 2026), shared by search.js
// (the monthly refresh) and the wave searches (research/2026-11/living-knowledge-v2/wave*/search.js).
//   PMC (pmc.ncbi.nlm.nih.gov): NCBI E-utilities esearch and esummary on db=pmc, open-access subset only, so every hit can
//     be read in full and checked through Europe PMC's fullTextXML (PMC pages themselves can show a CAPTCHA to the checker).
//   Frontiers (frontiersin.org): Frontiers has no public search API, so its articles are searched through Crossref by its
//     DOI prefix 10.3389; each DOI resolves to the article on frontiersin.org. All Frontiers articles are open access.
// Each function returns { platform, query, filters, hits, error, first[] }, the shape search-log.json records. Leads only.
"use strict";
const cp = require("child_process");
const UA = "CommonShadeResearch/1.0 (+https://beattheheat.asia/for-ai/)";
const get = url => { for (let i = 0; i < 3; i++) { try { return JSON.parse(cp.execFileSync("curl", ["-s", "-m", "40", "-A", UA, url], { maxBuffer: 5e7 }).toString()); } catch (e) { cp.execSync(`sleep ${2 * (i + 1)}`); } } return null; };
const E = "https://eutils.ncbi.nlm.nih.gov/entrez/eutils";

function pmc(term, since, n = 20) {
  const today = new Date().toISOString().slice(0, 10).replace(/-/g, "/");
  const full = `(${term}) AND "open access"[filter]`;
  const dates = since ? `&datetype=pdat&mindate=${since.replace(/-/g, "/")}&maxdate=${today}` : "";
  const s = get(`${E}/esearch.fcgi?db=pmc&retmode=json&sort=relevance&retmax=${n}&term=${encodeURIComponent(full)}${dates}`);
  const ids = s && s.esearchresult ? s.esearchresult.idlist : [];
  let first = [];
  if (ids.length) {
    cp.execSync("sleep 0.4"); // NCBI asks for no more than three requests a second without a key
    const d = get(`${E}/esummary.fcgi?db=pmc&retmode=json&id=${ids.join(",")}`);
    first = d && d.result ? ids.map(id => d.result[id]).filter(Boolean).map(r => { const a = Object.fromEntries((r.articleids || []).map(x => [x.idtype, x.value]));
      return { pmcid: a.pmcid ? (a.pmcid.startsWith("PMC") ? a.pmcid : "PMC" + a.pmcid) : "PMC" + r.uid, doi: a.doi || null, title: r.title, year: (r.pubdate || "").slice(0, 4), journal: r.fulljournalname || r.source || null, oa: true }; }) : [];
  }
  return { platform: "PMC (NCBI E-utilities, db=pmc, open access subset)", query: full, filters: since ? `publication date from ${since}` : "none (all years)",
    hits: s && s.esearchresult ? Number(s.esearchresult.count) : null, error: s && s.esearchresult ? null : "no response", first };
}

function frontiers(query, since, n = 10) {
  const f = since ? `&filter=from-pub-date:${since}` : "";
  const c = get(`https://api.crossref.org/prefixes/10.3389/works?query.bibliographic=${encodeURIComponent(query)}&rows=${n}&select=DOI,title,issued,container-title${f}`);
  return { platform: "Frontiers (frontiersin.org, through Crossref DOI prefix 10.3389; all open access)", query, filters: since ? `from-pub-date ${since}` : "none",
    hits: c ? c.message["total-results"] : null, error: c ? null : "no response",
    first: c ? c.message.items.map(r => ({ doi: r.DOI, url: `https://doi.org/${r.DOI}`, title: (r.title || [""])[0], year: ((r.issued || {})["date-parts"] || [[null]])[0][0], journal: (r["container-title"] || [""])[0], oa: true })) : [] };
}

// Europe PMC syntax (TITLE:x, ABSTRACT:x, FIRST_PDATE) to an Entrez term. Entrez does not carry a field tag across a
// bracketed group, so each word or phrase inside a title-or-abstract group gets its own [tiab]; the rest carries over.
const tagAll = x => x.replace(/"[^"]*"|[A-Za-z][\w*-]*/g, w => /^(AND|OR|NOT)$/.test(w) ? w : `${w}[tiab]`);
const toEntrez = q => q.replace(/\(TITLE:(\([^()]*\)|"[^"]*"|\S+) OR ABSTRACT:\1\)/g, (m, x) => tagAll(x)).replace(/ AND FIRST_PDATE:\[[^\]]*\]/g, "");
module.exports = { pmc, frontiers, toEntrez };
