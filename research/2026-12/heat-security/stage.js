#!/usr/bin/env node
// Stages the documents behind /heat-and-security/ ("Heat and security: how defence and intelligence agencies read extreme
// heat"), from the source list and page draft the owner shared on 6 December 2026 (sources-as-shared.json and
// page-draft-as-shared.md here). Each record's expected terms are runs of words the document itself holds: for the
// documents that opened from a Claude Code session they were copied from its text; for the rest (403 or 404 there) they
// are words from the document's title, so a pass says only that the document exists as cited, and no line rests on them.
// tools/heat-security-text.js names, for every line, the source and the terms it rests on; verify-sources.yml with
// month 2026-12-heat-security checks them, and a line shows only when every term was found.
//   node research/2026-12/heat-security/stage.js
"use strict";
const fs = require("fs"), path = require("path");
const ROOT = path.join(__dirname, "..", "..", "..");
const BATCH = "2026-12-heat-security", OUT = path.join(ROOT, "data", "inbox", BATCH);
const SHARED = JSON.parse(fs.readFileSync(path.join(__dirname, "sources-as-shared.json"), "utf8")).sources;
const T = require("../../../tools/heat-security-text.js");
const NOTE = "Staged from a source list on how defence and intelligence agencies assess extreme heat, shared by the owner on 6 December 2026, to check each document opens and holds these terms before the site uses it. Not published from the inbox.";

// terms each line rests on (from the text module), plus a title run so the document's existence is checked on its own
const TITLE = {
  "sec-2020-eu-roadmap": ["climate-proof security and defence policy"],
  "sec-2021-nic-gt2040": ["A More Contested World"],
  "sec-2021-uk-ir": ["Global Britain in a Competitive Age"],
  "sec-2021-odni-nie": ["Climate Change and International Responses"],
  "sec-2021-dod-dcra": ["Climate Risk Analysis"],
  "sec-2021-unsc-s990": ["Security Council"],
  "sec-2022-france-climat": ["Climat"],
  "sec-2022-japan-mod": ["Climate Change"],
  "sec-2022-uscc-china-energy": ["China's Energy Plans and Practices"],
  "sec-2023-singapore-hrpc": ["Heat Resilience and Performance Centre"],
  "sec-2023-eu-nexus": ["climate and security nexus"],
  "sec-2023-canada-dnd": ["Defence Climate and Sustainability Strategy"],
  "sec-2024-us-isab": ["New Security Challenges"],
  "sec-2024-nato-impact": ["Climate Change and Security Impact Assessment"],
  "sec-2024-uk-gst7": ["Global Strategic Trends"],
  "sec-2024-dod-cap": ["Climate Adaptation Plan"],
  "sec-2024-india-pib-heatclothing": ["Extreme Heat Protective Clothing"],
  "sec-2025-germany-nike": ["National Interdisciplinary Climate Risk Assessment"],
  "sec-2025-india-rs-q926": ["mission planning"],
  "sec-2025-australia-ncra": ["National Climate Risk Assessment"],
  "sec-2025-netherlands-nctv": ["Critical National Infrastructure Threat Landscape"],
    "sec-2025-australia-senate-oni": ["Climate Risk Assessment"],
  "sec-2026-uk-five-eyes-tor": ["Special Representative for Climate Security"],
  "sec-2026-germany-lukex26": ["Hitze"],
  "sec-2026-aspi-lethal-humidity": ["Lethal humidity"],
};
const need = T.termsBySource();
const out = SHARED.filter(s => !T.ALIAS[s.id]).map(s => {
  const expect = [...new Set([...(TITLE[s.id] || []), ...(need[s.id] || [])])];
  return { type: "source", id: s.id, title: s.title, publisher: T.agency(s.agency), year: s.year, kind: { 1: "Government or defence document", 2: "Multilateral assessment", 3: "Independent research" }[s.tier], url: s.url, expect, note: NOTE };
});
const missing = Object.keys(need).filter(id => id.startsWith("sec-") && !out.some(s => s.id === id));
// a document already checked in an earlier batch is not staged again (T.ALIAS)
if (missing.length) throw new Error("lines cite sources not in the shared list: " + missing.join(", "));
fs.mkdirSync(OUT, { recursive: true });
const prevF = path.join(OUT, "sources.json"), prev = fs.existsSync(prevF) ? JSON.parse(fs.readFileSync(prevF, "utf8")) : [];
const P = new Map(prev.map(s => [s.id, s]));
const merged = out.map(s => { const p = P.get(s.id); return p ? Object.assign({}, s, { resolved: p.resolved, archive: p.archive }) : s; })
  .map(s => Object.fromEntries(Object.entries(s).filter(([, v]) => v !== undefined)));
fs.writeFileSync(prevF, JSON.stringify(merged, null, 1) + "\n");
fs.writeFileSync(path.join(OUT, "README.md"), `# ${BATCH}\n\nDocuments on how defence and intelligence agencies assess extreme heat, from a source list the owner shared on 6 December 2026, staged by \`research/2026-12/heat-security/stage.js\` and checked by \`verify-sources.yml\` (\`month: ${BATCH}\`). Not published from here; a line on /heat-and-security/ reaches the site only when every term it rests on was found.\n`);
console.log(`staged ${merged.length} sources in data/inbox/${BATCH}/ (${Object.values(need).flat().length} terms that lines rest on)`);
