// The blocks read from original publications on urban heat (tools/urban-heat-text.js): each is on its page and in
// llms-full.txt in the same words, every line was found in its source, the figures keep the limits they came with, and the
// five solution pages point to the conditions without a change to their cards.
//   node tools/check-urban-heat-notes.js
"use strict";
const fs = require("fs"), path = require("path"), ROOT = path.join(__dirname, "..");
const U = require("./urban-heat-text.js"), T = require("../research/2026-12/urban-heat-originals/claims.js"), G = require("./source-gate.js");
const P = [], ok = (c, m) => { if (!c) P.push(m); }, read = f => fs.readFileSync(path.join(ROOT, f), "utf8");
const plain = h => h.replace(/<(script|style)[\s\S]*?<\/\1>/g, " ").replace(/<[^>]+>/g, " ").replace(/&quot;/g, '"').replace(/&#39;/g, "'").replace(/&amp;/g, "&").replace(/\s+/g, " ");
const PAGE = { cooling: "cooling-options/index.html", "plan-others": "plan/index.html", "plan-results": "plan/index.html", benefit: "heat-economic-risk/index.html", schools: "solutions/together/index.html" };
const llms = read("llms-full.txt");
for (const l of T.LINES) ok(G.found(l.src, l.terms), `${l.key}: a term was not found in ${l.src}, so the line is held. Reread the source or move the line to dropped.md`);
for (const [k, f] of Object.entries(PAGE)) {
  const b = U.BLOCKS[k], html = read(f), text = plain(html);
  ok(html.split(`id="${b.id}"`).length === 2, `${f}: #${b.id} is on the page once (run node tools/build-static.js)`);
  for (const s of [b.h, b.lede, b.limit].filter(Boolean)) ok(text.includes(s), `${f}: missing the words "${s.slice(0, 60)}"`);
  for (const l of T.on(k)) ok(text.includes(l.text), `${f}: ${l.key} is not on the page`);
  for (const s of [b.lede, b.limit, ...T.on(k).map(l => l.text)].filter(Boolean)) ok(llms.includes(s), `llms-full.txt: missing the words "${s.slice(0, 60)}" that ${f} shows`);
}
const every = Object.values(U.BLOCKS).flatMap(b => JSON.stringify(b).match(/uh[A-Z]\w+/g) || []);
for (const l of T.LINES.filter(l => PAGE[l.page])) ok(every.filter(k => k === l.key).length === 1, `${l.key}: named once in a block of tools/urban-heat-text.js`);
for (const id of U.RECORDS) { const h = read(`solutions/${id}/index.html`), i = h.indexOf("<!--/card-->"); ok(h.indexOf(`/cooling-options/#${U.BLOCKS.cooling.id}`) > i && i > 0, `solutions/${id}/: the pointer to the conditions stands after the card, outside the record's own words`); }
for (const f of ["who-is-at-risk/index.html", "understand/food-and-agriculture/index.html"]) ok(/rural[^.]*\.[^.]*(does not describe cities)|does not describe cities/.test(plain(read(f))) && /rural/.test(plain(read(f))), `${f}: FAO's income figures say they are rural and do not describe cities`);
ok(/modelled study of India, Nigeria and the United States/.test(plain(read("home-is-also-the-workplace/index.html"))), "home-is-also-the-workplace/: the gender gap says it is modelled, and where");
if (P.length) { console.error(`urban heat notes check: ${P.length} problems\n` + P.join("\n")); process.exit(1); }
console.log(`urban heat notes check: ${T.LINES.length} lines found in their sources; five blocks match their pages and llms-full.txt`);
