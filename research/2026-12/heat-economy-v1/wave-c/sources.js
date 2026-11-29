// Heat economy wave C (health and care, food and farming): sources read in full through Europe PMC, found by the logged
// searches in search-log.json. Each `url` is the Europe PMC full-text record (publisher pages block automated reading);
// `expect` lists the exact words the flows in data/heat-economy/flows-wave-c.json rest on. Authors are not named.
"use strict";
const E = id => `https://www.ebi.ac.uk/europepmc/webservices/rest/${id}/fullTextXML`;
module.exports = [
 { id: "hx-c-th-admissions", title: "Association of cause-specific hospital admissions with high and low temperatures in Thailand: a nationwide time series study", publisher: "The Lancet Regional Health: Western Pacific", year: 2024, url: E("PMC11000193"), kind: "study", where: "Thailand", licence: "not stated in the full-text record",
   expect: ["6.71%", "4.50%", "Hot temperatures were responsible for most of the AFs of hospital admissions", "The burden of hospital admissions was greater in females and in children and adolescents", "77 provinces in Thailand"] },
 { id: "hx-c-in-psych", title: "Impact of heatwaves on depression and anxiety in India: A time-series analysis", publisher: "Bioinformation", year: 2025, url: E("PMC13018346"), kind: "study", where: "India", licence: "not stated in the full-text record",
   expect: ["On heatwave days, daily admissions for depression rose from 2.3 to 2.6, a 13% increase", "Combined psychiatric admissions rose by 11%", "at a tertiary hospital over a two-year period"] },
 { id: "hx-c-in-heatstroke", title: "Heat stroke during the 2025 summer heatwave in Northwestern India: A tertiary care emergency department case series", publisher: "Turkish Journal of Emergency Medicine", year: 2026, url: E("PMC13722347"), kind: "study", where: "India", licence: "not stated in the full-text record",
   expect: ["The average length of hospital stay was 8.3", "four patients required renal replacement therapy", "10 consecutive patients diagnosed with heat stroke", "2025 summer heatwave"] },
 { id: "hx-c-tn-women", title: "High heat exposure and climate anxiety among rural women in Tamil Nadu: health and social impacts", publisher: "BMC Public Health", year: 2026, url: E("PMC13440180"), kind: "study", where: "India", licence: "CC BY-NC-ND 4.0",
   expect: ["85% women exposed above the WBGT", "independently predicted impaired household functioning, including reduced caregiving capacity"] },
 { id: "hx-c-sea-attribution", title: "Attributing climate-related health burdens in Southeast Asia: a scoping review", publisher: "The Lancet Regional Health: Western Pacific", year: 2026, url: E("PMC13524647"), kind: "review", where: "Southeast Asia", licence: "not stated in the full-text record",
   expect: ["was associated with up to 8.61% of mortality in Bangkok", "approximately 4.5% of global climate"] },
 { id: "hx-c-sasia-burden", title: "Disease burden attributable to high temperature between 1990 and 2021 in South Asia and Southeast Asia, with projections to 2045", publisher: "Tropical Medicine and Health", year: 2025, url: E("PMC12573994"), kind: "study", where: "South and Southeast Asia", licence: "CC BY 4.0",
   expect: ["The population above 55 and below 5 years in South Asia and Southeast Asia experienced higher disease burden attributed to high temperature"] },
 { id: "hx-c-haryana-milk", title: "Effect of climate change on milk production and yield of buffalo, indigenous cattle and crossbred cattle in Haryana, India", publisher: "Scientific Reports", year: 2026, url: E("PMC13578687"), kind: "study", where: "India", licence: "CC BY-NC-ND 4.0",
   expect: ["during July and August significantly reduce milk production", "3.2 million tonnes of losses in milk, which is worth 2661 crore", "1,148 villages were surveyed", "combined with elevated humidity"] },
 { id: "hx-c-bd-fish", title: "Postharvest Losses Along the Small-Scale Fish Value Chain in Bangladesh: Perceptions, Determinants and Implications for Food Security", publisher: "Food Science & Nutrition", year: 2026, url: E("PMC13150061"), kind: "study", where: "Bangladesh", licence: "CC BY 4.0",
   expect: ["incurred about 10% and 12% at the farmer and trader levels", "including high temperatures", "lack of storage facilities"] },
 { id: "hx-c-asia-rice-labour", title: "Regional disparities and seasonal differences in climate risk to rice labour", publisher: "Environmental Research Letters", year: 2021, url: E("PMC8592055"), kind: "study", where: "Asia", licence: "CC BY 4.0",
   expect: ["prevents a clear reduction in labour capacity of 1% across all Asia and 2% across Southeast Asia", "affecting the livelihoods of around 100 million people", "rice labour is especially vulnerable in Indonesia, the Philippines, Bangladesh, and the Indian states of West Bengal and Kerala", "Limiting global warming to 1.5", "rice harvests across Asia"] }
];
