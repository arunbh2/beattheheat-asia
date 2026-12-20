// Common Shade: the shared cache version (?v=N) moves whenever a stylesheet, script or data file pages load has changed,
// so a returning reader's browser never keeps an old copy (tools/asset-version.js, run last by the build).
// Fails when:
//   - data/site/asset-version.json is missing, or records a different version from index.html
//   - a stylesheet or script pages load has changed (or is newly loaded) since the version was last set
//   - a served page or script still loads a recorded file with an older ?v= number
// A data file a scheduled workflow rewrote between builds (district data) is a note, not a failure: the next build
// raises the version for it, and a pull request elsewhere is not blocked by a data refresh on main.
// Also checks the tool on fixtures: the number alone never counts as a change, content always does, and a rewrite
// moves ?v=, data-v, v="" and "v":"" together and nothing else.
"use strict";
const fs = require("fs");
const os = require("os");
const path = require("path");
const A = require("./asset-version.js");

const ROOT = path.join(__dirname, "..");
let pass = 0, fail = 0;
const ok = (c, m) => { if (c) pass++; else { fail++; console.log("FAIL " + m); } };
const FIX = "Run node tools/build-static.js: its last step raises the version and builds again (or node tools/asset-version.js, then the build).";

// --- fixtures -------------------------------------------------------------------------------------------------------
{
  ok(A.blank('<link href="/a.css?v=12">', 12) === A.blank('<link href="/a.css?v=13">', 13), "fixture: moving the number alone counts as a change");
  ok(A.hash("a{color:red}", 12) !== A.hash("a{color:blue}", 12), "fixture: a change of content is not seen");
  ok(A.blank("/a.css?v=120", 12) === "/a.css?v=120", "fixture: ?v=120 was taken for version 12");
  const d = fs.mkdtempSync(path.join(os.tmpdir(), "cs-av-"));
  const put = (f, s) => { fs.mkdirSync(path.dirname(path.join(d, f)), { recursive: true }); fs.writeFileSync(path.join(d, f), s); };
  put("index.html", '<link rel="stylesheet" href="/styles.css?v=7"><script src="app.js?v=7"></script><div data-v="7"></div><script src="/embed.js?v=7"></script><a href="https://x.org/y.js?v=7">x</a>');
  put("sub/index.html", '<link rel="stylesheet" href="local.css?v=7"><link href="/fonts/fonts.css?v=1">');
  put("styles.css", "body{}"); put("app.js", 'var v="7",u="/data.json?v=7";'); put("sub/local.css", "p{}"); put("data.json", "{}"); put("embed.js", "window.X={\"a\":1,\"v\":\"7\"};"); put("fonts/fonts.css", "");
  const files = ["index.html", "sub/index.html", "styles.css", "app.js", "sub/local.css", "data.json", "embed.js"];
  const list = A.assets(7, d, files);
  ok(JSON.stringify(list) === JSON.stringify(["app.js", "data.json", "embed.js", "styles.css", "sub/local.css"]), "fixture: loaded files read as " + JSON.stringify(list));
  const before = A.fingerprints(7, d, list);
  ok(A.rewrite(7, 8, d, files) === 4, "fixture: the rewrite did not touch exactly the four files carrying the number");
  const html = fs.readFileSync(path.join(d, "index.html"), "utf8");
  ok(/styles\.css\?v=8/.test(html) && /data-v="8"/.test(html) && /y\.js\?v=7/.test(html) === false, "fixture: the rewrite missed a reference");
  ok(/fonts\.css\?v=1"/.test(fs.readFileSync(path.join(d, "sub/index.html"), "utf8")), "fixture: the fonts' own version moved");
  ok(/v="8",u="\/data\.json\?v=8"/.test(fs.readFileSync(path.join(d, "app.js"), "utf8")), "fixture: the script's copies of the number did not move");
  ok(/"v":"8"/.test(fs.readFileSync(path.join(d, "embed.js"), "utf8")), "fixture: the number in embedded data did not move");
  const after = A.fingerprints(8, d, A.assets(8, d, files));
  ok(JSON.stringify(before) === JSON.stringify(after), "fixture: a rewrite alone changed a fingerprint");
  put("styles.css", "body{color:red}");
  const dd = A.diff({ files: after }, A.fingerprints(8, d, A.assets(8, d, files)));
  ok(dd.changed.length === 1 && dd.changed[0] === "/styles.css" && A.moved(dd), "fixture: a changed stylesheet was not found");
  ok(!A.moved({ changed: [], added: [], removed: ["/old.js"] }), "fixture: a file no longer loaded raised the version");
  fs.rmSync(d, { recursive: true, force: true });
}

// --- the site -------------------------------------------------------------------------------------------------------
const rec = A.read(), v = A.current();
if (!rec) { ok(false, "data/site/asset-version.json is missing. " + FIX); }
else {
  ok(rec.version === v, `index.html loads ?v=${v} but data/site/asset-version.json records ${rec.version}. ${FIX}`);
  const files = A.served(), now = A.fingerprints(v, ROOT, A.assets(v, ROOT, files)), d = A.diff(rec, now);
  const isData = f => /\.json$/.test(f);
  const code = [...d.changed, ...d.added].filter(f => !isData(f)), data = [...d.changed, ...d.added].filter(isData);
  ok(!code.length, `${code.length} stylesheet${code.length === 1 ? "" : "s"} or script${code.length === 1 ? "" : "s"} changed since ?v=${rec.version} was set, so returning readers would keep the old copy: ${code.slice(0, 10).join(", ")}. ${FIX}`);
  if (data.length) console.log(`note: ${data.length} data file${data.length === 1 ? "" : "s"} changed since ?v=${rec.version} was set (${data.slice(0, 5).join(", ")}); the next build raises the version for ${data.length === 1 ? "it" : "them"}.`);
  if (d.removed.length) console.log(`note: ${d.removed.length} recorded file${d.removed.length === 1 ? " is" : "s are"} no longer loaded (${d.removed.slice(0, 5).join(", ")}); the next build forgets ${d.removed.length === 1 ? "it" : "them"}.`);
  // an older number left on a recorded file
  const known = new Set(Object.keys(rec.files));
  const old = [];
  for (const f of files) {
    if (!/\.(html|js|mjs|css)$/.test(f)) continue;
    const s = fs.readFileSync(path.join(ROOT, f), "utf8");
    for (const m of s.matchAll(/["'(=]([^"'()\s=?]+\.(?:css|js|mjs|json))\?v=(\d+)/g)) {
      if (+m[2] === v || /^(https?:)?\/\//.test(m[1])) continue;
      const p = "/" + (m[1].startsWith("/") ? m[1].slice(1) : path.posix.join(path.posix.dirname(f), m[1]));
      if (known.has(p)) old.push(`${f} loads ${p}?v=${m[2]}`);
    }
  }
  ok(!old.length, `${old.length} reference${old.length === 1 ? "" : "s"} still carr${old.length === 1 ? "ies" : "y"} an older version: ${old.slice(0, 5).join("; ")}. ${FIX}`);
  if (!fail) console.log(`asset-version: ?v=${v} matches all ${Object.keys(now).length} stylesheets, scripts and data files pages load with it`);
}
console.log(`check-asset-version: ${pass} passed, ${fail} failed`);
process.exit(fail ? 1 : 0);
