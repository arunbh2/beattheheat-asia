// Common Shade Phase 6.0A.1: stages India's Climate Finance Taxonomy framework (December 2026), its press release, the
// superseded May 2025 draft and its press communique, NIC-2025 and ISIC Rev. 5 in data/inbox/2026-12-india-cft/
// (month: 2026-12-india-cft for verify-sources.yml). The framework's terms are the anchors of every provision in
// provisions.js, so a provision is usable only once its own words were found. The classification terms are the
// official titles of the codes economic-activities.js read from the official files, so a code is usable only once its
// title was found in the official document. Nothing is typed from memory.
// Rerun: node research/2026-12/india-cft/stage.js (after economic-activities.js)
"use strict";
const fs = require("fs"), path = require("path");
const ROOT = path.join(__dirname, "..", "..", "..");
const OUT = path.join(ROOT, "data", "inbox", "2026-12-india-cft");
const { PROVISIONS, FW, PIB, DRAFT } = require("./provisions.js");
const EA = JSON.parse(fs.readFileSync(path.join(ROOT, "data", "taxonomy", "economic-activities", "classifications.json"), "utf8"));
const S = (id, title, publisher, year, kind, family, url, expect, note) => ({ type: "source", id, title, publisher, year, kind, family, url, expect: [...new Set(expect)], note });
const anchors = src => PROVISIONS.filter(p => p.sourceId === src).map(p => p.anchor);
// A long subclass title is checked by its first eight words: enough to identify it, short enough to survive line breaks.
const head = t => t.split(/\s+/).slice(0, 8).join(" ").replace(/[,;:]$/, "");
const titles = sys => EA.entries.filter(e => e.system === sys).map(e => head(e.title));

const SOURCES = [
  S(FW, "India's Climate Finance Taxonomy: Framework", "Department of Economic Affairs, Ministry of Finance, Government of India (via PIB)", 2026, "Government framework (PDF)", "framework",
    "https://static.pib.gov.in/WriteReadData/specificdocs/documents/2026/dec/doc_10793_20261217_20030301.pdf",
    ["Climate Finance Taxonomy", ...anchors(FW)],
    "The released framework, 17 December 2026. Each term is the anchor of one provision in research/2026-12/india-cft/provisions.js."),
  S(PIB, "Release of the framework of India's Climate Finance Taxonomy (press release PRID 2351143)", "Press Information Bureau, Ministry of Finance", 2026, "Press release (web page)", "framework",
    "https://www.pib.gov.in/PressReleasePage.aspx?PRID=2351143&lang=2&reg=3",
    ["Adaptation First approach", "voluntary and evolving guide", "Climate Finance Taxonomy represents an important step", ...anchors(PIB)],
    "The government's announcement of the release. Used for the release date and the government's own summary, never as the framework text."),
  S(DRAFT, "Draft Framework of India's Climate Finance Taxonomy (May 2025)", "Department of Economic Affairs, Ministry of Finance (via PIB)", 2025, "Draft for consultation (PDF)", "framework",
    "https://static.pib.gov.in/WriteReadData/specificdocs/documents/2025/may/doc202557551101.pdf",
    ["unmitigated GHG emissions", ...anchors(DRAFT)],
    "Superseded by the December 2026 framework. Staged only to record what changed; never used for current classification."),
  S("icft-dea-pc-2025", "Press communique on the Draft Framework of India's Climate Finance Taxonomy", "Department of Economic Affairs, Ministry of Finance", 2025, "Press communique (PDF)", "framework",
    "http://dea.gov.in/files/announcements_documents/DraftFrameworkIndiasClimateFinanceTaxonomyPublication6thMay2025.pdf",
    ["07.05.2025", "A Draft Framework of the Climate Finance Taxonomy has been developed"],
    "Dates the draft and its consultation."),
  S("nic-2025", "National Industrial Classification (All Economic Activities) 2025", "Ministry of Statistics and Programme Implementation, Government of India", 2025, "Statistical classification (PDF)", "classification",
    "https://www.mospi.gov.in/uploads/publications_reports/publications_reports1763457214315_c3e5d4f3-8e25-4775-85e3-ad42d571652f_NIC_2025_Final.pdf",
    ["National Industrial Classification", ...titles("nic")],
    "Each term is the official title of a class or subclass read by research/2026-12/india-cft/economic-activities.js."),
  S("isic-rev5-structure", "ISIC Rev. 5 structure (English)", "United Nations Statistics Division", 2024, "Statistical classification (CSV)", "classification",
    "https://unstats.un.org/unsd/classifications/Econ/Download/In%20Text/ISIC_Rev_5_english_structure.csv",
    titles("isic"),
    "Each term is the official title of a class read by research/2026-12/india-cft/economic-activities.js."),
  S("isic-rev5-intro", "Introduction of the International Standard Industrial Classification of All Economic Activities, Revision 5", "United Nations Statistics Division (Task Team on ISIC)", 2024, "Statistical classification (PDF)", "classification",
    "https://unstats.un.org/unsd/classifications/Econ/Download/In%20Text/ISIC5_Intro_11Mar2024.pdf",
    ["International Standard Industrial Classification of All Economic Activities", "Revision 5"],
    "Identifies the ISIC version the structure file belongs to.")
];
fs.mkdirSync(OUT, { recursive: true });
fs.writeFileSync(path.join(OUT, "sources.json"), JSON.stringify(SOURCES, null, 2) + "\n");
fs.writeFileSync(path.join(OUT, "README.md"), "# 2026-12-india-cft\n\nIndia's Climate Finance Taxonomy framework (December 2026) and the classifications it names, staged by `research/2026-12/india-cft/stage.js` and checked with `verify-sources.yml` (`month: 2026-12-india-cft`) for Common Shade's Phase 6.0A.1 amendment. A provision or classification code whose words were not found stays out of every mapping. The May 2025 draft is staged only as superseded.\n");
console.log("staged", SOURCES.length, "sources,", SOURCES.reduce((n, s) => n + s.expect.length, 0), "terms, in", path.relative(process.cwd(), OUT));
