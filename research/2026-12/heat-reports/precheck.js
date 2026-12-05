#!/usr/bin/env node
// Matches every report term against a local text extraction of the copy the owner shared (pdftotext, as the
// checker reads it), so a staged term is not lost to a line break or a ligature. Usage:
//   node precheck.js lancet_full lancet.txt  cooling cooling.txt  gfdrr gfdrr.txt
"use strict";
const fs = require("fs"), T = require("./terms.js");
const norm = s => s.toLowerCase().replace(/[’‘]/g, "'").replace(/[“”]/g, '"').replace(/\s+/g, " ");
const a = process.argv.slice(2); let bad = 0;
for (let i = 0; i < a.length; i += 2) {
  const body = norm(fs.readFileSync(a[i + 1], "utf8"));
  for (const t of T[a[i]]) if (!body.includes(norm(t))) { bad++; console.log(`missing  ${a[i]}: ${t}`); }
}
console.log(bad ? `${bad} terms missing` : "every term found");
