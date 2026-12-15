#!/usr/bin/env node
// Phase 5.4A page ledger: one row for each of the 253 PDF pages of the five documents, with its printed page label
// (where the page prints one), topic, disposition, the claims taken from it, or the reason none was.
// The PDFs are not in the repository; give the folder that holds them (any file names: each is matched by its
// SHA-256 to sources.js) and the script reads them with pdftotext (poppler). It writes ledger.json and COVERAGE.md.
// It stops when a page count differs from sources.js, a claim's page is outside its document, a claim or a page
// names a parent that is not staged, a claim leans on a claim that does not exist, or claims lean on each other in a loop.
//   node research/2026-12/field-check/ledger.js <folder-with-the-five-pdfs>
"use strict";
const fs = require("fs"), path = require("path"), crypto = require("crypto"), { execFileSync } = require("child_process");
const S = require("./sources.js"), CL = require("./claims.js"), TP = require("./topics.js");
const dir = process.argv[2]; if (!dir) { console.error("usage: ledger.js <folder-with-the-five-pdfs>"); process.exit(2); }
const fail = m => { console.error("ledger: " + m); process.exit(1); };

// 1. claims hold together before anything is read
const ids = new Set(CL.CLAIMS.map(c => c.id));
if (ids.size !== CL.CLAIMS.length) fail("a claim id is used twice");
const parents = new Set([...S.DOCS, ...S.EXTRA].map(d => d.id));
const FIELDS = ["id", "doc", "parent", "at", "type", "geography", "boundary", "period", "units", "denominator", "subgroup", "method", "uncertainty", "reuse", "review", "dest", "limit", "terms"];
const TYPES = ["observed", "self-reported", "modelled", "assumed", "proposed", "locally entered", "interpretation"];
for (const c of CL.CLAIMS) {
  for (const f of FIELDS) if (c[f] === undefined || c[f] === "") fail(`${c.id} has no ${f}`);
  if (!TYPES.includes(c.type)) fail(`${c.id} has type ${c.type}`);
  if (!parents.has(c.parent)) fail(`${c.id} names parent ${c.parent}, which is not in sources.js`);
  if (!c.terms.length) fail(`${c.id} rests on no terms`);
  for (const s of c.supports) if (!ids.has(s)) fail(`${c.id} leans on ${s}, which does not exist`);
}
const seen = {}; const loop = (id, trail) => { if (trail.includes(id)) fail("claims lean on each other in a loop: " + [...trail, id].join(" -> "));
  if (seen[id]) return; for (const s of CL.byId(id).supports) loop(s, [...trail, id]); seen[id] = true; };
for (const c of CL.CLAIMS) loop(c.id, []);

// 2. read each PDF, matched by its hash
const files = fs.readdirSync(dir).filter(f => /\.pdf$/i.test(f)).map(f => path.join(dir, f));
const byHash = Object.fromEntries(files.map(f => [crypto.createHash("sha256").update(fs.readFileSync(f)).digest("hex"), f]));
const rows = [], totals = {};
for (const d of S.DOCS) {
  const f = byHash[d.sha256]; if (!f) fail(`no PDF in ${dir} matches ${d.doc} (${d.title}); sha256 ${d.sha256}`);
  const pages = execFileSync("pdftotext", ["-layout", "-q", "-enc", "UTF-8", f, "-"], { maxBuffer: 1 << 28 }).toString("utf8").split("\f");
  if (pages.length && !pages[pages.length - 1].trim()) pages.pop();
  if (pages.length !== d.pages) fail(`${d.doc} has ${pages.length} pages; sources.js says ${d.pages}`);
  const map = TP.T[d.doc], cov = new Set((TP.COVERED[d.doc] || []));
  for (let n = 1; n <= d.pages; n++) {
    const r = map.find(([a, b]) => n >= a && n <= b); if (!r) fail(`${d.doc} page ${n} has no topic`);
    const txt = pages[n - 1], lines = txt.split("\n").map(l => l.trim()).filter(Boolean), words = txt.split(/\s+/).filter(Boolean).length;
    const want = String(n - CL.OFF[d.doc]), edge = [...lines.slice(0, 2), ...lines.slice(-2)].join(" ");
    const printed = n - CL.OFF[d.doc] >= 1 && new RegExp(`(^|\\D)${want}(\\D|$)`).test(edge) ? want : null;
    const claims = CL.CLAIMS.filter(c => c.doc === d.doc && c.at.pdf === n && c.parent === d.id).map(c => c.id);
    const reason = claims.length ? null : (words === 0 ? "image" : cov.has(n) ? "covered" : r[3]);
    rows.push({ doc: d.doc, source: d.id, pdf: n, printed, topic: r[2], words, disposition: claims.length ? "extracted" : "not extracted", claims, reason });
  }
  totals[d.doc] = d.pages;
}
for (const c of CL.CLAIMS) if (c.at.pdf != null) { const d = S.byDoc(c.doc); if (c.at.pdf < 1 || c.at.pdf > d.pages) fail(`${c.id} cites page ${c.at.pdf} of ${d.doc}, which has ${d.pages}`);
  const row = rows.find(r => r.doc === c.doc && r.pdf === c.at.pdf); if (row.printed && row.printed !== c.at.printed) fail(`${c.id}: printed page ${c.at.printed} but the page prints ${row.printed}`); }

const all = rows.length, ex = rows.filter(r => r.claims.length).length, by = {};
for (const r of rows) { const k = r.reason || "extracted"; by[k] = (by[k] || 0) + 1; }
fs.writeFileSync(path.join(__dirname, "ledger.json"), JSON.stringify({ generated: "ledger.js", pages: all, by_document: totals, rows }, null, 1) + "\n");
const L = [`# Phase 5.4A coverage`, ``, `Written by \`ledger.js\` from the five PDFs (matched by SHA-256 to \`sources.js\`); never edited by hand.`, ``,
  `- Pages in the ledger: ${all} (${Object.entries(totals).map(([k, v]) => `${k} ${v}`).join(", ")})`,
  `- Pages with at least one claim: ${ex}`, `- Claims in the registry: ${CL.CLAIMS.length} (${CL.CLAIMS.filter(c => c.at.pdf == null).length} read from a tool's own page, not a PDF page)`,
  `- Pages where a printed label was found: ${rows.filter(r => r.printed).length}`, ``, `| Disposition or reason | Pages |`, `|---|---|`,
  ...Object.entries(by).sort((a, b) => b[1] - a[1]).map(([k, v]) => `| ${k} | ${v} |`), ``,
  `| Document | Pages | With claims | Claims |`, `|---|---|---|---|`,
  ...S.DOCS.map(d => `| ${d.doc}. ${d.title} | ${d.pages} | ${rows.filter(r => r.doc === d.doc && r.claims.length).length} | ${CL.CLAIMS.filter(c => c.doc === d.doc).length} |`), ``];
fs.writeFileSync(path.join(__dirname, "COVERAGE.md"), L.join("\n"));
console.log(`ledger: ${all} pages, ${ex} with claims, ${CL.CLAIMS.length} claims; ` + Object.entries(by).map(([k, v]) => `${k} ${v}`).join(", "));
