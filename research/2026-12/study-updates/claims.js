// Common Shade: lines read from two review papers on heat and health and from studies published since the first, through
// /ingest-study (.claude/commands/ingest-study.md; importer tools/ingest-study/). The papers: The Lancet's 2021 review
// "Hot weather and heat extremes: health risks" (already read on /heat-health-risks/, batch 2026-12-heat-reports) and the
// 2026 Personal View "Extreme heat and health: addressing blind spots through a social equity lens" (CC BY-NC: read in
// Common Shade's words). A Personal View is its authors' argument: its lines name it as one and are never a measured
// result. Where a paper cites a study for a point, the line rests on that study's own words, not on the citation.
// Each line shows only when found() in tools/source-gate.js confirms every term it names (batch 2026-12-study-updates).
//   page "health": /heat-health-risks/ (at "later" or "blind"; rel says how the line meets the 2021 review)
//   page "home", "care", "rest": the equity pages, through tools/org-lines.js · "assessment", "public-finance": as there
"use strict";
const S = (id, title, publisher, year, kind, url, o) => Object.assign({ id, title, publisher, year, kind, url }, o || {});
const SOURCES = [
  S("st-blindspots-2026", "Extreme heat and health: addressing blind spots through a social equity lens", "The Lancet Planetary Health", 2026, "Personal View", "https://doi.org/10.1016/j.lanplh.2026.101575"),
  S("st-blindspots-2026-full", "Extreme heat and health: addressing blind spots through a social equity lens (full text)", "The Lancet Planetary Health", 2026, "Personal View", "https://www.thelancet.com/journals/lanplh/article/PIIS2542-5196(26)00147-6/fulltext"),
  S("wb-vecellio-2023", "Greatly enhanced risk to humans as a consequence of empirically determined lower moist heat stress tolerance", "PNAS", 2023, "Peer-reviewed article", "https://doi.org/10.1073/pnas.2305427120", { again: true }),
  S("st-consecutive-days", "The cumulative effects of consecutive days of prolonged, physical work or activity on heat strain and physical performance: a systematic review", "Applied Physiology, Nutrition, and Metabolism", 2025, "Systematic review", "https://doi.org/10.1139/apnm-2024-0391"),
  S("st-kolkata-older", "Individually experienced heat stress among elderly residents of an urban slum and rural village in India", "International Journal of Biometeorology", 2022, "Peer-reviewed article", "https://doi.org/10.1007/s00484-022-02264-8"),
  S("st-sindh-vaccines", "Assessing the impact of heat waves on childhood immunization coverage in Sindh, Pakistan: Insights from 132.4 million doses recorded in the provincial electronic immunization registry (2018-2024)", "Vaccine", 2025, "Peer-reviewed article", "https://doi.org/10.1016/j.vaccine.2025.127424"),
  S("st-india-deaths", "Heat wave mortality, administrative visibility and disaster risk governance in India, 2013–2022", "Environmental Hazards", 2026, "Peer-reviewed article", "https://doi.org/10.1080/17477891.2026.2720079"),
  S("st-india-pm-heat", "Synergistic associations of ambient air pollution and heat on daily mortality in India", "Environment International", 2025, "Peer-reviewed article", "https://doi.org/10.1016/j.envint.2025.109426"),
  S("st-ahmedabad-deaths", "Assessing mortality risk attributable to high ambient temperatures in Ahmedabad, 1987 to 2017", "Environmental Research", 2021, "Peer-reviewed article", "https://doi.org/10.1016/j.envres.2021.111232"),
  S("st-working-age", "The impact of high temperatures and heatwaves on health outcomes among working-age adults (15-64 years): a systematic review and meta-analysis", "Environment International", 2026, "Systematic review", "https://doi.org/10.1016/j.envint.2026.110142"),
  S("st-work-umbrella", "An Umbrella Review of Systematic Reviews and Meta-Analyses on Occupational Heat Exposure, Health Risks, and Productivity Losses Globally", "Current Environmental Health Reports", 2026, "Umbrella review", "https://doi.org/10.1007/s40572-025-00520-8"),
  S("st-maternal-198", "A systematic review and meta-analysis of heat exposure impacts on maternal, fetal and neonatal health", "Nature Medicine", 2025, "Systematic review", "https://doi.org/10.1038/s41591-024-03395-8"),
  S("st-sleep-review", "A systematic review of ambient heat and sleep in a warming climate", "Sleep Medicine Reviews", 2024, "Systematic review", "https://doi.org/10.1016/j.smrv.2024.101915"),
  S("st-econ-adaptation", "Economic evaluation of adaptation interventions to reduce the adverse health effects of temperature extremes: a systematic review", "Health Economics Review", 2026, "Systematic review", "https://doi.org/10.1186/s13561-026-00840-x"),
  S("st-dhaka-adaptation", "Heat wave adaptation strategies among informal workers in an urban setting: A study in dhaka city, Bangladesh", "Natural Hazards Research", 2025, "Peer-reviewed article", "https://doi.org/10.1016/j.nhres.2025.01.006"),
  S("st-cri-dhaka", "\"My Body Is Burning\": Climate Change, Extreme Heat, and Labor Rights in Bangladesh", "Climate Rights International", 2025, "Research report (interviews)", "https://cri.org/reports/my-body-is-burning-extreme-heat-and-labor-rights-in-bangladesh/", { tier: 3 }),
  S("st-heat-governance", "Extreme Heat Risk Governance Framework and Toolkit", "Global Heat Health Information Network, UNDRR and WMO", 2025, "Framework and toolkit", "https://heathealth.info/wp-content/uploads/heat-gov-framework-1.pdf", { tier: 2 }),
];
const L = (key, page, at, src, terms, text, o) => Object.assign({ key, page, at, src, terms, text }, o || {});
const LINES = [
  // ---- /heat-health-risks/: what studies since 2021 add, narrow or leave open ----
  L("stLimits", "health", "later", "wb-vecellio-2023", ["significantly lower maximum", "only 1.5 °C warming", "Indus River Valley"],
    "The review warns that the limits of heat tolerance will be reached regularly. A 2023 modelling study used a lower limit, measured with volunteers, in place of the 35°C wet-bulb limit long used in theory. It names the Indus River Valley among the places that would briefly pass that limit at 1.5°C of warming.", { rel: "Narrows" }),
  L("stWorkingAge", "health", "later", "st-working-age", ["138 eligible for meta-analysis", "1.6% increase in mortality", "lower-income countries"],
    "The review describes risk rising with age. Pooling 138 studies, a 2026 systematic review found that people of working age are affected too: deaths rose by about 1.6% for each extra degree, with greater risk in lower-income countries.", { rel: "Adds" }),
  L("stPmHeat", "health", "later", "st-india-pm-heat", ["ten cities in India", "3.6 million deaths", "particularly stronger beyond the 75th percentile of temperature"],
    "The review notes missing data from parts of Asia. A study of about 3.6 million deaths in ten Indian cities found that fine-particle pollution was more strongly linked to deaths on hotter days, so heat and dirty air read separately can understate a day's risk.", { rel: "Adds" }),
  L("stAhmedabad", "health", "later", "st-ahmedabad-deaths", ["maximum temperature at 42", "minimum temperature at 28", "most slums were located", "flatter increases in mortality risk"],
    "In Ahmedabad's summers from 1987 to 2017, deaths were higher on days with a maximum above about 42°C and, separately, after nights that stayed above about 28°C. The rise was steeper for older people and in the zone where most slums were, and flatter in later years. These are associations in one city, not safety limits.", { rel: "Adds" }),
  L("stDeaths", "health", "later", "st-india-deaths", ["10,635 reported deaths", "low and zero counts cannot be treated automatically as evidence of low risk"],
    "Official records in India list 10,635 heat deaths from 2013 to 2022. The study that compiled them says this is not the full toll, and that low or zero counts cannot be read as low risk.", { rel: "Narrows" }),
  L("stUmbrella", "health", "later", "st-work-umbrella", ["reduced eGFR", "Fourteen systematic reviews and meta-analyses", "low to moderate due to study heterogeneity"],
    "An umbrella review of 14 systematic reviews agrees that heat at work is linked to illness, kidney harm and injuries, and rates the strength of that evidence as low to moderate, mostly because the studies observe rather than test.", { rel: "Supports, with limits" }),
  // ---- the Personal View's argument, and what tests it ----
  L("stBlind", "health", "blind", "st-blindspots-2026", ["cumulative physiological and social stressor", "social equity lens"],
    "The authors argue that heat is better understood as a strain that builds up, in the body and in a person's circumstances, than as a run of separate emergencies."),
  L("stBlindPlaces", "health", "blind", "st-blindspots-2026", ["overlooked living and social settings", "gendered impacts and experiences"],
    "They name what research and policy tend to miss: overlooked places to live, heat as a hazard of work, how gender shapes exposure, and how heat and health are governed."),
  L("stBlindWarn", "health", "blind", "st-blindspots-2026-full", ["consecutive hot days and nights", "whether institutions and people can realistically act on them"],
    "On warnings, they write that where dangerous heat lasts for weeks, triggers that count consecutive hot days and nights may matter as much as day-ahead alerts, and that the test is whether institutions and people can realistically act."),
  L("stConsecutive", "health", "test", "st-consecutive-days", ["only five studies used standardized environmental and work conditions across days", "None observed a cumulative impact on heat strain"],
    "Measured evidence on build-up is thin, and so far points the other way for one narrow question. A 2025 systematic review found only five studies that kept work and heat the same from day to day; none saw body temperature or heart rate climb over consecutive days. They measured the body during repeated work days, not sleep, care work, illness or income."),
  // ---- the equity pages ----
  L("stKolkataNight", "home", "", "st-kolkata-older", ["hotter indoor than outdoor conditions throughout the day, and particularly at night", "4.3 times more likely"],
    "In a Kolkata slum, wearable monitors on older residents recorded hotter air indoors than out all day, and most of all at night. They were 4.3 times more likely than older villagers to meet dangerous heat levels.", { kind: "study", result: "measured" }),
  L("stSleep", "home", "", "st-sleep-review", ["generally associated with degraded sleep quality and quantity", "limited evidence of fast sleep adaptation"],
    "A systematic review found that hotter days and nights, indoors or out, generally go with shorter and poorer sleep, most of all in the warmest regions, with little sign that people adapt quickly.", { kind: "review", result: "review" }),
  L("stSindh", "care", "", "st-sindh-vaccines", ["132.4 million immunization doses", "13.6 % and 21.2 % decline respectively", "comparatively lower decline i.e. 5.8 %"],
    "In Sindh, Pakistan, records of 132.4 million doses show fewer children vaccinated on hot days: 5.8% fewer at fixed sites, and 13.6% to 21.2% fewer where vaccinators travel to families.", { kind: "study", result: "association" }),
  L("stMaternal", "care", "", "st-maternal-198", ["198 studies across 66 countries", "1.25 (95% CI = 1.09, 1.42", "0.95, 1.34", "predominantly high income"],
    "A review of 198 studies in 66 countries, most of them high-income, found the odds of a complication in pregnancy or birth were 1.25 times higher during heat waves. Its pooled estimate for stillbirth was higher too, but its range includes no difference.", { kind: "review", result: "review" }),
  L("stCriWater", "rest", "", "st-cri-dhaka", ["interviewed 64 people, including 54 workers", "led some workers to restrict their intake of water", "avoid drinking more water because of the workload", "worksites lacked designated bathrooms"],
    "In interviews with 54 workers in Dhaka, some garment workers said they drank less because a trip to the toilet cost them output, and most construction and transport workers said their worksites had no toilet.", { kind: "qual", result: "reported" }),
  L("stConsecutiveRest", "rest", "", "st-consecutive-days", ["only five studies used standardized environmental and work conditions across days", "None observed a cumulative impact on heat strain"],
    "Whether heat strain builds up over consecutive work days is still open: a systematic review found only five closely controlled studies, and none measured a build-up. None of them followed what happens at home between shifts.", { kind: "review", result: "review" }),
  // ---- assessing a city's risk; public money; cooling spaces ----
  L("stGovernance", "assessment", "", "st-heat-governance", ["Ambiguity over who is accountable for heat risk governance", "no single agency or coordinating body responsible"],
    "The Extreme Heat Risk Governance Framework and Toolkit (Global Heat Health Information Network, UNDRR and WMO, 2025) finds that in most countries no single agency or body is responsible for bringing heat work together. Its self-assessment asks how leadership and accountability for heat are assigned."),
  L("stEcon", "public-finance", "flows", "st-econ-adaptation", ["Seventeen studies were included", "Urban greening and reflective or vegetated surfaces yielded mixed results", "below one in the first years after implementation", "largely on model- and simulation-based evaluations"],
    "A 2026 systematic review of 17 economic evaluations found that heat-health warning systems most consistently returned more than they cost. Results for greening and reflective surfaces were mixed, and workplace measures returned less than they cost in the first years and more later. Most of the evaluations are models."),
  L("stDhakaCooling", "cooling-spaces", "PUBLIC", "st-dhaka-adaptation", ["field survey of 420 respondents", "public cooling centers remain underutilized (15%)"],
    "In a survey of 420 informal workers in Dhaka, 15% used public cooling centres, while most drank more and opened windows. The survey does not say why the rest did not go."),
];
const source = id => SOURCES.find(s => s.id === id) || null;
const line = key => LINES.find(l => l.key === key);
const on = page => LINES.filter(l => l.page === page);
const ABOUT = {};
function termsBySource() { const o = {}; LINES.forEach(l => { (o[l.src] = o[l.src] || []).push(...l.terms); }); for (const k in o) o[k] = [...new Set(o[k])]; return o; }
module.exports = { SOURCES, ABOUT, LINES, termsBySource, line, on, source };
