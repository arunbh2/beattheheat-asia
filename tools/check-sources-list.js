#!/usr/bin/env node
"use strict";
// Common Shade: /sources/ lists every link the pages it reads carry. Fails when a built page names a source the list lacks,
// which happens when tools/build-sources.js runs before a later block is written onto that page. Run: node tools/check-sources-list.js
//   fix: in tools/build-static.js keep require("./build-sources.js") after the last block that writes onto a country or city page
const fs = require("fs"), path = require("path"), ROOT = path.join(__dirname, ".."), R = f => fs.readFileSync(path.join(ROOT, f), "utf8");
const pages = [...R("tools/build-sources.js").match(/const PAGES_HTML = \{([\s\S]*?)\};/)[1].matchAll(/"([^"]+\.html)":/g)].map(m => m[1]);
const same = u => { let s = u.replace(/&amp;/g, "&").replace(/#.*$/, "").replace(/^https?:\/\/(www\.)?/i, "").replace(/\/$/, ""); try { s = decodeURIComponent(s); } catch (e) { /* kept as written */ } return s.toLowerCase(); };
const links = s => [...s.replace(/<!--csn-->[\s\S]*?<!--\/csn-->/g, "").matchAll(/<a [^>]*href="(https?:\/\/[^"]+)"/g)].map(m => m[1]);
const listed = new Set(links(R("sources/index.html")).map(same)), own = require("./site-origin.js"), miss = [];
let n = 0;
for (const f of pages) { if (!fs.existsSync(path.join(ROOT, f))) continue; for (const u of new Set(links(R(f)))) { if (own.OWN.some(h => same(u).startsWith(h)) || /^https:\/\/creativecommons\.org\/licenses\//.test(u)) continue;   // a licence is not a source
    n++; if (!listed.has(same(u))) miss.push(`${f}: ${u}`); } }
if (pages.length < 15 || n < 500) { console.error(`sources list check FAILED: only ${n} links on ${pages.length} pages were read`); process.exit(1); }
if (miss.length) { console.error(`sources list check FAILED: ${miss.length} links are not on /sources/ (rebuild; if it stays, see the note at the top of this check)\n  ` + miss.slice(0, 15).join("\n  ")); process.exit(1); }
console.log(`sources list check passed: ${n} links on ${pages.length} pages are all on /sources/`);
