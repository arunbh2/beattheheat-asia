// Common Shade: the lines every organisation wave reads into existing pages, in wave order, so each page module asks
// one place for them. Each wave's claims.js exports `on(page)`;
// a line joins a list a page already has, by `page` and `at`, and shows only when found() in tools/source-gate.js
// confirms every term it names. A new wave adds its claims file to WAVES and touches no page module.
//   wave 1: research/2026-12/five-orgs (batch 2026-12-five-orgs-heat)
//   wave 2: research/2026-12/heat-orgs-2 (batch 2026-12-heat-orgs-2)
//   wave A: research/2026-12/heat-orgs-3a (batch 2026-12-heat-orgs-3a)
//   wave C: research/2026-12/heat-orgs-3c (batch 2026-12-heat-orgs-3c), the institutions that set cooling standards
//   wave D: research/2026-12/heat-orgs-3d (batch 2026-12-heat-orgs-3d), IBM, PATH, Upaya, Social Alpha and India Water Portal
//   wave E: research/2026-12/heat-orgs-3e (batch 2026-12-heat-orgs-3e), IBM's heat work in India and, labelled, elsewhere
//   st: research/2026-12/study-updates (batch 2026-12-study-updates), studies read through /ingest-study
//   p6: research/2026-12/phase-63 (batch 2026-12-phase-63), the C40 Knowledge Hub and seven groups of institutions;
//       its "check-<id>" lines stand inside the printable checks (tools/build-heat-checks.js), not in a page's list
//   uh: research/2026-12/urban-heat-originals (batch 2026-12-urban-heat-originals), original publications on urban heat;
//       only its "home" and "food-and-agriculture" lines join a list here, the rest are blocks in tools/urban-heat-text.js
//   ct: research/2026-12/city-heat-levels (batch 2026-12-city-heat-levels), Red Cross and Red Crescent publications on acting
//       early in cities; only its "cooling-spaces" lines join a list here, the rest are blocks in tools/city-heat-levels-text.js
"use strict";
// `typed`: the wave's health-equity keys are already written into tools/build-health-equity.js by hand; later waves
// are added there from `later()`, which keeps only lines whose terms were found, so a held line never enters a page's
// list of evidence statements.
const G = require("./source-gate.js");
const WAVES = [
  { id: "fo", claims: require("../research/2026-12/five-orgs/claims.js"), typed: true },
  { id: "h2", claims: require("../research/2026-12/heat-orgs-2/claims.js"), typed: true },
  { id: "a3", claims: require("../research/2026-12/heat-orgs-3a/claims.js") },
  { id: "c3", claims: require("../research/2026-12/heat-orgs-3c/claims.js") },
  { id: "d3", claims: require("../research/2026-12/heat-orgs-3d/claims.js") },
  { id: "e3", claims: require("../research/2026-12/heat-orgs-3e/claims.js") },
  { id: "f3", claims: require("../research/2026-12/heat-orgs-3f/claims.js") },
  { id: "st", claims: require("../research/2026-12/study-updates/claims.js") },
  { id: "p6", claims: require("../research/2026-12/phase-63/claims.js") },
  { id: "uh", claims: require("../research/2026-12/urban-heat-originals/claims.js") },
  { id: "ct", claims: require("../research/2026-12/city-heat-levels/claims.js") },
];
const on = page => WAVES.flatMap(w => w.claims.on(page));
const later = page => WAVES.filter(w => !w.typed).flatMap(w => w.claims.on(page)).filter(l => G.found(l.src, l.terms));
const source = id => { for (const w of WAVES) { const s = w.claims.source(id); if (s) return s; } return null; };
module.exports = { WAVES, on, later, source };
