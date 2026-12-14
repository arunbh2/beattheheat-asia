// Words shared by /sources/ (#institutional-heat), the programme record for ADB's heat technical assistance, the
// "Check a heat investment" section of Plan a response, and llms-full.txt, so they never differ.
// Every line names the staged source it rests on and the terms the source check must find there
// (batch data/inbox/2026-12-institutional-heat, staged by research/2026-12/institutional-heat/stage.js).
// A line shows only when found(source, terms) in tools/source-gate.js confirms them.
"use strict";

const ADB = "Asian Development Bank";
const DOCS = {
  ta: { id: "ihr-ta", short: "ADB technical assistance report 59391-001", title: "Investing in Resilience to Extreme Heat: Sector and Gender-Responsive Adaptation Solutions (technical assistance report, 59391-001)", publisher: ADB, year: 2025,
    url: "https://www.adb.org/sites/default/files/project-documents/59391/59391-001-tar-en.pdf", page: "https://www.adb.org/projects/59391-001/main", licence: "ADB terms of use", kind: "Technical assistance report",
    what: "A proposal approved for technical assistance. Its indicators are targets and expectations, not results." },
  wp: { id: "ihr-wp", short: "ADB Sustainable Development Working Paper 114", title: "Extreme Heat in Asia and the Pacific (ADB Sustainable Development Working Paper 114)", publisher: ADB, year: 2025,
    url: "https://www.adb.org/sites/default/files/publication/1103016/sdwp-114-extreme-heat-asia-pacific.pdf", page: "https://www.adb.org/publications/extreme-heat-asia-pacific", doi: "10.22617/WPS250472-2", licence: "CC BY 3.0 IGO", kind: "Working paper",
    what: "A review of the science and practice of extreme heat. The views are the authors', not necessarily ADB's." },
  bh: { id: "ihr-bh", short: "Beating the Heat (ADB, 2022)", title: "Beating the Heat: Investing in Pro-Poor Solutions for Urban Resilience", publisher: ADB, year: 2022,
    url: "https://www.adb.org/sites/default/files/publication/815696/beating-heat-pro-poor-solutions-urban-resilience.pdf", page: "https://www.adb.org/publications/beating-heat-investing-pro-poor-solutions-urban-resilience", doi: "10.22617/TCS220299-2", licence: "CC BY 3.0 IGO", kind: "Report",
    what: "Projections made in 2022 for secondary cities in eight countries. They keep their 2022 models and scenario." },
  t57: { id: "ihr-57051", short: "ADB technical assistance report 57051-001", title: "Strengthening Women's Resilience to Heat Stress in Asia and the Pacific (technical assistance report, 57051-001)", publisher: ADB, year: 2023,
    url: "https://www.adb.org/sites/default/files/project-documents/57051/57051-001-tar-en.pdf", page: "https://www.adb.org/projects/57051-001/main", licence: "ADB terms of use", kind: "Technical assistance report",
    what: "An earlier, separate technical assistance. Its indicators are targets, not results." },
};

// Each line: { k, doc, s (staged source id), t (terms), text, label? }. label marks a target or an expectation.
const L = (k, doc, s, t, text, label) => ({ k, doc, s, t, text, label: label || "" });
const LINES = [
  // 59391-001
  L("ta-what", "ta", "ihr-ta", ["Technical Assistance Special Fund", "Bangladesh, Thailand, and Timor-Leste"], "A technical assistance of US$1 million, from ADB's Technical Assistance Special Fund, supports Bangladesh, Thailand and Timor-Leste on extreme heat."),
  L("ta-routes", "ta", "ihr-ta", ["at least two sector investment projects", "four knowledge tools"], "It works on two routes: impact assessments of extreme heat adaptation solutions for sector investment projects, and knowledge and tools. It expects at least two sector investment projects and four knowledge tools to result."),
  L("ta-sectors", "ta", "ihr-ta", ["agriculture, urban, water, energy, transport, and health"], "The sectors it names are agriculture, urban development, water, energy, transport and health."),
  L("ta-targets", "ta", "ihr-ta", ["60% of 80 training participants", "including 40% women", "validation workshop"], "Its output targets for 2027 include assessments covering climate, sector and gender, investments validated by governments at workshops, and training where at least 60% of 80 participants, including 40% women, report improved understanding.", "Target for 2027"),
  L("ta-outcome", "ta", "ihr-ta", ["at least two sector investment projects", "draft national strategy"], "Its expected outcome by 2028 is at least two ADB sector investment projects, in at least two countries, that integrate extreme heat adaptation and gender-responsive solutions, and at least one draft national strategy, policy or guidance document.", "Expected by 2028"),
  L("ta-indirect", "ta", "ihr-ta", ["only indirectly address extreme heat"], "An ADB analysis prepared for this assistance, which is not published, reports that the investments national plans recommend often address extreme heat only indirectly. Its method could not be read."),
  L("ta-codesign", "ta", "ihr-ta", ["codesign"], "It records a lesson from the earlier technical assistance 57051-001: the value of women's participation in codesign and feedback."),
  L("ta-tl", "ta", "ihr-ta", ["small island developing state"], "Timor-Leste receives special attention as a small island developing state, with locally based consultants supporting national authorities."),
  L("ta-period", "ta", "ihr-ta", ["November 2027"], "Implementation runs from November 2025 to November 2027."),
  // 57051-001
  L("t57-what", "t57", "ihr-57051", ["Resilience to Heat Stress in Asia and the Pacific", "Cambodia and Pakistan"], "An earlier technical assistance, 57051-001 (August 2023, US$1 million), set out to help selected countries, including Cambodia and Pakistan, understand how heat stress affects women and men differently."),
  L("t57-bh", "t57", "ihr-57051", ["Beating the Heat: Investing in Pro-Poor Solutions for Urban Resilience", "improve preparedness through heat action plans"], "It builds on three recommendations of Beating the Heat, starting with improving preparedness through heat action plans."),
  L("t57-targets", "t57", "ihr-57051", ["Gender-responsive heat action plans developed", "At least 200 women", "women-led heat stress solutions"], "Its targets include gender-responsive heat action plans or new sections of existing plans, at least 200 women taking part in demonstration activities, and, by 2027, at least two ADB projects with women-led heat stress solutions conceptualized.", "Targets for 2026 and 2027"),
  L("t57-consult", "t57", "ihr-57051", ["consultations with women"], "Its heat action plan work includes consultations with women in climate and heat risk assessments."),
  L("t57-page", "t57", "ihr-57051-page", ["Tajikistan"], "ADB's project page now lists Bangladesh, Cambodia, Pakistan, the Philippines, Sri Lanka and Tajikistan."),
  // Working paper 114
  L("wp-what", "wp", "ihr-wp", ["Supporting Adaptation Decision Making for Climate Resilient Investments"], "Working Paper 114 (December 2025) reviews the emerging science of extreme heat for Asia and the Pacific. It was prepared under a different technical assistance, Supporting Adaptation Decision Making for Climate Resilient Investments."),
  L("wp-micro", "wp", "ihr-wp", ["Low-cost digital technologies for microclimate monitoring"], "It notes that low-cost microclimate monitoring shows heat indoors and outdoors can differ strongly from the nearest weather station."),
  L("wp-forecast", "wp", "ihr-wp", ["dry and humid heat", "impact-based"], "Among five recommendations, it proposes upgraded heat forecasting within early warning systems, covering dry and humid heat, with impact-based warnings."),
  L("wp-engage", "wp", "ihr-wp", ["Engaging with affected communities", "co-develop"], "For public services and infrastructure, it proposes engaging affected communities at the outset to co-develop heat-aware measures."),
  L("wp-workers", "wp", "ihr-wp", ["parametric heat insurance", "informal workers"], "It proposes that safeguards and investments assess worker exposure, including parametric heat insurance for informal workers."),
  L("wp-sectors", "wp", "ihr-wp", ["education, labor, and transport"], "Its authors read national adaptation plans in the region as giving attention to health, agriculture and water, with education, labour and transport less often covered."),
  // Beating the Heat
  L("bh-what", "bh", "ihr-bh", ["secondary cities", "Urban Climate Change Resilience Trust Fund"], "Beating the Heat (August 2022) projects heat stress for secondary cities in eight countries. It was financed by the Urban Climate Change Resilience Trust Fund."),
  L("bh-proj", "bh", "ihr-bh", ["ISIMIP", "SSP370"], "Its projections of wet-bulb globe temperature use ISIMIP models at the grid cell nearest each city under SSP370. They leave out city growth, change in the urban heat island and adaptation: projections made in 2022, not observations.", "Projection, 2022"),
  L("bh-work", "bh", "ihr-bh", ["work capacity"], "Its labour figures are losses of work capacity estimated with a risk function, a potential loss, not wages observed to be lost.", "Modelled potential"),
  L("bh-people", "bh", "ihr-bh", ["the urban poor are not homogenous", "voice in decision-making"], "Among its principles, it says the urban poor are not homogenous and names women's voice in decision-making."),
  L("bh-maint", "bh", "ihr-bh", ["Long-term maintenance costs may deter some adaptations", "re-whitening"], "It notes that long-term maintenance costs may deter some adaptations, such as re-whitening cool roofs and pavements."),
  L("bh-maladapt", "bh", "ihr-bh", ["maladaptation", "decreasing adaptive capacity among most vulnerable groups"], "It lists ways adaptation can go wrong, including investments in water and energy reliability that raise prices and lower the adaptive capacity of the most vulnerable groups."),
  L("bh-recs", "bh", "ihr-bh", ["heat action plans", "cool roof"], "Its eight measures include heat action plans and large-scale cool roof programmes."),
];

// Institutional records from the logged searches. cls: A explicit principal heat objective; B documented heat-specific
// component; C adjacent, kept as context outside any heat total; D excluded. A record is shown with its class only when its
// terms were found; money stays in its own currency and is never added up, converted or ranked.
const CLASS = { A: "Heat is the principal objective", B: "A documented heat-specific part", C: "Heat named as context, outside heat work", D: "Not counted as this institution's heat work" };
const I = (inst, k, cls, s, t, text, meta) => Object.assign({ inst, k, cls, s, t, text }, meta || {});
const INSTITUTIONS = [
  I("ADB", "adb-59391", "A", "ihr-ta", ["Technical Assistance Special Fund", "Bangladesh, Thailand, and Timor-Leste"], "Technical assistance 59391-001, Investing in Resilience to Extreme Heat (Bangladesh, Thailand, Timor-Leste).", { stage: "Approved; targets for 2027" }),
  I("ADB", "adb-57051", "A", "ihr-57051", ["Resilience to Heat Stress in Asia and the Pacific", "Cambodia and Pakistan"], "Technical assistance 57051-001, Strengthening Women's Resilience to Heat Stress in Asia and the Pacific.", { stage: "Approved 2023; targets for 2026 and 2027" }),
  I("ADB", "adb-58085", "C", "ihr-adb-58085", ["Climate and Health Initiative", "heat stress"], "A cluster technical assistance on climate-resilient and low-carbon health systems names heat stress among the health effects of climate change; heat is one hazard among several."),
  I("AFD", "afd-gemmes", "A", "ihr-afd-pd73", ["Extreme heat events in Vietnam must be studied more extensively"], "AFD's GEMMES Viet Nam 2 research includes a policy dialogue arguing that extreme heat events in Vietnam need more study to shape adaptation policy.", { also: ["ihr-afd-pr335", "ihr-afd-pd93"] }),
  I("AFD", "afd-hotnights", "A", "ihr-afd-pd93", ["Hotter Cities, Hotter Nights", "GEMMES Viet Nam 2"], "A November 2026 policy dialogue in the same research, Hotter Cities, Hotter Nights, models how urban growth adds to warming in Hanoi and Ho Chi Minh City."),
  I("AFD", "afd-bkk", "C", "ihr-afd-bkk", ["intensifying urban heat", "Bangkok Metropolitan Administration"], "A project with the Bangkok Metropolitan Administration names intensifying urban heat as context, beside pollution and flood risk."),
  I("FCDO", "fcdo-cara-escap", "B", "ihr-fcdo-iloilo", ["Climate Action for a Resilient Asia (CARA) programme", "Urban Heat Action Plan"], "Through its Climate Action for a Resilient Asia (CARA) programme, the UK's Foreign, Commonwealth and Development Office supports ESCAP's work with cities on urban heat action plans, including Iloilo City.", { also: ["ihr-fcdo-coxs"] }),
  I("FCDO", "fcdo-wiser", "C", "ihr-fcdo-wiser", ["WISER Asia Pacific"], "The Met Office's WISER Asia Pacific, funded through CARA, covers weather and climate services and early warning; the programme page read names no heat-specific work."),
  I("FCDO", "uk-esrc-heat", "D", "ihr-fcdo-esrc", ["cope with the effects of extreme heat in developing countries"], "A UK research grant on adapting to extreme heat in developing countries is listed under another government department, so it is not counted as FCDO's work."),
  I("BII", "bii-kashf", "B", "ihr-bii-ar", ["withstand floods and extreme heat", "Kashf"], "British International Investment's 2025 annual report describes support to Kashf in Pakistan for climate-resilient financial products for low-income women, including finance for housing designed to withstand floods and extreme heat, as BII describes it."),
  I("BII", "bii-adapt", "C", "ihr-bii-2tn", ["extreme heat"], "BII's writing on adaptation and resilience as an investment market opens with extreme heat as context."),
  I("DFAT", "dfat-phr", "C", "ihr-dfat-rel", ["Pacific Climate and Health Resilience Package"], "Australia's Pacific Climate and Health Resilience Package, under Partnerships for a Healthy Region, strengthens public health systems in the Pacific; no heat-specific component was found in the records read."),
];

// Probe pages: identity terms plus the heat wording, all staged so a run shows what each page holds.
const P = (id, title, publisher, year, url, kind, expect) => ({ id, title, publisher, year, url, kind, expect });
const PROBES = [
  P("ihr-ta-page", "59391-001: Investing in Resilience to Extreme Heat (project page)", ADB, 2025, DOCS.ta.page, "Project page", ["Investing in Resilience to Extreme Heat", "Timor-Leste", "Impact assessments of extreme heat adaptation solutions"]),
  P("ihr-57051-page", "57051-001: Strengthening Women's Resilience to Heat Stress in Asia and the Pacific (project page)", ADB, 2023, DOCS.t57.page, "Project page", ["Resilience to Heat Stress", "Tajikistan", "Philippines"]),
  P("ihr-adb-58085", "Supporting Climate-Resilient and Low-Carbon Health Systems through the Climate and Health Initiative (technical assistance report, 58085-001)", ADB, 2024, "https://www.adb.org/sites/default/files/project-documents/58085/58085-001-tar-en.pdf", "Technical assistance report", ["Climate and Health Initiative", "heat stress"]),
  P("ihr-afd-pd73", "Extreme heat events in Vietnam must be studied more extensively to develop efficient adaptation policies (Policy Dialogue 73)", "Agence française de développement (AFD)", 2025, "https://afriquedusud.afd.fr/sites/default/files/2025-07/pd_review_extreme_heat_formated_v4.pdf", "Policy brief", ["Extreme heat events in Vietnam must be studied more extensively", "GEMMES"]),
  P("ihr-afd-pd93", "Hotter Cities, Hotter Nights: How Urban Growth Amplifies Global Warming in Hanoi and Ho Chi Minh City (Policy Dialogue 93)", "Agence française de développement (AFD)", 2026, "https://www.afd.fr/sites/default/files/2026-11/policy-dialogue-93_hanoi_hcmc_vf_revised_vf.pdf", "Policy brief", ["Hotter Cities, Hotter Nights", "GEMMES Viet Nam 2"]),
  P("ihr-afd-pr335", "Vietnam in the face of extreme heat events (Research Paper 335)", "Agence française de développement (AFD)", 2024, "https://afd.fr/sites/default/files/2025-04-03-22-27/PR335_version%20corrig%C3%A9e.pdf", "Research paper", ["GEMMES", "Facility 2050", "heat stress"]),
  P("ihr-afd-bkk", "Supporting Bangkok toward a more breathable and resilient city (project page)", "Agence française de développement (AFD)", 2025, "https://www.afd.fr/en/projects/supporting-bangkok-toward-more-breathable-and-resilient-city", "Project page", ["Bangkok Metropolitan Administration", "intensifying urban heat"]),
  P("ihr-afd-cool", "How to Cool Cities in Hot Weather", "Agence française de développement (AFD)", 2025, "https://www.afd.fr/en/actualites/how-cool-cities-hot-weather", "Article", ["How to Cool Cities in Hot Weather", "extreme heat"]),
  P("ihr-fcdo-iloilo", "Regional learning for urban heat action: Iloilo City", "United Nations Economic and Social Commission for Asia and the Pacific (ESCAP)", 2026, "https://www.unescap.org/blog/regional-learning-urban-heat-action-iloilo-city", "Blog post", ["Climate Action for a Resilient Asia (CARA) programme", "Urban Heat Action Plan", "Iloilo City"]),
  P("ihr-fcdo-coxs", "Cox's Bazar Urban Heat Action Planning Workshop, 22-23 July 2026 (concept note and programme)", "United Nations Economic and Social Commission for Asia and the Pacific (ESCAP)", 2026, "https://www.unescap.org/sites/default/d8files/event-documents/Concept%20Note%20%26%20Programme%2C%20%20Cox%27s%20Bazar%20Urban%20Heat%20Action%20Planning%20Workshop%2C%2022-23%20July%202026.pdf", "Concept note", ["Enabling Urban Action to Enhance Climate Resilience in Asia", "Urban Heat Action Planning Workshop"]),
  P("ihr-fcdo-wiser", "WISER Asia Pacific", "Met Office", 2025, "https://www.metoffice.gov.uk/services/government/international-development/weather-and-climate-information-services-wiser/wiser-asia-pacific/wiser-asia-pacific", "Programme page", ["WISER Asia Pacific", "Climate Action for a Resilient Asia", "extreme heat"]),
  P("ihr-fcdo-esrc", "Adaptation and mitigation strategies to cope with the effects of extreme heat in developing countries (DevTracker)", "UK Government, DevTracker", 2025, "https://devtracker.fcdo.gov.uk/projects/GB-GOV-13-OODA-ESRC-BK3MFHS-U7CVUPX-268HG25/summary", "Aid record", ["cope with the effects of extreme heat in developing countries", "DEPARTMENT FOR BUSINESS, ENERGY & INDUSTRIAL STRATEGY"]),
  P("ihr-bii-ar", "Strengthening adaptation and resilience (Annual Review 2025)", "British International Investment", 2025, "https://ar2025.bii.co.uk/the-planet-in-action/strengthening-adaptation-and-resilience/", "Annual report page", ["withstand floods and extreme heat", "Kashf"]),
  P("ihr-bii-2tn", "Adaptation and resilience: a $2 trillion market opportunity the private sector cannot ignore", "British International Investment", 2025, "https://www.bii.co.uk/en/news-insight/insight/articles/adaptation-and-resilience-a-2-trillion-market-opportunity-the-private-sector-cannot-ignore/", "Article", ["adaptation and resilience", "extreme heat"]),
  P("ihr-dfat-rel", "Supporting action on climate change and health in the Pacific and Southeast Asia (media release)", "Australian Government, Department of Foreign Affairs and Trade", 2025, "https://ministers.dfat.gov.au/minister/pat-conroy/media-release/supporting-action-climate-change-and-health-pacific-and-southeast-asia", "Media release", ["Pacific Climate and Health Resilience Package", "Partnerships for a Healthy Region", "heat"]),
  P("ihr-dfat-ccas", "Climate Change Action Strategy", "Australian Government, Department of Foreign Affairs and Trade", 2019, "https://www.dfat.gov.au/sites/default/files/climate-change-action-strategy.pdf", "Strategy", ["Climate Change Action Strategy", "heat"]),
];

// the staged records: each document with every term its lines rest on, then the probe pages
const termsOf = id => [...new Set(LINES.filter(l => l.s === id).flatMap(l => l.t).concat(INSTITUTIONS.filter(x => x.s === id).flatMap(x => x.t)))];
const STAGE = ["ta", "wp", "bh", "t57"].map(d => { const x = DOCS[d]; return { id: x.id, title: x.title, publisher: x.publisher, year: x.year, url: x.url, kind: x.kind, expect: termsOf(x.id) }; })
  .concat(PROBES.map(p => Object.assign({}, p, { expect: [...new Set(p.expect.concat(termsOf(p.id)))] })));


// "Check a heat investment": an optional section on an action in Plan a response (plan/invest-check.js).
// Common Shade's prompts, labelled so; each check names the checked lines it draws on by key (LINES above, or a line
// from an earlier batch in EXTRA), and a line held by the gate is left out of the section and the note.
const INVEST = {
  h: "Check a heat investment",
  open: "What needs to keep working during extreme heat?",
  lede: "An optional check on one action: whether people can act on a warning, who can change the design, and who keeps the service working on the hottest day. Common Shade's prompts, drawn from the documents listed with each check. Nothing here scores the action or says it qualifies for money.",
  keepHint: "For example: the vegetable market stays open with shade and water between noon and 4 pm.",
  chain: { h: "Can people act on a warning?", hint: "A warning protects people only when every step happens. A step shown by a record is different from a step assumed.",
    steps: [["alert", "A warning is issued"], ["received", "People receive it"], ["understood", "People understand it"], ["able", "People are able to act on it"], ["service", "The service they turn to is there"]],
    states: [["record", "Shown by a record"], ["assumed", "Assumed"], ["unknown", "Not known"]],
    note: "Where could this chain break?", lines: ["wp-forecast", "wp-workers"] },
  design: { h: "Who can change the design?", hint: "Being consulted is not the same as being able to change the design. Write down what changed, and who decides next time.",
    fields: [["whose", "Whose input changed the design?", "For example: women traders' association, at two meetings in March"], ["changed", "What changed because of it?", "For example: the shade now covers the fish stalls too"], ["decides", "Who decides if it changes again?", "For example: the market committee, which now includes two traders"]],
    lines: ["wp-engage", "ta-codesign", "t57-consult", "bh-people"] },
  hold: { h: "Will the service hold up?", hint: "Name who keeps it working, from which budget, and what happens when power, water or staff run short.",
    fields: [["who", "Who keeps it working on the hottest day?", "For example: the ward office's maintenance team"], ["budget", "From which budget, after the first year?", "For example: the market's fee income, line 4"], ["fail", "What happens if power, water or staff fail?", "For example: a water tanker on call; shade needs no power"]],
    lines: ["bh-maint", "bh-maladapt"] },
  sectorH: "One question for this sector",
  sectors: [
    ["agriculture", "Agriculture", "When do field and market work pause in the hottest hours, and what replaces the income lost?", []],
    ["urban", "Urban development", "Who maintains it after the first year, and what does upkeep cost?", ["bh-maint"]],
    ["water", "Water", "Could it raise prices or cut supply for the people who can least afford it?", ["bh-maladapt"]],
    ["energy", "Energy", "What happens to it during a power cut on the hottest day?", []],
    ["transport", "Transport", "Do people waiting or walking on the route have shade and water?", []],
    ["health", "Health", "Will the clinic, its equipment and its medicines stay cool and powered enough to keep working?", ["adraPowerBackup", "adraAsha"]],
    ["education", "Education", "Do classes, exams and school meals have a plan for the hottest weeks?", ["wp-sectors"]],
  ],
  preview: "Review what will be added",
  add: "Add to my plan",
  noteH: "Heat investment note",
  noteLede: "What this action needs to keep working in extreme heat, whose input changed it, and who keeps it working. The documents listed are where each question comes from; they do not assess this action.",
  targets: "A target in a project document is not a result.",
  priv: "This note stays in your browser until you print or copy it. It asks nothing about any person.",
};
// Lines from earlier checked batches that a check draws on, with what limits them.
const EXTRA = [
  { k: "adraPowerBackup", from: "research/2026-12/adra-heat/claims.js", qual: "An assessment in Delhi and Amravati district, from focus groups and interviews; not an official publication of the National Disaster Management Authority." },
  { k: "adraAsha", from: "research/2026-12/adra-heat/claims.js", qual: "An assessment in Delhi and Amravati district, from focus groups and interviews; not an official publication of the National Disaster Management Authority." },
];

module.exports = { DOCS, LINES, CLASS, INSTITUTIONS, PROBES, STAGE, INVEST, EXTRA };
