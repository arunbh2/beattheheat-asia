// Visit counting, from the files alone: every page with a menu loads /visits.js once and says its own address; nothing else
// counts, and no page loads another site's counter; the rules let only listed words through; every event a page script or a
// door uses is in the dictionary (data/site/analytics.json). Then each rule is broken on purpose, to see it caught.
// tools/check-visits-ui.js reads the requests themselves in a browser. See docs/analytics.md.
"use strict";
const fs = require("fs"), path = require("path"), vm = require("vm"), { execFileSync } = require("child_process");
const ROOT = path.join(__dirname, ".."), R = f => fs.readFileSync(path.join(ROOT, f), "utf8");
const B = require("./build-visits.js"), CORE = require("./visits-core.js"), ORIGIN = require("./site-origin.js"), MOVED = require("./moved.js"), C = B.settings(), A = B.CONFIG, X = CORE.rules(C), BOTH = B.settings("growth-record-test");
const bad = []; let n = 0; const ok = (c, m) => { n++; if (!c) bad.push(m); };

// ---- the pages ----
const files = execFileSync("git", ["ls-files", "--cached", "--others", "--exclude-standard", "-z", "*.html", "*.js"], { cwd: ROOT, maxBuffer: 1 << 28 }).toString().split("\0")
  .filter(f => f && !/^(\.|tools\/|research\/|workers\/|scripts\/|docs\/|kg\/|data\/|node_modules\/)/.test(f) && fs.existsSync(path.join(ROOT, f)));
const OTHER = /gc\.zgo\.at|\bcount\.js\b|google-analytics|googletagmanager|plausible\.io|matomo|umami\.is|cloudflareinsights|connect\.facebook/;
const SENDS = /(?!www\.)\b[a-z0-9-]+\.goatcounter\.com/;
function page(f, t) {
  const out = [], where = f === "404.html" ? "/404/" : "/" + f.replace(/index\.html$/, "");
  if (OTHER.test(t)) out.push(`${f} loads or names another counter (${t.match(OTHER)[0]}); only /visits.js counts`);
  if (SENDS.test(t)) out.push(`${f} holds the counter's own address; only visits.js does`);
  const tags = t.match(/<script[^>]*src="\/visits\.js[^>]*>/g) || [], menu = /<header class="csn[" ]/.test(t);
  if (!menu) { if (tags.length) out.push(`${f} has no menu but loads /visits.js`); return { out, menu }; }
  if (!B.counted(where)) { if (tags.length) out.push(`${f} is in not_counted but loads /visits.js`); return { out, menu }; }
  if (tags.length !== 1) out.push(`${f} loads /visits.js ${tags.length} times, not once: run node tools/build-static.js (tools/build-nav.js adds it with the menu)`);
  else if (!tags[0].includes(`data-visit-page="${where}"`)) out.push(`${f} tells the counter another address than ${where}`);
  else if ((tags[0].match(/data-visit-acts="([^"]*)"/) || [, ""])[1] !== (B.own(where).length ? B.attr(JSON.stringify(B.own(where))) : "")) out.push(`${f} listens for other actions than data/site/analytics.json gives it: run node tools/build-static.js`);
  else if (!/\sdefer/.test(tags[0])) out.push(`${f} loads /visits.js without defer, so it would hold up the page`);
  return { out, menu };
}
let menus = 0, none = [];
const ATTRS = /data-visit-(page|acts)|dataset\.visit/;   // no page script may use the tag's own attribute names, or it would find the tag
for (const f of files) {
  const t = R(f);
  if (f.endsWith(".js")) { if (f !== "visits.js" && ATTRS.test(t)) bad.push(`${f} uses an attribute name that belongs to the visit counter's tag (data-visit-...): choose another`); if (f !== "visits.js" && (OTHER.test(t) || SENDS.test(t))) bad.push(`${f} loads or names a counter; call window.goatcounter.count and let /visits.js send it`); continue; }
  const r = page(f, t); n++; bad.push(...r.out); if (r.menu) menus++; else none.push(f);
}
ok(menus > 1000, `only ${menus} pages have a menu: the list of pages was not read`);
// pages with no menu are hand-overs to a moved page or sheets offered as files; anything else would go uncounted unseen
none.filter(f => !/\/downloads\//.test(f) && !MOVED.isMoved(f.replace(/index\.html$/, ""))).forEach(f => bad.push(`${f} has no menu, so it is not counted: give it the shared menu (tools/build-nav.js), or list it as moved (tools/moved.js)`));

// ---- the script ----
const was = R("visits.js"); B.build(); ok(R("visits.js") === was, "visits.js is not what its settings make: it was edited by hand or not built; run node tools/build-static.js");
ok(C.on === A.enabled && C.host === new URL(JSON.parse(R("data/site/origin.json")).canonical).host, "visits.js counts at another address than data/site/origin.json");
ok(!/document\.cookie|sendBeacon|setItem\((?!"skipgc")/.test(was), "visits.js sets a cookie, keeps something, or sends in a way that carries cookies");
try { new vm.Script(was); } catch (e) { bad.push("visits.js does not parse: " + e.message); }

// ---- what may be said ----
const same = (got, want, m) => ok(got === want, `${m}: got "${got}", expected "${want}"`);
const own = `https://${C.host}/`;
[["https://www.google.com/search?q=heat+stroke+my+mother", "https://www.google.com/"], [ORIGIN.SITE + "/solutions/?q=zebra+clinic", own], [ORIGIN.ID + "/plan/?place=x#y", own], ...ORIGIN.OWN.map(h => ["https://www." + h + "/", own]),
  ["https://user:pass@example.org/a", ""], ["https://example.org:8443/a?b", "https://example.org/"], ["http://192.168.1.4/heat", ""], ["http://intranet/heat", ""], ["http://localhost:8765/x", ""], ["http://[::1]/x", ""], ["android-app://com.google.android.gm/x", "android-app://com.google.android.gm/"],
  ["", ""], [null, ""], ["javascript:alert(1)", ""], ["file:///home/someone/notes.html", ""], ["https://not" + ORIGIN.HOST + "/x", "https://not" + ORIGIN.HOST + "/"], ["https://example.org?name=a", "https://example.org/"]]
  .forEach(([a, b]) => same(X.referrer(a), b, "referrer " + a));
[["?utm_source=whatsapp&utm_campaign=launch-2027-01", "utm_source=whatsapp&utm_campaign=launch-2027-01"], ["?q=words&utm_source=FB&fbclid=abc", "utm_source=facebook"], ["?utm_source=someone@example.org", ""], ["?utm_source=rekha", ""], ["?utm_campaign=launch-2027-13", ""],
  ["?utm_campaign=launch-rekha", ""], ["?utm_medium=social&utm_term=x&utm_content=y&gclid=1", ""], ["?utm_source=constructor", ""], ["?utm_source=__proto__", ""], ["?xutm_source=facebook", ""], ["", ""], ["?ref=facebook&source=linkedin", ""], ["?place=akola&income=9000&utm_source=linkedin&utm_campaign=finance", "utm_source=linkedin&utm_campaign=finance"], ["?utm_source=facebook%26q=1", ""]]
  .forEach(([a, b]) => same(X.campaign(a), b, "campaign " + a));
[["plan-forecast-akola", "plan-edit"], ["heatweek-rekha", "heatweek-use"], ["heatweek-add-3", "plan-add-action"], ["heatweek-print", "heatweek-print"], ["door-health-worker", "guide-path"], ["strain-kidneys", "story-explorer"], ["city-delhi", "map-city"], ["share-whatsapp", "share-whatsapp"], ["share-anything", ""],
  ["watch-main-film", "watch-main-film"], ["my own words", ""], ["name@example.org", ""], ["", ""], ["/plan/", ""], ["plan-secret", ""], ["heat-network-filter-country", "heat-network-filter"], ["heat-tools-tool_profile_open", ""]]
  .forEach(([a, b]) => same(X.action(a), b, "event " + a));
[[C.host, "/evidence-map/studies.csv", "file-evidence-map/studies.csv"], [C.host, "/plan/", ""], ["example.org", "/a.csv", ""], ["", "uuid", ""]].forEach(([h, p, w]) => same(X.file(h, p), w, "file " + h + p));

// ---- the two accounts: one cleaned record, sent to each account it belongs to ----
const SEVEN = ["/", "/story/", "/plan/", "/finance/", "/practical/", "/together/", "/a-week-in-the-heat/"], [first, growth] = BOTH.to;
ok(BOTH.to.length === 2 && first.url === "https://beattheheat.goatcounter.com/count" && first.url !== growth.url && !growth.pages, "the first record is not the account that holds the site's history, or the growth record does not take every page");
ok(JSON.stringify(first.pages) === JSON.stringify(SEVEN), "the first record's pages changed, so its history no longer compares with itself");
[["/", "", 1], ["/plan/", "plan-print", 1], ["/", "watch-main-film", 1], ["/cities/delhi/", "", 0], ["/plan/national/", "", 0], ["/cities/delhi/", "city-save", 0], ["/story/", "map-topic", 0], ["/finance/", "cite-copy", 0], ["/", "file-data/index.json", 0]]
  .forEach(([p, e, w]) => { ok(X.holds(first, p, e) === !!w, `the first record ${w ? "misses" : "gained"} ${p} ${e}`); ok(X.holds(growth, p, e), `the growth record misses ${p} ${e}`); });
ok(JSON.stringify(B.settings("beattheheat-x").to[0]) === JSON.stringify(C.to[0]), "naming the growth record changes the first one");
let twice = ""; try { if (B.everywhere()) twice = "same"; else B.settings("beattheheat"); } catch (e) { twice = e.message; } ok(/same/.test(twice), "the same account can be named twice, so every visit would count twice in it");

// ---- the dictionary ----
const names = A.events.map(e => e.name); ok(new Set(names).size === names.length, "an event is listed twice in data/site/analytics.json");
A.events.forEach(e => { ok(/^[a-z][a-zA-Z0-9_-]*\*?$/.test(e.name) && e.group && e.means, `event "${e.name}" needs a plain name, a group and what it means`); ok(!e.at || /^(click|change|submit)$/.test(e.on), `event "${e.name}" listens for something else than click, change or submit`); });
[...A.page_only, ...A.not_counted].forEach(p => ok(/^\/.*\/$/.test(p), `"${p}" in data/site/analytics.json is not a page address`));
// every name a page script or a door sends is listed: ${...} and "+ x" stand for a word added at run time
const used = [];
const SCRIPTS = files.filter(f => /\.js$/.test(f) && f !== "visits.js" && f !== "data.js" && /goatcounter/.test(R(f)));
SCRIPTS.forEach(f => { const pre = { "heat-network/network.js": "heat-network-", "heat-tools/finder.js": "heat-tools-", "share.js": "share-" }[f] || ""; for (const m of R(f).matchAll(/\b(?:track|opened)\(\s*"([a-z][\w-]*)"/g)) if (m[1] !== "plan-") used.push([f, pre + m[1] + (/-$/.test(m[1]) ? "x" : "")]); });
for (const m of R("plan/index.html").matchAll(/data-pl-act="([a-z-]+)"/g)) used.push(["plan/index.html", "plan-" + m[1]]);   // the plan's own buttons
files.filter(f => f.endsWith(".html")).forEach(f => { const t = R(f); for (const m of t.matchAll(/data-goatcounter-click="([^"]*)"/g)) used.push([f, m[1]]); if (f.startsWith("heat-tools/")) for (const m of t.matchAll(/data-ev="([^"]*)"/g)) used.push([f, "heat-tools-" + m[1]]); });
ok(used.length > 150 && SCRIPTS.length > 6, `only ${used.length} event names were found in ${SCRIPTS.length} scripts: the reader of names is broken`);
used.forEach(([f, k]) => ok(X.action(k), `${f} sends "${k}", which data/site/analytics.json does not list, so it is dropped: add it with its group and meaning`));

// ---- the words for readers ----
const P = R("privacy/index.html");
ok(/id="counting"/.test(P) && /Do Not Track/.test(P) === A.honour_privacy_signals && /count-choice/.test(P), "/privacy/ no longer explains what is counted, how to turn it off, or the privacy signals as the settings have them (tools/build-privacy.js)");
ok(!/never sent to us|On some pages it also counts/.test(P) && !/collects no personal data/.test(R("story/index.html")), "a page describes the counting as it was before");

// ---- broken on purpose ----
const good = R("cities/delhi/index.html"), f = "cities/delhi/index.html", tag = good.match(/<script[^>]*src="\/visits\.js[^>]*>/)[0];
[["no counter", good.replace(tag, "")], ["two counters", good.replace(tag, tag + tag)], ["another page's address", good.replace('data-visit-page="/cities/delhi/"', 'data-visit-page="/"')], ["an outside counter", good.replace("</body>", '<script src="https://gc.zgo.at/count.js"></script></body>')]]
  .forEach(([m, t]) => ok(page(f, t).out.length > 0, "a page with " + m + " is not caught"));
ok(!page(f, good).out.length, "a good page is refused");

if (bad.length) { console.error("Visit counting check failed:"); [...new Set(bad)].slice(0, 30).forEach(b => console.error("  - " + b)); process.exit(1); }
if (!B.everywhere()) console.log("note: the growth record has no account name yet (goatcounter_growth in data/core/SITE_ANALYTICS.json), so only the first record's seven pages are counted");
console.log(`visit counting check passed: ${n} assertions; ${menus} pages load /visits.js once, ${none.length} hand-overs and files are left out, ${names.length} events listed, ${used.length} uses of them found`);
