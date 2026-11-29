#!/usr/bin/env node
// Common Shade, the heat economy brief, Phase 2 wave D (public budgets, finance and insurance, the wider economy,
// infrastructure): stages this wave's sources for checking on GitHub. Writes data/inbox/2026-12-heat-economy-wave-d/
// sources.json, one record per source with every term the checker has to find on its page; data/heat-economy/
// flows-wave-d.json cites these ids and terms, and a record shows only once every term it rests on was found.
//   node research/2026-12/heat-economy-v1/wave-d/stage.js   then run verify-sources.yml with 2026-12-heat-economy-wave-d
"use strict";
const fs = require("fs"), path = require("path");
const BATCH = "2026-12-heat-economy-wave-d", DIR = path.join(__dirname, "..", "..", "..", "..", "data", "inbox", BATCH), OUT = path.join(DIR, "sources.json");
const EPMC = id => `https://www.ebi.ac.uk/europepmc/webservices/rest/${id}/fullTextXML`;
const SOURCES = [
  { id: "hx-d-lse-parametric", title: "Leveraging parametric insurance for climate adaptation and resilience in India", publisher: "Grantham Research Institute, London School of Economics (policy brief)", year: 2026,
    url: "https://researchonline.lse.ac.uk/id/eprint/138979/1/Parametric_Insurance_in_India.pdf", kind: "report", where: "India",
    expect: ["covered the insurance premiums of 21,000 of SEWA members", "did not trigger any payouts, despite the fact that 2023 was the second-warmest year on record",
      "every participant received a payment of INR 400", "46,339 people (92% of participants) receiving payouts that ranged from INR 151 to INR 1,651",
      "In 2025, the programme was scaled up to cover 250,000 women", "insurance premiums may not be affordable to beneficiaries"] },
  { id: "hx-d-plos-cities", title: "How are Indian cities adapting to extreme heat? Insights on heat risk governance and incremental adaptation from ten Indian cities", publisher: "PLOS Climate", year: 2024,
    url: "https://journals.plos.org/climate/article/file?id=10.1371/journal.pclm.0000484&type=printable", kind: "study", where: "India",
    expect: ["India lacks a concrete financial architecture to combat extreme heat", "currently does not include heatwaves in the list of disasters that are eligible for assistance",
      "funding up to 10 percent of the State Disaster Response Funds", "low availability of flexible financing"] },
  { id: "hx-d-supply-chains", title: "Global supply chains amplify economic costs of future extreme heat risk", publisher: "Nature (Europe PMC full text, open access)", year: 2024,
    url: EPMC("PMC10972753"), kind: "study", where: "Global",
    expect: ["indirect losses due to economic disruptions cascading through supply chains", "total GDP losses in 2060 are 0.8% under SSP 119, 2.0% under SSP 245 and 3.9% under SSP 585",
      "labour productivity loss in West Africa and Southeast Asia"] },
  { id: "hx-d-power-outages", title: "Unequal power outages induced by natural disasters", publisher: "Europe PMC full text (open access)", year: 2025,
    url: EPMC("PMC12508443"), kind: "study", where: "India (cited context); China (study)",
    expect: ["electricity demand hit its highest level in 38 years due to high temperatures", "blackouts of up to eight hours a day in some regions"] },
  { id: "hx-d-bisp-kp", title: "Social protection and climate resilience among informal workers in Pakistan: a qualitative study of the Benazir income support programme", publisher: "BMC Public Health (Europe PMC full text, open access)", year: 2026,
    url: EPMC("PMC13700232"), kind: "study", where: "Khyber Pakhtunkhwa, Pakistan",
    expect: ["Every flood or heatwave brings new losses", "did not compensate for lost income or broader economic disruption", "support comes only every three months",
      "If heatwaves damaged their sewing machine or handcart, they should get help to replace those items"] },
  { id: "hx-d-maternal-haps", title: "Safeguarding maternal health against extreme heat in India: A policy analysis of state-level heat action plans", publisher: "International Journal of Gynecology and Obstetrics (Europe PMC full text, open access)", year: 2026,
    url: EPMC("PMC13173611"), kind: "study", where: "India",
    expect: ["We identified these strategies in 10 HAPs and zero SAPCCs", "representing 24% of total strategies"] },
  { id: "hx-d-burden-review", title: "The global burden of climate-sensitive health impacts: a systematic review of mortality, morbidity, and economic costs", publisher: "Pan African Medical Journal (Europe PMC full text, open access)", year: 2026,
    url: EPMC("PMC13581488"), kind: "review", where: "Global",
    expect: ["Heat-related labor losses reached 5.3% of global work hours", "US$671 billion in 2020", "Only 27% of World Health Organization (WHO) member States report fully funded health adaptation plans"] }
];
const prev = fs.existsSync(OUT) ? Object.fromEntries(JSON.parse(fs.readFileSync(OUT, "utf8")).map(r => [r.url, r])) : {};
const list = SOURCES.map(s => Object.assign({ type: "source" }, s, { archive: (prev[s.url] || {}).archive || undefined,
  note: "Staged from wave D of the heat economy brief to check the page opens and holds these terms before any record rests on it. Not published from the inbox." }));
fs.mkdirSync(DIR, { recursive: true });
fs.writeFileSync(OUT, JSON.stringify(list, null, 1) + "\n");
fs.writeFileSync(path.join(DIR, "README.md"), `# The heat economy, wave D (public budgets, finance and insurance, the wider economy, infrastructure): sources to check

Staged by research/2026-12/heat-economy-v1/wave-d/stage.js. Run .github/workflows/verify-sources.yml with
\`${BATCH}\`; it fills link-check.json and _excerpts.json. Nothing here is published; data/heat-economy/flows-wave-d.json
shows a record only when every term it rests on was found on its source.
`);
console.log(`staged ${list.length} sources, ${list.reduce((n, s) => n + s.expect.length, 0)} terms, in data/inbox/${BATCH}/sources.json`);
module.exports = SOURCES;
