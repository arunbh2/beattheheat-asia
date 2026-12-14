// Common Shade: the solutions library at scale (Phase 5.25). Checks the built library and measures it on synthetic
// fixtures of 650 and 1,000 records that live only in this script's memory: nothing synthetic is written to the site,
// a search index or a download.
//  1. the built library: every published record has its own page with its card, the paginated directory holds every
//     record exactly once at 24 a page, the A to Z list keeps an anchor for every record (old /solutions/#id links),
//     the use-panel anchors (#id-use) survive, the sitemap lists every record and directory page, the compact index
//     and the landing stay within budget, and the page script has no infinite scroll
//  2. the shared rules (solutions/library-core.js) on negative fixtures: a blank never matches a filter, "roof" never
//     finds "proof", a synonym widens a search and never adds a record that lacks the word
//  3. scale: warm search over 650 and 1,000 synthetic records, p95 under the budget (200 ms on the page; the Node
//     measurement must stay a quarter of that, since a low-end phone runs about four times slower); the index and the
//     landing projected to 1,000 records stay within their budgets
// --browser also measures the same searches in Chromium with the CPU slowed four times.
"use strict";
const fs = require("fs"), path = require("path"), zlib = require("zlib");
const ROOT = path.join(__dirname, "..");
const C = require("../solutions/library-core.js");
const rd = f => fs.readFileSync(path.join(ROOT, f), "utf8");
let bad = 0; const ok = (c, m) => { console.log(c ? "  ok  " : "  FAIL", m); if (!c) bad++; };
const gz = s => zlib.gzipSync(Buffer.from(s)).length;

const BUDGET = { mainGz: 20000, mainGz1000: 40000, indexGzPer1000: 260000, searchP95Page: 200, nodeShare: 0.25 };

/* ---------------- 1. the built library ---------------- */
const IDX = JSON.parse(rd("solutions/index.json")), items = IDX.items, N = items.length, ids = items.map(e => e.id);
ok(N > 0 && N === IDX.total && new Set(ids).size === N, `the compact index holds ${N} records, each once (total ${IDX.total})`);
let missing = [];
for (const id of ids) { const f = `solutions/${id}/index.html`; if (!fs.existsSync(path.join(ROOT, f)) || !new RegExp(`<!--card--><details class="sol"[^>]* id="${id}"`).test(rd(f).replace(/\s*\n\s*/g, ""))) missing.push(id); }
ok(!missing.length, `every record has its own page holding its card${missing.length ? " (missing: " + missing.slice(0, 5).join(", ") + ")" : ""}`);
const pagesN = C.pages(N), dir = [];
for (let p = 1; p <= pagesN; p++) {
  const f = p === 1 ? "solutions/all/index.html" : `solutions/all/${p}/index.html`;
  if (!fs.existsSync(path.join(ROOT, f))) { ok(false, `directory page ${p} exists`); continue; }
  const got = [...rd(f).matchAll(/<li class="sol-s" data-id="([^"]+)"/g)].map(m => m[1]);
  ok(got.length === (p < pagesN ? C.PER : N - C.PER * (pagesN - 1)), `directory page ${p}: ${got.length} records`);
  dir.push(...got);
}
ok(!fs.existsSync(path.join(ROOT, `solutions/all/${pagesN + 1}/index.html`)), `no stale directory page after page ${pagesN}`);
ok(dir.length === N && new Set(dir).size === N && ids.every(id => dir.includes(id)), `the directory holds every record exactly once across ${pagesN} pages`);
const landing = rd("solutions/index.html");
const az = new Set([...landing.matchAll(/<li id="([^"]+)">(?:<span id="[^"]+-use"><\/span>)?<a href="\/solutions\/([^"/]+)\/">/g)].filter(m => m[1] === m[2]).map(m => m[1]));
ok(ids.every(id => az.has(id)), `the A to Z list keeps an anchor and a plain link for all ${N} records (old /solutions/#id links land)`);
const legacy = ids.filter(id => !id.startsWith("sx_"));
ok(legacy.every(id => landing.includes(`id="${id}-use"`)), `the "Can people actually use this?" anchors (#id-use) are kept for all ${legacy.length} October records`);
ok((landing.match(/<li class="sol-s" data-id=/g) || []).length === Math.min(C.PER, N), `the landing shows the first ${Math.min(C.PER, N)} summaries without a script`);
ok(/What are you trying to protect\?/.test(landing), 'the first screen asks "What are you trying to protect?"');
const SM = rd("sitemap.xml");
ok(ids.every(id => SM.includes(`/solutions/${id}/</loc>`)), "the sitemap lists every record page");
ok([...Array(pagesN).keys()].every(i => SM.includes(i ? `/solutions/all/${i + 1}/</loc>` : "/solutions/all/</loc>")), "the sitemap lists every directory page");
const JS = rd("solutions/library.js");
ok(!/IntersectionObserver|onscroll|addEventListener\("scroll"/.test(JS), "no infinite scroll: the page script never loads more on scrolling");
ok(/MAX = 3/.test(JS), "the comparison stays limited to three");
{ // measures that work together: every pathway id is a published record, the page says what it is not, and nothing is counted
  const PW = require("./solution-pathways.js"), ids = new Set(IDX.items.map(x => x.id)), f = path.join(ROOT, "solutions/together/index.html");
  const named = PW.pathways.flatMap(p => p.layers.flatMap(l => l.ids));
  named.filter(id => !ids.has(id)).forEach(id => ok(false, `pathway names ${id}, which the library does not publish`));
  ok(PW.pathways[0].id === "schools", "the first pathway is schools");
  ok(fs.existsSync(f), "the pathways page exists at /solutions/together/");
  const T = fs.existsSync(f) ? fs.readFileSync(f, "utf8") : "";
  ok(T.includes(PW.untested.slice(0, 60)), "the pathways page says the measures were not tested together");
  ok(named.every(id => T.includes(`href="/solutions/${id}/"`)), "the pathways page links every measure it names to its record page");
  ok(!ids.has("together"), "a pathway is never counted as a solution");
  ok(/href="\/solutions\/together\/"/.test(fs.readFileSync(path.join(ROOT, "solutions/index.html"), "utf8")), "the library links the pathways page");
}
// the library's own weight is what sits in <main>; the shared header and footer travel with every page and have
// their own budget in check-weight.js
const MAIN = (landing.match(/<main[\s\S]*<\/main>/) || [""])[0];
const lg = gz(landing), mg = gz(MAIN), ig = gz(rd("solutions/index.json"));
ok(mg < BUDGET.mainGz, `the landing's own content is ${mg} bytes gzipped (budget ${BUDGET.mainGz})`);
console.log(`       now: landing ${Buffer.byteLength(landing)} bytes (${lg} gzipped, of which its own content ${mg}), index.json ${Buffer.byteLength(rd("solutions/index.json"))} bytes (${ig} gzipped), ${N} records`);

/* ---------------- 2. the shared rules, on negative fixtures ---------------- */
const E = (o) => Object.assign({ id: "x", t: "passive", set: "", clim: "", best: "", q: "" }, o);
const one = (e, f, q) => C.filter([e], () => C.words(e.q), f, q).length === 1;
ok(!one(E({ q: "waterproofing membrane" }), {}, "roof"), 'a search for "roof" never finds "waterproofing"');
ok(one(E({ q: "cool roofs on schools" }), {}, "roof"), 'a search for "roof" finds "roofs"');
ok(!one(E({ clim: "" }), { clim: "hot-dry" }, ""), "a blank climate never matches a climate filter");
ok(!one(E({ set: "" }), { set: "schools" }, ""), "a blank setting never matches a setting filter");
ok(!one(E({ best: "" }), { ev: 1 }, "") && !one(E({ best: "reported" }), { ev: 1 }, ""), "the measured or evaluated filter needs that evidence on the record");
ok(one(E({ q: "school shade sail" }), {}, "children") && !one(E({ q: "market shade sail" }), {}, "children"), 'a synonym widens "children" to schools; it never adds a record that holds none of the words');
ok(!one(E({ cl: "" }), { city: "akola" }, ""), "a record linked to no city never appears in a city view");
ok(C.pages(0) === 1 && C.pages(24) === 1 && C.pages(25) === 2, "page numbers: an empty list is one page, 25 records are two");

/* ---------------- 3. scale, on synthetic fixtures held in memory ---------------- */
function fixture(n) {
  const out = []; for (let i = 0; i < n; i++) { const b = items[i % N]; out.push(Object.assign({}, b, { id: `syn_${i}`, n: `${b.n} (${i})` })); } return out;
}
const QUERIES = ["", "cool roof", "children", "cattle", "worker rest", "shade", "water", "insurance payout", "clinic", "night", "fan", "older", "farm", "cold chain", "zzqx"];
const FILTERS = [{}, { clim: "hot-humid" }, { set: "schools" }, { ev: 1 }, { type: "policy" }, { eq: "v-water", eqs: "any" }];
function measure(n) {
  const fx = fixture(n), toks = fx.map(e => C.words(e.q || "")), times = [];
  for (let warm = 0; warm < 2; warm++) for (const q of QUERIES) for (const f of FILTERS) {
    const t0 = process.hrtime.bigint(); const r = C.filter(fx, i => toks[i], f, q); const ms = Number(process.hrtime.bigint() - t0) / 1e6;
    if (warm) times.push(ms); if (r.length > n) throw new Error("impossible");
  }
  times.sort((a, b) => a - b);
  return { p95: times[Math.floor(times.length * 0.95)], max: times[times.length - 1], idxGz: gz(JSON.stringify(Object.assign({}, IDX, { items: fx, total: n }))) };
}
const azPer = Buffer.byteLength((landing.match(/<ol class="sol-az">[\s\S]*?<\/ol>/) || [""])[0]) / N;
const RES = {};
for (const n of [650, 1000]) {
  const m = RES[n] = measure(n);
  ok(m.p95 < BUDGET.searchP95Page * BUDGET.nodeShare, `${n} records: warm search p95 ${m.p95.toFixed(2)} ms in Node (max ${m.max.toFixed(2)}; budget ${BUDGET.searchP95Page * BUDGET.nodeShare} ms, a quarter of the page's ${BUDGET.searchP95Page} ms)`);
  ok(m.idxGz < BUDGET.indexGzPer1000 * n / 1000, `${n} records: the compact index would be ${m.idxGz} bytes gzipped (budget ${Math.round(BUDGET.indexGzPer1000 * n / 1000)})`);
}
// the landing grows only by its A to Z list: rebuild that list at 1,000 rows from the real rows and measure it
const rows = [...landing.matchAll(/<li id="[^"]+">(?:<span id="[^"]+-use"><\/span>)?<a href="\/solutions\/[^"]+\/">[^<]*<\/a><\/li>/g)].map(m => m[0]);
const az1000 = `<ol class="sol-az">${Array.from({ length: 1000 }, (_, i) => rows[i % rows.length].replace(/(id="|\/solutions\/)([a-z0-9_]+)/g, `$1$2_${i}`)).join("")}</ol>`;
const main1000 = gz(MAIN.replace(/<ol class="sol-az">[\s\S]*?<\/ol>/, az1000));
ok(main1000 < BUDGET.mainGz1000, `1000 records: the landing's own content would be ${main1000} bytes gzipped (the A to Z list is about ${Math.round(azPer)} bytes a row before compression; budget ${BUDGET.mainGz1000})`);
RES.mainGz1000 = main1000;

/* ---------------- --browser: the same searches in Chromium, CPU slowed four times ---------------- */
async function browser() {
  const { chromium } = require("playwright");
  const b = await chromium.launch(); const pg = await b.newPage();
  const cdp = await pg.context().newCDPSession(pg); await cdp.send("Emulation.setCPUThrottlingRate", { rate: 4 });
  await pg.setContent("<!doctype html><title>scale</title>"); await pg.addScriptTag({ content: rd("solutions/library-core.js") });
  for (const n of [650, 1000]) {
    const p95 = await pg.evaluate(([fx, Q, F]) => {
      const C = self.CS_SOLCORE, toks = fx.map(e => C.words(e.q || "")), t = [];
      for (let w = 0; w < 2; w++) for (const q of Q) for (const f of F) { const a = performance.now(); C.filter(fx, i => toks[i], f, q); if (w) t.push(performance.now() - a); }
      t.sort((x, y) => x - y); return t[Math.floor(t.length * 0.95)];
    }, [fixture(n), QUERIES, FILTERS]);
    RES[n].browserP95 = p95;
    ok(p95 < BUDGET.searchP95Page, `${n} records: warm search p95 ${p95.toFixed(1)} ms in Chromium at a quarter of the CPU (budget ${BUDGET.searchP95Page} ms)`);
  }
  await b.close();
}
(async () => {
  if (process.argv.includes("--browser")) await browser();
  if (process.argv.includes("--json")) console.log(JSON.stringify({ records: N, landingGz: lg, mainGz: mg, indexGz: ig, scale: RES }));
  console.log(bad ? `solutions scale: ${bad} failing` : `solutions scale: ok (${N} records on ${pagesN} directory pages; 650 and 1,000 synthetic records within budget)`);
  process.exit(bad ? 1 : 0);
})();
