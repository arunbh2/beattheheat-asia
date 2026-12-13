#!/usr/bin/env node
// Common Shade: checks the homepage (tools/build-home.js). Fails, naming what to do, when:
//  - the map snapshot (tools/home-map/map.svg) no longer matches the map's data (a consequence, break point or link
//    added or removed since the capture): rerun node tools/home-map/render.js against a local server
//  - a number on the page is not the build's figure (counts.json, data.js), or a link points to a page that does not exist
//  - the old homepage's addresses no longer forward to /story/, or the story lost its map, its acts or its day
//  - the page loads data.js or script.js (the homepage arrives light; the interactive map lives at /story/)
//   node tools/check-home.js
"use strict";
const fs = require("fs"), path = require("path"), vm = require("vm");
const ROOT = path.join(__dirname, ".."), bad = [];
const html = fs.readFileSync(path.join(ROOT, "index.html"), "utf8");
const story = fs.readFileSync(path.join(ROOT, "story", "index.html"), "utf8");
const svg = fs.readFileSync(path.join(__dirname, "home-map", "map.svg"), "utf8");
const ctx = {}; vm.createContext(ctx);
vm.runInContext(fs.readFileSync(path.join(ROOT, "data.js"), "utf8") + ";Object.assign(this,{SYSTEMS,CONSEQUENCES,LOOPS,LEVERS,HEATWAVE_DAY})", ctx);
const C = require("./site-counts.js").all(), n = x => Number(x).toLocaleString("en-GB");

// 1. the map snapshot against the data
const meta = JSON.parse((svg.match(/^<!--home-map (\{.*\})-->/) || [, "{}"])[1]);
const want = new Set(["heat", ...ctx.SYSTEMS.map(s => s.id), ...ctx.CONSEQUENCES.map(c => c.id)]), got = new Set(meta.nodes || []);
const lev = new Set(ctx.LEVERS.map(l => l.id)), gotL = new Set(meta.levers || []);
const diff = (a, b) => [...a].filter(x => !b.has(x));
if (diff(want, got).length || diff(got, want).length) bad.push(`the homepage map shows different dots from the data (missing ${diff(want, got).join(", ") || "none"}; extra ${diff(got, want).join(", ") || "none"}). Run node tools/home-map/render.js, then rebuild.`);
if (diff(lev, gotL).length || diff(gotL, lev).length) bad.push(`the homepage map shows different break points from the data (missing ${diff(lev, gotL).join(", ") || "none"}; extra ${diff(gotL, lev).join(", ") || "none"}). Run node tools/home-map/render.js, then rebuild.`);
if (!html.includes('<svg class="hm"')) bad.push("index.html has no map: rebuild with node tools/build-static.js");

// 2. numbers come from the build
const nums = [...html.matchAll(/class="hp-num">([\d,]+)</g)].map(m => m[1]);
[C.sources, C.studies, C.solutions, C.hapVerified, C.schemes, C.businesses, C.learningQuestions].forEach(v => { if (!nums.includes(n(v))) bad.push(`the scale band does not show ${n(v)}, a figure in data/site/counts.json: rebuild`); });
if (!html.includes(`${ctx.CONSEQUENCES.length} consequences`)) bad.push(`the map caption does not say ${ctx.CONSEQUENCES.length} consequences: rebuild`);
// one source count everywhere: the scale band, the /sources/ page and /for-ai/ all read counts.json
const fs2 = require("fs"), P2 = require("path");
[["sources/index.html", `${n(C.sources)} sources`], ["for-ai/index.html", `${n(C.sources)} sources`]].forEach(([f, want]) => {
  const t = fs2.readFileSync(P2.join(__dirname, "..", f), "utf8"); if (!t.includes(want)) bad.push(`${f} does not show "${want}", the homepage's figure from counts.json: rebuild`); });
if (!html.includes(`a part of all ${n(C.sources)} sources cited`)) bad.push(`the word-for-word chart does not say it covers part of all ${n(C.sources)} sources: rebuild`);
if (!/id="day"[^>]*data-invite-after/.test(html)) bad.push("the day band lost data-invite-after, so the invitation could cover the sector cards: rebuild");
if (!html.includes(`of the ${n(C.studies)} studies`)) bad.push(`the evidence chart does not count ${n(C.studies)} studies: rebuild`);

// 3. every link on the page's own content reaches a page
const main = (html.match(/<main[\s\S]*<\/main>/) || [""])[0];
const links = [...new Set([...main.matchAll(/href="(\/[^"]*)"/g)].map(m => m[1]))];
links.forEach(u => { const p = u.split(/[#?]/)[0]; const f = path.join(ROOT, p, p.endsWith("/") ? "index.html" : ""); if (!fs.existsSync(f)) bad.push(`homepage link ${u} has no page`); });
// links into the story land on something the story knows (an element id, or a route script.js reads)
const ROUTED = /^(loop|route|break|who|package|watch)-/;
links.filter(u => u.startsWith("/story/#")).map(u => u.slice(8)).forEach(id => { if (!story.includes(`id="${id}"`) && !ROUTED.test(id) && !ctx.CONSEQUENCES.some(c => c.id === id) && !ctx.SYSTEMS.some(s => s.id === id)) bad.push(`homepage link /story/#${id} matches nothing in the story`); });
ctx.HEATWAVE_DAY.forEach(h => { if (!main.includes(`/story/#watch-day-${h.time.replace(":", "")}`)) bad.push(`the day band has no link for ${h.time}`); });

// 4. old addresses still arrive: the forwarder, and the story with its acts
if (!/location\.replace\("\/story\/"\+location\.hash\)/.test(html)) bad.push("index.html no longer forwards old homepage addresses (/#…) to /story/");
["explore", "day", "map-stage"].forEach(id => { if (!story.includes(`id="${id}"`)) bad.push(`story/index.html has lost #${id}`); });
if (!/rel="canonical" href="https:\/\/beattheheat\.asia\/story\/"/.test(story)) bad.push("story/index.html canonical is not /story/");

// 5. light: no map scripts on the homepage, and the clicks counted are named
if (/src="\/(data|script)\.js/.test(html)) bad.push("index.html loads data.js or script.js: the homepage is meant to arrive without them");
if (!/data-goatcounter-click="home-/.test(html)) bad.push("the homepage's doors carry no data-goatcounter-click names");
const kb = Buffer.byteLength(html) / 1024;
// 220 KB since the Heat Clock (the owner's decision, 13 December 2026: the homepage may go over 200 KB)
if (kb > 220) bad.push(`index.html is ${Math.round(kb)} KB: keep it under 220 KB (the map is inlined; check tools/home-map/map.svg)`);

// 6. every hour of A day in the heat carries a fact, and each fact added on 13 December 2026 rests on terms the source
//    check found in a staged source at the same address (tools/source-gate.js); the earlier facts predate staging
const G = require("./source-gate.js");
const DAYF = { "12:00": ["esc-report", ["around 33 million people affected", "many schools closing"]],
  "15:00": ["esc-report", ["parts of northern India experienced brownouts", "hospital cooling failures and disrupted vaccine storage"]],
  "18:00": ["src-ce-bk-wiego", ["surveys with 1,026 workers", "73% of street vendors and 80% of home-based workers reported heat-related illness", "Nearly 80% of all workers surveyed reduced their hours due to heat"]],
  "22:00": ["esc-report", ["Many cases go unrecognized or untreated, especially among migrant and informal workers", "unrecognized or misclassified"]] };
for (const r of require("../data/core/HEATWAVE_DAY.json")) {
  if (!r.fact || !r.source || !r.source.url) { bad.push(`HEATWAVE_DAY ${r.time} has no fact and source: the Heat Clock's minute shows one for every hour`); continue; }
  const g = DAYF[r.time]; if (!g) continue;
  const s = G.get(g[0]);
  if (!s || s.url !== r.source.url) bad.push(`HEATWAVE_DAY ${r.time}: its source is not the staged source ${g[0]} (address differs)`);
  else if (!G.found(g[0], g[1])) bad.push(`HEATWAVE_DAY ${r.time}: the source check did not find every term its fact rests on in ${g[0]}`);
}

if (bad.length) { console.log(bad.map(b => "  FAIL " + b).join("\n")); console.log(`home check: ${bad.length} problem(s)`); process.exit(1); }
console.log(`home check passed: map matches the data (${got.size} dots, ${gotL.size} break points), ${links.length} links reach pages, old addresses forward to /story/, ${Math.round(kb)} KB`);
