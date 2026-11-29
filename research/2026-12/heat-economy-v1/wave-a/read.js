#!/usr/bin/env node
// Wave A helper: fetch a PMC article's full text from Europe PMC (fullTextXML), cache it, and print the sentences that hold
// any of the given words, so claims are written from the source's own wording.
//   node read.js PMC123 "word1|word2" [max]
"use strict";
const fs = require("fs"), path = require("path"), cp = require("child_process");
const [id, pat = "wage|income|earn|productiv|loss", max = "40"] = process.argv.slice(2);
const C = process.env.OUT || path.join(__dirname, "_cache"); fs.mkdirSync(C, { recursive: true });
const f = path.join(C, id + ".xml");
if (!fs.existsSync(f)) fs.writeFileSync(f, cp.execFileSync("curl", ["-sL", "-m", "90", `https://www.ebi.ac.uk/europepmc/webservices/rest/${id}/fullTextXML`], { maxBuffer: 1 << 27 }));
const x = fs.readFileSync(f, "utf8");
const title = (x.match(/<article-title[^>]*>([\s\S]*?)<\/article-title>/) || [])[1] || "";
const lic = (x.match(/<license[^>]*xlink:href="([^"]+)"/) || x.match(/<license-p>([\s\S]{0,160})/) || [])[1] || "not stated";
const t = x.replace(/<[^>]+>/g, " ").replace(/&amp;/g, "&").replace(/&lt;/g, "<").replace(/&gt;/g, ">").replace(/&[a-z#0-9]+;/gi, " ").replace(/\s+/g, " ");
console.log(`# ${id} | ${title.replace(/<[^>]+>/g, "").slice(0, 160)} | licence: ${String(lic).replace(/<[^>]+>/g, "").slice(0, 100)} | ${t.length} chars`);
const re = new RegExp(pat, "i"); let n = 0;
for (const s of t.split(/(?<=[.;])\s+(?=[A-Z(])/)) { if (re.test(s) && s.length < 600) { console.log(" -", s.trim()); if (++n >= +max) break; } }
