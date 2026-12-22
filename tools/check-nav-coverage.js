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
const onHub = nav.groups.filter(g => { const h = fs.readFileSync(path.join(ROOT, g.hub.replace(/^\/|\/$/g, ""), "index.html"), "utf8"); return !g.items.every(i => h.includes(`href="${i[0]}"`)); }).map(g => g.hub);
const F = require("./page-firsts.js");
const unrecorded = F.urls().filter(u => !F.firsts[u] || !/^\d{4}-\d{2}-\d{2}$/.test(F.firsts[u]));
ok(!unrecorded.length, `every menu page has a first-published date in data/site/page-firsts.json${unrecorded.length ? "; missing: " + unrecorded.join(", ") + " (run node tools/build-static.js to record it)" : ""}`);
// pages first published after the latest edition: listed in llms.txt, and marked on their hub page when they are not among the
// menu's five (the menu itself carries no badges, the owner's navigation brief of 13 December 2026)
const T1 = nav.groups.flatMap(g => g.items.filter(i => i[3] === 1).map(i => i[0]));
const freshHub = [...F.fresh].filter(u => !T1.includes(u));
const llms = fs.readFileSync(path.join(ROOT, "llms.txt"), "utf8");
ok(!F.fresh.size || [...F.fresh].every(u => (llms.includes(`(https://beattheheat.asia${u})`) || llms.includes(`(https://beattheheat.asia${u}index.md)`)) && llms.includes(`## New since ${F.editionName}`)), "llms.txt lists the same new pages");
ok(!five.length, `each section has five links in the menu: its lead and four core pages${five.length ? "; not: " + five.map(g => g.id).join(", ") + " (set exactly four tier 1 items in data/site/nav.json)" : ""}`);
ok(!/More in /.test(built), "the menu carries no “More in …” list", "remove it from tools/site-nav.js");
// the menu's presentation (data/site/menu.json, the owner's navigation brief of 13 December 2026), read against the built page
const M = JSON.parse(fs.readFileSync(path.join(ROOT, "data", "site", "menu.json"), "utf8")), C = JSON.parse(fs.readFileSync(path.join(ROOT, "data", "site", "counts.json"), "utf8"));
const COUNT_KEYS = ["cities", "solutions", "hapVerified", "organisations", "businesses", "glossaryTerms"];
const order = Object.keys(M.groups).join() === nav.groups.map(g => g.id).join();
ok(order, `data/site/menu.json has the four sections in the order of nav.json (${nav.groups.map(g => g.id).join(", ")})`);
const shape = [], dup = [], keys = [], targets = [];
const exists = h => { const [u, id] = h.split("#"); const f = path.join(ROOT, u.replace(/^\//, ""), "index.html"); if (!u.endsWith("/") || !fs.existsSync(f)) return false; return !id || /^watch-day-\d{4}$/.test(id) || new RegExp(`id="${id}"`).test(fs.readFileSync(f, "utf8")); };
for (const [id, g] of Object.entries(M.groups)) {
  if (g.cols.length !== 2 || g.cols.some(c => !c.rows.length || c.rows.length > 5)) shape.push(`${id}: two columns of one to five rows`);
  if (g.mobile.length !== 4) shape.push(`${id}: exactly four phone links`);
  const hrefs = [g.primary[1], ...g.cols.flatMap(c => c.rows.map(r => r[1])), ...(g.situations ? g.situations.rows.map(r => r[1]) : [])];
  hrefs.filter((h, i) => hrefs.indexOf(h) !== i).forEach(h => dup.push(`${id} ${h}`));
  [g.primary[2], ...g.cols.flatMap(c => c.rows.map(r => r[3]))].filter(Boolean).forEach(k => { if (!COUNT_KEYS.includes(k)) keys.push(`${id} ${k}`); });
  hrefs.forEach(h => { if (!exists(h)) targets.push(h); });
}
[...M.drawer_end.map(r => r[1]), ...Object.values(M.spots).map(s => s.fallback.href), M.spots.season.elnino.href, "/story/#explore", "/signals/", "/sources/", "/paths/"].forEach(h => { if (!exists(h)) targets.push(h); });
ok(!shape.length, `each section has two columns of at most five rows and four phone links${shape.length ? "; " + shape.join("; ") : ""}`);
ok(!dup.length, `no link is listed twice in one panel${dup.length ? "; " + dup.join(", ") : ""}`);
ok(!keys.length, `counts appear only for ${COUNT_KEYS.join(", ")}${keys.length ? "; not allowed: " + keys.join(", ") : ""}`);
ok(!targets.length, `every link in the menu manifest reaches a page (and its anchor) that exists${targets.length ? "; not found: " + targets.join(", ") : ""}`);
const head = built.slice(built.indexOf('<header class="csn"'), built.indexOf("</header>"));
const disc = nav.groups.every(g => new RegExp(`<button type="button" class="csn__gb[^"]*" aria-expanded="false" aria-controls="csn-p-${g.id}"`).test(head) && head.includes(`id="csn-p-${g.id}"`) && head.includes(`aria-controls="csn-ch-${g.id}"`) && head.includes(`id="csn-ch-${g.id}"`));
ok(disc && !/role="menu/.test(head), "each section opens from a disclosure button (aria-expanded, aria-controls) on desktop and in the drawer, never role=menu");
ok(!/csn__new|csn__gdot|csn__more-new/.test(head), "the menu carries no New badges or dots");
const browse = nav.groups.every(g => (head.split(`>Browse all ${g.items.length + 1} pages in ${M.groups[g.id].short} <span aria-hidden="true">→</span></a>`).length - 1) === 2);
ok(browse, "each section ends with “Browse all {N} pages in {section}” to its hub, in the panel and the drawer, N being the hub page's own total");
const shown = [...head.matchAll(/<span class="csn__n" aria-hidden="true">([\d,]+)<\/span>/g)].map(m => m[1]);
const want = Object.values(M.groups).flatMap(g => [g.primary[2], ...g.cols.flatMap(c => c.rows.map(r => r[3]))]).filter(Boolean).map(k => Number.isInteger(C[k]) ? C[k].toLocaleString("en") : null).filter(Boolean);
ok(shown.join() === want.join(), `the counts in the menu are the build's own (data/site/counts.json)${shown.join() === want.join() ? "" : `; shown ${shown.join(" ")}, recorded ${want.join(" ")}`}`);
const cur = [...head.matchAll(/href="([^"]+)"[^>]*aria-current="page"/g)].map(m => m[1]).filter(u => u !== "/solutions/");
ok(!cur.length, `aria-current marks only the page being read${cur.length ? "; also on " + cur.join(", ") : ""}`);
ok(!onHub.length, `every page in a section is listed on its hub page${onHub.length ? "; not on: " + onHub.join(", ") : ""}`);
const hubMarked = nav.groups.flatMap(g => [...fs.readFileSync(path.join(ROOT, g.hub.replace(/^\/|\/$/g, ""), "index.html"), "utf8").matchAll(/<a class="hub-(?:card|pic)" href="([^"]+)">(?:<img[^>]*>)?<b>[^<]*<span class="csn__new">/g)].map(m => m[1]));
ok(freshHub.every(u => hubMarked.includes(u)), `the hub pages mark "New" the ${freshHub.length} new page(s) that are not among the menu's five`);
// Fund's "confirmed open" spotlight (openSnapshot in tools/site-nav.js, read by the menu from /menu-spot.json): fixtures at its
// time boundaries. A snapshot is valid from its date for at most 24 hours, and never past a counted listing's deadline or re-check
{ const NAV = require("./site-nav.js"), C2 = require("../heat-economy/funding-core.js"), D = 864e5, T = d => Date.parse(d + "T00:00:00Z");
  const base = require("./build-opportunities.js").items().find(x => x.rel !== "network" && x.deadline && x.deadline.date && !x.deadline.time && x.check && x.check.checked);
  const fx = (o) => Object.assign(JSON.parse(JSON.stringify(base)), { id: "fx-" + Math.random().toString(36).slice(2, 8), published: null, opens: null }, o);
  const fail = [];
  if (!base) fail.push("no dated open listing to build fixtures from");
  else {
    const asof = base.check.checked, far = { ...base.deadline, date: "2099-12-31" };
    const a = NAV.openSnapshot(asof, [fx({ deadline: far, deadlines: [] })]);
    if (!(a.n === 1 && a.until === T(asof) + D)) fail.push(`a listing open well past its deadline gives one listing valid for 24 hours (got n ${a.n}, until ${new Date(a.until).toISOString()})`);
    if (NAV.spotValid(a, T(asof) - 1)) fail.push("valid before its own date");
    if (!NAV.spotValid(a, T(asof) + D - 1)) fail.push("not valid a moment before 24 hours");
    if (NAV.spotValid(a, T(asof) + D)) fail.push("still valid at 24 hours");
    const dl = { ...base.deadline, date: asof }, b = NAV.openSnapshot(asof, [fx({ deadline: dl, deadlines: [] })]), end = C2.cutoff(dl);
    // a date-only deadline runs to the end of its day wherever that day ends last (funding-core cutoff), so the snapshot
    // ends at whichever comes first: that moment or 24 hours
    if (!(b.n === 1 && b.until === Math.min(end.exact ? end.at : end.dayEnd, T(asof) + D))) fail.push(`a deadline on the snapshot's own day: valid until the deadline or 24 hours, whichever is first (got ${new Date(b.until).toISOString()})`);
    if (NAV.spotValid(b, b.until)) fail.push("still valid at its end");
    const fr = (C2.FRESH[base.kind] || 30), ck = new Date(T(asof) - fr * D).toISOString().slice(0, 10);
    const c = NAV.openSnapshot(asof, [fx({ deadline: far, deadlines: [], check: { ...base.check, checked: ck } })]);
    if (c.n && c.until !== Math.min(T(asof) + D, T(ck) + (fr + 1) * D)) fail.push("a listing due for its re-check ends the snapshot at that re-check");
    const two = NAV.openSnapshot(asof, [fx({ deadline: far, deadlines: [], published: "2026-01-01", id: "fx-b" }), fx({ deadline: far, deadlines: [], published: "2026-01-01", id: "fx-a" })]);
    if (!two.feat || two.feat.id !== "fx-a") fail.push("two listings published the same day: the first by id is featured");
    const none = NAV.openSnapshot(asof, [fx({ rel: "network" })]);
    if (none.n !== 0 || NAV.spotValid(none, T(asof) + 1)) fail.push("a heat-network listing counts as confirmed open, or an empty snapshot shows");
  }
  ok(!fail.length, `Fund's “confirmed open” spotlight holds at its time boundaries (fixtures)${fail.length ? "; " + fail.join("; ") : ""}`); }
console.log(bad ? `nav coverage check: ${bad} failing` : `nav coverage check passed: ${listed} pages in the menu or footer, ${family} reached through their section, ${unlisted} deliberately unlisted`);
process.exit(bad ? 1 : 0);
