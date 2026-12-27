#!/usr/bin/env node
// Common Shade: checks the open-data feeds (tools/open-data/, data/live/, /sources/open-data/): every feed file has its
// _meta (source, licence, url, dates, what it misses, status), no feed uses a key or account, records keep their own
// year, the keep-last-good rule on fixtures (a failed fetch marks the old copy stale and never empties it), the page
// (every feed, alphabetical countries, the warnings box with a live region, the JSON links, no ranking words), the
// country blocks, the llms-full.txt twin and the workflow. Runs offline: nothing is fetched.
"use strict";
const fs = require("fs"), path = require("path"), os = require("os"), cp = require("child_process");
const ROOT = path.join(__dirname, ".."), { FEEDS, REGIONS } = require("./open-data/feeds.js"), OD = require("./build-open-data.js");
const read = p => fs.readFileSync(path.join(ROOT, p), "utf8");
let fails = 0; const ok = (c, m) => { console.log(`  ${c ? "ok  " : "FAIL"} ${m}`); if (!c) fails++; };

// ---- the feed files ----
const L = OD.load();
for (const k of Object.keys(FEEDS)) {
  const D = L[k]; ok(!!D, `${k}: data/live/${k}.json exists (node tools/open-data/run.js ${k})`); if (!D) continue;
  const m = D._meta || {};
  ok(["source", "licence", "url", "fetched_at", "coverage_note", "status"].every(x => m[x] != null && m[x] !== ""), `${k}: _meta names its source, licence, url, date, what it misses and status`);
  ok(Array.isArray(D.data) && (k === "wmo-warnings" || D.data.length), `${k}: holds its records (${(D.data || []).length})`);
  ok(k === "nasa-power" || k === "wmo-warnings" || k === "osm-places" || D.data.every(r => r.year && r.iso3), `${k}: every figure keeps its own year and country`);
}
const src = read("tools/open-data/feeds.js") + read("tools/open-data/run.js");
ok(!/api[_-]?key|apikey|token|secrets\./i.test(src), "no feed uses a key, token or secret");
ok(!/require\("(?!fs|path|\.)[^"]+"\)/.test(src), "the collector needs no package beyond Node itself");

// ---- keep-last-good, on fixtures in a temporary copy ----
const tmp = fs.mkdtempSync(path.join(os.tmpdir(), "od-")), tdir = path.join(tmp, "tools", "open-data"), live = path.join(tmp, "data", "live");
fs.mkdirSync(tdir, { recursive: true }); fs.mkdirSync(live, { recursive: true }); fs.mkdirSync(path.join(tmp, "data", "core"), { recursive: true });
fs.mkdirSync(path.join(tmp, "data/site"), { recursive: true }); for (const f of ["tools/site-origin.js", "data/site/origin.json"]) fs.copyFileSync(path.join(ROOT, f), path.join(tmp, f));   // the address setting it reads
fs.copyFileSync(path.join(ROOT, "tools/open-data/run.js"), path.join(tdir, "run.js")); fs.copyFileSync(path.join(ROOT, "tools/open-data/regions.json"), path.join(tdir, "regions.json"));
fs.writeFileSync(path.join(tdir, "feeds.js"), `module.exports = { FEEDS: {
  down: { title: "t", source: "s", url: "u", licence: "l", cadence: "c", coverage: "m", async fetch() { throw new Error("HTTP 503 from example.org"); } },
  empty: { title: "t", source: "s", url: "u", licence: "l", cadence: "c", coverage: "m", async fetch() { return { data: [] }; } } } };`);
const old = { _meta: { status: "ok", stale: false, fetched_at: "2026-11-01T00:00:00Z" }, data: [{ iso3: "IND", year: 2024, value: 1 }] };
for (const n of ["down", "empty"]) fs.writeFileSync(path.join(live, `${n}.json`), JSON.stringify(old));
cp.execFileSync(process.execPath, [path.join(tdir, "run.js")], { cwd: tmp, stdio: "pipe" });
const down = JSON.parse(fs.readFileSync(path.join(live, "down.json"), "utf8")), empty = JSON.parse(fs.readFileSync(path.join(live, "empty.json"), "utf8"));
ok(down._meta.stale && down.data.length === 1 && down._meta.fetched_at === old._meta.fetched_at && /503/.test(down._meta.last_error), "fixture: a failed fetch keeps the last good copy, marked stale with the error");
ok(empty._meta.stale && empty.data.length === 1, "fixture: an empty response never replaces the last good copy");
fs.rmSync(tmp, { recursive: true, force: true });

// ---- the page ----
const page = read("sources/open-data/index.html"), words = page.replace(/<script[\s\S]*?<\/script>/g, "");
ok(Object.keys(FEEDS).every(k => page.includes(`id="${k}"`) && page.includes(`/data/live/${k}.json`)), "the page has a section and a JSON link for every feed");
ok(Object.values(FEEDS).every(F => words.includes(F.coverage.replace(/'/g, "&#39;")) || words.includes(F.coverage)), "every feed says what it misses");
ok(/data-od-warnings aria-live="polite"/.test(page) && page.includes("/sources/open-data/warnings.js"), "the warnings box refreshes into a live region");
const names = REGIONS.countries.map(c => c.name).sort((a, b) => a.localeCompare(b)), who = page.slice(page.indexOf('id="who-gho"'), page.indexOf('id="ilostat-informal"'));
ok(names.every((n, i) => i === 0 || who.indexOf(`>${n}<`) > who.indexOf(`>${names[i - 1]}<`)), "countries appear in alphabetical order, never ranked");
ok(!/\bshould\b|\bmust\b|—|\brank(ed|ing)? (first|highest|lowest)|\bbest\b|\bworst\b/i.test(words), "no should, must, em dash or ranking words");
ok(!/api[_-]?key/i.test(page), "no key in the page");

// ---- country blocks, llms, workflow ----
for (const c of REGIONS.countries) { const f = `countries/${c.slug}/index.html`; if (!fs.existsSync(path.join(ROOT, f))) continue;
  ok(/<!--od-ctx-->[\s\S]*Background figures from open data[\s\S]*<!--\/od-ctx-->/.test(read(f)), `${c.name}: the country snapshot carries its open-data figures`); }
const llms = read("llms-full.txt");
ok(llms.includes(`### ${OD.T.title}`) && Object.keys(FEEDS).every(k => llms.includes(`/data/live/${k}.json`)), "llms-full.txt lists every feed with its data file");
const wf = read(".github/workflows/open-data.yml");
ok(/node tools\/open-data\/run\.js/.test(wf) && /git add data\/live\//.test(wf) && !/secrets\./.test(wf), "the workflow runs the collector, commits only data/live and uses no secret");

// ---- open maps on city pages (tools/open-map-text.js) ----
{
  const OM = require("./open-map-text.js"), LC = require("../data/core/LIVE_CITIES.json"), osm = L["osm-places"];
  ok(LC.every(c => { const h = read(`cities/${c.id}/index.html`); return (h.match(/id="open-map"/g) || []).length === 1 && h.includes("openstreetmap.org/copyright") && h.includes("learnosm.org"); }), "every city page has one open-map panel with the licence credit and a way to add what is missing");
  ok(/describes the map, not the city/.test(OM.W.limit) && /cooling centres/.test(OM.W.limit), "the panel says a count describes the map, not the city, and that cooling centres have no agreed tag");
  ok(/not been read yet/.test(OM.html(LC[0], x => x, { data: [] })), "a city with no counts says they have not been read yet");
  const sec = (page.split('id="osm-places"')[1] || "").split("</section>")[0];
  ok(sec && !/<table/.test(sec) && LC.every(c => sec.includes(`/cities/${c.id}/#open-map`)), "the open data page links every city's own panel, with no side-by-side table");
  ok(!osm || osm.data.every(r => r.radius_km && r.map_as_of && Object.values(r.counts).every(Number.isInteger)), "each city's counts keep their radius and the map's date");
  ok(!/\b(should|must)\b|—/.test(Object.values(OM.W).filter(x => typeof x === "string").join(" ")), "voice: no should, must or em dash");
}
console.log(fails ? `\n${fails} check(s) failed` : `\nopen data: all checks passed (${Object.keys(FEEDS).length} feeds, ${Object.values(L).filter(d => d && d._meta.stale).length} stale)`);
process.exit(fails ? 1 : 0);
