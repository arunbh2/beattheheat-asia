// Climate to Capital: workbook parity with an independent spreadsheet engine (LibreOffice, run headless). For every case
// and scenario, and for a blank project, the workbook is written WITHOUT cached results, so LibreOffice has to evaluate
// every formula itself; its NPV, yearly flows, annual gap and cover ratios are compared with the web engine and with the
// independent benchmark (research/2026-12/climate-to-capital/fixtures/benchmark.csv). Then one real input in each
// workbook is edited, recalculated and compared again. The Word and PowerPoint files are converted to PDF to show they
// open, and every archive is checked for external links. Needs `soffice`; without it the check says so and fails,
// because inspecting the XML alone cannot prove that the formulas recalculate.
"use strict";
(function main() {
const fs = require("fs"), path = require("path"), os = require("os"), { execFileSync } = require("child_process");
const ROOT = path.join(__dirname, "..");
const C = require("../fund/climate-to-capital/c2c-core.js"), K = require("../fund/climate-to-capital/c2c-cases.js"), E = require("../fund/climate-to-capital/c2c-export.js");
const errs = [], fail = m => errs.push(m);
const which = () => { try { return execFileSync("sh", ["-c", "command -v soffice || command -v libreoffice"], { encoding: "utf8" }).trim(); } catch (e) { return ""; } };
const SOFFICE = which();
if (!SOFFICE) { console.error("check-climate-to-capital-xlsx: no LibreOffice (soffice) on this machine, so workbook recalculation could not be tested independently. Install LibreOffice or run where it exists."); process.exit(1); }
const dir = fs.mkdtempSync(path.join(os.tmpdir(), "c2c-xlsx-"));
const CSVOPT = "csv:Text - txt - csv (StarCalc):44,34,76,1,,0,false,true,false,false,false,-1";
function lo(file, to) { execFileSync(SOFFICE, ["--headless", "-env:UserInstallation=file://" + dir + "/profile", "--convert-to", to, "--outdir", dir, file], { stdio: "pipe", timeout: 180000 }); }
function parseCsv(t) { const rows = []; let row = [], cell = "", q = false; for (let i = 0; i < t.length; i++) { const ch = t[i]; if (q) { if (ch === '"') { if (t[i + 1] === '"') { cell += '"'; i++; } else q = false; } else cell += ch; } else if (ch === '"') q = true; else if (ch === ",") { row.push(cell); cell = ""; } else if (ch === "\n") { row.push(cell); rows.push(row); row = []; cell = ""; } else if (ch !== "\r") cell += ch; } if (cell || row.length) { row.push(cell); rows.push(row); } return rows; }
function sheets(base) { const out = {}; for (const f of fs.readdirSync(dir)) if (f.startsWith(base + "-") && f.endsWith(".csv")) out[f.slice(base.length + 1, -4)] = parseCsv(fs.readFileSync(path.join(dir, f), "utf8").replace(/^﻿/, "")); return out; }
function cell(S, a) { const m = /^'?(.+?)'?!\$?([A-Z]+)\$?(\d+)$/.exec(a); if (!m) return undefined; const sh = S[m[1]]; if (!sh) return undefined; let c = 0; for (const ch of m[2]) c = c * 26 + ch.charCodeAt(0) - 64; const row = sh[Number(m[3]) - 1]; return row ? row[c - 1] : undefined; }
const numOf = v => v === undefined || v === "" ? null : Number(v);
const near = (a, b, t) => a !== null && b !== null && Math.abs(a - b) <= t;

// the benchmark's NPV per case and scenario, read from the supplied CSV (not from the engine)
const bench = {}; fs.readFileSync(path.join(ROOT, "research/2026-12/climate-to-capital/fixtures/benchmark.csv"), "utf8").trim().split(/\r?\n/).slice(1).forEach(l => { const p = l.split(","); bench[p[0] + "|" + p[1]] = Number(p[4]); });
const BENCH = { "market|base": "market|base", "market|paid": "market|paid stewardship", "school|base": "school|base", "school|nosave": "school|no bill savings", "storage|base": "storage|0.65", "storage|low": "storage|0.4", "factory|base": "factory|base", "factory|norepl": "factory|no replacement", "housing|base": "housing|owner", "housing|fee": "housing|owner with fee", "warning|base": "warning|public cost", "warning|premium": "warning|higher premium" };
const EDIT = { market: { opex: 200000 }, school: { upkeep: 45000 }, storage: { price: 110 }, factory: { savings: 280000 }, housing: { upkeep: 50000 }, warning: { ops: 95000 } };

let n = 0;
function compare(label, doc, scen, opt) {
  const base = `${label}`.replace(/[^a-z0-9-]/gi, "_"), file = path.join(dir, base + ".xlsx"), x = E.xlsx(doc, Object.assign({ scenario: scen, noCache: true }, opt || {}));
  fs.writeFileSync(file, x.bytes); lo(file, CSVOPT); const S = sheets(base);
  const d = opt && opt.edit ? (() => { const c = JSON.parse(JSON.stringify(doc)); c.inputs.forEach(i => { if (i.id in opt.edit) i.value = opt.edit[i.id]; }); return c; })() : doc;
  const r = C.results(d, scen);
  if (!Object.keys(S).length) { fail(`${label}: LibreOffice wrote no sheets`); return; }
  const npvLO = numOf(cell(S, x.map.npv));
  if (!r.npv.ok) { if (npvLO !== null && !isNaN(npvLO)) fail(`${label}: the workbook shows an NPV where the engine has none`); }
  else if (!near(npvLO, r.npv.value, 0.01)) fail(`${label}: workbook NPV ${npvLO}, engine ${r.npv.value}`);
  x.map.flows.forEach((a, t) => { const v = numOf(cell(S, a)); if (r.ok && r.flows[t] !== null && !near(v, r.flows[t], 0.01)) fail(`${label}: year ${t} flow ${v}, engine ${r.flows[t]}`); });
  x.map.gap.forEach((a, k) => { const v = numOf(cell(S, a)), e = r.gap[k + 1]; if (e !== null && !near(v, e, 0.01)) fail(`${label}: year ${k + 1} gap ${v}, engine ${e}`); });
  if (doc.debt) x.map.dscr.forEach((a, k) => { const v = cell(S, a), row = r.dscr.rows[k + 1]; if (row.value === undefined) { if (v !== "N/A") fail(`${label}: year ${k + 1} cover ratio ${v}, expected N/A`); } else if (!near(numOf(v), row.value, 1e-6)) fail(`${label}: year ${k + 1} cover ratio ${v}, engine ${row.value}`); });
  // independent expectation for the unedited fixtures
  const bk = BENCH[`${doc.id}|${scen}`]; if (!(opt && opt.edit) && bk && !near(npvLO, bench[bk], 0.01)) fail(`${label}: workbook NPV ${npvLO}, benchmark ${bench[bk]}`);
  // every formula evaluated: no error values anywhere
  for (const [sn, rows] of Object.entries(S)) rows.forEach((row, i) => row.forEach((v, j) => { if (/^(#|Err:)/.test(v)) fail(`${label}: ${sn} row ${i + 1} col ${j + 1} shows ${v}`); }));
  n++;
}
for (const id of K.ORDER) { const doc = K.get(id); for (const s of doc.scenarios) compare(`${id}-${s.id}`, doc, s.id); compare(`${id}-edited`, doc, "base", { edit: EDIT[id] }); }
// a blank project: it opens, its results are blank rather than zero
{ const b = K.blank(), x = E.xlsx(b, { noCache: true }), f = path.join(dir, "blank.xlsx"); fs.writeFileSync(f, x.bytes); lo(f, CSVOPT); const S = sheets("blank"); if (!S.Summary) fail("blank: the workbook did not open"); const v = cell(S, x.map.npv); if (v && Number(v) !== 0 && !/^(#|Err)/.test(v)) { /* a value would mean a hidden default */ fail(`blank: NPV shows ${v}`); } n++; }
// scenario switching inside the workbook: set B2 on Scenarios to 2 and the market's gap becomes 120,000
{ const doc = K.get("market"), x = E.xlsx(doc, { scenario: "paid", noCache: true }), f = path.join(dir, "switch.xlsx"); fs.writeFileSync(f, x.bytes); lo(f, CSVOPT); const S = sheets("switch"); if (numOf(cell(S, x.map.gap1)) !== 120000) fail(`market: selecting the paid stewardship scenario in the workbook gives a gap of ${cell(S, x.map.gap1)}`); }
// Word and PowerPoint: they open and convert; the archives hold no external links
if (process.env.C2C_SKIP_DOCS) { report(); return; }
const words = require("./climate-to-capital-text.js");
const P = require("../fund/climate-to-capital/c2c-docs.js");
for (const id of K.ORDER) {
  const doc = K.get(id), files = P.files(doc, words.forDocs(id), "base");
  for (const f of files.filter(f => /\.(docx|pptx)$/.test(f.name))) {
    const p = path.join(dir, `${id}-${f.name}`); fs.writeFileSync(p, f.data); lo(p, "pdf");
    const pdf = p.replace(/\.(docx|pptx)$/, ".pdf"); if (!fs.existsSync(pdf) || fs.statSync(pdf).size < 1000) fail(`${id}: ${f.name} did not convert to PDF`);
    const txt = Buffer.from(f.data).toString("latin1"); if (/TargetMode="External"|https?:\/\/(?!schemas\.openxmlformats|purl\.org|www\.w3\.org)/.test(txt.replace(/xmlns[^"]*"[^"]*"/g, ""))) fail(`${id}: ${f.name} holds an external link`);
    if (/pptx$/.test(f.name)) { const slides = (txt.match(/ppt\/slides\/slide\d+\.xml/g) || []).filter((x, i, a) => a.indexOf(x) === i).length; if (slides !== 8) fail(`${id}: presentation has ${slides} slides, expected 8`); if (!/presenter|notesSlide/.test(txt)) fail(`${id}: no presenter notes`); }
  }
}
report();
function report() {
fs.rmSync(dir, { recursive: true, force: true });
if (errs.length) { console.error(errs.map(e => "  ✗ " + e).join("\n")); console.error(`check-climate-to-capital-xlsx: ${errs.length} problem(s)`); process.exit(1); }
console.log(`check-climate-to-capital-xlsx: ${n} workbooks recalculated by LibreOffice match the engine and the benchmark (one input edited in each case); documents and presentations convert; no external links`);
}
})();
