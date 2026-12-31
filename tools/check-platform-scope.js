#!/usr/bin/env node
"use strict";
// Common Shade: what the platform is, and where its evidence is from (docs/platform-scope.md). Fails, naming the file, when
//   1. an identity line (homepage, footer, /for-ai/, llms.txt, openapi.json, feeds, README, partner API) names a region as
//      what the platform is about, or is missing the shared words of tools/platform-text.js
//   2. anywhere else, a sentence describes the whole platform as being about one region, or claims worldwide coverage
//   3. the files an assistant reads no longer say where the evidence is from today
//   4. that statement stops being true: a published city or country outside data/site/coverage.json, or most studies from elsewhere
// It starts by failing on purpose: each rule is tried on a line it has to catch and on one it has to leave alone.
const fs = require("fs"), path = require("path"), cp = require("child_process");
const ROOT = path.join(__dirname, ".."), P = require("./platform-text.js"), COVER = require("../data/site/coverage.json");
const read = f => fs.readFileSync(path.join(ROOT, f), "utf8"), json = f => JSON.parse(read(f));
let bad = 0; const ok = (c, m, more) => { if (c) console.log("  ok  ", m); else { bad++; console.log("  FAIL", m); (more || []).slice(0, 12).forEach(x => console.log("        " + x)); } };
const plain = s => String(s || "").replace(/<[^>]+>/g, " ").replace(/&amp;/g, "&").replace(/&#39;|&rsquo;/g, "'").replace(/\s+/g, " ").trim();

// ---- the rules ----
const NAMES = [...P.REGIONS, "Asia", "Asian", "South-East Asia"], REGION = new RegExp(`\\b(${NAMES.join("|")})\\b`);
const noOldName = s => s.replace(/BeatTheHeat\.Asia/g, "");
const bounded = s => REGION.test(noOldName(s));                                    // for an identity line: no region at all
// for any sentence: the platform's own noun, then "heat in <region>", with no full stop between
const WHOLE = new RegExp(`\\b(evidence (?:platform|base)|knowledge (?:platform|base)|living map|shared map|systems map|sourced map|everyone working|Common Shade is|Common Shade maps)\\b[^.|<>"]{0,110}\\bheat\\b[^.|<>"]{0,50}\\b(?:in|across) (?:${NAMES.join("|")}|South and Southeast)\\b`);
// the platform's own name as the subject, then a region, whatever stands between
const BUILT = new RegExp(`\\bCommon Shade (?:is|maps|brings|gathers|serves|exists|focuses|covers|began)\\b(?! (?:not|open to))[^.|<>"]{0,120}\\b(?:${NAMES.join("|")}|South and Southeast)\\b`);
const WORLD = /\b(?:Common Shade|the platform|this (?:site|platform))\b[^.|<>"]{0,60}\b(?:covers (?:every|all) countr|comprehensive global|global coverage|worldwide coverage|evidence for every country)/i;
const DENIED = /\b(?:not|no|never)\b[^.]{0,40}\b(?:evidence for every country|global coverage)/i;
const claims = s => WORLD.test(s) && !DENIED.test(s);

const caught = [["An open evidence platform on extreme heat in South and Southeast Asia", bounded], ["Common Shade maps how extreme heat harms homes across Asia", s => WHOLE.test(s)],
  ["A living map of extreme heat in South and Southeast Asia, updated", s => WHOLE.test(s)], ["Common Shade is being built by people across South and Southeast Asia who work on heat", s => BUILT.test(s)], ["Common Shade offers comprehensive global evidence", claims]];
const left = [[P.DESCRIPTOR, bounded], [P.DESCRIPTOR + " " + P.COVERAGE, s => WHOLE.test(s)], ["Workplace heat law in South and Southeast Asia, country by country", s => WHOLE.test(s)],
  ["first published as BeatTheHeat.Asia", bounded], [P.FOR_MACHINES, claims]];
ok(caught.every(([s, f]) => f(s)) && left.every(([s, f]) => !f(s)), "the rules catch the five lines they are for and leave five accurate ones alone",
  [...caught.filter(([s, f]) => !f(s)).map(([s]) => "missed: " + s), ...left.filter(([s, f]) => f(s)).map(([s]) => "wrongly caught: " + s)]);

// ---- 1. identity lines: [where, the words, the shared words it has to hold] ----
const home = read("index.html"), pick = (s, re) => plain((s.match(re) || [])[1]), meta = f => pick(read(f), /<meta name="description" content="([^"]*)"/);
const FA = json("for-ai.json"), OPEN = json("openapi.json"), llms = read("llms.txt"), ld = [...home.matchAll(/<script type="application\/ld\+json">([\s\S]*?)<\/script>/g)].map(m => JSON.parse(m[1]));
const mcp = read("workers/api/src/mcp.ts"), oa = read("workers/api/src/openapi.ts"), site = ld.find(x => x["@type"] === "WebSite") || {}, set = ld.find(x => x["@type"] === "Dataset") || {};
const share = json("data/site/share.json").pages;
const ID = [
  ["homepage title", pick(home, /<title>([^<]*)/)], ["homepage description", meta("index.html"), P.DESCRIPTOR], ["homepage label", pick(home, /<p class="hp-k">([^<]*)/)],
  ["homepage heading", pick(home, /<h1[^>]*>([\s\S]*?)<\/h1>/)], ["homepage og:description", pick(home, /property="og:description" content="([^"]*)"/), P.DESCRIPTOR], ["homepage WebSite record", site.description, P.DESCRIPTOR],
  ["homepage Dataset name", set.name], ["footer", pick(home, /<div class="csf__top">([\s\S]*?)<\/div>/), P.FOOTER], ["/for-ai/ Dataset name", ((read("for-ai/index.html").match(/"@type":"Dataset"[^{}]*?"name":"([^"]*)"/) || [])[1])],
  ["for-ai.json summary", FA.summary, P.DESCRIPTOR], ["for-ai.json citation", FA.citation.site], ["llms.txt opening", (llms.match(/^> (.*)$/m) || [])[1], P.DESCRIPTOR],
  ["openapi.json summary", OPEN.info.summary], ["feed subtitle", pick(read("feed.xml"), /<subtitle>([^<]*)/)],
  ["partner API summary", (oa.match(/summary: "([^"]*evidence[^"]*)"/) || [])[1]], ["MCP server title", (mcp.match(/new McpServer\(\{[^}]*title: "([^"]*)"/) || [])[1]],
  ...["/", "/for-ai/", "/join/", "/understand/", "/briefs/", "/use-with-ai/", "/whats-new/"].map(p => [`share text of ${p}`, share[p] && share[p].text]),
  ...["approach", "join", "for-ai", "guide", "understand", "use-with-ai", "briefs", "story"].map(p => [`/${p}/ description`, meta(`${p}/index.html`)]),
];
const idBad = ID.filter(([, s, want]) => !s || bounded(s) || (want && !plain(s).includes(want))).map(([k, s]) => `${k}: ${s ? plain(s).slice(0, 160) : "not found where this check looks for it"}`);
ok(!idBad.length, `${ID.length} identity lines name no region and keep the shared words (tools/platform-text.js)`, idBad);
ok(/C\.PLATFORM\.descriptor/.test(mcp) && /C\.PLATFORM\.coverage/.test(mcp) && /C\.PLATFORM\.descriptor/.test(oa) && /platform-text\.js/.test(read("tools/build-api-bundle.js")), "the partner API and MCP server take their words from the same module");
ok(!read("README.md").split("\n").slice(0, 6).some(l => WHOLE.test(l)) && read("README.md").includes(P.TAGLINE), "README.md opens with the platform's own words and the tagline");

// ---- 2. every other published or working text ----
// kept: records of past work, published editions, staged sources, and the scripts of films already made
const KEPT = /^(research\/|data\/(inbox|reconcile|evidence|taxonomy|kb|living-knowledge)\/|docs\/architecture\/|whats-new\/20|signals\/20|data\/site\/(growth|page-versions|signals-editions)|growing\/|evidence\/heat-taxonomy\/(downloads|v)|tools\/(films|reels?|launch)\/|tools\/check-platform-scope\.js|workers\/api\/(node_modules|src\/data)\/)/;
const files = cp.execFileSync("git", ["ls-files", "-co", "--exclude-standard"], { cwd: ROOT, encoding: "utf8", maxBuffer: 1 << 29 }).split("\n").filter(f => /\.(html|md|txt|json|js|ts|xml|css)$/.test(f) && !KEPT.test(f) && fs.existsSync(path.join(ROOT, f)));
const hits = [], big = [];
for (const f of files) { const s = read(f); for (const line of s.split("\n")) { if (!/heat|Common Shade|platform/.test(line)) continue; const m = line.match(WHOLE) || line.match(BUILT); if (m && !hits.some(h => h.startsWith(f + ":"))) hits.push(`${f}: ...${m[0].slice(0, 200)}`);
  const w = line.match(WORLD); if (w && !DENIED.test(line)) big.push(`${f}: ...${w[0].slice(0, 160)}`); } }
ok(files.length > 3000 && !hits.length, `${files.length} files: no sentence makes one region the platform's subject`, hits);
ok(!big.length, "no sentence claims evidence for every country", big);

// ---- 3. where the evidence is from is still said, where an assistant or a program reads first ----
ok(FA.coverage && FA.coverage.scope && FA.coverage.regions.join() === P.REGIONS.join() && FA.coverage.note === P.FOR_MACHINES, "for-ai.json gives the scope, the regions covered today and the note");
const SAY = [["llms.txt", llms], ["for-ai.txt", read("for-ai.txt")], ["openapi.json", OPEN.info.description], ["homepage", plain(home)], ["/for-ai/", plain(read("for-ai/index.html"))]].filter(([, s]) => !s.includes(P.COVERAGE)).map(x => x[0]);
if (!plain(read("approach/index.html")).includes(`Mainly ${P.WHERE}`)) SAY.push("/approach/#coverage");
ok(!SAY.length, "six places say where the evidence comes from so far", SAY);

// ---- 4. and it is true ----
const all = COVER.regions.flatMap(r => r.countries), names = new Set(all.flatMap(c => [c.name, ...(c.also || [])])), dup = k => all.map(c => c[k]).filter((x, i, a) => a.indexOf(x) !== i);
ok(all.length && !dup("iso2").length && !dup("slug").length && all.every(c => /^[A-Z]{2}$/.test(c.iso2) && /^[a-z-]+$/.test(c.slug) && c.name), `data/site/coverage.json: ${COVER.regions.length} regions, ${all.length} countries, each once`, [...dup("iso2"), ...dup("slug")]);
const cities = json("data/core/LIVE_CITIES.json"), out = [...cities.filter(c => !names.has(c.country)).map(c => `city ${c.name}: ${c.country}`), ...json("tools/open-data/regions.json").countries.filter(c => !names.has(c.name)).map(c => `country ${c.name}`)];
ok(cities.length && !out.length, `${cities.length} cities and every country snapshot are in a covered country`, out.concat(out.length ? ["add the country to data/site/coverage.json; the wording follows"] : []));
const raw = json("evidence-map/studies.json"), rows = Array.isArray(raw) ? raw : raw.studies || Object.values(raw).find(Array.isArray), uniq = new Map(rows.map(r => [r.url || r.title, r])), from = [...uniq.values()].filter(r => r.from_region === "yes" || r.from_region === true).length;
ok(uniq.size && from * 2 > uniq.size, `"mainly" holds: ${from} of ${uniq.size} studies on the evidence map are from these regions`);

console.log(bad ? `\n${bad} problem${bad > 1 ? "s" : ""}. The words and the reasons are in docs/platform-scope.md.` : "\nThe platform's scope and its present coverage are both stated, and agree everywhere.");
process.exit(bad ? 1 : 0);
