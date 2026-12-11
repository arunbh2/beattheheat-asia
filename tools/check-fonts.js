// Common Shade: fonts are served from the site itself (CLAUDE.md, hard rule 3). Fails, naming the file, when a served page
// or a page script asks a font service (Google Fonts and the like), when /fonts/fonts.css or noto.css points at a file that
// is not there, or when a font family has no OFL licence beside it.
"use strict";
const fs = require("fs"), path = require("path"), { execSync } = require("child_process");
const ROOT = path.join(__dirname, ".."), FONTS = path.join(ROOT, "fonts");
let fails = 0; const ok = (c, m) => { console.log(`  ${c ? "ok  " : "FAIL"} ${m}`); if (!c) fails++; };
const SERVICE = /fonts\.googleapis\.com|fonts\.gstatic\.com|use\.typekit\.net|fonts\.bunny\.net|api\.fontshare\.com/;
// Not served: dot-folders (Jekyll leaves them out), research notes, staged sources and the film and image renderers.
// scenes/stick.js is the stick-scene runtime copied unchanged from its skill; the site sets no-font on every scene, so it never fetches.
const SKIP = /^(\.|research\/|data\/inbox\/|tools\/(films|reel|reels|share-image|launch|explainers|shorts|mapguide)\/|scenes\/stick\.js$|workers\/|node_modules\/|kg\/)/;
const files = execSync("git ls-files '*.html' '*.js' '*.css'", { cwd: ROOT, encoding: "utf8" }).split("\n").filter(f => f && !SKIP.test(f) && fs.existsSync(path.join(ROOT, f)));
const hits = files.filter(f => SERVICE.test(fs.readFileSync(path.join(ROOT, f), "utf8")));
ok(!hits.length, `no served page, page script or builder asks a font service (${files.length} files read)${hits.length ? ": " + hits.slice(0, 8).join(", ") + (hits.length > 8 ? " and " + (hits.length - 8) + " more. Link /fonts/fonts.css?v=1 instead" : ". Link /fonts/fonts.css?v=1 instead") : ""}`);
for (const css of ["fonts.css", "noto.css"]) {
  const p = path.join(FONTS, css); if (!fs.existsSync(p)) { ok(false, `fonts/${css} exists`); continue; }
  const src = fs.readFileSync(p, "utf8"), urls = [...src.matchAll(/url\(([^)]+)\)/g)].map(m => m[1].replace(/['"]/g, ""));
  const missing = urls.filter(u => !fs.existsSync(path.join(FONTS, u)));
  ok(urls.length && !missing.length, `fonts/${css}: every @font-face file is in /fonts/${missing.length ? " (missing: " + missing.join(", ") + ")" : ""}`);
  const fams = [...new Set([...src.matchAll(/font-family: '([^']+)'/g)].map(m => m[1].toLowerCase().replace(/ /g, "")))];
  const nolic = fams.filter(f => !fs.existsSync(path.join(FONTS, `OFL-${f}.txt`)));
  ok(!nolic.length, `fonts/${css}: an OFL licence beside each family${nolic.length ? " (missing OFL-" + nolic.join(".txt, OFL-") + ".txt)" : ""}`);
}
const linked = files.filter(f => f.endsWith(".html") && /\/fonts\/fonts\.css/.test(fs.readFileSync(path.join(ROOT, f), "utf8"))).length;
ok(linked > 0, `${linked} pages link /fonts/fonts.css`);
console.log(fails ? `check-fonts: ${fails} failed` : "check-fonts: all ok"); process.exit(fails ? 1 : 0);
