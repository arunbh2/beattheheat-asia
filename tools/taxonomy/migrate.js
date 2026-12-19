// Migration dry run (Phase 6.0, Prompt 02). Shows what integrating the taxonomy with the site's records would do, and
// proves it changes nothing yet:
//   1. no site builder reads data/taxonomy/ (only tools/taxonomy/ and its check), so integration: false is the old site;
//   2. the legacy record files the slice reads are byte-identical before and after a full taxonomy build;
//   3. the sidecars integration would add are listed, keyed by the existing record ids, which stay authoritative.
// It never writes a sidecar: switching integration on is a Prompt 03 decision. Run: node tools/taxonomy/migrate.js --dry-run
"use strict";
const fs = require("fs"), path = require("path"), os = require("os"), cp = require("child_process");
const L = require("./lib.js"), A = require("./adapters.js");

function readers() {
  const out = [], skip = new Set(["taxonomy", "node_modules"]);
  const walk = d => { for (const f of fs.readdirSync(d, { withFileTypes: true })) { const p = path.join(d, f.name);
    if (f.isDirectory()) { if (!skip.has(f.name)) walk(p); } else if (/\.(js|mjs|cjs)$/.test(f.name) && !["check-taxonomy.js", "check-taxonomy-preview-ui.js", "checks.js"].includes(f.name) && /data[\/\\"', +]*taxonomy/.test(fs.readFileSync(p, "utf8"))) out.push(path.relative(L.ROOT, p)); } };
  walk(path.join(L.ROOT, "tools"));
  return out;
}
const legacyFiles = () => [...new Set(Object.values(A.ADAPTERS).flatMap(a => a.files || []))].filter(f => fs.existsSync(path.join(L.ROOT, f)));
const hashes = () => Object.fromEntries(legacyFiles().map(f => [f, L.sha(fs.readFileSync(path.join(L.ROOT, f)))]));

function dryRun() {
  const T = L.load();
  const before = hashes();
  const tmp = fs.mkdtempSync(path.join(os.tmpdir(), "cs-tax-"));
  cp.execFileSync(process.execPath, [path.join(__dirname, "build.js"), "--out", tmp], { stdio: "pipe" });
  fs.rmSync(tmp, { recursive: true, force: true });
  const after = hashes();
  const changed = Object.keys(before).filter(f => before[f] !== after[f]);
  const sidecars = {};
  for (const a of T.assignments) { const e = T.entities.find(x => x.id === a.record); const k = `data/taxonomy/sidecars/${e.collection}.json`; ((sidecars[k] ??= {})[e.originalId] ??= []).push({ concept: a.concept, field: a.field, status: a.status }); }
  return { integration: T.config.integration, readers: readers(), legacy: Object.keys(before).length, changed, sidecars };
}
module.exports = { dryRun, readers };

if (require.main === module) {
  if (!process.argv.includes("--dry-run")) { console.error("migrate: only --dry-run exists in Prompt 02; switching integration on is a Prompt 03 decision."); process.exit(2); }
  const r = dryRun();
  console.log(`integration: ${r.integration} (the switch; with false, no builder reads data/taxonomy/)`);
  console.log(`site builders that read data/taxonomy/: ${r.readers.length ? r.readers.join(", ") : "none"}`);
  console.log(`legacy record files checked: ${r.legacy}; changed by a taxonomy build: ${r.changed.length ? r.changed.join(", ") : "none"}`);
  for (const [f, v] of Object.entries(r.sidecars)) console.log(`would write ${f}: ${Object.keys(v).length} record(s), ${Object.values(v).flat().length} draft tag(s), keyed by existing record ids`);
  console.log("nothing written");
  process.exit(r.readers.length || r.changed.length ? 1 : 0);
}
