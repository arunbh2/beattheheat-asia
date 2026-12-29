// The planetary context on the homepage (tools/planet-text.js), read from original publications in December 2026. Each line
// holds the exact words of its source that it rests on; a line shows only when tools/source-gate.js found them all.
// `url` is the address a reader opens; `check` is the document itself, read by the source check.
"use strict";
const SOURCES = [
  { id: "pe-ipcc-syr", title: "Climate Change 2023: Synthesis Report, Summary for Policymakers", publisher: "IPCC", year: 2023, date: "2023-03-20", kind: "Assessment report", tier: 1,
    url: "https://www.ipcc.ch/report/ar6/syr/", check: "https://www.ipcc.ch/report/ar6/syr/downloads/report/IPCC_AR6_SYR_SPM.pdf" },
  // already read by an earlier batch (2026-11-heat-interactives): the same id and address, with one more term
  { id: "src-hi-ipcc-spm", title: "Climate Change 2021: The Physical Science Basis, Summary for Policymakers", publisher: "IPCC Working Group I", year: 2021, date: "2021-08-09", kind: "Assessment report", tier: 1,
    url: "https://www.ipcc.ch/report/ar6/wg1/downloads/report/IPCC_AR6_WGI_SPM.pdf" },
  { id: "pe-overshoot", title: "Overconfidence in climate overshoot", publisher: "Nature", year: 2024, date: "2024-10-09", kind: "Peer-reviewed study", tier: 1, url: "https://www.nature.com/articles/s41586-024-08020-9" },
  { id: "pe-zecmip", title: "Is there warming in the pipeline? A multi-model analysis of the Zero Emissions Commitment from CO2", publisher: "Biogeosciences", year: 2020, date: "2020-06-15", kind: "Peer-reviewed study", tier: 1, url: "https://bg.copernicus.org/articles/17/2987/2020/" },
];
const LINES = [
  { key: "peUnequal", src: "pe-ipcc-syr", page: "home", terms: ["Vulnerable communities who have historically contributed the least to current climate change are disproportionately affected"],
    text: "Many of the communities that contributed least to climate change are affected most." },
  { key: "peLost", src: "pe-ipcc-syr", page: "home", terms: ["Overshoot entails adverse impacts, some irreversible", "increasingly irreversible losses, in terrestrial, freshwater, cryospheric, and coastal and open ocean ecosystems"],
    text: "Not everything. Even if warming passes a limit and is later brought back down, some of the harm done in between is permanent: lives are not returned, and some damaged ecosystems do not recover." },
  { key: "peReverse", src: "pe-overshoot", page: "home", terms: ["we cannot be confident that temperature decline after overshoot is achievable within the timescales expected today"],
    text: "Nor is it certain that temperatures could be brought back down as quickly as is expected today." },
  { key: "peZero", src: "pe-zecmip", page: "home", terms: ["the most likely value of ZEC on multi-decadal timescales is close to zero", "Models exhibit a wide variety of behaviours after emissions cease"],
    text: "But the future is not fixed. If carbon dioxide emissions fell to net zero, the most likely result over the next few decades is little further warming from that gas, though climate models differ." },
  { key: "peEvery", src: "pe-ipcc-syr", page: "home", terms: ["escalate with every increment of global warming", "Adaptation does not prevent all losses and damages"],
    text: "Every increment of warming avoided reduces additional risk. Protection reduces harm too, but it has limits, so it cannot stand in for cutting emissions." },
  { key: "peSinks", src: "src-hi-ipcc-spm", page: "home", terms: ["the ocean and land carbon sinks are projected to be less effective at slowing the accumulation of CO2 in the atmosphere"],
    text: "In the Earth system, the planet's own responses can slow warming or add to it. One example: if carbon dioxide emissions keep rising, oceans and land are projected to become less effective at slowing its build-up in the air." },
];
const termsBySource = () => { const o = {}; for (const l of LINES) (o[l.src] = o[l.src] || []).push(...l.terms); for (const k in o) o[k] = [...new Set(o[k])]; return o; };
const line = key => LINES.find(l => l.key === key), on = page => LINES.filter(l => l.page === page), source = id => SOURCES.find(s => s.id === id) || null;
module.exports = { SOURCES, LINES, termsBySource, line, on, source };
