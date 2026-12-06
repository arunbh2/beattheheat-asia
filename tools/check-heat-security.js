#!/usr/bin/env node
// Common Shade: /heat-and-security/ (built by tools/build-heat-security.js from tools/heat-security-text.js). Checks
// that a line shows only when verify-sources.yml found every term it rests on (batch 2026-12-heat-security), that every
// document on the owner's list is staged here or kept under its earlier id and linked only once checked, that every
// Common Shade link resolves, that the page and llms-full.txt carry the same words, that it sits in the Understand
// section, and the voice (no named people, no ranking, the reading labelled).
"use strict";
const fs = require("fs"), path = require("path");
const ROOT = path.join(__dirname, ".."), read = p => fs.readFileSync(path.join(ROOT, p), "utf8");
const T = require("./heat-security-text.js"), G = require("./source-gate.js"), B = require("./build-heat-security.js");
let fails = 0; const ok = (c, m, fix) => { console.log(`  ${c ? "ok  " : "FAIL"} ${m}${c || !fix ? "" : `\n       fix: ${fix}`}`); if (!c) fails++; };
const BUILD = "node tools/build-static.js", STAGE = "node research/2026-12/heat-security/stage.js";

// the gate on fixtures
ok(!T.ok({ text: "", terms: ["a term no document holds 0xC0FFEE"], src: ["sec-2024-nato-impact"] }), "a line whose term was not found is held back", "keep ok() in tools/heat-security-text.js going through G.found");
ok(!T.ok({ text: "", terms: ["black flag"], src: ["no-such-source"] }), "a line citing a source that is not staged is held back");
ok(!T.ok({ text: "", terms: [], src: ["sec-2024-nato-impact"] }), "a line that names no term is held back");

// staging: every document on the list, every line's terms
const shared = JSON.parse(read("research/2026-12/heat-security/sources-as-shared.json")).sources;
const staged = JSON.parse(read("data/inbox/2026-12-heat-security/sources.json")), byId = new Map(staged.map(s => [s.id, s]));
const lost = shared.filter(s => !(T.ALIAS[s.id] ? G.get(T.ALIAS[s.id]) : byId.has(s.id)));
ok(!lost.length, `every document on the list is staged, or kept under its earlier id (${shared.length})${lost.length ? `; missing: ${lost.map(s => s.id).join(", ")}` : ""}`, STAGE);
const unstagedTerms = T.ALL().filter(c => c.src.every(s => { const g = G.get(s); return !g || !c.terms.every(t => (g.expect || []).includes(t)); }));
ok(!unstagedTerms.length, `every line's terms are staged with its source${unstagedTerms.length ? `; not: ${unstagedTerms[0].text.slice(0, 50)}` : ""}`, STAGE);

// the page shows exactly the lines that passed, and links a document only once it is checked
const H = read(`${T.PAGE.slug}/index.html`), txt = H.replace(/<[^>]+>/g, " ").replace(/&amp;/g, "&").replace(/&#39;|&rsquo;/g, "'").replace(/&quot;/g, '"').replace(/\s+/g, " ");
const wrong = T.ALL().filter(c => T.ok(c) !== txt.includes(c.text.slice(0, 70)));
ok(!wrong.length, `/${T.PAGE.slug}/ shows exactly the lines whose terms were found (${T.gate(T.ALL()).shown.length} of ${T.ALL().length})${wrong.length ? `; wrong: ${wrong[0].text.slice(0, 50)}` : ""}`, BUILD);
const D = B.documents(ROOT), badLink = D.filter(d => (d.status === "checked") !== H.includes(`href="${d.url.replace(/&/g, "&amp;")}"`));
ok(!badLink.length, `each document is linked exactly when it is checked (${D.filter(d => d.status === "checked").length} of ${D.length})${badLink.length ? `; wrong: ${badLink[0].id}` : ""}`, BUILD);
ok(D.length === shared.length, "every document on the list is shown in the document list", BUILD);
ok(H.includes("Common Shade's reading, not the documents'") && T.READING.every(([t]) => txt.includes(t.slice(0, 60))), "the reading is shown whole and labelled as Common Shade's", BUILD);
ok(txt.includes(T.FRAME.slice(0, 60)), "the note on whose framing is shown", BUILD);

// links resolve
const links = [...T.READING.flatMap(([, l]) => l), ...T.LINKS].map(([u]) => u.split("#")[0]).filter(u => u !== "/");
const dead = links.filter(u => !fs.existsSync(path.join(ROOT, u.replace(/^\//, ""), "index.html")));
ok(!dead.length, `every Common Shade link resolves${dead.length ? `; not: ${dead.join(", ")}` : ""}`, "point the link at a published page");

// llms-full.txt carries the same words
const L = read("llms-full.txt"), lw = T.gate(T.ALL()).shown.filter(c => !L.includes(c.text));
ok(L.includes(`## ${T.PAGE.title}`) && !lw.length && T.READING.every(([t]) => L.includes(t)), "llms-full.txt carries the page's lines and reading word for word", BUILD);
ok(read("llms.txt").includes(`/${T.PAGE.slug}/`), "llms.txt lists the page", BUILD);

// in the Understand section of the menu, listed on its hub page
const nav = JSON.parse(read("data/site/nav.json")), und = nav.groups.find(g => g.hub === "/understand/");
ok(!!und && und.items.some(i => i[0] === `/${T.PAGE.slug}/`), "the page is in the Understand section (data/site/nav.json)", "add it to the Understand group's items");
ok(read("understand/index.html").includes(`href="/${T.PAGE.slug}/"`), "the Understand hub page links to it", BUILD);

// voice: no named people, no ranking words, no em dashes in the site's own words
const own = [T.PAGE.title, T.PAGE.lede, T.PAGE.desc, ...T.ALL().map(c => c.text), ...T.READING.map(([t]) => t), T.FRAME, ...T.LIMITS, ...T.SECTIONS.flatMap(s => [s.h, s.lede])].join(" ");
ok(!/—|\bshould\b|\bmust\b/i.test(own), "no em dashes, should or must in the page's own words", "reword in tools/heat-security-text.js");
ok(!/\b(best|worst|most prepared|least prepared|leading|lagging|top \d+)\b/i.test(own), "no ranking words", "reword in tools/heat-security-text.js");
ok(!/\bGlasser\b/.test(H), "no individual named on the page", "name institutions, never people");

console.log(fails ? `\n${fails} failed` : "\nheat and security: all checks passed");
process.exit(fails ? 1 : 0);
