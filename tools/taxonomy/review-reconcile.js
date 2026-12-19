// Reconcile an outside reviewer's worksheet with the workbench, by id (Phase 6.0, Prompt 05B).
//
//   node tools/taxonomy/review-reconcile.js <reviewer.csv> <out-dir>
//
// The reviewer's CSV is AI-assisted technical and editorial feedback: never an approval, a receipt, a blind
// assessment, a source sign-off or user research. It is read from outside the checkout and the report is written
// outside it (the private state directory); nothing here is tracked, published or fed to approval machinery.
// For each id: present in both, only in the worksheet, or only in the current workbench; and whether the text the
// reviewer read still matches the current text (drift).
"use strict";
const fs = require("fs"), path = require("path");
const L = require("./lib.js"), P = require("./preview-05.js");

function parseCsv(text) {
  const rows = []; let row = [], f = "", q = false;
  for (let i = 0; i < text.length; i++) {
    const ch = text[i];
    if (q) { if (ch === '"') { if (text[i + 1] === '"') { f += '"'; i++; } else q = false; } else f += ch; }
    else if (ch === '"') q = true; else if (ch === ",") { row.push(f); f = ""; } else if (ch === "\n") { row.push(f); rows.push(row); row = []; f = ""; } else if (ch !== "\r") f += ch;
  }
  if (f || row.length) { row.push(f); rows.push(row); }
  const [h, ...rest] = rows.filter(r => r.some(x => x.trim()));
  return rest.map(r => Object.fromEntries(h.map((k, i) => [k.trim(), (r[i] || "").trim()])));
}
const norm = s => String(s || "").replace(/[“”]/g, '"').replace(/\s+/g, " ").trim();

function reconcile(reviewRows, items) {
  const byId = new Map(items.map(i => [i.id, i])), seen = new Set(), out = [];
  for (const r of reviewRows) {
    const id = r.ID, it = byId.get(id); seen.add(id);
    if (!it) { out.push({ id, state: "only in the reviewer's worksheet", recommendation: r["AI reviewer recommendation only"], note: r["Review note"] }); continue; }
    const drift = norm(r["Item under review"]) !== norm(it.explain);
    out.push({ id, state: drift ? "text changed since review" : "matched", kind: it.type, reviewedRisk: r["Preview risk"], currentRisk: it.risk,
      recommendation: r["AI reviewer recommendation only"], note: r["Review note"], reviewedText: r["Item under review"], currentText: it.explain,
      flags: [/undefined/.test(r["Item under review"]) ? "the reviewed text held the word 'undefined' (a missing field shown as text)" : null].filter(Boolean) });
  }
  for (const it of items) if (!seen.has(it.id)) out.push({ id: it.id, state: "only in the current workbench", kind: it.type, currentRisk: it.risk, currentText: it.explain });
  return out;
}

function main() {
  const [file, dir] = process.argv.slice(2);
  if (!file || !dir) { console.error("usage: node tools/taxonomy/review-reconcile.js <reviewer.csv> <out-dir>"); process.exit(2); }
  const root = path.resolve(__dirname, "..", "..");
  if (path.resolve(dir).startsWith(root + path.sep)) { console.error("refused: the report goes outside the checkout"); process.exit(2); }
  const rows = parseCsv(fs.readFileSync(file, "utf8")), items = P.workbench(L.load()), res = reconcile(rows, items);
  const count = k => res.filter(r => r.state === k).length;
  const recs = {}; res.forEach(r => { if (r.recommendation) recs[r.recommendation] = (recs[r.recommendation] || 0) + 1; });
  const summary = { kind: "common-shade-reviewer-reconciliation", status: "AI-assisted technical and editorial feedback; not an approval, receipt, blind assessment, source sign-off or user research",
    reviewerRows: rows.length, workbenchItems: items.length, matched: count("matched"), drift: count("text changed since review"), onlyReviewer: count("only in the reviewer's worksheet"), onlyWorkbench: count("only in the current workbench"), recommendations: recs };
  fs.mkdirSync(dir, { recursive: true });
  fs.writeFileSync(path.join(dir, "reconciliation.json"), JSON.stringify({ summary, items: res }, null, 1));
  console.log(JSON.stringify(summary, null, 1));
  res.filter(r => r.state !== "matched" || (r.flags || []).length).forEach(r => console.log(` ${r.id}: ${r.state}${(r.flags || []).length ? "; " + r.flags.join("; ") : ""}`));
}
if (require.main === module) main();
module.exports = { parseCsv, reconcile };
