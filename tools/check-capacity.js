#!/usr/bin/env node
// Common Shade: room on the published site. Reports what GitHub Pages will serve (never the repository's size), what
// changed since the last recorded release, the largest new files, growth by kind of content and the room left after the
// planned releases. Fails when:
//   - the published site passes the limit in data/schema/weight-budget.json (media.failTotalMB, set below GitHub's 1 GB)
//   - a page or script links to a file _config.yml keeps off the site, or a file for maintainers is published again
//   - the same bytes (100 KB or more) appear at two published addresses with no reason listed in REPEATS
//   - a page carries its own copy of the menu script again
//   node tools/check-capacity.js            the check and its summary
//   node tools/check-capacity.js --list     also the 100 largest published files and every kind of content
//   node tools/check-capacity.js --record   record this release as the one the next is compared with (by hand, at release)
"use strict";
const ORIGIN = require("./site-origin.js");
const fs = require("fs"), path = require("path");
const { execFileSync } = require("child_process");
const C = require("./capacity.js"), { ROOT } = C;
const RECORD = path.join(ROOT, "data", "schema", "capacity.json");
const MB = n => (n / 1e6).toFixed(1), problems = [], ok = (c, m) => { if (!c) problems.push(m); };
const read = p => fs.readFileSync(path.join(ROOT, p));

// repeats that are meant, each with its reason
const REPEATS = [
  [/^evidence\/heat-taxonomy\/downloads\//, "an edition keeps every file it was published with, so a citation still resolves"],
  [/^fund\/(climate-to-capital|heat-finance-lab)\/downloads\//, "the earlier address keeps serving the file itself"],
  [/^(research\/india-hap-archive|resources\/heat-action-plans\/india)\/India_HAP_Combined_Verified\./, "both addresses are cited"]
];
// files for maintainers: none of these belongs on the site
const MAINTAINER = /^(tools|scripts|kg|workers|docs\/maintaining)\/|^docs\/README\.md$|^(CLAUDE|AGENTS|README|CONTRIBUTING|SECURITY)\.md$/;

// ---- the rules, on made-up files first, so a broken rule cannot pass quietly
{
  const cfg = C.config("include:\n  - .well-known\nexclude:\n  - tools\n# a note\n  - briefs/*-prompt.md\n");
  const m = C.measure([["a/index.html", 100], ["tools/x.js", 50], [".github/y.yml", 9], [".well-known/z.json", 7], ["a/_draft.json", 5], ["briefs/one-prompt.md", 40], ["briefs/index.md", 10], ["briefs/index.html", 20], ["n/README.md", 1000]], cfg);
  ok(m.tracked === 1241 && m.files === 5 && m.made === 3015 && m.bytes === 100 + 7 + 10 + 20 + 1000 + 3015, `the size rules no longer give the worked example's answer (${JSON.stringify([m.tracked, m.files, m.made, m.bytes])}): see tools/capacity.js`);
  const r = C.repeats([["a", 3], ["b", 3], ["c", 3]], 1, p => p === "c" ? "xyz" : "abc");
  ok(r.length === 1 && r[0].bytes === 3 && r[0].paths.join() === "a,b", "two files with the same bytes are no longer found as a repeat: see repeats() in tools/capacity.js");
}

const now = C.now(), budget = JSON.parse(fs.readFileSync(path.join(ROOT, "data/schema/weight-budget.json"), "utf8")).media, limit = budget.failTotalMB * 1e6;
const last = fs.existsSync(RECORD) ? JSON.parse(fs.readFileSync(RECORD, "utf8")) : null;
ok(now.bytes <= limit, `the published site is ${MB(now.bytes)} MB, over its ${budget.failTotalMB} MB limit. node tools/check-capacity.js --list names the largest files; docs/platform-capacity.md lists the savings still open.`);

const on = new Set(now.list.map(f => f[0]));
for (const p of on) ok(!MAINTAINER.test(p), `${p} is a file for maintainers and would be published. Add it to exclude: in _config.yml.`);

// every link and script address on the published site that points into a folder kept off it
const cfg = C.config(read("_config.yml").toString()), isOn = C.publisher(cfg), seen = new Set(C.tracked());
const LINKS = new RegExp(`(?:href|src|poster)="([^"#?]+)|\\]\\(([^)#?\\s]+)|${ORIGIN.SITE_RE}(\\/[^\\s"'<>)#?]+)|fetch\\(["'\`]([^"'\`?#]+)`, "g");
for (const p of on) {
  if (!/\.(html|js|json|xml|txt|md|css|webmanifest)$/.test(p) || /^(research|data|docs)\//.test(p)) continue;
  const s = read(p).toString("utf8");
  for (const m of s.matchAll(LINKS)) {
    let u = m[1] || m[2] || m[3] || m[4]; u = u.replace(new RegExp(String.raw`^https:\/\/${ORIGIN.HOST_RE}`), "");
    if (!u || /^(\w+:|\/\/)/.test(u)) continue;
    let t = u.startsWith("/") ? u.slice(1) : path.posix.join(path.posix.dirname(p), u); if (t.endsWith("/")) t += "index.html";
    if (seen.has(t) && !isOn(t)) ok(false, `${p} links to ${t}, which _config.yml keeps off the site. Link to a published page, or take ${t.split("/")[0]} off the exclude list.`);
  }
  if (p.endsWith(".html") && p !== "index.html" && p !== "story/index.html" && s.includes('var P={"sys":')) ok(false, `${p} carries its own copy of the menu script. Load /menu.js instead (menuScript in tools/build-nav.js).`);
}

const reps = C.repeats(now.list, 1e5, read);
for (const r of reps) ok(REPEATS.some(x => r.paths.every(p => x[0].test(p))), `the same ${MB(r.bytes / (r.paths.length - 1))} MB file is published at ${r.paths.join(" and ")}. Keep one and point to it, or list the pair in REPEATS with a reason.`);

if (process.argv.includes("--record")) {
  let commit = ""; try { commit = execFileSync("git", ["rev-parse", "HEAD"], { cwd: ROOT }).toString().trim(); } catch (e) { /* no history here */ }
  const rec = { note: "The release the next one is compared with. Written by node tools/check-capacity.js --record; never edit the figures by hand. reserved_mb holds the room set aside for planned releases, edited by hand as each lands.",
    release: { label: process.argv[process.argv.indexOf("--record") + 1] || (last && last.release.label) || "", date: new Date().toISOString().slice(0, 10), after_commit: commit, published_bytes: now.bytes, tracked_bytes: now.tracked, files: now.files, families: now.families },
    reserved_mb: (last && last.reserved_mb) || {} };
  fs.writeFileSync(RECORD, JSON.stringify(rec, null, 1) + "\n"); console.log(`check-capacity: recorded ${MB(now.bytes)} MB published in data/schema/capacity.json`);
}

const sign = n => (n < 0 ? "-" : "+") + MB(Math.abs(n));
if (process.argv.includes("--list")) {
  console.log("Published site by kind of content:"); Object.entries(now.families).concat([["Pages made from Markdown (estimate)", now.made]]).sort((a, b) => b[1] - a[1]).forEach(([k, n]) => console.log(`${MB(n).padStart(8)} MB  ${k}`));
  console.log("\nLargest published files:"); [...now.list].sort((a, b) => b[1] - a[1]).slice(0, 100).forEach(([p, n]) => console.log(`${(n / 1e6).toFixed(2).padStart(8)} MB  ${p}`));
}
if (last) {
  const R = last.release, d = now.bytes - R.published_bytes;
  console.log(`check-capacity: published site ${MB(now.bytes)} MB, ${sign(d)} MB since ${R.label || "the last record"} (${R.date}).`);
  const g = Object.entries(now.families).map(([k, n]) => [k, n - (R.families[k] || 0)]).filter(x => Math.abs(x[1]) >= 5e4).sort((a, b) => Math.abs(b[1]) - Math.abs(a[1]));
  if (g.length) console.log("  by kind: " + g.map(([k, n]) => `${k} ${sign(n)}`).join("; "));
  try {
    const was = new Set(execFileSync("git", ["ls-tree", "-r", "--name-only", "-z", R.after_commit], { cwd: ROOT, maxBuffer: 1 << 28, stdio: ["ignore", "pipe", "ignore"] }).toString().split("\0"));
    const add = now.list.filter(f => !was.has(f[0])).sort((a, b) => b[1] - a[1]);
    if (add.length) console.log(`  largest of ${add.length} new files: ` + add.slice(0, 5).map(([p, n]) => `${p} (${(n / 1e6).toFixed(2)})`).join(", "));
  } catch (e) { console.log("  new files not listed: this checkout does not hold the recorded release's history"); }
  const res = Object.entries(last.reserved_mb || {}), kept = res.reduce((a, x) => a + x[1], 0), left = (limit - now.bytes) / 1e6;
  console.log(`  room: ${left.toFixed(1)} MB under the ${budget.failTotalMB} MB limit; ${kept} MB set aside (${res.map(x => `${x[0]} ${x[1]}`).join(", ") || "nothing"}), ${(left - kept).toFixed(1)} MB free after that.`);
  if (left - kept < 50) console.log("  note: under 50 MB free after planned releases. Plan the next saving before the next large release (docs/platform-capacity.md).");
}
console.log(`  repository: ${MB(now.tracked)} MB of tracked files (not the published size); ${reps.length} intended repeats.`);
if (problems.length) { console.error([...new Set(problems)].slice(0, 40).join("\n")); console.error(`check-capacity: ${problems.length} problem(s).`); process.exit(1); }
console.log("check-capacity: all checks passed");
