// Common Shade: wave 2 of the research ecosystem work (5 December 2026). Each claim names the source keys and the exact
// terms it rests on; gate.js confirms a claim only when the source check (verify-sources.yml, month
// 2026-12-research-ecosystem-2) found every term. Only confirmed claims reach the site (confirmed.json).
"use strict";
const EPMC = id => `https://www.ebi.ac.uk/europepmc/webservices/rest/${id}/fullTextXML`;
const ABS = pmid => `https://www.ebi.ac.uk/europepmc/webservices/rest/search?query=EXT_ID:${pmid}%20AND%20SRC:MED&resultType=core&format=json`;
const sources = [
  // tools
  { key: "duct-nus", url: "https://fass.nus.edu.sg/srn/2024/01/08/cooling-singapore-2-0-digital-urban-climate-twin/", title: "Cooling Singapore 2.0: Digital Urban Climate Twin", publisher: "National University of Singapore", expect: ["Digital Urban Climate Twin", "Cooling Singapore"] },
  { key: "duct-sec", url: "https://sec.ethz.ch/research/cs.html", title: "Cooling Singapore", publisher: "Singapore-ETH Centre", expect: ["Cooling Singapore"] },
  { key: "hvi-iitd", url: "https://web.iitd.ac.in/~jay/publications/Energise23_UHIE.pdf", title: "Identifying the high urban heat vulnerability zones of a city", publisher: "IIT Delhi", expect: ["heat vulnerability", "zones"] },
  { key: "csi-cc", url: "https://www.climatecentral.org/climate-shift-index", title: "Climate Shift Index", publisher: "Climate Central", expect: ["Climate Shift Index"] },
  { key: "csi-india", url: "https://www.climatecentral.org/report/csi-india-june-2023", title: "Climate Shift Index report: India, June 2023", publisher: "Climate Central", expect: ["Climate Shift Index", "India"] },
  { key: "niua-ccube", url: "https://niua.in/c-cube", title: "Climate Centre for Cities", publisher: "National Institute of Urban Affairs", expect: ["Heat Resilient Cities Framework", "Climate Centre for Cities"] },
  // ozone
  { key: "oz-dte", url: "https://www.downtoearth.org.in/climate-change/heatwaves-may-have-driven-ozone-exposure-linked-to-26500-deaths-in-india-in-2024-finds-iit-study", title: "Heatwaves may have driven ozone exposure linked to 26,500 deaths in India in 2024, finds IIT study", publisher: "Down To Earth", year: 2026, expect: ["IIT Kharagpur", "ozone", "npj Clean Air"] },
  { key: "oz-scidev", url: "https://www.scidev.net/global/news/surface-ozone-compounds-heatwave-deaths-in-india-study/", title: "Surface ozone compounds heatwave deaths in India: study", publisher: "SciDev.Net", year: 2026, expect: ["ozone", "heatwave"] },
  // fans by climate
  { key: "fan-jay2021", url: ABS("34119011"), title: "Electric fan use for cooling during hot weather: a biophysical modelling study", publisher: "The Lancet Planetary Health (abstract via Europe PMC)", year: 2021, expect: ["fan", "humidity"] },
  { key: "fan-usyd2021", url: "https://www.sydney.edu.au/news-opinion/news/2021/06/11/air-conditioning-unnecessary-in-majority-of-heatwave-conditions-.html", title: "Air conditioning unnecessary in majority of heatwave conditions", publisher: "The University of Sydney", year: 2021, expect: ["fan", "Pakistan"] },
  { key: "fan-meade2024", url: ABS("38580427"), title: "A critical review of the effectiveness of electric fans as a personal cooling intervention in hot weather and heatwaves", publisher: "The Lancet Planetary Health (abstract via Europe PMC)", year: 2024, expect: ["fan", "skin"] },
  // learning agenda
  { key: "hap-ahd-eval", url: EPMC("PMC6236972"), title: "Building resilience to climate change: pilot evaluation of the impact of India's first heat action plan on all-cause mortality", publisher: "Journal of Environmental and Public Health", year: 2018, expect: ["heat action plan", "mortality", "Ahmedabad"] },
  { key: "hap-8cities", url: EPMC("PMC12744582"), title: "Heat action plans in eight Indian cities", publisher: "Indian Journal of Medical Research", expect: ["heat action plan"] },
  { key: "basis-dte", url: "https://www.downtoearth.org.in/climate-change/can-parametric-insurance-really-put-a-price-on-extreme-heat-and-protect-indias-informal-workers-from-its-growing-economic-toll", title: "Can parametric insurance really put a price on extreme heat and protect India's informal workers?", publisher: "Down To Earth", expect: ["basis risk", "SEWA"] },
  // funders
  { key: "chfc-launch", url: "https://wellcome.org/insights/articles/global-philanthropies-commit-300-million-accelerate-solutions-climate-and-health", title: "Global philanthropies commit $300 million to accelerate solutions on climate and health", publisher: "Wellcome", year: 2025, expect: ["300 million", "extreme heat", "Climate and Health Funders Coalition"] },
  { key: "chfc-awards", url: "https://wellcome.org/insights/articles/climate-health-funders-coalition-awards-225-million-first-year-accelerate", title: "Climate and Health Funders Coalition awards $225 million in its first year", publisher: "Wellcome", year: 2026, expect: ["225 million"] },
  { key: "chfc-rf", url: "https://www.rockefellerfoundation.org/news/global-philanthropies-commit-300-million-to-accelerate-solutions-on-climate-and-health/", title: "Global philanthropies commit $300 million to accelerate solutions on climate and health", publisher: "The Rockefeller Foundation", year: 2025, expect: ["300 million", "extreme heat"] },
  // heat network retries from wave 1
  { key: "hn-prayas", url: "https://energy.prayaspune.org/our-work/article-and-blog/space-conditioning-focus-on-fans-and-air-coolers-for-efficiency", title: "Space conditioning: focus on fans and air coolers for efficiency", publisher: "Prayas (Energy Group)", expect: ["fans", "air-cooler", "Uttar Pradesh"] },
  { key: "hn-cdri", url: "https://www.preventionweb.net/quick/92764", title: "Community of practice for extreme heat management in public transport systems", publisher: "PreventionWeb", expect: ["extreme heat", "public transport"] }
];
const claims = [
  { id: "c-tool-duct", where: "heat tools", rests_on: [["duct-nus", "Digital Urban Climate Twin"]], alt: [["duct-sec", "Cooling Singapore"]] },
  { id: "c-tool-hvi", where: "heat tools", rests_on: [["hvi-iitd", "heat vulnerability"], ["hvi-iitd", "zones"]] },
  { id: "c-tool-csi", where: "heat tools", rests_on: [["csi-cc", "Climate Shift Index"]], alt: [["csi-india", "Climate Shift Index"]] },
  { id: "c-tool-niua", where: "heat tools", rests_on: [["niua-ccube", "Heat Resilient Cities Framework"]] },
  { id: "c-ozone", where: "map: smog", rests_on: [["oz-dte", "IIT Kharagpur"], ["oz-dte", "ozone"], ["oz-dte", "npj Clean Air"]] },
  { id: "c-fan-model", where: "lever watch: affordablecool", rests_on: [["fan-jay2021", "fan"], ["fan-jay2021", "humidity"], ["fan-usyd2021", "Pakistan"]] },
  { id: "c-fan-review", where: "lever watch: affordablecool", rests_on: [["fan-meade2024", "fan"], ["fan-meade2024", "skin"]] },
  { id: "c-q-hap", where: "learning agenda", rests_on: [["hap-ahd-eval", "Ahmedabad"], ["hap-ahd-eval", "mortality"], ["hap-8cities", "heat action plan"]] },
  { id: "c-q-basis", where: "learning agenda", rests_on: [["basis-dte", "basis risk"], ["basis-dte", "SEWA"]] },
  { id: "c-chfc", where: "signals", rests_on: [["chfc-launch", "300 million"], ["chfc-launch", "extreme heat"]], alt: [["chfc-rf", "300 million"], ["chfc-rf", "extreme heat"]] },
  { id: "c-chfc-awards", where: "signals", rests_on: [["chfc-awards", "225 million"]] },
  { id: "c-hn-prayas", where: "heat network", rests_on: [["hn-prayas", "air-cooler"], ["hn-prayas", "Uttar Pradesh"]] },
  { id: "c-hn-iitkgp", where: "heat network", rests_on: [["oz-dte", "IIT Kharagpur"], ["oz-dte", "ozone"]] },
  { id: "c-hn-cdri", where: "heat network", rests_on: [["hn-cdri", "extreme heat"], ["hn-cdri", "public transport"]] }
];
module.exports = { sources, claims };
