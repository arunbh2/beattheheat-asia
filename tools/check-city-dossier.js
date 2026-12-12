#!/usr/bin/env node
// Common Shade: checks the city dossier layout on every city page (tools/build-static.js page(), tools/city-dossier.js,
// cities/dossier.css and cities/dossier.js, December 2026). On each /cities/<slug>/index.html with <!--dz-start-->:
//   - the hero's h1 is the city's name, and nothing is run together after a label (the old "City deep diveAhmedabad");
//   - the rail lists only sections that are on the page, each once, each with a label;
//   - the gaps card ("What's still missing here") comes after every evidence section and before Sources, and no h2
//     above it says a thing was not found (the feed states of the news section are a reading of a live list, not a gap);
//   - OpenStreetMap tags appear only inside the "Data source & OpenStreetMap tags" details;
//   - the strings other checks read are kept once (heat today, water pulse, open map, news, the context markers);
//   - running the dossier pass again changes nothing.
"use strict";
const fs = require("fs"), path = require("path");
const ROOT = path.join(__dirname, ".."), read = f => fs.readFileSync(path.join(ROOT, f), "utf8");
let bad = 0; const ok = (c, m) => { if (!c) { console.log("  FAIL", m); bad++; } };
const LIVE = JSON.parse(read("data/core/LIVE_CITIES.json"));
const strip = h => h.replace(/<[^>]+>/g, "").replace(/&amp;/g, "&").replace(/&#39;|&rsquo;|’/g, "'").trim();
let pages = 0, rails = 0;
for (const c of LIVE) {
  const f = `cities/${c.id}/index.html`;
  if (!fs.existsSync(path.join(ROOT, f))) continue;
  const h = read(f);
  if (!h.includes("<!--dz-start-->")) { ok(false, `${f}: no dossier marker`); continue; }
  pages++;
  const main = h.slice(h.indexOf("<main"), h.indexOf("</main>"));
  const h1 = (main.match(/<h1[^>]*>([\s\S]*?)<\/h1>/) || [])[1];
  ok(h1 && strip(h1) === c.name, `${f}: the hero's h1 reads "${h1 && strip(h1)}", not the city's name "${c.name}"`);
  ok(!/City deep dive[A-Z]/.test(strip(main)), `${f}: a label runs into the next word ("City deep dive…")`);
  ok((main.match(/<!--dz-rail-->/g) || []).length === 1 && (main.match(/<!--dz-end-->/g) || []).length === 1, `${f}: the rail and its end marker appear once`);
  const rail = (main.match(/<nav class="dz-rail"[\s\S]*?<\/nav>/) || [""])[0];
  const ids = [...rail.matchAll(/href="#([^"]+)"/g)].map(m => m[1]);
  rails += ids.length;
  ok(ids.length >= 5, `${f}: the rail lists ${ids.length} sections`);
  ok(new Set(ids).size === ids.length, `${f}: a section is listed twice in the rail`);
  for (const id of ids) ok(main.includes(`id="${id}"`), `${f}: the rail links #${id}, which is not on the page (populated sections only)`);
  ok(![...rail.matchAll(/<a[^>]*>([\s\S]*?)<\/a>/g)].some(m => !strip(m[1])), `${f}: a rail link has no label`);
  const gaps = main.indexOf('id="missing"'), srcs = main.lastIndexOf("<section", main.indexOf('id="dz-sources"'));
  ok(gaps > 0 && srcs > gaps, `${f}: the gaps card comes before Sources`);
  const between = main.slice(gaps, srcs);
  ok(!/<section class="[^"]*dz-sec/.test(between.slice(between.indexOf(">") + 1).replace(/<section class="dz-gaps[^"]*"/, "")), `${f}: an evidence section sits after the gaps card`);
  ok(/Share it/.test(between) && /href="\/join\/"/.test(between), `${f}: the gaps card asks readers to share a verified local study`);
  const above = main.slice(main.indexOf("<!--dz-start-->"), gaps);
  for (const m of above.matchAll(/<h2[^>]*>([\s\S]*?)<\/h2>/g)) ok(!/^(No checked|Not found yet|No .* found yet)/i.test(strip(m[1])), `${f}: an empty h2 above the gaps card: "${strip(m[1])}"`);
  // OSM tags stay in their details
  const det = (main.match(/<details class="dz-tags">[\s\S]*?<\/details>/) || [""])[0];
  ok(/Data source &amp; OpenStreetMap tags/.test(det), `${f}: the OpenStreetMap tags are not in "Data source & OpenStreetMap tags"`);
  ok(!/(amenity|leisure|healthcare|emergency)=/.test(main.replace(det, "")), `${f}: a raw OpenStreetMap tag shows outside its details`);
  // strings other checks read, kept once
  for (const s of ['id="heat-today"', 'id="water-pulse"', 'id="open-map"', "data-city-news", "<!--rn-ctx-->"]) {
    const n = h.split(s).length - 1;
    ok(s.startsWith("<!--") ? n >= 1 : n === 1, `${f}: ${s} appears ${n} times`);
  }
  ok(/\/cities\/dossier\.css\?v=\d+/.test(h) && /\/cities\/dossier\.js\?v=\d+/.test(h), `${f}: the dossier stylesheet or script is not linked`);
  ok(!/city-heat\.js\?v=1"/.test(h), `${f}: city scripts load with the fonts' cache version (?v=1), not the site's`);
}
ok(pages === LIVE.length, `${pages} dossier pages for ${LIVE.length} covered cities`);
// the pass is idempotent
const before = read(`cities/${LIVE[0].id}/index.html`);
require("./city-dossier.js")();
ok(read(`cities/${LIVE[0].id}/index.html`) === before, "running the dossier pass twice changes the page");
console.log(bad ? `city dossier: ${bad} problem(s)` : `city dossier: ${pages} pages, ${rails} rail links, all checks pass`);
process.exit(bad ? 1 : 0);
