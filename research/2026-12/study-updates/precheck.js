#!/usr/bin/env node
// Tests every term in claims.js against a local reading before staging: the Europe PMC record (or Crossref's abstract),
// or a text file read by hand (LOCAL). A pass here is not evidence; verify-sources.yml decides.
//   NODE_USE_ENV_PROXY=1 READ=<folder> node research/2026-12/study-updates/precheck.js
"use strict";
const fs = require("fs"), path = require("path"), T = require("./claims.js");
const READ = process.env.READ || ".", LOCAL = { "st-cri-dhaka": "cri.html.txt", "st-heat-governance": "gov.txt", "st-blindspots-2026-full": "../84b074a0/text.txt" };
const norm = s => String(s).replace(/\[\[[^\]]*\]\]\s*/g, "").replace(/<[^>]+>/g, " ").replace(/(\p{L})-\n(?=\p{Ll})/gu, "$1").replace(/\s+/g, " ").toLowerCase();
const j = async u => { try { const r = await fetch(u); return r.ok ? await r.json() : null; } catch (e) { return null; } };
(async () => { const need = T.termsBySource(); let bad = 0;
  await Promise.all(Object.keys(need).map(async id => { const s = T.source(id); let t = "", via = "";
    if (LOCAL[id]) { t = fs.readFileSync(path.join(READ, LOCAL[id]), "utf8"); via = "local"; }
    else { const d = s.url.replace("https://doi.org/", ""), e = await j(`https://www.ebi.ac.uk/europepmc/webservices/rest/search?query=DOI:%22${encodeURIComponent(d)}%22&resultType=core&format=json`), r = e && e.resultList.result[0]; if (r && r.abstractText) { t = r.title + " " + r.abstractText; via = "Europe PMC"; } else { const a = await j(`https://api.crossref.org/works/${d}`); t = a && a.message.abstract || ""; via = t ? "Crossref" : "no open abstract"; } }
    for (const x of need[id]) { const okk = norm(t).includes(norm(x)); if (!okk) bad++; if (!okk) console.log(`MISSING ${id} (${via}): ${x}`); } }));
  console.log(`${Object.values(need).flat().length} terms, ${bad} not found locally`); })();
