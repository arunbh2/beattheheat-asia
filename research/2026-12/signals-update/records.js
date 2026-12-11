// Common Shade: the Signals update of 11 December 2026 (the owner's request: deep research and update the Signals page).
// One list of sources, each with the exact words its use rests on (read from the page itself on 11 December 2026), staged by
// stage.js in data/inbox/2026-12-signals-update/ and checked by verify-sources.yml (month: 2026-12-signals-update). apply.js
// writes a record or a step only when every term it names was found; otherwise nothing is written.
"use strict";

const SOURCES = [
  { id: "su-ilo-news", title: "Tripartite experts agree on measures to protect workers and enterprises from weather-related risks", publisher: "International Labour Organization", year: 2026, date: "2026-04-28", kind: "News release", tier: 1,
    url: "https://www.ilo.org/resource/news/tripartite-experts-agree-measures-protect-workers-and-enterprises-weather",
    terms: ["first-ever conclusions on occupational safety and health (OSH) in extreme weather and changing weather patterns", "Adopted on 24 April", "more than 2.4 billion workers are exposed to excessive heat alone"] },
  { id: "su-ilo-conclusions", title: "Conclusions, Meeting of Experts on Occupational Safety and Health in Extreme Weather Events and Changing Weather Patterns", publisher: "International Labour Organization", year: 2026, date: "2026-06-03", kind: "Adopted conclusions", tier: 1,
    url: "https://www.ilo.org/sites/default/files/2026-06/MEEWE_AdoptedConclusion-EN.pdf",
    terms: ["Meeting of Experts on Occupational Safety and Health in Extreme Weather Events and Changing Weather Patterns", "heatwaves, cold waves"] },
  { id: "su-ilo-record", title: "Conclusions - Meeting of experts on occupational safety and health in extreme weather events and changing weather patterns", publisher: "International Labour Organization", year: 2026, date: "2026-06-03", kind: "Record of decisions page", tier: 1,
    url: "https://www.ilo.org/resource/record-decisions/conclusions-meeting-experts-occupational-safety-and-health-extreme-weather",
    terms: ["the Conclusions will be submitted to the ILO Governing Body for consideration"] },
  { id: "su-lancet-page", title: "The 2026 Global Report of the Lancet Countdown", publisher: "Lancet Countdown", year: 2026, date: "2026-10-27", kind: "Report page", tier: 1,
    url: "https://lancetcountdown.org/2026-report/",
    terms: ["146 experts from 71 collaborating institutions", "54 indicators"] },
  { id: "su-lancet-release", title: "The Lancet: Experts call for climate change to be declared a global health emergency, as many health impacts outpace climate action", publisher: "The Lancet, via EurekAlert!", year: 2026, date: "2026-10-27", kind: "News release", tier: 1,
    url: "https://eurekalert.org/news-releases/1148895",
    terms: ["27-Oct-2026", "heat was linked to a record 710,000 estimated deaths", "South-East Asia and Africa were hit hardest, with losses equivalent to 3.9% and 3.2% of GDP"] },
  { id: "su-accord-updates", title: "Updates: Accord Pilot Assesses Heat Stress Risks at Garment Factories in Bangladesh and Pakistan", publisher: "International Accord for Health and Safety in the Textile and Garment Industry", year: 2026, date: "2026-11-18", kind: "Updates page", tier: 1,
    url: "https://internationalaccord.org/author/newday",
    terms: ["Accord Pilot Assesses Heat Stress Risks at Garment Factories in Bangladesh and Pakistan", "implemented a Heat Stress Pilot between September and October 2026"] },
  { id: "su-accord-ecotextile", title: "Accord trials garment factory heat checks", publisher: "Ecotextile News", year: 2026, date: "2026-11-19", kind: "News report", tier: 3,
    url: "https://www.ecotextile.com/2026111967419/news/social-compliance-and-csr/accord-trials-garment-factory-heat-checks/",
    terms: ["assessed heat stress at 10 garment factories in Bangladesh and Pakistan", "prepares to bring heat risks into routine safety inspections", "the Accord has yet to publish its findings"] },
  { id: "su-dole-riders", title: "DOLE orders heat protection for delivery riders", publisher: "Daily Tribune", year: 2026, date: "2026-11-12", kind: "News report", tier: 3,
    url: "https://tribune.net.ph/2026/11/12/dole-orders-heat-protection-for-delivery-riders",
    terms: ["Labor Advisory No. 22, Series of 2026", "reduce, reschedule or suspend delivery assignments", "prohibits employers from imposing deductions"] },
  { id: "su-mom-measures", title: "Heat stress measures for outdoor work", publisher: "Ministry of Manpower, Singapore", year: 2026, date: "2026-12", kind: "Official guidance page", tier: 1,
    url: "https://www.mom.gov.sg/heat-stress-measures-for-outdoor-work",
    terms: ["enhancements made to the heat stress measures which are effective from 1 December 2026", "Provide suitable clothing that can mitigate or protect workers from excessive heat stress"] },
  { id: "su-wshc-measures", title: "Enhanced Heat Stress Measures for Outdoor Work", publisher: "Workplace Safety and Health Council, Singapore", year: 2026, date: "2026-08-28", kind: "Announcement", tier: 1,
    url: "https://www.tal.sg/wshc/media/announcements/2026/enhanced-heat-stress-measures-for-outdoor-work",
    terms: ["What Companies Must Do From 1 December 2026", "Employers will be required to implement four enhanced measures for workers exposed to heat"] },
  { id: "su-iied-cop31", title: "COP31: What happened and what next?", publisher: "International Institute for Environment and Development (IIED)", year: 2026, date: "2026-12-10", kind: "Analysis", tier: 2,
    url: "https://www.iied.org/cop31-what-happened-what-next",
    terms: ["The cover decision collapsed", "roadmap on heat resilience and sustainable cooling", "Antalya-to-Addis"] },
  { id: "su-carbonbrief-cop31", title: "COP31: Key outcomes agreed at the UN climate talks in Antalya", publisher: "Carbon Brief", year: 2026, date: "2026-11", kind: "Analysis", tier: 2,
    url: "https://www.carbonbrief.org/cop31-key-outcomes-agreed-at-the-un-climate-talks-in-antalya",
    terms: ["This makes COP31 the longest in history", "the global goal on adaptation"] },
  { id: "su-noaa-dec", title: "ENSO Diagnostic Discussion, 10 December 2026", publisher: "NOAA Climate Prediction Center", year: 2026, date: "2026-12-10", kind: "Bulletin", tier: 1,
    url: "https://www.cpc.ncep.noaa.gov/products/analysis_monitoring/enso_disc_dec2026/ensodisc.pdf",
    terms: ["10 December 2026", "have decreased to 1 in 4 in the November-January season", "strong-to-very strong El Niño is likely through January-March 2027"] },
  { id: "su-wmo-dec", title: "Record-breaking El Niño set to continue until at least March 2027", publisher: "World Meteorological Organization", year: 2026, date: "2026-12-03", kind: "Press release", tier: 1,
    url: "https://wmo.int/media/press-release/record-breaking-el-nino-set-continue-until-least-march-2027",
    terms: ["Press Release 3 December 2026", "strongest event since start of modern records in 1950", "Near-100% likelihood of El Niño conditions through March 2027"] }
];

const source = id => SOURCES.find(s => s.id === id);
module.exports = { BATCH: "2026-12-signals-update", SOURCES, source };
