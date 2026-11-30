#!/usr/bin/env node
// Fetches each record's page the way tools/verify-inbox.js does and reports which expected terms are missing, so the
// staged terms match the page before the GitHub check runs. Writes nothing to the repository.
"use strict";
const R = require("./records-src.js"), only = process.argv[2] ? new Set(process.argv[2].split(",")) : null;
const UA = "Mozilla/5.0 (compatible; CommonShadeBot/1.0; +https://beattheheat.asia/)";
const text = h => h.replace(/<(script|style|noscript)[\s\S]*?<\/\1>/gi, " ").replace(/<[^>]+>/g, " ").replace(/&amp;/g, "&").replace(/&#8217;|&rsquo;|&#x2019;/g, "’").replace(/&#8216;|&lsquo;/g, "‘").replace(/&quot;|&#8220;|&#8221;|&ldquo;|&rdquo;/g, '"').replace(/&[a-z#0-9]+;/gi, " ").replace(/\s+/g, " ").trim();
const norm = s => s.toLowerCase().replace(/[’‘]/g, "'").replace(/[“”]/g, '"').replace(/\s+/g, " ");
(async () => {
  console.log(R.length, "records");
  const rows = R.filter(r => !only || only.has(r[0]));
  let bad = 0;
  await Promise.all(rows.map(async r => {
    let st = 0, body = "";
    try { const ctl = new AbortController(); setTimeout(() => ctl.abort(), 30000); const x = await fetch(r[3], { redirect: "follow", signal: ctl.signal, headers: { "User-Agent": UA, Accept: "text/html,*/*" } }); st = x.status; body = await x.text(); } catch (e) { st = "ERR " + e.message.slice(0, 40); }
    const t = norm(text(body) + " " + body.slice(0, 0)), miss = r[12].filter(e => !t.includes(norm(e)));
    if (st !== 200 || miss.length) { bad++; console.log(`✗ ${r[0]} [${st}] ${r[3]} missing: ${miss.join(" | ")}`); }
  }));
  console.log(`${rows.length - bad} of ${rows.length} pages hold every term`);
})();
