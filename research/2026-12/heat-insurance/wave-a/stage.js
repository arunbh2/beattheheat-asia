#!/usr/bin/env node
// Common Shade, heat insurance research wave A (insurers, reinsurers, insurtech, brokers, evaluators): stages the wave's
// sources for checking on GitHub. Writes data/inbox/2026-12-heat-insurance-wave-a/sources.json: one record per source,
// with every term the checker must find, gathered from the claims in records.json beside this script (so a claim can
// never cite a term that is not staged). Refuses a claim that names an unstaged source, a source no claim uses, or a
// claim text with the site's banned words. Keeps the archived copies the checker saved (keyed by url), so a restage
// never undoes its work.
//   node research/2026-12/heat-insurance/wave-a/stage.js   then run verify-sources.yml with 2026-12-heat-insurance-wave-a
"use strict";
const fs = require("fs"), path = require("path");
const ROOT = path.join(__dirname, "..", "..", "..", ".."), B = "2026-12-heat-insurance-wave-a";
const DIR = path.join(ROOT, "data", "inbox", B), OUT = path.join(DIR, "sources.json");
const SOURCES = [
  { id: "hi-a-sr-wcs-case", title: "Protecting women workers in India against extreme heat (case study)", publisher: "Swiss Re", year: 2024, url: "https://www.swissre.com/our-business/public-sector-solutions/case-studies/india-extreme-heat-cover.html", kind: "provider", where: "India" },
  { id: "hi-a-sr-women-workers", title: "Financial solutions for women workers in India", publisher: "Swiss Re", year: 2024, url: "https://www.swissre.com/our-business/public-sector-solutions/insights/financial-solutions-for-women-workers-india.html", kind: "provider", where: "India" },
  { id: "hi-a-sr-structure", title: "A parametric structure for SEWA", publisher: "Swiss Re", year: 2024, url: "https://www.swissre.com/our-business/public-sector-solutions/insights/parametric-structure-for-sewa-in-south-east-asia.html", kind: "provider", where: "India" },
  { id: "hi-a-howden-wcs", title: "Pioneering initiative protects women workers in India during record-breaking heatwave", publisher: "Howden Group Holdings", year: 2024, url: "https://www.howdengroupholdings.com/insights/pioneering-initiative-protects-women-workers-in-india-during-record-breaking-heatwave", kind: "provider", where: "India" },
  { id: "hi-a-rn-celsiuspro", title: "Climate risk insurance for vulnerable women in India's informal sector: CelsiusPro", publisher: "Reinsurance News", year: 2024, url: "https://www.reinsurancene.ws/climate-risk-insurance-for-vulnerable-women-in-indias-informal-sector-celsiuspro/", kind: "news", where: "India (Gujarat)" },
  { id: "hi-a-dte-2026", title: "Can parametric insurance really put a price on extreme heat and protect India's informal workers from its growing economic toll?", publisher: "Down To Earth", year: 2026, url: "https://www.downtoearth.org.in/climate-change/can-parametric-insurance-really-put-a-price-on-extreme-heat-and-protect-indias-informal-workers-from-its-growing-economic-toll", kind: "news", where: "India" },
  { id: "hi-a-vimosewa-report", title: "Parametric Heat and Rainfall Insurance for Informal Women Workers (VimoSEWA)", publisher: "SEWA Cooperative Federation", year: 2025, url: "https://sewafederation.org/wp-content/uploads/2026/03/Research_Parametric-Insurance-by-VimoSEWA.pdf", kind: "report", where: "India (Gujarat)" },
  { id: "hi-a-mht-impact", title: "Impact study of the heat risk insurance pilot, 2024 (CMSR for MHT)", publisher: "Mahila Housing Trust", year: 2026, url: "https://www.mahilahousingtrust.org/wp-content/uploads/2026/09/Impact-Study-CMSR-for-CRI-2024.pdf", kind: "evaluation", where: "India (Ahmedabad, Vadodara, Surat)" },
  { id: "hi-a-homenet-th", title: "HomeNet Thailand runs a pilot extreme heat insurance project for informal economy workers", publisher: "HomeNet International", year: 2026, url: "https://www.homenetinternational.org/homenet-thailand-runs-a-pilot-extreme-heat-insurance-project-for-informal-economy-workers/", kind: "report", where: "Thailand" },
  { id: "hi-a-esewa", title: "eSewa Care Heat Protection Plan", publisher: "eSewa", year: 2025, url: "https://blog.esewa.com.np/esewa-care-heat-protection-plan", kind: "provider", where: "Nepal" },
  { id: "hi-a-jpal-rct", title: "Insuring against extreme heat: a randomised evaluation", publisher: "J-PAL", year: 2026, url: "https://www.povertyactionlab.org/initiative-project/insuring-against-extreme-heat-randomised-evaluation", kind: "evaluation", where: "India" },
  { id: "hi-a-jpal-gig", title: "Take-up and impacts of parametric insurance on labor supply under climate change", publisher: "J-PAL", year: 2026, url: "https://www.povertyactionlab.org/initiative-project/take-and-impacts-parametric-insurance-labor-supply-under-climate-change", kind: "evaluation", where: "India (New Delhi NCR)" },
  { id: "hi-a-cgap-sewa", title: "Confronting the climate and health nexus: lessons from SEWA (case study)", publisher: "CGAP", year: 2026, url: "https://www.cgap.org/sites/default/files/publications/Case%20Study_SEWA_Final.pdf", kind: "evaluation", where: "India" },
  { id: "hi-a-ibisa-ushma", title: "Ushma Kavach: a climate-resilient shield for India's dairy farmers", publisher: "IBISA Network", year: 2024, url: "https://www.ibisa.network/en/blog/ushma-kavach-a-climate-resilient-shield-for-indias-dairy-farmers", kind: "provider", where: "India" },
  { id: "hi-a-descartes-temp", title: "Extreme temperatures (solution page)", publisher: "Descartes Underwriting", year: 2026, url: "https://descartesunderwriting.com/solutions/extreme-temperatures", kind: "provider", where: "Global" },
  { id: "hi-a-celsiuspro-toolkit", title: "Parametric insurance toolkit", publisher: "CelsiusPro", year: 2026, url: "https://www.celsiuspro.com/parametric-insurance-toolkit", kind: "provider", where: "Global" }
];
const R = JSON.parse(fs.readFileSync(path.join(__dirname, "records.json"), "utf8"));
const claims = [];
R.organisations.forEach(o => o.claims.forEach((c, i) => claims.push(Object.assign({ at: `${o.id}#${i}` }, c))));
R.products.forEach(p => p.claims.forEach(c => claims.push(Object.assign({ at: `${p.id}/${c.id}` }, c))));
(R.evidence || []).forEach(e => e.claims.forEach(c => claims.push(Object.assign({ at: `${e.riskfin_id}/${c.id}` }, c))));
const bad = [], terms = {};
const BANNED = /\b(should|must|instant|instantly|no paperwork|guaranteed|eliminates basis risk|proven health)\b|—/i;
claims.forEach(c => {
  if (!SOURCES.find(s => s.id === c.source)) bad.push(`${c.at}: source ${c.source} not staged`);
  if (!c.terms || !c.terms.length) bad.push(`${c.at}: no terms`);
  if (BANNED.test(c.text)) bad.push(`${c.at}: claim text uses a banned word or an em dash`);
  (terms[c.source] = terms[c.source] || new Set());
  (c.terms || []).forEach(t => terms[c.source].add(t));
});
SOURCES.forEach(s => { if (!terms[s.id]) bad.push(`${s.id}: staged but no claim uses it`); });
const ids = claims.filter(c => c.id).map(c => c.id), dup = ids.filter((x, i) => ids.indexOf(x) !== i);
if (dup.length) bad.push(`duplicate claim ids: ${[...new Set(dup)].join(", ")}`);
if (bad.length) { console.error(bad.join("\n")); process.exit(1); }
const prev = fs.existsSync(OUT) ? Object.fromEntries(JSON.parse(fs.readFileSync(OUT, "utf8")).filter(r => r.archive).map(r => [r.url, r.archive])) : {};
const out = SOURCES.map(s => Object.assign({ id: s.id, type: "source", title: s.title, publisher: s.publisher, year: s.year, url: s.url, kind: s.kind, where: s.where, expect: [...terms[s.id]] },
  prev[s.url] ? { archive: prev[s.url] } : {},
  { note: "Staged from heat insurance wave A to check the source holds these terms before any record rests on it. Not published from the inbox." }));
fs.mkdirSync(DIR, { recursive: true });
fs.writeFileSync(OUT, JSON.stringify(out, null, 1) + "\n");
fs.writeFileSync(path.join(DIR, "README.md"), `# Heat insurance, wave A (insurers, reinsurers, insurtech, brokers, evaluators): sources to check

Staged by research/2026-12/heat-insurance/wave-a/stage.js from the claims in
research/2026-12/heat-insurance/wave-a/records.json. Run .github/workflows/verify-sources.yml with
\`${B}\`; it fills link-check.json and _excerpts.json. Nothing here is published; a claim reaches a page only when
every term it cites was found on its source, and a person approves. Provider pages (kind "provider") describe the
provider's own product and are never independent evidence of results.
`);
console.log(`staged ${out.length} sources (${out.reduce((n, s) => n + s.expect.length, 0)} terms, ${claims.length} claims) in data/inbox/${B}/sources.json`);
module.exports = SOURCES;
