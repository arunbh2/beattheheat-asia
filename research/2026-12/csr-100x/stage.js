#!/usr/bin/env node
// Phase 1 of briefs/csr-100x-prompt.md: stages the primary texts (and readable copies of them) behind /understand/csr/,
// country by country, so each of the seven covered countries is read from its own rules at the same depth, and so the
// four common questions (can CSR money pay running costs, work with a government body, pay staff, and run for several
// years?) can be answered only from checked lines. Probe first: each source carries many wordings (PROBE); a run of
// verify-sources.yml with month 2026-12-csr-100x shows which it holds, and tools/csr-text.js writes a line only from
// terms that were found. Ids start cx-. A source already checked in batch 2026-12-csr-heat keeps its csr- id.
//   node research/2026-12/csr-100x/stage.js
"use strict";
const fs = require("fs"), path = require("path");
const ROOT = path.join(__dirname, "..", "..", "..");
const BATCH = "2026-12-csr-100x", OUT = path.join(ROOT, "data", "inbox", BATCH);
let T = null; try { T = require("../../../tools/csr-text.js"); } catch (e) { if (e.code !== "MODULE_NOT_FOUND") throw e; }
const NOTE = "Staged for the second round of the page on corporate social responsibility and heat (primary texts, country by country), to check each source opens and holds these terms before the site uses it. Not published from the inbox.";

const SRC = {
  // India
  "cx-in-rules-jica": ["CSR compliance in India: an overview of the Act, the 2014 Rules and the 2021 Amendment Rules", "JICA India office", 2021, "independent", "https://www.jica.go.jp/india/office/others/ku57pq00003tsps1-att/20210922_03.pdf"],
  "cx-in-faq-caclub": ["FAQs on Corporate Social Responsibility (CSR) dated 25 August 2021 (text)", "CAclubindia", 2021, "independent", "https://www.caclubindia.com/articles/mca-faqs-corporate-social-responsibility-csr-dated-25th-august-2021-45655.asp"],
  "cx-in-faq-taxguru": ["MCA issues updated FAQs on corporate social responsibility (CSR): General Circular No. 14/2021 (text)", "TaxGuru", 2021, "independent", "https://taxguru.in/company-law/mca-issues-updated-faqs-corporate-social-responsibility-csr.html"],
  "cx-in-iepf-faq": ["Help and FAQs on CSR", "Ministry of Corporate Affairs, India (IEPF Authority site)", 2024, "official", "https://iepf.gov.in/content/csr/global/master/home/helpandfaqs.html"],
  "cx-in-pib-covid": ["Clarification on eligible CSR activities for COVID-19", "Press Information Bureau, India", 2020, "official", "https://pib.gov.in/PressReleasePage.aspx?PRID=1613404"],
  "cx-in-ey-rules": ["Governance strategy under new amendments to the CSR provisions", "EY India", 2021, "industry", "https://assets.ey.com/content/dam/ey-sites/ey-com/en_in/topics/corporate-social-responsibility/2021/ey-forensics-governance-strategy-under-new-amendments-to-the-csr-provisions.pdf"],
  "cx-in-cleartax": ["CSR Amendment Rules 2021", "ClearTax", 2021, "independent", "https://cleartax.in/s/csr-amendment-rules-2021"],
  // Bangladesh
  "cx-bd-sbfn-sfd06": ["SFD circular, Bangladesh Bank (December 2023, copy)", "Bangladesh Bank (copy held by the Sustainable Banking and Finance Network)", 2023, "official", "https://data.sbfnetwork.org/sites/default/files/dec262023sfd06e.pdf"],
  "cx-bd-sbfn-sfd03": ["SFD Circular No. 03 of 2023: Sustainable Finance Policy for banks and financial institutions (copy)", "Bangladesh Bank (copy held by the Sustainable Banking and Finance Network)", 2023, "official", "https://data.sbfnetwork.org/sites/default/files/oct222023sfd03new.pdf"],
  "cx-bd-sbfn-sfd04": ["SFD Circular No. 04 of 2023: sustainability rating of banks and financial institutions (copy)", "Bangladesh Bank (copy held by the Sustainable Banking and Finance Network)", 2023, "official", "https://data.sbfnetwork.org/sites/default/files/oct222023sfd04new.pdf"],
  "cx-bd-sf-dec25": ["Quarterly review report on sustainable finance (December 2025)", "Bangladesh Bank", 2026, "official", "https://www.bb.org.bd/pub/quaterly/greenbanking/sf report december 25.pdf"],
  "cx-bd-sf-jun26": ["Quarterly review report on sustainable finance (June 2026)", "Bangladesh Bank", 2026, "official", "https://www.bb.org.bd//pub/quaterly/greenbanking/sf report june 26_final.pdf"],
  "cx-bd-fe-print": ["BB issues new CSR guideline", "The Financial Express", 2022, "independent", "https://today.thefinancialexpress.com.bd/print/bb-issues-new-csr-guideline-1641838232"],
  // Indonesia
  "cx-id-pp47-go": ["Peraturan Pemerintah Nomor 47 Tahun 2012 tentang Tanggung Jawab Sosial dan Lingkungan Perseroan Terbatas", "Kementerian Hukum, Indonesia (peraturan.go.id)", 2012, "official", "https://peraturan.go.id/files/pp47-2012bt.pdf"],
  "cx-id-pp47-medan": ["PP 47 Tahun 2012 (salinan)", "Pemerintah Kota Medan", 2012, "official", "https://csr.medan.go.id/dokumen/pp_47.pdf"],
  "cx-id-surabaya-perda": ["Peraturan Daerah Kota Surabaya tentang penyelenggaraan tanggung jawab sosial dan lingkungan perusahaan", "Pemerintah Kota Surabaya (JDIH)", 2021, "official", "https://jdih.surabaya.go.id/peraturan/3913"],
  "cx-id-tangerang-perda": ["Peraturan Daerah Kota Tangerang Nomor 12 Tahun 2023", "Pemerintah Kota Tangerang (peraturan.go.id)", 2023, "official", "https://peraturan.go.id/files/perda-kota-tangerang-no-12-tahun-2023.pdf"],
  "cx-id-hukumonline-cirebon": ["Pemkab Cirebon terapkan perda CSR untuk percepat pembangunan daerah", "Hukumonline", 2025, "independent", "https://www.hukumonline.com/berita/a/pemkab-cirebon-terapkan-perda-csr-untuk-percepat-pembangunan-daerah-lt68c134ac8d9ff"],
  "cx-id-kppod": ["Kajian kebijakan daerah terkait penyelenggaraan tanggung jawab sosial dan lingkungan", "KPPOD (via Neliti)", 2019, "independent", "https://media.neliti.com/media/publications/305-ID-kajian-kebijakan-daerah-terkait-penyelenggaraan-tanggung-jawab-sosial-dan-lingku.pdf"],
  // Nepal
  "cx-np-nba-csr": ["Nepal Rastra Bank tightens rules on CSR fund spending", "New Business Age", 2025, "independent", "https://newbusinessage.com/news/45266/nepal-rastra-bank-tightens-rules-on-csr-fund-spending"],
  "cx-np-nepse-csr": ["Nepal Rastra Bank issues new CSR guidelines", "NEPSE Trading", 2025, "independent", "https://nepsetrading.com/news/nepal-rastra-bank-issues-new-csr-guidelines"],
  "cx-np-ekantipur": ["Rashtra Bank's control over expenditure of social responsibility funds", "Ekantipur", 2025, "independent", "https://ekantipur.com/business/2025/08/31/en/rashtra-banks-control-over-expenditure-of-social-responsibility-funds-47-30.html"],
  "cx-np-pioneer": ["Legal note: corporate social responsibility under the Industrial Enterprises Act", "Pioneer Law Associates", 2022, "independent", "https://pioneerlaw.com/wp-content/uploads/2022/02/legal-note-csr-iea.pdf"],
  "cx-np-kp-2017": ["BFIs told to spend 1 percent of profit on CSR activities", "The Kathmandu Post", 2017, "independent", "https://kathmandupost.com/money/2017/01/28/bfis-told-to-spend-1-percent-of-profit-on-csr-activities"],
  "cx-np-republica-literacy": ["Banks now required to spend 5 percent out of total CSR fund on financial literacy", "Republica", 2023, "independent", "https://myrepublica.nagariknetwork.com/news/banks-now-required-to-spend-5-percent-out-of-total-csr-fund-on-financial-literacy"],
  "cx-np-sharesansar": ["Banks spend more than they have to on corporate social responsibility", "ShareSansar", 2021, "independent", "https://www.sharesansar.com/newsdetail/banks-spend-more-than-they-have-to-on-corporate-social-responsibility-but-two-third-of-the-fund-is-spent-only-in-bagmati-2021-08-04"],
  // Philippines
  "cx-ph-gt-alert": ["Adoption of PFRS sustainability disclosures and issuance of reporting guidelines", "Grant Thornton Philippines", 2025, "industry", "https://www.grantthornton.com.ph/technical-alerts/sustainability-alert/2025/adoption-of-pfrs-sustainability-disclosures-and-issuance-of-reporting-guidelines/"],
  "cx-ph-sycip": ["SEC adopts revised sustainability reporting requirements; large non-listed entities now covered", "SyCip Salazar Hernandez & Gatmaitan", 2026, "independent", "https://syciplaw.com/sec-adopts-revised-sustainability-reporting-requirements-large-non-listed-entities-now-covered/"],
  "cx-ph-rajah": ["Securities and Exchange Commission adopts reporting standards on sustainability disclosures", "Rajah & Tann Asia", 2026, "independent", "https://www.rajahtannasia.com/viewpoints/securities-and-exchange-commission-adopts-reporting-standards-on-sustainability-disclosures/"],
  "cx-ph-mb-2026": ["SEC tightens sustainability disclosure requirements to build market credibility", "Manila Bulletin", 2026, "independent", "https://mb.com.ph/2026/03/23/sec-tightens-sustainability-disclosure-requirements-to-build-market-credibility"],
  "cx-ph-gt-csr": ["Not your old CSR report: the Philippines moves forward on sustainability reporting", "Grant Thornton Philippines", 2026, "industry", "https://www.grantthornton.com.ph/insights/articles-and-updates1/from-where-we-sit/not-your-old-csr-report-the-philippines-moves-forward-on-sustainability-reporting/"],
  // Sri Lanka
  "cx-lk-ira-2017": ["Inland Revenue Act, No. 24 of 2017", "Government of Sri Lanka (Department of Government Printing)", 2017, "official", "https://www.documents.gov.lk/view/acts/2017/10/24-2017_E.pdf"],
  "cx-lk-ira-consol": ["Consolidated Inland Revenue Act No. 24 of 2017", "TaxAdvisor.lk", 2023, "independent", "https://www.taxadvisor.lk/data/uploads/consolidated_inland_revenue_act_no_24_of_2017_.pdf"],
  "cx-lk-ira-faq": ["FAQ on the new Inland Revenue Act", "TaxAdvisor.lk", 2018, "independent", "https://www.taxadvisor.lk/data/files/PDF/FAQ/FAQ-New%20IR%20Act%20-%201-10.pdf"],
  "cx-lk-srilankalaw": ["Inland Revenue Act", "Laws of Sri Lanka", 2024, "independent", "https://www.srilankalaw.lk/inland-revenue-act"],
  // Thailand
  "cx-th-rd-donation": ["Donation (company)", "The Revenue Department, Thailand", 2024, "official", "https://www.rd.go.th/fileadmin/user_upload/kormor/15_Donation_company.pdf"],
  "cx-th-pwc-deduct": ["Thailand: corporate deductions", "PwC Worldwide Tax Summaries", 2026, "industry", "https://taxsummaries.pwc.com/thailand/corporate/deductions"],
  "cx-th-rsm-deduct": ["What can be deducted under Thai tax law?", "RSM Thailand", 2024, "industry", "https://www.rsm.global/thailand/node/100"],
  "cx-th-forvis": ["Year-end corporate income tax review: deductions and incentives", "Forvis Mazars Thailand", 2025, "industry", "https://www.forvismazars.com/th/en/insights/doing-business-in-thailand/tax/year-end-tax-review-key-deductions-and-incentives"],
};

// the wordings to look for; the common questions' words are probed in every source
const COMMON = ["running cost", "maintenance", "administrative overheads", "salary", "salaries", "staff", "employees", "multi-year", "ongoing project", "three financial years", "three years", "government", "local authority", "public authority", "disaster", "health", "drinking water", "environment", "heat", "heatwave", "heat wave", "climate"];
const PROBE = {
  "cx-in-rules-jica": ["Corporate Social Responsibility", "ongoing project", "three financial years", "Unspent Corporate Social Responsibility Account", "administrative overheads", "five percent", "impact assessment", "CSR-1", "capital asset", "Annual Action Plan", "registered public trust", "section 8 company"],
  "cx-in-faq-caclub": ["salary", "employees", "Schedule VII", "broad-based", "liberally", "one-off", "marathons", "administrative overheads", "ongoing project", "Government", "implementing agency", "disaster management"],
  "cx-in-faq-taxguru": ["General Circular No. 14/2021", "FAQs", "Schedule VII", "liberally", "salary", "employees", "ongoing project"],
  "cx-in-iepf-faq": ["administrative overheads", "salary", "training", "CSR division", "stationery", "travelling expenses", "Schedule VII"],
  "cx-in-pib-covid": ["broad-based", "liberally", "disaster management", "COVID-19", "salary", "wages", "moral obligation", "not be admissible"],
  "cx-in-ey-rules": ["ongoing project", "three years", "Unspent", "impact assessment", "administrative overheads", "five percent", "capital asset"],
  "cx-in-cleartax": ["ongoing project", "three financial years", "Unspent", "administrative overheads", "five percent", "impact assessment", "CSR-1"],
  "cx-bd-sbfn-sfd06": ["Corporate Social Responsibility", "CSR", "Climate Risk Fund", "half yearly", "disaster", "health", "education", "10%", "climate change"],
  "cx-bd-sbfn-sfd03": ["Corporate Social Responsibility", "CSR", "Climate Risk Fund", "half yearly", "disaster", "health", "education", "10%"],
  "cx-bd-sbfn-sfd04": ["Corporate Social Responsibility", "CSR", "Climate Risk Fund", "half yearly", "disaster", "health", "education", "10%"],
  "cx-bd-sf-dec25": ["CSR", "Climate Risk Fund", "disaster", "health", "education", "climate change", "adaptation"],
  "cx-bd-sf-jun26": ["CSR", "Climate Risk Fund", "disaster", "health", "education", "climate change", "adaptation"],
  "cx-bd-fe-print": ["CSR", "30 per cent", "30 percent", "education", "health", "20 per cent", "20 percent", "climate change", "disaster", "Bangladesh Bank"],
  "cx-id-pp47-go": ["Tanggung Jawab Sosial dan Lingkungan", "rencana kerja tahunan", "anggaran", "biaya Perseroan", "kepatutan dan kewajaran", "laporan tahunan", "sumber daya alam", "sanksi", "penghargaan"],
  "cx-id-pp47-medan": ["Tanggung Jawab Sosial dan Lingkungan", "rencana kerja tahunan", "anggaran", "biaya Perseroan", "kepatutan dan kewajaran", "laporan tahunan", "sumber daya alam"],
  "cx-id-surabaya-perda": ["Tanggung Jawab Sosial", "Forum", "Perusahaan", "Peraturan Daerah", "Surabaya"],
  "cx-id-tangerang-perda": ["Tanggung Jawab Sosial", "Forum", "Perusahaan", "kesehatan", "lingkungan", "bencana", "Pemerintah Daerah", "sarana dan prasarana"],
  "cx-id-hukumonline-cirebon": ["CSR", "Perda", "Cirebon", "Forum", "pembangunan daerah"],
  "cx-id-kppod": ["Tanggung Jawab Sosial", "Peraturan Daerah", "forum", "tumpang tindih", "Bogor"],
  "cx-np-nba-csr": ["Nepal Rastra Bank", "CSR", "fund", "guideline", "spending", "one percent", "1 percent", "net profit"],
  "cx-np-nepse-csr": ["Nepal Rastra Bank", "CSR", "guidelines", "transparent", "effective", "net profit"],
  "cx-np-ekantipur": ["Rashtra Bank", "social responsibility", "fund", "expenditure", "guideline"],
  "cx-np-pioneer": ["Industrial Enterprises Act", "corporate social responsibility", "one percent", "net profit", "annual plan", "Section 54", "fine"],
  "cx-np-kp-2017": ["1 percent", "net profit", "CSR", "fund", "banks and financial institutions", "next fiscal year"],
  "cx-np-republica-literacy": ["5 percent", "CSR fund", "financial literacy", "Unified Directives"],
  "cx-np-sharesansar": ["corporate social responsibility", "Bagmati", "two third", "province"],
  "cx-ph-gt-alert": ["Memorandum Circular No. 16", "PFRS S1", "PFRS S2", "large non-listed", "sustainability", "climate-related"],
  "cx-ph-sycip": ["Memorandum Circular No. 16", "large non-listed", "PHP15 billion", "Memorandum Circular No. 4", "sustainability", "repeal"],
  "cx-ph-rajah": ["Memorandum Circular No. 16", "PFRS S1", "PFRS S2", "sustainability", "large non-listed"],
  "cx-ph-mb-2026": ["SEC", "sustainability", "disclosure", "credibility"],
  "cx-ph-gt-csr": ["CSR", "sustainability reporting", "PFRS", "Memorandum Circular"],
  "cx-lk-ira-2017": ["qualifying payment", "approved charitable institution", "institutionalized care", "sick or the needy", "Fifth Schedule", "donation", "Government of Sri Lanka", "local authority"],
  "cx-lk-ira-consol": ["qualifying payment", "approved charitable institution", "institutionalized care", "sick or the needy", "Fifth Schedule", "donation", "local authority"],
  "cx-lk-ira-faq": ["qualifying payment", "approved charitable institution", "donation", "Government", "local authority"],
  "cx-lk-srilankalaw": ["qualifying payment", "approved charitable institution", "donation", "Fifth Schedule"],
  "cx-th-rd-donation": ["donation", "2%", "2 percent", "net profit", "public charity", "public benefit", "education", "sports"],
  "cx-th-pwc-deduct": ["Donations", "2%", "net profit", "public benefit", "charities", "education", "sports"],
  "cx-th-rsm-deduct": ["donation", "2%", "net profit", "public charity", "education"],
  "cx-th-forvis": ["donation", "2%", "net profit", "e-Donation", "200%"],
};

const need = T ? T.termsBySource() : {}, prevF = path.join(OUT, "sources.json");
const prev = fs.existsSync(prevF) ? new Map(JSON.parse(fs.readFileSync(prevF, "utf8")).map(s => [s.id, s])) : new Map();
if (T) {
  const missing = Object.keys(need).filter(s => s.startsWith("cx-") && !SRC[s]);
  if (missing.length) throw new Error(`lines cite cx- sources not staged here: ${missing.join(", ")}`);
}
const out = Object.entries(SRC).map(([id, [title, publisher, year, kind, url]]) => {
  const expect = [...new Set([...(need[id] || []), ...(PROBE[id] || []), ...COMMON])];
  const r = { type: "source", id, title, publisher, year, kind, url, expect, note: NOTE };
  const p = prev.get(id); if (p) ["resolved", "archive"].forEach(k => { if (p[k]) r[k] = p[k]; });
  return r;
});
fs.mkdirSync(OUT, { recursive: true });
fs.writeFileSync(prevF, JSON.stringify(out, null, 1) + "\n");
fs.writeFileSync(path.join(OUT, "README.md"), `# ${BATCH}\n\nPrimary texts behind /understand/csr/, staged by research/2026-12/csr-100x/stage.js (Phase 1 of briefs/csr-100x-prompt.md). Run verify-sources.yml with month ${BATCH}. Each line on the page names the terms it rests on (tools/csr-text.js) and shows only when they were found.\n`);
console.log(`staged ${out.length} sources in data/inbox/${BATCH}/ (${out.reduce((n, r) => n + r.expect.length, 0)} terms)`);
module.exports = { SRC };
