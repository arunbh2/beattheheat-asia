#!/usr/bin/env node
// Common Shade: reads candidate pages for briefs/heat-organisations-wave-2-prompt.md into plain text (named user agent),
// for choosing terms. Writes to the directory given as the first argument (outside the repository); PDFs are saved as
// files for pdftotext. Leads only.
//   NODE_USE_ENV_PROXY=1 node research/2026-12/heat-orgs-2/read.js <outdir> <url> [<url> ...]
"use strict";
const fs = require("fs"), path = require("path");
const UA = "CommonShade-research/1.0 (non-commercial heat evidence site)";
const [out, ...urls] = process.argv.slice(2);
fs.mkdirSync(out, { recursive: true });
const name = u => u.replace(/^https?:\/\//, "").replace(/[^a-z0-9]+/gi, "_").slice(0, 120);
const text = h => h.replace(/<(script|style|noscript|svg)[\s\S]*?<\/\1>/gi, " ").replace(/<[^>]+>/g, " ").replace(/&nbsp;/g, " ").replace(/&amp;/g, "&").replace(/&#8217;|&rsquo;/g, "'").replace(/&#8220;|&#8221;|&ldquo;|&rdquo;/g, '"').replace(/&#8211;|&ndash;/g, "-").replace(/&#8212;|&mdash;/g, "-").replace(/&#\d+;/g, " ").replace(/\s+/g, " ").trim();
(async () => { for (const u of urls) { try {
  const r = await fetch(u, { headers: { "user-agent": UA }, signal: AbortSignal.timeout(60000) });
  const ct = r.headers.get("content-type") || ""; const b = Buffer.from(await r.arrayBuffer());
  if (/pdf/.test(ct) || /\.pdf($|\?)/i.test(u)) { fs.writeFileSync(path.join(out, name(u) + ".pdf"), b); console.log(r.status, "pdf", b.length, u); }
  else { const t = text(b.toString("utf8")); fs.writeFileSync(path.join(out, name(u) + ".txt"), t); console.log(r.status, t.length, u); }
} catch (e) { console.log("ERR", e.message, u); } } })();
