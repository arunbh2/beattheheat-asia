// Common Shade: "Behind the newest pages" on /news/. Going forward, whenever new pages are published: the reports, laws,
// rules, policies and briefings dated the year before the newest page or later that pages first published in the WINDOW
// days up to the newest page read (data/site/page-firsts.json, anchored to the date of the newest page that reads a checked document, not the clock, so a
// rebuild on another day lists the same documents). A page's documents are the external links it carries that match a
// staged source in any data/inbox batch which opened in the source check (verify-sources.yml) with at least one of its
// words found. Grouped by menu section (data/site/nav.json), each with its kind, the pages that read it, and the Signals
// record that follows it where there is one. Built into news/index.html between <!--nr:reads--> markers (no script
// needed) and into llms-full.txt with the same words. Called by tools/build-static.js; checked by tools/check-new-reads.js.
// Leads for Signals (laws and policies listed here that no Signals record follows yet; for the maintainer, never shown):
//   node tools/new-reads.js --leads
"use strict";
const fs = require("fs"), path = require("path");
const ROOT = path.join(__dirname, ".."), G = require("./source-gate.js");
const WINDOW = 7; // days up to the newest page
const CITED = /bibliography|, reference|; [A-Z]/; // staged as a reference printed in another report
const read = p => JSON.parse(fs.readFileSync(path.join(ROOT, p), "utf8"));
// a page reads a document when its main text links a staged source that opened with a word found
function readsOne(u) {
  const f = path.join(ROOT, u.replace(/^\//, ""), "index.html"); if (!fs.existsSync(f)) return false;
  const H = fs.readFileSync(f, "utf8"), main = H.slice(H.indexOf("<main") >= 0 ? H.indexOf("<main") : 0), idx = index();
  for (const m of main.matchAll(/href="(https?:[^"]+)"/g)) { const s = idx.get(m[1].replace(/&amp;/g, "&")); const g = s && G.get(s.id); if (g && g.opened && Object.values(g.terms || {}).some(Boolean)) return true; }
  return false;
}
function recent() { // anchored to the newest page that reads a checked document, so a week of tools or reference pages never empties the list
  const first = read("data/site/page-firsts.json").first, dated = Object.entries(first).filter(([u, d]) => d && !u.includes("#")).sort((a, b) => (a[1] < b[1] ? 1 : -1));
  const anchor = dated.find(([u]) => readsOne(u)) || dated[0], newest = anchor[1];
  const from = new Date(Date.parse(newest) - WINDOW * 864e5).toISOString().slice(0, 10);
  const pages = dated.filter(([, d]) => d > from && d <= newest).map(([u, d]) => ({ url: u, date: d }));
  return { newest, from, since: +newest.slice(0, 4) - 1, pages };
}
function sectionOf(u) {
  const nav = read("data/site/nav.json");
  for (const g of nav.groups) if (u.startsWith(g.hub) || g.items.some(i => i[0].split("#")[0] === u)) return { hub: g.hub, h: g.label || g.name };
  return { hub: "", h: "Elsewhere on Common Shade" };
}
let INDEX;
function index() { // url -> staged source, across every batch
  if (INDEX) return INDEX; INDEX = new Map();
  for (const b of fs.readdirSync(path.join(ROOT, "data/inbox")).sort()) { const f = path.join(ROOT, "data/inbox", b, "sources.json"); if (!fs.existsSync(f)) continue;
    let list; try { list = JSON.parse(fs.readFileSync(f, "utf8")); } catch { continue; }
    for (const s of Array.isArray(list) ? list : []) if (s && s.url && !INDEX.has(s.url) && !String(s.id).startsWith("nx-")) INDEX.set(s.url, s); }
  // a primary text re-staged in the 100x pass (ids starting nx-) is indexed only at an address no earlier record holds, so
  // a document keeps the record, title and lead outcome it was first published with
  for (const b of fs.readdirSync(path.join(ROOT, "data/inbox")).sort()) { const f = path.join(ROOT, "data/inbox", b, "sources.json"); if (!fs.existsSync(f)) continue;
    let list; try { list = JSON.parse(fs.readFileSync(f, "utf8")); } catch { continue; }
    for (const s of Array.isArray(list) ? list : []) if (s && s.url && !INDEX.has(s.url) && String(s.id).startsWith("nx-")) INDEX.set(s.url, s); }
  return INDEX;
}
// kinds, read from the title, publisher and the staged kind (first match wins)
const KINDS = [
  ["law", "Law, regulation or standard", /\b(act|acts|law|laws|regulation|regulations|rules|circular|convention|code|codes|standard|ordinance|decree|bill|gazette|amendment|directive|omnibus)\b/i],
  ["study", "Study", /peer-reviewed|working paper|journal|\bdoi\b|scientific reports|^public health$/i],
  ["policy", "Policy, plan or guidance", /\b(policy|plan|notification|strategy|advisory|guideline|guidelines|guidance|budget|framework|roadmap|programme|program|terms of reference|assessment \(cbra\)|lok sabha|parliament|question)\b/i],
  ["news", "News or commentary", /\b(news|press release|story|stories|commentary|blog|express|kyodo|jakarta post|bbc|mongabay|reuters)\b/i],
  ["report", "Report or briefing", /./],
];
const T = {
  h: "Behind the newest pages: reports, laws, policies and briefings",
  lede: R => `The documents dated ${R.since} or later that Common Shade's newest pages read directly, from the pages first published in the week to ${new Date(R.newest + "T00:00:00Z").toLocaleDateString("en-GB", { day: "numeric", month: "long", year: "numeric", timeZone: "UTC" })}. Each one opened when checked, and the words its lines rest on were found there. Grouped by section, newest first, each with the pages that read it. Commitments among them are followed step by step on Signals.`,
  signals: "Followed on Signals",
  limit: "A document listed here was read for a page; being listed is not an endorsement, and not every claim in it was checked.",
};
const kindOf = s => KINDS.find(([k, , re]) => k === "study" ? re.test(`${s.publisher}`) || re.test(s.kind || "") : re.test(`${s.title} ${s.publisher} ${s.kind || ""}`));
const COPY = /\(publication page\)|publication page\)|: executive summary$/i; // a second address for a report listed already
const pageTitle = u => { const f = path.join(ROOT, u.replace(/^\//, ""), "index.html"); if (!fs.existsSync(f)) throw new Error(`new-reads: no page at ${u} (tools/new-reads.js SECTIONS)`);
  const m = fs.readFileSync(f, "utf8").match(/<h1[^>]*>([\s\S]*?)<\/h1>/); return m ? m[1].replace(/<[^>]+>/g, "").replace(/&amp;/g, "&").replace(/&#39;/g, "'").trim() : u; };
const signalsByUrl = () => { const m = new Map(); for (const r of JSON.parse(fs.readFileSync(path.join(ROOT, "data/site/signals.json"), "utf8")).signals) for (const s of r.sources || []) if (s.url && !m.has(s.url)) m.set(s.url, r); return m; };

function model() {
  const R = recent(), idx = index(), sig = signalsByUrl(), byUrl = new Map(), groups = new Map();
  const unesc = u => u.replace(/&amp;/g, "&");
  for (const p of R.pages) {
    const f = path.join(ROOT, p.url.replace(/^\//, ""), "index.html"); if (!fs.existsSync(f)) continue;
    const sec = sectionOf(p.url); if (!groups.has(sec.h)) groups.set(sec.h, { id: sec.hub.replace(/\//g, "") || "elsewhere", h: sec.h, pages: [], items: [] });
    const grp = groups.get(sec.h); grp.pages.push(p.url);
    const H = fs.readFileSync(f, "utf8"), main = H.slice(H.indexOf("<main") >= 0 ? H.indexOf("<main") : 0).replace(/<!--ec-->[\s\S]*?<!--\/ec-->/g, "");   // evidence statements are placed after this list is written and cite their own sources
    for (const m of main.matchAll(/href="(https?:[^"]+)"/g)) {
      const url = unesc(m[1]), s = idx.get(url); if (!s) continue;
      if (byUrl.has(url)) { const it = byUrl.get(url); if (!it.pages.includes(p.url)) it.pages.push(p.url); continue; }
      const g = G.get(s.id), year = +String(s.year || "").slice(0, 4);
      if (CITED.test(s.publisher || "") || COPY.test(s.title || "") || !g || !g.opened || !Object.values(g.terms || {}).some(Boolean) || !(year >= R.since)) continue;
      const k = kindOf(s), r = sig.get(url);
      const it = { id: s.id, title: s.title, publisher: s.publisher || "", year, url, kind: k[0], kindLabel: k[1], pages: [p.url], signal: r ? { id: r.id, title: r.title } : null };
      byUrl.set(url, it); grp.items.push(it);
    }
  }
  const order = read("data/site/nav.json").groups.map(g => g.label || g.name);
  return [...groups.values()].filter(g => g.items.length)
    .map(g => { g.items.sort((a, b) => b.year - a.year || a.title.localeCompare(b.title)); g.pageTitles = g.pages.sort().map(u => [u, pageTitle(u)]); return g; })
    .sort((a, b) => (order.indexOf(a.h) + 1 || 99) - (order.indexOf(b.h) + 1 || 99));
}
// who holds the next decision on a lead, read from its publisher and title (first match wins; an editorial grouping for the
// maintainer, never shown on a page)
const HOLDERS = [
  ["labour", "Labour ministries and employers", /\b(labour|labor|manpower|employment|occupational|workers?|gig|platform)\b/i],
  ["regulators", "Financial regulators and supervisors", /\b(monetary authority|central bank|reserve bank|ojk|otoritas|sebi|securities|irdai|insurance regulat|basel|bcbs|bis\b|supervis|banks?\b)/i],
  ["treasuries", "Treasuries and budget offices", /\b(ministry of finance|finance division|finance commission|treasury|budget)\b/i],
  ["planners", "National and city planners", /\b(adaptation plan|action plan|nap\b|municipal|city|environment agency|climate vouchers|households programme|cooling)\b/i],
  ["parliaments", "Parliaments and their committees", /\b(lok sabha|rajya sabha|parliament|senate|committee)\b/i],
  ["international", "International bodies", /\b(world health organization|who\b|ilo\b|international labour|united nations|escap|wmo|world bank|unfccc)\b/i],
  ["others", "Research and civil society", /./],
];
const holderOf = d => { const h = HOLDERS.find(([, , re]) => re.test(`${d.publisher} ${d.title}`)); return { holder: h[0], holderLabel: h[1] }; };
const OUTCOMES = () => { const m = new Map(); const d = path.join(ROOT, "research"); const walk = p => { for (const f of fs.readdirSync(p, { withFileTypes: true })) { const q = path.join(p, f.name); if (f.isDirectory()) walk(q); else if (f.name === "outcome.json") try { for (const l of JSON.parse(fs.readFileSync(q, "utf8")).leads || []) m.set(l.id, Object.assign({ file: path.relative(ROOT, q) }, l)); } catch {} } }; walk(d); return m; }; // research/**/outcome.json: leads already examined
function leads() { const O = OUTCOMES(); return model().flatMap(s => s.items).filter(d => !d.signal && (d.kind === "law" || d.kind === "policy")).map(d => Object.assign({}, d, holderOf(d), O.has(d.id) ? { examined: O.get(d.id) } : {})); }
function leadsByHolder() { const L = leads(); return HOLDERS.map(([id, h]) => ({ id, h, items: L.filter(d => d.holder === id) })).filter(g => g.items.length); }
function html(esc, M = model()) { // M is passed only by the check, to test how a list is drawn
  const n = M.reduce((a, s) => a + s.items.length, 0);
  const ext = (u, t) => `<a href="${esc(u)}" target="_blank" rel="noopener">${esc(t)}<span class="visually-hidden"> (opens in a new tab)</span></a>`;
  // classes of the dark news page's own feeds (styles.css), so the list keeps AA contrast on var(--ink)
  return `<section class="feeds news-reads" id="new-reads" aria-labelledby="new-reads-h">
        <h2 class="feed__h" id="new-reads-h">${esc(T.h)}</h2>
        <p class="news-page__kept">${esc(T.lede(recent()))} ${n} documents in all.</p>
        ${M.map(s => `<details class="news-reads__sec" id="new-reads-${s.id}"><summary><strong>${esc(s.h)}</strong> <span class="feed__src">${s.items.length} documents</span></summary>
          <p class="news-page__kept">Read on: ${s.pageTitles.map(([u, t]) => `<a href="${esc(u)}">${esc(t)}</a>`).join(" · ")}</p>
          <ol class="feed__list">${s.items.map(d => `<li>${ext(d.url, d.title)} <span class="feed__src">${esc(d.kindLabel)} · ${esc(d.publisher)} · ${d.year}${d.signal ? ` · <a href="/signals/#${esc(d.signal.id)}">${esc(T.signals)}</a>` : ""}</span></li>`).join("")}</ol></details>`).join("\n        ")}
        <p class="news-page__kept">${esc(T.limit)} <a href="/signals/">Signals</a> · <a href="/sources/">Every source</a></p>
      </section>`;
}
function fill(esc) {
  const f = path.join(ROOT, "news/index.html"), src = fs.readFileSync(f, "utf8"), re = /<!--nr:reads-->[\s\S]*?<!--\/nr:reads-->/;
  if (!re.test(src)) throw new Error("news/index.html: no <!--nr:reads--> ... <!--/nr:reads--> markers (tools/new-reads.js)");
  const out = src.replace(re, () => `<!--nr:reads-->${html(esc)}<!--/nr:reads-->`); if (out !== src) fs.writeFileSync(f, out);
  const M = model(); console.log(`  news: behind the newest pages, ${M.reduce((a, s) => a + s.items.length, 0)} documents in ${M.length} sections; ${leads().length} laws and policies not yet followed on Signals (${leadsByHolder().map(g => `${g.h.toLowerCase()} ${g.items.length}`).join(", ") || "none"}; node tools/new-reads.js --leads)`);
}
function md(SITE) {
  const M = model();
  return `## ${T.h}\n\n${T.lede(recent())} ${T.limit} (${SITE}/news/#new-reads)\n\n` + M.map(s => `### ${s.h}\n\nRead on: ${s.pageTitles.map(([u, t]) => `[${t}](${SITE}${u})`).join(", ")}\n\n` +
    s.items.map(d => `- [${d.title}](${d.url}): ${d.kindLabel}, ${d.publisher}, ${d.year}${d.signal ? `; ${T.signals}: ${SITE}/signals/#${d.signal.id}` : ""}`).join("\n")).join("\n\n") + "\n";
}
module.exports = { WINDOW, KINDS, HOLDERS, T, recent, model, leads, leadsByHolder, html, fill, md };
if (require.main === module && process.argv.includes("--leads")) {
  const B = leadsByHolder(), n = B.reduce((a, g) => a + g.items.length, 0);
  console.log(!n ? "Every law and policy behind the newest pages is followed on Signals." :
    `Where commitments are still forming: laws and policies behind the newest pages that no Signals record follows yet, by who holds the next decision (each needs research before it becomes a record)\n` +
    B.map(g => `\n${g.h} (${g.items.length})\n${g.items.map(d => `- ${d.id} | ${d.kindLabel} | ${d.publisher}, ${d.year} | ${d.title} | read on ${d.pages.join(", ")}${d.examined ? `\n    examined ${d.examined.file}: ${d.examined.outcome}. Next: ${d.examined.next}` : ""}`).join("\n")}`).join("\n"));
}
