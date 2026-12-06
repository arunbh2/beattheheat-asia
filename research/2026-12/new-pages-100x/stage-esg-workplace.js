#!/usr/bin/env node
// The newest pages, 100x (briefs/new-pages-100x-prompt.md), Phase 1: the primary texts behind /understand/corporate-esg/
// and /act/workplace-heat-law/. Where a line rested on a summary (a law firm, a consultancy, a news report or a
// publication page), the document itself is staged here with terms chosen from its own wording, read on 6 December 2026;
// new country rows (Cambodia, Myanmar, Nepal, Sri Lanka) are staged the same way. verify-sources.yml with month
// 2026-12-100x-esg-workplace checks them. In tools/esg-workplace-text.js a primary-text line names the summary's line it
// replaces (over:), and replaces it only once its own terms are found; until then the earlier line stays.
// PROBE adds other wordings where the text could not be read here (India's notification and press release), so the run
// shows which wording the source uses; a probe is never shown unless a line names it.
//   node research/2026-12/new-pages-100x/stage-esg-workplace.js
"use strict";
const fs = require("fs"), path = require("path");
const ROOT = path.join(__dirname, "..", "..", "..");
const BATCH = "2026-12-100x-esg-workplace", OUT = path.join(ROOT, "data", "inbox", BATCH);
const T = require("../../../tools/esg-workplace-text.js");
const NOTE = "Staged for Phase 1 of the newest pages, 100x: the primary text behind a line on /understand/corporate-esg/ or /act/workplace-heat-law/, or a new country row, checked before the site uses it. Not published from the inbox.";

// id: [title, publisher, year, kind, url, doc] - doc is the kind of document: primary (the law, regulation, report or
// official notice itself), copy (the primary text hosted by someone else), guide (an official programme's guide to the
// law), summary (someone else's account of it)
const SRC = {
  "nx-eu-2026-470": ["Directive (EU) 2026/470 amending Directives 2006/43/EC, 2013/34/EU, (EU) 2022/2464 and (EU) 2024/1760 (Omnibus I), text as signed (PE-CONS 66/2/25 REV 2)", "European Parliament and Council of the European Union", 2026, "official", "https://data.consilium.europa.eu/doc/document/PE-66-2025-REV-2/en/pdf", "primary"],
  "nx-eu-2026-470-oj": ["Directive (EU) 2026/470 (Official Journal)", "European Union", 2026, "official", "https://eur-lex.europa.eu/eli/dir/2026/470/oj", "primary"],
  "nx-nyu-report": ["Too Hot to Ignore: Extreme Heat in Garment Supply Chains (full report)", "NYU Stern Center for Business and Human Rights", 2026, "independent", "https://bhr.stern.nyu.edu/wp-content/uploads/2026/06/NYU-CBHR-Extreme-Heat-in-Garment-Suppy-Chains_FINAL-UPDATED-June-9.pdf", "primary"],
  "nx-my-a1648": ["Occupational Safety and Health (Amendment) Act 2022 (Act A1648)", "Parliament of Malaysia (copy hosted by Universiti Malaya)", 2022, "official", "https://dentistry.um.edu.my/FOD/PICTURE/JKKP/MANUAL%20KESELAMATAN%20KESIHATAN%20PEKERJA%20DAN%20ALAM%20SEKITAR/Occupational%20Safety%20and%20Health%20Act%20(Amendment)%202022.pdf", "copy"],
  "nx-my-pub128": ["P.U. (B) 128: Occupational Safety and Health (Amendment) Act 2022, appointment of date of coming into operation", "Federal Government Gazette, Malaysia (DOSH copy)", 2024, "official", "https://dosh.gov.my/wp-content/uploads/2024/10/Pemberitahuan-Tarikh-Kuat-Kuasa-Akta-A1648-PUB-128-2024.pdf", "primary"],
  "nx-ilo-gig-872": ["Gig Workers Act 2025 (Act 872), in the ILO database of platform work legislation", "International Labour Organization", 2026, "multilateral", "https://digitallabour.ilo.org/legislation/gig-workers-act-2025", "copy"],
  "nx-th-measure": ["Thailand amends requirements on heat, noise and lighting measurement", "Enviliance ASIA", 2022, "independent", "https://enviliance.com/regions/southeast-asia/th/report_5312", "summary"],
  "nx-th-2559": ["Thailand: occupational safety and health, heat", "Enviliance ASIA", 2026, "independent", "https://enviliance.com/regions/southeast-asia/th/th-osh/th-osh-heat", "summary"],
  "nx-kh-bw-guide": ["Guide to the Cambodian Labour Law for the Garment Industry", "Better Work (ILO and IFC)", 2019, "multilateral", "https://www.betterwork.org/wp-content/uploads/Cambodian-Labour-Law-Guide2019.pdf", "guide"],
  "nx-mm-osh": ["The Occupational Safety and Health Law (Pyidaungsu Hluttaw Law No. 8, 2019), English translation", "Pyidaungsu Hluttaw, Myanmar (copy hosted by QHRM)", 2019, "official", "https://qhrm.io/Myanmar-Labour-Law/14.The-Occupational%20-Safety-and-Health-Law-English.pdf", "copy"],
  "nx-np-labour": ["The Labour Act, 2017 (2074)", "Nepal Law Commission (FAOLEX copy)", 2017, "official", "https://faolex.fao.org/docs/pdf/NEP225978.pdf", "copy"],
  "nx-lk-factories": ["Factories Ordinance (Labour Code of Sri Lanka)", "Department of Labour, Sri Lanka", 1942, "official", "https://labourdept.gov.lk/downloads/labour_code/42.pdf", "primary"],
  "nx-in-pib": ["Government of India announces implementation of four Labour Codes", "Press Information Bureau, Ministry of Labour and Employment, India", 2025, "official", "https://www.pib.gov.in/PressReleasePage.aspx?PRID=2192463", "primary"],
  "nx-in-pib-copy": ["Government of India announces implementation of four Labour Codes (ministry copy)", "Ministry of Labour and Employment, India", 2025, "official", "https://labour.gov.in/sites/default/files/pib2192463.pdf", "primary"],
  "nx-in-osh-noti": ["S.O. 5321(E): commencement of the Occupational Safety, Health and Working Conditions Code, 2020", "Ministry of Labour and Employment, India (Gazette of India)", 2025, "official", "https://labour.gov.in/sites/default/files/e-noti-osh-1.pdf", "primary"],
};
const PROBE = {
  "nx-in-pib": ["21 NOV 2025", "21st November 2025", "21 November, 2025", "Labour Codes", "Occupational Safety, Health and Working Conditions Code, 2020", "Occupational Safety, Health & Working Conditions Code"],
  "nx-in-pib-copy": ["21 NOV 2025", "21st November 2025", "21 November, 2025", "Labour Codes", "Occupational Safety, Health and Working Conditions Code, 2020", "Occupational Safety, Health & Working Conditions Code"],
  "nx-in-osh-noti": ["21st day of November, 2025", "21st November, 2025", "5321", "Occupational Safety, Health and Working Conditions Code, 2020", "21 November 2025"],
  "nx-eu-2026-470": ["heat", "chain of activities"],
  "nx-eu-2026-470-oj": ["2026/470", "26 July 2029"],
  "nx-ilo-gig-872": ["heat", "Gig Workers Act 2025"],
  "nx-mm-osh": ["heat", "Pyidaungsu Hluttaw Law No. 8"],
  "nx-np-labour": ["heat", "temperature", "Labour Act, 2017"],
  "nx-lk-factories": ["Temperature", "Ventilation"],
};

const need = T.termsBySource();
const missing = Object.keys(need).filter(s => s.startsWith("nx-") && !SRC[s]);
if (missing.length) throw new Error(`lines cite nx- sources not staged here: ${missing.join(", ")}`);
const prevF = path.join(OUT, "sources.json");
const prev = fs.existsSync(prevF) ? new Map(JSON.parse(fs.readFileSync(prevF, "utf8")).map(s => [s.id, s])) : new Map();
const out = Object.entries(SRC).map(([id, [title, publisher, year, kind, url, doc]]) => {
  const expect = [...new Set([...(need[id] || []), ...(PROBE[id] || [])])];
  const r = { type: "source", id, title, publisher, year, kind, doc, url, expect, note: NOTE };
  const p = prev.get(id); if (p) ["resolved", "archive"].forEach(k => { if (p[k]) r[k] = p[k]; });
  return r;
});
fs.mkdirSync(OUT, { recursive: true });
fs.writeFileSync(prevF, JSON.stringify(out, null, 1) + "\n");
fs.writeFileSync(path.join(OUT, "README.md"), `# ${BATCH}\n\nPrimary texts behind /understand/corporate-esg/ and /act/workplace-heat-law/ (Phase 1 of briefs/new-pages-100x-prompt.md), staged by research/2026-12/new-pages-100x/stage-esg-workplace.js. Run verify-sources.yml with month ${BATCH}. A primary-text line replaces the summary's line only once its own terms are found. Not published from the inbox.\n`);
console.log(`staged ${out.length} sources in data/inbox/${BATCH}/ (${out.reduce((n, r) => n + r.expect.length, 0)} terms)`);
