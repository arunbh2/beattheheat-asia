#!/usr/bin/env node
// Stages batch 2026-12-ground-check: the five documents (with every term a claim in claims.js rests on), SHRAM's own
// page, and every work in references.json marked "staged" (a work already staged in another batch keeps that id and
// is not staged again; news and opinion pieces are not staged). A reference with a DOI is read at its Crossref record
// (publishers often refuse automated reads); one with only a link is read there; one with neither carries `cite`, and
// tools/resolve-citations.js links it on GitHub only where a record with the same title and year exists. A reference's
// term is a run of words from its printed title, so a pass says the work exists as cited, nothing about its findings.
//   node research/2026-12/field-check/stage.js        then run verify-sources.yml with month 2026-12-ground-check
"use strict";
const fs = require("fs"), path = require("path");
const ROOT = path.join(__dirname, "..", "..", ".."), BATCH = "2026-12-ground-check", OUT = path.join(ROOT, "data", "inbox", BATCH);
const S = require("./sources.js"), CL = require("./claims.js"), R = require("./references.json");
const NOTE = "Staged to check that the document opens and holds these terms before the site uses it. Not published from the inbox.";
const need = CL.termsBySource();
const parents = [...S.DOCS, ...S.EXTRA];
const unused = parents.filter(p => !need[p.id]).map(p => p.id); if (unused.length) throw new Error("staged sources no claim rests on: " + unused.join(", "));
const missing = Object.keys(need).filter(id => !parents.some(p => p.id === id)); if (missing.length) throw new Error("claims cite sources not in sources.js: " + missing.join(", "));
const run = t => { const o = []; for (const w of String(t).replace(/\s+/g, " ").trim().split(" ")) { if (/^[–—-]$/.test(w) || w === "|") break; o.push(w); if (/[:?]$/.test(w) || o.length === 6) break; }
  return o.join(" ").replace(/[:,;.?’']+$/, "").replace(/[‘’]/g, "'"); };
const out = parents.map(p => ({ type: "source", id: p.id, title: p.title, publisher: p.publisher, year: p.year, date: p.date, kind: p.kind, url: p.url, read: p.read, doi: p.doi, licence: p.licence, expect: need[p.id], note: NOTE }));
// once checked, a reference keeps its staged record: "newly verified", "inaccessible" and the unresolved records with a link
const refs = R.works.filter(w => w.disposition === "staged" || w.disposition === "newly verified" || w.disposition === "inaccessible" || (w.disposition === "unresolved" && !/^not staged/.test(w.reason || "")));
for (const w of refs) {
  const s = { type: "source", id: w.id, title: w.title, publisher: "cited in " + w.occurrences.join(", "), year: w.year, kind: w.doi ? "Peer-reviewed article or registered work" : "Report, web page or book", expect: [run(w.title)], citation: w.cite, note: NOTE };
  if (w.doi) { s.url = "https://api.crossref.org/works/" + w.doi; s.doi = w.doi; } else if (w.url) s.url = w.url; else s.cite = { title: w.title, year: w.year };
  if (s.expect[0].split(" ").length < 2) continue;      // too short a title to show the record is the one cited
  out.push(s);
}
fs.mkdirSync(OUT, { recursive: true });
const prevF = path.join(OUT, "sources.json"), prev = fs.existsSync(prevF) ? JSON.parse(fs.readFileSync(prevF, "utf8")) : [];
const P = new Map(prev.map(s => [s.id, s]));
const merged = out.map(s => { const p = P.get(s.id); return p ? Object.assign({}, s, p.resolved ? { url: p.url, resolved: p.resolved } : {}, { archive: p.archive }) : s; })
  .map(s => Object.fromEntries(Object.entries(s).filter(([, v]) => v !== undefined && v !== null && v !== "")));
fs.writeFileSync(prevF, JSON.stringify(merged, null, 1) + "\n");
fs.writeFileSync(path.join(OUT, "README.md"), `# ${BATCH}\n\nPhase 5.4 (What should we check on the ground?): the five documents shared on 14 December 2026, SHRAM's page, and the works their reference lists cite that no earlier batch staged. Written by \`research/2026-12/field-check/stage.js\`, checked by \`verify-sources.yml\` (\`month: ${BATCH}\`). Not published from here; a claim reaches a page only when every term it rests on was found.\n`);
console.log(`staged ${merged.length} sources in data/inbox/${BATCH}/ (${parents.length} documents and tools, ${merged.length - parents.length} references)`);
