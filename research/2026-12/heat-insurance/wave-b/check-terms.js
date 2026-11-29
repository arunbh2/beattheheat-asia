#!/usr/bin/env node
// Wave B helper: a dry run of what verify-sources.yml will check. Fetches each staged source's url (cached in _cache/),
// normalises the text as earlier dry runs did (tags to spaces, entities, lower case, whitespace collapsed; PDFs through
// pdftotext) and confirms every `expect` term is present. Publishes nothing.
//   node research/2026-12/heat-insurance/wave-b/check-terms.js
"use strict";
const fs = require("fs"), path = require("path"), cp = require("child_process");
const OUT = process.env.OUT || path.join(__dirname, "_cache"); fs.mkdirSync(OUT, { recursive: true });
const S = JSON.parse(fs.readFileSync(path.join(__dirname, "..", "..", "..", "..", "data", "inbox", "2026-12-heat-insurance-wave-b", "sources.json"), "utf8"));
const norm = s => s.toLowerCase().replace(/[’‘]/g, "'").replace(/[“”]/g, '"').replace(/[‐‑]/g, "-").replace(/\s+/g, " ");
let bad = 0;
for (const s of S) {
  const f = path.join(OUT, s.id + ".raw");
  if (!fs.existsSync(f)) fs.writeFileSync(f, cp.execFileSync("curl", ["-sL", "-m", "90", "-A", "Mozilla/5.0", s.url], { maxBuffer: 1 << 27 }));
  const buf = fs.readFileSync(f), pdf = buf.slice(0, 5).toString() === "%PDF-";
  let t = pdf ? cp.execFileSync("pdftotext", ["-q", "-enc", "UTF-8", f, "-"], { maxBuffer: 1 << 27 }).toString("utf8") : buf.toString("utf8").replace(/<[^>]+>/g, " ");
  t = norm(t.replace(/&amp;/g, "&").replace(/&#8217;|&rsquo;|&#x2019;/g, "’").replace(/&quot;|&#8220;|&#8221;/g, '"').replace(/&deg;|&#176;/g, "°").replace(/&[a-z#0-9]+;/gi, " "));
  const miss = s.expect.filter(e => !t.includes(norm(e)));
  console.log(`${miss.length ? "MISSING" : "ok     "} ${s.id} (${s.expect.length} terms)${miss.length ? "\n   - " + miss.join("\n   - ") : ""}`);
  bad += miss.length;
}
process.exit(bad ? 1 : 0);
