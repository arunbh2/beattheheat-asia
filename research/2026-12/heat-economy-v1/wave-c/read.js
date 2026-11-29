#!/usr/bin/env node
// Heat economy wave C: fetch Europe PMC full text for candidate sources and print sentences that match a pattern, so
// claims can be written from the source's own words. Cache in $OUT (default: a _cache folder beside this file, ignored).
//   OUT=/scratch node read.js PMC123,PMC456 "pattern"
"use strict";
const fs = require("fs"), path = require("path"), cp = require("child_process");
const OUT = process.env.OUT || path.join(__dirname, "_cache"); fs.mkdirSync(OUT, { recursive: true });
const [ids, pat] = process.argv.slice(2), re = new RegExp(pat || ".", "i");
const text = id => { const f = path.join(OUT, id + ".xml"); if (!fs.existsSync(f)) fs.writeFileSync(f, cp.execFileSync("curl", ["-sL", "-m", "90", `https://www.ebi.ac.uk/europepmc/webservices/rest/${id}/fullTextXML`], { maxBuffer: 1 << 27 }));
  const x = fs.readFileSync(f, "utf8"); return { x, t: x.replace(/<[^>]+>/g, " ").replace(/&amp;/g, "&").replace(/&lt;/g, "<").replace(/&gt;/g, ">").replace(/&#[0-9]+;|&[a-z]+;/gi, " ").replace(/\s+/g, " ") }; };
for (const id of ids.split(",")) {
  const { x, t } = text(id), title = (x.match(/<article-title>([\s\S]*?)<\/article-title>/) || [])[1] || "(no title)", lic = (x.match(/license-type="([^"]+)"|xlink:href="(https?:\/\/creativecommons[^"]+)"/) || []).slice(1).find(Boolean) || "not stated";
  const doi = (x.match(/pub-id-type="doi">([^<]+)/) || [])[1] || "", year = (x.match(/<pub-date[^>]*>[\s\S]*?<year>(\d{4})/) || [])[1] || "", jn = (x.match(/<journal-title>([^<]+)/) || [])[1] || "";
  console.log(`\n=== ${id} | ${title.replace(/<[^>]+>/g, "").slice(0, 140)} | ${jn} ${year} | doi ${doi} | licence ${lic} | ${t.length} chars`);
  t.split(/(?<=[.!?])\s+(?=[A-Z])/).filter(s => re.test(s) && s.length < 600).slice(0, 14).forEach(s => console.log("  - " + s.trim()));
}
