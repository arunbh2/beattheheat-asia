#!/usr/bin/env node
// Common Shade: checks the remaining Phase 3 tools (tools/lens-tools-text.js, tools/build-lens-tools.js,
// lens-tool/lens-tool-core.js): every item rests on exactly one line of its page that passed the source check (or the
// primary-text line that replaced it); the choosing works on fixtures and real data; each page carries its tool before
// its first section, with the no-JavaScript note, the data, the scripts and a link in "On this page"; every link
// resolves; nothing reads as a score; llms-full.txt carries the same words; the voice.
"use strict";
const fs = require("fs"), path = require("path");
const ROOT = path.join(__dirname, ".."), T = require("./lens-tools-text.js"), B = require("./build-lens-tools.js"), K = require("../lens-tool/lens-tool-core.js");
let fails = 0; const ok = (c, m, fix) => { console.log(`  ${c ? "ok  " : "FAIL"} ${m}${!c && fix ? ` (fix: ${fix})` : ""}`); if (!c) fails++; };
const read = f => fs.readFileSync(path.join(ROOT, f), "utf8");

// the core on a fixture
const fx = { dims: [{ name: "a", ph: "Choose", opts: [["x", "X"], ["y", "Y"]] }, { name: "b", ph: null, opts: [["p", "P"], ["q", "Q"]] }],
  groups: [["g1", "One"], ["g2", "Two"]], items: [{ g: "g1", t: {}, q: "all", basis: { text: "L1" } }, { g: "g2", t: { a: ["x"] }, q: "x only", basis: { text: "L2" } }, { g: "g2", t: { a: ["y"], b: ["q"] }, q: "y and q", basis: { text: "L3" } }] };
ok(JSON.stringify(K.clean({ a: "z", b: "nope" }, fx.dims)) === '{"a":"","b":"p"}', "an unknown choice is dropped, and a choice with no placeholder falls back to its first option");
ok(!K.pick(fx, K.clean({}, fx.dims)).ok, "no result until the required choice is made");
let r = K.pick(fx, { a: "x", b: "p" });
ok(r.ok && r.count === 2 && r.groups.map(g => g.id).join() === "g1,g2", "items with no tag fit every choice; tagged items fit theirs; groups keep their order");
r = K.pick(fx, { a: "y", b: "p" });
ok(r.count === 1 && r.groups.length === 1, "an item fits only when every dimension it names includes the choice; empty groups are left out");
ok(/One\n- all\n  Why: L1/.test(K.plain(K.pick(fx, { a: "x", b: "p" }), "Head", { why: "Why" })), "the plain text lists each item with the line it rests on");

// every item resolves to one checked line on every page that carries the tool
const G = require("./source-gate.js");
for (const t of T.TOOLS) for (const slug of T.pagesOf(t)) {
  let res; try { res = B.resolve(t, slug); } catch (e) { ok(false, e.message, "quote words only one line on the page holds, in tools/lens-tools-text.js"); continue; }
  ok(res.items.length >= Math.ceil(t.items.length * 0.6), `/${slug}/#${t.id}: ${res.items.length} of ${t.items.length} items rest on checked lines${res.held.length ? ` (held: ${res.held.join(" | ")})` : ""}`);
  ok(res.items.every(x => x.basis.src && /^https?:\/\//.test(x.basis.src.url)), `/${slug}/#${t.id}: every item names its checked source`);
  ok(t.groups.every(([g]) => t.items.some(x => x.g === g)) && t.items.every(x => t.groups.some(([g]) => g === x.g)), `/${slug}/#${t.id}: every item has a group, and every group an item`);
  ok(t.items.every(x => Object.keys(x.t).every(k => { const d = t.dims.find(d => d.name === k); return d && x.t[k].every(v => d.opts.some(o => o[0] === v)); })), `/${slug}/#${t.id}: every item names only choices the tool offers`);
  // every option has something to show
  const first = t.dims.filter(d => !d.ph).reduce((q, d) => Object.assign(q, { [d.name]: d.opts[0][0] }), {});
  const req = t.dims.find(d => d.ph);
  ok(req.opts.every(([v]) => { const tool = Object.assign({}, t, { items: res.items }); return K.pick(tool, Object.assign({}, first, { [req.name]: v })).count >= 2; }), `/${slug}/#${t.id}: every choice of "${req.label}" shows at least two items`);
  if (t.groups.some(([g]) => g === "ask")) ok(req.opts.every(([v]) => res.items.filter(x => x.g === "ask" && K.fits(x, { [req.name]: v })).length === 3), `/${slug}/#${t.id}: each reader gets three questions`);
  // the page
  const h = read(`${slug}/index.html`), at = h.indexOf(`id="${t.id}"`), sec = h.indexOf('<section class="br-s"', h.indexOf("</nav>", h.indexOf('aria-label="On this page"')));
  ok(at > 0 && h.indexOf("<!--lt-->") < sec + 1 && h.split(`id="${t.id}"`).length === 2, `/${slug}/: the tool stands before the first section, once`, "node tools/build-static.js");
  ok(/data-lt-nojs/.test(h) && /window\.LTOOL=/.test(h) && /lens-tool-core\.js\?v=\d+/.test(h) && /lens-tool\/lens-tool\.js\?v=\d+/.test(h) && /lens-tool\.css\?v=\d+/.test(h), `/${slug}/: no-JavaScript note, data, scripts and styles are in place`);
  ok(!h.includes('aria-label="On this page"') || h.includes(`<li><a href="#${t.id}">`), `/${slug}/: "On this page" links to the tool`);
  const D = JSON.parse(h.match(/window\.LTOOL=(.*?);<\/script>/)[1]);
  ok(D.items.length === res.items.length && D.note === t.note && D.words.noteLabel, `/${slug}/: the page carries the resolved items and the note`);
  const links = [...res.items.flatMap(x => x.go), ...(t.more || [])].map(([u]) => u.split("#")[0].split("?")[0].replace(/^\/|\/$/g, ""));
  ok(links.every(p => !p || fs.existsSync(path.join(ROOT, p, "index.html"))), `/${slug}/: every "where Common Shade covers it" link resolves`);
}
ok(fs.existsSync(path.join(ROOT, "lens-tool", "lens-tool.css")), "the shared stylesheet is written");

// llms-full.txt
const full = read("llms-full.txt"), md = B.md(T.SITE);
ok(full.includes(md), "llms-full.txt carries every tool in the pages' words", "node tools/build-static.js");

// no score, no advice, the voice
const own = JSON.stringify(T.TOOLS.map(t => ({ h: t.h, lede: t.lede, nojs: t.nojs, empty: t.empty, note: t.note, groups: t.groups, dims: t.dims, q: t.items.map(x => x.q), go: t.items.map(x => x.go) }))) + JSON.stringify(T.WORDS);
ok(!/—|\bshould\b|\bmust\b/i.test(own), "no em dashes, should or must in the tools' own words", "reword in tools/lens-tools-text.js");
ok(!/\b(score|scored|rating|rank|ranked|best|worst|leading|lagging|top \d+)\b/i.test(own.replace(/nothing here is an offer, a rating/gi, "").replace(/not a score/gi, "")), "nothing reads as a score, rating or ranking");
ok(!/greenwash|negligen|violat|fail(ed|s|ure) to|breach|corrupt/i.test(own), "no words that suggest wrongdoing");
ok(!/\b(we recommend|you should|invest in)\b/i.test(own), "nothing reads as advice");
ok(T.TOOLS.every(t => t.note && t.noteLabel), "every tool carries its note");
console.log(fails ? `\n${fails} failed` : "\nlens tools: all checks passed");
process.exit(fails ? 1 : 0);
