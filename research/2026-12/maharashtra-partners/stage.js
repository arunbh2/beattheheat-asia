#!/usr/bin/env node
// Common Shade: stages the published pages behind the Maharashtra partners' lines on the Akola, Jalgaon and Nanded city
// pages (the owner's request of 15 December 2026, see README.md). Writes data/inbox/2026-12-maharashtra-partners/; run
// .github/workflows/verify-sources.yml with month 2026-12-maharashtra-partners. Nothing here is published: patch.js uses
// a line only when tools/source-gate.js found every term it rests on. Safe to run again.
"use strict";
const fs = require("fs"), path = require("path");
const OUT = path.join(__dirname, "..", "..", "..", "data", "inbox", "2026-12-maharashtra-partners");
const NOTE = "Staged to check that the page opens and holds these terms before the site uses it. Not published from the inbox.";
const S = [
  { id: "mp-aidmi-akola-roof", title: "Call for Quotations: Cool Roof Coating at Shelter Home, Akola, Maharashtra", publisher: "All India Disaster Mitigation Institute (AIDMI)", year: 2026, date: "2026-11-03",
    url: "https://aidmi.org/call-for-quotations-cool-roof-coating-at-shelter-home-akola-maharashtra/", kind: "Call for quotations",
    expect: ["Cool Roof Coating at Shelter Home, Akola, Maharashtra", "heat-reflective cool roof coating", "improve indoor thermal comfort for shelter residents"] },
  { id: "mp-aidmi", title: "The All India Disaster Mitigation Institute", publisher: "All India Disaster Mitigation Institute (AIDMI)", year: 2026,
    url: "https://aidmi.org/", kind: "Organisation website", expect: ["All India Disaster Mitigation Institute", "Extreme Heat"] },
  { id: "mp-krushivikas", title: "Krushi Vikas: Secure water. Resilient farms. Dignified livelihoods.", publisher: "Krushi Vikas va Gramin Prashikshan Sanstha", year: 2026,
    url: "https://www.krushivikas.org/", kind: "Organisation website", expect: ["Secure water. Resilient farms. Dignified livelihoods.", "Nature-based Solutions", "Malkapur"] },
  { id: "mp-ssm", title: "About us", publisher: "Sanskriti Samvardhan Mandal", year: 2026,
    url: "https://ssmandal.net/about-us/", kind: "Organisation website", expect: ["Sanskriti Samvardhan Mandal", "Nanded", "1959", "to promote education at grass root level"] },
  { id: "mp-practicalaction", title: "Practical Action", publisher: "Practical Action", year: 2026,
    url: "https://practicalaction.org/", kind: "Organisation website", expect: ["Practical Action"] }
].map(s => Object.assign({ type: "source" }, s, { note: NOTE }));
fs.mkdirSync(OUT, { recursive: true });
fs.writeFileSync(path.join(OUT, "sources.json"), JSON.stringify(S, null, 1) + "\n");
fs.writeFileSync(path.join(OUT, "README.md"), `# Maharashtra partners in Akola, Jalgaon and Nanded: sources to check\n\nStaged by research/2026-12/maharashtra-partners/stage.js. Run .github/workflows/verify-sources.yml with\n\`2026-12-maharashtra-partners\`; it fills link-check.json and _excerpts.json. Nothing here is published; a line on a city\npage that rests on one of these pages shows only when every term it names was found there.\n`);
console.log(`staged ${S.length} sources in data/inbox/2026-12-maharashtra-partners/`);
