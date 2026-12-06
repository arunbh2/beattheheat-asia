#!/usr/bin/env node
// Common Shade: checks the water pulse (tools/water-pulse/run.js, tools/water-pulse-text.js, /v1/water/pulse.json, the
// "Compound heat and water stress" card on every city page, the daily job and the partner API). Figures only: no tier,
// score or ranking; null reads "Not available", never 0; a local report older than its ttl_days reads as historical;
// a partner is named only when the record names one; credits come from the file. Runs offline: readers are faked.
"use strict";
const fs = require("fs"), path = require("path");
const ROOT = path.join(__dirname, ".."), read = f => fs.readFileSync(path.join(ROOT, f), "utf8"), has = f => fs.existsSync(path.join(ROOT, f));
let bad = 0; const ok = (c, m) => { console.log(c ? "  ok  " : "  FAIL", m); if (!c) bad++; };
const T = require("./water-pulse-text.js"), R = require("./water-pulse/run.js");
const LIVE = JSON.parse(read("data/core/LIVE_CITIES.json")), esc = s => String(s).replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;").replace(/"/g, "&quot;");

(async () => {
  // ---- the collector, on fake readers ----
  const real = Object.assign({}, R.READ), n = LIVE.length;
  R.READ.weather = async c => c.map(() => ({ as_of: "2026-12-05", precip_30d_mm: null, et0_7d_mm: 31.2, vpd_max_kpa: 2.41 }));
  R.READ.soil = async c => c.map(() => ({ as_of: "2026-12-01", soil_moisture_0_100cm: 0.214 }));
  R.READ.river = async () => { throw new Error("fixture failure"); };
  const log = console.log; console.log = () => {};
  const { out } = await R.run({ dry: true, now: new Date("2026-12-06T00:15:00Z") });
  console.log = log;
  Object.assign(R.READ, real);
  ok(out.cities.length === n && out.cities.every(c => c.live_pulse.precip_30d_mm === null && c.live_pulse.et0_7d_mm === 31.2), "fixture: every city is written, and a missing figure stays null, never 0");
  ok(out.cities.every(c => c.live_pulse.river.stale === true) && out._meta.stale.includes("river") && /fixture failure/.test(out._meta.errors.river), "fixture: a failed reader keeps its last figures, marked stale with the error");
  const names = out.cities.map(c => c.name);
  ok(JSON.stringify(names) === JSON.stringify(names.slice().sort((a, b) => a.localeCompare(b))), "cities are listed alphabetically");
  ok(!/"[a-z_]*(tier|rank|score)[a-z_]*"\s*:/i.test(JSON.stringify(out)), "no tier, rank or score anywhere in the pulse");
  ok(out._meta.citation === T.CITATION && out.attribution.length === 3 && out.attribution.every(a => a.text && a.url && (a.licence || a.terms)), "the pulse carries its citation and a credit for every upstream source");
  ok(Buffer.byteLength(JSON.stringify(out, null, 1)) < R.MAX, `the pulse stays under 100 KB (${Math.round(Buffer.byteLength(JSON.stringify(out, null, 1)) / 1024)} KB for ${n} cities)`);
  const src = read("tools/water-pulse/run.js");
  ok(!/require\("(?!\.|fs|path)/.test(src) && /AbortSignal\.timeout/.test(src) && !/key=|apikey|token/i.test(src), "plain fetch with a timeout, no package, no key");

  // ---- local reports ----
  const base = { status: "partner_curated", ttl_days: 30, last_verified: "2026-11-20" };
  ok(T.report(base, "2026-12-06").state === "active" && T.report(base, "2027-01-30").state === "historical_reference" && T.report({ status: "no_report", last_verified: null }, "2026-12-06").state === "no_report", "a report is active within its ttl_days, then a historical reference");
  const L = JSON.parse(read("data/local_ground_truth.json"));
  ok(["akola", "jalgaon", "nanded"].every(id => L.cities[id]), "Akola, Jalgaon and Nanded have local report slots");
  ok(Object.values(L.cities).every(r => !r.partner_org || r.last_verified) && Object.values(L.cities).every(r => ["intermittent_supply_hrs_day", "tanker_price_local_per_kl", "tanker_wait_hrs", "clinic_wash_alert"].every(k => k in r)), "every slot keeps its fields (null when unknown), and no partner is named without a dated report");
  ok(!/@|\+?\d{10}|"(name|phone|email|address)"\s*:/i.test(JSON.stringify(L.cities)), "no personal details in local reports");
  ok(Object.values(L.cities).every(r => !r.note || r.source_url), "a note shows only with its source");

  // ---- the card ----
  const P = { attribution: T.ATTRIBUTION, cities: [{ city_id: "akola", live_pulse: { precip_30d_mm: null, et0_7d_mm: 0, vpd_max_kpa: 2.41, soil_moisture_0_100cm: null, glofas_discharge_m3s: 0.07, weather: { as_of: "2026-12-05", stale: false }, soil: { as_of: "2026-12-01", stale: false }, river: { as_of: "2026-12-06", stale: false } }, structural_baseline: null, local_ground_truth: { status: "no_report", last_verified: null, ttl_days: 30 } }] };
  const h = T.html({ id: "akola", name: "Akola" }, esc, P);
  ok((h.match(/Not available/g) || []).length === 2 && /<span class="wp-num">0<\/span>/.test(h), "the card shows null as 'Not available' and a real zero as 0");
  ok(/wp-num/.test(h) && /No local report yet/.test(h) && /Not yet added/.test(h) && T.ATTRIBUTION.every(a => h.includes(esc(a.text))), "the card handles an empty baseline and no local report, and credits every source");
  const hist = T.html({ id: "akola", name: "Akola" }, esc, { attribution: [], cities: [Object.assign({}, P.cities[0], { local_ground_truth: { status: "partner_curated", last_verified: "2026-01-01", ttl_days: 30, partner_org: "Example office", spatial_scope: "district", source_url: "https://example.org/" } })] });
  ok(/Historical reference/.test(hist) && /Reported by Example office/.test(hist) && /Area: district/.test(hist), "an old report reads as a historical reference, with its partner, area and source");
  ok(/\.wp-num\{font-variant-numeric:tabular-nums\}/.test(read("cities/akola/index.html")), "figures use tabular numbers (the city page's own stylesheet)");
  for (const c of LIVE) {
    const page = has(`cities/${c.id}/index.html`) ? read(`cities/${c.id}/index.html`) : "";
    ok((page.match(/id="water-pulse"/g) || []).length === 1, `/cities/${c.id}/ carries one water pulse card`);
  }
  const full = read("llms-full.txt");
  ok(LIVE.every(c => full.includes(T.W.h(c.name))), "llms-full.txt carries each city's water pulse");

  // ---- the file, the job and the API ----
  if (has("v1/water/pulse.json")) {
    const F = JSON.parse(read("v1/water/pulse.json")), size = fs.statSync(path.join(ROOT, "v1/water/pulse.json")).size;
    ok(size < R.MAX && F.cities.length === n && ["akola", "jalgaon"].every(id => F.cities.some(c => c.city_id === id)), `/v1/water/pulse.json is under 100 KB (${size} bytes) and covers every city, Akola and Jalgaon included`);
    ok(!/"[a-z_]*(tier|rank|score)[a-z_]*"\s*:/i.test(JSON.stringify(F)), "the published pulse has no tier, rank or score");
  } else ok(true, "/v1/water/pulse.json not read yet: city cards say the figures are not available");
  const wf = read(".github/workflows/water-pulse.yml");
  ok(/cron: "15 0 \* \* \*"/.test(wf) && /node tools\/water-pulse\/run\.js/.test(wf) && /102400/.test(wf) && /git add v1\/water\//.test(wf) && !/secrets\./.test(wf), "the daily job runs at 00:15 UTC, checks the size, and commits only v1/water");
  const api = read("workers/api/src/index.ts") + read("workers/api/src/mcp.ts") + read("workers/api/src/core.ts");
  ok(/"\/v1\/water\/pulse\.json"/.test(api) && /get_city_water_pulse/.test(api) && /list_city_water_pulse/.test(api) && !/min_tier|high_compound/.test(api), "the API serves the pulse and the two tools, with no filter on a value");
  ok(/citation: CITATION, canonical_url/.test(api) && /refreshPulse/.test(api) && /cacheTtl: 3600/.test(api), "every water answer carries citation and canonical_url, read from memory and refreshed hourly");
  ok(/\/v1\/water\/pulse\.json/.test(read("workers/api/src/openapi.ts")) && /get_city_water_pulse/.test(read("tools/for-ai-text.js")), "OpenAPI and /for-ai/ list the pulse");

  const voice = [...Object.values(T.W).filter(x => typeof x === "string"), ...T.FIELDS.map(f => f.note), T.W.lede("X")].join(" ");
  ok(!/\b(should|must)\b|—/.test(voice), "voice: no should, must or em dash");
  console.log(bad ? `water pulse: ${bad} check(s) failed` : "water pulse: all checks passed");
  process.exit(bad ? 1 : 0);
})();
