// "When heat reaches lenders" on /paying-for-protection/ (FINANCE.lenders in data/core/FINANCE.json): each figure shows
// only once the source check found every term it rests on, as on the Fund lenses. The commentary is staged once, in
// batch 2026-12-fund-lenses (research/2026-12/fund-lenses/added-sources.json), with these terms beside the banks lens's own;
// stage.js merges them. A line is matched by its opening words (KEY); a line with no entry here names no term and is held
// back, so a new figure cannot reach the page unchecked. build-data.js calls apply() when it writes data.js, so the map
// page, its text twin, llms-full.txt and the brand page all read the same gated section.
"use strict";
const SRC = "fin-2026-mongabay-banks-heat-commentary";
const KEY = s => String(s).replace(/\s+/g, " ").trim().split(" ").slice(0, 5).join(" ");
const FACTS = {
  "Heatwaves in 2025 reduced how": ["Heatwaves in 2025 reduced lender collection efficiency in the June quarter", "due to extreme heat across northern and central India"],
  "About 60% of India’s ₹3.81": ["Approximately 60%", "trillion microfinance portfolio is concentrated in agriculture and allied activities", "accounts for roughly one-third of the total portfolio"],
  "The borrowers most exposed (microfinance": ["borrower segments most exposed to heat stress", "agricultural households, gold-loan borrowers and self-employed workers in the informal economy", "They also happen to be the most financially vulnerable", "given that their incomes depend heavily on physical mobility and outdoor labour"],
  "When collections slow, lenders face": ["When collection slows, lenders themselves face a cash crunch", "It forces banks to seek costlier short-term funding", "Branch closures, staff limitations in high-heat zones", "fewer site visits"],
  "The Reserve Bank of India": ["now treats heatwaves as a prudential risk", "compel banks to map and stress-test heat exposure across credit", "compliance remains voluntary for some"],
  "At least one large public-sector": ["now treats heat as one of 13 key climate hazards", "along with sector-wise vulnerability assessment tools"],
};
const HELPS = {
  "Parametric insurance": ["triggers automatic payouts when temperatures cross", "parametric heat insurance product, launched in 2023 for informal women workers"],
  "Blended finance": ["blended finance can be particularly useful in sectors where upfront costs are high", "reduces exposure to heat-related crop deterioration"],
  "Green and resilience bonds": ["sovereign Green Sukuk programme has raised over $10 billion since 2018"],
  "Shared heat-risk data": ["RBI-Climate Risk Information System (RBI-CRIS)", "which provides standardised meteorological, geospatial, and climate-risk data"],
  "Lending tied to heat outcomes": ["reductions in indoor temperatures, cooling-energy demand, peak electricity loads", "beyond broad ESG metrics toward measurable heat-resilience outcomes"],
  "City-level financing platforms": ["city-level financing platforms capable of aggregating and financing portfolios", "rooftop-solar bond initiatives in Surat and New Delhi"],
};
const SHIFT = ["gradually shift from financing vulnerability to financing resilience"];

// every term, for stage.js
const terms = () => [...new Set([...Object.values(FACTS).flat(), ...Object.values(HELPS).flat(), ...SHIFT])];

// the section with only its confirmed lines; held names each line kept back and why
function apply(F) {
  if (!F || !F.lenders) return { F, held: [] };
  const G = require("./source-gate.js"), L = F.lenders, held = [];
  const pass = (label, t) => { const ok = !!(t && t.length) && G.found(SRC, t); if (!ok) held.push(`${label}${t && t.length ? "" : " (names no term)"}`); return ok; };
  const out = Object.assign({}, L, {
    facts: L.facts.filter(f => pass(KEY(f), FACTS[KEY(f)])),
    helps: L.helps.filter(h => pass(h.name, HELPS[h.name])),
    shift: pass("shift", SHIFT) ? L.shift : "",
  });
  return { F: Object.assign({}, F, { lenders: out }), held };
}

module.exports = { SRC, KEY, FACTS, HELPS, SHIFT, terms, apply };
