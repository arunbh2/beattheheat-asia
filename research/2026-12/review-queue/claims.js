// The studies and the policy record taken from the review queues that were open on 22 December 2026 (weekly evidence
// review W46 to W48 and W52, and the weekly Signals leads). Each source carries the exact words its entry rests on; a
// study whose publisher does not open to the check is read from its abstract, and its limit says so.
"use strict";
// `check`: a catalogue's own open record of the same paper, read where the publisher or the reader page does not open to the check
const SOURCES = [
  { id: "rq-wb-molders", kind: "Study", tier: 1, year: 2026, date: "2026-12-15", publisher: "Journal of Occupational and Environmental Hygiene",
    title: "Physiological strain and hydration responses to occupational heat exposure among male brick molders in eastern India", url: "https://doi.org/10.1080/15459624.2026.2763468",
    terms: ["200 male brick molders", "Nadia, Murshidabad, and Hooghly", "20.5% pre-shift to 41.5% post-shift"] },
  { id: "rq-punjab-hours", kind: "Study", tier: 1, year: 2026, date: "2026-12-08", publisher: "Economics of Disasters and Climate Change",
    title: "Too Hot to Slow Down: Extreme Heat, Working Hours, and Constrained Adaptation in Punjab, Pakistan", url: "https://doi.org/10.1007/s41885-026-00220-z", check: "https://api.crossref.org/works/10.1007/s41885-026-00220-z",
    terms: ["Too Hot to Slow Down"] },
  { id: "rq-punjab-hours-pre", kind: "Preprint of the study", tier: 2, year: 2026, date: "2026-11-18", publisher: "Research Square",
    title: "Too Hot to Slow Down: Extreme Heat, Working Hours, and Constrained Adaptation in Punjab, Pakistan (preprint)", url: "https://doi.org/10.21203/rs.3.rs-10514260/v1",
    terms: ["30 districts from 2001 to 2021", "reduces average weekly hours by 0.33", "by 1.21 hours in summer", "cannot afford to stop"] },
  { id: "rq-five-cities-onset", kind: "Preprint", tier: 2, year: 2026, date: "2026-11-10", publisher: "medRxiv",
    title: "Data-driven estimation of the onset of heat-related mortality in five Indian cities", url: "https://doi.org/10.64898/2026.11.08.26367540",
    terms: ["Ahmedabad (2001–2010), Chennai (2012–2017), Delhi (2011–2015), Kolkata (2011–2018), and Mumbai (2011–2015)", "substantially lower than those implied by current operational heat wave definitions"] },
  { id: "rq-karachi-ed", kind: "Study", tier: 1, year: 2026, date: "2026-10-28", publisher: "The Journal of Climate Change and Health",
    title: "Ambient temperature and non-communicable disease presentations and mortality in a Pakistani ED", url: "https://pmc.ncbi.nlm.nih.gov/articles/PMC13742321/",
    terms: ["Indus Hospital", "visits decreasing with rising ambient temperatures", "Time to death or discharge decreased by 14", "in higher temperatures"] },
  { id: "rq-ap-wasting", kind: "Study", tier: 1, year: 2026, date: "2026-12-16", publisher: "International Journal of Biometeorology",
    title: "Prenatal heatwave exposure and child wasting in rural Andhra Pradesh, India: evidence from NFHS-4 and ERA5-land data", url: "https://doi.org/10.1007/s00484-026-03404-0",
    terms: ["22 May-1 June 2015", "higher odds of wasting", "better maternal nutritional status was consistently associated with lower odds of wasting"] },
  { id: "rq-kolkata-roads", kind: "Study", tier: 1, year: 2026, date: "2026-12-14", publisher: "Journal of Injury and Violence Research",
    title: "Road traffic deaths in relation to ambient temperature and urban heat: an exploratory longitudinal ecological study in Kolkata, India", url: "https://europepmc.org/article/MED/43182658", check: "https://www.ebi.ac.uk/europepmc/webservices/rest/search?query=EXT_ID:43182658%20AND%20SRC:MED&resultType=core&format=json",
    terms: ["1,033 road traffic deaths", "aIRR 0.994", "No threshold is therefore supported"] },
  // the plan itself, on a page built by scripts, and the report that describes it (already a checked source, w3a-ghhin-np)
  { id: "rq-np-plan-2026", kind: "Plan", tier: 1, year: 2026, publisher: "National Disaster Risk Reduction and Management Authority, Nepal", render: true,
    title: "National Action Plan for Preparedness, Pre-Emptive Action and Rapid Response to Extreme Heat or Heat Wave (Loo) and Drought, 2026", url: "https://ndrrma.gov.np/en/all-publications/244",
    terms: ["Extreme Heat"] },
  { id: "w3a-ghhin-np", terms: ["National Action Plan for Preparedness, Pre-Emptive Action and Rapid Response to Extreme Heat or Heat Wave (Loo) and Drought, 2026", "sector-specific actions across health, education, infrastructure, agriculture, and drought management", "offers limited guidance on dedicated financing", "first federal heat plan in 2024", "nine forecastable hazards, including extreme heat and heatwaves"], known: true },
];
const HE = (id, key, o) => Object.assign({ id, key }, o);
// what each study adds to the Evidence map (tools/living-evidence/accepted.js); key is its place in the weekly queue
const STUDIES = [
  HE("rq-wb-molders", "doi:10.1080/15459624.2026.2763468", { cycle: "poverty", grade: "peer", where: "Nadia, Murshidabad and Hooghly, West Bengal, India", sample_size: "200 male brick molders, April to June 2025", effect_size: "dehydration in 20.5% before the shift and 41.5% after it",
    finding: "Heat measured at the worksite rose through the shift, and with it workers' heart rate and body temperature; about twice as many were dehydrated after work as before it.", limit: "Read from the abstract. Men only, five hours of one season, no comparison group; it did not test whether water, shade or rest changed the result.", outcome: "physical strain and hydration", result_kind: "observational association", transfer: "local" }),
  HE("rq-punjab-hours", "doi:10.21203/rs.3.rs-10514260/v1", { cycle: "poverty", grade: "peer", needs: ["rq-punjab-hours-pre"], where: "30 districts of Punjab, Pakistan", sample_size: "2,269 district-quarters, 2001 to 2021, and about 30 interviews", effect_size: "0.33 fewer hours a week for each 1°C of peak heat above the seasonal norm; 1.21 fewer in summer",
    finding: "In hotter spells people worked fewer hours rather than leaving work; daily-wage and piece-rate workers interviewed said they could not afford to stop, and more women took up work.", limit: "Figures read from the preprint's abstract; the journal version was not opened in full. District averages, not one person's hours or pay.", outcome: "working hours", result_kind: "observational association", transfer: "local" }),
  HE("rq-five-cities-onset", "doi:10.64898/2026.11.08.26367540", { cycle: "invisible", grade: "preprint", where: "Ahmedabad, Chennai, Delhi, Kolkata and Mumbai, India", sample_size: "daily deaths in five cities, between 2001 and 2018",
    finding: "In all five cities, deaths began to rise above the seasonal level at temperatures lower than the current heat wave definitions, and the authors say warnings based on those definitions alone may come late.", limit: "A preprint. The temperatures it estimates are city averages from past records, not a line below which anyone is safe.", outcome: "mortality", result_kind: "modelled result", transfer: "local" }),
  HE("rq-karachi-ed", "doi:10.1016/j.joclim.2026.100768", { cycle: "clinic", grade: "peer", where: "One emergency department, Karachi, Pakistan", sample_size: "1,003,894 adult emergency visits, 2014 to 2024", effect_size: "time to death or discharge 14 to 25% shorter at a daily mean of 31°C or more, for four conditions",
    finding: "On hotter days fewer adults with long-term conditions came to the emergency department, while the share who died was higher on both the coldest and the hottest days.", limit: "One hospital's records looked at afterwards; people who died at home or went elsewhere are not in them, and the study does not show why fewer came.", outcome: "emergency visits and deaths in hospital", result_kind: "observational association", transfer: "local" }),
  HE("rq-ap-wasting", "doi:10.1007/s00484-026-03404-0", { cycle: "clinic", grade: "peer", where: "Rural Andhra Pradesh, India", sample_size: "rural children in India's fourth National Family Health Survey",
    finding: "Children whose mothers were pregnant during the heatwave of 22 May to 1 June 2015 had higher odds of wasting, more so at higher temperatures; better maternal nutrition went with lower odds.", limit: "Read from the abstract. One heatwave and a survey taken later; heat was estimated for the area, and other things that happened in the same weeks may play a part.", outcome: "child nutrition", result_kind: "observational association", transfer: "local" }),
  HE("rq-kolkata-roads", "t:road traffic deaths in relation to ambient temperature and urban heat an exploratory longitudinal ecological study in kolkata india", { cycle: "invisible", grade: "peer", where: "Kolkata, India", sample_size: "1,033 road deaths over 60 months, 2019 to 2023", effect_size: "rate ratio 0.994 for each 1°C (95% CI 0.966 to 1.023)",
    finding: "Monthly road deaths did not rise with temperature once the season was taken into account, and the study supports no threshold.", limit: "Read from the abstract. Monthly counts for one city can hide short hot spells; finding no link is not proof that there is none.", outcome: "road deaths", result_kind: "observational association", transfer: "local" }),
];
// the other queue items, each with its reason
const NOT_USED = {
  "doi:10.1111/inm.70420": ["reject", "A review of studies mostly from other regions; its included studies are the evidence to read, and it is not a second trial of them."],
  "doi:10.21203/rs.3.rs-11611210/v1": ["reject", "A preprint survey with a convenience sample; it cannot say how common these effects are."],
  "doi:10.3389/fpls.2026.1975808": ["reject", "Crop genetics for plant breeding; no result for a farm or a household."],
  "doi:10.5271/sjweh/243611": ["reject", "A letter about a study already in the queue (Tantipanjaporn and colleagues, week 45); it holds no new data."],
  "doi:10.1007/s44475-026-00083-8": ["pending", "A district risk map. Its full page did not open to be read, and the abstract does not say how the map was tested."],
};
module.exports = { SOURCES, STUDIES, NOT_USED };
