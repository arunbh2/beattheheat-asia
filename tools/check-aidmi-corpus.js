#!/usr/bin/env node
// Common Shade: AIDMI's Southasiadisasters.net heat issues, indexed by kg/harvest/ingest_aidmi_22_issues.py into
// data/static/aidmi_heat_corpus_kg.json and shown on /sources/#aidmi, /evidence-map/#aidmi, llms-full.txt and the
// partner API. Checks that the index stays under 100 KB, credits AIDMI and links aidmi.org on every record and quote,
// names no individual, quotes no figure, keeps keyword tags as MENTIONS with counts (never EVALUATES or STUDIES),
// lists only Common Shade pages that exist, and that every surface carries the same words from tools/aidmi-corpus-text.js.
"use strict";
const fs = require("fs"), path = require("path");
const ROOT = path.join(__dirname, ".."), read = p => fs.readFileSync(path.join(ROOT, p), "utf8");
const T = require("./aidmi-corpus-text.js");
let fails = 0; const ok = (c, m, fix) => { console.log(`  ${c ? "ok  " : "FAIL"} ${m}${c || !fix ? "" : `\n       fix: ${fix}`}`); if (!c) fails++; };
const RERUN = "edit kg/harvest/ingest_aidmi_22_issues.py (or kg/harvest/quote-review.json) and rerun it, then node tools/build-static.js";

const raw = read(T.FILE), D = JSON.parse(raw);
ok(Buffer.byteLength(raw) < 100 * 1024, `${T.FILE} is ${(Buffer.byteLength(raw) / 1024).toFixed(1)} KB (under 100 KB)`, RERUN);
ok(/All India Disaster Mitigation Institute \(AIDMI\)/.test(D._meta.attribution) && /not covered by that licence/.test(D._meta.index_license), "_meta credits AIDMI and keeps AIDMI's words outside the CC BY licence", RERUN);
const m = (D._meta.method || "").match(/at least (\d+) times/);
ok(m && m[1] === "3" && /at least three times/.test(T.LIMITS), "the recurrence threshold in the index (3) matches the words in LIMITS", "keep MIN_MENTIONS and LIMITS in tools/aidmi-corpus-text.js in step");

// names: bylines, initials, titles and the series' named editors never reach a summary or a quote
const PERSON = /\b[A-Z][a-z]+ [A-Z]\. [A-Z][a-z]+|\b(?:Dr|Mr|Ms|Mrs|Prof)\.? [A-Z]|\bBy [A-Z]|Co-?editor|\bBhatt\b|\bMihir\b|\*/;
for (const i of D.issues) {
  const where = i.id;
  ok(/^https:\/\/aidmi\.org\//.test(i.url) && (!i.pdf_url || /^https:\/\/aidmi\.org\/.+\.pdf$/.test(i.pdf_url)), `${where}: issue and PDF link to aidmi.org`, RERUN);
  ok(/^All India Disaster Mitigation Institute \(AIDMI\)/.test(i.credit), `${where}: carries AIDMI's credit`, RERUN);
  ok(!PERSON.test(i.summary || ""), `${where}: the description names no individual`, RERUN);
  ok(i.attributed_quotes.length >= 1 && i.attributed_quotes.every(q => !PERSON.test(q.text) && !/\d/.test(q.text) && q.pdf_page > 1 && q.credit === i.credit && /^https:\/\/aidmi\.org\//.test(q.source_url)),
    `${where}: ${i.attributed_quotes.length} quote(s), each credited, from inside the issue (page 2 on), with no figure and no name`, RERUN);
  ok(i.common_shade_pages.every(p => fs.existsSync(path.join(ROOT, p.replace(/^\/|\/$/g, ""), "index.html"))), `${where}: every related Common Shade page exists`, RERUN);
  ok(!i.date_in_pdf || i.date_in_pdf === i.date, `${where}: the month (${i.date}) matches the PDF's running header`, "correct the date in data/kg/aidmi_southasiadisasters_22_issues.json");
}
ok(D.edges.every(e => e.rel === "MENTIONS" && e.mentions >= 3), `edges: all ${D.edges.length} are MENTIONS with a count of at least 3 (no EVALUATES or STUDIES)`, RERUN);
ok(D.issues.every(i => i.interventions.every(k => T.INTERVENTIONS[k]) && i.groups.every(k => T.GROUPS[k])), "every tag has a plain-English label in tools/aidmi-corpus-text.js", "add the label to INTERVENTIONS or GROUPS");

// the surfaces say the same thing
const src = read("sources/index.html"), evm = read("evidence-map/index.html"), full = read("llms-full.txt"), llms = read("llms.txt");
const esc = s => String(s).replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;").replace(/"/g, "&quot;");
ok(src.includes('id="aidmi"') && D.issues.every(i => src.includes(esc(i.url))) && src.includes(esc(T.INTRO)), "/sources/#aidmi lists every issue with the shared introduction", "node tools/build-static.js");
ok(D.issues.every(i => i.attributed_quotes.slice(0, 1).every(q => src.includes(`<q>${esc(q.text)}</q>`))), "/sources/ shows each first quote inside <q>, as AIDMI's words", "node tools/build-static.js");
ok(evm.includes('id="aidmi"') && evm.includes('href="#aidmi"') && evm.includes(esc(T.LIMITS)) && evm.includes(`/${T.FILE}`), "/evidence-map/#aidmi has the section, its jump link, the limits and the data link", "node tools/build-static.js");
ok(full.includes(`## ${T.TITLE}`) && full.includes(T.LIMITS) && full.includes(T.RIGHTS) && D.issues.every(i => full.includes(i.url)), "llms-full.txt carries the same section, limits, rights and every issue link", "node tools/build-static.js");
ok(llms.includes(T.TITLE), "llms.txt lists the index", "node tools/build-static.js");
console.log(fails ? `\n${fails} check(s) failed` : "\naidmi-corpus: all checks passed");
process.exit(fails ? 1 : 0);
