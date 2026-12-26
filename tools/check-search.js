#!/usr/bin/env node
// Common Shade: site search (search-index.json, written by searchIndex() in tools/build-pages.js, and the search dialog in
// tools/site-nav.js). Runs the ranking code exactly as shipped (read from the built homepage) against the real index and
// checks: one record per address, no hidden folders, each family in its own group, word-boundary snippets, the guide or
// place a reader means ranked first for known queries, a typo still finding results, and the dialog's accessibility wiring.
"use strict";
const fs = require("fs"), path = require("path"), vm = require("vm");
const ROOT = path.join(__dirname, ".."), read = p => fs.readFileSync(path.join(ROOT, p), "utf8");
let fails = 0; const ok = (c, m) => { console.log(`  ${c ? "ok  " : "FAIL"} ${m}`); if (!c) fails++; };

const idx = JSON.parse(read("search-index.json"));
const count = {}; idx.forEach(x => { count[x.u] = (count[x.u] || 0) + 1; });
const dupes = Object.keys(count).filter(u => count[u] > 1);
ok(!dupes.length, `one record per address (${idx.length} records${dupes.length ? `; twice: ${dupes.slice(0, 5).join(", ")}` : ""}) - fix in searchIndex() in tools/build-pages.js`);
const hidden = idx.filter(x => /(^|\/)\.|node_modules|worktrees/.test(x.u.split("#")[0]));
ok(!hidden.length, `no hidden folders, worktrees or node_modules in the index${hidden.length ? `: ${hidden[0].u}` : ""}`);
const cityPages = new Set(JSON.parse(read("data/core/LIVE_CITIES.json")).map(c => `/cities/${c.id}/`)); // the guide at /cities/land-water-and-heat/ is not a city
ok([...cityPages].every(u => idx.some(x => x.u === u)), "every city page is in the index");
const wrongGroup = idx.filter(x => (/^\/heat-economy\/businesses\/[^/]+\/$/.test(x.u) && x.g !== "Businesses") || (cityPages.has(x.u) && x.g !== "Places"));
ok(!wrongGroup.length, `business profiles sit under Businesses and city pages under Places${wrongGroup.length ? `: ${wrongGroup[0].u} is ${wrongGroup[0].g}` : ""}`);
ok(idx.some(x => x.g === "Solutions" && /^\/solutions\/[a-z0-9_]+\/$/.test(x.u)), "solutions are searchable, each linking to its record page");
const cut = idx.filter(x => x.d.length > 140 || (x.d.endsWith("…") && /\w…$/.test(x.d) && x.d.length < 60));
ok(!cut.length, `snippets keep to 140 characters and end on a whole word with an ellipsis${cut.length ? `: ${cut[0].u}` : ""}`);

// the ranking code as shipped
const html = read("index.html");
const a = html.indexOf("var norm=function"), b = html.indexOf("function run(){");
ok(a > -1 && b > a, "the search ranking code is on the built page");
const ctx = {}; vm.createContext(ctx);
vm.runInContext(html.slice(a, b) + ";this.norm=norm;this.score=score;this.near=near;this.depth=depth;", ctx);
ctx.window = ctx; vm.runInContext(read("search-close.js"), ctx);
const search = q => {
  const w = ctx.norm(q).split(/\s+/).filter(Boolean), hay = x => ctx.norm(x.t + " " + x.d + " " + (x.k || ""));
  let hits = ctx.score(w, idx.filter(x => { const h = hay(x); return w.every(v => h.includes(v)); }));
  if (!hits.length) hits = ctx.score(w, idx.filter(x => { const h = hay(x); return w.every(v => h.includes(v) || ctx.near(v, h)); }));
  if (hits.length < 3) hits = hits.concat(ctx.CS_CLOSE(w, idx, ctx.norm, ctx.depth).filter(m => !hits.some(h => h[1] === m[1]))); // the closest pages, as run() lists them
  return hits.map(h => h[1]);
};
const first = (q, u) => { const r = search(q); ok(r.length && r[0].u === u, `"${q}" ranks ${u} first${r.length && r[0].u !== u ? ` (got ${r[0].u})` : ""}`); };
first("insurance", "/paying-when-heat-strikes/insurance/");
first("Ahmedabad", "/cities/ahmedabad/");
first("disability", "/heat-and-disability/");
["jobs", "careers", "fellowships", "grants", "tenders"].forEach(q => first(q, "/opportunities/"));   // the one place for every opportunity (December 2026)
// the homepage's decisions and the course, by the words readers use (Phase 5A.1)
[["field visit", "/plan/field-check/"], ["field sheet", "/plan/field-check/"], ["what to check on the ground", "/plan/field-check/"], ["funding case", "/plan/investment/review/"]].forEach(([q, u]) => first(q, u));
// the Heat Finance Lab surfaces in the first three for the words finance readers use; its visible title is the current name
[["Heat Finance Lab", "/fund/heat-finance-lab/"], ["heat finance", "/fund/heat-finance-lab/"], ["financing heat resilience", "/fund/heat-finance-lab/"], ["climate finance", "/fund/heat-finance-lab/"], ["adaptation finance", "/fund/heat-finance-lab/"], ["project finance", "/fund/heat-finance-lab/"], ["climate investment", "/fund/heat-finance-lab/"], ["financial modelling", "/fund/heat-finance-lab/"], ["investment readiness", "/fund/heat-finance-lab/"], ["blended finance", "/fund/heat-finance-lab/"], ["catalytic capital", "/fund/heat-finance-lab/"], ["project economics", "/fund/heat-finance-lab/"], ["financial appraisal", "/fund/heat-finance-lab/"], ["investment memorandum", "/fund/heat-finance-lab/"], ["cash flow", "/fund/heat-finance-lab/"], ["NPV", "/fund/heat-finance-lab/"], ["IRR", "/fund/heat-finance-lab/"], ["DSCR", "/fund/heat-finance-lab/"], ["climate finance course", "/fund/heat-finance-lab/"], ["Climate to Capital", "/fund/heat-finance-lab/"]].forEach(([q, u]) => { const r = search(q).slice(0, 3), hit = r.find(x => x.u === u) || (q !== "Heat Finance Lab" && r.find(x => x.u.startsWith(u))); ok(!!hit, `"${q}" shows a page of ${u} in the first three${hit ? "" : ` (got ${r.map(x => x.u).join(", ")})`}`); if (hit) ok(/Heat Finance Lab/.test(hit.t || hit.title || "") && !/Climate to Capital/.test(hit.t || hit.title || ""), `"${q}" shows the lab under its current name (${hit.t || hit.title})`); });
// the words health and city teams use (Phase 6.3C): each reaches a page that answers it within the first five
[["heat warning", "/plan/investment/warnings/"], ["not sure what changed", "/what-is-changing/"], ["everything costs more", "/what-is-changing/"], ["less time to study", "/what-is-changing/"], ["selling animals after drought", "/when-the-rains-fail/"], ["fodder bank", "/plan/will-it-work-here/"], ["solar pump", "/plan/will-it-work-here/"], ["late payment", "/when-the-rains-fail/money-in-time/"], ["which office to ask", "/when-the-rains-fail/who-can-act/"], ["village plan", "/when-the-rains-fail/cluster-plan/"], ["still going without", "/when-the-rains-fail/recovery/"], ["livelihood calendar", "/when-the-rains-fail/making-a-living/"], ["drought declaration maharashtra", "/when-the-rains-fail/maharashtra/"], ["watershed", "/cities/land-water-and-heat/"], ["land water and heat", "/cities/land-water-and-heat/"], ["drinking water at a market", "/cities/land-water-and-heat/"], ["pond", "/cities/land-water-and-heat/"], ["core stack", "/heat-tools/core_stack_know_your_landscape/"], ["clinic queue", "/plan/field-check/#waiting-in-the-sun"], ["hot nights", "/glossary/#hotnights"], ["excess deaths", "/plan/investment/warnings/#do-warnings-save-lives"], ["heat action plan evaluation", "/plan/investment/warnings/#do-warnings-save-lives"]].filter(q => require("./nav-data.js").shows(q[1])).forEach(([q, u]) => {
  const r = search(q).slice(0, 5).map(x => x.u); ok(r.some(x => x.startsWith(u)), `"${q}" brings up ${u} in the first five (${r.slice(0, 3).join(", ")})`); });
// a question in a reader's own words (Phase 7B): the page that answers it is in the first three. The pages carry everyday words in
// searchIndex(); no query is written there. "paraphrase" rows were never used to choose those words
{ const ND = require("./nav-data.js"), W = "/what-is-changing/", R = "/when-the-rains-fail/", in3 = (q, us, k) => { if (!us.every(u => ND.shows(u))) return; const r = search(q).slice(0, 3).map(x => x.u); ok(r.some(u => us.includes(u)), `${k}: "${q}" brings up ${us.join(" or ")} in the first three (${r.join(", ") || "nothing"})`); };
  [["well dries earlier", [W, R]], ["selling cattle", [W, R]], ["fodder arrives late", [R + "money-in-time/"]], ["who looks after the tank", [R + "who-can-act/"]], ["money approved but not paid", [R + "money-in-time/", R + "who-can-act/"]], ["village meeting sheet", ["/print/cluster-meeting-guide/"]], ["who still has no water", [R + "recovery/"]], ["emergency number", [W + "#urgent"]], ["heatstroke first aid", ["/glossary/#firstaid"]]].forEach(([q, u]) => in3(q, u, "question"));
  [["our borewell ran dry this month", [W, R]], ["we had to sell the buffalo", [R]], ["nobody repairs the tank", [R + "who-can-act/"]], ["paper for a village discussion", ["/print/cluster-meeting-guide/"]], ["work is complete but people complain", [R + "recovery/"]], ["is it drought or something else", [R]], ["I need an ambulance", [W + "#urgent"]]].forEach(([q, u]) => in3(q, u, "paraphrase"));
  ["best phone to buy", "recipe for lentil soup", "stock market tips", "bicycle football"].forEach(q => ok(!search(q).length, `"${q}" finds nothing, rather than something close`));
  ok(/No page has all of those words/.test(read("menu.js")) && read("menu.js").includes('"/search-close.js"'), "results that hold only some of the words say so"); }
const typo = search("insurnce");
ok(typo.length > 0 && typo[0].u.startsWith("/paying-when-heat-strikes/"), `a typo ("insurnce") still finds the insurance guide${typo.length ? "" : " (no results)"}`);
ok(search("zzqx").length === 0, "nonsense finds nothing (typo tolerance stays narrow)");
const roofs = search("cool roofs").slice(0, 3);
ok(roofs.every(x => x.g !== "Businesses"), `"cool roofs" leads with guidance, not company profiles (${roofs.map(x => x.g).join(", ")})`);

// an organisation a reader searches by name (tools/search-names.js) finds every published page that names it or links to its site
const SN = require("./search-names.js");
SN.NAMES.forEach(n => {
  const pages = idx.filter(x => !x.u.includes("#") && fs.existsSync(path.join(ROOT, x.u, "index.html")) && SN.keywords(read(path.join(x.u, "index.html"))).includes(n.name));
  const found = new Set(search(n.spell[0]).map(x => x.u)), missed = pages.filter(x => !found.has(x.u));
  ok(pages.length > 0 && !missed.length, `"${n.spell[0]}" finds all ${pages.length} pages that name ${n.name}${missed.length ? `; missed ${missed.slice(0, 3).map(x => x.u).join(", ")} - fix in searchIndex() in tools/build-pages.js` : ""}`);
});

// the dialog's accessibility wiring
const nav = read("tools/site-nav.js");
ok(/id="csn-q"[^>]*role="combobox"[^>]*aria-controls="csn-res"/.test(nav) && /aria-activedescendant/.test(nav) && /role="option" id="csn-o/.test(nav), "search input is a combobox that names the selected result to screen readers (aria-activedescendant)");
ok(/id="csn-chips"/.test(nav) && /<button type="button">Ahmedabad<\/button>/.test(nav), "starter queries show when the box is empty");
ok(/data-csn-all/.test(nav) && /Show all '\+total\+' results/.test(nav) && !/\.slice\(0,24\)\}/.test(nav), "past the first 24 results, \"Show all\" lists every match (score() keeps them all)");
console.log(fails ? `\n${fails} check(s) failed` : "\nsearch: all checks passed");
process.exit(fails ? 1 : 0);
