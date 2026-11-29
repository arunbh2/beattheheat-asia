#!/usr/bin/env node
// Common Shade, heat insurance research wave B: stages the wave's sources for checking on GitHub. Reads sources.js and
// records.json beside it, gives each source every term a claim in records.json cites, refuses a claim whose source is not
// staged (and a staged source no claim cites), and writes data/inbox/2026-12-heat-insurance-wave-b/sources.json and
// README.md. Keeps archived copies the checker saved (keyed by url), so a restage never undoes its work.
//   node research/2026-12/heat-insurance/wave-b/stage.js   then run verify-sources.yml with 2026-12-heat-insurance-wave-b
"use strict";
const fs = require("fs"), path = require("path");
const ROOT = path.join(__dirname, "..", "..", "..", ".."), B = "2026-12-heat-insurance-wave-b";
const DIR = path.join(ROOT, "data", "inbox", B), OUT = path.join(DIR, "sources.json");
const SOURCES = require("./sources.js").map(s => Object.assign({}, s, { expect: s.expect.slice() }));
const R = JSON.parse(fs.readFileSync(path.join(__dirname, "records.json"), "utf8"));
const bad = [], used = new Set(), claims = [];
["organisations", "products", "regulation", "datasets", "evaluations"].forEach(k => (R[k] || []).forEach(r => (r.claims || []).forEach(c => claims.push([r.id, c]))));
claims.forEach(([id, c]) => {
  const s = SOURCES.find(x => x.id === c.source);
  if (!s) return bad.push(`${id}: source ${c.source} not staged`);
  if (!c.terms || !c.terms.length) return bad.push(`${id}: a claim on ${c.source} names no terms`);
  used.add(s.id); c.terms.forEach(t => { if (!s.expect.includes(t)) s.expect.push(t); });
});
SOURCES.filter(s => !used.has(s.id)).forEach(s => bad.push(`${s.id}: staged but no claim cites it`));
if (bad.length) { console.error(bad.join("\n")); process.exit(1); }
const prev = fs.existsSync(OUT) ? Object.fromEntries(JSON.parse(fs.readFileSync(OUT, "utf8")).filter(r => r.archive).map(r => [r.url, r.archive])) : {};
const out = SOURCES.map(s => { const m = /\/(PMC\d+)\/fullTextXML$/.exec(s.url);
  return Object.assign({ id: s.id, type: "source", title: s.title, publisher: s.publisher, year: s.year, url: s.url, kind: s.kind, where: s.where, licence: s.licence, expect: s.expect },
    m ? { pmcid: m[1], copies: [`https://pmc.ncbi.nlm.nih.gov/articles/${m[1]}/`] } : {}, prev[s.url] ? { archive: prev[s.url] } : {},
    { note: "Staged from heat insurance research wave B to check the source holds these terms before any record rests on it. Not published from the inbox." }); });
const terms = out.reduce((n, s) => n + s.expect.length, 0);
fs.mkdirSync(DIR, { recursive: true });
fs.writeFileSync(OUT, JSON.stringify(out, null, 1) + "\n");
fs.writeFileSync(path.join(DIR, "README.md"), `# Heat insurance, research wave B: sources to check

${out.length} sources and ${terms} terms, staged by \`research/2026-12/heat-insurance/wave-b/stage.js\` from the claims in \`research/2026-12/heat-insurance/wave-b/records.json\`.

Run \`.github/workflows/verify-sources.yml\` with \`month: ${B}\`. A record reaches a page only when every term its claims rest on was found; a page that only opened is not evidence. PMC articles are read through Europe PMC's full text. Nothing is published from the inbox.

| id | kind | where | terms |
|---|---|---|---|
${out.map(s => `| ${s.id} | ${s.kind} | ${s.where} | ${s.expect.length} |`).join("\n")}
`);
console.log(`staged ${out.length} sources, ${terms} terms -> data/inbox/${B}/`);
