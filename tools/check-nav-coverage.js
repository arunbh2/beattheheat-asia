#!/usr/bin/env node
// Common Shade: every page a reader might look for can be reached from the menu, a hub page or the footer. Reads sitemap.xml and
// data/site/nav.json; a page in neither fails, named, so a new section never goes missing from navigation.
// Families of pages are reached through their hub (a city through /cities/, a tool profile through /heat-tools/), and a
// few pages are deliberately left out; each is listed below with the reason.
//   node tools/check-nav-coverage.js
"use strict";
const fs = require("fs"), path = require("path");
process.env.CS_NO_WRITE = "1";   // read the recorded first dates; never write them from a check
const ROOT = path.join(__dirname, "..");
const nav = JSON.parse(fs.readFileSync(path.join(ROOT, "data", "site", "nav.json"), "utf8"));
const FAMILY = [
  [/^\/cities\/[^/]+\/$/, "a city page, reached from /cities/"], [/^\/countries\/[^/]+\/$/, "a country snapshot, reached from /countries/"],
  [/^\/heat-tools\/[^/]+\/$/, "a tool profile, reached from /heat-tools/"], [/^\/paths\/[^/]+\/$/, "a path, reached from Start here and /paths/"],
  [/^\/whats-new\/\d{4}-\d{2}\/$/, "a State of the field edition, reached from /whats-new/"], [/^\/print\/.+\/$/, "a printable sheet, reached from /print/ and its full page"],
  [/^\/briefs\/.+\/$/, "a brief, reached from /briefs/"], [/^\/resources\/.+\/$/, "a resource, reached from /resources/"],
  [/^\/heat-economy\/.+\/$/, "a heat economy page, reached from /heat-economy/ and its money page"], [/^\/solutions\/.+\/$/, "a solutions subpage, reached from /solutions/"],
  [/^\/lancet-countdown-2026\/.+\/$/, "a Lancet Countdown chapter, reached from its overview"], [/^\/[a-z-]+\/(?!$).+\/$/, "a subpage, reached from its parent"]
];
const UNLISTED = { "/404/": "the error page", "/signals/all/": "the no-JavaScript list of every Signals record, linked from /signals/", "/factory-heat/worksheet/": "the printable worksheet, linked from /factory-heat/" };
const inNav = new Set();
for (const g of nav.groups) { inNav.add(g.hub); inNav.add(g.lead[0].replace(/#.*$/, "")); for (const i of g.items) inNav.add(i[0].replace(/#.*$/, "")); }
for (const [u] of nav.footer_extra) inNav.add(u);
const pages = [...fs.readFileSync(path.join(ROOT, "sitemap.xml"), "utf8").matchAll(/<loc>https:\/\/beattheheat\.asia(\/[^<]*)<\/loc>/g)].map(m => m[1]);
const missing = [];
let listed = 0, family = 0, unlisted = 0;
for (const u of pages) {
  if (u === "/") continue;
  if (inNav.has(u)) { listed++; continue; }
  if (UNLISTED[u]) { unlisted++; continue; }
  if (FAMILY.some(([re]) => re.test(u)) && u.split("/").length > 3) { family++; continue; }
  missing.push(u);
}
const dead = [...inNav].filter(u => u.startsWith("/") && !u.endsWith(".txt") && !pages.includes(u));
let bad = 0; const ok = (c, m) => { console.log(c ? "  ok  " : "  FAIL", m); if (!c) bad++; };
ok(!missing.length, `every top-level page is in the menu or footer${missing.length ? "; missing: " + missing.join(", ") + " (add it to data/site/nav.json, or to UNLISTED here with a reason)" : ""}`);
ok(!dead.length, `every menu and footer link points to a page that exists${dead.length ? "; not found: " + dead.join(", ") : ""}`);
const built = fs.readFileSync(path.join(ROOT, "solutions", "index.html"), "utf8");
// five links per section in the menu (the lead and four core pages, the owner's decision, 6 December 2026), no further
// list in the menu, and every other page on the section's hub page, which the menu links with the number of pages there
const five = nav.groups.filter(g => g.items.filter(i => i[3] === 1).length !== 4);
const hubN = nav.groups.every(g => (built.match(new RegExp(`href="${g.hub}">Everything in [^<]*<span class="csn__more-n">${g.items.length + 1}<`, "g")) || []).length === 2);
const onHub = nav.groups.filter(g => { const h = fs.readFileSync(path.join(ROOT, g.hub.replace(/^\/|\/$/g, ""), "index.html"), "utf8"); return !g.items.every(i => h.includes(`href="${i[0]}"`)); }).map(g => g.hub);
const F = require("./page-firsts.js");
const unrecorded = F.urls().filter(u => !F.firsts[u] || !/^\d{4}-\d{2}-\d{2}$/.test(F.firsts[u]));
ok(!unrecorded.length, `every menu page has a first-published date in data/site/page-firsts.json${unrecorded.length ? "; missing: " + unrecorded.join(", ") + " (run node tools/build-static.js to record it)" : ""}`);
const T1 = nav.groups.flatMap(g => g.items.filter(i => i[3] === 1).map(i => i[0]));
const freshT1 = [...F.fresh].filter(u => T1.includes(u)), freshHub = [...F.fresh].filter(u => !T1.includes(u));
const marked = [...built.matchAll(/<li><a href="([^"]+)"[^>]*><b>[^<]*<span class="csn__new">/g)].map(m => m[1]);
const want2 = freshT1.sort().join(), got = [...new Set(marked)].sort().join();
ok(want2 === got && marked.length === freshT1.reduce((n, u) => n + T1.filter(x => x === u).length * 2, 0), `the menu marks "New" exactly the ${freshT1.length} new page(s) among its five links per section first published after ${F.since || "the latest edition"}, in both the desktop panel and the phone menu${want2 === got ? "" : `; expected ${want2 || "none"}, found ${got || "none"} (rebuild with node tools/build-static.js)`}`);
const llms = fs.readFileSync(path.join(ROOT, "llms.txt"), "utf8");
ok(!F.fresh.size || [...F.fresh].every(u => (llms.includes(`(https://beattheheat.asia${u})`) || llms.includes(`(https://beattheheat.asia${u}index.md)`)) && llms.includes(`## New since ${F.editionName}`)), "llms.txt lists the same new pages");
ok(!five.length, `each section has five links in the menu: its lead and four core pages${five.length ? "; not: " + five.map(g => g.id).join(", ") + " (set exactly four tier 1 items in data/site/nav.json)" : ""}`);
ok(!/More in /.test(built), "the menu carries no “More in …” list", "remove it from tools/site-nav.js");
ok(hubN, "each section links its hub page from the desktop panel and the phone menu, with the number of pages there");
ok(!onHub.length, `every page in a section is listed on its hub page${onHub.length ? "; not on: " + onHub.join(", ") : ""}`);
const hubMarked = nav.groups.flatMap(g => [...fs.readFileSync(path.join(ROOT, g.hub.replace(/^\/|\/$/g, ""), "index.html"), "utf8").matchAll(/<a class="hub-card" href="([^"]+)"><b>[^<]*<span class="csn__new">/g)].map(m => m[1]));
ok(freshHub.every(u => hubMarked.includes(u)), `the hub pages mark "New" the ${freshHub.length} new page(s) that are not among the menu's five`);
console.log(bad ? `nav coverage check: ${bad} failing` : `nav coverage check passed: ${listed} pages in the menu or footer, ${family} reached through their section, ${unlisted} deliberately unlisted`);
process.exit(bad ? 1 : 0);
