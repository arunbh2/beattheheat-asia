#!/usr/bin/env node
// Wave A helper: fetches every "key|url" line of a list file through read.js, reporting size and type. Publishes nothing.
//   node research/2026-12/heat-insurance/wave-a/batch.js <listfile>
"use strict";
const fs = require("fs"), path = require("path"), cp = require("child_process");
const lines = fs.readFileSync(process.argv[2], "utf8").split("\n").map(s => s.trim()).filter(s => s && !s.startsWith("#"));
for (const l of lines) {
  const [k, u] = l.split("|");
  try { console.log(cp.execFileSync("node", [path.join(__dirname, "read.js"), k, u]).toString().split("\n")[0]); }
  catch (e) { console.log(`${k}: FAILED`); }
}
