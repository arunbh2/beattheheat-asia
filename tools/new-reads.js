// Common Shade: "Behind the newest pages" on /news/. The reports, laws, rules, policies and briefings, dated 2025 or
// later, that the sections first published on 5 and 6 December 2026 read: every one opened in the source check
// (verify-sources.yml) with at least one of its words found, grouped by section, each with its kind and the Common Shade
// pages that read it, and the Signals record that follows it where there is one. Built into news/index.html between
// <!--nr:reads--> markers (no script needed), and into llms-full.txt with the same words. Called by tools/build-static.js;
// checked by tools/check-new-reads.js.
"use strict";
const fs = require("fs"), path = require("path");
const ROOT = path.join(__dirname, ".."), G = require("./source-gate.js");
const SINCE = 2025;
const CITED = /bibliography|, reference|; [A-Z]/; // staged as a reference printed in another report
// section -> its batches and pages (pages first published 5 and 6 December 2026, data/site/page-firsts.json)
const SECTIONS = [
  { id: "workplace-esg", h: "Workplace heat law and corporate ESG", batches: ["2026-12-esg-workplace"], pages: ["/act/workplace-heat-law/", "/understand/corporate-esg/"] },
  { id: "money", h: "Public finance, banks and private capital", batches: ["2026-12-fund-lenses"], pages: ["/fund/public-finance/", "/fund/banks-regulators/", "/fund/private-capital/"] },
  { id: "cooling-food", h: "Cooling, food and agriculture", batches: ["2026-12-system-lenses", "2026-12-map-cooling-food"], pages: ["/understand/cooling-trap/", "/understand/food-and-agriculture/"] },
  { id: "security", h: "Heat and security", batches: ["2026-12-heat-security"], pages: ["/heat-and-security/"] },
  { id: "reports", h: "Reports read for action", batches: ["2026-12-wb-heat", "2026-12-heat-reports", "2026-12-heat-reports-2", "2026-12-escap-heat"],
    pages: ["/a-livable-future/", "/heat-risk-assessment/", "/heat-health-risks/", "/cooling-investment-india/", "/heat-economic-risk/", "/rising-heat-rising-risk/"] },
];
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
  lede: "The documents dated 2025 or later that Common Shade's newest sections read directly. Each one opened when checked, and the words its lines rest on were found there. Grouped by section, newest first, each with the pages that read it. Commitments among them are followed step by step on Signals.",
  signals: "Followed on Signals",
  limit: "A document listed here was read for a page; being listed is not an endorsement, and not every claim in it was checked.",
};
const kindOf = s => KINDS.find(([k, , re]) => k === "study" ? re.test(`${s.publisher}`) || re.test(s.kind || "") : re.test(`${s.title} ${s.publisher} ${s.kind || ""}`));
const COPY = /\(publication page\)|publication page\)|: executive summary$/i; // a second address for a report listed already
const pageTitle = u => { const f = path.join(ROOT, u.replace(/^\//, ""), "index.html"); if (!fs.existsSync(f)) throw new Error(`new-reads: no page at ${u} (tools/new-reads.js SECTIONS)`);
  const m = fs.readFileSync(f, "utf8").match(/<h1[^>]*>([\s\S]*?)<\/h1>/); return m ? m[1].replace(/<[^>]+>/g, "").replace(/&amp;/g, "&").replace(/&#39;/g, "'").trim() : u; };
const signalsByUrl = () => { const m = new Map(); for (const r of JSON.parse(fs.readFileSync(path.join(ROOT, "data/site/signals.json"), "utf8")).signals) for (const s of r.sources || []) if (s.url && !m.has(s.url)) m.set(s.url, r); return m; };

function model() {
  const seen = new Set(), sig = signalsByUrl();
  return SECTIONS.map(sec => {
    const items = [];
    for (const b of sec.batches) {
      const f = path.join(ROOT, "data/inbox", b, "sources.json"); if (!fs.existsSync(f)) throw new Error(`new-reads: batch ${b} has no sources.json`);
      for (const s of JSON.parse(fs.readFileSync(f, "utf8"))) {
        const g = G.get(s.id); const year = +String(s.year || "").slice(0, 4);
        if (CITED.test(s.publisher || "") || COPY.test(s.title)) continue; // a reference a report cites, not a document the page reads directly
        if (!g || !g.opened || !Object.values(g.terms || {}).some(Boolean) || !(year >= SINCE) || !s.url || seen.has(s.url)) continue;
        seen.add(s.url); const k = kindOf(s), r = sig.get(s.url);
        items.push({ id: s.id, title: s.title, publisher: s.publisher || "", year, url: s.url, kind: k[0], kindLabel: k[1], signal: r ? { id: r.id, title: r.title } : null });
      }
    }
    items.sort((a, b) => b.year - a.year || a.title.localeCompare(b.title));
    return Object.assign({}, sec, { items, pageTitles: sec.pages.map(u => [u, pageTitle(u)]) });
  }).filter(s => s.items.length);
}

function html(esc) {
  const M = model(), n = M.reduce((a, s) => a + s.items.length, 0);
  const ext = (u, t) => `<a href="${esc(u)}" target="_blank" rel="noopener">${esc(t)}<span class="visually-hidden"> (opens in a new tab)</span></a>`;
  return `<section class="news-reads" id="new-reads" aria-labelledby="new-reads-h">
        <h2 class="feed__h" id="new-reads-h">${esc(T.h)}</h2>
        <p class="news-page__kept">${esc(T.lede)} ${n} documents in all.</p>
        ${M.map(s => `<details class="news-reads__sec" id="new-reads-${s.id}"><summary><strong>${esc(s.h)}</strong> <span class="sol-note">${s.items.length} documents</span></summary>
          <p class="sol-note">Read on: ${s.pageTitles.map(([u, t]) => `<a href="${esc(u)}">${esc(t)}</a>`).join(" · ")}</p>
          <ol class="refs__list">${s.items.map(d => `<li>${ext(d.url, d.title)} <span class="sol-note">${esc(d.kindLabel)} · ${esc(d.publisher)} · ${d.year}${d.signal ? ` · <a href="/signals/#${esc(d.signal.id)}">${esc(T.signals)}</a>` : ""}</span></li>`).join("")}</ol></details>`).join("\n        ")}
        <p class="sol-note">${esc(T.limit)} <a href="/signals/">Signals</a> · <a href="/sources/">Every source</a></p>
      </section>`;
}
function fill(esc) {
  const f = path.join(ROOT, "news/index.html"), src = fs.readFileSync(f, "utf8"), re = /<!--nr:reads-->[\s\S]*?<!--\/nr:reads-->/;
  if (!re.test(src)) throw new Error("news/index.html: no <!--nr:reads--> ... <!--/nr:reads--> markers (tools/new-reads.js)");
  const out = src.replace(re, () => `<!--nr:reads-->${html(esc)}<!--/nr:reads-->`); if (out !== src) fs.writeFileSync(f, out);
  const M = model(); console.log(`  news: behind the newest pages, ${M.reduce((a, s) => a + s.items.length, 0)} documents in ${M.length} sections`);
}
function md(SITE) {
  const M = model();
  return `## ${T.h}\n\n${T.lede} ${T.limit} (${SITE}/news/#new-reads)\n\n` + M.map(s => `### ${s.h}\n\nRead on: ${s.pageTitles.map(([u, t]) => `[${t}](${SITE}${u})`).join(", ")}\n\n` +
    s.items.map(d => `- [${d.title}](${d.url}): ${d.kindLabel}, ${d.publisher}, ${d.year}${d.signal ? `; ${T.signals}: ${SITE}/signals/#${d.signal.id}` : ""}`).join("\n")).join("\n\n") + "\n";
}
module.exports = { SECTIONS, KINDS, T, SINCE, model, html, fill, md };
