#!/usr/bin/env node
// Common Shade: writes the Evidence map batch data/evidence/inbox/2026-12-seforall-heat.json from SEforALL's documents
// on extreme heat, one candidate per document whose source passed the check (tools/source-gate.js passed()). Findings
// are written from the documents themselves and labelled by kind of result; SEforALL's own estimates stay its own.
//   node research/2026-12/seforall-heat/apply.js
"use strict";
const fs = require("fs"), path = require("path");
const G = require("../../../tools/source-gate.js");
const T = require("./claims.js");
const R = (id, cycle, where, finding, limit, outcome, result_kind, transfer) => ({ id, cycle, where, finding, limit, outcome, result_kind, transfer });
const ROWS = [
  R("se-cp-measure", "invisible", "Global, with examples from India, Sub-Saharan Africa and South Asia",
    "Heat deaths are routinely recorded under other causes, so the burden decision-makers see is a fraction of the true toll; a scoping review it cites found 116 definitions of extreme heat across 237 studies, verbal autopsy instruments are not designed to capture heat, and community health worker networks in India have documented heat illness and death that formal systems miss.",
    "A review chapter of other studies and reports, not new measurement.", "how heat deaths are counted", "author interpretation", "global"),
  R("se-cp-kills", "sleep", "Global, with indicative city examples including Karachi",
    "Sets out indicative night-time recovery zones (below 25 °C recovery, 25 to 28 °C impaired sleep, above 28 °C significantly impaired recovery) and reads existing heat mortality figures as a floor, not a ceiling.",
    "The zones are indicative, drawn from other studies; city examples use monthly averages.", "night-time recovery and heat mortality", "author interpretation", "global"),
  R("se-cp-lowenergy", "cooling", "Global, with India, West Africa and Mexico examples",
    "Electric fans cool at less than 5 percent of the energy of air conditioning and 90 percent of India's population rely on fans alone; the cheapest fans and air conditioners in low-income markets are often the least efficient, and grid failures during heatwaves amplify harm.",
    "A review of other studies; projections are scenario-based.", "fans, air conditioning, efficiency and grids", "author interpretation", "global"),
  R("se-cp-passive", "cooling", "Global, with Jodhpur (India), Manila and Rio de Janeiro examples",
    "Argues that community-level cooling (shaded public space, cooling centres, tree canopy) can be more inclusive than household solutions, and cites Jodhpur, where uptake of community cooling was higher when spaces were familiar, accessible, community managed and tied to everyday services.",
    "A review chapter; the Jodhpur finding is cited from another study.", "passive and community cooling", "author interpretation", "global"),
  R("se-cp-resilience", "reactive", "Global",
    "Argues for treating heat deaths as a recurring and predictable risk that is anticipated and financed in advance, with poverty alleviation, social safety nets and energy access as structural enablers.",
    "A synthesis and argument, not an evaluation.", "heat governance and financing", "author interpretation", "global"),
  R("se-cp-hva", "invisible", "Low-income countries and cities, with examples from India, Kenya, Nigeria and Uganda",
    "A simple, transparent heat vulnerability index built from a few strong indicators is often more actionable than a complex model; validation of such indices remains limited, but where tested they generally correlate with heat-related illness and death.",
    "A review of practice and tools, not a validation study.", "heat vulnerability assessment", "author interpretation", "global"),
  R("se-gca", "energypoverty", "Over 130 countries, by country and region",
    "Estimates 1.09 billion rural and urban poor people at high risk of lacking viable cooling in 2025, with a further 2.43 billion facing limited purchasing choices, tracked from 2000 with projections to 2030 and figures by gender.",
    "SEforALL's own estimates and risk groups, based on income lines and electricity access rather than measured temperatures or health outcomes.", "people at risk of lacking cooling access", "modelled result", "global"),
  R("se-cp-workers", "poverty", "Global",
    "Names practical protection for outdoor workers (hydration stations, shaded rest areas, cooled public rooms, passively cooled markets) and social protection such as income guarantees during heatwaves, and notes that data on outdoor workers is still lacking, especially in low-income countries.",
    "A data story drawing on other sources; recommendations are not evaluated.", "protection for outdoor workers", "author interpretation", "global"),
  R("se-prospectus", "reactive", "County and city governments; informed by work in Kenya",
    "A five-step method for turning heat action plan priorities into costed, finance-ready proposals, noting that finance-ready does not mean commercially bankable and that running costs are estimated each year over an asset's life.",
    "A guidance method; it does not report outcomes for people.", "financing heat action plans", "author interpretation", "comparable"),
  R("se-threads", "poverty", "Garment-producing countries, including Bangladesh",
    "Reports, citing a Bangladesh study, that upper garment factory floors in Dhaka often exceed 30 °C and top 35 °C on an average of 110 days a year, with women forming most of the workforce.",
    "A report drawing on other sources for its heat figures.", "heat in garment factories", "author interpretation", "local"),
];
const candidates = ROWS.filter(r => G.passed(r.id)).map(r => { const s = T.source(r.id);
  return { id: r.id, decision: "accept", title: s.title, url: s.read || s.url, first_author: s.publisher, venue: s.kind, date: s.date || String(s.year),
    review: { cycle: r.cycle, grade: "other", where: r.where, finding: r.finding, limit: r.limit, outcome: r.outcome, result_kind: r.result_kind, transfer: r.transfer } }; });
const out = { week: "2026-12-seforall-heat", note: "Sustainable Energy for All's documents on extreme heat, shared by the owner on 9 December 2026; sources checked in data/inbox/2026-12-seforall-heat/; findings written from the documents themselves, SEforALL's estimates kept as its own; reviewed in a Claude Code session; merging the pull request is the sign-off. No expert has reviewed these entries.", candidates };
fs.writeFileSync(path.join(__dirname, "..", "..", "..", "data", "evidence", "inbox", "2026-12-seforall-heat.json"), JSON.stringify(out, null, 1) + "\n");
console.log(`evidence map batch: ${candidates.length} of ${ROWS.length} documents (held: ${ROWS.filter(r => !G.passed(r.id)).map(r => r.id).join(", ") || "none"})`);
