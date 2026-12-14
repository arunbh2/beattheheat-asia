#!/usr/bin/env node
// Phase 5.25 (programme sx500): the start-of-programme baseline, written once and never reset.
// It records every solution ID the library published at the start commit, raw and deduplicated, by legacy type.
// A second run refuses to overwrite baseline.json; it only checks that the snapshot still matches its own hash.
"use strict";
const fs = require("fs"), path = require("path"), crypto = require("crypto"), { execSync } = require("child_process");
const OUT = path.join(__dirname, "baseline.json");
const hash = o => crypto.createHash("sha256").update(JSON.stringify(o)).digest("hex");
if (fs.existsSync(OUT)) {
  const b = JSON.parse(fs.readFileSync(OUT, "utf8")), { sha256, ...rest } = b;
  if (hash(rest) !== sha256) { console.error("baseline.json does not match its hash: it was edited"); process.exit(1); }
  console.log(`baseline kept: ${b.ids.length} IDs at ${b.commit} (${b.date}); target ${b.target}`); process.exit(0);
}
const SR = require("../../../tools/solution-records.js");
const all = SR.all(), pub = all.filter(x => x.published);
const raw = pub.map(x => x.id), ids = [...new Set(raw)].sort();
const byType = {}; pub.forEach(x => byType[x.type] = (byType[x.type] || 0) + 1);
const B = ids.length;
const rest = { programme: "sx500", note: "Start-of-programme published solution IDs (Phase 5.25). Never reset after a release, retry or new session.",
  commit: execSync("git rev-parse HEAD").toString().trim(), date: new Date().toISOString().slice(0, 10),
  raw_count: raw.length, dedup_count: B, reference_count: 131, by_type: byType,
  target: Math.max(631, B + 500), target_rule: "final distinct eligible published IDs >= max(631, B + 500) AND >= 500 genuinely new accepted concepts net of baseline retirements and mergers",
  ids };
fs.writeFileSync(OUT, JSON.stringify({ ...rest, sha256: hash(rest) }, null, 1) + "\n");
console.log(`wrote baseline: ${B} IDs; target ${rest.target}`);
