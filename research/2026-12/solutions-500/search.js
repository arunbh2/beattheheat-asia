#!/usr/bin/env node
// Phase 5.25 (sx500) discovery: runs a logged query against Europe PMC (or OpenAlex) and records the leads.
// Logged (committed, publication-safe): the query, repository, language, date, hits, how many were screened, and each
// lead's bibliographic identifiers (title, year, journal, DOI, PMID/PMCID). Not committed: abstracts, which are cached
// in .cache/ only so the reviewer can read them; they are fetched again from the catalogue when the cache is gone.
// Usage: node search.js <domain> "<query>" [--lang en] [--n 25] [--src epmc|openalex]
//        node search.js --show <domain> [--new]     print the cached leads of a domain with abstracts, to screen
"use strict";
const fs = require("fs"), path = require("path"), crypto = require("crypto");
const D = __dirname, LOG = path.join(D, "search-log.json"), LEADS = path.join(D, "leads.json"), CACHE = path.join(D, ".cache");
fs.mkdirSync(CACHE, { recursive: true });
const rd = (f, d) => fs.existsSync(f) ? JSON.parse(fs.readFileSync(f, "utf8")) : d;
const args = process.argv.slice(2), opt = k => { const i = args.indexOf("--" + k); return i > -1 ? args[i + 1] : null; };
const fp = s => crypto.createHash("sha1").update(s).digest("hex").slice(0, 12);
async function get(u) { for (let i = 0; i < 4; i++) { try { const r = await fetch(u, { headers: { "User-Agent": "CommonShade-evidence-scan/1.0" } }); if (r.ok) return r.json(); } catch (e) {} await new Promise(r => setTimeout(r, 1500 * (i + 1))); } throw new Error("fetch failed " + u); }
const leadId = x => x.doi ? "doi:" + x.doi.toLowerCase() : x.pmid ? "pmid:" + x.pmid : x.pmcid ? "pmc:" + x.pmcid : "oa:" + x.oa;
async function epmc(q, n) {
  const j = await get(`https://www.ebi.ac.uk/europepmc/webservices/rest/search?query=${encodeURIComponent(q)}&resultType=core&format=json&pageSize=${n}`);
  return { hits: j.hitCount, rows: (j.resultList.result || []).map(x => ({ title: (x.title || "").replace(/<[^>]+>/g, ""), year: +x.pubYear || null, journal: x.journalInfo && x.journalInfo.journal ? x.journalInfo.journal.title : (x.bookOrReportDetails && x.bookOrReportDetails.publisher) || "", doi: x.doi || "", pmid: x.pmid || "", pmcid: x.pmcid || "", src: x.source, lang: x.language || "", abstract: (x.abstractText || "").replace(/<[^>]+>/g, " ").replace(/\s+/g, " ").trim() })) };
}
async function openalex(q, n) {
  const j = await get(`https://api.openalex.org/works?search=${encodeURIComponent(q)}&per-page=${n}`);
  const ab = inv => { if (!inv) return ""; const w = []; Object.entries(inv).forEach(([k, v]) => v.forEach(i => w[i] = k)); return w.join(" "); };
  return { hits: j.meta.count, rows: j.results.map(x => ({ title: x.title || "", year: x.publication_year, journal: x.primary_location && x.primary_location.source ? x.primary_location.source.display_name : "", doi: (x.doi || "").replace("https://doi.org/", ""), pmid: ((x.ids || {}).pmid || "").replace(/\D/g, ""), pmcid: ((x.ids || {}).pmcid || "").replace(/.*\//, ""), oa: x.id.replace(/.*\//, ""), src: "OA", lang: x.language || "", abstract: ab(x.abstract_inverted_index) })) };
}
(async () => {
  const leads = rd(LEADS, {}), log = rd(LOG, []);
  if (args[0] === "--show") {
    const dom = args[1], onlyNew = args.includes("--new");
    Object.entries(leads).filter(([, l]) => l.domains.includes(dom) && (!onlyNew || !l.screen)).forEach(([id, l]) => {
      const c = rd(path.join(CACHE, fp(id) + ".json"), {});
      console.log(`\n## ${id} | ${l.year} | ${l.journal}\n${l.title}\n${(c.abstract || "(no abstract cached)").slice(0, +(opt("chars") || 1400))}`);
    });
    return;
  }
  const [dom, q] = args, n = +(opt("n") || 25), src = opt("src") || "epmc", lang = opt("lang") || "en";
  if (!dom || !q) { console.error('usage: node search.js <domain> "<query>"'); process.exit(2); }
  const r = src === "openalex" ? await openalex(q, n) : await epmc(q, n);
  let fresh = 0;
  r.rows.forEach(x => { const id = leadId(x); if (!leads[id]) { fresh++; leads[id] = { title: x.title, year: x.year, journal: x.journal, doi: x.doi, pmid: x.pmid, pmcid: x.pmcid, src: x.src, lang: x.lang, domains: [], queries: [] }; }
    const l = leads[id]; if (!l.domains.includes(dom)) l.domains.push(dom); l.queries.push(log.length);
    fs.writeFileSync(path.join(CACHE, fp(id) + ".json"), JSON.stringify({ id, abstract: x.abstract }));
  });
  log.push({ n: log.length, date: new Date().toISOString().slice(0, 10), domain: dom, repository: src === "openalex" ? "OpenAlex" : "Europe PMC", language: lang, query: q, hits: r.hits, screened: r.rows.length, new_leads: fresh });
  fs.writeFileSync(LEADS, JSON.stringify(leads, null, 1) + "\n"); fs.writeFileSync(LOG, JSON.stringify(log, null, 1) + "\n");
  console.log(`q${log.length - 1} [${dom}] hits ${r.hits}, screened ${r.rows.length}, new ${fresh}`);
  r.rows.forEach(x => console.log(`- ${leadId(x)} | ${x.year} | ${x.title.slice(0, 140)}`));
})();
