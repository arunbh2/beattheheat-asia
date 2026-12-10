#!/usr/bin/env node
// Phase 0 of briefs/csr-100x-prompt.md: the inventory of /understand/csr/, counted from the code and the source check,
// never typed. For each country: lines shown and held, the sources its lines cite by kind of document and by check,
// the heat probes found in its sources, and the common questions it answers from a checked line (COMMON in
// tools/csr-words.js once Phase 1 adds it). Writes BASELINE.md beside this file. Rerun after each source check.
//   node research/2026-12/csr-100x/baseline.js
"use strict";
const fs = require("fs"), path = require("path");
const ROOT = path.join(__dirname, "..", "..", "..");
const T = require(path.join(ROOT, "tools/csr-text.js")), W = require(path.join(ROOT, "tools/csr-words.js")), G = require(path.join(ROOT, "tools/source-gate.js"));
const HEAT = ["heat", "heatwave", "heat wave", "extreme temperature", "cooling", "drinking water", "disaster"];
const doc = sid => { const g = G.get(sid) || {}; return { sid, kind: g.kind || "not staged", doc: g.doc || null, opened: !!g.opened, ok: !!g.ok, terms: g.terms || {} }; };
const out = ["# /understand/csr/: baseline", "", `Written by \`research/2026-12/csr-100x/baseline.js\` on ${new Date().toISOString().slice(0, 10)}, from \`tools/csr-text.js\` and the source check. Counted, never typed.`, ""];
const rows = [["Country", "Lines shown", "Held or replaced", "Sources cited", "Official", "Checked (a term found)", "Opened, no term found", "Heat probes found", "Common questions answered"]];
const detail = [];
for (const [code, c] of Object.entries(T.COUNTRIES)) {
  const g = T.gate(c.lines), sids = [...new Set(c.lines.flatMap(l => l.src))], D = sids.map(doc);
  const probes = HEAT.filter(h => D.some(d => d.terms[h] === true));
  const common = T.answers ? T.answers(code).filter(a => a.lines.length).length : 0;
  rows.push([c.name, g.shown.length, c.lines.length - g.shown.length, D.length, D.filter(d => d.kind === "official").length, D.filter(d => Object.values(d.terms).some(Boolean)).length, D.filter(d => d.opened && !Object.values(d.terms).some(Boolean)).length, probes.join(", ") || "none", W.COMMON ? `${common} of ${W.COMMON.length}` : "not asked yet"]);
  detail.push(`## ${c.name}`, "", ...D.map(d => `- \`${d.sid}\` (${d.kind}${d.doc ? `, ${d.doc}` : ""}): ${!d.opened ? "did not open" : Object.values(d.terms).some(Boolean) ? `found ${Object.entries(d.terms).filter(([, v]) => v).length} of ${Object.keys(d.terms).length} terms` : "opened, no term found (often a scanned PDF)"}`), "");
}
out.push(rows.map((r, i) => `| ${r.join(" | ")} |${i === 0 ? `\n|${r.map(() => "---").join("|")}|` : ""}`).join("\n"), "", "Heat probes are the words the staged terms looked for; a source that does not hold them describes the document, never the country. A probe is matched inside words and page menus (Heating, Theater), so outcome.json records what each hit was.", "", ...detail);
const ev = T.gate(T.EVIDENCE);
out.push("## Company money and heat", "", `${ev.shown.length} of ${T.EVIDENCE.length} lines shown.`, "");
fs.writeFileSync(path.join(__dirname, "BASELINE.md"), out.join("\n"));
console.log(rows.map(r => r.join(" | ")).join("\n"));
