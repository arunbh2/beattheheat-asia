"use strict";
// Common Shade: the backup of saved work, and the page the earlier address keeps for it. Run: node tools/check-backup.js
//   1 the named stores: every store the site writes is either in the backup or listed here with the reason it is not, so
//     a new store cannot be forgotten
//   2 the rules on synthetic data: a round trip, a list added to, a differing store kept unless chosen, a full list,
//     a failed write put back, and files that are refused (another format, newer, page code, unknown keys)
//   3 the pages: /my/ carries the parts; the recovery page asks for nothing from anywhere and never redirects by itself
const fs = require("fs"), path = require("path"), { execFileSync } = require("child_process");
const ROOT = path.join(__dirname, ".."), R = f => fs.readFileSync(path.join(ROOT, f), "utf8"), B = require("../my/backup-core.js");
const fails = [], ok = (c, m) => { if (!c) fails.push(m); };
const OUT = {
  "bth-live-v1": "weather kept for speed", "bth-research-v1": "papers kept for speed", "cs-wbw-cities-v2": "weather kept for speed", "cs-cityheat-": "weather kept for speed",
  "cs-live-line": "weather kept for speed", "bth-invite-v1": "a closed invitation", "cs-invite-seen": "a closed invitation, one tab", "cs-exit-rest": "a closed card, one tab", "cs-brief-rest": "a closed notice, one tab",
  "cs-brief-seen": "a notice seen", "cs-visits": "visit dates", "skipgc": "a choice not to be counted, kept to this browser", "cs-journey": "pages seen on this visit", "cs-path-done-": "a path's closing line", "cs-sof-role": "a reading choice", "cs-hk-motion": "a motion choice",
  "bth-hero-paused": "a paused picture", "bth-map-full": "a hint seen", "cs-growing-last": "a visit date", "cs-growing-off": "a reading choice", "cs-heat-assembly-v": "a story being played",
  "cs-solution-shortlist-v1": "one tab only", "cs-funding-compare-v1": "one tab only", "cs-tx-workbench-v1": "a review page that is not published", "cs-tx-probe": "a test that storage works",
  "bth-dusk-paused": "a paused picture", "bth-water-paused": "a paused picture", "bth-roofs-paused": "a paused picture", "bth-office-paused": "a paused picture", "bth-field-paused": "a paused picture", "bth-day-paused": "a paused picture", "bth-closing-paused": "a paused picture"
};
const inIt = new Set(B.KEYS.map(k => k[0]));
const js = execFileSync("git", ["ls-files", "*.js"], { cwd: ROOT, encoding: "utf8", maxBuffer: 1e8 }).split("\n").filter(f => f && !/^(\.|tools\/|research\/|workers\/|scripts\/|data\/|media\/|my\/backup)/.test(f) && fs.existsSync(path.join(ROOT, f)));
// a store is a quoted name in a file that uses storage, written as this site writes them
const NAME = /["'`]((?:cs|bth)-[a-z0-9-]*(?:-v\d*|-saved|-searches|-workbook|-plan|-compare|-fit|-seen|-rest|-last|-off|-paused|-full|-role|-visits|-journey|-line|-city|-concept|-motion|-path|-probe)|cs-path-done-|cs-cityheat-|cs-heat-assembly-v|cs-visits|cs-path|cs-journey|ct-picked|[a-z]h-shortlist)["'`]/g;
const seen = {};
js.concat(["factory-heat/index.html", "construction-heat/index.html", "market-heat/index.html", "kiln-heat/index.html"]).forEach(f => { const t = R(f); for (const m of t.matchAll(NAME)) (seen[m[1]] = seen[m[1]] || f); });
const CLASSES = /^(cs-sh-off)$/;   // a style name that ends like a store
Object.keys(seen).forEach(k => ok(inIt.has(k) || OUT[k] || CLASSES.test(k), `${seen[k]} keeps "${k}", which is neither in the backup (KEYS in my/backup-core.js) nor listed in tools/check-backup.js with a reason`));
B.KEYS.forEach(k => { ok(seen[k[0]], `the backup names "${k[0]}", which no page keeps any more`); ok(!OUT[k[0]], `"${k[0]}" is both in the backup and left out`); ok(k[1] && ["one", "list", "refs"].includes(k[2]), `"${k[0]}" has a name and a way back`); });

// 2 rules
const store = o => { const m = Object.assign({}, o); return { m, get: k => (k in m ? m[k] : null), set: (k, v) => { if (v === null) delete m[k]; else m[k] = v; return true; } }; };
const j = JSON.stringify;
const src = store({ "bth-plan-v1": j({ city: "Synthetic" }), "cs-my-v1": j({ version: 1, refs: [{ type: "city", id: "akola" }, { type: "city", id: "delhi" }], reviewed: {}, preferences: { compare: false } }), "cs-opp-saved": j(["a", "b"]), "cs-opp-searches": j(["?q=1", "?q=2"]), "cs-path": "city", "cs-visits": j({ "/": 1 }), "other-site": "private" });
const env = B.make(src.get, "2026-12-27", "https://example.org"), text = j(env);
ok(!/other-site|private|cs-visits/.test(text), "a backup holds only the named stores");
let t = store({}), r = B.read(text, t.get), a = B.apply(r, t.set, []);
ok(r.ok && a.ok && B.KEYS.every(k => (src.m[k[0]] || null) === (t.m[k[0]] || null) || k[2] !== "one"), "a round trip into an empty browser restores each store as it was");
ok(j(JSON.parse(t.m["cs-my-v1"]).refs) === j(JSON.parse(src.m["cs-my-v1"]).refs) && JSON.parse(t.m["cs-my-v1"]).preferences.compare === false, "saved items and the reader's choice come back");
ok(B.read(text, t.get).rows.every(x => x.state === "same"), "a second restore changes nothing");
a.undo(); ok(!Object.keys(t.m).length, "undo leaves the browser as it was");
const mine = { "bth-plan-v1": j({ city: "Mine" }), "cs-my-v1": j({ version: 1, refs: [{ type: "city", id: "delhi" }], reviewed: {} }), "cs-opp-searches": j([1, 2, 3, 4, 5, 6, 7, 8, 9].map(n => "?x=" + n)) };
t = store(mine); r = B.read(text, t.get);
const st = k => (r.rows.find(x => x.key === k) || {}).state;
ok(st("bth-plan-v1") === "differs" && st("cs-my-v1") === "add" && st("cs-opp-saved") === "new", "each store says what would happen: " + j(r.rows.map(x => [x.key, x.state])));
ok(j(t.m) === j(mine), "reading a file writes nothing");
B.apply(r, t.set, []); ok(t.m["bth-plan-v1"] === mine["bth-plan-v1"], "a differing plan is kept unless the reader chooses the file's");
ok(JSON.parse(t.m["cs-my-v1"]).refs.length === 2 && JSON.parse(t.m["cs-opp-searches"]).length === 10 && r.rows.find(x => x.key === "cs-opp-searches").left === 1, "lists are added to, never past their limit");
t = store(mine); B.apply(B.read(text, t.get), t.set, ["bth-plan-v1"]); ok(t.m["bth-plan-v1"] === src.m["bth-plan-v1"], "the file's plan is used once chosen");
t = store(mine); let n = 0; const bad = B.apply(B.read(text, t.get), (k, v) => (++n === 2 ? false : t.set(k, v)), ["bth-plan-v1"]); ok(!bad.ok && j(t.m) === j(mine), "a write that fails puts everything back");
ok(B.read(j({ version: 1, refs: "x" }), t.get).ok === false, "a file of another kind is refused");
const F = items => j({ format: B.FORMAT, version: 1, items });
[["", "nothing"], ["{", "broken text"], ["[]", "a list"], [j({ format: B.FORMAT, version: 9, items: [] }), "a newer backup"], [j({ format: "common-shade-saves", version: 1, refs: [] }), "a references file"], ["x".repeat(4e6 + 1), "too large"]].forEach(([x, w]) => ok(!B.read(x, t.get).ok, w + " is refused"));
r = B.read(F([{ key: "other-site", text: "1" }, { key: "__proto__", text: "1" }, { key: "cs-path", text: "city" }, { key: "cs-path", text: "funder" }]), store({}).get);
ok(r.ok && r.unknown === 3 && r.rows.length === 1 && r.rows[0].text === "city", "unknown and repeated entries are left out");
[j({ a: "<img src=x onerror=1>" }), j({ a: "</script>" }), "{\"a\":\"\\u003cscript>\"}", "{\"__proto__\":{\"x\":1}}", j({ u: "javascript:alert(1)" }), "not json <b>", 7].forEach(x => { const q = B.read(F([{ key: "bth-plan-v1", text: x }]), store({}).get); ok(q.rows[0] && q.rows[0].state === "refused", "refused: " + String(x).slice(0, 40)); });
ok(B.read(F([{ key: "bth-plan-v1", text: j({ note: "Water < 5 litres, tents > 10 & shade" }) }]), store({}).get).rows[0].state === "new", "ordinary text with < and > is kept");

// 3 pages
const my = R("my/index.html"), ui = R("my/backup-ui.js"), O = require("./site-origin.js");
["data-backup-make", "data-backup-open", "data-backup-preview", "data-backup-status", "/my/backup-core.js", "/my/backup-ui.js", 'id="backup"'].forEach(x => ok(my.includes(x), "/my/ carries " + x));
ok(!/fetch\(|XMLHttp|sendBeacon|WebSocket|document\.cookie|goatcounter/i.test(ui + R("my/backup-core.js")), "the backup scripts send nothing anywhere");
const page = require("./saved-work-page.js").html(O.SITE, O.ID_HOST);
ok(!/(src|<link)[^>]*(https?:)|http-equiv="refresh"|fetch\(|location\.(replace|assign|href\s*=)/i.test(page), "the recovery page loads nothing, sends nothing and never moves the reader by itself");
ok(/noindex/.test(page) && /<h1>/.test(page) && page.includes(O.SITE + "/my/#backup") && page.length < 40000, `the recovery page is complete and light (${page.length} bytes)`);
if (fails.length) { console.error(`backup check FAILED (${fails.length}):\n  - ` + fails.join("\n  - ")); process.exit(1); }
console.log(`backup check passed: ${B.KEYS.length} stores in the backup, ${Object.keys(OUT).length} left out with a reason, rules on synthetic data, /my/ and the recovery page (${Math.round(page.length / 1024)} KB)`);
