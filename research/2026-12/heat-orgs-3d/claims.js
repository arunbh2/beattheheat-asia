// Common Shade: wave D of the organisation waves (briefs/heat-organisations-wave-3-prompt.md), the heat work of IBM, PATH,
// Upaya, Social Alpha and India Water Portal, read on the owner's request of 10 December 2026 and the wave decisions of
// the same day: no page for any organisation, a heat network record only where checked heat work is in a covered
// country, heat-specific work only, work from December 2020 on, nothing left out but campaigning organisations.
// Each line joins a list an existing page already has, by `page` and `at` (tools/org-lines.js gathers every wave), and
// shows only when found() in tools/source-gate.js confirms every term it names in batch 2026-12-heat-orgs-3d
// (stage.js stages every document below; verify-sources.yml checks them).
// India Water Portal is a knowledge and news portal: its lines are what it reports, credited to the outlet, with no
// writer named. Descriptions pasted with the request were leads, never evidence. IBM's checked heat work was found
// outside the places the site covers, so it has no line here (dropped.md). No person is named (institutions only).
// Lines are in the site's words. What was read and left out is in MAP.md and dropped.md beside this file.
"use strict";
const IWP = "India Water Portal";
// tier follows the Fund lenses' three kinds (1 = official, 2 = multilateral or industry, 3 = independent research or civil society)
const SOURCES = [
  { id: "w3d-wri-keepcool", publisher: "World Resources Institute (WRI India, with Social Alpha, ACT Grants, Upaya and CARBSE at CEPT University)", tier: 3, year: 2026, date: "2026", kind: "Initiative page",
    title: "Keep Cool Innovation Challenge: Cool Solutions for a Warming World",
    url: "https://www.wri.org/initiatives/keep-cool-innovation-challenge-cool-solutions-warming-world" },
  { id: "w3d-path-cxh", publisher: "PATH", tier: 3, year: 2023, date: "2023", kind: "Challenge page with its winners",
    title: "Join the Climate x Health Challenge",
    url: "https://www.path.org/our-impact/media-center/join-the-climate-x-health-challenge/" },
  { id: "w3d-iwp-hap", publisher: IWP, tier: 3, year: 2026, date: "2026-12-06", kind: "News feature on a landscape review",
    title: "Rethinking India's heat action plans: Protect people, workers and livestock",
    url: "https://www.indiawaterportal.org/climate-change/rethinking-indias-heat-action-plans-protect-people-workers-and-livestock" },
  { id: "w3d-iwp-agri", publisher: IWP, tier: 3, year: 2026, date: "2026-06-19", kind: "News feature on the FAO and WMO report",
    title: "Food, water and livelihoods: How extreme heat is reshaping India's agrifood system",
    url: "https://www.indiawaterportal.org/agriculture/food-water-and-livelihoods-how-extreme-heat-is-reshaping-indias-agrifood-system" },
];

// a few terms that say what each document is, copied from its own text
const ABOUT = {
  "w3d-wri-keepcool": ["Keep Cool Innovation Challenge"],
  "w3d-path-cxh": ["Climate x Health Challenge"],
  "w3d-iwp-hap": ["Impact of Heat on Human and Animal Health in India: A Landscape Review"],
  "w3d-iwp-agri": ["risk multiplier"],
};

const LINES = [
  // ---- the cooling trap: where money in cooling goes
  { key: "d3KeepCool", page: "cooling-trap", at: "markets", src: "w3d-wri-keepcool",
    text: "WRI India, with Social Alpha, ACT Grants, Upaya and CARBSE at CEPT University, launched the Keep Cool Innovation Challenge, a nationwide call in India for affordable cooling and thermal comfort for the people most exposed to heat. Its first phase, April to December 2026, tests solutions with low-income and informal settlements, gig and outdoor workers, small and marginal farmers, public health facilities and small enterprises, judged on how far they reduce heat stress, their price, whether they work off-grid or on a weak grid, and their potential for scale. A challenge selects solutions to test; it is not an evaluation.",
    terms: ["WRI India, along with Social Alpha, ACT Grants, Upaya and the Center for Advanced Research in Building Science and Energy (CARBSE) at CEPT University", "In its first phase (April 2026 to December 2026)", "gig workers and outdoor workers, small and marginal farmers, public health facilities", "adaptability to off-grid and weak-grid environments"] },

  // ---- care through heat (health and equity)
  { key: "d3PathCooling", page: "care", src: "w3d-path-cxh", kind: "report", result: "",
    text: "PATH's Climate x Health Challenge, a platform for climate solutions in public health settings in India, named among its winners an Indian company's low-power cooling system for health facilities and for emergency use during heat waves. A challenge award is not a record of use in clinics.",
    terms: ["solutions in public health settings", "cooling system for health care facilities and emergency use during heat waves", "Temperate Technologies Private Limited (India)"] },

  // ---- rest without losing income (health and equity)
  { key: "d3IwpWorkers", page: "rest", src: "w3d-iwp-hap", kind: "report", result: "reported",
    text: "In Gandhinagar, 59% of construction workers reported heat-related symptoms in summer against 41% in winter, and salt-pan workers in Tamil Nadu exposed to high heat had 2.3 times the odds of reporting ill health, India Water Portal reports from a landscape review of heat and health in India; for daily-wage workers, a break can mean lost income.",
    terms: ["59% of construction workers reported heat-related symptoms in summer, compared with 41% in winter", "those exposed to high heat had 2.3 times the odds of reporting adverse health outcomes", "For daily-wage workers, taking a break can mean losing income"] },

  // ---- from seed to plate: what heat takes from farms
  { key: "d3IwpWheat", page: "food-and-agriculture", at: "farm", src: "w3d-iwp-agri",
    text: "In India's March and April 2022 heatwave, wheat yields fell by 9 to 34 percent across affected states such as Punjab and Haryana, dairy animals' milk yields by up to 15 percent, and mortality among laying hens rose to nearly eight times the usual monthly average, India Water Portal reports from the FAO and WMO report on extreme heat and agriculture.",
    terms: ["Wheat yields plummeted by 9 to 34 percent across affected states like Punjab and Haryana", "milk yield reductions of up to 15 percent", "mortality rates for layers spiked to nearly eight times the regular monthly average"] },
  { key: "d3IwpMilk", page: "food-and-agriculture", at: "farm", src: "w3d-iwp-hap",
    text: "Heat stress may cost India 1.8 million tonnes of milk a year, almost 2% of production, an estimate from earlier research cited in a landscape review of heat and human and animal health, India Water Portal reports; the review finds research on livestock and heat in India limited.",
    terms: ["heat stress may cause annual milk losses of 1.8 million tonnes in India, equivalent to almost 2% of total production", "The review suggests that research on animals is limited"] },
];

const termsBySource = () => { const o = {}; for (const [k, v] of Object.entries(ABOUT)) (o[k] = o[k] || []).push(...v); LINES.forEach(l => (o[l.src] = o[l.src] || []).push(...l.terms)); for (const k in o) o[k] = [...new Set(o[k])]; return o; };
const line = key => LINES.find(l => l.key === key);
const on = page => LINES.filter(l => l.page === page);
const source = id => SOURCES.find(s => s.id === id);
module.exports = { SOURCES, ABOUT, LINES, termsBySource, line, on, source };
