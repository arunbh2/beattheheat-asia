#!/usr/bin/env node
// Common Shade: the two system lenses in Understand (/understand/cooling-trap/ and /understand/food-and-agriculture/, built
// by tools/build-system-lenses.js from tools/system-lenses-text.js) and what they weave into the rest of the site. Checks
// that a line or table row shows only when verify-sources.yml found every term it rests on (batch 2026-12-system-lenses,
// or the earlier id a document keeps), that every document on the owner's two lists is staged and linked only once
// checked, that tables are accessible, that every link and solution anchor resolves, the Understand menu's five links and
// the six-card lenses grid, that the pages exist once, llms-full.txt, search, the share messages, the open data slices,
// the foodshed lines on city pages, "Read the lens" on the loops page, the cooling tiers in the solutions library, the
// Signals topic filter and records, the open questions on the learning agenda, the /sources/ group, no stray citation
// markers, and the voice.
"use strict";
const fs = require("fs"), path = require("path");
const ROOT = path.join(__dirname, ".."), read = p => fs.readFileSync(path.join(ROOT, p), "utf8"), has = p => fs.existsSync(path.join(ROOT, p));
const T = require("./system-lenses-text.js"), G = require("./source-gate.js"), B = require("./build-system-lenses.js");
let fails = 0; const ok = (c, m, fix) => { console.log(`  ${c ? "ok  " : "FAIL"} ${m}${c || !fix ? "" : `\n       fix: ${fix}`}`); if (!c) fails++; };
const BUILD = "node tools/build-static.js", STAGE = "node research/2026-12/system-lenses/stage.js", TXT = "reword in tools/system-lenses-text.js";
const plain = h => h.replace(/<[^>]+>/g, " ").replace(/&amp;/g, "&").replace(/&#39;|&rsquo;/g, "'").replace(/&quot;/g, '"').replace(/\s+/g, " ");

// the gate on fixtures
ok(!T.ok({ text: "", terms: ["a term no document holds 0xC0FFEE"], src: ["agri-2026-irri-hybrid-rice"] }), "a line whose term was not found is held back", "keep ok() in tools/system-lenses-text.js going through G.found");
ok(!T.ok({ text: "", terms: ["heat"], src: ["no-such-source"] }), "a line citing a source that is not staged is held back");
ok(!T.ok({ text: "", terms: [], src: ["agri-2026-irri-hybrid-rice"] }), "a line that names no term is held back");
// a primary-text line replaces the line it names (over) only once its own terms are found; until then the earlier line stays
{ const S0 = "agri-2026-irri-hybrid-rice", t0 = G.get(S0) ? G.get(S0).expect.slice(0, 1) : [];
  const oldOk = { text: "old", terms: t0, src: [S0], key: "k", over: null }, okNew = { text: "new", terms: t0, src: [S0], key: null, over: "k" };
  const heldNew = Object.assign({}, okNew, { terms: ["a term no document holds 0xC0FFEE"] });
  ok(T.ok(okNew) && T.gate([oldOk, okNew]).shown.map(c => c.text).join() === "new" && !T.gate([oldOk, okNew]).held.length, "a passing primary-text line replaces the line it names", "keep gate() in tools/system-lenses-text.js dropping a line whose key a passing over names");
  ok(T.gate([oldOk, heldNew]).shown.map(c => c.text).join() === "old", "a primary-text line whose terms were not found leaves the earlier line in place", "keep gate() replacing only on a passing over"); }
const KEYS = T.EVERY().filter(c => c.key).map(c => c.key);
ok(new Set(KEYS).size === KEYS.length && T.EVERY().filter(c => c.over).every(c => KEYS.includes(c.over)), "every replacing line names an existing line, and keys are unique", "give each key one line, and point each over at a key in tools/system-lenses-text.js");

// staging: every document on both lists, every line's terms
const D = B.documents(ROOT);
const staged = JSON.parse(read("data/inbox/2026-12-system-lenses/sources.json")), byId = new Map(staged.map(s => [s.id, s]));
const lost = D.filter(d => !(T.ALIAS[d.id] ? G.get(T.ALIAS[d.id]) : byId.has(d.id) || (d.id.startsWith("nx-") && G.get(d.id))));
ok(!lost.length, `every document on the two lists is staged, or kept under its earlier id (${D.length})${lost.length ? `; missing: ${lost.map(d => d.id).join(", ")}` : ""}`, STAGE);
const unstaged = T.EVERY().filter(c => c.src.every(s => { const g = G.get(s); return !g || !c.terms.every(t => (g.expect || []).includes(t)); }));
ok(!unstaged.length, `every line's terms are staged with its source${unstaged.length ? `; not: ${unstaged[0].text.slice(0, 50)}` : ""}`, STAGE);
const urls = D.map(d => d.url.replace(/\/$/, "")); ok(new Set(urls).size === urls.length, "no document appears twice in the lists (by address)", "remove the duplicate from the shared list copy");

const anchorsOk = (H, u) => { const [p, a] = u.split("#"); if (!a || p === "") return true; const f = path.join(p.replace(/^\//, ""), "index.html"); return has(f) && read(f).includes(`id="${a}"`); };
for (const p of T.PAGES) {
  const f = `${p.slug}/index.html`;
  if (!has(f)) { ok(false, `/${p.slug}/ is built`, BUILD); continue; }
  const H = read(f), txt = plain(H);
  const shownL = T.gate(T.ALL(p)).shown, wrong = T.ALL(p).filter(c => shownL.includes(c) !== txt.includes(c.text));
  ok(!wrong.length, `/${p.slug}/ shows exactly the lines whose terms were found (${T.gate(T.ALL(p)).shown.length} of ${T.ALL(p).length})${wrong.length ? `; wrong: ${wrong[0].text.slice(0, 50)}` : ""}`, BUILD);
  const docs = D.filter(d => d.page === `/${p.slug}/`), bad = docs.filter(d => (d.status === "checked") !== H.includes(`href="${d.url.replace(/&/g, "&amp;")}"`));
  ok(docs.length > 0 && !bad.length, `/${p.slug}/ lists its ${docs.length} documents and links each exactly when it is checked${bad.length ? `; wrong: ${bad[0].id}` : ""}`, BUILD);
  ok(H.includes("Common Shade's reading, not the documents'") && p.READING.every(([t]) => txt.includes(t.slice(0, 60))), `/${p.slug}/ shows the reading whole and labelled as Common Shade's`, BUILD);
  ok(H.includes("Proposals, not findings") && p.PROPOSALS.every(t => txt.includes(t.slice(0, 60))), `/${p.slug}/ labels its proposals`, BUILD);
  ok((p.QUESTIONS || []).every(q => H.includes(`id="${q.id}"`)) && H.includes('href="/evidence-map/#learning"'), `/${p.slug}/ shows its open questions and links the learning agenda`, BUILD);
  ok([1, 2, 3].every(k => txt.includes(T.TIERS[k].slice(0, 50))) && txt.includes(T.READ.advice.slice(0, 60)), `/${p.slug}/ carries the three kinds of document and the not-advice line`, BUILD);
  ok(H.includes('href="/understand/#lenses"') && /class="cs-kicker"><a href="\/understand\/#lenses">Understand <span aria-hidden="true">·<\/span>/.test(H), `/${p.slug}/ sits in Understand, with the kicker back to the lenses grid`, BUILD);
  ok(T.PAGES.filter(x => x !== p).every(x => H.includes(`href="/${x.slug}/"`)) && T.LINKS.every(([u]) => H.includes(`href="${u}"`)), `/${p.slug}/ links the other system lens, Heat and security, and the Fund lenses`, BUILD);
  const own = H.replace(/<!--hc-[\s\S]*?<!--\/hc-[^>]*-->/g, ""); // the heat check's own table is checked by tools/check-heat-checks.js
  const tables = [...own.matchAll(/<table[\s\S]*?<\/table>/g)].map(m => m[0]), wraps = (H.match(/<div class="br-tablewrap" role="region" aria-label="[^"]+" tabindex="0">/g) || []).length;
  ok(tables.length > 0 && tables.every(t => /<th scope="col">/.test(t) && !/<th(?! scope="col")[ >]/.test(t)) && wraps === tables.length, `/${p.slug}/ tables have column headers with scope and a labelled, focusable scrolling region (${tables.length})`, BUILD);
  ok(/CC BY 4\.0/.test(H), `/${p.slug}/ states its licence`, BUILD);
  ok(!/\[span_\d+\]|\[cite|\(start_span\)|\(end_span\)/.test(H), `/${p.slug}/ carries no stray citation markers from the drafts`, TXT);
  ok((H.match(/<link rel="canonical"/g) || []).length === 1, `/${p.slug}/ has one canonical address`, BUILD);
  const go = [...(p.TABLE.go || []), ...p.SECTIONS.flatMap(s => s.go || [])].map(([u]) => u);
  ok(go.every(u => anchorsOk(H, u)), `/${p.slug}/ links to solutions and pages that exist, to the card itself${go.filter(u => !anchorsOk(H, u)).length ? `; not: ${go.filter(u => !anchorsOk(H, u)).join(", ")}` : ""}`, "point the link at a published solution card id");
}

// links resolve; no copies of the pages
const links = [...T.PAGES.flatMap(p => p.READING.flatMap(([, l]) => l)), ...T.LINKS, ...Object.values(T.LOOP_READ).flat(), T.FOODSHED.link].map(([u]) => u.split("#")[0]).filter(u => u !== "/");
const dead = [...new Set(links)].filter(u => !has(path.join(u.replace(/^\//, ""), "index.html")));
ok(!dead.length, `every Common Shade link resolves${dead.length ? `; not: ${dead.join(", ")}` : ""}`, "point the link at a published page");
ok(!has("cooling-trap/index.html") && !has("food-and-agriculture/index.html") && !has("understand/heat-and-security/index.html"), "each lens exists at one address only", "link the canonical page instead of copying it");

// the menu and the grid
const nav = JSON.parse(read("data/site/nav.json")), und = nav.groups.find(g => g.hub === "/understand/");
const five = und ? [und.lead, ...und.items.filter(i => i[3] === 1)].map(i => i[0]) : [];
ok(JSON.stringify(five) === JSON.stringify(["/story/#explore", "/story/#loops", "/understand/cooling-trap/", "/understand/food-and-agriculture/", "/heat-and-security/"]), "the Understand menu holds exactly its five links, in order", "set the Understand group's lead and tier 1 items in data/site/nav.json");
const L = require("./fund-lenses-text.js").LENSES, U = read("understand/index.html");
ok(L.cards.length === 6 && L.cards.slice(0, 3).map(c => c.u).join(" ") === "/understand/cooling-trap/ /understand/food-and-agriculture/ /heat-and-security/" && L.cards.filter(c => c.tag === "Fund").length === 3, "the lenses grid holds the three Understand lenses first, then the three Fund lenses", "set LENSES.cards in tools/fund-lenses-text.js");
ok(L.cards.every(c => U.includes(`href="${c.u}"`)), "/understand/ shows all six cards", BUILD);

// llms, search, share, data
const LF = read("llms-full.txt");
const lw = T.PAGES.flatMap(p => T.gate(T.ALL(p)).shown).filter(c => !LF.includes(c.text));
ok(T.PAGES.every(p => LF.includes(`## ${p.title}`) && p.READING.every(([t]) => LF.includes(t))) && !lw.length, `llms-full.txt carries each page's lines and reading word for word${lw.length ? `; missing: ${lw[0].text.slice(0, 50)}` : ""}`, BUILD);
ok(T.PAGES.every(p => read("llms.txt").includes(`/${p.slug}/`)), "llms.txt lists both pages", BUILD);
const S = JSON.parse(read("search-index.json")), items = S.items || S, rec = u => items.filter(x => x.u === u);
ok(T.PAGES.every(p => rec(`/${p.slug}/`).length === 1), "search holds one record for each page", BUILD);
const KW = ["cooling trap", "BLDC", "ISEER", "MEPS", "Kigali", "R-290", "cool roof", "district cooling", "wheat", "rice", "dairy", "poultry", "aquaculture", "cold chain", "packhouse", "PMFBY", "RWBCIS", "food inflation", "sticky seeds", "El Niño"];
const miss = KW.filter(k => !T.PAGES.some(p => (rec(`/${p.slug}/`)[0] || {}).k && rec(`/${p.slug}/`)[0].k.toLowerCase().includes(k.toLowerCase())));
ok(!miss.length, `search finds the pages by the words people use${miss.length ? `; missing: ${miss.join(", ")}` : ""}`, "add them to KW in tools/build-pages.js");
const share = read("data/site/share.json"); ok(T.PAGES.every(p => share.includes(`"/${p.slug}/"`)), "each page has its share message", "add it to data/site/share.json");
for (const [f] of B.LISTS) {
  const fp = path.join(ROOT, "data", "static", `${f}.json`), ex = fs.existsSync(fp), j = ex ? JSON.parse(fs.readFileSync(fp, "utf8")) : { sources: [] };
  ok(ex && fs.statSync(fp).size < 100 * 1024 && j.sources.length > 0 && j.sources.every(s => !("takeaway" in s) && s.url && s.check), `data/static/${f}.json is under 100 KB, with links and checks and without the shared summaries`, BUILD);
}
const SRC = read("sources/index.html"); ok(SRC.includes('id="system-lenses"'), "/sources/ has a group for the documents read on the system lenses", BUILD);

// woven in: city pages, loops, solutions, Signals, learning agenda
for (const c of T.FOODSHED.cities) { const f = `cities/${c}/index.html`; ok(has(f) && (read(f).match(/<!--fs-ctx-->/g) || []).length === 1, `/cities/${c}/ carries one foodshed line`, BUILD); }
const LO = read("loops/index.html"); ok(Object.values(T.LOOP_READ).flat().every(([u]) => LO.includes(`href="${u}"`)), "the loops page links each lens from its cycle", BUILD);
const SOL = read("solutions/index.html") + require("./solution-pages.js").cardsHtml(), tiers = (SOL.match(/data-tier="(passive|low|high)"/g) || []);
ok(["passive", "low", "high"].every(t => SOL.includes(`data-tier="${t}"`)) && SOL.includes(T.TIER_NOTE.slice(0, 60).replace(/'/g, "&#39;")) || SOL.includes(T.TIER_NOTE.slice(0, 60)), `the solutions library labels cooling solutions by tier, with the caveat (${tiers.length} labels)`, BUILD);
ok(SOL.includes('href="/understand/cooling-trap/#tiers"'), "each tier label links the three tiers on the cooling trap", BUILD);
const SG = JSON.parse(read("data/site/signals.json")).signals, topical = SG.filter(s => (s.topics || []).length);
ok(topical.every(s => (s.topics || []).every(t => t in require("./signals-text.js").TOPICS)), "every Signals topic is one the filter knows", "add it to TOPICS in tools/signals-text.js");
ok(topical.filter(s => s.topics.includes("food")).length > 0 && /<select name="topic"[^>]*>[\s\S]*?value="food"/.test(read("signals/index.html")), "Signals has a Topic filter with Food and agriculture", BUILD);
ok(/"topic"/.test(read("signals/signals.js")), "the Signals script filters by topic", "add topic to FIELDS in signals/signals.js");
ok(topical.filter(s => s.read).every(s => s.sources.every(x => staged.some(y => y.url === x.url) ? G.passed(staged.find(y => y.url === x.url).id) : true)), "every new Signals record cites a source that passed the check", "drop the record or wait for its source to pass");
const LA = JSON.parse(read("data/site/learning.json")).questions;
ok(T.PAGES.flatMap(p => p.QUESTIONS || []).every(q => LA.some(x => x.id === q.id && x.status && x.loop === q.loop)), "the open questions are on the learning agenda", "add them to data/site/learning.json");

// the map tells the cooling and food stories (research/2026-12/map-cooling-food/): cycles close, routes run on real
// links, every new lever and consequence rests on sources that passed, and the lens pages, loops page and city lines show it
{
  const core = f => JSON.parse(read(`data/core/${f}.json`)), LK = core("LINKS"), LO = core("LOOPS"), ST = core("STORIES"), LV = core("LEVERS"), CO = core("CONSEQUENCES");
  const edge = new Set([...LK.map(l => l[0] + ">" + l[1]), ...CO.map(c => c.sys + ">" + c.id), ...core("SYSTEMS").map(s => "heat>" + s.id)]), MAPFIX = "rerun node research/2026-12/map-cooling-food/patch.js, then " + BUILD;
  const closes = l => l.path.every((id, i) => edge.has(id + ">" + l.path[(i + 1) % l.path.length]));
  for (const p of T.PAGES) {
    ok(p.MAP.cycles.every(id => LO.some(l => l.id === id && closes(l))), `${p.short}: every cycle it names is on the map and closes on real links`, MAPFIX);
    ok(p.MAP.routes.every(id => ST[id] && ST[id].steps.every(x => x.edges.every(([a, b]) => edge.has(a + ">" + b) || a === "heat"))), `${p.short}: every route it names runs on real links`, MAPFIX);
    ok(p.MAP.levers.every(id => LV.some(v => v.id === id && edge.has(v.edge.join(">")))), `${p.short}: every lever it names sits on a real link`, MAPFIX);
    const h = read(`${p.slug}/index.html`);
    ok(/id="on-the-map"/.test(h) && p.MAP.cycles.every(id => h.includes(`href="/story/#loop-${id}"`)) && p.MAP.routes.every(id => h.includes(`href="/story/#route-${id}"`)), `${p.short}: "On the map" links its cycles and routes on the map`, BUILD);
    ok(/id="moving"/.test(h) && /href="\/signals\/\?topic=/.test(h), `${p.short}: "Moving now in this field" lists Signals records with its topic`, BUILD);
  }
  const passedUrl = u => { const s = [...fs.readdirSync(path.join(ROOT, "data/inbox"))].flatMap(b => { try { return JSON.parse(read(`data/inbox/${b}/sources.json`)); } catch (e) { return []; } }).find(x => x && x.url === u); return !!(s && G.passed(s.id)) || !!(s && G.get(s.id) && G.get(s.id).opened); };
  for (const id of ["efficientac", "heatseed", "farmgatecold", "animalcool"]) { const v = LV.find(x => x.id === id);
    ok(v && v.measure && v.example && (v.watch || []).length && v.who.length, `lever ${id}: a measure, who acts, an example and a documented limit`, MAPFIX);
    ok(v && [...v.exampleSources, ...v.watch.flatMap(w => w.sources)].every(x => passedUrl(x.url)), `lever ${id}: every example and watch-out source passed the check`, MAPFIX); }
  for (const id of ["inefficientac", "distress"]) { const c = CO.find(x => x.id === id); ok(c && c.sources.length && c.sources.every(x => passedUrl(x.url)), `consequence ${id}: on the map, with sources that passed the check`, MAPFIX); }
  ok(LO.find(l => l.id === "cooling").path.includes("inefficientac") && LV.find(v => v.id === "coolbydesign").edge.join(">") === "inefficientac>uhi", "the cooling trap runs through inefficient units, and cool by design still breaks it", MAPFIX);
  ok(["squeeze4", "nightpeak"].every(id => ST[id] && ST[id].kicker === "A route, not a cycle"), "the new routes are labelled 'A route, not a cycle'", MAPFIX);
  ok(/startsWith\("route-"\)/.test(read("script.js")) && /id="routes"/.test(read("loops/index.html")), "routes open from an address on the map and are listed on the loops page", BUILD);
  ok(T.FOODSHED.cities.every(c => read(`cities/${c}/index.html`).includes(`href="${T.FOODSHED.route[0]}"`)), "the foodshed lines link the household squeeze", BUILD);
  const SG = JSON.parse(read("data/site/signals.json")).signals, cov = JSON.parse(read("research/2026-12/map-cooling-food/signals-coverage.json")).documents;
  ok(cov.filter(d => d.decision === "record").every(d => SG.some(s => s.id === d.record)), "every record the coverage audit names is on Signals", "node research/2026-12/map-cooling-food/signals.js");
  ok(["efficientac", "heatseed", "farmgatecold", "animalcool"].every(l => SG.some(s => (s.levers || []).includes(l))), "each new lever is named on at least one Signals record (Moving now on /actions/)", "name it in research/2026-12/map-cooling-food/signals.js");
}

// voice: no em dashes, should or must; no ranking words
const own = T.PAGES.flatMap(p => [p.title, p.lede, p.desc, p.TABLE.h, p.TABLE.lede, ...T.ALL(p).map(c => c.text), ...p.READING.map(([t]) => t), ...p.PROPOSALS, ...(p.QUESTIONS || []).flatMap(q => [q.q, q.have, q.could]), ...p.SECTIONS.flatMap(s => [s.h, s.lede])])
  .concat([...T.LIMITS, T.TIER_NOTE, T.FOODSHED.text]).join(" ");
ok(!/—|\bshould\b|\bmust\b/i.test(own), "no em dashes, should or must in the pages' own words", TXT);
ok(!/\b(best|worst(?!-case)|strongest|weakest|frontrunners?|leading|lagging|largest|best-in-class|top \d+|highest-leverage|most vulnerable)\b/i.test(own), "no ranking words", TXT);

console.log(fails ? `\n${fails} failed` : "\nsystem lenses: all checks passed");
process.exit(fails ? 1 : 0);
