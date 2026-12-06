#!/usr/bin/env node
// Stages the sources behind /understand/corporate-esg/ and /act/workplace-heat-law/, from two briefings the owner
// shared on 6 December 2026 (an ESG governance audit on extreme heat and a review of workplace heat stress law in Asia;
// their libraries are summarised in sources-as-shared.json here). tools/esg-workplace-text.js names, for every line,
// the source and the terms it rests on; PROBE below adds other wordings of the same facts, so a run shows which wording
// the source uses (a probe term is never shown unless a line names it). verify-sources.yml with month
// 2026-12-esg-workplace checks them, and a line shows only when every term it names was found. A source already checked
// in an earlier batch keeps its id (ALIAS in the text module) and is not staged again.
//   node research/2026-12/esg-workplace/stage.js
"use strict";
const fs = require("fs"), path = require("path");
const ROOT = path.join(__dirname, "..", "..", "..");
const BATCH = "2026-12-esg-workplace", OUT = path.join(ROOT, "data", "inbox", BATCH);
const T = require("../../../tools/esg-workplace-text.js");
const NOTE = "Staged from two briefings on corporate ESG reporting and workplace heat stress law in Asia, shared by the owner on 6 December 2026, to check each source opens and holds these terms before the site uses it. Not published from the inbox.";

// id: [title, publisher, year, kind, url]
const SRC = {
  "ew-sebi-2023": ["BRSR Core: Framework for assurance and ESG disclosures for value chain", "Securities and Exchange Board of India", 2023, "official", "https://www.sebi.gov.in/legal/circulars/jul-2023/brsr-core-framework-for-assurance-and-esg-disclosures-for-value-chain_73854.html"],
  "ew-sebi-2025": ["Measures to facilitate ease of doing business with respect to framework for assurance or assessment, ESG disclosures for value chain", "Securities and Exchange Board of India", 2025, "official", "https://www.sebi.gov.in/sebi_data/attachdocs/mar-2025/1743159419610.pdf"],
  "ew-sebi-brsr-format": ["Business Responsibility and Sustainability Report format and guidance note", "Securities and Exchange Board of India", 2021, "official", "https://www.sebi.gov.in/sebi_data/commondocs/may-2021/Business%20responsibility%20and%20sustainability%20reporting%20by%20listed%20entitiesAnnexure2_p.PDF"],
  "ew-ifrs-s2": ["IFRS S2 Climate-related Disclosures", "IFRS Foundation", 2023, "official", "https://www.ifrs.org/issued-standards/ifrs-sustainability-standards-navigator/ifrs-s2-climate-related-disclosures/"],
  "ew-acra-2025": ["Extended timelines for most climate reporting requirements to support companies", "Accounting and Corporate Regulatory Authority and SGX RegCo, Singapore", 2025, "official", "https://www.acra.gov.sg/news-events/news-announcements/887/"],
  "ew-eu-omnibus": ["Omnibus I: the European Union concludes CSDDD and CSRD reforms", "Clifford Chance", 2026, "independent", "https://www.cliffordchance.com/insights/resources/blogs/business-and-human-rights-insights/2026/02/omnibus-i-the-european-union-concludes-csddd-and-csrd-reforms.html"],
  "ew-eu-csddd": ["Corporate sustainability due diligence", "European Commission", 2026, "official", "https://commission.europa.eu/topics/business-and-industry/company-law-and-corporate-governance/corporate-sustainability-due-diligence_en"],
  "ew-cdp-2026": ["Disclosure 2026", "CDP", 2026, "industry", "https://www.cdp.net/en/disclosure-2026"],
  "ew-lse-wp429": ["Sustainability-linked finance: a lever for firm-level resilience innovation (Working Paper 429)", "Grantham Research Institute, LSE", 2025, "independent", "https://www.lse.ac.uk/granthaminstitute/wp-content/uploads/2025/09/working-paper-429-Resendiz-et-al.pdf"],
  "ew-aiib-ar": ["Adaptation and Resilience Bonds: market study", "Asian Infrastructure Investment Bank", 2026, "multilateral", "https://www.aiib.org/en/projects/details/2026/_download/Multicountry/AIIB-Adaptation-and-Resilience-Bonds-vFF.pdf"],
  "ew-ilo-2024": ["Heat at work: Implications for safety and health", "International Labour Organization", 2024, "multilateral", "https://www.ilo.org/sites/default/files/2024-07/ILO_OSH_Heatstress-R16.pdf"],
  "ew-accord-pilot": ["Accord pilot assesses heat stress risks at garment factories in Bangladesh and Pakistan", "International Accord for Health and Safety in the Textile and Garment Industry", 2026, "industry", "https://internationalaccord.org/accord-pilot-heat-stress-risks-garment-factories-bangladesh-pakistan/"],
  "ew-nyu-too-hot": ["Too Hot to Ignore: Extreme Heat in Garment Supply Chains", "NYU Stern Center for Business and Human Rights", 2026, "independent", "https://bhr.stern.nyu.edu/publication/too-hot-to-ignore-extreme-heat-in-garment-supply-chains/"],
  "ew-my-dosh-2016": ["Guidelines on heat stress management at workplace", "Department of Occupational Safety and Health, Malaysia", 2016, "official", "https://dosh.gov.my/wp-content/uploads/2026/03/ve_gl_heat-stress-management-at-wplace-2016.pdf"],
  "ew-my-ktp": ["Occupational Safety and Health in Malaysia: what every SME needs to know", "KTP Consulting", 2026, "independent", "https://www.ktp.com.my/blog/osh-2024/22oct26"],
  "ew-my-rajah": ["Too Hot to Handle? Legal Realities of Workplace Heat Stress", "Rajah & Tann Asia", 2026, "independent", "https://www.rajahtannasia.com/viewpoints/too-hot-to-handle-legal-realities-of-workplace-heat-stress/"],
  "ew-ph-la20": ["Labor Advisory No. 20, Series of 2026: Guidelines on the prevention and management of heat stress during El Niño and other periods of extreme heat", "Department of Labor and Employment, Philippines", 2026, "official", "https://bwc.dole.gov.ph/wp-content/uploads/2026/10/Labor-Advisory-No.-20-26-Guidelines-on-the-Prevention-and-Management-of-Heat-Stress-During-El-Nino-and-Other-Periods-of-Extreme-Heat.pdf"],
  "ew-ph-la19": ["Labor Advisory No. 19, Series of 2026: Guidelines on the compensability of heat stress and heat-related illnesses under the Employees' Compensation Program", "Department of Labor and Employment, Philippines", 2026, "official", "https://bwc.dole.gov.ph/wp-content/uploads/2026/10/LA-19-26-Guidelines-on-the-Compensability-of-Heat-Stress-Heat-Related-Illnesses-Under-the-Employees-Compensation-Program-During-El-Nino-Other-Periods-of-Extreme-Heat.pdf"],
  "ew-id-permenaker": ["Peraturan Menteri Ketenagakerjaan Nomor 5 Tahun 2018 tentang Keselamatan dan Kesehatan Kerja Lingkungan Kerja", "Ministry of Manpower, Indonesia", 2018, "official", "https://jdih.kemnaker.go.id/asset/data_puu/Permen_5_2018.pdf"],
  "ew-vn-qcvn": ["QCVN 26:2016/BYT National technical regulation on microclimate: permissible values of microclimate in the workplace", "Ministry of Health, Viet Nam", 2016, "official", "https://aigavn.com.vn/wp-content/uploads/2021/06/26_2016_TT-BYT_ON-NATIONAL-TECHNICAL-REGULATION-ON-MICROCLIMATE-PERMISSIBLE-VALUE-OF-MICROCLIMATE-IN-THEWORKPLACE-E.pdf"],
  "ew-th-enviliance": ["Thailand amends requirements on heat, noise and lighting", "Enviliance ASIA", 2026, "independent", "https://enviliance.com/regions/southeast-asia/th/report_5312"],
  "ew-in-taxmann": ["Govt notifies enforcement of the Occupational Safety, Health and Working Conditions Code", "Taxmann", 2025, "independent", "https://www.taxmann.com/post/blog/govt-notifies-enforcement-of-occupational-safety-health-working-conditions-code"],
  "ew-in-odisha": ["Odisha heatwave: state government bars outdoor labour work from 11 am to 3 pm", "The New Indian Express", 2026, "independent", "https://www.newindianexpress.com/states/odisha/2026/Mar/24/odisha-heatwave-state-govt-bars-outdoor-labour-work-from-11-am-to-3-pm"],
  "ew-pk-factories": ["The Factories Act, 1934", "Government of Pakistan (ILO NATLEX copy)", 1934, "official", "https://natlex.ilo.org/dyn/natlex2/natlex2/files/download/35384/PAK35384%20Eng.pdf"],
  "ew-vn-vnniosh": ["Microclimate: permissible value of microclimate in the workplace", "Viet Nam National Institute of Occupational Safety and Health", 2016, "official", "https://vnniosh.vn/en/microclimate-permissible-value-of-microclimate-in-the-workplace/"],
  "ew-pk-factories-2": ["The Factories Act, 1934 (copy)", "Government of Pakistan", 1934, "official", "https://vertexhseservices.com/storage/2022/09/Pakistan-Factories-Act-1934.pdf"],
  "ew-bd-labour": ["Bangladesh Labour Act, 2006 (English, up to 2018)", "Government of Bangladesh (MCCI copy)", 2006, "official", "https://mccibd.org/wp-content/uploads/2021/09/Bangladesh-Labour-Act-2006_English-Upto-2018.pdf"],
  "ew-iso-7243": ["ISO 7243:2017 Ergonomics of the thermal environment: assessment of heat stress using the WBGT index", "International Organization for Standardization", 2017, "official", "https://files.isec.pt/DOCUMENTOS/SERVICOS/BIBLIO/Documentos%20de%20acesso%20remoto/ISO_7243_2017.pdf"],
  "ew-ilo-c193": ["Convention concerning decent work in the platform economy (C193)", "International Labour Organization", 2026, "multilateral", "https://www.ilo.org/sites/default/files/2026-06/ILC114-Instrument%20C.193-EN.pdf"],
  "ew-sg-pwa": ["Platform Workers Act: what it covers", "Ministry of Manpower, Singapore", 2025, "official", "https://www.mom.gov.sg/employment-practices/platform-workers-act/what-it-covers"],
  "ew-my-isis-gig": ["Malaysia's Gig Workers Act", "Institute of Strategic and International Studies (ISIS) Malaysia", 2026, "independent", "https://www.isis.org.my/wp-content/uploads/2026/07/Gig-Workers-Bill-Malaysia_090726_online.pdf"],
};
// other wordings of the same facts, so the run shows which one each source uses; lines name only what was found
const PROBE = {
  "ew-sebi-2023": ["value chain", "top 1000", "reasonable assurance of BRSR Core"],
  "ew-sebi-2025": ["Assurance or Assessment", "value chain", "voluntary", "top 250", "two percent", "2%"],
  "ew-sebi-brsr-format": ["safety related incidents", "Lost Time Injury Frequency Rate (LTIFR)", "work-related injury", "Workers"],
  "ew-ifrs-s2": ["climate-related physical risks", "climate-related risks and opportunities", "acute", "chronic"],
  "ew-acra-2025": ["Extended timelines", "Scope 1 and Scope 2", "STI", "ISSB"],
  "ew-eu-omnibus": ["CSRD", "5,000 employees", "EUR 1.5 billion", "€1.5 billion", "2029", "civil liability", "3%"],
  "ew-eu-csddd": ["adverse impacts", "human rights", "chain of activities", "5,000", "1.5 billion", "2029"],
  "ew-cdp-2026": ["22,000", "companies", "heat stress", "adaptation"],
  "ew-lse-wp429": ["701", "Sustainability-linked", "KPIs", "covenants", "resilience"],
  "ew-aiib-ar": ["adaptation and resilience", "5.6%", "USD 1.5 trillion", "use of proceeds"],
  "ew-ilo-2024": ["22.85", "18 970", "18,970 deaths", "74.7 per cent", "71 per cent", "excessive heat"],
  "ew-accord-pilot": ["Bangladesh", "heat stress risks", "pilot", "garment factories"],
  "ew-nyu-too-hot": ["extreme heat", "supply chains", "brands", "suppliers"],
  "ew-my-dosh-2016": ["HEAT STRESS", "Wet Bulb Globe Temperature", "workplace", "acclimatization", "acclimatisation"],
  "ew-my-ktp": ["1 June 2024", "RM500,000", "RM 500,000", "Occupational Safety and Health (Amendment) Act 2022", "HIRARC"],
  "ew-my-rajah": ["24 September 2026", "24 Sep 2026", "September 24, 2026", "OSHA 1994", "OSHA", "employers", "heat stress", "Malaysia", "HIRARC", "WBGT"],
  "ew-ph-la20": ["LABOR ADVISORY NO. 20", "heat index", "Heat Index", "El Niño", "riders"],
  "ew-ph-la19": ["LABOR ADVISORY NO. 19", "compensable", "Employees' Compensation Program", "heat stroke", "heatstroke"],
  "ew-id-permenaker": ["ISBB", "Indeks Suhu Basah dan Bola", "iklim kerja", "NOMOR 5 TAHUN 2018"],
  "ew-vn-qcvn": ["QCVN 26:2016", "MICROCLIMATE", "permissible", "workplace"],
  "ew-th-enviliance": ["heat", "noise", "lighting", "WBGT", "Thailand"],
  "ew-in-taxmann": ["21 November 2025", "21st November 2025", "Occupational Safety, Health and Working Conditions Code, 2020", "Labour Codes"],
  "ew-in-odisha": ["11 am to 3 pm", "11 am and 3 pm", "outdoor labour", "Odisha"],
  "ew-pk-factories": ["Ventilation and temperature", "ventilation", "temperature"],
  "ew-bd-labour": ["Ventilation and temperature", "ventilation", "temperature"],
  "ew-vn-vnniosh": ["QCVN 26:2016/BYT", "microclimate", "permissible", "workplace"],
  "ew-pk-factories-2": ["Ventilation and temperature", "ventilation", "temperature"],
  "ew-iso-7243": ["WBGT", "natural wet-bulb temperature", "globe temperature", "metabolic rate"],
  "ew-ilo-c193": ["platform economy", "Convention", "occupational safety and health", "platform workers"],
  "ew-sg-pwa": ["work injury compensation", "Work Injury Compensation", "platform workers", "delivery"],
  "ew-my-isis-gig": ["Gig Workers", "Gig Workers Act", "Malaysia", "SOCSO", "social security"],
};

const need = T.termsBySource(), prevF = path.join(OUT, "sources.json");
const prev = fs.existsSync(prevF) ? new Map(JSON.parse(fs.readFileSync(prevF, "utf8")).map(s => [s.id, s])) : new Map();
// nx- sources are staged by research/2026-12/new-pages-100x/stage-esg-workplace.js (the primary texts, batch 2026-12-100x-esg-workplace)
const missing = Object.keys(need).filter(s => !SRC[s] && !Object.values(T.ALIAS).includes(s) && !s.startsWith("nx-"));
if (missing.length) throw new Error(`lines cite sources not staged here and not aliased: ${missing.join(", ")}`);
const out = Object.entries(SRC).map(([id, [title, publisher, year, kind, url]]) => {
  const expect = [...new Set([...(need[id] || []), ...(PROBE[id] || [])])];
  const r = { type: "source", id, title, publisher, year, kind, url, expect, note: NOTE };
  const p = prev.get(id); if (p) ["resolved", "archive"].forEach(k => { if (p[k]) r[k] = p[k]; });
  return r;
});
fs.mkdirSync(OUT, { recursive: true });
fs.writeFileSync(prevF, JSON.stringify(out, null, 1) + "\n");
fs.writeFileSync(path.join(OUT, "README.md"), `# ${BATCH}\n\nSources behind /understand/corporate-esg/ and /act/workplace-heat-law/, staged by research/2026-12/esg-workplace/stage.js. Run verify-sources.yml with month ${BATCH}. Each line on the pages names the terms it rests on (tools/esg-workplace-text.js); extra terms are probes of other wordings. Not published from the inbox.\n`);
console.log(`staged ${out.length} sources in data/inbox/${BATCH}/ (${out.reduce((n, r) => n + r.expect.length, 0)} terms)`);
