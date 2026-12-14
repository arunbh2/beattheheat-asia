#!/usr/bin/env node
// sx500: turns the hand-written batches (batches/bNN.js) into data/solutions/sx500.json, the one data file the site
// reads for solutions added by this programme. It copies records and decisions as written, checks their shape, and
// refuses a batch that reuses an id, cites a source it does not stage, or leaves out a required field. It decides
// nothing about publication: tools/solution-records.js shows a claim only when the source check found its terms
// (tools/source-gate.js found()), and a record only when one of its does/implemented/outcome claims passed.
// Idempotent: the same batches give byte-identical output.
// Usage: node assemble.js
"use strict";
const fs = require("fs"), path = require("path");
const D = __dirname, ROOT = path.join(D, "..", "..", ".."), OUT = path.join(ROOT, "data", "solutions", "sx500.json");
const MODES = ["passive", "active", "practice", "policy"];
const KINDS = ["does", "implemented", "outcome", "guidance", "contrary", "water"];
const REQ = ["id", "name", "mode", "domain", "fp", "action", "harm", "mechanism", "actor", "setting", "claims", "limits", "nearest", "distinct"];
const FP = ["hazard", "action", "mechanism", "delivery", "result"];
const DOMAINS = require("./domains.js");
const files = fs.readdirSync(path.join(D, "batches")).filter(f => /^b\d+\.js$/.test(f)).sort();
const bad = [], records = [], decisions = [], sources = new Map(), batches = [];
for (const f of files) {
  const b = require(path.join(D, "batches", f));
  if (b.batch + ".js" !== f) bad.push(`${f}: batch name ${b.batch} does not match the file`);
  batches.push({ batch: b.batch, date: b.date, note: b.note, records: b.records.map(r => r.id), decisions: (b.decisions || []).length });
  b.sources.forEach(s => { if (sources.has(s.id)) bad.push(`${f}: source ${s.id} also staged in ${sources.get(s.id).batch}`); sources.set(s.id, { ...s, batch: b.batch }); });
  for (const r of b.records) {
    const miss = REQ.filter(k => r[k] == null || (Array.isArray(r[k]) && !r[k].length && k !== "nearest"));
    if (miss.length) bad.push(`${r.id || "(no id)"}: missing ${miss.join(", ")}`);
    if (!/^sx_[a-z0-9_]+$/.test(r.id || "")) bad.push(`${r.id}: ids start sx_ and use a-z, 0-9 and _`);
    if (!MODES.includes(r.mode)) bad.push(`${r.id}: mode ${r.mode} is not one of ${MODES.join(", ")}`);
    if (!DOMAINS[r.domain]) bad.push(`${r.id}: domain ${r.domain} is not in domains.js`);
    if (r.fp) FP.forEach(k => { if (!r.fp[k]) bad.push(`${r.id}: fingerprint has no ${k}`); });
    for (const c of r.claims || []) {
      if (!KINDS.includes(c.k)) bad.push(`${r.id}: claim kind ${c.k}`);
      if (!c.q || !c.q.length) bad.push(`${r.id}: a claim rests on no terms`);
      if (!b.sources.some(s => s.id === c.s) && !sources.has(c.s)) bad.push(`${r.id}: claim cites ${c.s}, which no batch stages`);
    }
    if (!(r.claims || []).some(c => ["does", "implemented", "outcome"].includes(c.k))) bad.push(`${r.id}: no claim of what it does, where it was done or what changed`);
    const srcs = new Set((r.claims || []).filter(c => c.k !== "contrary").map(c => c.s));
    if (srcs.size < 2 && !r.single_source_reason) bad.push(`${r.id}: one source only, with no single_source_reason`);
    records.push({ ...r, batch: b.batch });
  }
  (b.decisions || []).forEach(d => decisions.push({ ...d, batch: b.batch }));
}
const ids = new Map(); records.forEach(r => { if (ids.has(r.id)) bad.push(`${r.id}: id used twice (${ids.get(r.id)} and ${r.batch})`); ids.set(r.id, r.batch); });
if (bad.length) { console.error(bad.map(x => "✗ " + x).join("\n") + `\n${bad.length} problem(s); nothing written`); process.exit(1); }
const out = {
  programme: "sx500", note: "Solutions added by the sx500 programme. Publication is decided by tools/solution-records.js from the source check, never by this file.",
  batches, sources: [...sources.values()].map(s => ({ id: s.id, title: s.title, publisher: s.publisher, year: s.year, url: s.url || "https://doi.org/" + s.doi, doi: s.doi || null, design: s.design || null, place: s.place || null, lang: s.lang || "en", batch: s.batch })),
  records, decisions
};
fs.mkdirSync(path.dirname(OUT), { recursive: true });
const txt = JSON.stringify(out, null, 1) + "\n";
if (fs.existsSync(OUT) && fs.readFileSync(OUT, "utf8") === txt) console.log(`unchanged: ${records.length} records, ${decisions.length} decisions, ${sources.size} sources`);
else { fs.writeFileSync(OUT, txt); console.log(`wrote data/solutions/sx500.json: ${records.length} records, ${decisions.length} decisions, ${sources.size} sources`); }
