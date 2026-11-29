#!/usr/bin/env node
// Wave A helper: fetches a page or PDF into _cache (never committed) and prints the passages around search words, the
// same text normalisation the dry run uses. Publishes nothing.
//   node research/2026-12/heat-insurance/wave-a/read.js <key> <url> [word ...]
"use strict";
const fs = require("fs"), path = require("path"), cp = require("child_process");
const OUT = path.join(__dirname, "_cache"); fs.mkdirSync(OUT, { recursive: true });
const [key, url, ...words] = process.argv.slice(2);
const f = path.join(OUT, key + ".raw");
if (!fs.existsSync(f) || fs.statSync(f).size < 500) {
  try { fs.writeFileSync(f, cp.execFileSync("curl", ["-sL", "-m", "90", "-A", "Mozilla/5.0 (CommonShadeResearch)", url], { maxBuffer: 1 << 27 })); }
  catch (e) { console.log("FETCH FAILED", url); process.exit(1); }
}
const buf = fs.readFileSync(f), pdf = buf.slice(0, 5).toString() === "%PDF-";
let t = pdf ? cp.execFileSync("pdftotext", ["-q", "-enc", "UTF-8", f, "-"], { maxBuffer: 1 << 27 }).toString("utf8") : buf.toString("utf8").replace(/<script[\s\S]*?<\/script>/gi, " ").replace(/<style[\s\S]*?<\/style>/gi, " ").replace(/<[^>]+>/g, " ");
t = t.replace(/&amp;/g, "&").replace(/&#8217;|&rsquo;|&#x2019;/g, "’").replace(/&quot;|&#8220;|&#8221;/g, '"').replace(/&nbsp;/g, " ").replace(/&[a-z#0-9]+;/gi, " ").replace(/\s+/g, " ");
fs.writeFileSync(path.join(OUT, key + ".txt"), t);
console.log(`${key}: ${pdf ? "PDF" : "HTML"} ${buf.length} bytes, ${t.length} chars of text`);
for (const w of words) {
  const re = new RegExp(w, "gi"); let m, n = 0;
  while ((m = re.exec(t)) && n < 4) { console.log(`  [${w}] …${t.slice(Math.max(0, m.index - 220), m.index + 260)}…`); n++; }
  if (!n) console.log(`  [${w}] not found`);
}
