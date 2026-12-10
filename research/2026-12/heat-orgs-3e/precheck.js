#!/usr/bin/env node
// Common Shade: tests every term in a wave's claims.js against local readings made by read.js (the directory given),
// with the source check's own normalisation (tools/verify-inbox.js: lower case, curly quotes made straight, runs of
// space collapsed; PDFs read through pdftotext without layout). Lists each missing term so it can be fixed before
// staging. Leads only: the source check on GitHub is what counts.
//   node research/2026-12/heat-orgs-3e/precheck.js <readings-dir> [claims.js]
"use strict";
const fs = require("fs"), path = require("path"), { execFileSync } = require("child_process");
const [dir, cf] = process.argv.slice(2);
const T = require(path.resolve(cf || path.join(__dirname, "claims.js")));
const name = u => u.replace(/^https?:\/\//, "").replace(/[^a-z0-9]+/gi, "_").slice(0, 120);
const norm = s => s.toLowerCase().replace(/[’‘]/g, "'").replace(/[“”]/g, '"').replace(/\s+/g, " ");
const ent = s => s.replace(/&nbsp;/g, " ").replace(/&amp;/g, "&").replace(/&#8217;|&rsquo;/g, "'").replace(/&#8211;|&ndash;/g, "-").replace(/&#8212;|&mdash;/g, "-");
const body = u => { const b = path.join(dir, name(u));
  if (fs.existsSync(b + ".pdf")) return execFileSync("pdftotext", ["-q", "-enc", "UTF-8", b + ".pdf", "-"], { maxBuffer: 1 << 27 }).toString("utf8");
  if (fs.existsSync(b + ".txt")) return ent(fs.readFileSync(b + ".txt", "utf8"));
  return null; };
const need = T.termsBySource(); let bad = 0;
for (const s of T.SOURCES) { const t = body(s.url); if (t == null) { console.log(`NO READING  ${s.id}  ${s.url}`); bad++; continue; }
  const nb = norm(t), miss = (need[s.id] || []).filter(x => !nb.includes(norm(x)));
  if (miss.length) { bad++; console.log(`MISSING  ${s.id}:\n    - ${miss.join("\n    - ")}`); } else console.log(`ok  ${s.id} (${(need[s.id] || []).length} terms)`); }
process.exit(bad ? 1 : 0);
