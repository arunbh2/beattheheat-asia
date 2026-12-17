#!/usr/bin/env node
// Common Shade: the three Fund lenses (/fund/public-finance/, /fund/banks-regulators/, /fund/private-capital/, built by
// tools/build-fund-lenses.js from tools/fund-lenses-text.js) and the lenses grid on /understand/. Checks that a line or
// table row shows only when verify-sources.yml found every term it rests on (batch 2026-12-fund-lenses), that every
// document on the owner's lists is staged here or kept under its earlier id and linked only once checked, that tables
// are accessible, that the pages link each other, Paying when heat strikes and the lenses grid, that the grid has its
// six cards, that the menus hold them, that llms-full.txt carries the same words, that the open data slices stay
// under 100 KB without the shared summaries, that search holds one record each, and the voice.
"use strict";
const fs = require("fs"), path = require("path");
const ROOT = path.join(__dirname, ".."), read = p => fs.readFileSync(path.join(ROOT, p), "utf8");
const T = require("./fund-lenses-text.js"), G = require("./source-gate.js"), B = require("./build-fund-lenses.js");
let fails = 0; const ok = (c, m, fix) => { console.log(`  ${c ? "ok  " : "FAIL"} ${m}${c || !fix ? "" : `\n       fix: ${fix}`}`); if (!c) fails++; };
const BUILD = "node tools/build-static.js", STAGE = "node research/2026-12/fund-lenses/stage.js", TXT = "reword in tools/fund-lenses-text.js";
const plain = h => h.replace(/<[^>]+>/g, " ").replace(/&amp;/g, "&").replace(/&#39;|&rsquo;/g, "'").replace(/&quot;/g, '"').replace(/\s+/g, " ");

// the gate on fixtures
ok(!T.ok({ text: "", terms: ["a term no document holds 0xC0FFEE"], src: ["fin-2024-rbi-climate-vast"] }), "a line whose term was not found is held back", "keep ok() in tools/fund-lenses-text.js going through G.found");
ok(!T.ok({ text: "", terms: ["heat"], src: ["no-such-source"] }), "a line citing a source that is not staged is held back");
ok(!T.ok({ text: "", terms: [], src: ["fin-2024-rbi-climate-vast"] }), "a line that names no term is held back");
// a primary-text line replaces the line it names (over) only once its own terms are found; until then the earlier line stays
{ const old = { text: "old", terms: ["Taken"], src: ["fin-2024-rbi-climate-vast"], key: "k", over: null }, okNew = { text: "new", terms: G.get("fin-2024-rbi-climate-vast") ? G.get("fin-2024-rbi-climate-vast").expect.slice(0, 1) : [], src: ["fin-2024-rbi-climate-vast"], key: null, over: "k" };
  const heldNew = Object.assign({}, okNew, { terms: ["a term no document holds 0xC0FFEE"] }), oldOk = Object.assign({}, old, { terms: okNew.terms });
  ok(T.ok(okNew) && T.gate([oldOk, okNew]).shown.map(c => c.text).join() === "new" && !T.gate([oldOk, okNew]).held.length, "a passing primary-text line replaces the line it names", "keep gate() in tools/fund-lenses-text.js dropping a line whose key a passing over names");
  ok(T.gate([oldOk, heldNew]).shown.map(c => c.text).join() === "old", "a primary-text line whose terms were not found leaves the earlier line in place", "keep gate() replacing only on a passing over"); }
const KEYS = T.EVERY().filter(c => c.key).map(c => c.key);
ok(new Set(KEYS).size === KEYS.length && T.EVERY().filter(c => c.over).every(c => KEYS.includes(c.over)), "every replacing line names an existing line, and keys are unique", TXT);

// staging: every document on both lists, every line's terms
const D = B.documents(ROOT);
const staged = JSON.parse(read("data/inbox/2026-12-fund-lenses/sources.json")), byId = new Map(staged.map(s => [s.id, s]));
const lost = D.filter(d => !(T.ALIAS[d.id] ? G.get(T.ALIAS[d.id]) : d.id.startsWith("nx-") ? G.get(d.id) : byId.has(d.id)));
ok(!lost.length, `every document on the two lists is staged, or kept under its earlier id (${D.length})${lost.length ? `; missing: ${lost.map(d => d.id).join(", ")}` : ""}`, STAGE);
const unstaged = T.EVERY().filter(c => c.src.every(s => { const g = G.get(s); return !g || !c.terms.every(t => (g.expect || []).includes(t)); }));
ok(!unstaged.length, `every line's terms are staged with its source${unstaged.length ? `; not: ${unstaged[0].text.slice(0, 50)}` : ""}`, STAGE);
const urls = D.map(d => d.url.replace(/\/$/, "")); ok(new Set(urls).size === urls.length, "no document appears twice in the lists (by address)", "remove the duplicate from the shared list copy");

for (const p of T.PAGES) {
  const f = `${p.slug}/index.html`;
  if (!fs.existsSync(path.join(ROOT, f))) { ok(false, `/${p.slug}/ is built`, BUILD); continue; }
  const H = read(f), txt = plain(H);
  const shownL = T.gate(T.ALL(p)).shown, wrong = T.ALL(p).filter(c => shownL.includes(c) !== txt.includes(c.text));
  ok(!wrong.length, `/${p.slug}/ shows exactly the lines whose terms were found (${T.gate(T.ALL(p)).shown.length} of ${T.ALL(p).length})${wrong.length ? `; wrong: ${wrong[0].text.slice(0, 50)}` : ""}`, BUILD);
  const docs = D.filter(d => d.page === `/${p.slug}/`), bad = docs.filter(d => (d.status === "checked") !== H.includes(`href="${d.url.replace(/&/g, "&amp;")}"`));
  ok(docs.length > 0 && !bad.length, `/${p.slug}/ lists its ${docs.length} documents and links each exactly when it is checked${bad.length ? `; wrong: ${bad[0].id}` : ""}`, BUILD);
  ok(H.includes("Common Shade's reading, not the documents'") && p.READING.every(([t]) => txt.includes(t.slice(0, 60))), `/${p.slug}/ shows the reading whole and labelled as Common Shade's`, BUILD);
  ok(H.includes("Proposals, not findings") && p.PROPOSALS.every(t => txt.includes(t.slice(0, 60))), `/${p.slug}/ labels its proposals`, BUILD);
  ok(txt.includes(T.READ.advice.slice(0, 60)) && [1, 2, 3].every(k => txt.includes(T.TIERS[k].slice(0, 50))), `/${p.slug}/ carries the note on reading, the three kinds of document and the not-advice line`, BUILD);
  ok(H.includes('href="/understand/#lenses"') && /class="cs-kicker"><a href="\/understand\/#lenses">/.test(H), `/${p.slug}/ has the kicker back to Understand's lenses`, BUILD);
  ok(T.PAGES.filter(x => x !== p).every(x => H.includes(`href="/${x.slug}/"`)) && H.includes('href="/paying-when-heat-strikes/"'), `/${p.slug}/ links the other two lenses and Paying when heat strikes`, BUILD);
  const tables = [...H.matchAll(/<table[\s\S]*?<\/table>/g)].map(m => m[0]), wraps = (H.match(/<div class="(?:br-tablewrap|uhr-wrap)" role="region" aria-label="[^"]+" tabindex="0">/g) || []).length;
  ok(tables.every(t => /<th scope="col">/.test(t) && !/<th(?! scope="(?:col|row)")[ >]/.test(t)) && wraps === tables.length, `/${p.slug}/ tables have column headers with scope and a labelled, focusable scrolling region (${tables.length})`, BUILD);
  ok(!/google\.com\/search/.test(H), `/${p.slug}/ has no search-engine links in place of pages`, "link the page itself");
}

// links resolve
const links = [...T.PAGES.flatMap(p => p.READING.flatMap(([, l]) => l)), ...T.LINKS, ...T.LENSES.cards.map(c => [c.u])].map(([u]) => u.split("#")[0]).filter(u => u !== "/");
const dead = [...new Set(links)].filter(u => !fs.existsSync(path.join(ROOT, u.replace(/^\//, ""), "index.html")));
ok(!dead.length, `every Common Shade link resolves${dead.length ? `; not: ${dead.join(", ")}` : ""}`, "point the link at a published page");

// the lenses grid on /understand/
const U = read("understand/index.html");
ok(U.includes(`id="${T.LENSES.id}"`) && T.LENSES.cards.every(c => U.includes(`href="${c.u}"`)), `/understand/ carries the lenses grid with its ${T.LENSES.cards.length} cards`, BUILD);
ok(T.LENSES.cards.length === 6 && T.LENSES.cards.filter(c => c.tag === "Fund").length === 3 && new Set(T.LENSES.cards.map(c => c.u)).size === 6, "the grid has six cards, three of them tagged as Fund pages, with no route twice", "keep LENSES.cards at the three Understand lenses and the three Fund lenses");
ok(!fs.existsSync(path.join(ROOT, "understand", "public-finance")) && !fs.existsSync(path.join(ROOT, "understand", "banks-regulators")) && !fs.existsSync(path.join(ROOT, "understand", "private-capital")), "no copies of the Fund pages under /understand/", "link the /fund/ pages from the grid instead");

// the menu
const nav = JSON.parse(read("data/site/nav.json")), fund = nav.groups.find(g => g.hub === "/fund/"), und = nav.groups.find(g => g.hub === "/understand/");
const five = fund ? [fund.lead[0], ...fund.items.filter(i => i[3] === 1).map(i => i[0])] : [];
ok(JSON.stringify(five) === JSON.stringify(["/paying-when-heat-strikes/", "/fund/public-finance/", "/fund/banks-regulators/", "/fund/private-capital/", "/opportunities/"]), "the Fund menu is Paying when heat strikes, the three lenses and Heat Opportunities", "set the Fund group's lead and tier 1 items in data/site/nav.json");
const ufive = und ? [und.lead[0], ...und.items.filter(i => i[3] === 1).map(i => i[0])] : [];
ok(JSON.stringify(ufive) === JSON.stringify(["/story/#explore", "/story/#loops", "/understand/cooling-trap/", "/understand/food-and-agriculture/", "/heat-and-security/"]), "the Understand menu is Systems and consequences, Vicious cycles and break points, The cooling trap, Food, seeds and cold chains, and Heat and security", "set the Understand group's lead and tier 1 items in data/site/nav.json");
ok(!!und && und.items.some(i => i[0] === "/understand/#lenses"), "the Understand hub still lists the lenses grid", "keep /understand/#lenses as a tier 2 item of the Understand group");

// llms, search, share, data
const L = read("llms-full.txt");
const lw = T.PAGES.flatMap(p => T.gate(T.ALL(p)).shown).filter(c => !L.includes(c.text));
ok(T.PAGES.every(p => L.includes(`## ${p.title}`) && p.READING.every(([t]) => L.includes(t))) && L.includes(`## ${T.LENSES.h}`) && !lw.length, "llms-full.txt carries the lenses, each page's lines and reading word for word", BUILD);
ok(T.PAGES.every(p => read("llms.txt").includes(`/${p.slug}/`)), "llms.txt lists the three pages", BUILD);
const S = JSON.parse(read("search-index.json")), rec = u => (S.items || S).filter(x => x.u === u);
ok(T.PAGES.every(p => rec(`/${p.slug}/`).length === 1) && rec("/understand/#lenses").length === 1, "search holds one record for each page and for the lenses grid", BUILD);
ok(["SDRF", "PFMS", "RBI", "IRDAI", "CaaS", "cat bonds", "16th Finance Commission"].every(k => (S.items || S).some(x => (x.k || "").includes(k))), "search finds the pages by the words people use (SDRF, PFMS, RBI, IRDAI, CaaS, cat bonds, the 16th Finance Commission)", "add them to KW in tools/build-pages.js");
const share = read("data/site/share.json"); ok(T.PAGES.every(p => share.includes(`"/${p.slug}/"`)), "each page has its share message", "add it to data/site/share.json");
for (const f of ["public-finance-sources", "finance-and-banking-sources"]) {
  const fp = path.join(ROOT, "data", "static", `${f}.json`), ex = fs.existsSync(fp), j = ex ? JSON.parse(fs.readFileSync(fp, "utf8")) : { sources: [] };
  ok(ex && fs.statSync(fp).size < 100 * 1024 && j.sources.length > 0 && j.sources.every(s => !("takeaway" in s) && s.url && s.check), `data/static/${f}.json is under 100 KB, with links and checks and without the shared summaries`, BUILD);
}
const SRC = read("sources/index.html"); ok(SRC.includes('id="fund-lenses"'), "/sources/ has a group for the documents read on the lenses", BUILD);

// voice: no em dashes, should or must; no ranking words; no named people
const own = T.PAGES.flatMap(p => [p.title, p.lede, p.desc, p.TABLE.h, p.TABLE.lede, ...T.ALL(p).map(c => c.text), ...p.READING.map(([t]) => t), ...p.PROPOSALS, ...p.SECTIONS.flatMap(s => [s.h, s.lede])])
  .concat([T.READ.body, T.READ.advice, ...T.LIMITS, T.LENSES.h, T.LENSES.lede, ...T.LENSES.cards.map(c => c.d)]).join(" ");
ok(!/—|\bshould\b|\bmust\b/i.test(own), "no em dashes, should or must in the pages' own words", TXT);
ok(!/\b(best|worst(?!-case)|strongest|weakest|frontrunners?|leading|lagging|largest|best-in-class|top \d+|highest-leverage)\b/i.test(own), "no ranking words", TXT);

// documents added after the owner's two lists (research/2026-12/fund-lenses/added-sources.json) reach their page, the open data and the batch
{ const added = JSON.parse(fs.readFileSync(path.join(ROOT, "research", "2026-12", "fund-lenses", "added-sources.json"), "utf8")).sources;
  const staged = JSON.parse(fs.readFileSync(path.join(ROOT, "data", "inbox", "2026-12-fund-lenses", "sources.json"), "utf8"));
  for (const d of added) {
    const page = fs.readFileSync(path.join(ROOT, d.target_page.replace(/^\//, ""), "index.html"), "utf8");
    const open = JSON.parse(fs.readFileSync(path.join(ROOT, "data", "static", `${d.list}.json`), "utf8")).sources;
    ok(page.includes(d.title.replace(/&/g, "&amp;")), `added document listed on ${d.target_page}: ${d.id}`, "tools/build-fund-lenses.js documents() reads added-sources.json");
    ok(open.some(r => r.id === d.id), `added document in data/static/${d.list}.json: ${d.id}`);
    ok(staged.some(r => r.id === d.id), `added document staged for the source check: ${d.id}`, "run node research/2026-12/fund-lenses/stage.js");
  } }
// the lenders section on /finance/ is found by its own citation (searchIndex() in tools/build-pages.js)
{ const idx = JSON.parse(fs.readFileSync(path.join(ROOT, "search-index.json"), "utf8")), e = idx.find(x => x.u === "/finance/#fin-lenders");
  ok(e && /Mongabay/.test(e.k), "search finds 'When heat reaches lenders' by its citation", "add FINANCE to D in tools/build-pages.js"); }

// "When heat reaches lenders" on /finance/: each figure shows only once its terms were found (tools/finance-lenders.js)
{ const FL = require("./finance-lenders.js"), raw = JSON.parse(read("data/core/FINANCE.json")).lenders, FIX = "add the line's terms to tools/finance-lenders.js, then run " + STAGE;
  const noTerms = [...raw.facts.filter(f => !FL.FACTS[FL.KEY(f)]).map(FL.KEY), ...raw.helps.filter(h => !FL.HELPS[h.name]).map(h => h.name)];
  ok(!noTerms.length, `every lenders figure names the terms it rests on (${raw.facts.length + raw.helps.length})${noTerms.length ? `; none for: ${noTerms.join(", ")}` : ""}`, FIX);
  const st = byId.get(FL.SRC), miss = FL.terms().filter(t => !(st && st.expect || []).includes(t));
  ok(!miss.length, `the lenders terms are staged with the commentary${miss.length ? `; not: ${miss[0]}` : ""}`, STAGE);
  const fake = FL.apply({ lenders: Object.assign({}, raw, { facts: [...raw.facts, "A made-up figure no source holds 0xC0FFEE"] }) });
  ok(fake.held.some(h => /0xC0FFEE|A made-up figure/.test(h)), "a lenders figure with no terms is held back", "keep apply() holding lines with no entry");
  const shown = FL.apply(JSON.parse(read("data/core/FINANCE.json"))).F.lenders, page = plain(read("paying-for-protection/index.html")), dj = read("data.js");
  const wrong = raw.facts.filter(f => shown.facts.includes(f) !== page.includes(plain(f).slice(0, 60).trim()));
  ok(!wrong.length, `/finance/ shows exactly the lenders figures whose terms were found (${shown.facts.length} of ${raw.facts.length})${wrong.length ? `; wrong: ${wrong[0].slice(0, 50)}` : ""}`, BUILD);
  const ctx = {}; require("vm").runInNewContext(dj + ";this.F=FINANCE", ctx); const inData = JSON.stringify(ctx.F.lenders);
  ok(raw.facts.filter(f => !shown.facts.includes(f)).every(f => !inData.includes(f.slice(0, 40))), "data.js carries no held lenders figure in FINANCE", BUILD); }
// the commentary is credited to its outlet and date, never to a person (labels, glossary, film card, narration, captions)
{ const label = JSON.parse(read("data/core/FINANCE.json")).lenders.source.label, glos = JSON.parse(read("data/core/GLOSSARY.json"));
  const credits = [label, ...JSON.stringify(glos).match(/"label":\s*"[^"]*Mongabay[^"]*"/g) || []];
  const film = [read("tools/films/heat-and-lenders.html"), read("tools/films/heat-and-lenders.narration.json"), read("media/films/heat-and-lenders.en.vtt")].join(" ");
  ok(credits.every(c => /(^|")Mongabay India, commentary, 29 June 2026/.test(c.replace(/^"label":\s*/, ""))) && !/commentary by /.test(film),
    "the Mongabay commentary is credited to its outlet and date, with no personal name", "label it 'Mongabay India, commentary, 29 June 2026' and say 'a commentary in Mongabay India' in the film"); }

console.log(fails ? `\n${fails} failed` : "\nfund lenses: all checks passed");
process.exit(fails ? 1 : 0);
