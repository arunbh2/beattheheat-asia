// Common Shade: how much the published site weighs, worked out from the repository without a build on GitHub.
//
// Two different sizes were once reported as one. "Tracked" is every file Git tracks. "Published" is what GitHub Pages
// serves: the tracked files less the ones Jekyll leaves out (folders and files that start with a dot, an underscore or a #,
// and everything under exclude: in _config.yml), plus the web page Jekyll makes from each Markdown file that has none.
// Checked against the real upload of 23 December 2026 (commit f0e51ee4): the same files, byte for byte, and the made
// pages estimated within 1%. MB is 1,000,000 bytes everywhere. See docs/platform-capacity.md.
"use strict";
const fs = require("fs"), path = require("path"), crypto = require("crypto");
const { execFileSync } = require("child_process");
const ROOT = path.join(__dirname, "..");

// _config.yml's include: and exclude: lists (plain "- entry" lines; comments may stand between them)
function config(text) {
  const out = { include: [], exclude: [] }; let k = null;
  for (const l of text.split("\n")) {
    const h = l.match(/^(\w+):\s*$/); if (h) { k = h[1]; continue; }
    const m = l.match(/^\s+-\s+(.+?)\s*$/); if (m && out[k]) out[k].push(m[1].replace(/^["']|["']$/g, ""));
  }
  return out;
}
const glob = g => new RegExp("^" + g.replace(/[.+^${}()|[\]\\]/g, "\\$&").replace(/\*+/g, ".*").replace(/\?/g, ".") + "$");
// Jekyll 3's own rule: an entry is left out when the pattern matches it, or when its path starts with the pattern
function publisher(cfg) {
  const ex = cfg.exclude.map(e => e.replace(/\/$/, "")).map(e => /[*?]/.test(e) ? { re: glob(e) } : { at: e });
  const excluded = p => ex.some(x => x.re ? x.re.test(p) : p.startsWith(x.at));
  const special = p => p.split("/").some(s => /^[._#]|~$/.test(s) && !cfg.include.includes(s));
  return p => !special(p) && !excluded(p);
}

const FAMILIES = [
  ["Past heat vocabulary editions", p => /^evidence\/heat-taxonomy\/downloads\/[^/]+\//.test(p)],
  ["Research and source checks", p => /^(research|data\/inbox)\//.test(p)],
  ["Film and sound", p => /\.(mp4|webm|mp3|wav|m4a)$/i.test(p)],
  ["Images", p => /\.(jpe?g|png|svg|webp|gif|ico)$/i.test(p)],
  ["Web pages", p => /\.html$/i.test(p)],
  ["Scripts and styles", p => /\.(js|mjs|css)$/i.test(p)],
  ["Office files, PDFs and packs", p => /\.(xlsx|docx|pptx|pdf|zip)$/i.test(p)],
  ["Text copies for AI and readers", p => /\.(md|txt)$/i.test(p)],
  ["Data files", () => true]
];
const family = p => FAMILIES.find(f => f[1](p))[0];
const MD_PAGE = n => Math.round(n * 2.28 + 735);   // a made page's size, fitted to the 333 in the real upload

function tracked(root = ROOT) {
  return execFileSync("git", ["ls-files", "-z"], { cwd: root, maxBuffer: 1 << 28 }).toString("utf8").split("\0").filter(p => p && fs.existsSync(path.join(root, p)));
}
// files: [[path, bytes]] -> what is published, by family, with the pages Jekyll makes counted apart
function measure(files, cfg) {
  const on = publisher(cfg), names = new Set(files.map(f => f[0])), pub = files.filter(f => on(f[0]));
  const fam = Object.fromEntries(FAMILIES.map(f => [f[0], 0])); let bytes = 0, made = 0;
  for (const [p, n] of pub) {
    fam[family(p)] += n; bytes += n;
    if (!p.endsWith(".md")) continue;
    const to = /(^|\/)README\.md$/.test(p) ? p.replace(/README\.md$/, "index.html") : p.replace(/\.md$/, ".html");
    if (!names.has(to)) made += MD_PAGE(n);
  }
  return { tracked: files.reduce((a, f) => a + f[1], 0), trackedFiles: files.length, bytes: bytes + made, made, files: pub.length, families: fam, list: pub };
}
const now = (root = ROOT) => measure(tracked(root).map(p => [p, fs.statSync(path.join(root, p)).size]), config(fs.readFileSync(path.join(root, "_config.yml"), "utf8")));

// the same bytes at more than one published address, largest repeat first; allowed(paths) says why a repeat is meant
function repeats(list, min, read) {
  const by = new Map();
  for (const [p, n] of list) if (n >= min) { if (!by.has(n)) by.set(n, []); by.get(n).push(p); }
  const out = [];
  for (const [n, ps] of by) {
    if (ps.length < 2) continue;
    const h = new Map(); for (const p of ps) { const k = crypto.createHash("sha256").update(read(p)).digest("hex"); if (!h.has(k)) h.set(k, []); h.get(k).push(p); }
    for (const v of h.values()) if (v.length > 1) out.push({ bytes: n * (v.length - 1), paths: v.sort() });
  }
  return out.sort((a, b) => b.bytes - a.bytes || (a.paths[0] < b.paths[0] ? -1 : 1));
}
module.exports = { ROOT, config, publisher, family, measure, now, tracked, repeats, FAMILIES };
