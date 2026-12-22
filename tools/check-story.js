#!/usr/bin/env node
// Common Shade: checks the illustrated story around the map on /story/ (tools/build-story-essay.js). The interactive map
// (#explore) is protected: nothing added for the story may reach it. Fails, naming what to do, when:
//  - a rule in story/essay.css is not scoped to an opted-in section ([data-cs-essay]) or a .cs-essay__ class, or names the map
//  - the map section holds a story class, attribute or marker, or story/essay.js reaches beyond the act exits
//  - a block is empty or stale, a drawing is missing, undescribed, unsized or not lazy, or a drawing carries an id or a script
//  - the words read a drawing as a result, or a moving style has no reduced-motion rule
//   node tools/check-story.js
"use strict";
const fs = require("fs"), path = require("path"), ROOT = path.join(__dirname, "..");
const read = f => fs.readFileSync(path.join(ROOT, f), "utf8");
const E = require("./build-story-essay.js");

function scope(css) {   // every selector a stylesheet uses that could reach outside the story's own parts
  const bad = [], src = css.replace(/\/\*[\s\S]*?\*\//g, "");
  for (const m of src.matchAll(/([^{}]+)\{/g)) {
    const head = m[1].replace(/^[\s\S]*;/, "").trim(); if (!head || head.startsWith("@") || /^(from|to|\d+%)$/.test(head)) continue;
    let d = 0, cur = ""; const parts = []; for (const ch of head) { if (ch === "(" || ch === "[") d++; if (ch === ")" || ch === "]") d--; if (ch === "," && !d) { parts.push(cur); cur = ""; } else cur += ch; } parts.push(cur);
    for (const s of parts.map(x => x.trim())) {
      if (!/^(:where\(figure\))?(\[data-cs-essay|\[class\^="cs-essay__"\]|\.cs-essay__)/.test(s)) bad.push(`"${s}" is not scoped: start it with [data-cs-essay="…"] or a .cs-essay__ class`);
      else if (/#explore|#map-stage|#web|\.explorer|\.toolbar|\.legend\b|\.map\b|\.panel\b/.test(s) || /^\[data-cs-essay[^\s]*\s*[+~]/.test(s)) bad.push(`"${s}" names the map or a following section: style only the story's own parts`);
    }
  }
  return bad;
}
function check(html, css, js) {
  const bad = scope(css), map = E.mapOf(html), B = E.blocks();
  if (/cs-essay|<!--cse:/.test(map)) bad.push("the map section holds a story class or marker: take it out, the map is protected");
  if (/data-cs-essay/.test((html.match(/<(html|body|main)[^>]*>/g) || []).join(""))) bad.push("html, body or main carries data-cs-essay: opt in single sections only");
  for (const [k, v] of Object.entries(B)) if (!html.includes(`<!--cse:${k}-->${v}<!--/cse-->`)) bad.push(`the block "${k}" is stale or missing: run node tools/build-story-essay.js`);
  const sel = [...js.matchAll(/querySelector(?:All)?\(([^)]*)\)/g)].map(m => m[1]).filter(s => !/data-cs-essay="exit"/.test(s));
  if (sel.length || /addEventListener\("(scroll|resize|popstate|hashchange)|history\.|location\.hash\s*=/.test(js)) bad.push(`story/essay.js reaches beyond the act exits (${sel.join(", ") || "a page-wide listener"})`);
  for (const m of html.matchAll(/<img[^>]*src="(\/story\/art\/[^"]+)"[^>]*>/g)) {
    if (!fs.existsSync(path.join(ROOT, m[1]))) { bad.push(`${m[1]} is not there: run node tools/build-story-essay.js`); continue; }
    if (!/ width="\d+" height="\d+"/.test(m[0]) || !/loading="lazy"/.test(m[0]) || !/ alt="/.test(m[0])) bad.push(`${m[1]}: give it a width, a height, loading="lazy" and an alt`);
    if (/ id="|<script|<image|href=/.test(read(m[1].slice(1)))) bad.push(`${m[1]} holds an id, a script or a link: drawings are shapes only`);
  }
  const words = Object.values(B).join(" ").replace(/<[^>]+>/g, " ");
  if (/\b(safe zone|proven|guarantee[ds]?|works everywhere)\b/i.test(words)) bad.push("a story block reads as a guarantee: a drawing is a proposal to check");
  if (!/Illustrative scene/.test(words)) bad.push('the street no longer says "Illustrative scene"');
  if (/transition|animation/.test(css) && !/prefers-reduced-motion/.test(css)) bad.push("story/essay.css moves something with no reduced-motion rule");
  return bad;
}
const H = read("story/index.html"), C = read("story/essay.css"), J = read("story/essay.js"), bad = check(H, C, J);
// the check itself, on tampered copies held in memory
for (const [why, h, c, j] of [["a rule on section", H, C + "\nsection { color: red }", J], ["a rule on the map", H, C + "\n[data-cs-essay] #map-stage { width: 1px }", J], ["a rule on the next section", H, C + '\n[data-cs-essay="act2"] + section { margin: 0 }', J],
  ["a class in the map", H.replace('<section class="explorer', '<section class="explorer cs-essay__x'), C, J], ["a scroll listener", H, C, J + 'addEventListener("scroll", f)'], ["a stale block", H.replace("<!--cse:street-->", "<!--cse:street-->x"), C, J]])
  if (!check(h, c, j).length) bad.push(`the check no longer catches ${why}`);
if (bad.length) { bad.forEach(b => console.error("  FAIL " + b)); console.error(`story check: ${bad.length} problem(s)`); process.exit(1); }
console.log(`story check passed: ${Object.keys(E.blocks()).length} blocks current, every rule scoped away from the map, drawings described and sized, 6 tampered copies caught`);
