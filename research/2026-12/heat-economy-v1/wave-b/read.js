// Wave B helper: fetch a source's Europe PMC full text (or any URL) into _cache/ and print sentences holding a pattern.
//   node read.js PMC123456 "pattern|other"      node read.js https://... "pattern"
"use strict";
const fs = require("fs"), path = require("path"), cp = require("child_process");
const [id, pat] = process.argv.slice(2), C = path.join(__dirname, "_cache"); fs.mkdirSync(C, { recursive: true });
const url = /^PMC/.test(id) ? `https://www.ebi.ac.uk/europepmc/webservices/rest/${id}/fullTextXML` : id;
const f = path.join(C, (id.replace(/[^A-Za-z0-9]/g, "_").slice(-60)) + (/\.pdf$/i.test(url) ? ".pdf" : ".txt"));
if (!fs.existsSync(f)) fs.writeFileSync(f, cp.execFileSync("curl", ["-sL", "-m", "90", "-A", "Mozilla/5.0", url], { maxBuffer: 1 << 27 }));
let t = /\.pdf$/.test(f) ? cp.execFileSync("pdftotext", ["-q", "-enc", "UTF-8", f, "-"], { maxBuffer: 1 << 27 }).toString() : fs.readFileSync(f, "utf8").replace(/<[^>]+>/g, " ");
t = t.replace(/&amp;/g, "&").replace(/&lt;/g, "<").replace(/&gt;/g, ">").replace(/&[a-z#0-9]+;/gi, " ").replace(/\s+/g, " ");
const title = (fs.readFileSync(f, "utf8").match(/<article-title>([\s\S]*?)<\/article-title>/) || [])[1];
console.log(`# ${id} ${title ? title.replace(/<[^>]+>/g, "") : ""} (${t.length} chars)`);
const lic = (fs.readFileSync(f, "utf8").match(/<license[^>]*xlink:href="([^"]+)"/) || [])[1]; if (lic) console.log("licence:", lic);
const sents = t.split(/(?<=[.!?])\s+(?=[A-Z(])/);
const re = new RegExp(pat || ".", "i"); let n = 0;
for (const s of sents) if (re.test(s) && s.length < 700) { console.log(" -", s.trim()); if (++n > 25) break; }
