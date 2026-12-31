// The blocks read from Red Cross and Red Crescent publications on acting early (tools/city-heat-levels-text.js): each is on
// its page once and in llms-full.txt in the same words, every line was found in its source, each income figure keeps its
// condition in the same sentence, and the three heat levels stand beside the words that say they are not to be copied.
//   node tools/check-city-heat-levels.js
"use strict";
const fs = require("fs"), path = require("path"), ROOT = path.join(__dirname, "..");
const C = require("./city-heat-levels-text.js"), T = require("../research/2026-12/city-heat-levels/claims.js"), G = require("./source-gate.js");
const P = [], ok = (c, m) => { if (!c) P.push(m); }, read = f => fs.readFileSync(path.join(ROOT, f), "utf8");
const plain = h => h.replace(/<(script|style)[\s\S]*?<\/\1>/g, " ").replace(/<[^>]+>/g, " ").replace(/&quot;/g, '"').replace(/&#39;/g, "'").replace(/&amp;/g, "&").replace(/\s+/g, " ");
const llms = read("llms-full.txt");
for (const l of T.LINES) ok(G.found(l.src, l.terms), `${l.key}: a term was not found in ${l.src}, so the line is held. Reread the source or move the line to dropped.md`);
for (const [k, b] of Object.entries(C.BLOCKS)) {
  const f = b.page.slice(1) + "index.html", html = read(f), text = plain(html), words = [b.h, b.lede, b.ours, b.limit, ...(b.qs || []), ...T.on(k).map(l => l.text)].filter(Boolean);
  ok(html.split(`id="${b.id}"`).length === 2, `${f}: #${b.id} is on the page once (run node tools/build-static.js)`);
  for (const s of words) ok(text.includes(s), `${f}: missing the words "${s.slice(0, 60)}"`);
  for (const s of words.filter(s => s !== b.h)) ok(llms.includes(s), `llms-full.txt: missing the words "${s.slice(0, 60)}" that ${f} shows`);
}
for (const k of ["ctNepIncome", "ctRajIncome"]) ok(/lose \d+% of their income[^.]* if they work four hours less/.test(T.line(k).text), `${k}: the income figure and its condition stay in one sentence`);
ok(/do not rank the cities and are not made to be copied/.test(C.BLOCKS.place.limit), "own-level: say that the levels do not rank the cities and are not made to be copied");
const cool = plain(read("community-cooling-spaces/index.html"));
for (const l of T.on("cooling-spaces")) ok(cool.includes(l.text) && llms.includes(l.text), `community-cooling-spaces/: ${l.key} is not on the page and in llms-full.txt`);
if (P.length) { console.error(`city heat levels check: ${P.length} problems\n` + P.join("\n")); process.exit(1); }
console.log(`city heat levels check: ${T.LINES.length} lines found in their sources; four blocks match their pages and llms-full.txt`);
