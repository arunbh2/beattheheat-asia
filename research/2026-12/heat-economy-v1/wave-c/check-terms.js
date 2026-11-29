#!/usr/bin/env node
// Heat economy wave C: a dry run of what verify-sources.yml will check. Fetches each source's url and confirms every
// `expect` term is present, with the normalisation of tools/verify-inbox.js (tags to spaces, entities decoded, lower
// case, whitespace collapsed). Publishes nothing.   OUT=/scratch node research/2026-12/heat-economy-v1/wave-c/check-terms.js
"use strict";
const fs = require("fs"), path = require("path"), cp = require("child_process");
const OUT = process.env.OUT || path.join(__dirname, "_cache"); fs.mkdirSync(OUT, { recursive: true });
const S = require("./sources.js");
const dec = s => s.replace(/&nbsp;|&#160;/g, " ").replace(/&amp;/g, "&").replace(/&#8217;|&rsquo;|&#x2019;/g, "’").replace(/&#8216;|&lsquo;/g, "‘").replace(/&quot;|&#8220;|&#8221;|&ldquo;|&rdquo;/g, '"').replace(/&[a-z#0-9]+;/gi, " "); // exactly as tools/verify-inbox.js
const norm = s => s.toLowerCase().replace(/[’‘]/g, "'").replace(/[“”]/g, '"').replace(/\s+/g, " ");
let bad = 0;
for (const s of S) {
  const f = path.join(OUT, (s.url.match(/PMC\d+/) || [s.id])[0] + ".xml");
  if (!fs.existsSync(f)) fs.writeFileSync(f, cp.execFileSync("curl", ["-sL", "-m", "90", s.url], { maxBuffer: 1 << 27 }));
  const t = norm(dec(fs.readFileSync(f, "utf8").replace(/<[^>]+>/g, " ")));
  const miss = s.expect.filter(e => !t.includes(norm(e)));
  console.log(`${miss.length ? "MISSING" : "ok     "} ${s.id} (${s.expect.length} terms)${miss.length ? "\n   - " + miss.join("\n   - ") : ""}`);
  bad += miss.length;
}
process.exit(bad ? 1 : 0);
