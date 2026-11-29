#!/usr/bin/env node
// Wave 5 helper: fetch Europe PMC fullTextXML for each PMC id, strip tags, save plain text to a folder (default: the
// session scratchpad given as OUT), and print sentences matching a pattern.
//   OUT=/path node .../wave2/read.js PMC123,PMC456 'regex'
"use strict";
const fs = require("fs"), path = require("path"), cp = require("child_process");
const OUT = process.env.OUT || path.join(__dirname, "_text");
fs.mkdirSync(OUT, { recursive: true });
const [ids, pat] = [process.argv[2].split(","), new RegExp(process.argv[3] || "heat", "i")];
for (const id of ids) {
  const f = path.join(OUT, id + ".txt");
  if (!fs.existsSync(f)) {
    const x = cp.execFileSync("curl", ["-s", "-m", "60", `https://www.ebi.ac.uk/europepmc/webservices/rest/${id}/fullTextXML`], { encoding: "utf8", maxBuffer: 1 << 27 });
    const lic = (x.match(/<license[^>]*xlink:href="([^"]+)"/) || x.match(/<license-p>([\s\S]{0,200})/) || [])[1] || "";
    const t = x.replace(/<ref-list[\s\S]*<\/ref-list>/, "").replace(/<[^>]+>/g, " ").replace(/&amp;/g, "&").replace(/&lt;/g, "<").replace(/&gt;/g, ">").replace(/[ \t\n]+/g, " ");
    fs.writeFileSync(f, "LICENCE: " + lic + "\n" + t);
  }
  const t = fs.readFileSync(f, "utf8");
  console.log(`\n===== ${id} (${t.length} chars) ${t.slice(0, 140)}`);
  t.split(/(?<=[.;?!])\s+/).filter(s => pat.test(s)).slice(0, 40).forEach(s => console.log(" * " + s.slice(0, 400)));
}
