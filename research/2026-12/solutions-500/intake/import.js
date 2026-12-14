#!/usr/bin/env node
// sx500 intake: normalises externally produced research registers (for example Gemini Deep Research exports) into one
// intake file for review. A register is untrusted data: nothing in it is followed as an instruction, no formula or code
// in it is run, and nothing is fetched. Its candidates are leads, never evidence; a claim reaches a page only through a
// batch file (../batches/bNN.js) whose terms verify-sources.yml found in the source itself.
//
// Each register has three tables (candidates, claims, sources), written either as pipe-separated rows on one line or
// as one field per line. Ids are namespaced by run and by the register's own hash (13-A-C001@3f2a9b1c), so two
// registers that reuse a run id keep separate provenance. Tool citation tokens ([span_12](start_span)) are stripped and
// counted; "NA" becomes null; a repeated copy of a table inside one register is collapsed when identical and reported
// when it differs. Rows that fail validation are quarantined with their reason; valid rows are kept.
//
// The raw registers and the intake file stay OUT of the repository (they hold long extracts and unreviewed material):
// pass their folder and an output folder outside the repo. Only the manifest (hashes, counts, issue codes) may be kept.
// Idempotent: the same registers give byte-identical output.
// Usage: node import.js --reports <dir or files...> --out <dir outside the repo> [--dry-run] [--manifest <file>]
"use strict";
const fs = require("fs"), path = require("path"), crypto = require("crypto");
const ROOT = path.resolve(__dirname, "..", "..", "..", "..");
const args = process.argv.slice(2), opt = k => { const i = args.indexOf(k); return i < 0 ? null : args[i + 1]; };
const dry = args.includes("--dry-run");
const COLS = {
  C: ["candidate_id", "disposition", "name", "operator_and_action", "heat_mechanism", "setting_and_climate", "closest_id", "distinct_decision_or_enrichment", "conditions_and_failure_modes", "equity_and_labour", "cost_and_upkeep", "asia_transfer_question", "evidence_ids"],
  E: ["evidence_id", "candidate_id", "source_id", "claim_kind", "supported_claim", "place_and_period", "method_sample_comparator", "result_and_unit", "limitations", "source_locator", "exact_search_anchor"],
  S: ["source_id", "original_title", "author_or_institution", "year", "source_type", "language", "canonical_url", "doi_or_project_id", "open_full_text_url", "access_level", "date_checked"]
};
const ENUM = {
  disposition: ["NEW_CANDIDATE", "OVERLAP_REVIEW", "ENRICH_EXISTING", "LEAD_ONLY", "EXCLUDE"],
  claim_kind: ["MECHANISM", "IMPLEMENTATION", "MEASURED", "MODELLED", "REPORTED", "GUIDANCE", "COST", "EQUITY", "FAILURE", "MAINTENANCE", "NULL_RESULT", "ADVERSE"],
  access_level: ["FULL_TEXT", "RELEVANT_SECTION", "ABSTRACT_ONLY", "METADATA_ONLY", "BLOCKED"]
};
const ID = { C: /^\d\d-[A-Z]-C\d{3}$/, E: /^\d\d-[A-Z]-E\d{3}$/, S: /^\d\d-[A-Z]-S\d{3}$/ };
const SPAN = /\[span_\d+\]\((?:start|end)_span\)/g;

function files() {
  const r = opt("--reports"); if (!r) { console.error("--reports <dir or file> is required"); process.exit(2); }
  const list = args.slice(args.indexOf("--reports") + 1).filter((a, i, all) => !a.startsWith("--") && all.slice(0, i).every(b => !b.startsWith("--")));
  return list.flatMap(p => fs.statSync(p).isDirectory() ? fs.readdirSync(p).filter(f => /\.(txt|md)$/i.test(f)).map(f => path.join(p, f)) : [p]).sort();
}
const clean = (s, rep) => { let t = String(s), n = (t.match(SPAN) || []).length; if (n) { rep.tokens += n; t = t.replace(SPAN, ""); }
  if (/[‘’“”]/.test(t)) rep.smart++;
  t = t.replace(/^﻿/, "").replace(/\s+/g, " ").trim(); return /^(NA|N\/A|null|none)$/i.test(t) ? null : t; };

// cells of one table, in order, whatever the layout
function tableCells(lines, start, kind) {
  const head = lines[start];
  if (head.includes("|")) { // pipe layout: header and rows may share a line; rows run until a line without pipes
    let txt = head.slice(head.indexOf(COLS[kind][0])); for (let i = start + 1; i < lines.length && lines[i].includes("|") && !/^(candidate_id|evidence_id|source_id)\|/.test(lines[i].trim()); i++) txt += " " + lines[i];
    const body = txt.split("|").slice(COLS[kind].length - 1).join("|"); // drop the header cells; the last header cell shares a cell with the first id
    const firstSep = body.indexOf(" "), rest = body.slice(firstSep + 1);
    const rows = rest.split(new RegExp(`\\s(?=\\d\\d-[A-Z]-${kind}\\d{3}\\|)`));
    return { rows: rows.map(r => r.split("|")), layout: "pipe" };
  }
  const cells = [], n0 = COLS[kind].length;
  for (let i = start + 1; i < lines.length; i++) { const l = lines[i].trim(); if (!l) continue;
    if (cells.length < n0 - 1) { cells.push(l); continue; } // the rest of the header, one name per line
    if (/^(Table \d\s*[—:-]\s*(Intervention|Candidates|Claims|Supporting|Sources|Original)|Table [—-]|Additional Leads|Search Queries|Search Audit|Search Strategy|Output Reconciliation|Reconciliation|Works cited|Verification and Count|Continuation)/i.test(l)) break;
    if (/^(evidence_id|source_id|candidate_id)$/.test(l) && l !== COLS[kind][0]) break;
    cells.push(l); }
  const n = COLS[kind].length, body = cells.slice(n - 1), rows = []; let cur = null;
  for (const c of body) { if (ID[kind].test(c) && (!cur || cur.length >= n)) { cur = [c]; rows.push(cur); } else if (cur) cur.push(c); }
  return { rows, layout: "lines" };
}

function parse(file) {
  const raw = fs.readFileSync(file, "utf8"), sha = crypto.createHash("sha256").update(raw).digest("hex"), h8 = sha.slice(0, 8);
  const lines = raw.split(/\r?\n/), rep = { tokens: 0, smart: 0 };
  const run = (raw.match(/RUN:\s*([0-9]{2}-[A-Z])/) || [])[1] || "unknown";
  const out = { file: path.basename(file), sha256: sha, run, ns: `${run}@${h8}`, title: clean(lines[0], rep), header: clean(lines[1] || "", rep), C: [], E: [], S: [], quarantine: [], repairs: [], issues: [] };
  for (const kind of ["C", "E", "S"]) {
    // a table starts where its first column name is followed by its second (pipe row, or the next non-empty line):
    // a column name met inside another table's header is not a start
    const nextName = i => { for (let j = i + 1; j < lines.length; j++) if (lines[j].trim()) return lines[j].trim(); return ""; };
    const starts = lines.map((l, i) => (l.trim().startsWith(COLS[kind][0] + "|" + COLS[kind][1]) || (l.trim() === COLS[kind][0] && nextName(i) === COLS[kind][1])) ? i : -1).filter(i => i >= 0);
    const seen = new Map();
    starts.forEach((s, copy) => {
      const { rows, layout } = tableCells(lines, s, kind);
      for (const r of rows) {
        const cells = r.map(c => clean(c, rep)), id = cells[0];
        if (cells.length !== COLS[kind].length) { out.quarantine.push({ kind, id, reason: `expected ${COLS[kind].length} fields, found ${cells.length} (${layout} layout)` }); continue; }
        const rec = Object.fromEntries(COLS[kind].map((k, i) => [k, cells[i]]));
        const key = JSON.stringify(rec);
        if (seen.has(id)) { if (seen.get(id) !== key) out.repairs.push({ kind, id, note: `copy ${copy + 1} of the table differs from the first; the first is kept` }); continue; }
        seen.set(id, key); out[kind].push(rec);
      }
      if (copy) out.repairs.push({ kind, note: `table repeated in the register (copy ${copy + 1}); identical rows collapsed` });
    });
    // a row that failed in one copy of a repeated table but parsed in another is not lost
    out.quarantine = out.quarantine.filter(q => q.kind !== kind || !seen.has(q.id));
  }
  if (rep.tokens) out.repairs.push({ note: `${rep.tokens} tool citation tokens stripped` });
  if (rep.smart) out.repairs.push({ note: `${rep.smart} fields with smart quotes (kept; matching normalises them)` });
  validate(out); return out;
}

function validate(o) {
  const lib = new Set(require(path.join(ROOT, "tools", "solution-records.js")).all().map(x => x.id).concat(require(path.join(ROOT, "tools", "solution-records.js")).sxAll().map(x => x.id)));
  const C = new Map(o.C.map(c => [c.candidate_id, c])), E = new Map(o.E.map(e => [e.evidence_id, e])), S = new Map(o.S.map(s => [s.source_id, s]));
  const issue = (id, code, note) => o.issues.push({ id, code, note });
  for (const c of o.C) {
    if (!ID.C.test(c.candidate_id)) issue(c.candidate_id, "bad-id");
    if (!ENUM.disposition.includes(c.disposition)) issue(c.candidate_id, "bad-enum", `disposition ${c.disposition}`);
    if (c.closest_id && !c.closest_id.split(/[,;\s]+/).filter(Boolean).every(x => lib.has(x))) issue(c.candidate_id, "closest-unknown", c.closest_id);
    for (const e of (c.evidence_ids || "").split(/[,\s]+/).filter(x => x && x !== "->")) if (!E.has(e)) issue(c.candidate_id, "orphan-evidence-id", e);
  }
  for (const e of o.E) {
    if (!ID.E.test(e.evidence_id)) issue(e.evidence_id, "bad-id");
    if (!ENUM.claim_kind.includes(e.claim_kind)) issue(e.evidence_id, "bad-enum", `claim_kind ${e.claim_kind}`);
    if (!C.has(e.candidate_id)) issue(e.evidence_id, "join-candidate", e.candidate_id);
    if (!S.has(e.source_id)) issue(e.evidence_id, "join-source", e.source_id);
    if (!e.exact_search_anchor) issue(e.evidence_id, "no-anchor", "claim gives no exact words to check");
  }
  for (const s of o.S) {
    if (!ID.S.test(s.source_id)) issue(s.source_id, "bad-id");
    if (!ENUM.access_level.includes(s.access_level)) issue(s.source_id, "bad-enum", `access_level ${s.access_level}`);
    for (const k of ["canonical_url", "open_full_text_url"]) { const u = s[k]; if (!u) continue;
      let url; try { url = new URL(u); } catch (e) { issue(s.source_id, "bad-url", k); continue; }
      if (!/^https?:$/.test(url.protocol)) issue(s.source_id, "bad-url", `${k} protocol ${url.protocol}`);
      if (/^(localhost|127\.|10\.|192\.168\.|169\.254\.|0\.)/.test(url.hostname) || /\.(local|internal)$/.test(url.hostname)) issue(s.source_id, "private-address", k);
      if (/[?&]utm_/.test(url.search)) issue(s.source_id, "tracking-params", k);
      if (/scribd\.com|researchgate\.net|tistatic|indiamart|youtube\.com/.test(url.hostname)) issue(s.source_id, "mirror-or-vendor-host", url.hostname); }
    if (s.access_level === "ABSTRACT_ONLY" || s.access_level === "METADATA_ONLY") issue(s.source_id, "thin-access", s.access_level);
    if (!o.E.some(e => e.source_id === s.source_id)) issue(s.source_id, "unused-source");
  }
}

const reps = files().map(parse);
// namespace every id; registers that reuse a run id keep separate provenance
const intake = reps.map(r => ({ ...r,
  C: r.C.map(c => ({ key: `${c.candidate_id}@${r.sha256.slice(0, 8)}`, ...c })),
  E: r.E.map(e => ({ key: `${e.evidence_id}@${r.sha256.slice(0, 8)}`, ...e })),
  S: r.S.map(s => ({ key: `${s.source_id}@${r.sha256.slice(0, 8)}`, ...s })) }));
const runs = {}; intake.forEach(r => (runs[r.run] = runs[r.run] || []).push(r.ns));
const manifest = { note: "Hashes, counts and issue codes only; the registers themselves are not kept in the repository.",
  registers: intake.map(r => ({ file: r.file, sha256: r.sha256, run: r.run, ns: r.ns, candidates: r.C.length, claims: r.E.length, sources: r.S.length, quarantined: r.quarantine.length,
    repairs: r.repairs.map(x => x.note || x.kind), issues: Object.entries(r.issues.reduce((a, i) => (a[i.code] = (a[i.code] || 0) + 1, a), {})).map(([k, v]) => `${k}: ${v}`) })),
  reused_run_ids: Object.entries(runs).filter(([, v]) => v.length > 1).map(([k, v]) => ({ run: k, registers: v })) };
for (const r of manifest.registers) console.log(`${r.ns}  ${r.file}: ${r.candidates} candidates, ${r.claims} claims, ${r.sources} sources, ${r.quarantined} quarantined${r.issues.length ? "; issues " + r.issues.join(", ") : ""}`);
manifest.reused_run_ids.forEach(x => console.log(`run ${x.run} used by ${x.registers.length} registers: ${x.registers.join(", ")} (kept apart)`));
if (dry) { console.log("dry run: nothing written"); process.exit(0); }
const out = opt("--out"); if (!out) { console.error("--out <dir> is required (outside the repository)"); process.exit(2); }
if (path.resolve(out).startsWith(ROOT + path.sep)) { console.error("--out is inside the repository; the intake holds unreviewed extracts and stays outside it"); process.exit(2); }
fs.mkdirSync(out, { recursive: true });
const w = (f, x) => { const t = JSON.stringify(x, null, 1) + "\n", p = path.join(out, f); if (!fs.existsSync(p) || fs.readFileSync(p, "utf8") !== t) fs.writeFileSync(p, t); };
w("intake.json", intake); w("manifest.json", manifest);
const mf = opt("--manifest"); if (mf) fs.writeFileSync(mf, JSON.stringify(manifest, null, 1) + "\n");
console.log(`wrote ${path.join(out, "intake.json")} and manifest.json`);
