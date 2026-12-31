#!/usr/bin/env node
// Common Shade: keeps buttons, copying and movement the same on every page (tools/ui-rules.js; docs/design-system.md,
// "Buttons, copying and motion"). Fails, naming the file and what to do, when:
//  - a class ending in "btn" is neither the shared small button nor a named exception, or a page stylesheet redraws the shared one
//  - a style uses "transition: all", a timing curve of its own, or moves something on hover where a finger would leave it stuck
//  - a page script reaches for the clipboard itself instead of CSCopy(), or the page that loads it has no /menu.js
//  - any served page, search record or text file prints "[object Object]" where a record's words belong
// It then runs the same rules on tampered copies held in memory, so a rule that stops catching anything fails too.
//   node tools/check-ui.js
"use strict";
const fs = require("fs"), path = require("path"), ROOT = path.join(__dirname, ".."), R = require("./ui-rules.js");
const read = f => fs.readFileSync(path.join(ROOT, f), "utf8");
const tracked = require("child_process").execFileSync("git", ["ls-files", "-z", "--cached", "--others", "--exclude-standard"], { cwd: ROOT, maxBuffer: 1 << 28 }).toString().split("\0")
  .filter(f => f && !/^(\.|research\/|workers\/|data\/|docs\/|scripts\/)/.test(f) && fs.existsSync(path.join(ROOT, f)));
const CSS = tracked.filter(f => f.endsWith(".css") && (!f.startsWith("tools/") || R.OWN_MOTION.includes(f))), JS = tracked.filter(f => f.endsWith(".js") && !f.startsWith("tools/"));
const MAPS = [".cm__dot", ".mx-pin", ".mx-card", ".intro--canopy"];   // the drawn maps and the opening on /story/, left as they are

// every rule of a stylesheet: its selector, body, line and the @media around it
function rules(css) {
  const t = css.replace(/\/\*[\s\S]*?\*\//g, m => m.replace(/[^\n]/g, " ")), out = [], st = []; let start = 0;
  for (let i = 0; i < t.length; i++) {
    if (t[i] === "{") { st.push(t.slice(start, i).trim()); start = i + 1; }
    else if (t[i] === "}") { const sel = st.pop() || "", body = t.slice(start, i); if (sel[0] !== "@" && body.trim()) out.push({ sel, body, at: st.join(" "), line: t.slice(0, start).split("\n").length }); start = i + 1; }
    else if (t[i] === ";" && !st.length) start = i + 1;
  }
  return out;
}
function split(sel) { let d = 0, cur = ""; const out = []; for (const c of sel) { if ("([".includes(c)) d++; if (")]".includes(c)) d--; if (c === "," && !d) { out.push(cur.trim()); cur = ""; } else cur += c; } return out.concat(cur.trim()); }
function checkCss(f, css) {
  const bad = [], block = R.SHEETS[f] ? css.slice(css.indexOf("/* >> small button"), css.indexOf("/* << */")) : "";
  if (R.SHEETS[f] && !block.includes(R.SHEETS[f])) bad.push(`${f}: the shared small button is out of date: run node tools/build-ui.js`);
  if (f === "styles.css") {
    for (const [k, v] of Object.entries(R.MOTION)) if (!css.includes(`${k}: ${v};`)) bad.push(`styles.css: ${k} is no longer ${v}: change tools/ui-rules.js and :root together`);
  }
  const rest = block ? css.replace(block, m => m.replace(/[^\n]/g, " ")) : css, own = R.OWN_MOTION.includes(f);
  for (const m of rest.matchAll(/\.([a-z][\w-]*[^-]btn|[a-z]+-btn|btn)(?![\w-])/g)) if (!R.BUTTONS.includes(m[1]) && !(m[1] in R.NOT_SHARED)) bad.push(`${f}: .${m[1]} is a new button class: use cs-btn, or name it in tools/ui-rules.js with a reason`);
  for (const r of rules(rest)) {
    const at = `${f}:${r.line}  ${r.sel.replace(/\s+/g, " ").slice(0, 80)}`;
    for (const s of split(r.sel)) {
      const last = s.split(/[\s>+~]+/).pop(), c = R.BUTTONS.concat(R.GO).find(b => new RegExp(`\\.${b}(?![\\w-])`).test(last)) || (last.match(/\.([a-z]+-btn--[a-z]+)/) || [])[1];
      if (!c || !R.BUTTONS.includes(c.replace(/--.*/, "")) || R.REDRAW_OK[s] || /::(before|after)/.test(last) || /print/.test(r.at)) continue;
      if (R.SHAPE.test(r.body)) bad.push(`${at}  redraws the shared small button: keep only its place and text size here, or change tools/ui-rules.js for every page`);
    }
    if (/transition\s*:\s*all\b/.test(r.body)) bad.push(`${at}  transition: all: name what changes`);
    if (!own && /cubic-bezier\(/.test(r.body) && !/--ease-out\s*:/.test(r.body)) bad.push(`${at}  a timing curve of its own: use var(--ease-out)`);
    if (!own && /:hover/.test(r.sel) && /transform\s*:(?!\s*none)/.test(r.body) && !/hover\s*:\s*hover/.test(r.at) && !MAPS.some(k => r.sel.includes(k)))
      bad.push(`${at}  moves on hover with no hover test, so it stays moved after a tap: wrap it in @media (hover: hover) and (pointer: fine)`);
  }
  return bad;
}
const checkJs = (f, js) => (/navigator\.clipboard|execCommand\(\s*["']copy/.test(js) && !(f in R.OWN_COPY) ? [`${f}: copies by itself: use CSCopy(text) (tools/ui-rules.js), which says when copying did not happen`] : []);
const checkText = (f, t) => (t.includes("[object Object]") ? [`${f}: prints "[object Object]" where a record's words belong: its builder reads a record of another shape`] : []);
const sheetsOf = b => Object.keys(R.SHEETS).filter(s => new RegExp(`\\.${b}(?![\\w-])`).test(R.SHEETS[s]));
const needsSheet = (f, html) => R.BUTTONS.filter(b => new RegExp(`class="[^"]*(?<![\\w-])${b}(?![\\w-])`).test(html) && !sheetsOf(b).some(s => html.includes(`href="/${s}`)))
  .map(b => `${f}: uses .${b} but loads no stylesheet that draws it: add its sheet to SHEETS in tools/ui-rules.js`);
const needsMenu = (f, html, copying) => { const s = copying.find(c => html.includes(`src="/${c}`)); return s && !/src="\/menu\.js/.test(html) ? [`${f}: loads /${s} with no /menu.js, so nothing can be copied`] : []; };

const bad = [];
CSS.forEach(f => bad.push(...checkCss(f, read(f))));
JS.forEach(f => bad.push(...checkJs(f, read(f))));
const copying = JS.filter(f => f !== "menu.js" && /CSCopy\(/.test(read(f)));
if (!read("menu.js").includes(R.COPY_JS)) bad.push("menu.js: the copy helper is missing or out of date: run node tools/build-static.js");
for (const f of Object.keys(R.OWN_COPY)) if (!fs.existsSync(path.join(ROOT, f)) || !/navigator\.clipboard/.test(read(f))) bad.push(`tools/ui-rules.js: ${f} no longer copies by itself: take it out of OWN_COPY`);
const TEXT = tracked.filter(f => /\.(html|md|txt|json)$/.test(f) && !/^(tools|media|images)\//.test(f) && !/^evidence\/heat-taxonomy\/.*releases?\//.test(f));
for (const f of TEXT) { const t = read(f); bad.push(...checkText(f, t)); if (f.endsWith("index.html")) bad.push(...needsMenu(f, t, copying), ...needsSheet(f, t)); }

const caught = [["a new button class", checkCss("x.css", ".zz-btn { margin: 0 }")], ["a page redrawing the button", checkCss("x.css", ".my-btn { border-radius: 4px }")], ["a redrawn go button", checkCss("x.css", ".wic-btn--go { background: #000 }")],
  ["transition: all", checkCss("x.css", ".a { transition: all .2s }")], ["a curve of its own", checkCss("x.css", ".a { transition: transform .2s cubic-bezier(1,1,1,1) }")], ["a hover that sticks", checkCss("x.css", ".a:hover { transform: scale(2) }")],
  ["a script of its own", checkJs("x.js", "navigator.clipboard.writeText(t)")], ["a printed object", checkText("x.html", "<dd>[object Object]</dd>")], ["a button with no style", needsSheet("x.html", '<a class="my-btn">')], ["a page with no helper", needsMenu("x.html", '<script src="/my/my.js">', ["my/my.js"])]];
caught.forEach(([k, b]) => { if (!b.length) bad.push(`the check no longer catches ${k}`); });
const clean = checkCss("x.css", ".my-btn { margin: 0; font-size: var(--fs-16) }\n@media (hover: hover) and (pointer: fine) { .a:hover { transform: scale(2) } }");
if (clean.length) bad.push(`the check objects to a style that follows the rules: ${clean[0]}`);
if (bad.length) { console.error([...new Set(bad)].map(b => "  FAIL " + b).join("\n")); console.error(`ui check: ${new Set(bad).size} problem(s). The rules are in tools/ui-rules.js`); process.exit(1); }
console.log(`ui check passed: ${CSS.length} stylesheets share one small button (${R.BUTTONS.length} class names) and one movement scale, ${copying.length} scripts copy through CSCopy, ${TEXT.length} files print no raw objects, ${caught.length} tampered copies caught`);
