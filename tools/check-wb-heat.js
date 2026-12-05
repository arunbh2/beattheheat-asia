#!/usr/bin/env node
// Common Shade: the two pages read from the World Bank's 2026 urban heat reports (/a-livable-future/ and
// /heat-risk-assessment/, built by tools/build-wb-heat.js from tools/wb-heat-text.js). Checks that a line shows only when
// the terms it rests on were found by verify-sources.yml (batch 2026-12-wb-heat), that a study is listed only once its
// source passed, that every Common Shade link on both pages resolves, that the pages and llms-full.txt carry the same
// words, that both are in the menu, and, on fixtures, that the per-term gate refuses a missing term and an unopened page.
"use strict";
const fs = require("fs"), path = require("path");
const ROOT = path.join(__dirname, ".."), read = p => fs.readFileSync(path.join(ROOT, p), "utf8");
const T = require("./wb-heat-text.js"), G = require("./source-gate.js");
let fails = 0; const ok = (c, m, fix) => { console.log(`  ${c ? "ok  " : "FAIL"} ${m}${c || !fix ? "" : `\n       fix: ${fix}`}`); if (!c) fails++; };
const BUILD = "node tools/build-static.js";

// the gate itself, on fixtures
ok(!G.found("wb-lf", ["a term no report holds 0xC0FFEE"]), "the gate refuses a term that was not found", "keep found() in tools/source-gate.js requiring every term");
ok(!G.found("no-such-source", ["31 million full-time jobs"]), "the gate refuses a source that is not staged");
ok(!G.found("wb-lf", []), "the gate refuses a claim that names no term");

// the staged batch holds every source the pages may cite
const staged = JSON.parse(read("data/inbox/2026-12-wb-heat/sources.json")).map(s => s.id);
ok(["wb-lf", "wb-tn"].every(id => staged.includes(id)), "both reports are staged in data/inbox/2026-12-wb-heat/", "node research/2026-12/wb-heat/stage.js");
const missing = T.STUDIES.map(s => s[0]).filter(id => !staged.includes(id));
ok(!missing.length, `every study listed in tools/wb-heat-text.js is staged${missing.length ? ` (missing: ${missing.join(", ")})` : ""}`, "add it to research/2026-12/wb-heat/stage.js and run the source check");

// each page shows exactly the lines that passed
const lf = read("a-livable-future/index.html"), tn = read("heat-risk-assessment/index.html");
const txt = h => h.replace(/<[^>]+>/g, " ").replace(/&amp;/g, "&").replace(/&#39;|&rsquo;/g, "'").replace(/&quot;/g, '"').replace(/\s+/g, " ");
const LFt = txt(lf), TNt = txt(tn), LFi = txt(lf.replace(/<\/?(b|i|q)>/g, ""));   // inline tags dropped, so "<b>works</b>," reads "works,"
for (const f of T.FINDINGS) ok(T.ok(f) === LFt.includes(f.label), `finding "${f.fig}" ${T.ok(f) ? "shows (its terms were found)" : "is held back (terms not found)"}`, BUILD);
for (const c of [...T.DONE, ...T.SCHEMES]) { const s = T.strip(c.text).slice(0, 60); ok(T.ok(c) === LFi.includes(s), `"${s}..." ${T.ok(c) ? "shows" : "is held back"}`, BUILD); }
for (const q of T.QUESTIONS) ok(T.ok(q) === TNt.includes(q.q), `question "${q.q.slice(0, 50)}..." ${T.ok(q) ? "shows" : "is held back"}`, BUILD);
const listed = T.STUDIES.filter(([id]) => G.passed(id)), unlisted = T.STUDIES.filter(([id]) => !G.passed(id));
ok(listed.every(([id]) => lf.includes(G.get(id).url)) && unlisted.every(([id]) => !lf.includes(G.get(id).url)),
  `${listed.length} studies listed (source passed); ${unlisted.length} held back until their source passes`, BUILD);

// every Common Shade link on both pages resolves
const links = [...(lf + tn).matchAll(/href="(\/[^"#?]*)/g)].map(m => m[1]).filter(u => !/\.(css|js|json|xml|png|jpg|svg|txt|md|csv)$/.test(u));
const broken = [...new Set(links)].filter(u => !fs.existsSync(path.join(ROOT, u.replace(/^\//, ""), "index.html")) && !fs.existsSync(path.join(ROOT, u.replace(/^\//, ""))));
ok(!broken.length, `every Common Shade link on both pages resolves${broken.length ? ` (broken: ${broken.join(", ")})` : ""}`, "fix the link in tools/wb-heat-text.js");
ok(/wb-heat\.css\?v=\d+/.test(lf) && /wb-heat\.css\?v=\d+/.test(tn) && fs.existsSync(path.join(ROOT, "a-livable-future/wb-heat.css")), "both pages link their stylesheet with the cache version", BUILD);

// the same words in llms-full.txt and llms.txt, and both pages in the menu
const full = read("llms-full.txt"), llms = read("llms.txt"), nav = read("data/site/nav.json");
ok(full.includes(`## ${T.LF.title}`) && full.includes(`## ${T.TN.title}`) && full.includes(T.LF.lede) && full.includes(T.TN_LIMIT), "llms-full.txt carries both pages from the shared words", BUILD);
const firstF = T.FINDINGS.find(T.ok); ok(!firstF || full.includes(`${firstF.fig} ${firstF.label}.`), "a finding on the page reads the same in llms-full.txt", BUILD);
ok(llms.includes(T.LF.title) && llms.includes(T.TN.title), "llms.txt lists both pages", BUILD);
ok(nav.includes('"/a-livable-future/"') && nav.includes('"/heat-risk-assessment/"'), "both pages are in the menu (data/site/nav.json)", "add them to data/site/nav.json");

// voice: the pages never say a reader "should" or "must" in the site's own words (quotes aside)
const own = s => s.replace(/<q>[\s\S]*?<\/q>/g, "");
ok(!/\b(should|must)\b/i.test(txt(own(lf + tn))) && !/—/.test(lf + tn), "no \"should\", \"must\" or em dash in the pages' own words", "reword in tools/wb-heat-text.js");

const held = T.heldBack();
console.log(`  note ${held.length} line(s) held back until verify-sources.yml finds their terms`);
console.log(fails ? `\n${fails} problem(s) in the World Bank heat pages` : "\nWorld Bank heat pages: ok");
process.exit(fails ? 1 : 0);
