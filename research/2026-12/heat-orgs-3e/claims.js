// Common Shade: wave E of the organisation waves (briefs/heat-organisations-wave-3-prompt.md), the heat work of IBM,
// read on the owner's request of 10 December 2026 ("IBM's checked heat work is global (with C40 and the Group on Earth
// Observations) or in Africa ... to feature", and "look for CSR funded work too") and the wave decisions of the same day:
// no page for any organisation, a heat network record only where checked heat work is in a covered country,
// heat-specific work only, work from December 2020 on. Work outside Asia is labelled "Learning from elsewhere" and names
// its place, as the five organisations' lines do.
// Each line joins a list an existing page already has, by `page` and `at` (tools/org-lines.js gathers every wave), and
// shows only when found() in tools/source-gate.js confirms every term it names in batch 2026-12-heat-orgs-3e
// (stage.js stages every document below; verify-sources.yml checks them). No person is named (institutions only).
// IBM's CSR funding of the Jalgaon Climate Action Plan was looked for and not found in any document read: it stays out
// as an open lead (dropped.md). Lines are in the site's words. What was read and left out is in MAP.md and dropped.md.
"use strict";
// tier follows the Fund lenses' three kinds (1 = official, 2 = multilateral or industry, 3 = independent research or civil society)
const SOURCES = [
  { id: "w3e-ibm-impact", publisher: "IBM", tier: 2, year: 2026, date: "2026", kind: "Programme page (IBM Impact Accelerator)",
    title: "IBM Impact Accelerator",
    url: "https://www.ibm.com/responsibility/programs/ibm-impact-accelerator" },
  { id: "w3e-geo-c40", publisher: "Group on Earth Observations", tier: 2, year: 2025, date: "2025-02-11", kind: "News release",
    title: "IBM, C40 Cities and the Group on Earth Observations collaborate on a new AI project for resilient cities",
    url: "https://earthobservations.org/news/ibm-c40-cities-and-group-earth-observations-collaborate-new-ai-project-resilient-cities" },
  { id: "w3e-ibm-think-heat", publisher: "IBM", tier: 2, year: 2024, date: "2024-07-22", kind: "Article (IBM Think)",
    title: "How AI is helping to battle extreme heat",
    url: "https://www.ibm.com/think/insights/ai-battle-extreme-heat" },
];

// a few terms that say what each document is, copied from its own text
const ABOUT = {
  "w3e-ibm-impact": ["Heat Insights Tool"],
  "w3e-geo-c40": ["IBM Sustainability Accelerator"],
  "w3e-ibm-think-heat": ["extreme heat"],
};

const LINES = [
  // ---- assessing a city's heat risk: where records are thin
  { key: "e3HeatInsights", page: "assessment", src: "w3e-ibm-impact",
    text: "IBM and C40 Cities, with the Global Covenant of Mayors for Climate and Energy and the Group on Earth Observations, built the Heat Insights Tool, a free and publicly available AI platform that combines demographic, environmental and other data to find neighbourhoods with high heat exposure and support adaptation planning. IBM's page says it was piloted in India and Brazil; a pilot is not a record of how a city used it.",
    terms: ["worked together to create the Heat Insights Tool, a free and publicly available solution that helps governments understand and mitigate urban heat risk", "identify neighborhoods facing high heat exposure and support adaptation planning", "Piloted in India and Brazil"] },
  { key: "e3GeoService", page: "assessment", src: "w3e-geo-c40",
    text: "The collaboration behind it was announced in February 2025 through the IBM Sustainability Accelerator, to help cities analyse risks from extreme heat and the urban heat island effect; the Group on Earth Observations said it would test initial ideas from its Global Heat Resilience Service. Each organisation selected for the accelerator was to receive up to US$3 million in cash and in-kind technology and services, the release says; that is an offer, not money spent.",
    terms: ["IBM (NYSE: IBM), C40 Cities and the Group on Earth Observations today announced a new collaboration through the IBM Sustainability Accelerator", "help cities analyze potential risks that may arise as a result of extreme heat and the urban heat island effect", "test initial ideas from GEO's Global Heat Resilience Service", "Each organization will receive up to $3 million in cash and in-kind donations of technology and services"] },
  { key: "e3He2at", page: "assessment", src: "w3e-ibm-think-heat",
    text: "Learning from elsewhere: in Africa, researchers in the Heat and Health African Transdisciplinary Center (HE2AT Center) are using IBM's Earth Observation foundation models to develop a system that maps surface urban heat islands and alerts people to when and where extreme heat hotspots appear within a city, part of a consortium developing an early warning system for extreme heat, IBM reports. A system in development is not one in use.",
    terms: ["Heat and Health African Transdisciplinary Center", "leveraging IBM's Earth Observation foundation models to develop a system that can characterize surface urban heat islands", "issue alerts about when and where extreme heat hotspots appear within a city", "developing an early warning system for extreme heat events"] },

  // ---- care through heat (health and equity)
  { key: "e3HeatAlert", page: "care", src: "w3e-ibm-impact", kind: "report", result: "",
    text: "Learning from elsewhere: in Massachusetts, United States, IBM and the health system Mass General Brigham developed Heat Alert, an AI tool that helps health systems forecast heat events and find the patient groups most at risk, so that providers can reach those patients with timely information before a heat wave, IBM reports. IBM's page describes the tool; it is not an evaluation.",
    terms: ["IBM and MGB developed Heat Alert", "helps healthcare systems forecast heat events and identify at-risk patient groups", "reach those patients with timely information before a heat wave hits", "Massachusetts, United States"] },
];

const termsBySource = () => { const o = {}; for (const [k, v] of Object.entries(ABOUT)) (o[k] = o[k] || []).push(...v); LINES.forEach(l => (o[l.src] = o[l.src] || []).push(...l.terms)); for (const k in o) o[k] = [...new Set(o[k])]; return o; };
const line = key => LINES.find(l => l.key === key);
const on = page => LINES.filter(l => l.page === page);
const source = id => SOURCES.find(s => s.id === id);
module.exports = { SOURCES, ABOUT, LINES, termsBySource, line, on, source };
