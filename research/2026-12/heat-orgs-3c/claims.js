// Common Shade: wave C of briefs/heat-organisations-wave-3-prompt.md, the institutions that set cooling standards
// (labels and minimum efficiency for air conditioners and fans) in the places the site covers, read on the owner's
// decisions of 10 December 2026. No page for any institution: each line joins the standards list on the cooling trap
// (`page` and `at`; tools/org-lines.js gathers every wave) and shows only when found() in tools/source-gate.js confirms
// every term it names in batch 2026-12-heat-orgs-3c (stage.js stages every document below; verify-sources.yml checks
// them). A standard's steps (announced, adopted, effective) become Signals records through signals.js beside this file.
// Rules kept here: an institution's levels are reported as its own, never compared across countries or ranked; a
// target, a proposal or an expectation says so; a label or a minimum is a rule for what is sold, not proof that
// households can afford or reach a cooler room. No person is named. Lines are in the site's words. What was read and
// left out is in MAP.md and dropped.md beside this file.
"use strict";
const SOURCES = [
  { id: "w3c-esdm-skem", publisher: "Ministry of Energy and Mineral Resources (ESDM), Indonesia", tier: 1, year: 2023, date: "2023-11-14", kind: "Ministry press release (in Indonesian)",
    title: "Tingkatkan Efisiensi Energi, Pemerintah Terus Perbarui Nilai SKEM",
    url: "https://esdm.go.id/en/media-center/news-archives/tingkatkan-efisiensi-energi-pemerintah-terus-perbarui-nilai-skem" },
  { id: "w3c-egat-label", publisher: "Electricity Generating Authority of Thailand (EGAT)", tier: 1, year: 2025, date: "2025-09-24", kind: "News release",
    title: "30 years of Energy-saving Label No.5 to drive Thailand toward a green and sustainable future",
    url: "https://www.egat.co.th/home/en/?p=19566" },
  { id: "w3c-slsea-lab", publisher: "Sri Lanka Sustainable Energy Authority (SLSEA)", tier: 1, year: 2025, date: "2025-06-04", kind: "Presentation at the Asia Clean Energy Forum",
    title: "A Korea - Sri Lanka Cooperation Model for Sustainable Energy Transition",
    url: "https://asiacleanenergyforum.adb.org/wp-content/uploads/2025/06/1.3_ACEF-Korea-Sri-Lanka-Cooperation-02Jun2025.pdf" },
  { id: "w3c-ieefa-bd", publisher: "Institute for Energy Economics and Financial Analysis (IEEFA)", tier: 3, year: 2026, date: "2026-11", kind: "Report (household survey and estimates)",
    title: "Household space cooling in Bangladesh: Role of energy-efficient fans",
    url: "https://ieefa.org/sites/default/files/2026-11/Household%20space%20cooling%20energy%20demand%20in%20Bangladesh.pdf" },
  { id: "w3c-ace-cool", publisher: "ASEAN Centre for Energy (ACE), with UNEP United for Efficiency", tier: 2, year: 2025, date: "2025-06", kind: "Workshop report",
    title: "2nd Regional Workshop: ASEAN Cool Initiative", url: "https://aseanenergy.org/articles/2nd-regional-workshop-asean-cool-initiative" },
  { id: "w3c-ace-path", publisher: "ASEAN Centre for Energy (ACE)", tier: 2, year: 2025, date: "2025-05-19", kind: "Blog",
    title: "ASEAN's Path to Harmonised Air Conditioner Standards: Progress, Challenges, and Economic Implications",
    url: "https://aseanenergy.org/blogs/aseans-path-to-harmonised-air-conditioner-standards-progress-challenges-and-economic-implications" },
  { id: "w3c-bee-24", publisher: "Bureau of Energy Efficiency (BEE), India", tier: 1, year: 2021, date: "2021-09-08", kind: "Star labelling schedule",
    title: "Schedule 24: Light Commercial Air conditioners", url: "https://beeindia.gov.in/sites/default/files/Schedule_24_LCAC.pdf" },
];
const ABOUT = {
  "w3c-esdm-skem": ["Tingkatkan Efisiensi Energi, Pemerintah Terus Perbarui Nilai SKEM"],
  "w3c-egat-label": ["30 years of Energy-saving Label No.5"],
  "w3c-slsea-lab": ["Sri Lanka Sustainable Energy Authority"],
  "w3c-ieefa-bd": ["Household space cooling in Bangladesh"],
  "w3c-ace-cool": ["ASEAN Cool Initiative"],
  "w3c-ace-path": ["Harmonised Air Conditioner Standards"],
  "w3c-bee-24": ["Light Commercial Air conditioners"],
};
const LINES = [
  { key: "c3IdSkem", page: "cooling-trap", at: "standards", src: "w3c-esdm-skem",
    text: "Indonesia has set a minimum energy performance standard for air conditioners since 2015; a ministerial decree signed on 23 October 2023 raised it to a seasonal efficiency (CSPF) of at least 3.4, and the energy ministry says it reviews the level from time to time partly so that low-efficiency units are not dumped on its market.",
    terms: ["sejak tahun 2015 melalui Permen ESDM 7/2015", "diteken pada tanggal 23 Oktober 2023", "minimal 3,4", "dumping AC"] },
  { key: "c3ThLabel", page: "cooling-trap", at: "standards", src: "w3c-egat-label",
    text: "Thailand's energy ministry decided to combine EGAT's Energy-saving Label No.5, in use for 30 years, with the energy department's own efficiency label; the new label covers 45 products and was set to reach the market on 16 January 2026.",
    terms: ["combine these two labels", "DEDE’s Energy Efficiency Label", "The new version of Label No.5 covers 45 products", "launched to the market on January 16, 2026"] },
  { key: "c3LkLab", page: "cooling-trap", at: "standards", src: "w3c-slsea-lab",
    text: "Sri Lanka had air conditioner efficiency standards but no facility to test against them; a test laboratory opened in November 2024, and the energy authority expects a mandatory label for air conditioners to follow.",
    terms: ["Lack of test facility to test energy efficiency of air conditioners", "Standards are already published", "The test facility was opened in November 2024", "mandatory labelling programme is expected to be initiated"] },
  { key: "c3BdFans", page: "cooling-trap", at: "standards", src: "w3c-ieefa-bd",
    text: "In a survey of 435 households in Bangladesh, IEEFA found fewer than 2% using efficient brushless (BLDC) fans; an efficient fan cost BDT 5,000 to 6,300 against about BDT 2,000 for an ordinary one, and the report suggests the energy authority finalise standards and labels for fans. Its savings figures are estimates.",
    terms: ["surveys 435 households", "less than 2% of the households use energy-efficient Brushless Direct Current (BLDC) fans", "BLDC fans cost between BDT5,000 (USD40.7) and BDT6,300", "BDT2,000 (USD16.3) cost of an energy-inefficient fan", "finalise standards and labels for fans"] },
  { key: "c3AseanTarget", page: "cooling-trap", at: "standards", src: "w3c-ace-cool",
    text: "ASEAN's regional policy roadmap for room air conditioners sets a minimum efficiency target of CSPF 6.09; at a June 2025 workshop hosted by the Philippines' Department of Energy, eight member states reviewed their progress, testing and the mutual recognition of test results.",
    terms: ["10 - 11 June 2025", "MEPS) target of CSPF 6.09 for Room Air Conditioners (RACs)", "hosted by the Department of Energy (DOE) Philippines", "eight (8) ASEAN Member States", "Mutual Recognition Agreement (MRA)"] },
  { key: "c3AseanPrice", page: "cooling-trap", at: "standards", src: "w3c-ace-path",
    text: "The ASEAN Centre for Energy notes that higher standards lower running costs over an air conditioner's life, but that higher purchase prices could burden households if standards rise too quickly; Cambodia, Lao PDR and Myanmar have no mandatory minimum yet.",
    terms: ["initial higher purchase prices could potentially burden consumers if implemented too rapidly", "Cambodia, Lao PDR, and Myanmar have some enabling environments in the absence of mandatory measures for MEPS"] },
  { key: "c3In24", page: "cooling-trap", at: "standards", src: "w3c-bee-24",
    text: "India's star labelling rules require every star-labelled room air conditioner to ship with a default temperature setting of 24 °C, as BEE's 2021 schedule for light commercial air conditioners restates.",
    terms: ["8th September, 2021", "All star labelled room air conditioners", "shall have a default setting of 24"] },
];
const termsBySource = () => { const o = {}; for (const [k, v] of Object.entries(ABOUT)) (o[k] = o[k] || []).push(...v); LINES.forEach(l => (o[l.src] = o[l.src] || []).push(...l.terms)); for (const k in o) o[k] = [...new Set(o[k])]; return o; };
const line = key => LINES.find(l => l.key === key);
const on = page => LINES.filter(l => l.page === page);
const source = id => SOURCES.find(s => s.id === id);
module.exports = { SOURCES, ABOUT, LINES, termsBySource, line, on, source };
