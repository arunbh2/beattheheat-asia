// Common Shade: Phase 6.6A, "Land, water and heat" (the owner's brief of 23 December 2026). Every line the guide, the Heat
// Tool Finder profiles and the city invitations rest on, with the exact words it was read from. A line shows only when
// found() in tools/source-gate.js confirms every term it names (batch 2026-12-land-water-heat, staged by stage.js).
// KINDS are never mixed: what a provider documents about its own tool, what a model estimates, what a local record says
// about a city's supply, and what a news report says. None of them says which source serves one tap, stall or school.
// No person is named, including where a page names authors, officials or politicians.
"use strict";
const KINDS = {
  documented: "What the provider documents about its own tool or layer",
  modelled: "A modelled estimate, not a measurement",
  field: "What the provider's team reports from the field",
  record: "A local record about the city's supply",
  press: "A news report"
};
// tier: 1 official or municipal, 2 the provider's own documentation, 3 news or independent
const CS = "CoRE Stack", U = "https://core-stack.org/";
const SOURCES = [
  { id: "lw-kyl-guide", publisher: CS, tier: 2, year: 2026, kind: "Documentation page", title: "Know Your Landscape: guide for planners and field teams", url: "https://docs.core-stack.org/community/know-your-landscape/" },
  { id: "lw-kyl-update", publisher: CS, tier: 2, year: 2026, kind: "Release note", title: "Know Your Landscape (KYL) enhancements: strengthening landscape intelligence for better planning", url: U + "know-your-landscape-kyl-enhancements-strengthening-landscape-intelligence-for-better-planning/" },
  { id: "lw-explorer", publisher: CS, tier: 2, year: 2026, kind: "Public web application", title: "Landscape Explorer", url: "https://www.explorer.core-stack.org/", render: true },
  { id: "lw-manual3", publisher: CS, tier: 2, year: 2026, date: "2026-12-18", kind: "Method note", title: "CoRE Stack Technical Manual Version 3: from geospatial data to better-informed landscape planning", url: U + "core-stack-technical-manual-version-3-from-geospatial-data-to-better-informed-landscape-planning/" },
  { id: "lw-water", publisher: CS, tier: 2, year: 2026, date: "2026-11-02", kind: "Method note", title: "Fortnightly water detection: when India's ponds fill and dry", url: U + "water-fortnight-by-fortnight-when-indias-ponds-fill-and-dry/" },
  { id: "lw-lulc", publisher: CS, tier: 2, year: 2024, kind: "Method note", title: "Land use and land cover through the year", url: U + "lulc/" },
  { id: "lw-canopy", publisher: CS, tier: 2, year: 2025, date: "2025-02-06", kind: "Method note", title: "Scalable monitoring of tree canopy density and height in India at high spatial resolutions", url: U + "scalable-monitoring-of-tree-canopy-density-and-height-in-india-at-high-spatial-resolutions/" },
  { id: "lw-gee", publisher: CS, tier: 2, year: 2026, kind: "Public web application", title: "CoRE Stack datasets directory (Earth Engine app)", url: "https://ee-corestackdev.projects.earthengine.app/view/core-stack-gee-app", render: true },
  { id: "lw-registry", publisher: CS, tier: 2, year: 2025, date: "2025-12-12", kind: "Method note", title: "A micro-watershed registry for India", url: U + "a-micro-watershed-registry-for-india/" },
  { id: "lw-et", publisher: CS, tier: 2, year: 2026, date: "2026-12-16", kind: "Method note", title: "From 500 m to 30 m: bringing evapotranspiration insights to individual farms", url: U + "from-500-m-to-30-m-bringing-evapotranspiration-insights-to-individual-farms/" },
  { id: "lw-hydro", publisher: CS, tier: 2, year: 2026, date: "2026-11-06", kind: "Method note", title: "Mapping every drop: introducing Hydro Stack", url: U + "mapping-every-drop-introducing-hydro-stack/" },
  { id: "lw-ponds", publisher: CS, tier: 2, year: 2024, kind: "Research note", title: "Complexities in assessing farm ponds", url: U + "complexities-in-assessing-farm-ponds/" },
  { id: "lw-mp-field", publisher: CS, tier: 2, year: 2026, date: "2026-04-08", kind: "Field observations", title: "Validating impact: field observations from waterbody rejuvenation in Madhya Pradesh", url: U + "validating-impact-field-observations-from-waterbody-rejuvenation-in-madhya-pradesh/" },
  { id: "lw-cc-stories", publisher: CS, tier: 2, year: 2026, date: "2026-06-15", kind: "Field stories", title: "Towards effective and equitable natural resource management: field stories on Commons Connect", url: U + "towards-effective-and-equitable-natural-resource-management-field-stories-on-commons-connect/" },
  { id: "lw-antyodaya", publisher: CS, tier: 2, year: 2026, date: "2026-08-01", kind: "Method note", title: "Mission Antyodaya 2020 data now on KYL", url: U + "mission-antyodaya-2020-data-now-on-kyl/" },
  { id: "lw-apis", publisher: CS, tier: 2, year: 2026, kind: "Developer page", title: "Use APIs", url: U + "use-apis/" },
  { id: "lw-licence", publisher: CS, tier: 2, year: 2026, kind: "Licence page", title: "CoRE Stack documentation: licence", url: "https://docs.core-stack.org/reference/license/" },
  // ---- local records and reports about the three cities' supply ----
  { id: "ch-jlg-cap", publisher: "Jalgaon City Municipal Corporation and Mahila Housing Trust", tier: 1, year: 2026, date: "2026-08-14", kind: "Government plan", title: "Jalgaon Climate Action Plan", url: "https://www.mahilahousingtrust.org/wp-content/uploads/2026/08/Jalgaon_CAP_14082026pdf.pdf" },
  { id: "lw-jal-nrw", publisher: "Jalgaon City Municipal Corporation", tier: 1, year: 2024, kind: "Municipal document (PDF)", title: "Non-revenue water reduction strategy, Jalgaon", url: "https://jcmc.gov.in/images/amrut/pdf10.pdf" },
  { id: "lw-nan-esr", publisher: "TERI", tier: 1, year: 2015, date: "2014-15", kind: "Environmental status report (PDF)", title: "Environmental status report of Nanded city, 2014-15", url: "https://www.teriin.org/sites/default/files/2018-02/2013MC10%20Nanded_ESR_2014-15_2.pdf" },
  { id: "lw-nan-sfd", publisher: "Centre for Science and Environment", tier: 3, year: 2021, date: "2021-08-28", kind: "Sanitation report (PDF)", title: "SFD Lite Report: Nanded, India", url: "https://www.susana.org/_resources/documents/default/3-4414-7-1632730817.pdf" },
  { id: "lw-nan-news", publisher: "National Herald", tier: 3, year: 2026, date: "2026-12-02", kind: "News report", title: "Drought-hit Nanded to get water once every three days", url: "https://www.nationalheraldindia.com/national/drought-hit-nanded-to-get-water-once-every-three-days" },
  { id: "lw-ako-news", publisher: "Urban Acres", tier: 3, year: 2026, date: "2026-11-13", kind: "News report", title: "Akola water crisis deepens as city plans ₹87.67-crore pipeline", url: "https://urbanacres.in/akola-water-crisis-deepens-as-city-plans-%E2%82%B987-67-crore-pipeline/" },
  { id: "lw-ako-news-hi", publisher: "Navbharat Live", tier: 3, year: 2026, date: "2026-10-14", kind: "News report (in Hindi)", title: "Akola: water once in 10 days as Katepurna dam storage falls (title in Hindi)", url: "https://navbharatlive.com/maharashtra/akola/akola-water-supply-gap-10-days-katepurna-dam-low-water-storage-mgb06" }
];
// words that say what the page is, so a moved or replaced page does not pass quietly
const ABOUT = { "lw-kyl-guide": ["Know Your Landscape"], "lw-explorer": ["Know Your Landscape", "Select State", "Select District", "Select Tehsil"], "ch-jlg-cap": ["Jalgaon"], "lw-jal-nrw": ["Jalgaon"], "lw-nan-esr": ["Nanded"], "lw-nan-sfd": ["Nanded"], "lw-nan-news": ["Nanded"], "lw-ako-news": ["Akola"] };
const L = (key, src, kind, text, terms, x) => Object.assign({ key, src, kind, text, terms }, x);
const LINES = [
  // ---- what the tools and layers are, as documented ----
  L("kyl-what", "lw-kyl-guide", "documented", "Know Your Landscape is CoRE Stack's public dashboard for looking at villages, micro-watersheds and tehsils: land use, water, vegetation, soil and farming.", ["explore villages, micro-watersheds, and tehsils"]),
  L("kyl-count", "lw-kyl-guide", "documented", "Its guide lists 79 indicators: 41 by micro-watershed, 34 by village and 4 by waterbody.", ["79 socio-ecological indicators", "4 at waterbody level"]),
  L("kyl-ground", "lw-kyl-guide", "documented", "The guide says it helps a team decide what to verify on the ground.", ["what should be verified on the ground"]),
  L("kyl-notreplace", "lw-kyl-update", "documented", "The provider says the dashboard does not replace field assessment, community knowledge or technical design.", ["does not replace field assessment"]),
  L("kyl-report", "lw-kyl-guide", "documented", "A Tehsil Report gives an overview of stress patterns in a landscape.", ["Tehsil Report"]),
  L("kyl-wbreport", "lw-kyl-update", "documented", "The dashboard also opens a report for a mapped waterbody.", ["waterbody report"]),
  L("kyl-connect", "lw-kyl-update", "documented", "Know Your Landscape is being joined to Commons Connect, CoRE Stack's app for planning with communities.", ["participatory planning application"]),
  L("man-field", "lw-manual3", "documented", "The technical manual says field knowledge, community priorities and local institutions remain essential to deciding what to do and how.", ["Field knowledge, community priorities and local institutional processes remain essential"]),
  L("wat-year", "lw-water", "documented", "A yearly land cover map marks a pond as water if it held water at some point in the year, so a pond that dries in October and one that still holds water in February can look the same.", ["A yearly land cover map marks a pond as water if it held water at some point in the year"]),
  L("wat-small", "lw-water", "modelled", "A newer research model reads water every fortnight. Its authors say ponds under about 500 m² and wet spells shorter than a fortnight are below what it can resolve, and that standing water on monsoon fields is often counted as water.", ["Ponds under about 500", "wet spells shorter than a fortnight", "standing water on fields in the monsoon"]),
  L("wat-old", "lw-water", "modelled", "In the same test, the earlier IndiaSAT v3 map was careful but found about a third of the water.", ["it finds a third of the water"]),
  L("lulc-season", "lw-lulc", "documented", "The land cover layers separate water seen only in the monsoon season (kharif), in the monsoon and winter (kharif and rabi), and through summer as well (zaid).", ["Kharif and rabi and zaid water"]),
  L("can-res", "lw-canopy", "modelled", "Tree canopy density and height are estimated at 25 metres from satellite data, with accuracy reported at around 70% in most zones.", ["resolution of 25m", "accuracy of the order of 70%"]),
  L("can-limit", "lw-canopy", "documented", "The authors say the underlying tree map tends to under-estimate tree cover and that some zones have missing satellite data.", ["tends to under-estimate tree cover", "significant missing satellite data"]),
  L("exp-lists", "lw-explorer", "documented", "The Landscape Explorer asks for a state, a district and a tehsil before it opens Know Your Landscape.", ["Know Your Landscape", "Select State", "Select District", "Select Tehsil"]),
  L("gee-dir", "lw-gee", "documented", "The datasets directory lists CoRE Stack's map layers, reservoirs among them, to load one at a time.", ["CoRE Stack datasets directory", "Reservoir"]),
  L("reg-size", "lw-registry", "documented", "India is divided by algorithm into micro-watersheds of about 1,000 hectares each. The boundaries follow surface flow and do not model groundwater.", ["units of about 1000ha each", "does not model groundwater flow"]),
  L("et-model", "lw-et", "modelled", "Water use by crops (evapotranspiration) is estimated at 30 metres from 2017 onwards. The provider says these are not direct measurements at every farm.", ["not direct measurements of evapotranspiration at every farm", "from 2017 onwards"]),
  L("hyd-valid", "lw-hydro", "documented", "Hydro Stack is a developer workflow for drawing drainage and watersheds. Its authors say the outputs have not been validated against a reference.", ["the outputs have not been validated against reference delineation"]),
  L("pond-exist", "lw-ponds", "field", "A study of public-works farm ponds found some that were in the records but not on the ground, and others that did not lead to more cropping.", ["the pond does not exist physically", "did not necessarily lead to an increase in the cropping intensity"]),
  L("mp-late", "lw-mp-field", "field", "On a field visit in Chhatarpur district, Madhya Pradesh, waterbodies that used to dry by late November were reported to hold water through February after desilting.", ["previously dried up by late November now retain water through February"]),
  L("mp-equity", "lw-mp-field", "field", "The same visit found that farmers with their own tractor paid only for fuel to collect silt, while others rented at ₹200 to 400 a round.", ["equity concerns in silt procurement"]),
  L("mp-miss", "lw-mp-field", "field", "The team said satellite data alone can miss effects that matter, and that the number of households depending on a waterbody has to be asked on the ground.", ["satellite data alone may not capture meaningful impacts", "Number of households dependent on the waterbody"]),
  L("cc-equity", "lw-cc-stories", "field", "Field teams using Commons Connect record who has access to water, land and livestock before a plan is agreed.", ["documenting caste-based access to water assets"]),
  L("ant-not", "lw-antyodaya", "documented", "The village classes come from a 2020 survey. The authors say they are relative groupings, not service standards or rankings.", ["relative groupings in the 2020 data", "not service standards"]),
  L("api-key", "lw-apis", "documented", "The data services for developers need an account and a key.", ["generate API keys"]),
  L("lic-agpl", "lw-licence", "documented", "The software is open under AGPLv3 and comes without warranty.", ["AGPLv3", "without warranty"]),
  // ---- how water reaches the three cities, as records and reports say (never which tap) ----
  L("jal-source", "ch-jlg-cap", "record", "The city's climate action plan says Jalgaon's water supply depends mainly on Waghur Dam and is treated at Umale.", ["urban water supply depends mainly on surface water from Waghur Dam", "Umale Water Treatment Plant"], { city: "jalgaon", asOf: "August 2026", locator: "p. 88", relation: "city supply" }),
  L("jal-cover", "ch-jlg-cap", "record", "The same plan says the piped network covers about 84% of the city.", ["approximately 84% of the city"], { city: "jalgaon", asOf: "August 2026", locator: "p. 88", relation: "city supply" }),
  L("jal-nrw", "lw-jal-nrw", "record", "The municipal corporation's own document also names Waghur dam as the main source, 23 kilometres from the city.", ["Main source of the Jalgaon water supply system is Waghur", "23 kilometers away from the city"], { city: "jalgaon", asOf: "undated municipal document", locator: "section 2", relation: "city supply" }),
  L("nan-source", "lw-nan-esr", "record", "The 2014-15 environmental status report says Nanded city receives its daily water supply from Vishnupuri dam.", ["receives its daily water supply from Vishnupuri dam"], { city: "nanded", asOf: "2014-15", relation: "city supply" }),
  L("nan-back", "lw-nan-sfd", "record", "A 2021 sanitation report says the same, and adds that the Isapur Dam and Asna Weir serve in an emergency.", ["Nanded gets its daily water supply from the Vishnupuri dam", "Isapur Dam and Asna Weir"], { city: "nanded", asOf: "August 2021", relation: "city supply" }),
  L("nan-news", "lw-nan-news", "press", "In December 2026 National Herald reported that water would reach the city once every three days, to make reserves last until August 2027.", ["water once every three days", "until August 2027"], { city: "nanded", asOf: "2 December 2026", relation: "city supply" }),
  L("ako-news", "lw-ako-news", "press", "In November 2026 Urban Acres reported that the Mahan project supplies the city and held 12.65% of its live capacity.", ["the Mahan project, which currently supplies the city", "12.65% of its live capacity"], { city: "akola", asOf: "13 November 2026", relation: "city supply, as reported" }),
  L("ako-news-hi", "lw-ako-news-hi", "press", "In October 2026 Navbharat Live reported a gap of 10 days between supplies as storage in Katepurna dam fell to 16.07%.", ["16.07%"], { city: "akola", asOf: "14 October 2026", relation: "city supply, as reported" })
];
const termsBySource = () => { const o = {}; for (const [k, v] of Object.entries(ABOUT)) (o[k] = o[k] || []).push(...v); LINES.forEach(l => (o[l.src] = o[l.src] || []).push(...l.terms)); for (const k in o) o[k] = [...new Set(o[k])]; return o; };
const source = id => SOURCES.find(s => s.id === id), line = k => LINES.find(l => l.key === k);
module.exports = { KINDS, SOURCES, ABOUT, LINES, termsBySource, line, source };
