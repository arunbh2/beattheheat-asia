// Common Shade: what five organisations' own work on extreme heat adds to existing pages (SEEDS, CEEW, WRI with WRI
// India, C40 Cities and Socratus; the brief is briefs/five-organisations-heat-prompt.md, the owner's decisions of
// 10 December 2026 in its section 8). No page for any organisation: each line joins a list an existing page already
// has, by `page` and `at`, and shows only when found() in tools/source-gate.js confirms every term it names in batch
// 2026-12-five-orgs-heat (stage.js stages every document below; verify-sources.yml checks them).
// Rules kept here (D3, D4, D6): an organisation's own figures are reported as its own, with the kind of document; they
// are never added together or compared across organisations. A modelled or planned figure says so. An example from
// outside Asia is labelled "learning from elsewhere" and names its place. Only work from December 2020 on. No staff
// member is named or quoted by name (institutions only). Lines are in the site's words. What was read and left out is
// in MAP.md and dropped.md beside this file.
"use strict";
const CEEW = "Council on Energy, Environment and Water (CEEW)", WRI = "World Resources Institute (WRI)", WRII = "WRI India";
const WI = "https://wri-india.org/perspectives/";
// tier follows the Fund lenses' three kinds (3 = independent research: a think tank, a university, the press)
const SOURCES = [
  // ---- CEEW
  { id: "fo-ceew-hri", org: "ceew", publisher: CEEW, tier: 3, year: 2025, date: "2025-05", kind: "Research report",
    title: "How Extreme Heat is Impacting India: Assessing District-level Heat Risk",
    url: "https://www.ceew.in/sites/default/files/ceew-madrehow-extreme-heat-is-impacting-india-final-web-file.pdf",
    read: "https://www.ceew.in/publications/mapping-climate-risks-and-impacts-of-extreme-heatwave-disaster-in-indian-districts" },
  { id: "fo-ceew-lwh", org: "ceew", publisher: "Global Heat Health Information Network South Asia Hub, hosted by CEEW", tier: 3, year: 2026, date: "2026-10", kind: "Country synthesis report",
    title: "Living with Heat in India: Heat-health Risks, Vulnerability, and Emerging Responses",
    url: "https://www.ceew.in/sites/default/files/ceew-india-warming-world-heat-health-action.pdf" },
  { id: "fo-ceew-lcaw", org: "ceew", publisher: CEEW, tier: 3, year: 2026, date: "2026-09", kind: "Discussion brief (roundtable synthesis)",
    title: "Thriving in a Warming World: Improving Climate Intelligence for Resilient Global Cities",
    url: "https://www.ceew.in/sites/default/files/ceew-thriving-warming-world-climate-intelligence-extreme-heat.pdf" },
  // ---- WRI (global)
  { id: "fo-wri-ccl-release", org: "wri", publisher: WRI, tier: 3, year: 2026, date: "2026-03-18", kind: "News release",
    title: "New Global Platform Maps Urban Heat Risks Block by Block, and Shows Cities How to Cool Them",
    url: "https://www.wri.org/news/release-new-global-platform-maps-urban-heat-risks-block-block-and-shows-cities-how-cool-them" },
  { id: "fo-wri-ccl", org: "wri", publisher: WRI, tier: 3, year: 2026, date: "2026-03-17", kind: "Data platform page",
    title: "Cool Cities Lab", url: "https://www.wri.org/data/cool-cities-lab" },
  // ---- WRI India
  { id: "fo-wrii-heat", org: "wriindia", publisher: WRII, tier: 3, year: 2026, kind: "Programme page",
    title: "Heat", url: "https://wri-india.org/initiatives/heat" },
  { id: "fo-wrii-mapped", org: "wriindia", publisher: WRII, tier: 3, year: 2026, date: "2026-05-26", kind: "Data story",
    title: "Heat, mapped", url: "https://wri-india.org/data/heat-mapped" },
  { id: "fo-wrii-surat", org: "wriindia", publisher: WRII, tier: 3, year: 2025, date: "2025-08-04", kind: "Commentary with field measurements",
    title: "Addressing humid heat inside Surat's textile MSMEs", url: WI + "addressing-humid-heat-inside-surats-textile-msmes" },
  { id: "fo-wrii-riders", org: "wriindia", publisher: WRII, tier: 3, year: 2026, date: "2026-05-28", kind: "Commentary from worker conversations",
    title: "Rising heat's invisible burden on delivery workers", url: WI + "rising-heats-invisible-burden-delivery-workers" },
  { id: "fo-wrii-mp", org: "wriindia", publisher: WRII, tier: 3, year: 2026, kind: "Commentary on a city heat assessment",
    title: "How Madhya Pradesh can tackle rising heat", url: WI + "how-madhya-pradesh-can-tackle-rising-heat" },
  { id: "fo-wrii-divide", org: "wriindia", publisher: WRII, tier: 3, year: 2026, date: "2026-05-12", kind: "Commentary",
    title: "India's heat divide: rethinking thermal comfort and equity", url: WI + "indias-heat-divide-rethinking-thermal-comfort-equity" },
  // ---- C40 Cities (c40.org refuses this session's reader; the GitHub check decides, and a line waits until it passes)
  { id: "fo-c40-acc", org: "c40", publisher: "C40 Cities", tier: 2, year: 2025, kind: "Programme page",
    title: "Cool Cities Accelerator", url: "https://www.c40.org/accelerators/cool-cities/" },
  { id: "fo-c40-news", org: "c40", publisher: "C40 Cities", tier: 2, year: 2025, date: "2025-11", kind: "News release",
    title: "Global cities unite to tackle the risks of extreme heat", url: "https://www.c40.org/news/global-cities-unite-to-tackle-the-risks-of-extreme-heat/" },
  // ---- SEEDS
  { id: "fo-seeds-iwp", org: "seeds", publisher: "India Water Portal", tier: 3, year: 2024, date: "2024-05-31", kind: "News feature on SEEDS' work",
    title: "Climate action in urban spaces: SEEDS cool roof solutions in Delhi slums",
    url: "https://www.indiawaterportal.org/climate-change/climate/climate-action-urban-spaces-seeds-cool-roof-solutions-delhi-slums" },
  { id: "fo-seeds-ms", org: "seeds", publisher: "Microsoft (a partner in the work)", tier: 2, year: 2022, date: "2022-09-01", kind: "Partner's feature on SEEDS' work",
    title: "AI is helping vulnerable communities in India better understand heat wave dangers",
    url: "https://news.microsoft.com/source/asia/features/ai-is-helping-vulnerable-communities-in-india-better-understand-heat-wave-dangers/" },
  // ---- Socratus
  { id: "fo-socratus-home", org: "socratus", publisher: "Socratus", tier: 3, year: 2026, kind: "Organisation's own site",
    title: "Socratus", url: "https://socratus.org/" },
  { id: "fo-socratus-grp", org: "socratus", publisher: "Global Resilience Partnership (Socratus' funder)", tier: 2, year: 2025, date: "2025-04-01", kind: "Funder's story of the project",
    title: "Art for Resilience in Bengaluru", url: "https://www.globalresiliencepartnership.org/art-for-resilience-in-bengaluru/" },
  { id: "fo-icc-blr", org: "socratus", publisher: "India Climate Collaborative", tier: 3, year: 2026, kind: "Implementer's article (Jan Sahas and the Migrants Resilience Collaborative)",
    title: "Centering workers in heat resilience: from lived experience to systemic action",
    url: "https://indiaclimatecollaborative.org/blog/centering-workers-in-heat-resilience-from-lived-experience-to-systemic-action" },
];

// what each document is, in its own words (staged so the record of what was read rests on the text too)
const ABOUT = {
  "fo-ceew-hri": ["covers 734 districts across all Indian states", "based entirely on open-access data"],
  "fo-ceew-lwh": ["GHHIN South Asia Hub, hosted by the Council on Energy, Environment and Water (CEEW)"],
  "fo-ceew-lcaw": ["convened during the London Climate Action Week 2026"],
  "fo-wri-ccl": ["co-designed with city decision-makers"],
  "fo-wrii-heat": ["acknowledge extreme heat as the new normal"],
  "fo-socratus-home": ["Climate Recipes"],
  "fo-c40-news": ["extreme heat"],
};

// page: assessment (tools/wb-heat-text.js, "Where records are thin"), public-finance (tools/fund-lenses-text.js, `at`),
// cooling-trap (tools/system-lenses-text.js, `at`), cooling-spaces (tools/cooling-spaces-text.js, `at`),
// home / rest (tools/health-equity-text.js, placed by key in tools/build-health-equity.js)
const LINES = [
  // ---- assessing a city's heat risk: counting and mapping heat where records are thin
  { key: "foCeewDistricts", page: "assessment", src: "fo-ceew-hri",
    text: "CEEW's district-level assessment, built entirely from open data across 35 indicators of hazard, exposure and vulnerability, places 417 of India's 734 districts at high or very high heat risk. It is CEEW's own index, not an official classification, and its authors note that state findings are still to be ground-truthed.",
    terms: ["417 out of 734 Indian districts", "based on 35 indicators", "will be validated through further ground-truthing"] },
  { key: "foCeewNights", page: "assessment", src: "fo-ceew-hri",
    text: "Between 2012 and 2022, nearly 70 percent of districts had five or more additional very warm nights each summer against a 1982 to 2011 baseline, while about 28 percent had five or more additional very hot days, the same CEEW report finds: nights are warming faster than days.",
    terms: ["nearly 70 per cent of districts experienced an additional five", "only ~28 per cent of", "rising faster than that of very hot days"] },
  { key: "foCeewHaps", page: "assessment", src: "fo-ceew-hri",
    text: "Of 15 state and union territory heat action plans publicly available in November 2024, CEEW found that only 2 had undertaken a heat risk and vulnerability assessment.",
    terms: ["We reviewed 15 publicly available state and UT-level heat action plans", "only 2 had undertaken heat risk and vulnerability assessments"] },
  { key: "foLwhCount", page: "assessment", src: "fo-ceew-lwh",
    text: "India's national heat illness and death surveillance recorded about 71,880 suspected heatstroke cases and 381 heatstroke deaths between 2021 and 2024; the GHHIN South Asia Hub's 2026 country report reads these as serious underestimates of heat's full impact.",
    terms: ["71,880 suspected heatstroke", "381 heatstroke deaths", "seriously", "underestimate the greater and variable impact of heat"] },
  { key: "foWriiIndex", page: "assessment", src: "fo-wrii-mapped",
    text: "No single index captures heat stress well everywhere, WRI India's data story argues: Mumbai needs to follow humid heat, while Jaisalmer needs to follow hot, dry winds.",
    terms: ["There is no single index that captures heat stress accurately across all contexts", "Jaisalmer must monitor frequent hot and dry winds"] },
  { key: "foWriiMp", page: "assessment", src: "fo-wrii-mp",
    text: "Across five Madhya Pradesh cities, WRI India's assessment finds extreme heat stress lasting about 5 to 7 hours a day; in Bhopal, sparsely shaded, densely built informal settlements run 4 to 6 °C hotter than nearby residential areas.",
    terms: ["extreme heat stress persists for approximately 5–7 hours each day", "informal settlements experience 4–6°C higher temperatures"] },
  { key: "foCcl", page: "assessment", src: "fo-wri-ccl-release",
    text: "WRI's Cool Cities Lab, launched in March 2026 as a free, open-source platform, maps heat risk block by block from globally available open data and lets a city model how trees, shade structures and cool roofs could lower heat stress nearby. Its first cities include Bhopal, Gwalior, Indore and Jabalpur in India, and Jakarta.",
    terms: ["free, open-source platform", "built on globally available open data", "trees, shade structures and cool roofs", "Bhopal, Gwalior, Indore, Jabalpur", "Jakarta"] },
  { key: "foCclElsewhere", page: "assessment", src: "fo-wri-ccl-release",
    text: "Learning from elsewhere: in Atlanta, United States, WRI reports that Cool Cities Lab data on reflective roofs helped spur the city's 2025 Cool Roof Ordinance, which is expected (a projection, not a measurement) to lower citywide temperatures by 1.4 °C.",
    terms: ["2025 Cool Roof Ordinance", "expected to lower citywide temperatures by 1.4 degrees C"] },
  { key: "foCclNetworks", page: "assessment", src: "fo-wri-ccl-release",
    text: "WRI says it is offering Cool Cities Lab data and support to cities through networks including C40 Cities' Cool Cities Accelerator and the UN Environment Programme-led Cool Coalition's Beat the Heat Implementation Drive.",
    terms: ["C40 Cities’ Cool Cities Accelerator", "Beat the Heat Implementation Drive"] },
  { key: "foC40Acc", page: "assessment", src: "fo-c40-acc",
    text: "C40 Cities' Cool Cities Accelerator, launched in November 2025, asks signatory cities to work on both immediate life-saving actions and long-term urban transformation for heat.",
    terms: ["Cool Cities Accelerator", "life-saving", "long-term"] },
  { key: "foSeedsRisk", page: "assessment", src: "fo-seeds-ms",
    text: "SEEDS' AI model, developed with Microsoft, scores the heat risk of each house from built-up density, vegetation, nearness to water and roof type, and had produced heat risk information for about 125,000 people in slums in New Delhi and Nagpur by 2022, as Microsoft's feature on the work reports.",
    terms: ["Built-up density, vegetation, proximity of the building to a water body, roof-type classification", "around 125,000 people living in slums in New Delhi"] },

  // ---- public finance: from allocation to delivery
  { key: "foCeewSdmf", page: "public-finance", at: "flows", src: "fo-ceew-hri",
    text: "In 2024 heatwaves became eligible for project funding from India's state disaster mitigation funds, which CEEW counts as 20 percent of overall disaster management funding; CEEW's 2025 report proposes using them for heat risk reduction, from cooling shelters to early warning and nature-based solutions.",
    terms: ["Utilise the state disaster mitigation fund (SDMF) for heat risk reduction", "constitutes", "20 per cent of the overall disaster management fund", "such as cooling shelters"] },
  { key: "foLwhNotified", page: "public-finance", at: "flows", src: "fo-ceew-lwh",
    text: "Heatwaves were declared a nationally notified natural disaster in August 2026, the GHHIN South Asia Hub's country report records; CEEW's 2025 report had noted that, as of March 2025, heatwaves were not among the disasters eligible for full funding from India's disaster response funds.",
    terms: ["heatwaves", "were declared a nationally notified natural", "disaster in August 2026"] },
  { key: "foCeewParametric", page: "public-finance", at: "flows", src: "fo-ceew-hri",
    text: "Because heat risk clusters across neighbouring districts and states, CEEW proposes regional parametric insurance to pay out quickly after extreme heat, with a focus on outdoor workers' lost livelihoods. This is a proposal, not an existing scheme.",
    terms: ["significant regional coherence within and", "we recommend developing regional parametric insurance mechanisms"] },

  // ---- the cooling trap
  { key: "foWriiAcStreet", page: "cooling-trap", at: "street", src: "fo-wrii-divide",
    text: "Air conditioners move heat outside, raising local temperatures in densely built settlements, and surging demand from cooling appliances can strain distribution grids and cause outages, WRI India notes; power cuts fall hardest on lower-income households, where backup power is rare.",
    terms: ["Air conditioners transfer heat outside", "trigger distribution grid equipment failures", "backup power is rare"] },
  { key: "foWriiBldc", page: "cooling-trap", at: "standards", src: "fo-wrii-divide",
    text: "High upfront costs keep energy-efficient fans out of reach of many vulnerable households; WRI India points to distribution company appliance programmes as a way to bring costs down through scale, and notes that such programmes for fans, air conditioners and refrigerators remain limited and inconsistent.",
    terms: ["Brushless Direct Current (BLDC) fans", "DISCOM level appliance distribution and replacement programmes", "remain limited and inconsistent"] },

  // ---- community cooling spaces
  { key: "foSeedsShelter", page: "cooling-spaces", at: "DAY", src: "fo-seeds-iwp",
    text: "In Kishan Kunj, East Delhi, SEEDS built a cooling shelter from eco-friendly materials where rickshaw pullers and construction workers can rest, and women from the community made street shade from old sarees and plastic bottles, a 2024 feature on the work reports.",
    terms: ["cooling shelter made from eco-friendly materials", "rickshaw pullers and construction workers", "repurposing old sarees and plastic bottles"] },
  { key: "foIccCentres", page: "cooling-spaces", at: "PUBLIC", src: "fo-icc-blr",
    text: "In Bengaluru, Jan Sahas and the Migrants Resilience Collaborative report that over 20 cooling centres are expected to reach more than 20,000 workers this year, alongside hydration pilots; these are the implementer's own planned figures, not an evaluation.",
    terms: ["over 20 cooling centres are expected to reach more than 20,000 workers", "hydration pilots"] },

  // ---- home is also the workplace (health and equity)
  { key: "foSeedsTin", page: "home", src: "fo-seeds-ms", kind: "report", result: "reported",
    text: "SEEDS has measured how much hotter Delhi's slums run than the rest of the city; its co-founder described a tin shack reaching about 45 °C indoors on a 38 °C day, with older people and young children, who stay indoors, suffering most. The figures are SEEDS' own, reported in a partner's feature.",
    terms: ["measured the temperature disparity between the slums and other parts of the city", "the indoor temperature can be as high as 45°C"] },
  { key: "foSeedsCost", page: "home", src: "fo-seeds-ms", kind: "report", result: "reported",
    text: "When SEEDS laid an insulation sheet on a tin roof, neighbours copied it, but not everyone could afford the cost of around INR 15,000; one resident used jute bags on a bamboo roof instead.",
    terms: ["not everyone could afford the cost, which was around INR 15,000", "jute bags on top of her bamboo roof"] },

  // ---- rest without losing income (health and equity)
  { key: "foWriiRiders", page: "rest", src: "fo-wrii-riders", kind: "report", result: "reported",
    text: "Delivery riders in Delhi told WRI India that peak hours coincide with the hottest part of the day, that phones overheat and apps freeze in direct sun, and that some were penalised for delays the heat caused.",
    terms: ["coincide with the hottest parts of the day", "phones often shut down automatically", "penalised for delayed or missed deliveries"] },
  { key: "foWriiSurat", page: "rest", src: "fo-wrii-surat", kind: "report", result: "reported",
    text: "In Surat's textile processing units, WRI India's preliminary measurements in four units in June 2025 found indoor temperatures of 26 to 40 °C and humidity of 30 to 99 percent; units said summer absenteeism can rise to 35 percent.",
    terms: ["preliminary measurements in four textile processing MSMEs in Surat in June 2025", "worker absenteeism can rise to 35%"] },
  { key: "foSocratusGig", page: "rest", src: "fo-socratus-grp", kind: "report", result: "reported",
    text: "In eight focus groups Socratus ran with the Bengaluru Sustainability Forum's Climate Charche by February 2025, with women from slums, migrant workers, food delivery workers, pourakarmikas and others often left out of city planning, gig workers described changing their schedules to escape extreme heat.",
    terms: ["eight Focus Group Discussions (FGDs) had been conducted", "Climate Charche", "gig workers adjust their schedules to escape extreme heat"] },
  { key: "foIccMigrants", page: "rest", src: "fo-icc-blr", kind: "report", result: "reported",
    text: "A Migrants Resilience Collaborative study cited by Jan Sahas found that 89 percent of migrant workers named heat as their main weather stressor, and 83 percent reported lost wages.",
    terms: ["89% identifying heat as the primary stressor", "83% report wage loss"] },
];

const termsBySource = () => { const o = {}; for (const [k, v] of Object.entries(ABOUT)) (o[k] = o[k] || []).push(...v); LINES.forEach(l => (o[l.src] = o[l.src] || []).push(...l.terms)); for (const k in o) o[k] = [...new Set(o[k])]; return o; };
const line = key => LINES.find(l => l.key === key);
const on = page => LINES.filter(l => l.page === page);
const source = id => SOURCES.find(s => s.id === id);
module.exports = { SOURCES, ABOUT, LINES, termsBySource, line, on, source };
