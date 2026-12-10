#!/usr/bin/env node
// Stages the sources behind /understand/csr/ ("Company giving and heat"): the rules on corporate social responsibility
// in the seven covered countries (India, Bangladesh, Nepal, Indonesia, the Philippines, Sri Lanka, Thailand), read at
// equal depth, and what is written about company money reaching heat protection. The owner asked for the page on
// 9 December 2026. Probe first: each source carries many wordings (PROBE), a run of verify-sources.yml with month
// 2026-12-csr-heat shows which ones it holds, and tools/csr-text.js writes a line only from terms that were found.
// Once the text module exists, the terms its lines name are added to each source's expect list.
// A source already checked in an earlier batch keeps its id (ALIAS in the text module) and is not staged again.
//   node research/2026-12/csr-heat/stage.js
"use strict";
const fs = require("fs"), path = require("path");
const ROOT = path.join(__dirname, "..", "..", "..");
const BATCH = "2026-12-csr-heat", OUT = path.join(ROOT, "data", "inbox", BATCH);
let T = null; try { T = require("../../../tools/csr-text.js"); } catch (e) { if (e.code !== "MODULE_NOT_FOUND") throw e; }
const NOTE = "Staged for a page on corporate social responsibility and heat in the seven covered countries, to check each source opens and holds these terms before the site uses it. Not published from the inbox.";

// id: [title, publisher, year, kind, url]
const SRC = {
  // India
  "csr-in-rules-2021": ["Companies (Corporate Social Responsibility Policy) Amendment Rules, 2021", "Ministry of Corporate Affairs, India", 2021, "official", "https://www.mca.gov.in/Ministry/pdf/CSRAmendmentRules_22012021.pdf"],
  "csr-in-rules-2021-copy": ["Companies (Corporate Social Responsibility Policy) Amendment Rules, 2021 (copy)", "Ministry of Corporate Affairs, India", 2021, "official", "https://ca2013.com/wp-content/uploads/2021/01/CSRAmendmentRules_22012021.pdf"],
  "csr-in-faq-2021": ["Frequently asked questions on corporate social responsibility (25 August 2021)", "Ministry of Corporate Affairs, India", 2021, "official", "https://www.ncl.res.in/files/PartnershipWithIndustry/CSR/Documents/FAQs%20on%20CSR_25.08.2021.pdf"],
  "csr-in-act": ["The Companies Act, 2013", "Ministry of Corporate Affairs, India", 2013, "official", "https://www.mca.gov.in/Ministry/pdf/CompaniesAct2013.pdf"],
  "csr-in-sched7": ["Schedule VII to the Companies Act, 2013 (consolidated)", "ca2013.com", 2024, "independent", "https://ca2013.com/?p=1551"],
  "csr-in-icsi": ["Guidance Note on Corporate Social Responsibility", "Institute of Company Secretaries of India", 2021, "industry", "https://www.icsi.edu/media/webmodules/GN10_Guidance_Note_on_Corporate_Social_Responsibility.pdf"],
  "csr-in-pib-sdma": ["Clarification on CSR contributions to State Disaster Management Authorities", "Press Information Bureau, India", 2020, "official", "https://pib.gov.in/PressReleasePage.aspx?PRID=1613404"],
  "csr-in-rsm": ["Corporate Social Responsibility: the revised regime", "RSM India", 2021, "independent", "https://www.rsm.global/india/sites/default/files/media/RSM%20India/Publications/2021/rsm_newsflash_-_corporate_social_responsibility_csr_the_revised_regime_-_february_2021.pdf"],
  "csr-in-idr-heat": ["Extreme heat in India needs funds to fix", "India Development Review", 2024, "independent", "https://idronline.org/article/climate-emergency/extreme-heat-in-india-needs-funds-to-fix/"],
  "csr-in-cpr-pdf": ["Finding the Finance: a guide to identifying centrally sponsored schemes to fund heat resilience solutions", "Centre for Policy Research", 2023, "independent", "https://cprindia.org/wp-content/uploads/2023/12/CPR_Final_Finding-the-Finance_04th-Dec-2023-1.pdf"],
  "csr-in-harvard": ["Critical Perspectives on Extreme Heat in India", "Harvard Law School Center on Labor and a Just Economy", 2026, "independent", "https://clje.law.harvard.edu/app/uploads/2026/04/April-2026-Critical-Perspectives-on-Extreme-Heat-in-India_web.pdf"],
  "csr-in-ndma-faq": ["Frequently asked questions on CSR (COVID-19)", "Invest India", 2020, "official", "https://www.investindia.gov.in/team-india-blogs/frequently-asked-questions-faqs-csr-clarification-mca"],
  // Nepal
  "csr-np-iea-54": ["Industrial Enterprises Act 2076, Section 54: provisions relating to corporate social responsibility", "Nepal Laws", 2020, "independent", "https://nepallaws.com/Laws/industrial-enterprises-act-2076/chapter-9-miscellaneous/section-54-provisions-relating-to-corporate-social-responsibility/"],
  "csr-np-iea-pdf": ["Industrial Enterprises Act, 2020 (English)", "Government of Nepal (copy held by the Ministry of Foreign Affairs, Thailand)", 2020, "official", "https://image.mfa.go.th/mfa/0/5bdN9SBnCZ/File_PDF/Industrial_Enterprises_Act__2020.pdf"],
  "csr-np-pioneer": ["Corporate social responsibility under the Industrial Enterprises Act", "Pioneer Law Associates", 2022, "independent", "https://pioneerlaw.com/wp-content/uploads/2022/02/legal-note-csr-iea.pdf"],
  "csr-np-sc-2025": ["CSR must benefit the poor, not private interests, says Supreme Court", "The Kathmandu Post", 2025, "independent", "https://kathmandupost.com/national/2025/07/09/csr-must-benefit-the-poor-not-private-interests-says-supreme-court"],
  "csr-np-central-2026": ["Private sector opposes government plan to centralise CSR funds", "The Kathmandu Post", 2026, "independent", "https://kathmandupost.com/money/2026/05/27/private-sector-opposes-government-plan-to-centralise-csr-funds"],
  "csr-np-column-2026": ["Time to move beyond ceremonial CSR", "The Kathmandu Post", 2026, "independent", "https://kathmandupost.com/columns/2026/10/08/time-to-move-beyond-ceremonial-csr-for-the-private-sector-s-greater-development-engagement"],
  "csr-np-nrb": ["Corporate social responsibility in the Nepalese banking industry", "Nepal Rastra Bank", 2020, "official", "https://nrb.org.np/red/corporate-social-responsibility-in-nepalese-banking-industry"],
  "csr-np-ekantipur": ["Industries and commercial companies cannot spend CSR funds on their own", "eKantipur", 2025, "independent", "https://ekantipur.com/news/2025/07/17/en/industries-and-commercial-companies-cannot-spend-csr-funds-on-their-own-42-30.html"],
  "csr-np-leap": ["Industrial Enterprises Act 2076 (2019/2020)", "UNEP Law and Environment Assistance Platform", 2020, "multilateral", "https://leap.unep.org/en/countries/np/national-legislation/industrial-enterprises-act-2076-2019-2020"],
  // Bangladesh
  "csr-bd-fe-2022": ["Bangladesh Bank issues new CSR guideline", "The Financial Express", 2022, "independent", "https://thefinancialexpress.com.bd/trade/bangladesh-bank-issues-new-csr-guideline-1641869973"],
  "csr-bd-ds-delineates": ["BB delineates CSR fund use", "The Daily Star", 2022, "independent", "https://www.thedailystar.net/node/2936676"],
  "csr-bd-unb-budget": ["Bangladesh Bank mandates annual CSR budget submission for banks and financial institutions", "United News of Bangladesh", 2025, "independent", "https://unb.com.bd/category/Business/bangladesh-bank-mandates-annual-csr-budget-submission-for-banks-and-financial-institutions/167821"],
  "csr-bd-tbs-disaster": ["Banks overspend on disaster management, bypassing CSR directives", "The Business Standard", 2022, "independent", "https://www.tbsnews.net/economy/banking/banks-overspend-73-disaster-management-bypassing-csr-directives-521026"],
  "csr-bd-dt-2022": ["BB: CSR should focus more on environment and healthcare", "Dhaka Tribune", 2022, "independent", "https://www.dhakatribune.com/business/261700/bb-csr-should-focus-more-on-env-and-healthcare"],
  "csr-bd-tbs-mandate": ["Banks move towards a more meaningful CSR mandate", "The Business Standard", 2022, "independent", "https://www.tbsnews.net/supplement/banks-move-towards-more-meaningful-csr-mandate-1425526"],
  "csr-bd-circ-2022": ["SFD Circular No. 01: Policy guidelines on corporate social responsibility for banks and financial institutions", "Bangladesh Bank", 2022, "official", "https://www.bb.org.bd/mediaroom/circulars/gbcrd/jan092022sfd01.pdf"],
  "csr-bd-sf-report": ["Quarterly review report on sustainable finance (March 2026)", "Bangladesh Bank", 2026, "official", "https://www.bb.org.bd//pub/quaterly/greenbanking/SF_Report_march_26.pdf"],
  "csr-bd-ds-feb": ["Lenders asked to file annual CSR budget by Feb", "The Daily Star", 2025, "independent", "https://www.thedailystar.net/business/news/lenders-asked-file-annual-csr-budget-feb-3981751"],
  "csr-bd-ifrs": ["Jurisdictional profile: Bangladesh", "IFRS Foundation", 2025, "official", "https://www.ifrs.org/content/dam/ifrs/publications/sustainability-jurisdictions/pdf-profiles/bangladesh-ifrs-profile.pdf"],
  // Indonesia
  "csr-id-pp47": ["Peraturan Pemerintah Nomor 47 Tahun 2012 tentang Tanggung Jawab Sosial dan Lingkungan Perseroan Terbatas", "Government of Indonesia", 2012, "official", "https://peraturan.go.id/files/pp47-2012bt.pdf"],
  "csr-id-pp47-html": ["PP 47/2012 tentang Tanggung Jawab Sosial dan Lingkungan Perseroan Terbatas (full text)", "Ministry of Finance, Indonesia (JDIH)", 2012, "official", "https://jdih.kemenkeu.go.id/fulltext/2012/47tahun2012pp.htm"],
  "csr-id-uu40": ["Undang-Undang Nomor 40 Tahun 2007 tentang Perseroan Terbatas (full text)", "Ministry of Finance, Indonesia (JDIH)", 2007, "official", "https://jdih.kemenkeu.go.id/fulltext/2007/40tahun2007uu.htm"],
  "csr-id-uu40-bpk": ["Undang-Undang Nomor 40 Tahun 2007 tentang Perseroan Terbatas", "Badan Pemeriksa Keuangan, Indonesia", 2007, "official", "https://peraturan.bpk.go.id/Details/39965/uu-no-40-tahun-2007"],
  "csr-id-ii": ["Company law in Indonesia", "Indonesia Investments", 2020, "independent", "https://www.indonesia-investments.com/business/foreign-investment/company-law-indonesia/item8311"],
  "csr-id-medan": ["PP 47/2012 (copy held by the Medan city CSR forum)", "Pemerintah Kota Medan", 2012, "official", "https://csr.medan.go.id/dokumen/pp_47.pdf"],
  "csr-id-perda": ["Peraturan Daerah tentang Tanggung Jawab Sosial dan Lingkungan Perusahaan (2020, No. 7)", "Badan Pemeriksa Keuangan, Indonesia", 2020, "official", "https://peraturan.bpk.go.id/Download/313051/PERDA%202020_7%20Tanggung%20Jawab%20Sosial%20dan%20Lingkungan%20Perusahaan.pdf"],
  "csr-id-pp47-tft": ["Peraturan Pemerintah Nomor 47 Tahun 2012 tentang Tanggung Jawab Sosial dan Lingkungan Perseroan Terbatas (copy)", "Government of Indonesia (copy held by Tools for Transformation)", 2012, "official", "https://toolsfortransformation.net/wp-content/uploads/2017/05/PP_NO_47_2012-tanggungjawab-sosial-dan-lingkungan-PT-1.pdf"],
  "csr-id-pp47-leap": ["Government Regulation No. 47 of 2012 on social and environmental responsibility of limited liability companies", "UNEP Law and Environment Assistance Platform (FAOLEX)", 2012, "multilateral", "https://leap.unep.org/en/countries/id/national-legislation/government-regulation-republic-indonesia-no-47-2012-social-and"],
  "csr-id-pp47-makarim": ["New corporate social and environmental responsibility regulation", "Makarim & Taira S.", 2012, "independent", "https://www.makarim.com/news/new-corporate-social-and-environmental-responsibility-regulation/pdf"],
  "csr-id-pp47-ahp": ["Client alert: Government Regulation No. 47 of 2012", "Ali Budiardjo, Nugroho, Reksodiputro", 2012, "independent", "https://www.ahp.id/clientalert/ClientAlert25May2012.pdf"],
  "csr-id-pp47-leks": ["Government Regulation Number 47 of 2012 on social and environmental responsibility of limited liability companies", "Leks&Co", 2012, "independent", "https://www.lekslawyer.com/government-regulation-number-47-of-2012-on-social-and-environmental-responsibility-of-limi/"],
  // Philippines
  "csr-ph-mgb-sdmp": ["Legal basis: Safety, Health, Environment and Social Development and Management Program", "Mines and Geosciences Bureau, Philippines", 2015, "official", "https://mgb.gov.ph/2015-05-25-04-46-40/2015-05-13-01-57-17/23-industry-statistics/1559-shes-sdmp"],
  "csr-ph-denr-sdmp": ["DENR set to revise miners' social development plans", "Department of Environment and Natural Resources, Philippines", 2025, "official", "https://denr.gov.ph/news-events/denr-set-to-revise-miners-social-development-plans"],
  "csr-ph-inq-sdmp": ["DENR to miners: include UN sustainability goals in development plans", "Philippine Daily Inquirer", 2025, "independent", "https://newsinfo.inquirer.net/2035538/denr-to-miners-include-un-sustainability-goals-in-devt-plans"],
  "csr-ph-trib-sdmp": ["DENR aligns mining with UN sustainability goals", "Daily Tribune", 2025, "independent", "https://tribune.net.ph/2025/02/17/denr-aligns-mining-with-un-sustainability-goals"],
  "csr-ph-dao-leap": ["DENR Administrative Order No. 2010-21: revised implementing rules and regulations of the Philippine Mining Act", "UNEP Law and Environment Assistance Platform", 2010, "multilateral", "https://leap.unep.org/en/countries/ph/national-legislation/denr-administrative-order-no-2010-21-revised-implementing-rules"],
  "csr-ph-dao-2010-21": ["DENR Administrative Order No. 2010-21: revised implementing rules and regulations of the Philippine Mining Act of 1995", "Department of Environment and Natural Resources, Philippines (Supreme Court E-Library copy)", 2010, "official", "https://elibrary.judiciary.gov.ph/thebookshelf/showdocsfriendly/10/67619"],
  "csr-ph-mb-sdmp": ["DENR orders mining firms to align with UN sustainability goals", "Manila Bulletin", 2025, "independent", "https://mb.com.ph/2025/2/17/denr-orders-mining-firms-to-align-with-un-sustainability-goals"],
  "csr-ph-tribune": ["SEC tightens CSR reporting rules", "Daily Tribune", 2025, "independent", "https://tribune.net.ph/2025/12/27/sec-tightens-csr-reporting-rules"],
  "csr-ph-sure": ["Sustainability reporting guidelines for publicly listed companies (request for comments)", "Securities and Exchange Commission, Philippines", 2023, "official", "https://www.sec.gov.ph/wp-content/uploads/2023/10/2023RFC_SuRe-Guidelines.pdf"],
  "csr-ph-mc16": ["SEC Memorandum Circular No. 16, Series of 2025: adoption of PFRS on sustainability disclosures", "Securities and Exchange Commission, Philippines (Grant Thornton copy)", 2025, "official", "https://www.grantthornton.com.ph/contentassets/2960c737e3264797a043e6918bc117b2/2026mc_sec-mc-no-16-s-of-2025-adoption-of-philippine-financial-reporting-standards-pfrs-on-sustainability-disclosures.pdf"],
  "csr-ph-sm": ["ESG in APAC 2026: Philippines", "Slaughter and May", 2026, "independent", "https://www.slaughterandmay.com/services/practices/environmental-social-and-governance/esg-in-apac-2026/philippines/"],
  "csr-ph-ifrs": ["Jurisdictional profile: Philippines", "IFRS Foundation", 2025, "official", "https://www.ifrs.org/content/dam/ifrs/publications/sustainability-jurisdictions/pdf-profiles/philippines-ifrs-profile.pdf"],
  // Sri Lanka
  "csr-lk-ifrs": ["Jurisdictional profile: Sri Lanka", "IFRS Foundation", 2025, "official", "https://www.ifrs.org/content/dam/ifrs/publications/sustainability-jurisdictions/pdf-profiles/sri-lanka-ifrs-profile.pdf"],
  "csr-lk-cse": ["Communicating sustainability: six recommendations for listed companies", "Colombo Stock Exchange", 2015, "official", "https://umbraco-prod.globalreporting.org/media/ulhp2n2y/cse-sustainability-reporting-guidance.pdf"],
  "csr-lk-gri": ["Sustainability reporting in Sri Lanka: connecting the dots", "Global Reporting Initiative", 2023, "industry", "https://globalreporting.org/media/f5oeugq3/sustainability-reporting-in-sri-lanka-connecting-the-dots-2023.pdf"],
  "csr-lk-csf": ["Sri Lanka corporate environment disclosures (research brief)", "Climate Smart Finance Asia", 2025, "independent", "https://www.csf-asia.org/wp-content/uploads/2025/01/Sri-Lanka-Corporate-Environment-Disclosures-CSF-Research-Brief-Jan-2025.pdf"],
  "csr-lk-ira": ["Inland Revenue Act, No. 24 of 2017", "Government of Sri Lanka", 2017, "official", "https://www.documents.gov.lk/view/acts/2017/10/24-2017_E.pdf"],
  "csr-lk-ira-ird": ["Inland Revenue Act, No. 24 of 2017", "Inland Revenue Department, Sri Lanka", 2017, "official", "https://www.ird.gov.lk/en/publications/Acts_Income%20Tax_List/IR_Act_No_24_2017_E.pdf"],
  "csr-lk-ira-ird": ["qualifying payment", "approved charitable institution", "approved charity", "donation", "one-fifth", "Government", "Inland Revenue Act"],
  "csr-lk-rsf": ["Rebuilding Sri Lanka Fund: donations qualify for tax deduction", "TaxAdvisor.lk", 2026, "independent", "https://www.taxadvisor.lk/article/rsf"],
  "csr-lk-kpmg-2026": ["The Inland Revenue (Amendment) Act, June 2026", "KPMG Sri Lanka", 2026, "independent", "https://assets.kpmg.com/content/dam/kpmgsites/lk/pdf/kpmg-tax-news/2026/june/The_Inland_Revenue_Amending_Act_June_2026.pdf"],
  // Thailand
  "csr-th-onereport": ["One Report: environmental, social and governance disclosure", "Securities and Exchange Commission, Thailand", 2022, "official", "https://www.sec.or.th/TH/Documents/OneReport/OneReport-ESG.pdf"],
  "csr-th-tilleke": ["Thailand's SEC unifies annual reporting for listed companies", "Tilleke & Gibbins", 2021, "independent", "https://www.tilleke.com/insights/thailands-sec-unifies-annual-report-listed-companies/35/"],
  "csr-th-sm": ["ESG in APAC 2026: Thailand", "Slaughter and May", 2026, "independent", "https://www.slaughterandmay.com/services/practices/environmental-social-and-governance/esg-in-apac-2026/thailand/"],
  "csr-th-ifrs": ["Jurisdictional snapshot: Thailand", "IFRS Foundation", 2025, "official", "https://www.ifrs.org/content/dam/ifrs/publications/sustainability-jurisdictions/pdf-snapshots/thailand-ifrs-snapshot.pdf"],
  "csr-th-sec-cg": ["Corporate social responsibility (CG Thailand resources)", "Securities and Exchange Commission, Thailand", 2024, "official", "https://www.sec.or.th/cgthailand/EN/Pages/RESOURCES/CSR.aspx"],
  "csr-th-diw-gi": ["Green Industry (brochure)", "Department of Industrial Works, Thailand", 2022, "official", "https://greenindustry.diw.go.th/webgi/wp-content/uploads/2022/05/Brochrure_eng.pdf"],
  "csr-th-nation-gi": ["New guidelines for so-called green industry introduced", "The Nation Thailand", 2024, "independent", "https://nationthailand.com/sustaination/40040561"],
};

const PROBE = {
  "csr-in-rules-2021": ["Corporate Social Responsibility", "Implementing agency", "implementing agency", "CSR-1", "Form CSR-1", "impact assessment", "Impact assessment", "ten crore", "five percent", "5%", "two percent", "Unspent", "unspent", "ongoing project", "Ongoing Project", "three financial years", "capital asset", "administrative overheads", "Annual Action Plan", "annual action plan", "registered trust", "Section 8", "section 8", "statutory obligation", "employees", "outside India", "local area"],
  "csr-in-rules-2021-copy": ["Corporate Social Responsibility", "Implementing agency", "CSR-1", "impact assessment", "Unspent", "ongoing project", "capital asset", "administrative overheads", "Annual Action Plan"],
  "csr-in-faq-2021": ["disaster management", "Disaster Management", "heat", "relief", "item (xii)", "Schedule VII", "broad-based", "liberally", "one-off events", "marathons", "salary", "employees", "impact assessment", "Unspent", "capital asset", "overheads", "implementing agency", "local area", "preference", "registered", "CSR Committee", "three financial years", "ongoing project", "climate"],
  "csr-in-act": ["Corporate Social Responsibility", "net worth of rupees five hundred crore", "turnover of rupees one thousand crore", "net profit of rupees five crore", "two per cent", "Schedule VII", "SCHEDULE VII", "disaster management", "relief, rehabilitation and reconstruction", "environmental sustainability", "preventive health care", "safe drinking water", "sanitation", "local area", "rural development", "slum area development", "Corporate Social Responsibility Committee", "Unspent Corporate Social Responsibility Account", "thirty days", "three financial years"],
  "csr-in-sched7": ["disaster management", "relief, rehabilitation and reconstruction", "environmental sustainability", "preventive health care", "safe drinking water", "slum area development", "rural development", "agroforestry", "ecological balance", "sanitation", "livelihood"],
  "csr-in-icsi": ["disaster management", "heat", "impact assessment", "implementing agency", "capital asset", "overheads", "CSR Committee", "Board", "local area", "Schedule VII", "liberally", "employees", "ongoing project", "Unspent"],
  "csr-in-pib-sdma": ["State Disaster Management Authority", "COVID-19", "item no. (xii)", "item (xii)", "disaster management", "eligible CSR", "Schedule VII", "notified disaster"],
  "csr-in-rsm": ["Implementing agency", "impact assessment", "Unspent", "ongoing project", "capital asset", "five percent", "administrative overheads", "ten crore"],
  "csr-in-idr-heat": ["CSR", "corporate social responsibility", "heat action plan", "heat action plans", "cool roof", "cool roofs", "funds", "philanthropy", "budget", "funding", "Schedule VII", "disaster"],
  "csr-in-cpr-pdf": ["CSR", "Corporate Social Responsibility", "corporate social responsibility", "heat action plan", "centrally sponsored", "convergence", "cool roof", "funding", "MGNREGS", "Schedule VII"],
  "csr-in-harvard": ["CSR", "corporate social responsibility", "Corporate Social Responsibility", "employers", "heat action plan", "informal workers", "funding"],
  "csr-in-ndma-faq": ["State Disaster Management Authority", "disaster management", "item no. (xii)", "PM CARES", "Chief Minister", "ex-gratia", "COVID-19", "eligible"],
  // Nepal
  "csr-np-iea-54": ["corporate social responsibility", "one percent", "1 percent", "1%", "net profit", "annual plan", "medium", "large", "one hundred fifty million", "150 million", "tax", "deductible", "expense", "fine"],
  "csr-np-iea-pdf": ["corporate social responsibility", "Corporate Social Responsibility", "one percent", "net profit", "annual plan", "one hundred fifty million", "expense", "deducted", "Section 54"],
  "csr-np-pioneer": ["corporate social responsibility", "one percent", "1%", "net profit", "annual plan", "150 million", "deductible", "tax", "fine", "penalty", "Section 54"],
  "csr-np-sc-2025": ["Supreme Court", "CSR", "poor", "poverty", "private interests", "one percent", "1 percent", "net profit"],
  "csr-np-central-2026": ["CSR", "centralise", "fund", "private sector", "one percent", "1 percent", "government"],
  "csr-np-column-2026": ["CSR", "ceremonial", "private sector", "development", "one percent"],
  "csr-np-nrb": ["corporate social responsibility", "one percent", "1 percent", "net profit", "banks", "Nepal Rastra Bank", "disaster"],
  "csr-np-ekantipur": ["CSR", "own", "fund", "industries", "Supreme Court", "government"],
  "csr-np-leap": ["Industrial Enterprises Act", "corporate social responsibility", "industry"],
  // Bangladesh
  "csr-bd-fe-2022": ["CSR", "30 per cent", "30 percent", "education", "health", "climate change", "20 per cent", "20 percent", "disaster", "environment", "Bangladesh Bank"],
  "csr-bd-ds-delineates": ["CSR", "30 percent", "education", "health", "climate", "20 percent", "disaster", "environment", "adaptation", "mitigation"],
  "csr-bd-unb-budget": ["CSR", "budget", "February", "Bangladesh Bank", "climate risk fund", "Climate Risk Fund", "10 percent", "10%"],
  "csr-bd-tbs-disaster": ["CSR", "disaster management", "73", "overspend", "education", "health", "directives"],
  "csr-bd-dt-2022": ["CSR", "environment", "healthcare", "health", "education", "guideline", "disaster"],
  "csr-bd-tbs-mandate": ["CSR", "education", "health", "climate", "mandate", "disaster"],
  "csr-bd-circ-2022": ["Corporate Social Responsibility", "CSR", "education", "health", "climate", "environment", "disaster", "30%", "20%", "adaptation", "mitigation", "Climate Risk Fund"],
  "csr-bd-sf-report": ["CSR", "Corporate Social Responsibility", "climate risk fund", "Climate Risk Fund", "disaster", "health", "education", "SFD Circular No. 01"],
  "csr-bd-ds-feb": ["CSR", "budget", "February", "Bangladesh Bank", "climate risk fund", "Climate Risk Fund", "10 percent", "education", "health", "disaster"],
  "csr-bd-ifrs": ["IFRS S1", "IFRS S2", "Bangladesh", "Financial Reporting Council", "Bangladesh Bank", "banks", "listed"],
  // Indonesia
  "csr-id-pp47": ["Tanggung Jawab Sosial dan Lingkungan", "sumber daya alam", "rencana kerja tahunan", "kepatutan dan kewajaran", "biaya Perseroan", "laporan tahunan", "Rapat Umum Pemegang Saham", "sanksi", "penghargaan", "Pasal 74"],
  "csr-id-pp47-html": ["Tanggung Jawab Sosial dan Lingkungan", "sumber daya alam", "rencana kerja tahunan", "kepatutan dan kewajaran", "biaya Perseroan", "laporan tahunan", "sanksi", "penghargaan"],
  "csr-id-uu40": ["Tanggung Jawab Sosial dan Lingkungan", "Pasal 74", "sumber daya alam", "kepatutan dan kewajaran", "biaya Perseroan", "sanksi"],
  "csr-id-uu40-bpk": ["Perseroan Terbatas", "40", "2007", "Tanggung Jawab Sosial"],
  "csr-id-ii": ["Article 74", "social and environmental responsibility", "natural resources", "CSR", "corporate social responsibility", "Law No. 40/2007", "Law No. 40 of 2007"],
  "csr-id-medan": ["Tanggung Jawab Sosial dan Lingkungan", "sumber daya alam", "rencana kerja tahunan", "kepatutan dan kewajaran"],
  "csr-id-perda": ["Tanggung Jawab Sosial dan Lingkungan", "Forum", "forum", "bencana", "kesehatan", "lingkungan", "Pemerintah Daerah", "program"],
  "csr-id-pp47-tft": ["Tanggung Jawab Sosial dan Lingkungan", "sumber daya alam", "rencana kerja tahunan", "kepatutan dan kewajaran", "biaya Perseroan", "laporan tahunan", "Rapat Umum Pemegang Saham", "sanksi", "penghargaan", "Pasal 74"],
  "csr-id-pp47-leap": ["natural resources", "annual work plan", "propriety", "fairness", "cost of the company", "costs of the company", "annual report", "sanction", "sanctions", "award", "awards", "appreciation", "General Meeting of Shareholders", "Law No. 40 of 2007", "budget"],
  "csr-id-pp47-makarim": ["natural resources", "annual work plan", "propriety", "fairness", "cost of the company", "costs of the company", "annual report", "sanction", "sanctions", "award", "awards", "appreciation", "General Meeting of Shareholders", "Law No. 40 of 2007", "budget"],
  "csr-id-pp47-ahp": ["natural resources", "annual work plan", "propriety", "fairness", "cost of the company", "costs of the company", "annual report", "sanction", "sanctions", "award", "awards", "appreciation", "General Meeting of Shareholders", "Law No. 40 of 2007", "budget"],
  "csr-id-pp47-leks": ["natural resources", "annual work plan", "propriety", "fairness", "cost of the company", "costs of the company", "annual report", "sanction", "sanctions", "award", "awards", "appreciation", "General Meeting of Shareholders", "Law No. 40 of 2007", "budget"],
  "csr-ph-mgb-sdmp": ["Social Development and Management Program", "SDMP", "1.5%", "1.5 percent", "operating cost", "operating costs", "operating expenses", "host and neighboring communities", "host communities", "DAO 2010-21", "Administrative Order", "1.5", "operating", "host"],
  "csr-ph-denr-sdmp": ["Social Development and Management Program", "SDMP", "1.5%", "1.5 percent", "operating cost", "operating costs", "operating expenses", "host and neighboring communities", "host communities", "DAO 2010-21", "Administrative Order", "1.5", "operating", "host"],
  "csr-ph-inq-sdmp": ["Social Development and Management Program", "SDMP", "1.5%", "1.5 percent", "operating cost", "operating costs", "operating expenses", "host and neighboring communities", "host communities", "DAO 2010-21", "Administrative Order", "1.5", "operating", "host"],
  "csr-ph-trib-sdmp": ["Social Development and Management Program", "SDMP", "1.5%", "1.5 percent", "operating cost", "operating costs", "operating expenses", "host and neighboring communities", "host communities", "DAO 2010-21", "Administrative Order", "1.5", "operating", "host"],
  // Philippines
  "csr-ph-dao-leap": ["Social Development and Management Program", "SDMP", "1.5%", "one and a half percent", "operating cost", "host and neighboring communities", "Administrative Order", "2010-21"],
  "csr-ph-dao-2010-21": ["Social Development and Management Program", "SDMP", "one and a half percent", "1.5%", "1.5 percent", "operating cost", "host and neighboring communities", "host communities", "Information, Education and Communication", "health", "livelihood", "Development of Mining Technology"],
  "csr-ph-mb-sdmp": ["SDMP", "Social Development and Management Program", "1.5 percent", "operating expenses", "operating costs", "host communities", "Sustainable Development Goals", "28 billion"],
  "csr-ph-tribune": ["CSR", "SEC", "reporting", "sustainability", "Memorandum Circular"],
  "csr-ph-sure": ["sustainability report", "Sustainability Report", "comply or explain", "publicly listed", "climate"],
  "csr-ph-mc16": ["Memorandum Circular No. 16", "PFRS S1", "PFRS S2", "sustainability", "publicly listed", "climate-related"],
  "csr-ph-sm": ["Philippines", "SEC", "sustainability", "Memorandum Circular", "ESG", "PFRS"],
  "csr-ph-ifrs": ["Philippines", "IFRS S1", "IFRS S2", "Securities and Exchange Commission", "publicly listed"],
  // Sri Lanka
  "csr-lk-ifrs": ["Sri Lanka", "SLFRS S1", "SLFRS S2", "IFRS S1", "IFRS S2", "listed", "CA Sri Lanka", "Institute of Chartered Accountants of Sri Lanka"],
  "csr-lk-cse": ["sustainability", "Colombo Stock Exchange", "listed", "voluntary", "reporting", "community"],
  "csr-lk-gri": ["Sri Lanka", "sustainability reporting", "GRI", "CSR", "corporate social responsibility", "listed"],
  "csr-lk-csf": ["Sri Lanka", "disclosure", "climate", "listed", "SLFRS"],
  "csr-lk-ira": ["qualifying payment", "approved charitable institution", "approved charity", "donation", "one-fifth", "Government"],
  "csr-lk-rsf": ["Rebuilding Sri Lanka Fund", "donation", "deduction", "qualifying payment", "companies"],
  "csr-lk-kpmg-2026": ["approved charitable institution", "donation", "qualifying payment", "Inland Revenue (Amendment) Act"],
  // Thailand
  "csr-th-onereport": ["One Report", "56-1", "sustainability", "ESG", "community", "social", "environmental", "climate", "human rights"],
  "csr-th-tilleke": ["56-1 One Report", "One Report", "sustainability", "2022", "listed companies", "ESG"],
  "csr-th-sm": ["Thailand", "One Report", "SEC", "ISSB", "sustainability", "SET50", "2026", "2027"],
  "csr-th-ifrs": ["Thailand", "IFRS S1", "IFRS S2", "SEC", "listed", "2026", "2027", "SET50"],
  "csr-th-sec-cg": ["Corporate Social Responsibility", "CSR", "SEC", "guideline", "sustainability"],
  "csr-th-diw-gi": ["Green Industry", "CSR-DIW", "Green Culture", "Green Network", "Level", "Department of Industrial Works"],
  "csr-th-nation-gi": ["green industry", "Green Industry", "CSR-DIW", "Department of Industrial Works", "social responsibility"],
};

const need = T ? T.termsBySource() : {}, prevF = path.join(OUT, "sources.json");
const prev = fs.existsSync(prevF) ? new Map(JSON.parse(fs.readFileSync(prevF, "utf8")).map(s => [s.id, s])) : new Map();
if (T) {
  const missing = Object.keys(need).filter(s => !SRC[s] && !s.startsWith("cx-") && !Object.values(T.ALIAS).includes(s));
  if (missing.length) throw new Error(`lines cite sources not staged here and not aliased: ${missing.join(", ")}`);
}
const out = Object.entries(SRC).map(([id, [title, publisher, year, kind, url]]) => {
  const expect = [...new Set([...(need[id] || []), ...(PROBE[id] || [])])];
  const r = { type: "source", id, title, publisher, year, kind, url, expect, note: NOTE };
  const p = prev.get(id); if (p) ["resolved", "archive"].forEach(k => { if (p[k]) r[k] = p[k]; });
  return r;
});
fs.mkdirSync(OUT, { recursive: true });
fs.writeFileSync(prevF, JSON.stringify(out, null, 1) + "\n");
fs.writeFileSync(path.join(OUT, "README.md"), `# ${BATCH}\n\nSources behind /understand/csr/, staged by research/2026-12/csr-heat/stage.js. Run verify-sources.yml with month ${BATCH}. Each line on the page names the terms it rests on (tools/csr-text.js); extra terms are probes of other wordings. Not published from the inbox.\n`);
console.log(`staged ${out.length} sources in data/inbox/${BATCH}/ (${out.reduce((n, r) => n + r.expect.length, 0)} terms)`);
module.exports = { SRC };
