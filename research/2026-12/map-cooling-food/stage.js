#!/usr/bin/env node
// Stages the two sources the map's cooling and food cycles needed beyond batch 2026-12-system-lenses (see ledger.md):
// a study of air conditioners' waste heat at night (the link from units to the urban heat island) and a study of
// distress sales of wheat in India (the links between debt, storage and selling below the going price). The expected
// terms are copied from each document's own text as read from a Claude Code session. verify-sources.yml with month
// 2026-12-map-cooling-food checks them; patch.js uses a link resting on either only once its terms were found.
//   node research/2026-12/map-cooling-food/stage.js
"use strict";
const fs = require("fs"), path = require("path");
const ROOT = path.join(__dirname, "..", "..", "..");
const BATCH = "2026-12-map-cooling-food", OUT = path.join(ROOT, "data", "inbox", BATCH);
const NOTE = "Staged to check each document opens and holds these terms before a link on the systems map rests on it. Not published from the inbox.";
const SOURCES = [
  { type: "source", id: "mcf-2014-asu-ac-night-heat", title: "Excess heat from air conditioners causes higher nighttime temperatures",
    publisher: "Arizona State University (summary of Salamanca et al., Journal of Geophysical Research: Atmospheres, 2014)", year: 2014,
    kind: "Research summary", url: "https://news.asu.edu/content/excess-heat-air-conditioners-causes-higher-nighttime-temperatures",
    expect: ["increased the mean air temperature by more than 1 degree Celsius", "additional demands for air conditioning"] },
  { type: "source", id: "mcf-2025-ijae-wheat-distress", title: "Understanding Distress Sales in Indian Wheat Markets: An Empirical Analysis of Sub-MSP Transactions and Rural Welfare Implications",
    publisher: "Indian Journal of Agricultural Economics 80(3)", year: 2025, kind: "Independent research", url: "https://www.isaeindia.com/view-pdf/469",
    expect: ["lack of on-farm storage infrastructure", "2.6 percentage points less likely to sell at or above the MSP", "significantly lower household income",
      "warehousing can reduce the compulsion to sell immediately"] }
].map(s => Object.assign(s, { note: NOTE }));
fs.mkdirSync(OUT, { recursive: true });
const prevF = path.join(OUT, "sources.json"), prev = fs.existsSync(prevF) ? JSON.parse(fs.readFileSync(prevF, "utf8")) : [];
const P = new Map(prev.map(s => [s.id, s]));
const merged = SOURCES.map(s => { const p = P.get(s.id); return p ? Object.assign({}, s, { resolved: p.resolved, archive: p.archive }) : s; })
  .map(s => Object.fromEntries(Object.entries(s).filter(([, v]) => v !== undefined)));
fs.writeFileSync(prevF, JSON.stringify(merged, null, 1) + "\n");
fs.writeFileSync(path.join(OUT, "README.md"), `# ${BATCH}\n\nTwo sources behind new links on the systems map (the cooling trap and the storage gap), staged by \`research/2026-12/map-cooling-food/stage.js\` and checked by \`verify-sources.yml\` (\`month: ${BATCH}\`). Not published from here; a link resting on one reaches the map only when every term it rests on was found.\n`);
console.log(`staged ${merged.length} sources in data/inbox/${BATCH}/`);
