#!/usr/bin/env node
// Stages the two World Bank reports on urban heat in South Asia (shared by the owner, 5 December 2026) and a
// selection of the studies they cite, for checking. Each record carries the terms its page has to hold;
// .github/workflows/verify-sources.yml with month 2026-12-wb-heat opens every link on GitHub (PDFs through
// pdftotext; DOI links through Europe PMC when the publisher turns robots away) and fills link-check.json and
// _excerpts.json. Only claims whose terms were all found reach the site (gate.js). Terms in the two report PDFs
// avoid "fi", "fl" and "ff", which the PDFs set as ligatures.
//   node research/2026-12/wb-heat/stage.js
"use strict";
const fs = require("fs"), path = require("path");
const OUT = path.join(__dirname, "..", "..", "..", "data", "inbox", "2026-12-wb-heat");
const NOTE = "Staged from the World Bank's 2026 reports on urban heat in South Asia (the reports themselves and the studies they cite) to check the page opens and holds these terms before the site uses it. Not published from the inbox.";
const S = (id, title, publisher, year, url, expect, kind = "Report or study") => ({ id: "wb-" + id, type: "source", title, publisher, year, url, kind, expect, note: NOTE });

const LF = "https://documents.worldbank.org/curated/en/099072226125517919/pdf/P500527-52dcf4df-7abb-43bc-9997-15db1fca9153.pdf";
const LF_ES = "https://documents.worldbank.org/curated/en/099072426044527771/pdf/P500527-473664dc-60c0-4af1-9332-06edaf43e35a.pdf";
const TN = "https://documents.worldbank.org/curated/en/099031726234541428/pdf/P505939-032b4045-c67e-4040-888a-da710e1d9f76.pdf";

const R = [
  // the two reports
  S("lf", "A Livable Future: Protecting Jobs and Growth from Extreme Heat in South Asia's Cities", "World Bank", 2026, LF, [
    "31 million full-time jobs", "280 million new working-age people", "more than 10°C hotter at night", "520 million people",
    "roughly 30,000 deaths", "about 40 percent during a", "close to 7 percent smaller", "15 priority interventions",
    "47 percent", "2,380 lives", "US$50 for every US$1", "Dhaka North", "250 million South Asians", "some 10°C cooler",
    "16th Finance Commission", "550,000 air conditioners", "US$600 billion a year by 2050", "3.7 million jobs by 2040",
    "four of the six countries", "Act This Season", "Prepare Critical Systems", "Mobilize Private Capital", "Invest for Cool Cities",
    "two to three years", "12-to-18-month mandate", "No city or state in the region yet", "Bihar, Tamil Nadu, and Madhya Pradesh",
    "300 schools", "climate budget tagging", "15th Finance Commission", "accredited social health activists",
    "National Employment Promotion Program", "Pradhan Mantri Awas Yojana", "Revamped Distribution Sector Scheme", "Ayushman Bharat",
    "Part O", "midday work ban", "Ward-level heat mapping", "AHEAD is a proposed program",
    "Bangladesh, Bhutan, India, the Maldives, Nepal, and Sri Lanka", "44 percent of commuters", "44 percent of public facilities",
    "3.0 percent of annual working hours", "Designate a lead agency", "minimum heat mortality surveillance", "14.7 percent increase in mortality",
    "risk recognition", "Extreme Heat Risk Governance Framework", "four times as many as today", "cardiac or renal failure",
    "star labeling", "cross-ventilation"]),
  S("lf-es", "A Livable Future: executive summary", "World Bank", 2026, LF_ES, [
    "31 million full-time jobs", "520 million people", "15 priority interventions", "2,380 lives", "US$50 for every US$1", "Act This Season"]),
  S("tn", "Urban Heat: Assessing Risks and Identifying Interventions (Technical Note)", "World Bank (City Climate Finance Gap Fund)", 2026, TN, [
    "three levels of heat assessment", "preliminary assessment is most appropriate", "strategic assessment can be conducted",
    "detailed assessment becomes necessary", "action coalition", "Iterative process", "Local-central collaboration", "Research partnerships",
    "Cooling Singapore", "some 15,000 fatalities", "Review of daily all-cause", "Satellite land surface", "Indoor heat stress",
    "Economic modeling", "Review of infrastructure operator", "safety-at-work", "80% of their time indoors", "subsidiarity",
    "labor productivity damage curves", "infrastructure channel", "Miami-Dade", "Who is affected by extreme heat and in what settings?"]),

  // studies the reports cite (DOI links; Europe PMC is read where the publisher turns robots away)
  S("das-2024", "Heat causes large earnings losses for informal-sector workers in India", "Environmental Research Letters", 2024, "https://doi.org/10.1088/1748-9326/ad7da4", ["informal", "earnings", "India"]),
  S("debont-2024", "Impact of heatwaves on all-cause mortality in India: a comprehensive multi-city study", "Environment International", 2024, "https://doi.org/10.1016/j.envint.2024.108461", ["heatwaves", "all-cause mortality", "India"]),
  S("hess-2018", "Building resilience to climate change: pilot evaluation of the impact of India's first heat action plan on all-cause mortality", "Journal of Environmental and Public Health", 2018, "https://doi.org/10.1155/2018/7973519", ["heat action plan", "all-cause mortality", "Ahmedabad"]),
  S("ebi-2021", "Hot weather and heat extremes: health risks", "The Lancet", 2021, "https://doi.org/10.1016/S0140-6736(21)01208-3", ["heat extremes", "health risks"]),
  S("somanathan-2021", "The impact of temperature on productivity and labor supply: evidence from Indian manufacturing", "Journal of Political Economy", 2021, "https://doi.org/10.1086/713733", ["productivity", "Indian manufacturing"]),
  S("parsons-2021", "Increased labor losses and decreased adaptation potential in a warmer world", "Nature Communications", 2021, "https://doi.org/10.1038/s41467-021-27328-y", ["labor losses", "adaptation"]),
  S("vecellio-2023", "Greatly enhanced risk to humans as a consequence of empirically determined lower moist heat stress tolerance", "Proceedings of the National Academy of Sciences", 2023, "https://doi.org/10.1073/pnas.2305427120", ["moist heat stress tolerance"]),
  S("sherwood-2010", "An adaptability limit to climate change due to heat stress", "Proceedings of the National Academy of Sciences", 2010, "https://doi.org/10.1073/pnas.0913352107", ["adaptability limit", "heat stress"]),
  S("keith-2021", "Deploy heat officers, policies and metrics", "Nature", 2021, "https://doi.org/10.1038/d41586-021-02677-2", ["heat officers"]),
  S("raza-2025", "Extreme heat exposure in the first 1,000 days: implications for childhood stunting in Bangladesh", "Public Health", 2025, "https://doi.org/10.1016/j.puhe.2025.02.002", ["stunting", "Bangladesh"]),
  S("rekha-2024", "Heat stress and adverse pregnancy outcome: prospective cohort study", "BJOG", 2024, "https://doi.org/10.1111/1471-0528.17680", ["heat stress", "pregnancy"]),
  S("raghavan-2025", "Association between heat and air pollution exposure in pregnancy and preterm birth in low- and middle-income countries", "BMJ Paediatrics Open", 2025, "https://doi.org/10.1136/bmjpo-2025-003428", ["preterm birth", "air pollution"]),
  S("lakhani-2024", "Impact of ambient heat exposure on pregnancy outcomes in low- and middle-income countries", "Women's Health", 2024, "https://doi.org/10.1177/17455057241291271", ["pregnancy outcomes", "heat"]),
  S("tsuzuki-2023", "Effects of heat exposure on the thermoregulatory responses of young children", "Journal of Thermal Biology", 2023, "https://doi.org/10.1016/j.jtherbio.2023.103507", ["young children", "heat"]),
  S("kotharkar-2018", "Urban heat island studies in South Asia: a critical review", "Urban Climate", 2018, "https://doi.org/10.1016/j.uclim.2017.12.006", ["urban heat island", "South Asia"]),
  S("wargocki-2019", "The relationship between classroom temperature and children's performance in school", "Building and Environment", 2019, "https://doi.org/10.1016/j.buildenv.2019.04.042", ["classroom temperature", "performance"]),
  S("venugopal-2026", "Quantifying the impact of heat stress on labor productivity in outdoor workplaces in southern India amid a changing climate", "Scientific Reports", 2026, "https://doi.org/10.1038/s41598-026-41807-6", ["labor productivity", "heat stress"]),
  S("romanello-2025", "The 2025 report of the Lancet Countdown on health and climate change", "The Lancet", 2025, "https://doi.org/10.1016/S0140-6736(25)01919-1", ["Lancet Countdown"]),
  S("zhao-2021", "Global, regional, and national burden of mortality associated with non-optimal ambient temperatures from 2000 to 2019", "The Lancet Planetary Health", 2021, "https://doi.org/10.1016/S2542-5196(21)00081-4", ["non-optimal ambient temperatures"]),
  S("thiery-2021", "Intergenerational inequities in exposure to climate extremes", "Science", 2021, "https://doi.org/10.1126/science.abi7339", ["climate extremes"]),
  S("fouillet-2006", "Excess mortality related to the August 2003 heat wave in France", "International Archives of Occupational and Environmental Health", 2006, "https://doi.org/10.1007/s00420-006-0089-4", ["heat wave", "France"]),
  S("gasparrini-2011", "The impact of heat waves on mortality", "Epidemiology", 2011, "https://doi.org/10.1097/EDE.0b013e3181fdcd99", ["heat waves", "mortality"]),
  S("heaviside-2016", "Attribution of mortality to the urban heat island during heatwaves in the West Midlands, UK", "Environmental Health", 2016, "https://doi.org/10.1186/s12940-016-0100-9", ["urban heat island", "West Midlands"]),
  S("cordiner-2024", "Accounting for adaptation when projecting climate change impacts on health: a review of temperature-related health impacts", "Environment International", 2024, "https://doi.org/10.1016/j.envint.2024.108761", ["adaptation", "temperature"]),
  S("bao-2015", "The construction and validation of the heat vulnerability index, a review", "International Journal of Environmental Research and Public Health", 2015, "https://doi.org/10.3390/ijerph120707220", ["heat vulnerability index"]),
  S("estrada-2017", "A global economic assessment of city policies to reduce climate change impacts", "Nature Climate Change", 2017, "https://doi.org/10.1038/nclimate3301", ["city policies"]),
  S("era5-land", "ERA5-Land: a state-of-the-art global reanalysis dataset for land applications", "Earth System Science Data", 2021, "https://essd.copernicus.org/articles/13/4349/2021/", ["ERA5-Land", "reanalysis"]),
  S("berkeley-2020", "The Berkeley Earth land/ocean temperature record", "Earth System Science Data", 2020, "https://essd.copernicus.org/articles/12/3469/2020/", ["Berkeley Earth"]),
  S("nex-gddp-2022", "NASA Global Daily Downscaled Projections, CMIP6", "Scientific Data", 2022, "https://doi.org/10.1038/s41597-022-01393-4", ["CMIP6", "downscaled"]),
  S("verschuur-2024", "Evidence of the impacts of climate extremes on power system outages in India", "EGUsphere (preprint)", 2024, "https://egusphere.copernicus.org/preprints/2024/egusphere-2024-3176/", ["power", "outages", "India"], "Preprint"),
  S("carbonplan-2023", "Modeling extreme heat in a changing climate", "CarbonPlan", 2023, "https://carbonplan.org/research/modeling-extreme-heat", ["extreme heat", "wet bulb"], "Data and method"),
  S("ncdc-hri", "Strengthening health systems preparedness for heat related illnesses (HRI) in India", "National Centre for Disease Control, India", 2023, "https://ncdc.mohfw.gov.in/uploads/pdf/heat9.pdf", ["Heat Related Illness"], "Government guidance"),
  S("bd-hri-guideline", "National Guideline on Heat-Related Illness (Bangladesh)", "Ministry of Health and Family Welfare, Bangladesh (via the Global Heat Health Information Network)", 2024, "https://heathealth.info/resources/national-guideline-on-heat-related-illness-bangladesh/", ["Heat-Related Illness", "Bangladesh"], "Government guidance"),
  S("mongabay-parametric", "India experiments with parametric insurance to mitigate costs of disasters", "Mongabay India", 2024, "https://india.mongabay.com/2024/06/india-experiments-with-parametric-insurance-to-mitigate-costs-of-disasters", ["parametric"], "News report"),
  S("mongabay-delhi-ncr", "Extreme heat compounds vulnerabilities in low income neighbourhoods", "Mongabay India", 2024, "https://india.mongabay.com/2024/06/extreme-heat-compounds-vulnerabilities-in-low-income-neighbourhoods-delhi-ncr/", ["heat", "low income"], "News report"),
  S("ahead-2025", "Alleviating Heat Stress by Enhancing Production of Affordable Cooling Devices (AHEAD)", "World Bank Group", 2025, "https://coilink.org/20.500.12592/99rmnr1", ["AHEAD"])
];

fs.mkdirSync(OUT, { recursive: true });
const ids = new Set(), urls = new Set();
R.forEach(r => { if (ids.has(r.id) || urls.has(r.url)) throw new Error("duplicate " + r.id); ids.add(r.id); urls.add(r.url); });
fs.writeFileSync(path.join(OUT, "sources.json"), JSON.stringify(R, null, 1) + "\n");
fs.writeFileSync(path.join(OUT, "README.md"), "# 2026-12-wb-heat\n\nThe World Bank's two 2026 reports on urban heat in South Asia and studies they cite, staged by `research/2026-12/wb-heat/stage.js` and checked by `verify-sources.yml` (`month: 2026-12-wb-heat`). Not published from here; `gate.js` lets a claim through only when every term it rests on was found.\n");
console.log(`staged ${R.length} sources in data/inbox/2026-12-wb-heat/`);
