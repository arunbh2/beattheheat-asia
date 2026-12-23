#!/usr/bin/env node
// Common Shade: "Behind the newest pages" on /news/ (tools/new-reads.js). Checks that the list follows the newest pages in
// data/site/page-firsts.json, that every document listed opened in the source check with a word found and is recent, that the page lists exactly the model (no script needed),
// that each section links the pages that read it, that Signals links resolve, that llms-full.txt carries the same list,
// that the Signals records added for these sections stand on their checked terms, and the voice.
"use strict";
const fs = require("fs"), path = require("path");
const ROOT = path.join(__dirname, ".."), read = p => fs.readFileSync(path.join(ROOT, p), "utf8");
const N = require("./new-reads.js"), G = require("./source-gate.js");
let fails = 0; const ok = (c, m, fix) => { console.log(`  ${c ? "ok  " : "FAIL"} ${m}${c || !fix ? "" : `\n       fix: ${fix}`}`); if (!c) fails++; };
const BUILD = "node tools/build-static.js";

const M = N.model(), all = M.flatMap(s => s.items);
ok(all.length > 0, "the list has documents");
const R = N.recent(), first = JSON.parse(read("data/site/page-firsts.json")).first;
ok(M.every(s => s.pages.every(u => first[u] > R.from && first[u] <= R.newest)), `only pages first published in the ${N.WINDOW} days to ${R.newest} are read`);
const bad = all.filter(d => { const g = G.get(d.id); return !g || !g.opened || !Object.values(g.terms).some(Boolean) || d.year < N.recent().since; });
ok(!bad.length, `every document opened with a word found and is dated ${N.recent().since} or later${bad.length ? `; not: ${bad[0].id}` : ""}`, "keep model() in tools/new-reads.js going through the source gate");
ok(new Set(all.map(d => d.url)).size === all.length, "each document is listed once");
ok(all.every(d => N.KINDS.some(([k]) => k === d.kind)), "each document has one of the kinds");

const H = read("news/index.html"), block = (H.match(/<!--nr:reads-->([\s\S]*?)<!--\/nr:reads-->/) || [, ""])[1];
const esc = s => String(s ?? "").replace(/[&<>"]/g, c => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;" }[c]));
ok(block === N.html(esc), "/news/ shows exactly the current list, in the page itself", BUILD);
ok(M.every(s => s.pages.every(u => block.includes(`href="${u}"`))), "each section links the pages that read it", BUILD);
const S = JSON.parse(read("data/site/signals.json")).signals, ids = new Set(S.map(r => r.id));
ok(all.filter(d => d.signal).every(d => ids.has(d.signal.id)), "every 'Followed on Signals' link names a record that exists");
const cites = new Map(); JSON.parse(read("data/site/signals.json")).signals.forEach(r => (r.sources || []).forEach(s => { if (s.url && !cites.has(s.url)) cites.set(s.url, r.id); }));
const wrongLink = all.filter(d => (d.signal ? d.signal.id : null) !== (cites.get(d.url) || null));
ok(!wrongLink.length, `each document a Signals record cites links that record, and no other does (${all.filter(d => d.signal).length} now)${wrongLink.length ? `; not: ${wrongLink[0].id}` : ""}`, BUILD);
{ const url = [...cites.keys()][0], id = cites.get(url), d = { id: "fixture", title: "A document", publisher: "P", year: 2026, url, kind: "law", kindLabel: "Law", pages: ["/news/"] };
  const draw = signal => N.html(esc, [{ id: "x", h: "X", pageTitles: [["/news/", "News"]], items: [{ ...d, signal }] }]);
  ok(draw({ id, title: "T" }).includes(`href="/signals/#${id}"`) && !draw(null).includes("/signals/#"), "on a test list, a followed document shows its Signals link and an unfollowed one shows none"); }
const LB = N.leadsByHolder(), LL = N.leads();
ok(LB.reduce((a, g) => a + g.items.length, 0) === LL.length && LL.every(d => N.HOLDERS.some(([k]) => k === d.holder)), "each lead for Signals sits under exactly one holder of the next decision");
ok(LL.every(d => !d.signal) && LL.every(d => d.kind === "law" || d.kind === "policy"), "leads are laws and policies no Signals record follows yet");
ok(!N.HOLDERS.some(([, h]) => block.includes(h)), "the grouping by holder stays with the maintainer, off the page");
const ex = LL.filter(d => d.examined);
ok(ex.every(d => G.get(d.examined.probe) && d.examined.outcome && d.examined.next) && !S.some(r => ex.some(d => (r.sources || []).some(x => x.url === d.url))), "each examined lead names its probe, outcome and next step, and none has a Signals record yet");
const L = read("llms-full.txt");
ok(L.includes(`## ${N.T.h}`) && all.every(d => L.includes(`[${d.title}](${d.url})`)), "llms-full.txt carries the same list", BUILD);

// Signals records added for these sections stand on checked terms (research/2026-12/esg-workplace/signals.js refuses otherwise)
const NEW = ["sig-india-labour-heatwave-advisory-2026", "sig-india-heatwave-notified-disaster-2026", "sig-sebi-brsr-core-value-chain-2025", "sig-singapore-climate-reporting-timelines-2025",
  "sig-eu-omnibus-csddd-2026", "sig-ilo-platform-economy-convention-2026", "sig-odisha-midday-outdoor-work-2026", "sig-ojk-climate-risk-banking-2026", "sig-mumbai-climate-budget-2026",
  "sig-singapore-bca-efficiency-2026", "sig-uk-climate-security-five-eyes-2026", "sig-singapore-platform-workers-act-2025", "sig-bangladesh-climate-budget-2025"];
const recs = NEW.map(id => S.find(r => r.id === id)).filter(Boolean);
const unchecked = recs.filter(r => (r.deliverables || []).some(d => d.milestones.some(m => m.evidence.some(e => !r.sources.some(x => x.id === e.source) || !e.terms.length))));
ok(!unchecked.length, "each milestone's evidence names a source and terms", "node research/2026-12/esg-workplace/signals.js");
ok(recs.every(r => r.read && fs.existsSync(path.join(ROOT, r.read.split("#")[0].replace(/^\//, ""), "index.html"))), "each record links the page that reads it");
ok(recs.every(r => r.relevance && (r.relevance.basis === "explicit" || r.relevance.note)), "heat relevance is explicit, or interpreted with a note");

const own = [N.T.h, N.T.lede, N.T.limit, ...M.map(s => s.h), N.T.lede(N.recent()), ...recs.flatMap(r => [r.title, r.summary, r.next])].join(" ");
ok(!/—|\bshould\b|\bmust\b/i.test(own), "no em dashes, should or must", "reword in tools/new-reads.js or the Signals script");
ok(!/\b(best|worst|leading|lagging|top \d+|top firms?)\b/i.test(own), "no ranking words");
ok(!/greenwash|negligen|violat|fail(ed|s|ure) to|breach/i.test(own), "no words that suggest wrongdoing");

console.log(fails ? `\n${fails} failed` : "\nbehind the newest pages: all checks passed");
process.exit(fails ? 1 : 0);
