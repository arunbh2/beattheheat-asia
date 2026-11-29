#!/usr/bin/env node
// Wave A helper: lists the schemes and source URLs the existing risk-finance research (research/2026-10/riskfin/R1, R2)
// already holds, so this wave adds to them instead of duplicating them.   node research/2026-12/heat-insurance/wave-a/existing.js
"use strict";
const path = require("path");
const ROOT = path.join(__dirname, "..", "..", "..", "..");
const urls = new Set();
for (const n of [1, 2]) {
  const d = require(path.join(ROOT, "research", "2026-10", "riskfin", `R${n}.json`));
  (d.schemes || []).forEach(s => console.log(`R${n} scheme ${s.id} | ${s.name} | ${s.status || ""}`));
  JSON.stringify(d).replace(/https?:\/\/[^"\\ ]+/g, u => { urls.add(u.split("#")[0]); return u; });
}
console.log("--- urls ---");
[...urls].sort().forEach(u => console.log(u));
