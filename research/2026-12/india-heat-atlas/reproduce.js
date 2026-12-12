#!/usr/bin/env node
// India, district by district: reruns the Node stages of the pipeline into a scratch folder and compares every file,
// byte for byte, with what is committed. A difference names the file and the first place it differs.
//
//   node research/2026-12/india-heat-atlas/reproduce.js
//
// What it reruns, when its inputs are on disk:
//   observed.js  from data/atlas-india/series/ (written by observed.py, or fetched from the atlas-india-data branch)
//                -> data/atlas-india/observed/*.json and validation.json beside this file
//   ensemble.js  from data/atlas-india/proj-prep/ (written by ensemble_prep.py)
//                -> data/atlas-india/projections/*.json, cckp-check.json and telangana-benchmark.json
//   the pages    tools/build-atlas-india.js, built twice into memory, so the same records give the same pages
// The Python stages (spine.py, observed.py, ensemble_prep.py) read tens of gigabytes of public grids; they are rerun
// on GitHub (.github/workflows/atlas-india-*.yml), whose run logs keep each file's checksum.
"use strict";
const fs = require("fs"), path = require("path"), os = require("os"), cp = require("child_process");
const HERE = __dirname, ROOT = path.join(HERE, "..", "..", ".."), D = path.join(ROOT, "data/atlas-india");
let fails = 0, done = [];
const say = (m) => console.log("  " + m), bad = (m) => { fails++; console.log("  DIFFERS " + m); };
function firstDiff(a, b) { const n = Math.min(a.length, b.length); for (let i = 0; i < n; i++) if (a[i] !== b[i]) return i; return n; }
function same(label, mine, theirs) {
  if (!fs.existsSync(theirs)) return bad(`${label}: no committed copy at ${path.relative(ROOT, theirs)}`);
  const a = fs.readFileSync(mine), b = fs.readFileSync(theirs);
  if (Buffer.compare(a, b) !== 0) { const i = firstDiff(a, b); bad(`${label}: first difference at byte ${i}: …${a.slice(Math.max(0, i - 40), i + 40).toString()}…`); return false; }
  return true;
}
function stage(script, input, sub, sides) {
  if (!fs.existsSync(path.join(D, input))) return say(`${script}: skipped, data/atlas-india/${input}/ is not on disk (run the Python stage, or fetch it from the atlas-india-data branch)`);
  const tmp = fs.mkdtempSync(path.join(os.tmpdir(), "iha-")), r = cp.spawnSync(process.execPath, [path.join(HERE, script)], { env: Object.assign({}, process.env, { IHA_OUT: tmp }), encoding: "utf8" });
  if (r.status !== 0) { bad(`${script} failed: ${(r.stderr || "").trim().split("\n").pop()}`); return; }
  const files = fs.readdirSync(path.join(tmp, sub)).sort(); let n = 0;
  for (const f of files) if (same(`${sub}/${f}`, path.join(tmp, sub, f), path.join(D, sub, f))) n++;
  for (const f of fs.readdirSync(path.join(D, sub))) if (!files.includes(f)) bad(`${sub}/${f} is committed but the rerun did not write it`);
  for (const s of sides) if (fs.existsSync(path.join(tmp, s)) && same(s, path.join(tmp, s), path.join(HERE, s))) n++;
  fs.rmSync(tmp, { recursive: true, force: true });
  done.push(`${script}: ${n} files identical`);
}
stage("observed.js", "series", "observed", ["validation.json"]);
stage("ensemble.js", "proj-prep", "projections", ["cckp-check.json", "telangana-benchmark.json"]);

// the pages: two builds of the same records give the same bytes
(function pages() {
  if (!fs.existsSync(path.join(D, "observed"))) return say("pages: skipped, no observed record yet");
  const build = () => { delete require.cache[require.resolve(path.join(ROOT, "tools/build-atlas-india.js"))]; const out = {}; const B = require(path.join(ROOT, "tools/build-atlas-india.js"));
    const keep = fs.writeFileSync; fs.writeFileSync = (f, s) => { out[path.relative(ROOT, String(f))] = String(s); };
    try { B.page({ page: (slug, title, desc, body, head) => `${slug}\n${title}\n${desc}\n${head}\n${body}`, write: (slug, html) => { out[slug] = html; } }); } finally { fs.writeFileSync = keep; }
    return out; };
  const log = console.log; console.log = () => {};
  let a, b; try { a = build(); b = build(); } finally { console.log = log; }
  const keys = Object.keys(a).sort(); let n = 0;
  if (keys.join() !== Object.keys(b).sort().join()) bad("pages: two builds wrote different sets of files");
  for (const k of keys) { if (a[k] === b[k]) n++; else bad(`pages: ${k} differs between two builds of the same records`); }
  done.push(`pages: ${n} of ${keys.length} files identical across two builds`);
})();

console.log(fails ? `reproduce: ${fails} difference(s)` : `reproduce: identical (${done.join("; ") || "nothing on disk to rerun"})`);
process.exit(fails ? 1 : 0);
