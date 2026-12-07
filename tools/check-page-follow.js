#!/usr/bin/env node
// Common Shade: checks Phase 4 of briefs/new-pages-100x-prompt.md (tools/build-page-follow.js, words in
// tools/page-follow-text.js): on each of the fourteen newest pages, "In numbers, for your country" lists every covered
// country alphabetically with each figure's year, source and what it is not (or "Not reported in this source"), with
// the selector script; "Moving now" and the open question where the page has none of its own, the question on the
// learning agenda; an Atom feed of the page's changes, linked from the head. On city and country pages, "Read on the
// newest pages" lists only lines that name the place, and Akola, Nanded and Jalgaon list every page; llms-full.txt
// carries the same reading; the voice.
"use strict";
const fs = require("fs"), path = require("path");
const ROOT = path.join(__dirname, ".."), T = require("./page-follow-text.js"), B = require("./build-page-follow.js");
let fails = 0; const ok = (c, m, fix) => { console.log(`  ${c ? "ok  " : "FAIL"} ${m}${!c && fix ? ` (fix: ${fix})` : ""}`); if (!c) fails++; };
const read = f => fs.readFileSync(path.join(ROOT, f), "utf8");
const R = require("./open-data/regions.json").countries, names = R.map(c => c.name).sort((a, b) => a.localeCompare(b));
const learning = JSON.parse(read("data/site/learning.json")).questions, growth = JSON.parse(read("data/site/growth.json")).entries;

for (const p of T.PAGES) {
  const h = read(`${p.slug}/index.html`), u = `/${p.slug}/`;
  const block = (h.match(/<!--pf-->([\s\S]*?)<!--\/pf-->/) || [])[1] || "";
  ok(block && h.indexOf("<!--pf-->") < h.indexOf('id="limits"'), `${u}: the follow block stands before Limits`, "node tools/build-static.js");
  const order = [...block.matchAll(/<h3 class="wbh-h3">([^<]+)<\/h3>/g)].map(m => m[1].replace(/&amp;/g, "&"));
  ok(order.join() === names.join(), `${u}: every covered country, alphabetically`);
  const keys = T.NUMBERS.byPage[p.slug];
  ok(keys && keys.length && keys.every(k => block.split(T.FIG[k].not.replace(/&/g, "&amp;")).length - 1 === names.length), `${u}: each figure says what it is not, for every country`);
  ok(!/<table/.test(block) && /data-num hidden/.test(block) && /data-num-nojs/.test(block) && /lens-tool\/numbers\.js\?v=\d+/.test(h), `${u}: one country at a time with JavaScript, every country listed without it, never a table across countries`);
  ok([...block.matchAll(/<li><b>[^<]+:<\/b> ([^<]+)/g)].every(m => /\(\d{4}\)/.test(m[1]) || m[1].includes(T.NUMBERS.missing)), `${u}: every figure keeps its year, or says it is not reported`);
  ok((p.has || {}).moving ? /id="moving"/.test(h) : new RegExp(`id="${T.MOVING.id}"`).test(block), `${u}: Moving now is on the page`);
  const q = T.NEW_QUESTIONS[p.slug];
  if (q) { const L = learning.find(x => x.id === q.id);
    ok(!!L && L.q === q.q && L.loop === q.loop && L.history[0].status === "open" && /^\d{4}-\d{2}-\d{2}$/.test(L.history[0].date), `${u}: its open question is on the learning agenda, dated, word for word`, "add it to data/site/learning.json");
    ok(block.includes(`id="${q.id}"`) && block.includes(`/evidence-map/#${q.id}`), `${u}: the open question links the learning agenda`); }
  const feed = path.join(ROOT, p.slug, "feed.xml"), f = fs.existsSync(feed) ? fs.readFileSync(feed, "utf8") : "";
  const mine = growth.filter(e => (e.pages || []).some(([x]) => x === u));
  ok(/<feed xmlns="http:\/\/www.w3.org\/2005\/Atom">/.test(f) && (f.match(/<entry>/g) || []).length === mine.length && h.includes(`href="/${p.slug}/feed.xml"`), `${u}: an Atom feed of its ${mine.length} changes, linked from the head`);
}

// "Read on the newest pages"
const all = {}; T.PAGES.forEach(p => { all[p.slug] = B.lines(p.slug); });
for (const c of R) {
  const h = read(`countries/${c.slug}/index.html`), b = (h.match(/<!--rn-ctx-->([\s\S]*?)<!--\/rn-ctx-->/) || [])[1] || "";
  const re = B.words([c.name, ...(T.DEMONYM[c.name] || [])]), k = T.PAGES.filter(p => all[p.slug].some(l => re.test(l.text))).length;
  ok(b && b.includes(T.READ.count(k, T.PAGES.length, c.name)), `/countries/${c.slug}/: ${k} of the newest pages name ${c.name}`, "node tools/build-static.js");
}
const cities = JSON.parse(read("data/core/LIVE_CITIES.json"));
ok(cities.every(c => /<!--rn-ctx-->/.test(read(`cities/${c.id}/index.html`))), `every city page (${cities.length}) carries the block`);
for (const id of Object.keys(T.REGIONS)) {
  const b = (read(`cities/${id}/index.html`).match(/<!--rn-ctx-->([\s\S]*?)<!--\/rn-ctx-->/) || [])[1] || "";
  ok(T.PAGES.every(p => b.includes(`href="/${p.slug}/"`)) && T.REGIONS[id].every(r => b.includes(r)), `/cities/${id}/: every new page, with what it says or does not yet say about ${T.REGIONS[id][0]}`);
  ok(b.includes("This describes the pages, not the place") || T.PAGES.every(p => all[p.slug].some(l => B.words(T.REGIONS[id]).test(l.text))), `/cities/${id}/: a page that does not name it says so, describing the page`);
}
// a line shown under a place names it
const dhaka = (read("cities/dhaka/index.html").match(/<!--rn-ctx-->([\s\S]*?)<!--\/rn-ctx-->/) || [])[1] || "";
ok([...dhaka.matchAll(/<ul class="br-ex"><li>([\s\S]*?)<\/ul>/g)].every(m => /Dhaka/.test(m[1])), "/cities/dhaka/: every line shown names Dhaka");
ok(read("llms-full.txt").includes(B.md(T.SITE)), "llms-full.txt carries which new pages name each country", "node tools/build-static.js");

// voice
const own = JSON.stringify([T.READ.h, T.READ.region, T.READ.regionNote, T.READ.none("X"), T.NUMBERS, T.MOVING.h, T.MOVING.none, T.QUESTIONS, T.NEW_QUESTIONS, T.FIG]);
ok(!/—|\bshould\b|\bmust\b/i.test(own), "no em dashes, should or must", "reword in tools/page-follow-text.js");
ok(!/\b(score|rank|ranked|best|worst|leading|lagging|top \d+)\b/i.test(own), "no score or ranking words");
console.log(fails ? `\n${fails} failed` : "\npage follow: all checks passed");
process.exit(fails ? 1 : 0);
