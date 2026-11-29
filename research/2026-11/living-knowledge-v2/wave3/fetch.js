#!/usr/bin/env node
// Wave 3 helper: fetch a list of open-access PDFs or pages (name=url pairs), save them to OUT, and report size, type and
// whether text could be extracted (pdftotext for PDFs). Used to learn which hosts this session can read in full.
//   OUT=/scratch/dir node .../wave3/fetch.js name=url [name=url ...]
"use strict";
const fs = require("fs"), path = require("path"), cp = require("child_process");
const OUT = process.env.OUT || path.join(__dirname, "_cache"); fs.mkdirSync(OUT, { recursive: true });
for (const a of process.argv.slice(2)) {
  const i = a.indexOf("="), name = a.slice(0, i), url = a.slice(i + 1);
  const raw = path.join(OUT, name + ".raw");
  let code = "";
  try { code = cp.execFileSync("curl", ["-sL", "-m", "60", "-A", "Mozilla/5.0 (CommonShadeResearch)", "-o", raw, "-w", "%{http_code} %{content_type}", url], { encoding: "utf8" }); } catch (e) { code = "fail"; }
  let txt = "", kind = "";
  if (fs.existsSync(raw)) {
    const head = fs.readFileSync(raw).subarray(0, 5).toString();
    if (head === "%PDF-") { kind = "pdf"; try { txt = cp.execFileSync("pdftotext", ["-q", "-enc", "UTF-8", raw, "-"], { maxBuffer: 1 << 27 }).toString("utf8"); } catch (e) { txt = ""; } }
    else { kind = "html"; txt = fs.readFileSync(raw, "utf8").replace(/<script[\s\S]*?<\/script>/g, " ").replace(/<style[\s\S]*?<\/style>/g, " ").replace(/<[^>]+>/g, " "); }
    txt = txt.replace(/\s+/g, " ");
    fs.writeFileSync(path.join(OUT, name + ".txt"), txt);
  }
  console.log(`${name}\t${code}\t${kind}\t${txt.length} chars\t${txt.slice(0, 110)}`);
}
