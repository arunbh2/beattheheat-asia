#!/usr/bin/env node
"use strict";
// Common Shade: the site's own address (data/site/origin.json). Fails, naming the file and the line, when
//   1. a file kept by hand, or CNAME, names another address than the setting (node tools/build-static.js brings them in line)
//   2. a page's canonical link, or an address in the sitemap or robots.txt, is not on the canonical address
//   3. an id published before the move no longer sits in the namespace it was published in (taxonomy IRIs, feed ids, calendar UIDs)
//   4. a tool types an address of its own instead of reading tools/site-origin.js
//   5. once the site has moved: the earlier address appears anywhere that is not explained in KEPT below
//   node tools/check-site-origin.js [--list]      --list prints every kind of kept reference with its count
const fs = require("fs"), path = require("path"), cp = require("child_process"), O = require("./site-origin.js"), A = require("./site-address.js");
const ROOT = path.join(__dirname, ".."), read = f => fs.readFileSync(path.join(ROOT, f), "utf8");
let bad = 0; const ok = (c, m, more) => { if (c) console.log("  ok  ", m); else { bad++; console.log("  FAIL", m); (more || []).slice(0, 12).forEach(x => console.log("        " + x)); } };
const git = (...a) => cp.execFileSync("git", a, { cwd: ROOT, encoding: "utf8", maxBuffer: 1 << 29 });
const FILM = /^tools\/(explainers|films|reels?|launch|mapguide|shorts|share-image|brand)\//;

// ---- 1. files kept by hand ----
const d = A.differs(); ok(!d.length, `${A.FILES.length} files kept by hand and CNAME name ${O.HOST}`, d.map(x => x.f + (x.missing ? " (missing: take it off the list in tools/site-address.js)" : " (run node tools/build-static.js)")));

// ---- 2. canonical links, sitemap, robots ----
const pages = git("ls-files", "*index.html").split("\n").filter(f => f && !/^\./.test(f)), off = [];
let canon = 0;
for (const f of pages) { const m = read(f).match(/<link rel="canonical" href="([^"]+)"/); if (!m) continue; canon++; if (!m[1].startsWith(O.SITE + "/")) off.push(`${f}: ${m[1]}`); }
ok(canon > 1000 && !off.length, `${canon} pages name a canonical address on ${O.HOST}`, off);
const locs = [...read("sitemap.xml").matchAll(/<loc>([^<]+)</g)].map(m => m[1]), stray = locs.filter(u => !u.startsWith(O.SITE + "/"));
ok(locs.length > 1000 && !stray.length, `${locs.length} sitemap addresses are on ${O.HOST}`, stray);
// the form Google asks for: the declaration first, the sitemap namespace, and one clean address in every entry
const smx = read("sitemap.xml"), entries = [...smx.matchAll(/<url>([\s\S]*?)<\/url>/g)].map(m => m[1]), loose = entries.filter(e => (e.match(/<loc>[^\s<>&]+<\/loc>/g) || []).length !== 1);
ok(smx.startsWith('<?xml version="1.0" encoding="UTF-8"?>\n<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">') && smx.trimEnd().endsWith("</urlset>"), "sitemap.xml opens with the XML declaration and the sitemap namespace");
ok(entries.length === locs.length && !loose.length && !/<url\s*\/>/.test(smx) && new Set(locs).size === locs.length, "every sitemap entry holds one address, once, with no spaces in it", loose);
ok(read("robots.txt").includes(`Sitemap: ${O.SITE}/sitemap.xml`), "robots.txt points to the sitemap");

// ---- 3. ids already published stay in their namespace ----
const idBad = [];
for (const f of git("ls-files", "*feed.xml").split("\n").filter(Boolean)) for (const m of read(f).matchAll(/<id>([^<]+)<\/id>/g)) if (/^https?:/.test(m[1]) && !m[1].startsWith(O.ID + "/")) idBad.push(`${f}: ${m[1]}`);
for (const f of git("ls-files", "*.ics").split("\n").filter(Boolean)) for (const m of read(f).matchAll(/^UID:.*@(\S+)/gm)) if (m[1].trim() !== O.ID_HOST) idBad.push(`${f}: ${m[0]}`);
const concept = git("grep", "-I", "-h", "-o", "-E", "https://[a-z.]+/evidence/heat-taxonomy/concept/CS-C-000112/", "--", "evidence/heat-taxonomy/downloads").split("\n").filter(Boolean);
ok(concept.length && concept.every(u => u.startsWith(O.ID + "/")) && !idBad.length, `published ids stay in ${O.ID} (taxonomy terms, feed entries, calendar entries)`, idBad.length ? idBad : ["a taxonomy download names a term outside its namespace"]);

// ---- 4. no tool types the address ----
const typed = git("ls-files", "tools").split("\n").filter(f => /\.js$/.test(f) && !FILM.test(f) && !/^tools\/(site-origin|site-address|check-site-origin)\.js$/.test(f))
  .flatMap(f => read(f).split("\n").map((l, i) => ({ f, i, l })).filter(x => /(https:\/\/|["'`])(www\.|api\.)?(beattheheat|commonshade)\.asia\b/i.test(x.l) && !/^\s*(\/\/|\*)/.test(x.l) && !/first published|alternateName/i.test(x.l))).map(x => `${x.f}:${x.i + 1} ${x.l.trim().slice(0, 120)}`);
ok(!typed.length, "no tool types an address of its own (use require(\"./site-origin.js\"))", typed);

// ---- 5. after the move, every mention of the earlier address is explained ----
const T = "evidence/heat-taxonomy/";
const KEPT = [   // [what it is, which file, the text around the mention]
  ["ids: the heat taxonomy's terms, statements and schema, and its published editions", /^(evidence\/heat-taxonomy|data\/taxonomy)\//, null],
  ["ids: feed entries", /feed\.xml$/, /<id>https:\/\/$/], ["ids: calendar entries", /\.ics$/, /^UID:.*@$/m],
  ["ids: the dataset", /^(index\.html|for-ai\.json|for-ai\/index\.(html|md)|openapi\.json|llms(-full)?\.txt)$/, /"@id":\s*"https:\/\/$/],
  ["an example download shown in the API description", /^openapi\.json$/, /(CS-C-\d+|concept|cs"?: ?\\?"?|@context).{0,60}https:\/\/$/s],
  ["ids: the heat taxonomy, named in the site's own guides", /^(openapi\.json|llms(-full)?\.txt)$/, /https:\/\/$/],
  ["the way back to work saved at the earlier address", /^my\/index\.(html|md)$/, /(Saved something at |https:\/\/)$/],
  ["tests of the earlier address", /^workers\/api\/test\//, null],
  ["the name it was first published under", /./, /(first published as|alternateName": ?"|also_known_as[^\n]{0,80}|"first_published_as[^\n]{0,60}|under the name )\W*$/i],
  ["the e-mail address", /./, /[a-z]@$/],
  ["visit counting: a reader arriving from the earlier address came from this site, not another", /^visits\.js$/, /"own":\["$/],
  ["records of past work, research and checks", /^(research|briefs|docs|data\/(reconcile|evidence|inbox|funding|signals-candidates|site\/briefs|site\/growth\.json)|kg|PHASE-|\.github|\.claude|\.agents|data\/static\/aidmi|data\/kg)/, null],
  ["project notes for maintainers", /^(CLAUDE|AGENTS|README|CONTRIBUTING|SECURITY)\.md$/, null],
  ["the setting itself, and films already made", /^(data\/site\/origin\.json|tools\/|media\/)/, null],
  ["pages of a published State of the field edition, kept as published", /^whats-new\/\d{4}-\d{2}\//, null]
];
if (O.MOVED) {
  const count = {}, un = [], files = git("grep", "-I", "-l", "-i", "-F", O.ID_HOST).split("\n").filter(Boolean);
  for (const f of files) {
    const whole = KEPT.find(k => k[1].test(f) && !k[2]); const s = whole ? null : read(f);
    if (whole) { count[whole[0]] = (count[whole[0]] || 0) + 1; continue; }
    for (const m of s.matchAll(new RegExp(O.ID_HOST.replace(/\./g, "\\."), "gi"))) {
      const before = s.slice(Math.max(0, m.index - 160), m.index), k = KEPT.find(k => k[2] && k[1].test(f) && k[2].test(before));
      if (k) count[k[0]] = (count[k[0]] || 0) + 1; else un.push(`${f}: …${before.slice(-60).replace(/\s+/g, " ")}${m[0]}${s.slice(m.index + m[0].length, m.index + m[0].length + 40).replace(/\s+/g, " ")}`);
    }
  }
  ok(!un.length, `every mention of ${O.ID_HOST} left after the move is explained`, un.concat(un.length > 12 ? [`and ${un.length - 12} more`] : []));
  if (process.argv.includes("--list")) for (const [k, n] of Object.entries(count)) console.log(`        ${n}  ${k}`);
} else console.log(`  note  the site is at ${O.HOST}; the list of kept mentions is checked once it moves`);
console.log(bad ? `\nsite address: ${bad} problem(s)` : "\nsite address: all good"); process.exit(bad ? 1 : 0);
