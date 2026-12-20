// Common Shade: the shared cache version (?v=N), raised only when a stylesheet or script a page loads has changed.
//
// Pages load their stylesheets and scripts as /file.css?v=N, so a browser that already holds a file fetches it again
// only when N changes. Before December 2026, N was raised by hand, and a release that forgot it left returning
// readers (many on slow phones that cache hard) with old styles. This tool makes it automatic:
//
//   - every built page and script is read for the local files it loads with ?v=N, where N is the site's version
//     (the number on styles.css in index.html, which every builder reads)
//   - each of those files is fingerprinted with the version number blanked out, so a file that only carries the
//     number (script.js, home-lively.js) does not count as changed when the number moves
//   - when the fingerprints differ from data/site/asset-version.json, N becomes N + 1 in every served file
//     (?v=N, data-v="N", v="N" and "v":"N"), the record is rewritten, and the caller rebuilds so every generated page
//     takes the new number from index.html
//
// node tools/build-static.js runs this last and rebuilds once when it raises the version. By hand:
//   node tools/asset-version.js            raise the version if a loaded file changed (then rebuild)
//   node tools/asset-version.js --status   say what changed, write nothing
// tools/check-asset-version.js fails when the record and the files disagree, naming the files.
"use strict";
const fs = require("fs");
const path = require("path");
const crypto = require("crypto");
const { execFileSync } = require("child_process");

const ROOT = path.join(__dirname, "..");
const FILE = path.join(ROOT, "data", "site", "asset-version.json");
// folders that are not served pages: build scripts, research, data, the partner API and agent worktrees
const SKIP = /^(tools|research|data|node_modules|workers|kg|briefs|docs|scripts|media|\.claude|\.agents|\.github)\//;
const TEXT = /\.(html|js|mjs|css|md|txt|xml)$/;

// the site's version: the number on styles.css in index.html, the one place every builder reads it from
function current(root = ROOT) {
  const m = fs.readFileSync(path.join(root, "index.html"), "utf8").match(/styles\.css\?v=(\d+)/);
  if (!m) throw new Error("asset-version: index.html has no styles.css?v=N, so the site's version cannot be read");
  return +m[1];
}

// served text files: tracked, or new and not ignored (a new page counts before it is committed)
function served(root = ROOT) {
  const out = execFileSync("git", ["ls-files", "--cached", "--others", "--exclude-standard", "-z"], { cwd: root, maxBuffer: 1 << 28 }).toString();
  return [...new Set(out.split("\0"))].filter(f => f && TEXT.test(f) && !SKIP.test(f) && fs.existsSync(path.join(root, f)));
}

// the local files (stylesheets, scripts and the data files some pages fetch) loaded with ?v=<version>, as paths from the root
const REF = v => new RegExp(`["'(=]([^"'()\\s=?]+\\.(?:css|js|mjs|json))\\?v=${v}(?!\\d)`, "g");
function assets(v, root = ROOT, files = served(root)) {
  const set = new Set();
  for (const f of files) {
    if (!/\.(html|js|mjs|css)$/.test(f)) continue;
    const s = fs.readFileSync(path.join(root, f), "utf8");
    if (!s.includes(`?v=${v}`)) continue;
    for (const m of s.matchAll(REF(v))) {
      const u = m[1];
      if (/^(https?:)?\/\//.test(u) || u.startsWith("data:")) continue;
      const rel = u.startsWith("/") ? u.slice(1) : path.posix.join(path.posix.dirname(f), u);
      if (fs.existsSync(path.join(root, rel))) set.add(rel);
    }
  }
  return [...set].sort();
}

// a file's fingerprint with the site's version blanked out, so moving the number never counts as a change
// the forms the number takes: ?v=N on a file, data-v="N" and v="N" in markup and scripts, "v":"N" in data a builder embeds
const FORMS = v => new RegExp(`(\\?v=|data-v="|\\bv="|"v":")${v}(?!\\d)`, "g");
const blank = (s, v) => s.replace(FORMS(v), "$1#");
const hash = (s, v) => crypto.createHash("sha256").update(blank(s, v)).digest("hex").slice(0, 16);
function fingerprints(v, root = ROOT, list = assets(v, root)) {
  const o = {};
  for (const f of list) o["/" + f] = hash(fs.readFileSync(path.join(root, f), "utf8"), v);
  return o;
}

function read(root = ROOT) {
  const p = path.join(root, "data", "site", "asset-version.json");
  return fs.existsSync(p) ? JSON.parse(fs.readFileSync(p, "utf8")) : null;
}
function write(rec, root = ROOT) {
  const files = {}; Object.keys(rec.files).sort().forEach(k => { files[k] = rec.files[k]; });
  fs.writeFileSync(path.join(root, "data", "site", "asset-version.json"), JSON.stringify({
    note: "Written by tools/asset-version.js after every build: the site's cache version (?v=N) and a fingerprint of each stylesheet and script pages load with it, the number blanked out. N rises by one only when one of these files changes. Never edit by hand.",
    version: rec.version, files }, null, 1) + "\n");
}

// what differs between the record and the files: changed, added and removed paths
function diff(rec, now) {
  const was = (rec && rec.files) || {};
  const changed = [], added = [], removed = [];
  for (const k of Object.keys(now)) { if (!(k in was)) added.push(k); else if (was[k] !== now[k]) changed.push(k); }
  for (const k of Object.keys(was)) if (!(k in now)) removed.push(k);
  return { changed, added, removed };
}

// the files a version change is about: a new or changed file, never a file pages stopped loading
const moved = d => d.changed.length + d.added.length > 0;

// rewrite the version in every served file; returns how many files changed
function rewrite(from, to, root = ROOT, files = served(root)) {
  const re = FORMS(from);
  let n = 0;
  for (const f of files) {
    const p = path.join(root, f), s = fs.readFileSync(p, "utf8");
    if (!s.includes(String(from))) continue;
    const t = s.replace(re, `$1${to}`);
    if (t !== s) { fs.writeFileSync(p, t); n++; }
  }
  return n;
}

// the step the build runs last. Returns { bumped, from, to, diff }.
function run({ root = ROOT, log = console.log } = {}) {
  const v = current(root), rec = read(root), files = served(root), now = fingerprints(v, root, assets(v, root, files));
  if (!rec) { write({ version: v, files: now }, root); log(`asset-version: recorded version ${v} and ${Object.keys(now).length} files (first run, no change to the version)`); return { bumped: false, from: v, to: v, diff: null }; }
  if (rec.version !== v) throw new Error(`asset-version: index.html is at ?v=${v} but data/site/asset-version.json records ${rec.version}. Set one to the other by hand (the higher, so no reader is served an old file), then build again.`);
  const d = diff(rec, now);
  if (!moved(d)) {
    if (d.removed.length) write({ version: v, files: now }, root);   // a file pages no longer load: forget it, keep the number
    log(`asset-version: version ${v} kept, no stylesheet or script pages load has changed`);
    return { bumped: false, from: v, to: v, diff: d };
  }
  const to = v + 1, n = rewrite(v, to, root, files);
  write({ version: to, files: fingerprints(to, root, assets(to, root)) }, root);
  const names = [...d.changed, ...d.added];
  log(`asset-version: version ${v} -> ${to} in ${n} files, because ${names.length} loaded file${names.length === 1 ? "" : "s"} changed: ${names.slice(0, 8).join(", ")}${names.length > 8 ? ` and ${names.length - 8} more` : ""}`);
  return { bumped: true, from: v, to, diff: d };
}

module.exports = { current, served, assets, blank, hash, fingerprints, read, diff, moved, rewrite, run };

if (require.main === module) {
  if (process.argv.includes("--status")) {
    const v = current(), rec = read(), d = diff(rec, fingerprints(v));
    console.log(`version ${v}${rec ? "" : " (no record yet)"}; changed: ${d.changed.join(", ") || "none"}; new: ${d.added.join(", ") || "none"}; no longer loaded: ${d.removed.join(", ") || "none"}`);
  } else {
    const r = run();
    if (r.bumped) console.log("asset-version: now run node tools/build-static.js so every generated page takes the new number");
  }
}
