#!/usr/bin/env node
// Stages the three financial regulators' documents that the Fund lenses read and no Signals record follows yet (leads
// from node tools/new-reads.js --leads, "Financial regulators and supervisors"), to see whether each names physical
// climate risk and heat in its own text before any record is written. The terms are probes: verify-sources.yml (month
// 2026-12-signals-regulators) reports which wordings each document uses, and _excerpts.json the sentences around them.
// A Signals record is written only where heat or physical risk is in the text (research/2026-12/signals-regulators/signals.js).
// Same addresses as in batch 2026-12-fund-lenses, under new ids so these probes never change that batch's lines.
//   node research/2026-12/signals-regulators/stage.js
"use strict";
const fs = require("fs"), path = require("path");
const ROOT = path.join(__dirname, "..", "..", ".."), G = require("../../../tools/source-gate.js");
const BATCH = "2026-12-signals-regulators", OUT = path.join(ROOT, "data", "inbox", BATCH);
const NOTE = "Staged to see whether a regulator's document names physical climate risk and heat in its own text, before a Signals record is written. Not published from the inbox.";
const PHYS = ["physical risk", "physical risks", "physical climate", "extreme heat", "heatwave", "heatwaves", "heat wave", "heat stress", "temperature", "acute", "chronic", "extreme weather"];
const SRC = { // id: [earlier id, extra probes]
  "sr-mas-transition": ["fin-2026-mas-transition-planning", ["transition planning", "Guidelines on Environmental Risk Management", "banks, insurers and asset managers", "adaptation", "resilience", "effective"]],
  "sr-bcbs-disclosure": ["fin-2025-bcbs-voluntary-disclosure", ["voluntary", "jurisdictions", "qualitative", "quantitative", "climate-related financial risks", "June 2025"]],
  "sr-irdai-rsso": ["fin-2025-irdai-rsso-circular", ["parametric", "weather", "crop", "heat", "Gram Panchayat", "rural", "social sector", "collectively cover 25,000 GPs"]],
};
const out = Object.entries(SRC).map(([id, [was, extra]]) => {
  const g = G.get(was); if (!g) throw new Error(`${was} is not staged`);
  return { type: "source", id, title: g.title, publisher: g.publisher, year: g.year, kind: g.kind, url: g.url, expect: [...new Set([...PHYS, ...extra])], note: NOTE };
});
fs.mkdirSync(OUT, { recursive: true });
fs.writeFileSync(path.join(OUT, "sources.json"), JSON.stringify(out, null, 1) + "\n");
fs.writeFileSync(path.join(OUT, "README.md"), `# ${BATCH}\n\nThree financial regulators' documents, staged by research/2026-12/signals-regulators/stage.js to see whether each names physical climate risk and heat. Run verify-sources.yml with month ${BATCH}. Probes only; not published from the inbox.\n`);
console.log(`staged ${out.length} sources in data/inbox/${BATCH}/ (${out.reduce((n, r) => n + r.expect.length, 0)} terms)`);
