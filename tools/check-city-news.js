#!/usr/bin/env node
// Common Shade: checks the city additions of December 2026 (briefs/three-cities-el-nino-news-prompt.md).
//   1. "Heat and El Niño in the news" (tools/fetch-city-news.js, tools/city-news-text.js, cities/city-news.js): the
//      matcher on fixtures (city by name, older name or own script; heat or El Niño; politics left out), two weeks kept,
//      one per address, a quiet run writes nothing, a GDELT failure keeps the last headlines; every city page carries the
//      section with its saved copy, the raw.githubusercontent.com refresh and its states; /privacy/ and the job say so.
//   2. Akola, Nanded and Jalgaon: profiles cite only sources that passed (batch 2026-11-city-heat), the El Niño section
//      only on their pages, resting on confirmed claims, linked from /el-nino-and-cities/; every covered city is in Heat
//      futures and on the wet-bulb wall.
"use strict";
const fs = require("fs"), path = require("path");
const ROOT = path.join(__dirname, ".."), read = f => fs.readFileSync(path.join(ROOT, f), "utf8"), has = f => fs.existsSync(path.join(ROOT, f));
let bad = 0; const ok = (c, m) => { console.log(c ? "  ok  " : "  FAIL", m); if (!c) bad++; };
const N = require("./fetch-city-news.js"), T = require("./city-news-text.js"), CN = require("./city-names.js");
const LIVE = JSON.parse(read("data/core/LIVE_CITIES.json")), byId = Object.fromEntries(LIVE.map(c => [c.id, c]));
const n = id => CN.names(byId[id]);

// ---- 1. the collector ----
ok(N.keepable("Akola records 46.9 degrees as heatwave grips Vidarbha", n("akola")), "an English headline naming the city and heat is kept");
ok(N.keepable("अकोला में लू का प्रकोप, पारा 46 के पार", n("akola")) && N.keepable("जळगावमध्ये उष्णतेची लाट", n("jalgaon")), "Hindi and Marathi headlines naming the city in its own script and heat are kept");
ok(N.keepable("Heatwave alert for Bangalore as mercury soars", n("bengaluru")) && N.keepable("El Niño could bring a drier summer to Chiang Mai", n("chiangmai")), "older names and El Niño headlines are kept");
ok(!N.keepable("Akola heatwave: opposition slams government", n("akola")), "a headline framed around politics is left out");
ok(!N.keepable("Heatwave grips Maharashtra", n("akola")) && !N.keepable("Akola municipal budget passed", n("akola")), "a headline must name the city and speak of heat or El Niño");
ok(!N.mentions("Heat in Akolaville", ["Akola"]), "a Latin-script name must stand as a word");
const now = Date.parse("2026-12-06T12:00:00Z"), d = h => new Date(now - h * 3600e3).toISOString();
const hl = (t, h, u) => ({ title: t, url: u, domain: "example.org", date: d(h), lang: "English", via: "fixture" });
const m = N.merge({ items: [hl("Old Akola heatwave story", 24 * 20, "https://e.org/old")] }, [hl("Akola heatwave: 46 °C", 2, "https://e.org/a"), hl("Akola heatwave: 46 °C", 3, "https://www.e.org/a/"), ...Array.from({ length: 20 }, (x, i) => hl(`Akola heat stroke cases ${i}`, 10 + i, "https://e.org/" + i))], byId.akola, now);
ok(m.length === N.MAX && m[0].url === "https://e.org/a" && !m.some(x => x.url === "https://e.org/old") && m.filter(x => /e\.org\/a/.test(x.url)).length === 1, `two weeks kept, newest first, one per address, at most ${N.MAX}`);
ok(N.groupOf(LIVE, now).length > 0 && new Set(Array.from({ length: 5 }, (x, i) => N.groupOf(LIVE, now + i * 6 * 3600e3)).flat().map(c => c.id)).size === LIVE.length, "GDELT is asked about every city in turn, one group a run");
ok(!/key=|token|apikey/i.test(N.gdeltQuery(LIVE.slice(0, 5))) && /El Nino/.test(N.gdeltQuery(LIVE.slice(0, 5))), "the GDELT query asks about heat and El Niño, with no key");
(async () => {
  // Anchored to the newest stored headline, so a headline ageing out of the two-week window on the clock is not read as a change made by the failed request.
  const stored = fs.readdirSync(path.join(ROOT, "feeds/cities")).flatMap(f => JSON.parse(read("feeds/cities/" + f)).items || []);
  const quietNow = Math.max(Date.parse("2026-12-06T12:00:00Z"), ...stored.map(i => Date.parse(i.date) || 0));
  const r = await N.run({ dry: true, now: quietNow, gdeltFn: async () => { throw new Error("fixture failure"); } });
  ok(r.changed.length === 0 && /failed/.test(r.gdelt), "a failed GDELT request on a quiet run changes no file, and the last headlines stay");
  const src = read("tools/fetch-city-news.js");
  ok(!/require\("(?!\.|fs|path)/.test(src) && /AbortSignal\.timeout/.test(src), "plain fetch with a timeout, no package");
  ok(LIVE.every(c => has(`feeds/cities/${c.id}.json`)) && LIVE.every(c => { const f = JSON.parse(read(`feeds/cities/${c.id}.json`)); return Array.isArray(f.items) && f.items.length <= N.MAX && f.items.every(x => x.url && x.title && x.date); }), "every covered city has a headline file with well-formed items");
  const wf = read(".github/workflows/heat-news.yml");
  ok(/node tools\/fetch-city-news\.js/.test(wf) && /git add feeds\//.test(wf), "the six-hourly news job runs the collector and commits feeds/");

  // ---- the pages ----
  for (const c of LIVE) {
    const h = has(`cities/${c.id}/index.html`) ? read(`cities/${c.id}/index.html`) : "";
    ok((h.match(/data-city-news="/g) || []).length === 1 && h.includes(T.W.h(c.name).replace(/&/g, "&amp;")) && /\/cities\/city-news\.js\?v=\d+/.test(h) && /window\.CN_WORDS=/.test(h), `/cities/${c.id}/ carries one news section, its words and the refresh script`);
  }
  const js = read("cities/city-news.js");
  ok(js.includes("W.RAW") && js.includes('"/feeds/cities/"') && /IntersectionObserver/.test(js) && /W\.failed/.test(js) && /W\.empty/.test(js), "the script asks raw.githubusercontent.com, then the site, only near the section, with empty and failed states");
  ok(T.RAW === "https://raw.githubusercontent.com/arunbh2/beattheheat-asia/main/feeds/cities/", "headlines load from raw.githubusercontent.com (the owner's choice)");
  ok(/raw\.githubusercontent\.com/.test(read("privacy/index.html")) && /City headlines/.test(read("privacy/index.html")), "/privacy/ names the request to raw.githubusercontent.com");
  ok(/not translated/.test(T.W.note) && /describes the news sources, not the city/.test(T.W.empty("X")), "titles are shown as published, and an empty list describes the sources, not the city");
  const full = read("llms-full.txt");
  ok(LIVE.every(c => full.includes(T.W.h(c.name))), "llms-full.txt carries each city's news block");

  // ---- 2. the three cities ----
  const E = require("./el-nino-city-text.js"), G = require("./source-gate.js");
  const P = JSON.parse(read("data/core/CITY_PROFILES.json")), B = JSON.parse(read("research/2026-11/city-heat/batches.json"));
  ok(JSON.stringify(B.C) === JSON.stringify(["akola", "nanded", "jalgaon"]) && B.C.every(id => P.some(p => p.id === id) && byId[id] && byId[id].state === "Maharashtra"), "Akola, Nanded and Jalgaon have profiles and live rows (batch C, Maharashtra)");
  const staged = new Map(JSON.parse(read("data/inbox/2026-11-city-heat/sources.json")).map(s => [s.url, s.id]));
  const cited = B.C.flatMap(id => { const p = P.find(x => x.id === id); return [...p.hap.sources, ...p.loops.map(l => l.src)]; });
  ok(cited.every(s => staged.has(s.url) && G.passed(staged.get(s.url))), `the three profiles cite only sources that passed (${cited.length} citations)`);
  for (const id of E.ids) {
    const h = read(`cities/${id}/index.html`), mm = E.model(id);
    ok((h.match(/id="el-nino"/g) || []).length === 1 && mm.here.length > 0 && /Common Shade(&#39;|&#x27;|'|’)s reading/.test(h), `/cities/${id}/ carries one El Niño section with its labelled reading`);
  }
  ok(LIVE.filter(c => !E.ids.includes(c.id)).every(c => !/id="el-nino"/.test(read(`cities/${c.id}/index.html`))), "the El Niño section is only on the three cities' pages");
  const conf = new Set(JSON.parse(read("research/2026-11/el-nino-cities/confirmed.json")).map(c => c.id));
  const enso = require("./enso-outlook.js").load().OK;
  ok(E.claimsUsed().every(id => conf.has(id) || enso[id]), "every shared El Niño line rests on a confirmed claim");
  ok(E.ids.every(id => read("el-nino-and-cities/index.html").includes(`href="/cities/${id}/#el-nino"`)), "/el-nino-and-cities/ links the three worked city sections");
  ok(/never the trigger/.test(E.W.limit), "El Niño is context, never the trigger for local action");
  const HF = JSON.parse(read("data/site/heat-futures.json")), core = read("heat-futures/futures-core.js");
  ok(LIVE.every(c => HF.cities[c.id] && core.includes(`"${c.id}"`)), "every covered city is in Heat futures (data and city list)");
  ok(LIVE.every(c => read("wet-bulb-wall/index.html").includes(`"id":"${c.id}"`)), "every covered city is on the wet-bulb wall");
  const voice = [...Object.values(T.W).filter(x => typeof x === "string"), T.W.empty("X"), ...Object.values(E.W).filter(x => typeof x === "string"), ...Object.values(E.CITY).flatMap(c => c.check)].join(" ");
  ok(!/\b(should|must)\b|—/.test(voice), "voice: no should, must or em dash");
  console.log(bad ? `city additions: ${bad} check(s) failed` : "city additions: all checks passed");
  process.exit(bad ? 1 : 0);
})();
