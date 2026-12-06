#!/usr/bin/env node
// The newest pages, 100x (briefs/new-pages-100x-prompt.md), Phase 2b: the primary texts behind the system lenses
// (/understand/cooling-trap/, /understand/food-and-agriculture/) and a lead on /heat-and-security/. Where a line rested on
// a publication page, a news post or someone else's summary, the document itself is staged here with terms chosen from
// its own wording, read on 6 December 2026. verify-sources.yml with month 2026-12-100x-systems checks them. In
// tools/system-lenses-text.js a primary-text line names the line it replaces (over:), and replaces it only once its own
// terms are found; until then the earlier line stays. The poultry study's publisher refuses GitHub's runners, so its
// abstract is read from the record the journal registered with Crossref (a copy of the abstract, named as such).
// PROBE adds wordings that no line rests on, so the run shows whether a document names heat (the leads in
// tools/new-reads.js --leads; the outcome of each is in outcome.json beside this script). A probe is never shown.
//   node research/2026-12/new-pages-100x/stage-systems.js
"use strict";
const fs = require("fs"), path = require("path");
const ROOT = path.join(__dirname, "..", "..", "..");
const BATCH = "2026-12-100x-systems", OUT = path.join(ROOT, "data", "inbox", BATCH);
const T = require("../../../tools/system-lenses-text.js");
const NOTE = "Staged for Phase 2 of the newest pages, 100x: the primary text behind a line on a system lens or /heat-and-security/, or a lead probed for heat, checked before the site uses it. Not published from the inbox.";

// id: [title, publisher, year, kind, url, doc, tier, page] - doc: primary (the document itself), copy (the document or its
// abstract hosted elsewhere); tier: the lens pages' kind of document (1 official, 2 multilateral or industry, 3
// independent); page: the page the document is read on
const SRC = {
  "nx-iied-too-hot": ["Too hot to work, too poor to rest: quantifying the cost of heat-related loss and damage for India's informal workers (report)", "International Institute for Environment and Development (IIED)", 2026, "independent", "https://www.iied.org/sites/default/files/pdfs/2026-07/22750iied.pdf", "primary", 3, "/understand/food-and-agriculture/"],
  "nx-iecc-ac-paper": ["Beating the heat: how air conditioner efficiency standards help India avert power shortages and cut consumer bills (working paper, May 2026)", "India Energy and Climate Center, UC Berkeley", 2026, "independent", "https://iecc.gspp.berkeley.edu/wp-content/uploads/2026/05/IECC-Beating-the-Heat-AC-Efficiency-Report-May26.pdf", "primary", 3, "/understand/cooling-trap/"],
  "nx-nsu-poultry-abstract": ["Saving the Poultry Industry in Bangladesh: Appropriate Technology for Controlling the Ambient Temperature of Poultry Sheds with Corrugated-Iron Roof by Paint Coating (abstract as registered with Crossref)", "Journal of Development and Social Engineering, via Crossref", 2023, "independent", "https://api.crossref.org/works/10.3126/jdse.v9i01.70609", "copy", 3, "/understand/food-and-agriculture/"],
  // a probe for a lead: no line rests on it
  "nx-au-senate-cra": ["Senate Environment and Communications References Committee: report on the climate risk assessment", "Parliament of Australia", 2025, "official", "https://www.aph.gov.au/Parliamentary_Business/Committees/Senate/Environment_and_Communications/CRA48P/Report", "primary", 1, "/heat-and-security/"],
};
const PROBE = {
  "nx-au-senate-cra": ["Climate Risk Assessment", "heat", "heatwave", "extreme heat"],
  "nx-iied-too-hot": ["Agra, Ajmer and Delhi"],
};

const need = T.termsBySource(true);
const missing = Object.keys(need).filter(s => s.startsWith("nx-") && !SRC[s]);
if (missing.length) throw new Error(`lines cite nx- sources not staged here: ${missing.join(", ")}`);
const prevF = path.join(OUT, "sources.json");
const prev = fs.existsSync(prevF) ? new Map(JSON.parse(fs.readFileSync(prevF, "utf8")).map(s => [s.id, s])) : new Map();
const out = Object.entries(SRC).map(([id, [title, publisher, year, kind, url, doc, tier, page]]) => {
  const expect = [...new Set([...(need[id] || []), ...(PROBE[id] || [])])];
  const r = { type: "source", id, title, publisher, year, kind, doc, tier, page, url, expect, note: NOTE };
  const p = prev.get(id); if (p) ["resolved", "archive"].forEach(k => { if (p[k]) r[k] = p[k]; });
  return r;
});
fs.mkdirSync(OUT, { recursive: true });
fs.writeFileSync(prevF, JSON.stringify(out, null, 1) + "\n");
fs.writeFileSync(path.join(OUT, "README.md"), `# ${BATCH}\n\nPrimary texts behind the system lenses and /heat-and-security/ (Phase 2 of briefs/new-pages-100x-prompt.md), and a lead probed for heat, staged by research/2026-12/new-pages-100x/stage-systems.js. Run verify-sources.yml with month ${BATCH}. A primary-text line replaces the earlier line only once its own terms are found. Not published from the inbox.\n`);
console.log(`staged ${out.length} sources in data/inbox/${BATCH}/ (${out.reduce((n, r) => n + r.expect.length, 0)} terms)`);
