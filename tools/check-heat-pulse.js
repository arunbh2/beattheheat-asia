#!/usr/bin/env node
// Common Shade: the public heat pulse (tools/heat-pulse/run.js, data/live/heat-pulse.json, .github/workflows/heat-pulse.yml).
// Checks the arithmetic and keep-last-good on fixtures, that the collector uses no key, package or secret, that the cities
// are the site's own and listed alphabetically, that Wikipedia figures stay per language edition (never a city's), that the
// file keeps counts only (no headline, link, outlet, username or post), and that its _meta says what it misses.
// Before the first run on GitHub there is no file yet; the check says so and passes the rest.
"use strict";
const fs = require("fs"), path = require("path");
const ROOT = path.join(__dirname, ".."), read = p => fs.readFileSync(path.join(ROOT, p), "utf8");
const P = require("./heat-pulse/run.js");
let fails = 0; const ok = (c, m) => { console.log(`  ${c ? "ok  " : "FAIL"} ${m}`); if (!c) fails++; };

// ---- fixtures ----
const pts = [{ date: "2026-11-20", value: 14 }, { date: "2026-11-26", value: 6 }, { date: "2026-11-27", value: 10 }, { date: "2026-12-03", value: 5 }, { date: "2026-12-04", value: 99 }];
const s = P.split7(pts, "2026-12-03");
ok(s.last_7_days === 15 && s.previous_7_days === 20 && s.change_percent === -25, "fixture: the last 7 days and the 7 before split by date, days after the end left out");
ok(P.split7([{ date: "2026-12-01", value: 3 }], "2026-12-03").change_percent === null, "fixture: no earlier week gives no percentage, never infinity");
ok(P.split7([{ date: "2026-11-21", value: 10 }, { date: "2026-12-01", value: 3 }], "2026-12-03").change_percent === null, "fixture: an earlier week under 20 gives no percentage (noise, not change)");
const t = P.themes(["Power cuts as heatwave grips Dhaka", "Schools closed and heatstroke cases rise", "Weather today"]);
ok(t.power_and_cooling === 1 && t.health === 1 && t.work_and_school === 1 && t.water_and_place === 0, "fixture: headlines are counted into themes, one headline can touch several");
const old = { _meta: { status: "ok", stale: false, fetched_at: "2026-11-30T00:00:00Z" }, news_by_city: [{ id: "dhaka" }] };
const down = P.merge(old, null, new Error("HTTP 429 from api.gdeltproject.org"), "2026-12-07T00:00:00Z");
ok(down._meta.stale && down._meta.fetched_at === old._meta.fetched_at && /429/.test(down._meta.last_error) && down.news_by_city.length === 1, "fixture: a failed run keeps the last good copy, marked stale with the error");
ok(P.merge(null, null, new Error("x"), "t") === null, "fixture: a failed first run writes nothing");
ok(P.merge(old, JSON.parse(JSON.stringify(old)), null, "t") === null, "fixture: a run with nothing new writes nothing");

// ---- the collector and workflow ----
const src = read("tools/heat-pulse/run.js"), wf = read(".github/workflows/heat-pulse.yml");
ok(!/require\("(?!fs"|path")[^"]+"\)/.test(src.replace(/require\("\.\/[^"]+"\)/g, "")) && !/api[_-]?key|token|secret|oauth/i.test(src.replace(/needs (registered OAuth access|a key)|account, key or package|no account, key|Data API needs a key/gi, "")), "collector: plain fetch, no package, no key or token");
ok(/node tools\/heat-pulse\/run\.js/.test(wf) && /git add data\/live\/heat-pulse\.json/.test(wf) && !/secrets\./.test(wf) && /actions\/checkout@[0-9a-f]{40}/.test(wf) && /actions\/setup-node@[0-9a-f]{40}/.test(wf), "workflow: runs the collector, commits only its file, uses no secret, pins actions by commit");
ok(/group: open-data/.test(wf), "workflow: shares the open-data concurrency group, so the two never push at once");
ok(/LIVE_CITIES\.json/.test(src) && !/subreddit|youtube\.com\/|googleapis/i.test(src), "cities come from data/core/LIVE_CITIES.json; no Reddit or YouTube calls");

// ---- the file, once the first run has written it ----
const F = path.join(ROOT, "data/live/heat-pulse.json");
if (!fs.existsSync(F)) console.log("  note data/live/heat-pulse.json not written yet: run the Public heat pulse workflow on GitHub (the session network is rate-limited)");
else {
  const D = JSON.parse(fs.readFileSync(F, "utf8")), m = D._meta || {};
  ok(["source", "licence", "url", "fetched_at", "coverage_note", "status", "privacy"].every(k => m[k]), "_meta names its source, licence, url, date, what it misses, status and privacy");
  const cities = JSON.parse(read("data/core/LIVE_CITIES.json")).map(c => c.id).sort();
  ok(JSON.stringify(D.news_by_city.map(c => c.id).sort()) === JSON.stringify(cities), "news covers exactly the site's cities");
  const names = D.news_by_city.map(c => c.name); ok(names.join("|") === names.slice().sort((a, b) => a.localeCompare(b)).join("|"), "cities are alphabetical, never ranked");
  ok(D.wikipedia_by_language.every(l => l.language && !l.id && !l.city), "Wikipedia figures are per language edition, never a city's");
  const txt = JSON.stringify(D.news_by_city) + JSON.stringify(D.wikipedia_by_language);
  ok(!/"(title|titles|url|link|author|username|outlet|domain|post)"\s*:/i.test(txt) && !/https?:\/\//.test(txt), "counts only: no headline, link, outlet, username or post is kept");
}
console.log(fails ? `\n${fails} check(s) failed` : "\nheat pulse: all checks passed");
process.exit(fails ? 1 : 0);
