// Where will the water and shade come from? (/cities/land-water-and-heat/): records, gate, geography on every city page,
// Finder records, printed briefs and text files. Each failure says what to fix.   node tools/check-land-water.js
"use strict";
const fs = require("fs"), path = require("path"), ROOT = path.join(__dirname, ".."), rd = f => fs.readFileSync(path.join(ROOT, f), "utf8");
const M = require("./land-water.js"), B = require("./build-land-water.js"), T = require("./land-water-text.js"), C = M.CORE, H = require("../heat-tools/finder-core.js"), G = require("./source-gate.js");
let n = 0; const bad = [], ok = (c, m) => { n++; if (!c) bad.push(m); };
const text = h => h.replace(/<script[\s\S]*?<\/script>/g, " ").replace(/<[^>]+>/g, " ").replace(/&amp;/g, "&").replace(/&quot;/g, '"').replace(/\s+/g, " ");
const cities = JSON.parse(rd("data/core/LIVE_CITIES.json")), S = require("./solution-records.js"), sols = new Set([...S.published(), ...S.sxPublished()].map(s => s.id)), R = M.records(), env = { cities, sols }, clone = x => JSON.parse(JSON.stringify(x));

// ---- 1. the records, and records broken on purpose ----
M.problems(R, env).forEach(p => ok(false, "data/land-water-heat/: " + p)); n++;
const breaks = (what, f, re) => { const X = clone(R); f(X); ok(M.problems(X, env).some(p => re.test(p)), `fixture: ${what} is not refused (problems() in tools/land-water.js)`); };
breaks("a duplicate layer id", X => X.layers.push(clone(X.layers[0])), /used twice/);
breaks("a layer without a unit", X => { X.layers[0].unit = ""; }, /"unit" is empty/);
breaks("a layer without a period", X => { X.layers[0].period = ""; }, /"period" is empty/);
breaks("a layer of a missing tool", X => { X.layers[0].resource = "none"; }, /does not exist/);
breaks("an outside tool with no country", X => { X.resources[0].countries = []; }, /offered everywhere/);
breaks("a Jalgaon supply line on Nanded", X => { X.places.find(p => p.id === "nanded").supply = X.places.find(p => p.id === "jalgaon").supply.slice(0, 1); }, /cannot describe this one/);
breaks("an area line used as a supply record", X => { X.places.find(p => p.id === "akola").supply = ["reg-size"]; }, /supply line needs|cannot describe/);
breaks("a non-Indian city in the places", X => { X.places[0].id = "singapore"; }, /country differs/);
breaks("an unpublished solution", X => { X.journeys[0].solutions = [{ id: "nope" }]; }, /not published/);
breaks("a measure without a total", X => { X.journeys[0].measure.bottom = ""; }, /out of what/);

// ---- 2. one rule decides what a city is offered ----
const el = id => M.eligible(cities.find(c => c.id === id), R.places).route;
for (const c of cities) ok((M.eligible(c, R.places).route === "none") === (c.country !== "India"), `${c.id}: eligible() offers India's maps outside India, or none in India`);
ok(["jalgaon", "nanded"].every(i => el(i) === "landscape") && ["akola", "delhi", "mumbai"].every(i => el(i) === "field"), "eligible(): Jalgaon and Nanded are on the map; Akola and Mumbai are not listed and Delhi only in part");
const less = R.places.filter(p => p.id !== "jalgaon"); ok(M.eligible({ id: "jalgaon", country: "India" }, less).route === "field", "removing a coverage row does not remove the map offer");
const unt = clone(R.places); delete unt.find(p => p.id === "jalgaon").explorer.tested; ok(M.eligible({ id: "jalgaon", country: "India" }, unt).route === "field", "a place never tested is offered the map");

// ---- 3. every city page as built ----
for (const c of cities) {
  const h = rd(`cities/${c.id}/index.html`), t = text(h), i = B.inviteOf(c), k = (h.match(/id="land-water"/g) || []).length;
  if (c.country !== "India") { ok(k === 0 && !/land-water-and-heat|CoRE Stack|core-stack|Know Your Landscape|Landscape Explorer/i.test(h.replace(/<header[\s\S]*?<\/header>/, "").replace(/<!--csn[\s\S]*?<!--\/csn-->/g, "").replace(/<script[\s\S]*?<\/script>/g, "")), `cities/${c.id}: carries an India-only recommendation`); ok(!i, `${c.id}: inviteOf() is not null`); continue; }
  ok(k === 1, `cities/${c.id}: ${k} invitations, not one`);
  const s = h.slice(h.indexOf('id="land-water"')).split("</section>")[0]; ok(s.includes(i.href), `cities/${c.id}: the invitation does not lead to its own question`);
  ok((s.match(/<a /g) || []).length === 1 && !/https?:/.test(s), `cities/${c.id}: the invitation carries more than its one link`);
  ok(M.eligible(c, R.places).landscape === /when ponds around/.test(s) || el(c.id) === "landscape" && R.places.find(p => p.id === c.id).journey === "waiting-shade", `cities/${c.id}: the words about ponds do not match the map's coverage`);
  ok(!/\bdam\b|reservoir|supplied by|supplies the city|drinkable|safe to drink/i.test(text(s)), `cities/${c.id}: the invitation claims a source or a quality`);
  ok(h.indexOf('id="open-map"') < h.indexOf('id="land-water"') && h.indexOf('id="land-water"') < h.indexOf("<!--dz-gaps-->"), `cities/${c.id}: the invitation is not between the open map and the final gaps card`);
}

// ---- 4. the guide ----
const page = rd("cities/land-water-and-heat/index.html"), body = page.slice(page.indexOf('id="lw"')).split("</main>")[0], pt = text(body);
ok((page.match(/<h1[\s>]/g) || []).length === 1 && body.includes(T.PAGE.title.replace(/'/g, "&#39;")) , "guide: one h1 with the title");
for (const j of R.journeys) { ok(body.includes(`id="${j.id}"`), `guide: no question ${j.id}`); for (const s of ["start", "map", "link", "walk", "next"]) ok(body.includes(`id="${j.id}-${s}"`), `guide: ${j.id} has no step "${s}"`); }
ok((body.match(/An invented example/g) || []).length >= R.journeys.length, "guide: a scene is not labelled as invented");
for (const p of R.places) for (const k of p.supply) { const l = require("../research/2026-12/land-water-heat/claims.js").line(k); ok(pt.includes(l.text) === !!M.line(k), `guide: ${k} is ${M.line(k) ? "confirmed but missing" : "held but shown"}`); }
ok(!/<iframe|<img[^>]+https?:|<script[^>]+src="https?:/i.test(body), "guide: loads something from another site");
for (const a of body.match(/<a [^>]*href="https?:[^>]*>/g) || []) ok(/noreferrer/.test(a) && /target="_blank"/.test(a), `guide: an outside link without noreferrer or a new tab: ${a.slice(0, 90)}`);
ok(!/[?&](state|district|block|tehsil)=/.test(body), "guide: a guessed address parameter for the map");
const js = rd("cities/land-water-and-heat/guide.js"); ok(!/fetch\(|XMLHttpRequest|sendBeacon|geolocation|pushState|replaceState|location\.(search|hash|href)\s*=[^=]/.test(js), "guide.js: sends, locates or writes to the address");
ok((js.match(/setItem/g) || []).length === 1, "guide.js: saves somewhere other than the Save button");

// ---- 5. the brief ----
const blank = C.text({}); ok((blank.match(/Not filled in/g) || []).length === C.QUESTIONS.length && !/\n(0|no|none)\n/i.test(blank), "brief: a blank becomes something other than \"Not filled in\"");
ok(C.clean({ place: "x".repeat(9000), nope: "y" }).place.length === 2000 && !("nope" in C.clean({ nope: "y" })), "brief: clean() lets long or unknown answers through");
ok(C.cityFrom("?city=jalgaon", ["jalgaon"]) === "jalgaon" && !C.cityFrom("?city=%3Cb%3E", ["jalgaon"]) && !C.cityFrom("?city=nope", ["jalgaon"]), "address: an unknown city id is not ignored");
const bs = rd(`print/${T.SHEETS.blank.slug}/index.html`), es = rd(`print/${T.SHEETS.example.slug}/index.html`);
C.QUESTIONS.forEach(q => { const x = q[1]; ok(text(bs).includes(x) && text(es).includes(x), `print sheets: missing "${x}"`); ok(T.EXAMPLE.a[q[0]], `example: no answer for ${q[0]}`); });
ok(/made up/.test(text(es)) && !/Akola|Jalgaon|Nanded/.test(text(es).replace(/Live page.*/, "")), "example sheet: not labelled as invented, or names a real city");

// ---- 6. the Finder ----
const cat = JSON.parse(rd("data/heat-tools/catalogue.json")), by = Object.fromEntries(cat.records.map(r => [r.id, r]));
for (const r of R.resources) { const f = by[r.finder]; ok(f, `Finder: no record ${r.finder}`); if (f && r.countries.length) { ok(f.geography.scope === "country_specific" && f.geography.country_codes.join() === "IN", `${r.finder}: not marked as India only`); ok(f.links.primary_url === r.url, `${r.finder}: its address differs from data/land-water-heat/resources.json`); } }
const ids = o => H.filter(cat.records, Object.assign(H.emptyState(), o)).groups.flatMap(g => g.items).map(r => r.id), core = i => /^core_stack_/.test(i);
for (const q of ["CoRE Stack", "Core Stack", "corestack", "Know Your Landscape", "watershed", "micro-watershed", "seasonal ponds", "tree cover", "irrigation stress"]) ok(ids({ q }).includes("core_stack_know_your_landscape"), `Finder: "${q}" does not find Know Your Landscape`);
for (const q of ["water at a market", "trees near a school", "shade", "water access"]) { ok(ids({ q }).includes("cs_land_water_guide"), `Finder: "${q}" does not find the guide`); }
for (const q of ["heat warning today", "heat warning", "Akola water supply", "water shortage in Singapore", "zzqx"]) ok(!ids({ q }).some(core), `Finder: "${q}" offers a landscape map`);
for (const [c] of H.COUNTRIES) if (c !== "IN") ok(!ids({ country: c }).some(core), `Finder: ${c} is offered an India-only map`);
ok(ids({ decision: ["check_land_water"] }).length === 3, "Finder: the task lists something other than its three records");

// ---- 7. the text files say the same ----
const full = rd("llms-full.txt"); ok(full.includes(`## ${T.PAGE.title}`), "llms-full.txt: no section for the guide");
M.heldKeys().forEach(k => ok(!full.includes(require("../research/2026-12/land-water-heat/claims.js").line(k).text), `llms-full.txt: shows the held line ${k}`));
ok(rd("sitemap.xml").includes("/cities/land-water-and-heat/"), "sitemap.xml: no guide"); ok(rd("cities/index.html").includes(T.URL), "cities index: no link to the guide");
ok(!rd("data/core/LIVE_CITIES.json").includes("land-water"), "the guide is counted as a city");
bad.forEach(b => console.error("  FAIL " + b)); console.log(`${bad.length ? "FAIL" : "ok"} check-land-water: ${n - bad.length} passed, ${bad.length} failed`); process.exit(bad.length ? 1 : 0);
