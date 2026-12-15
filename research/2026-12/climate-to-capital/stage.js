#!/usr/bin/env node
// Stages batch 2026-12-climate-to-capital for .github/workflows/verify-sources.yml (month: 2026-12-climate-to-capital):
// the two method sources the Climate to Capital methods page (/fund/climate-to-capital/methods/#conventions) names. The
// page marks a source as checked only once found() confirms every term below; until then it is listed as a reading
// source, not checked. Terms were chosen from the text each line rests on (the ADB PDF was read for them; the OECD
// publication refuses this container, so its terms wait for the check on GitHub). Nothing is published from the inbox.
//   node research/2026-12/climate-to-capital/stage.js
"use strict";
const fs = require("fs"), path = require("path");
const ROOT = path.join(__dirname, "..", "..", ".."), BATCH = "2026-12-climate-to-capital", OUT = path.join(ROOT, "data", "inbox", BATCH);
const NOTE = "Staged for the Climate to Capital methods page (Phase 5.5, December 2026). Not published from the inbox.";
const out = [
  { type: "source", id: "c2c-adb-economic", title: "Guidelines for the Economic Analysis of Projects", publisher: "Asian Development Bank", year: "2017",
    url: "https://www.adb.org/sites/default/files/institutional-document/32256/economic-analysis-projects.pdf", kind: "multilateral guidance",
    expect: ["financial analysis", "economic analysis", "without the project", "transfer payments"], probe: [], note: NOTE },
  { type: "source", id: "c2c-oecd-blended", title: "OECD DAC Blended Finance Guidance 2025", publisher: "OECD", year: "2025",
    url: "https://doi.org/10.1787/e4a13d2c-en", kind: "multilateral guidance",
    expect: ["Blended Finance Guidance", "additionality", "concessional"], probe: [], note: NOTE }
];
fs.mkdirSync(OUT, { recursive: true });
fs.writeFileSync(path.join(OUT, "sources.json"), JSON.stringify(out, null, 1) + "\n");
fs.writeFileSync(path.join(OUT, "README.md"), "# " + BATCH + "\n\nThe two method sources named on the Climate to Capital methods page (`/fund/climate-to-capital/methods/`), staged by `research/2026-12/climate-to-capital/stage.js` and checked by `verify-sources.yml` (`month: " + BATCH + "`). Not published from here; the page marks a source as checked only when every term was found.\n");
console.log(BATCH + ": " + out.length + " sources staged");
