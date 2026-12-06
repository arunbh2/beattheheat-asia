#!/usr/bin/env node
// The newest pages, 100x (briefs/new-pages-100x-prompt.md), Phase 2a: the primary texts behind the three Fund lenses
// (/fund/public-finance/, /fund/banks-regulators/, /fund/private-capital/). Where a line rested on a publication page or
// someone else's summary, the document itself is staged here with terms chosen from its own wording, read on 6 December
// 2026; where a regulator's own site shows a robot check to GitHub's runners, its archived copy is staged as a second
// source for the same line. verify-sources.yml with month 2026-12-100x-fund checks them. In tools/fund-lenses-text.js a
// primary-text line names the line it replaces (over:), and replaces it only once its own terms are found.
// PROBE adds wordings that no line rests on, so the run shows whether a document names heat (the leads in
// tools/new-reads.js --leads; the outcome of each is in outcome.json beside this script). A probe is never shown.
//   node research/2026-12/new-pages-100x/stage-fund.js
"use strict";
const fs = require("fs"), path = require("path");
const ROOT = path.join(__dirname, "..", "..", "..");
const BATCH = "2026-12-100x-fund", OUT = path.join(ROOT, "data", "inbox", BATCH);
const T = require("../../../tools/fund-lenses-text.js");
const NOTE = "Staged for Phase 2 of the newest pages, 100x: the primary text behind a line on a /fund/ lens page, or a lead probed for heat, checked before the site uses it. Not published from the inbox.";

// id: [title, publisher, year, kind, url, doc, tier, page] - doc: primary (the document itself), copy (the document
// hosted elsewhere, here the Internet Archive's copy of the regulator's own file); tier: the lens pages' kind of document
// (1 official, 2 multilateral or industry, 3 independent); page: the lens page the document is read on
const ARCH = u => `https://web.archive.org/web/${u}`;
const SRC = {
  "nx-bb-climate-guide-ar": ["Guideline on Climate-related Financial Risk Management (Bangladesh Bank circular, 6 November 2025), archived copy", "Bangladesh Bank (Internet Archive copy)", 2025, "official", ARCH("20251113102529id_/https://www.bb.org.bd/mediaroom/circulars/gbcrd/nov062025sfd01e.pdf"), "copy", 1, "/fund/banks-regulators/"],
  "nx-bb-sfd-ar": ["Sustainable Finance Policy for Banks and Financial Institutions (Bangladesh Bank circular, 22 October 2023), archived copy", "Bangladesh Bank (Internet Archive copy)", 2023, "official", ARCH("20260511174013id_/https://www.bb.org.bd/mediaroom/circulars/gbcrd/oct222023sfd03new.pdf"), "copy", 1, "/fund/banks-regulators/"],
  "nx-bcbs-framework": ["A framework for the voluntary disclosure of climate-related financial risks (13 June 2025)", "Basel Committee on Banking Supervision", 2025, "official", "https://www.bis.org/publications/framework-voluntary-disclosure-climate-related-financial-risks.pdf", "primary", 1, "/fund/banks-regulators/"],
  "nx-irdai-rsso": ["Master Circular on Rural, Social Sector and Motor Third Party Obligations, 2025 (IRDAI/NL/CIR/RSS/85/07/2025)", "Insurance Regulatory and Development Authority of India", 2025, "official", "https://irdai.gov.in/documents/37343/365525/%E0%A4%97%E0%A5%8D%E0%A4%B0%E0%A4%BE%E0%A4%AE%E0%A5%80%E0%A4%A3%2C+%E0%A4%B8%E0%A4%BE%E0%A4%AE%E0%A4%BE%E0%A4%9C%E0%A4%BF%E0%A4%95+%E0%A4%95%E0%A5%8D%E0%A4%B7%E0%A5%87%E0%A4%A4%E0%A5%8D%E0%A4%B0+%E0%A4%94%E0%A4%B0+%E0%A4%AE%E0%A5%8B%E0%A4%9F%E0%A4%B0+%E0%A4%85%E0%A4%A8%E0%A5%8D%E0%A4%AF+%E0%A4%AA%E0%A4%95%E0%A5%8D%E0%A4%B7+%E0%A4%A6%E0%A4%BE%E0%A4%AF%E0%A4%BF%E0%A4%A4%E0%A5%8D%E0%A4%B5%E0%A5%8B%E0%A4%82+%E0%A4%B8%E0%A4%82%E0%A4%AC%E0%A4%82%E0%A4%A7%E0%A5%80+%E0%A4%AE%E0%A4%BE%E0%A4%B8%E0%A5%8D%E0%A4%9F%E0%A4%B0+%E0%A4%AA%E0%A4%B0%E0%A4%BF%E0%A4%AA%E0%A4%A4%E0%A5%8D%E0%A4%B0+_+Master+Circular+on+Rural%2C+Social+Sector+and+Motor+Third+Party+Obligations.pdf/22343683-1b1b-8b6b-55f7-f80317a4cad8?version=1.0&t=1753450439575&download=true", "primary", 1, "/fund/banks-regulators/"],
  "nx-sg-cfhp": ["About the Climate Friendly Households Programme", "National Environment Agency and PUB, Singapore", 2026, "official", "https://www.climate-friendly-households.gov.sg/about/", "primary", 1, "/fund/public-finance/"],
  // probes for the leads: no line rests on them
  "nx-mas-tp-banks": ["Guidelines on Environmental Risk Management (Banks): Transition Planning (March 2026)", "Monetary Authority of Singapore", 2026, "official", "https://www.mas.gov.sg/-/media/mas-media-library/regulation/guidelines/bd/guidelines-on-environmental-risk-management/guidelines-on-environmental-risk-management-banks--transition-planning.pdf", "primary", 1, "/fund/banks-regulators/"],
  "nx-in-budget-pib": ["Press release behind the Union Budget 2026-27 lead on common cooling systems", "Press Information Bureau, Government of India", 2026, "official", "https://www.pib.gov.in/PressReleseDetailm.aspx?PRID=2222931", "primary", 1, "/fund/public-finance/"],
  "nx-id-nap": ["National Adaptation Plan of Indonesia (2025)", "Government of Indonesia (UNFCCC copy)", 2025, "official", "https://unfccc.int/sites/default/files/resource/NAP_Indonesia__2025__.pdf", "primary", 1, "/fund/public-finance/"],
};
const PROBE = {
  "nx-mas-tp-banks": ["Transition Planning", "physical risk", "heat", "temperature"],
  "nx-in-budget-pib": ["Chemical Parks", "cooling", "district cooling"],
  "nx-id-nap": ["National Adaptation Plan", "heatwave", "heat wave", "extreme heat", "heat stress", "temperature"],
  "nx-bcbs-framework": ["heat", "temperature"],
  "nx-irdai-rsso": ["parametric", "weather", "heatwave"],
};

const need = T.termsBySource();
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
fs.writeFileSync(path.join(OUT, "README.md"), `# ${BATCH}\n\nPrimary texts behind the three Fund lenses (Phase 2 of briefs/new-pages-100x-prompt.md), and leads probed for heat, staged by research/2026-12/new-pages-100x/stage-fund.js. Run verify-sources.yml with month ${BATCH}. A primary-text line replaces the earlier line only once its own terms are found. Not published from the inbox.\n`);
console.log(`staged ${out.length} sources in data/inbox/${BATCH}/ (${out.reduce((n, r) => n + r.expect.length, 0)} terms)`);
