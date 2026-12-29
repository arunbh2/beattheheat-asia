#!/usr/bin/env node
// Tests every term in claims.js against the page or file as it reads today, with the source check's own reader, before
// staging. A pass here is not evidence; verify-sources.yml decides.
//   NODE_USE_ENV_PROXY=1 CHROME_BIN=/opt/pw-browsers/chromium node research/2026-12/urban-heat-originals/precheck.js [id,id]
"use strict";
const path = require("path"), T = require("./claims.js"), V = require(path.join(__dirname, "..", "..", "..", "tools", "source-read.js"));
(async () => { const need = T.termsBySource(), only = (process.argv[2] || "").split(",").filter(Boolean); let bad = 0;
  const ids = Object.keys(need).filter(i => !only.length || only.includes(i));
  await Promise.all([0, 1, 2, 3].map(async () => { for (let id; (id = ids.shift());) { const s = T.source(id), p = await V.get(s.check || s.url, 60000); let b = p.ok ? V.text(p.body) : "";
    if (s.render) b += " " + V.text(V.rendered(s.url)); const e = await V.europePmc(s.url).catch(() => ""); if (e) b += " " + e;
    for (const t of need[id]) if (!V.norm(b).includes(V.norm(t))) { bad++; console.log(`MISSING ${id} (${p.status}, ${b.length}): ${t}`); } } }));
  console.log(`${bad} terms not found today`); })();
