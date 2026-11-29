#!/usr/bin/env node
// Wave B helper: a dry run of what verify-sources.yml will check. Fetches each staged source's url
// (data/inbox/2026-12-heat-economy-wave-b/sources.json) and confirms every `expect` term is present after the same
// normalisation as tools/verify-inbox.js (tags to spaces, entities, lower case, whitespace collapsed). Publishes nothing.
"use strict";
const fs = require("fs"), path = require("path"), cp = require("child_process");
const ROOT = path.join(__dirname, "..", "..", "..", ".."), C = path.join(__dirname, "_cache"); fs.mkdirSync(C, { recursive: true });
const S = JSON.parse(fs.readFileSync(path.join(ROOT, "data", "inbox", "2026-12-heat-economy-wave-b", "sources.json"), "utf8"));
const norm = s => s.toLowerCase().replace(/[’‘]/g, "'").replace(/[“”]/g, '"').replace(/\s+/g, " ");
let bad = 0;
for (const s of S) {
  const f = path.join(C, (s.pmcid || s.id) + ".txt");
  if (!fs.existsSync(f)) fs.writeFileSync(f, cp.execFileSync("curl", ["-sL", "-m", "90", s.url], { maxBuffer: 1 << 27 }));
  const t = norm(fs.readFileSync(f, "utf8").replace(/<[^>]+>/g, " ").replace(/&amp;/g, "&").replace(/&#8217;|&rsquo;|&#x2019;/g, "’").replace(/&quot;|&#8220;|&#8221;/g, '"').replace(/&[a-z#0-9]+;/gi, " "));
  const miss = s.expect.filter(e => !t.includes(norm(e)));
  console.log(`${miss.length ? "MISSING" : "ok     "} ${s.id} (${s.expect.length} terms)${miss.length ? "\n   - " + miss.join("\n   - ") : ""}`);
  bad += miss.length;
}
process.exit(bad ? 1 : 0);
