#!/usr/bin/env node
// Stages the documents behind the three Fund lenses (/fund/public-finance/, /fund/banks-regulators/,
// /fund/private-capital/), from the two source lists and three page drafts the owner shared on 6 December 2026 (the
// *-as-shared files here). Each record's expected terms are a run of words from the document's title, so a pass says
// the document exists as cited, plus every term a line in tools/fund-lenses-text.js rests on, copied from the
// document's own text as read from a Claude Code session. Documents that would not open there carry their title run
// only, and no line rests on them. verify-sources.yml with month 2026-12-fund-lenses checks them; a line shows only when
// every term it rests on was found. A document already checked in an earlier batch keeps its id (T.ALIAS) and is not
// staged again.
//   node research/2026-12/fund-lenses/stage.js
"use strict";
const fs = require("fs"), path = require("path");
const ROOT = path.join(__dirname, "..", "..", "..");
const BATCH = "2026-12-fund-lenses", OUT = path.join(ROOT, "data", "inbox", BATCH);
const T = require("../../../tools/fund-lenses-text.js");
const list = f => { const j = JSON.parse(fs.readFileSync(path.join(__dirname, f), "utf8")); return j.sources || j; };
const SHARED = [...list("finance-and-banking-sources-as-shared.json"), ...list("public-finance-sources-as-shared.json"), ...list("added-sources.json")];   // added-sources.json: documents added after the two lists
const NOTE = "Staged from source lists on how public finance, banks, regulators and private capital treat extreme heat, shared by the owner on 6 December 2026, to check each document opens and holds these terms before the site uses it. Not published from the inbox.";
const KIND = { 1: "Official document", 2: "Multilateral, industry or company report", 3: "Independent research" };
// a run of the title the document itself carries (the shared titles are paraphrased in places, so the run is short)
const titleRun = t => t.replace(/[“”"]/g, "").split(/[:(]/)[0].trim().split(/\s+/).slice(0, 4).join(" ");
// where the shared title differs from the document's own, a run the document is known to carry
const TITLE = { "pub-2026-in-budget-common-cooling": "Chemical Parks", "fin-2020-mckinsey-india-heat": "Will India get too hot to work" };
const need = T.termsBySource();
// the lenders section on /paying-for-protection/ rests on the same commentary (tools/finance-lenders.js)
{ const FL = require("../../../tools/finance-lenders.js"); need[FL.SRC] = [...new Set([...(need[FL.SRC] || []), ...FL.terms()])]; }
const out = SHARED.filter(s => !T.ALIAS[s.id]).map(s => {
  const own = need[s.id] || [];
  const expect = [...new Set(own.length ? own : [TITLE[s.id] || titleRun(s.title)])];
  return { type: "source", id: s.id, title: s.title, publisher: s.institution, year: s.year, kind: KIND[s.tier], url: s.url, expect, note: NOTE };
});
const missing = Object.keys(need).filter(id => /^(fin|pub)-/.test(id) && !out.some(s => s.id === id));
if (missing.length) throw new Error("lines cite sources not in the shared lists: " + missing.join(", "));
fs.mkdirSync(OUT, { recursive: true });
const prevF = path.join(OUT, "sources.json"), prev = fs.existsSync(prevF) ? JSON.parse(fs.readFileSync(prevF, "utf8")) : [];
const P = new Map(prev.map(s => [s.id, s]));
const merged = out.map(s => { const p = P.get(s.id); return p ? Object.assign({}, s, { resolved: p.resolved, archive: p.archive }) : s; })
  .map(s => Object.fromEntries(Object.entries(s).filter(([, v]) => v !== undefined)));
fs.writeFileSync(prevF, JSON.stringify(merged, null, 1) + "\n");
fs.writeFileSync(path.join(OUT, "README.md"), `# ${BATCH}\n\nDocuments on how public finance, banks and regulators, and private capital treat extreme heat, from source lists the owner shared on 6 December 2026, staged by \`research/2026-12/fund-lenses/stage.js\` and checked by \`verify-sources.yml\` (\`month: ${BATCH}\`). Not published from here; a line on a /fund/ lens page reaches the site only when every term it rests on was found.\n`);
console.log(`staged ${merged.length} sources in data/inbox/${BATCH}/ (${Object.values(need).flat().length} terms that lines rest on)`);
