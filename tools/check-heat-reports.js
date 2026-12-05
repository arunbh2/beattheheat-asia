#!/usr/bin/env node
// Common Shade: the two pages read from reports the owner shared on 5 December 2026 (/heat-health-risks/ from The
// Lancet's 2021 review, /cooling-investment-india/ from the World Bank's 2022 cooling report; built by
// tools/build-heat-reports.js from tools/heat-reports-text.js) and the GFDRR Signals record. Checks that a line shows
// only when the terms it rests on were found by verify-sources.yml (batch 2026-12-heat-reports), that every reference
// the reports print is listed with its own check and linked only once its source passed, that every Common Shade link
// resolves, that the pages and llms-full.txt carry the same words, that both are in the menu, and the voice.
"use strict";
const fs = require("fs"), path = require("path");
const ROOT = path.join(__dirname, ".."), read = p => fs.readFileSync(path.join(ROOT, p), "utf8");
const T = require("./heat-reports-text.js"), G = require("./source-gate.js");
let fails = 0; const ok = (c, m, fix) => { console.log(`  ${c ? "ok  " : "FAIL"} ${m}${c || !fix ? "" : `\n       fix: ${fix}`}`); if (!c) fails++; };
const BUILD = "node tools/build-static.js";

// the gate on fixtures: a missing term, an unstaged source, an empty claim
ok(!T.ok({ text: "", terms: ["a term no report holds 0xC0FFEE"], src: ["hr-lancet"] }), "a line whose term was not found is held back", "keep ok() in tools/heat-reports-text.js going through G.found");
ok(!T.ok({ text: "", terms: ["447 million workers"], src: ["no-such-source"] }), "a line citing a source that is not staged is held back");
ok(!T.ok({ text: "", terms: [], src: ["hr-lancet"] }), "a line that names no term is held back");

// the staged batch holds both reports and every reference
const staged = new Set(JSON.parse(read("data/inbox/2026-12-heat-reports/sources.json")).map(s => s.id));
ok(["hr-lancet", "hr-lancet-full", "hr-cooling", "hr-cooling-pr", "hr-gfdrr"].every(id => staged.has(id)), "the reports are staged in data/inbox/2026-12-heat-reports/", "node research/2026-12/heat-reports/stage.js");
const unstaged = ["lancet", "cooling"].flatMap(w => T.references(w)).filter(r => r.status === "not staged");
ok(!unstaged.length, `every printed reference is staged here or in an earlier batch${unstaged.length ? ` (not: ${unstaged.slice(0, 5).map(r => r.id).join(", ")})` : ""}`, "node research/2026-12/heat-reports/stage.js");

// each page shows exactly the lines that passed
const txt = h => h.replace(/<[^>]+>/g, " ").replace(/&amp;/g, "&").replace(/&#39;|&rsquo;/g, "'").replace(/&quot;/g, '"').replace(/\s+/g, " ");
const lanH = read(`${T.LAN.slug}/index.html`), coolH = read(`${T.COOL.slug}/index.html`), econH = read(`${T.ECON.slug}/index.html`), lan = txt(lanH), cool = txt(coolH), econ = txt(econH);
const mis = (list, t) => list.filter(c => T.ok(c) !== t.includes(c.text.slice(0, 70)));
const m1 = mis(T.ALL_LAN(), lan), m2 = mis(T.ALL_COOL().filter(c => c.text), cool);
ok(!m1.length, `/${T.LAN.slug}/ shows exactly the lines whose terms were found (${T.gate(T.ALL_LAN()).shown.length} shown)${m1.length ? `; wrong: ${m1[0].text.slice(0, 50)}` : ""}`, BUILD);
ok(!m2.length, `/${T.COOL.slug}/ shows exactly the lines whose terms were found (${T.gate(T.ALL_COOL()).shown.length} shown)${m2.length ? `; wrong: ${m2[0].text.slice(0, 50)}` : ""}`, BUILD);

const m3 = mis(T.ALL_ECON(), econ);
ok(!m3.length, `/${T.ECON.slug}/ shows exactly the lines whose terms were found (${T.gate(T.ALL_ECON()).shown.length} shown)${m3.length ? `; wrong: ${m3[0].text.slice(0, 50)}` : ""}`, BUILD);
const escH = read(`${T.ESC.slug}/index.html`), escT = txt(escH), m4 = mis(T.ALL_ESC(), escT);
ok(!m4.length, `/${T.ESC.slug}/ shows exactly the lines whose terms were found (${T.gate(T.ALL_ESC()).shown.length} shown)${m4.length ? `; wrong: ${m4[0].text.slice(0, 50)}` : ""}`, BUILD);
ok(!!G.get("esc-report") && T.references("escap").every(r => r.status !== "not staged"), "the ESCAP report and every bibliography entry are staged (here or in an earlier batch)", "node research/2026-12/escap-heat/parse.js && node research/2026-12/escap-heat/stage.js");
const hub = read("paying-when-heat-strikes/insurance/index.html");
ok(T.ok(T.ECON_INS[1]) === hub.includes(`id="wef-2025"`), "the insurance hub points to the reading exactly when its line passed", BUILD);
ok(fs.existsSync(path.join(ROOT, "data/inbox/2026-12-heat-reports-2/sources.json")) && ["hr2-wef-ins", "hr2-wef-story", "hr2-mck-2026", "hr2-mck-2020"].every(id => G.get(id)), "the second set is staged in data/inbox/2026-12-heat-reports-2/", "node research/2026-12/heat-reports/stage-2.js");

// every reference listed, linked only once checked
for (const [w, h, pre] of [["lancet", lanH, "ref-"], ["cooling", coolH, "ref-"], ["wef", econH, "ref-"], ["imf", econH, "imf-ref-"], ["escap", escH, "ref-"]]) {
  const R = T.references(w), items = [...h.matchAll(new RegExp(`<li id="${pre}(\\d+)"[^>]*>([\\s\\S]*?)<\\/li>`, "g"))];
  ok(items.length === R.length, `${w}: all ${R.length} printed references are listed`, BUILD);
  const wrong = R.filter((r, i) => !items[i] || (r.status === "checked") !== items[i][2].replace(/&amp;/g, "&").includes(`href="${r.url}"`));
  ok(!wrong.length, `${w}: a reference is linked exactly when its source passed (${R.filter(r => r.status === "checked").length} linked)${wrong.length ? `; wrong: ${wrong[0].id}` : ""}`, BUILD);
}

// links, stylesheet, llms, menu
const links = [...(lanH + coolH + econH + escH).matchAll(/href="(\/[^"#?]*)/g)].map(m => m[1]).filter(u => !/\.(css|js|json|xml|png|jpg|svg|txt|md|csv)$/.test(u));
const broken = [...new Set(links)].filter(u => !fs.existsSync(path.join(ROOT, u.replace(/^\//, ""), "index.html")) && !fs.existsSync(path.join(ROOT, u.replace(/^\//, ""))));
ok(!broken.length, `every Common Shade link on both pages resolves${broken.length ? ` (broken: ${broken.join(", ")})` : ""}`, "fix the link in tools/heat-reports-text.js");
ok([lanH, coolH, econH, escH].every(h => /wb-heat\.css\?v=\d+/.test(h)), "all three pages link the shared stylesheet with the cache version", BUILD);
const full = read("llms-full.txt"), llms = read("llms.txt"), nav = read("data/site/nav.json");
ok(full.includes(`## ${T.LAN.title}`) && full.includes(`## ${T.COOL.title}`) && full.includes(`## ${T.ECON.title}`) && full.includes(`## ${T.ESC.title}`) && full.includes(T.COOL_READING), "llms-full.txt carries all four pages from the shared words", BUILD);
const first = T.gate(T.LAN_KEY).shown[0]; ok(!first || (full.includes(first.text) && lan.includes(first.text)), "a key message reads the same on the page and in llms-full.txt", BUILD);
ok(llms.includes(T.LAN.title) && llms.includes(T.COOL.title) && llms.includes(T.ECON.title) && llms.includes(T.ESC.title), "llms.txt lists all four pages", BUILD);
ok(nav.includes(`"/${T.LAN.slug}/"`) && nav.includes(`"/${T.COOL.slug}/"`) && nav.includes(`"/${T.ECON.slug}/"`) && nav.includes(`"/${T.ESC.slug}/"`), "all four pages are in the menu (data/site/nav.json)", "add them to data/site/nav.json");

// the GFDRR Signals record cites the staged report
const sig = JSON.parse(read("data/site/signals.json")), rec = (sig.signals || []).find(r => r.id === "sig-gfdrr-annual-report-2025");
ok(!!rec && rec.sources.some(s => s.id === "hr-gfdrr"), "Signals carries the GFDRR Annual Report 2025 record, citing the staged report", "add sig-gfdrr-annual-report-2025 to data/site/signals.json");

// voice: no "should", "must" or em dash in the pages' own words
const own = s => s.replace(/<q>[\s\S]*?<\/q>/g, "").replace(/<ol class="refs__list">[\s\S]*?<\/ol>/g, "");
ok(!/\b(should|must)\b/i.test(txt(own(lanH + coolH + escH))) && !/—/.test(own(lanH + coolH + escH)), "no \"should\", \"must\" or em dash in the pages' own words", "reword in tools/heat-reports-text.js");

console.log(`  note ${T.heldBack().length} line(s) held back until verify-sources.yml finds their terms`);
console.log(fails ? `\n${fails} problem(s) in the heat report pages` : "\nHeat report pages: ok");
process.exit(fails ? 1 : 0);
