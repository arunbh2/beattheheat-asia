#!/usr/bin/env node
// Wave D helper: a dry run of what verify-sources.yml will check. Fetches each staged source's url, detects a PDF by its
// first bytes (pdftotext), strips tags and entities, normalises the text and confirms every expect term is present.
// Publishes nothing.   OUT=/scratch/dir node research/2026-12/heat-economy-v1/wave-d/check-terms.js
"use strict";
const fs = require("fs"), path = require("path"), cp = require("child_process");
const OUT = process.env.OUT || path.join(__dirname, "_cache"); fs.mkdirSync(OUT, { recursive: true });
const S = JSON.parse(fs.readFileSync(path.join(__dirname, "..", "..", "..", "..", "data", "inbox", "2026-12-heat-economy-wave-d", "sources.json"), "utf8"));
const norm = s => s.toLowerCase().replace(/[’‘]/g, "'").replace(/[“”]/g, '"').replace(/[‐‑]/g, "-").replace(/\s+/g, " ");
let bad = 0;
for (const s of S) {
  const f = path.join(OUT, s.id + ".bin");
  if (!fs.existsSync(f)) fs.writeFileSync(f, cp.execFileSync("curl", ["-sL", "-m", "90", "-A", "Mozilla/5.0", s.url], { maxBuffer: 1 << 27 }));
  const isPdf = fs.readFileSync(f).subarray(0, 5).toString() === "%PDF-";
  let t = isPdf ? cp.execFileSync("pdftotext", ["-q", "-enc", "UTF-8", f, "-"], { maxBuffer: 1 << 27 }).toString("utf8") : fs.readFileSync(f, "utf8").replace(/<[^>]+>/g, " ");
  t = norm(t.replace(/&amp;/g, "&").replace(/&#8217;|&rsquo;|&#x2019;/g, "’").replace(/&quot;|&#8220;|&#8221;/g, '"').replace(/&[a-z#0-9]+;/gi, " "));
  const miss = s.expect.filter(e => !t.includes(norm(e)));
  console.log(`${miss.length ? "MISSING" : "ok     "} ${s.id} (${s.expect.length} terms${isPdf ? ", PDF" : ""})${miss.length ? "\n   - " + miss.join("\n   - ") : ""}`);
  bad += miss.length;
}
process.exit(bad ? 1 : 0);
