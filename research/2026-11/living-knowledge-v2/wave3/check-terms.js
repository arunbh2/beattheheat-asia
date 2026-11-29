#!/usr/bin/env node
// Wave 3 helper: before staging, fetch each wave 3 source's check_url and confirm every `expect` term is present, using the
// same normalisation as tools/verify-inbox.js (tags to spaces, entities, lower case, whitespace collapsed; PDFs through
// pdftotext). A dry run of what verify-sources.yml will check on GitHub; it publishes nothing.
//   OUT=/scratch/dir node .../wave2/check-terms.js
"use strict";
const fs = require("fs"), path = require("path"), cp = require("child_process");
const OUT = process.env.OUT || path.join(__dirname, "_cache"); fs.mkdirSync(OUT, { recursive: true });
const S = require("../../living-knowledge/sources-wave3.js");
const norm = s => s.toLowerCase().replace(/[’‘]/g, "'").replace(/[“”]/g, '"').replace(/\s+/g, " ");
let bad = 0;
for (const s of S) {
  // a PDF is recognised by its first bytes and fetched with the user agent tools/verify-inbox.js sends, as the checker does
  const f = path.join(OUT, s.id + ".raw");
  if (!fs.existsSync(f)) fs.writeFileSync(f, cp.execFileSync("curl", ["-sL", "-m", "90", "-A", "Mozilla/5.0 (X11; Linux x86_64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/128.0 Safari/537.36", s.check_url], { maxBuffer: 1 << 27 }));
  const isPdf = fs.readFileSync(f).subarray(0, 5).toString() === "%PDF-";
  let t = isPdf ?cp.execFileSync("pdftotext", ["-q", "-enc", "UTF-8", f, "-"], { maxBuffer: 1 << 27 }).toString("utf8") : fs.readFileSync(f, "utf8").replace(/<[^>]+>/g, " ");
  t = norm(t.replace(/&amp;/g, "&").replace(/&#8217;|&rsquo;|&#x2019;/g, "’").replace(/&quot;|&#8220;|&#8221;/g, '"').replace(/&[a-z#0-9]+;/gi, " "));
  const miss = s.expect.filter(e => !t.includes(norm(e)));
  console.log(`${miss.length ? "MISSING" : "ok     "} ${s.id} (${s.expect.length} terms)${miss.length ? "\n   - " + miss.join("\n   - ") : ""}`);
  bad += miss.length;
}
process.exit(bad ? 1 : 0);
