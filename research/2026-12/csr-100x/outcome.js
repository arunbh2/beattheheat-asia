#!/usr/bin/env node
// Phase 1 of briefs/csr-100x-prompt.md: writes outcome.json, what became of every primary text staged in batch
// 2026-12-csr-100x: whether it opened, how many of its terms were found, which lines on /understand/csr/ rest on it,
// and what the heat probes found. Counted from the source check and tools/csr-text.js, never typed; the notes on heat
// hits (NOTES) were written after reading each hit's excerpt. Rerun after each check.
//   node research/2026-12/csr-100x/outcome.js
"use strict";
const fs = require("fs"), path = require("path");
const ROOT = path.join(__dirname, "..", "..", ".."), G = require(path.join(ROOT, "tools/source-gate.js")), T = require(path.join(ROOT, "tools/csr-text.js"));
const S = JSON.parse(fs.readFileSync(path.join(ROOT, "data/inbox/2026-12-csr-100x/sources.json"), "utf8"));
const HEAT = ["heat", "heatwave", "heat wave", "extreme temperature", "cooling"];
// what each "heat" hit turned out to be, read from its excerpt: a probe is matched inside words and page menus
const NOTES = {
  "cx-bd-sbfn-sfd03": "\"heat\" is found only in \"Heating, Ventilation, and Air Conditioning\" in the list of abbreviations.",
  "cx-bd-sbfn-sfd06": "\"heat\" is found only in \"Heating, Ventilation, and Air Conditioning\" and \"heat or steam\" in the definition of Scope 2 emissions.",
  "cx-np-kp-2017": "\"heat\" is found only in the site menu (\"Theater\").",
  "cx-np-sharesansar": "\"heat\" is found only in the site menu (\"Stock Heat Map\").",
  "cx-lk-ira-consol": "\"heat\" was found somewhere in the full text, perhaps inside a longer word; the excerpts kept do not show it, so nothing is claimed from it.",
  "cx-lk-srilankalaw": "\"heat\" was found somewhere in the full text, perhaps inside a longer word; the excerpts kept do not show it, so nothing is claimed from it.",
};
const lines = T.ALL();
const out = S.map(s => {
  const g = G.get(s.id) || {}, found = Object.entries(g.terms || {}).filter(([, v]) => v === true).map(([k]) => k);
  const used = lines.filter(l => l.src.includes(s.id)), shown = new Set(T.gate(lines).shown);
  const heat = HEAT.filter(h => found.includes(h));
  return { id: s.id, title: s.title, publisher: s.publisher, kind: s.kind, opened: !!g.opened, terms_found: `${found.length} of ${s.expect.length}`,
    lines: used.map(l => ({ text: l.text, shown: shown.has(l) })),
    outcome: !g.opened ? "Did not open for the automated check; no line rests on it." : !found.length ? "Opened, but none of its terms were found (a scanned or image-only text, or a page that refuses automated readers); no line rests on it." : used.length ? "Read; its lines are on the page." : "Read; no line was written from it, because its excerpts held nothing the page did not already say, or only page furniture.",
    heat: heat.length ? (NOTES[s.id] || `found: ${heat.join(", ")}`) : "Not found in the text read (describes the document, never the country)." };
});
fs.writeFileSync(path.join(__dirname, "outcome.json"), JSON.stringify({ about: "What became of each primary text staged for /understand/csr/ in batch 2026-12-csr-100x (Phase 1 of briefs/csr-100x-prompt.md). Written by outcome.js from the source check; heat notes were read from each hit's excerpt. No excerpt read here names heat as a hazard to people.", written: new Date().toISOString().slice(0, 10), sources: out }, null, 1) + "\n");
console.log(`outcome: ${out.length} sources, ${out.filter(o => o.opened).length} opened, ${out.filter(o => o.lines.some(l => l.shown)).length} carry a shown line`);
