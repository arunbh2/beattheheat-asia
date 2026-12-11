#!/usr/bin/env node
// Tests every term in sources.js against local readings with the source check's own normalisation
// (tools/verify-inbox.js norm), before staging. Readings are plain-text files named p_<id>.txt in the directory given.
//   node research/2026-12/national-100x/precheck.js <readings-dir>
"use strict";
const fs = require("fs"), path = require("path");
const S = require("./sources.js"), dir = process.argv[2];
const norm = s => s.toLowerCase().replace(/[’‘]/g, "'").replace(/[“”]/g, '"').replace(/\s+/g, " ");
let miss = 0;
for (const s of S) {
  const f = path.join(dir, `p_${s.id}.txt`);
  if (!fs.existsSync(f)) { console.log(`${s.id}: no local reading (checked on GitHub only)`); continue; }
  const b = norm(fs.readFileSync(f, "utf8").replace(/&amp;/g, "&").replace(/&nbsp;/g, " "));
  const bad = s.terms.filter(t => !b.includes(norm(t)));
  miss += bad.length; console.log(`${s.id}: ${s.terms.length - bad.length}/${s.terms.length}${bad.length ? "  MISSING: " + bad.join(" | ") : ""}`);
}
process.exitCode = miss ? 1 : 0;
