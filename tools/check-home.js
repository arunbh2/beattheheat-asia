#!/usr/bin/env node
// Common Shade: checks the homepage (tools/build-home.js). Fails, naming what to do, when:
//  - the captured positions (tools/home-map/geometry.json) no longer match the map's data (a consequence, break point or link
//    added or removed since the capture): rerun node tools/home-map/render.js against a local server
//  - a number on the page is not the build's figure (counts.json, data.js), or a link points to a page that does not exist
//  - the old homepage's addresses no longer forward to /story/, or the story lost its map, its acts or its day
//  - the page loads data.js or script.js (the homepage arrives light; the interactive map lives at /story/)
//   node tools/check-home.js
"use strict";
const ORIGIN = require("./site-origin.js");
const fs = require("fs"), path = require("path"), vm = require("vm");
const ROOT = path.join(__dirname, ".."), bad = [];
const html = fs.readFileSync(path.join(ROOT, "index.html"), "utf8");
const story = fs.readFileSync(path.join(ROOT, "story", "index.html"), "utf8");
const GEO = JSON.parse(fs.readFileSync(path.join(__dirname, "home-map", "geometry.json"), "utf8"));
const T0 = require("./home-text.js");
const ctx = {}; vm.createContext(ctx);
vm.runInContext(fs.readFileSync(path.join(ROOT, "data.js"), "utf8") + ";Object.assign(this,{SYSTEMS,CONSEQUENCES,LOOPS,LEVERS,HEATWAVE_DAY})", ctx);
const C = require("./site-counts.js").all(), n = x => Number(x).toLocaleString("en-GB");

// 1. the map snapshot against the data
const keys = o => Array.isArray(o) ? o.map(x => x.id || x) : Object.keys(o || {}), meta = { nodes: keys(GEO.nodes), levers: keys(GEO.levers) };
const want = new Set(["heat", ...ctx.SYSTEMS.map(s => s.id), ...ctx.CONSEQUENCES.map(c => c.id)]), got = new Set(meta.nodes || []);
const lev = new Set(ctx.LEVERS.map(l => l.id)), gotL = new Set(meta.levers || []);
const diff = (a, b) => [...a].filter(x => !b.has(x));
if (diff(want, got).length || diff(got, want).length) bad.push(`the homepage map shows different dots from the data (missing ${diff(want, got).join(", ") || "none"}; extra ${diff(got, want).join(", ") || "none"}). Run node tools/home-map/render.js, then rebuild.`);
if (diff(lev, gotL).length || diff(gotL, lev).length) bad.push(`the homepage map shows different break points from the data (missing ${diff(lev, gotL).join(", ") || "none"}; extra ${diff(gotL, lev).join(", ") || "none"}). Run node tools/home-map/render.js, then rebuild.`);
const mapAt = html.indexOf('<svg class="hm"'), map = mapAt < 0 ? "" : html.slice(mapAt, html.indexOf("</svg>", mapAt));
if (!map) bad.push("index.html has no map: rebuild with node tools/build-static.js");
else {
  // each path a reader can follow is on the map, and every stop it names is a dot the data holds
  Object.entries(T0.MAP.paths).map(([id, p]) => Object.assign({ id }, p)).forEach(p => { if (!map.includes(`hr-${p.id}`)) bad.push(`the map does not draw the path "${p.id}" (MAP.paths in tools/home-text.js): rebuild`);
    p.stops.forEach(([s]) => { if (!got.has(s)) bad.push(`the path "${p.id}" stops at "${s}", which is not on the map`); });
    if (!html.includes(`data-ex="${p.id}"`)) bad.push(`the path "${p.id}" has no sentence under the map: rebuild`); });
}

// 2. numbers come from the build
const nums = [...html.matchAll(/class="hp-num">([\d,]+)</g)].map(m => m[1]);
[C.sources, C.studies, C.solutions, C.hapVerified, C.schemes, C.businesses, C.learningQuestions].forEach(v => { if (!nums.includes(n(v))) bad.push(`the scale band does not show ${n(v)}, a figure in data/site/counts.json: rebuild`); });
if (!html.includes(`${ctx.CONSEQUENCES.length} consequences`)) bad.push(`the map caption does not say ${ctx.CONSEQUENCES.length} consequences: rebuild`);
// one source count everywhere: the scale band, the /sources/ page and /for-ai/ all read counts.json
const fs2 = require("fs"), P2 = require("path");
[["sources/index.html", `${n(C.sources)} sources`], ["for-ai/index.html", `${n(C.sources)} sources`]].forEach(([f, want]) => {
  const t = fs2.readFileSync(P2.join(__dirname, "..", f), "utf8"); if (!t.includes(want)) bad.push(`${f} does not show "${want}", the homepage's figure from counts.json: rebuild`); });
// the records the word check read and the sources the site cites are two populations: neither holds the other, so the
// chart never reads as "X of all the sources cited"
const addr = u => String(u || "").replace(/^https?:\/\/(www\.)?/, "").replace(/[#].*$/, "").replace(/\/$/, "").toLowerCase();
const stagedU = new Set(), inbox = path.join(ROOT, "data", "inbox");
fs.readdirSync(inbox).forEach(b => { const f = path.join(inbox, b, "sources.json"); if (!fs.existsSync(f)) return; const j = JSON.parse(fs.readFileSync(f, "utf8")); (Array.isArray(j) ? j : j.sources || []).forEach(s => s && s.url && stagedU.add(addr(s.url))); });
const src = fs.readFileSync(path.join(ROOT, "sources", "index.html"), "utf8"), citedU = new Set([...src.matchAll(/href="(https?:[^"]+)"/g)].map(m => addr(m[1].replace(/&amp;/g, "&"))));
if (stagedU.size > 500 && ![...stagedU].some(u => !citedU.has(u))) bad.push("every record in the word check is now a cited source: the chart's note (EVID in tools/home-text.js) can say so");
if (![...citedU].some(u => !stagedU.has(u))) bad.push("every cited source is now in the word check: the chart's note (EVID in tools/home-text.js) can say so");
if (!html.includes(`Counted separately: ${n(C.sources)} sources are cited across the site`)) bad.push(`the word-for-word chart does not keep the ${n(C.sources)} sources cited apart from the records it read: rebuild`);
if (/part of all [\d,]+ sources|of the [\d,]+ sources (?:cited )?passed/.test(html)) bad.push("the word-for-word chart reads its records as a share of the sources cited; they are two populations");
// the market drawing tells the truth about its light: the customer is in the canopy's shade, the vendor is not
const MK = require("./home-draw/market.js"), sh = k => MK.shade(MK.people[k].x, MK.people[k].y);
if (!sh("customer") || sh("vendor")) bad.push(`the market drawing no longer matches its caption: customer in shade ${sh("customer")}, vendor in shade ${sh("vendor")} (tools/home-draw/market.js)`);
if (fs.readFileSync(path.join(ROOT, "images", "home", "market-shade.svg"), "utf8") !== MK.svg()) bad.push("images/home/market-shade.svg is not what tools/home-draw/market.js draws: rebuild");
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
if (!new RegExp(String.raw`rel="canonical" href="https:\/\/${ORIGIN.HOST_RE}\/story\/"`).test(story)) bad.push("story/index.html canonical is not /story/");

// 5. light: no map scripts on the homepage, and the clicks counted are named
if (/src="\/(data|script)\.js/.test(html)) bad.push("index.html loads data.js or script.js: the homepage is meant to arrive without them");
if (!/data-goatcounter-click="home-/.test(html)) bad.push("the homepage's doors carry no data-goatcounter-click names");
const kb = Buffer.byteLength(html) / 1024;
// 220 KB since the Heat Clock (the owner's decision, 13 December 2026: the homepage may go over 200 KB)
if (kb > 220) bad.push(`index.html is ${Math.round(kb)} KB: keep it under 220 KB (the map is inlined; check tools/home-map/draw.js)`);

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

// 7. the opening's contract (Phase 5A, docs/homepage-opening.md): read from the built page, so a check of a mutated copy
//    (the fixtures below) fails the same way. Returns the problems found in one page's text.
const T = require("./home-text.js"), D2 = Object.assign({}, require("./data-blocks.js")());
const HI = require("./heat-investment-text.js"), CAPS = JSON.parse(fs.readFileSync(path.join(ROOT, "plan", "investment", "capabilities.json"), "utf8")).capabilities;
const CT = require("./heat-finance-lab-text.js");
const PT = require("./planet-text.js");
// a band runs from its own opening tag to the next band (bands hold sections of their own, so the first </section> is not its end)
const bandOf = (m, id) => { const i = m.indexOf(`<section class="hp-band" id="${id}"`); if (i < 0) return ""; const j = m.indexOf('<section class="hp-band"', i + 1); return m.slice(i, j < 0 ? undefined : j); };
// what a reader can reach without opening anything: scripts, and details closed in the markup, are left out
const visible = h => h.replace(/<script[\s\S]*?<\/script>/g, "").replace(/<details(?![^>]*\sopen(?=[\s=>]))[^>]*>[\s\S]*?<\/details>/g, "");
const linkTo = (h, href) => [...h.matchAll(/<a\b([^>]*)>([\s\S]*?)<\/a>/g)].map(x => ({ at: x.index, href: (x[1].match(/href="([^"]*)"/) || [])[1], name: x[2].replace(/<[^>]*>/g, "").replace(/→/g, "").trim() })).filter(x => x.href === href.replace(/&/g, "&amp;") && x.name);
const SCHOOL = require("./solution-pathways.js").pathways.some(p => p.id === T.DO.school.group);
const WANT = { cities: D2.CITY_PROFILES.length, solutions: C.solutions, studies: C.studies, sources: C.sources };
function contract(page) {
  const out = [], m = (page.match(/<main[\s\S]*<\/main>/) || [""])[0];
  const op = (m.match(/<section class="hp-open"[\s\S]*?<\/section>/) || [""])[0];
  if (!op) return ["the opening section (.hp-open) is missing: rebuild"];
  const h1 = [...page.matchAll(/<h1[^>]*>([^<]*)<\/h1>/g)];
  if (h1.length !== 1 || h1[0][1] !== T.OPEN.h) out.push(`the page needs exactly one h1, "${T.OPEN.h}"`);
  const my = op.match(/<a class="hp-id__my" href="([^"]*)"[^>]*data-hp-my>/);
  if (!my || my[1] !== "/my/") out.push("the opening has no My Common Shade link to /my/ beside the regional label (a footer or menu link does not count)");
  if (!op.includes(`<p class="hp-q">${T.OPEN.q.replace(/&/g, "&amp;")}</p>`)) out.push("the opening's question is not the words in tools/home-text.js OPEN.q");
  if (!/<form class="hp-search" role="search" action="\/sources\/" data-hp-search>/.test(op) || !/<input id="hp-q"[^>]*placeholder="City, topic or question"/.test(op) || !op.includes(`for="hp-q">${T.OPEN.searchLabel}<`)) out.push("the search form lost [data-hp-search], #hp-q, its placeholder or its label");
  const cta = op.match(/<p class="hp-fig__go"><a class="btn btn--cta" href="([^"]*)"/);
  if (!cta || cta[1] !== "/story/#map-stage") out.push(`the orange map action goes to ${cta ? cta[1] : "nowhere"}, not /story/#map-stage (the stage, not the chapter heading)`);
  const heat = [...op.matchAll(/<a href="([^"]*)" tabindex="-1" data-id="heat">/g)];
  if (heat.length !== 1 || heat[0][1] !== "/story/#map-stage") out.push("the map's centre does not open /story/#map-stage");
  if ((op.match(/class="btn btn--cta"/g) || []).length !== 1) out.push("the opening needs exactly one orange action");
  const counts = [...((op.match(/<ul class="hp-counts">([\s\S]*?)<\/ul>/) || [, ""])[1]).matchAll(/<a href="([^"]*)"[^>]*aria-label="([^"]*)"><b>([^<]*)<\/b><span>([^<]*)<\/span><\/a>/g)];
  const wantC = T.OPEN.counts.map(([t, u, k]) => [u, n(WANT[k]), t]);
  if (counts.length !== wantC.length || counts.length < 3) out.push(`the opening shows ${counts.length} linked measures; OPEN.counts in tools/home-text.js lists ${wantC.length} (each a number and its visible label, at least three)`);
  else wantC.forEach(([u, v, t], i) => { const c = counts[i]; if (c[1] !== u || c[3] !== v || c[4] !== t || !c[2].startsWith(`${v} ${t.toLowerCase()}`)) out.push(`measure ${i + 1} reads ${c[3]} ${c[4]} -> ${c[1]}; the build says ${v} ${t} -> ${u}`); });
  const tasks = [...((op.match(/<ul class="hp-tasks">([\s\S]*?)<\/ul>/) || [, ""])[1]).matchAll(/<a href="([^"]*)"[^>]*><span>([^<]*)<\/span>/g)].map(x => x[1] + " " + x[2]);
  if (tasks.join("|") !== T.OPEN.tasks.map(([u, t]) => u + " " + t).join("|")) out.push(`the task links are not OPEN.tasks (${T.OPEN.tasks.length}), in order`);
  const eg = [...op.matchAll(/<a href="\/story\/#([a-z]+)"[^>]*data-eg="([a-z]+)">/g)].map(x => x[1] === x[2] ? x[1] : "?");
  if (eg.join() !== T.MAP.eg.map(e => e[1]).join()) out.push(`the named consequences under the map are ${eg.join(", ") || "missing"}, not ${T.MAP.eg.map(e => e[1]).join(", ")}`);
  if (!op.includes(`<summary>${T.MAP.key(ctx.SYSTEMS.length)}</summary>`)) out.push(`the key's summary does not read "${T.MAP.key(ctx.SYSTEMS.length)}"`);
  // what a returning reader saved never reaches the page's addresses
  if (/href="[^"]*[?&#](?:city|plan|q|place|title|role)=/i.test(op) || /data-hp-my[^>]*href="[^"]*\?/.test(op)) out.push("a link in the opening carries a query that could hold a reader's saved work");
  // the bands in reading order, after the jump links
  const at = id => m.indexOf(`id="${id}"`), order = ["wider-picture", "do", "sectors", "scale", "evidence", "day"];
  if (order.some(id => at(id) < 0) || order.some((id, i) => i && at(id) < at(order[i - 1])) || m.indexOf('class="hp-jump"') > at("do")) out.push(`the bands are not in the order jump links, ${order.join(", ")}`);
  // the wider picture: its words are tools/planet-text.js, each sourced line was found in its source, the heading comes after
  // the map, and it says that the synthesis is the site's own and that the two kinds of cycle are not one process
  const wp = (m.match(/<section class="hp-band wp"[\s\S]*?<\/section>/) || [""])[0], wt = wp.replace(/<[^>]+>/g, "").replace(/&quot;/g, '"').replace(/&#39;/g, "'").replace(/&amp;/g, "&");
  if (m.indexOf('class="hp-fig"') > at(PT.W.id)) out.push("the wider picture stands before the systems map");
  for (const w of [PT.W.h, ...PT.W.say, PT.W.unequal, PT.W.synthesis, ...PT.W.more.flatMap(x => [x.h, x.after]), ...PT.LINES.map(l => l.text)].filter(Boolean)) if (!wt.includes(w)) out.push(`the wider picture lost the words "${w.slice(0, 60)}" (a held line, or tools/planet-text.js was not rebuilt)`);
  for (const [u] of PT.W.go) if (!linkTo(visible(wp), u).length) out.push(`the wider picture has no visible link to ${u}`);
  if (/\d(?:\.\d+)? ?°|point of no return|doomed|too late/i.test(wt)) out.push("the wider picture states a temperature threshold or an outcome as settled: it is written without either");
  const jumps = [...((m.match(/<nav class="hp-jump"[\s\S]*?<\/ul>/) || [""])[0]).matchAll(/href="#([a-z]+)"/g)].map(x => x[1]);
  if (!jumps.length || jumps.some(id => at(id) < 0)) out.push("a jump link under the opening points at no band");
  if (!jumps.includes("sectors")) out.push("the jump links do not reach the sector lenses in one action");
  // the decision that opens #do: its five tasks are the capabilities' own routes, in their order
  const dob = bandOf(m, "do");
  const inv = [...((dob.match(/<details class="hp-inv__tasks"[\s\S]*?<\/details>/) || [""])[0]).matchAll(/href="([^"]*)"/g)].map(x => x[1]);
  if (inv.join() !== CAPS.map(c => c.route).join()) out.push(`the investment tasks are ${inv.join(", ") || "missing"}, not the ${CAPS.length} routes in plan/investment/capabilities.json`);
  if (!dob.includes('href="/plan/investment/"') || dob.indexOf('href="/plan/investment/"') > dob.indexOf('class="hp-routes"')) out.push("#do does not open on Assess a heat investment");
  if (!dob.includes(T.DO.lead.note)) out.push("the investment route lost its note that testing with practitioners is pending");
  const sch = dob.includes(`href="${T.DO.school.href}"`);
  if (sch !== SCHOOL) out.push(SCHOOL ? "the school question is missing from #do" : `#do links ${T.DO.school.href}, but no schools group is published`);
  if (sch && !dob.includes(T.DO.school.note)) out.push("the school question lost its note that the grouping does not establish a combined effect");
  // the decisions (Phase 5A.1): field visit, investment, funding case, each a named link a reader sees without opening
  // anything, in that order, before the course and the routes
  const vis = visible(dob), routesAt = vis.indexOf('class="hp-routes"'), cAt = vis.indexOf(`id="${T.DO.c2c.id}"`);
  const hits = T.DO.decide.map(([id, u, t]) => { const l = linkTo(vis, u)[0]; if (!l) out.push(`#do has no visible link named "${t}" to ${u} (one inside a script or a closed disclosure does not count)`); return l ? l.at : -1; });
  if (hits.every(x => x >= 0) && hits.some((x, i) => i && x < hits[i - 1])) out.push("the three decisions in #do are not in the order field visit, investment, funding case");
  if (hits.some(x => x > routesAt) || hits.some(x => x > cAt && cAt >= 0)) out.push("a decision in #do sits after the Heat Finance Lab or the routes");
  // the course: its own section with its address, after the decisions and before the routes, both links named and seen,
  // its case count from its own list and its status line in its own words
  const K = T.DO.c2c, sec = (vis.match(new RegExp(`<section class="hp-c2c" id="${K.id}"[\\s\\S]*?</section>`)) || [""])[0];
  if (!sec) out.push(`#do has no Heat Finance Lab section with id="${K.id}"`);
  else {
    if (K.was && !sec.includes(`<span id="${K.was}"></span>`)) out.push(`the Heat Finance Lab lost its earlier anchor id="${K.was}", so old #${K.was} links no longer land`);
    if (!linkTo(sec, K.go[0]).length) out.push(`the Heat Finance Lab has no visible link named "${K.go[1]}" to ${K.go[0]}`);
    if (!linkTo(sec, K.market[0]).length) out.push(`the Heat Finance Lab has no visible link named "${K.market[1]}" to ${K.market[0]} (the market case, ?case=market)`);
    if (!sec.includes(CT.PAGE.pilot)) out.push(`the Heat Finance Lab lost its status line: "${CT.PAGE.pilot}"`);
    const words = ["no", "one", "two", "three", "four", "five", "six", "seven", "eight", "nine"];
    if (!sec.includes(K.p(words[CT.ORDER.length] || CT.ORDER.length))) out.push(`the Heat Finance Lab does not count its ${CT.ORDER.length} cases from its own list`);
    if (cAt < Math.max(...hits) || (routesAt >= 0 && cAt > routesAt)) out.push("the Heat Finance Lab is not between the decisions and the routes");
  }
  ["plan", "fund", "brief"].forEach(id => { if (!vis.includes(`id="hp-r-${id}"`)) out.push(`the route hp-r-${id} is missing from #do`); });
  if (jumps[0] !== "do") out.push("the first jump link does not reach #do");
  // nothing heavy is fetched on a normal visit
  ["solutions/index.json", "solutions/equity.json", "city-options.json", "capabilities.json", "projection.json", "data.js", "script.js"].forEach(f => { if (page.includes(`"/${f}`) || page.includes(`'/${f}`) || page.includes(`/${f}"`)) out.push(`the homepage names /${f}, which it is not meant to load`); });
  // nothing announced before it exists (Phase 5A, for Phase 5.3 and after): no placeholder, disabled or empty link in the
  // page's own markup (scripts are left out: the shared search builds its own "Show all" option)
  const own = page.replace(/<script[\s\S]*?<\/script>/g, "");
  const ph = own.match(/coming soon|launching soon|under construction|aria-disabled="true"|<a(?![^>]*\bdata-csn-all)[^>]*href="#?"/i);
  if (ph) out.push(`the homepage announces or links to something that is not there: ${ph[0]}`);
  if (Buffer.byteLength(page) > 220 * 1024) out.push(`index.html is ${Buffer.byteLength(page)} bytes, over 225,280`);
  return out;
}
contract(html).forEach(p => bad.push(p));
{ const L = fs.readFileSync(path.join(ROOT, "llms-full.txt"), "utf8"); for (const w of [...PT.W.say, PT.W.unequal, PT.W.synthesis, ...PT.W.more.map(x => x.after), ...PT.LINES.map(l => l.text)].filter(Boolean)) if (!L.includes(w)) bad.push(`llms-full.txt does not say what the homepage says: "${w.slice(0, 60)}" (node tools/build-static.js)`); }
// the plan's own words for the five tasks reach the page as the capabilities define them
HI.CAPS.forEach(c => { const r = HI.ROUTES.find(x => x.key === c.key); if (!CAPS.some(k => k.route === r.path)) bad.push(`capability ${c.key} is not in plan/investment/capabilities.json: rebuild`); });

// 8. the fixtures: each broken copy must fail, naming the fault, so the contract above can catch a regression
const FIX = [
  ["the map action back to the chapter heading", h => h.replace('<p class="hp-fig__go"><a class="btn btn--cta" href="/story/#map-stage"', '<p class="hp-fig__go"><a class="btn btn--cta" href="/story/#explore"'), /orange map action/],
  ["a wrong count", h => h.replace(/(<ul class="hp-counts"><li><a [^>]*><b>)[\d,]+/, "$1999999"), /measure 1/],
  ["a count label hidden", h => h.replace(/(<ul class="hp-counts">[\s\S]*?)<span>Studies<\/span>/, "$1<span></span>"), /linked measures|measure 3/],
  ["My Common Shade only in the footer", h => h.replace(/ data-hp-my>/, ">"), /My Common Shade link/],
  ["a saved place in the workspace link", h => h.replace('href="/my/" data-goatcounter-click="home-my"', 'href="/my/?city=akola" data-goatcounter-click="home-my"'), /My Common Shade link|saved work/],
  ["the school group missing", h => h.replace(`href="${T.DO.school.href}"`, 'href="/solutions/together/"'), /school/],
  ["an investment task pointing at a placeholder", h => h.replace('href="/plan/investment/compare/"', 'href="/plan/"'), /investment tasks/],
  ["a count dropped from the opening", h => h.replace(/(<ul class="hp-counts">[\s\S]*?)<li><a [^>]*><b>[\d,]+<\/b><span>Sources<\/span><\/a><\/li>/, "$1"), /linked measures/],
  ["an investment task missing", h => h.replace(/<li><a href="\/plan\/investment\/indicators\/"[^>]*><span>[^<]*<\/span><\/a><\/li>/, ""), /investment tasks/],
  ["a coming-soon card", h => h.replace('<div class="hp-routes">', '<div class="hp-routes"><p>Resilience finance: coming soon</p>'), /announces or links/],
  ["a disabled link", h => h.replace('<div class="hp-routes">', '<div class="hp-routes"><a href="#" aria-disabled="true">Appraise</a>'), /announces or links/],
  ["the field visit missing", h => h.replace(/<li><h3><a class="hp-arrow" href="\/plan\/field-check\/"[\s\S]*?<\/li>/, ""), /Prepare a field visit/],
  ["the funding case sent to /fund/", h => h.replace('href="/plan/investment/review/" data-goatcounter-click="home-do-review"', 'href="/fund/" data-goatcounter-click="home-do-review"'), /Review a funding case/],
  ["the market link without its case", h => h.replace('href="/fund/heat-finance-lab/workspace/?case=market"', 'href="/fund/heat-finance-lab/workspace/"'), /market case/],
  ["the earlier anchor removed", h => h.replace(/<span id="climate-to-capital"><\/span>/, ""), /earlier anchor/],
  ["the pilot status removed", h => h.replace(/<p class="hp-c2c__s">[^<]*<\/p>/, ""), /status line/],
  ["the field visit only in a script", h => h.replace(/<li><h3><a class="hp-arrow" href="\/plan\/field-check\/"[\s\S]*?<\/li>/, "").replace('<ul class="hp-dec">', '<script>/*<a href="/plan/field-check/">Prepare a field visit</a>*/</script><ul class="hp-dec">'), /Prepare a field visit/],
  ["the field visit only in a closed disclosure", h => h.replace(/<li><h3><a class="hp-arrow" href="\/plan\/field-check\/"[\s\S]*?<\/li>/, "").replace("<summary>Investment assessment tools</summary><ul>", '<summary>Investment assessment tools</summary><ul><li><a href="/plan/field-check/">Prepare a field visit</a></li>'), /Prepare a field visit/],
  ["the decisions out of order", h => h.replace(/(<li><h3><a class="hp-arrow" href="\/plan\/field-check\/"[\s\S]*?<\/li>)(<li>[\s\S]*?<\/li>)/, "$2$1"), /not in the order/],
  ["the wider picture missing", h => h.replace(/<section class="hp-band wp"[\s\S]*?<\/section>/, ""), /wider picture/],
  ["the wider picture without its own-synthesis line", h => h.replace(/<p class="wp-note wp-note--s">[^<]*<\/p>/, ""), /wider picture lost/],
  ["a threshold stated as settled", h => h.replace('<p class="wp-note">', '<p class="wp-note">2 °C is the point of no return. '), /threshold/],
  ["the full library index requested", h => h.replace("</body>", '<script>fetch("/solutions/index.json")</script></body>'), /solutions\/index\.json/],
];
FIX.forEach(([what, f, re]) => { const broken = f(html); if (broken === html) { bad.push(`fixture "${what}" changed nothing: the contract or the page moved`); return; }
  if (!contract(broken).some(p => re.test(p))) bad.push(`the opening contract does not catch: ${what}`); });

// 9. the saved-work question (tools/home-my.js) agrees with the assessment's own reading (plan/investment/core.js) and
//    the plan's (plan-state.js), and never counts a visit, a preference or a blank
const W = require("./home-my.js").work, HIA = require("../plan/investment/core.js"), PS = require("../plan-state.js");
const ask = st => { let r; W(k => (k in st ? st[k] : null), y => { r = y; }, cb => cb(PS)); return r; };
const A = list => JSON.stringify({ format: "common-shade-heat-assessment", version: 1, rev: 1, assessments: list });
[[{}, false], [{ "cs-visits": "9", "cs-path": "city" }, false], [{ "cs-my-v1": JSON.stringify({ version: 1, refs: [], preferences: { compare: false } }) }, false],
 [{ "cs-my-v1": JSON.stringify({ version: 1, refs: [{ type: "city", id: "akola" }] }) }, true], [{ "cs-my-v1": "{broken" }, false],
 [{ "cs-my-v1": JSON.stringify({ version: 9, refs: [{ type: "city", id: "akola" }] }) }, false], [{ "cs-opp-saved": '["a-listing"]' }, true], [{ "cs-opp-saved": "[]" }, false],
 [{ "cs-signals-saved": '["sig-x"]' }, true], [{ "cs-opp-searches": '["?view=funding"]' }, true], [{ "cs-opp-searches": '["not a search"]' }, false],
 [{ "bth-plan-v1": JSON.stringify({ levers: [] }) }, false], [{ "bth-plan-v1": JSON.stringify({ levers: ["hap"] }) }, true], [{ "bth-plan-v1": JSON.stringify({ levers: [], place: "Akola" }) }, true],
 [{ "bth-plan-v1": JSON.stringify({ levers: [], finance: { needs: { a: { route: "budget" } } } }) }, true], [{ "bth-plan-v1": "{" }, false], [{ "bth-plan-v1": JSON.stringify({ version: 2, levers: ["hap"] }) }, false],
 [{ "cs-national-workbook": JSON.stringify({ country: "", actions: [{}] }) }, false]].forEach(([st, want], i) => { if (ask(st) !== want) bad.push(`saved-work fixture ${i + 1} reads ${!want}, expected ${want}`); });
[[], [{ id: "a1" }], [{ id: "a1", title: "x" }], [{ id: "a1", title: "  " }], [{ id: "a1", groups: [{ id: "g", name: "x" }] }], [{ id: "a1", indicators: { selected: ["i1"] } }],
 [{ id: "a1", domains: { d1: { state: "unanswered" } } }], [{ id: "a1", domains: { d1: { state: "barrier" } } }], [{ id: "a1", warning: { action: "x" } }],
 [{ id: "a1", indicators: { selected: ["ind-reach"] } }], [{ id: "a1", domains: { d1: { state: "reported" } } }], [{ id: "a1", domains: { d11: { state: "reported" } } }],
 [{ id: "a1", domains: { d2: { answer: "  " } } }], [{ id: "a1", sector: "water" }], [{ id: "a1", sector: "space" }], [{ id: "A 1", title: "x" }]].forEach((list, i) => {
  const t = A(list), core = HIA.readStore(t).state === "work", home = ask({ "cs-heat-assessment-v1": t });
  if (core !== home) bad.push(`assessment fixture ${i + 1}: the homepage reads ${home}, the assessment's own reading is ${core}`); });
if (ask({ "cs-heat-assessment-v1": A([{ id: "a1", title: "x" }]).replace("common-shade-heat-assessment", "other") })) bad.push("an assessment store of another format counts as saved work");

if (bad.length) { console.log(bad.map(b => "  FAIL " + b).join("\n")); console.log(`home check: ${bad.length} problem(s)`); process.exit(1); }
console.log(`home check passed: map matches the data (${got.size} dots, ${gotL.size} break points), ${links.length} links reach pages, old addresses forward to /story/, ${Math.round(kb)} KB`);
