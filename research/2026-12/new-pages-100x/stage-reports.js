#!/usr/bin/env node
// The newest pages, 100x (briefs/new-pages-100x-prompt.md), Phase 2c: the report pages (a-livable-future,
// heat-risk-assessment, heat-health-risks, cooling-investment-india, heat-economic-risk, rising-heat-rising-risk) already
// read the reports themselves. What this batch adds: the IMF moved both working papers' full texts to new addresses
// (the addresses first staged now answer "not found"), so the lines held on /heat-economic-risk/ until the full text
// opened are staged again at the papers' current addresses, read on 6 December 2026. In tools/heat-reports-text.js the new
// ids join the same lines' sources (S.imf26, S.imf26f, S.imf24): the words of each line do not change, and a line shows only
// once its own terms are found in one of them. verify-sources.yml with month 2026-12-100x-reports checks them.
//   node research/2026-12/new-pages-100x/stage-reports.js
"use strict";
const fs = require("fs"), path = require("path");
const ROOT = path.join(__dirname, "..", "..", "..");
const BATCH = "2026-12-100x-reports", OUT = path.join(ROOT, "data", "inbox", BATCH);
const TERMS = require("../heat-reports/terms.js"); // the same terms the first batch staged for each paper
const NOTE = "Staged for Phase 2 of the newest pages, 100x: a report's full text at its current address, behind a line on a report page, checked before the site uses it. Not published from the inbox.";

// id: [title, publisher, year, kind, url, doc, page, terms] - doc: primary (the document itself)
const SRC = {
  "nx-imf-2026": ["The Growth Effects of Natural Disasters: Evidence From A Novel Global Dataset Over 1970-2023 (IMF Working Paper 2026/106, full text at its current address)", "International Monetary Fund", 2026, "Working paper", "https://www.imf.org/-/media/files/publications/wp/2026/english/wpiea2026106-source-pdf.pdf", "primary", "/heat-economic-risk/", "imf_2026"],
  "nx-imf-2024": ["Rising Temperature, Nuanced Effects: Evidence from Seasonal and Sectoral Data (IMF Working Paper 2024/202, full text at its current address)", "International Monetary Fund", 2024, "Working paper", "https://www.imf.org/-/media/files/publications/wp/2024/english/wpiea2024202-print-pdf.pdf", "primary", "/heat-economic-risk/", "imf_2024"],
};

const prevF = path.join(OUT, "sources.json");
const prev = fs.existsSync(prevF) ? new Map(JSON.parse(fs.readFileSync(prevF, "utf8")).map(s => [s.id, s])) : new Map();
const out = Object.entries(SRC).map(([id, [title, publisher, year, kind, url, doc, page, key]]) => {
  const expect = [...new Set(TERMS[key] || [])];
  if (!expect.length) throw new Error(`${id}: no terms under ${key} in research/2026-12/heat-reports/terms.js`);
  const r = { type: "source", id, title, publisher, year, kind, doc, page, url, expect, note: NOTE };
  const p = prev.get(id); if (p) ["resolved", "archive"].forEach(k => { if (p[k]) r[k] = p[k]; });
  return r;
});
fs.mkdirSync(OUT, { recursive: true });
fs.writeFileSync(prevF, JSON.stringify(out, null, 1) + "\n");
fs.writeFileSync(path.join(OUT, "README.md"), `# ${BATCH}\n\nThe IMF working papers read on /heat-economic-risk/, staged again at their current addresses (Phase 2 of briefs/new-pages-100x-prompt.md) by research/2026-12/new-pages-100x/stage-reports.js. Run verify-sources.yml with month ${BATCH}. Not published from the inbox.\n`);
console.log(`staged ${out.length} sources in data/inbox/${BATCH}/ (${out.reduce((n, r) => n + r.expect.length, 0)} terms)`);
