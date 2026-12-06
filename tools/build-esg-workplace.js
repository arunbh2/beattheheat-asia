// Builds two linked pages from tools/esg-workplace-text.js (batch 2026-12-esg-workplace):
//   /understand/corporate-esg/  Corporate ESG and supply chains: who counts heat? (Understand, tier 2)
//   /act/workplace-heat-law/    Workplace heat law in Asia: a practical guide (Act, tier 2)
// Each opens with its note (not investment advice; not legal advice, consult qualified local counsel), then Common
// Shade's plain-English explainer, the checked lines (a line shows only when verify-sources.yml found every term it
// names), Common Shade's labelled reading, labelled proposals, limits and the sources, each linked once it passed.
// Also fills the pointer on Practical actions (<!--wl:practical--> markers in practical/index.html). Reuses the World
// Bank heat pages' stylesheet. Called by tools/build-pages.js.
"use strict";
const fs = require("fs"), path = require("path");
const T = require("./esg-workplace-text.js"), G = require("./source-gate.js");

// every source a page cites, with its check: "checked" (it opened and the words its lines rest on were found) or "not confirmed"
function documents(list) {
  const ids = [...new Set(list.flatMap(c => c.src))];
  return ids.map(sid => { const g = G.get(sid) || {}; const lines = list.filter(c => c.src.includes(sid));
    const status = lines.some(c => G.found(sid, c.terms)) ? "checked" : "not confirmed";
    return { sid, title: g.title || sid, publisher: g.publisher || "", year: g.year || "", url: g.url || "", status }; })
    // one entry per address: a page staged twice (once for the first lines, once for the primary-text pass) is one document
    .filter((d, i, all) => { const twin = all.find(x => x.url && x.url === d.url); return twin === d ? true : (twin.status = twin.status === "checked" || d.status === "checked" ? "checked" : twin.status, false); })
    .sort((a, b) => String(a.year).localeCompare(String(b.year)) || a.publisher.localeCompare(b.publisher));
}
const PRACTICAL = esc => `<p class="pa-start__alt">At work: what employers are required to do in heat, country by country, in <a href="/${T.LAW.slug}/">${esc(T.LAW.title.split(":")[0])}</a>.</p>`;
function fill(ROOT, esc) {
  const f = path.join(ROOT, "practical", "index.html"), html = fs.readFileSync(f, "utf8"), re = /<!--wl:practical-->[\s\S]*?<!--\/wl:practical-->/;
  if (!re.test(html)) throw new Error("practical/index.html: no <!--wl:practical--> ... <!--/wl:practical--> markers for the workplace heat law pointer (tools/build-esg-workplace.js)");
  const out = html.replace(re, `<!--wl:practical-->${PRACTICAL(esc)}<!--/wl:practical-->`); if (out !== html) fs.writeFileSync(f, out);
}

module.exports = function build({ page, write, esc, ROOT }) {
  const V = (fs.readFileSync(path.join(ROOT, "index.html"), "utf8").match(/styles\.css\?v=(\d+)/) || [, "1"])[1];
  const HEAD = `<link rel="stylesheet" href="/a-livable-future/wb-heat.css?v=${V}">`;
  const exists = u => { const p = u.split("#")[0].replace(/^\//, ""); return !p || fs.existsSync(path.join(ROOT, p, "index.html")) || fs.existsSync(path.join(ROOT, p)) || [T.ESG.slug, T.LAW.slug].includes(p.replace(/\/$/, "")); };
  const link = ([u, t]) => { if (!exists(u)) throw new Error(`esg-workplace: link to a page that does not exist: ${u}`); return `<a href="${esc(u)}">${esc(t)}</a>`; };
  const ext = (u, t) => `<a href="${esc(u)}" target="_blank" rel="noopener">${t}<span class="visually-hidden"> (opens in a new tab)</span></a>`;
  const STATUS = { checked: "Opened and checked", "not confirmed": "Not yet confirmed: could not be checked automatically" };

  function one(P, sections, opts) {
    const all = sections.flatMap(s => s.list), D = documents(all), n = s => D.filter(d => d.status === s).length;
    const src = c => { const d = D.find(x => x.sid === T.via(c)); return d ? `<span class="sol-note">${ext(d.url, esc(`${d.publisher}, ${d.year}`))}</span>` : ""; };
    const section = s => { const sh = T.gate(s.list).shown; return sh.length ? `<section class="br-s" id="${s.id}"><h2>${esc(s.h)}</h2><p class="br-lede">${esc(s.lede)}</p><ul class="br-ex">${sh.map(c => `<li>${esc(c.text)} ${src(c)}</li>`).join("")}</ul></section>` : ""; };
    const shown = sections.filter(s => T.gate(s.list).shown.length);
    const html = `
  <article class="container br wbh">
    <header class="br-head"><p class="eyebrow">${esc(opts.eyebrow)}</p>
      <h1 class="pg-h1">${esc(P.title)}</h1>
      <p class="pg-lede">${esc(P.lede)}</p>
      <div class="cs-note cs-note--limit" role="note"><p class="cs-note__label">${esc(opts.noteLabel)}</p><p>${esc(opts.note)}</p></div>
    </header>
    <nav class="br-s" aria-label="On this page"><ul class="sol-bar">
      <li><a href="#${opts.explainId}">${esc(opts.explainNav)}</a></li>${shown.map(s => `<li><a href="#${s.id}">${esc(s.h)}</a></li>`).join("")}<li><a href="#reading">${esc(opts.readingNav)}</a></li><li><a href="#proposals">Proposals</a></li><li><a href="#sources">Sources</a></li></ul></nav>
    ${opts.explain}
    ${sections.map(section).join("")}
    <section class="br-s" id="reading"><h2>${esc(opts.readingH)}</h2>
      <div class="cs-note cs-note--example"><p class="cs-note__label">Common Shade's reading, not the sources'</p>
      <ul>${opts.reading.map(([t, l]) => `<li>${esc(t)} <span class="sol-note">${l.map(link).join(" · ")}</span></li>`).join("")}</ul></div></section>
    <section class="br-s" id="proposals"><h2>Proposals under discussion</h2>
      <div class="cs-note cs-note--watch"><p class="cs-note__label">${esc(opts.propLabel)}</p><ul>${opts.proposals.map(t => `<li>${esc(t)}</li>`).join("")}</ul></div></section>
    <section class="br-s" id="limits"><h2>Limits</h2><ul>${opts.limits.map(t => `<li>${esc(t)}</li>`).join("")}</ul>
      <p class="sol-note">Read beside this: ${opts.links.map(link).join(" · ")}</p></section>
    <section class="br-s" id="sources"><h2>The sources, checked one by one</h2>
      <p class="br-lede">A source is linked once it opened and the words its lines rest on were found there. ${n("checked")} of ${D.length} are checked so far.</p>
      <ol class="refs__list">${D.map(d => `<li>${d.status === "checked" ? ext(d.url, esc(d.title)) : `<q class="hr-t">${esc(d.title)}</q>`} <span class="sol-note">${esc(d.publisher)} · ${esc(String(d.year))} · ${esc(STATUS[d.status])}</span></li>`).join("")}</ol></section>
  </article>`;
    write(P.slug, page(P.slug, P.title, P.desc, html, HEAD));
    console.log(`  ${P.slug}: ${T.gate(all).shown.length} of ${all.length} lines, ${n("checked")} of ${D.length} sources checked${T.gate(all).held.length ? `; held back until their terms are found: ${T.gate(all).held.map(c => `${c.src[0]}: ${c.terms.join(" + ")}`).join(" | ")}` : ""}`);
    return D;
  }

  const primer = `<section class="br-s" id="plain-english"><h2>ESG in plain English, from first principles</h2>
      <p class="br-lede">Common Shade's explainer: what the words mean and why heat sits awkwardly in them. The checked sources follow below.</p>
      <div class="hub-grid">${T.PRIMER.map(([h, t], i) => `<div class="cs-card"><h3>${i + 1}. ${esc(h)}</h3><p>${esc(t)}</p></div>`).join("")}</div></section>`;
  const kinds = `<section class="br-s" id="kinds"><h2>Four kinds of rule</h2>
      <p class="br-lede">Common Shade's explainer: the words this guide uses for what a rule can do.</p>
      <div class="hub-grid">${T.KINDS.map(([h, t]) => `<div class="cs-card"><h3>${esc(h)}</h3><p>${esc(t)}</p></div>`).join("")}</div>
      <div class="cs-note cs-note--example"><p class="cs-note__label">Heat index or WBGT</p><p>${esc(T.HEAT_INDEX)} <a href="/heat-and-security/">How wet-bulb and WBGT differ</a> · <a href="/wet-bulb-wall/">The wet-bulb wall</a></p></div></section>`;

  const esgDocs = one(T.ESG, T.ESG_SECTIONS, { eyebrow: "Understand · Heat as continuity failure", noteLabel: "Not investment advice", note: T.NOT_INVEST,
    explainId: "plain-english", explainNav: "ESG in plain English", explain: primer, readingNav: "What reporting does not yet see", readingH: "What reporting does not yet see",
    reading: T.ESG_READING, propLabel: "Proposals, not adopted by any regulator", proposals: T.ESG_PROPOSALS, limits: T.ESG_LIMITS, links: T.ESG_LINKS });
  const lawDocs = one(T.LAW, T.LAW_SECTIONS, { eyebrow: "Act · At work", noteLabel: "Not legal advice", note: T.NOT_LEGAL,
    explainId: "kinds", explainNav: "Four kinds of rule", explain: kinds, readingNav: "What the rules do not yet reach", readingH: "What these rules do not yet reach",
    reading: T.LAW_READING, propLabel: "Proposals, not adopted law", proposals: T.LAW_PROPOSALS, limits: T.LAW_LIMITS, links: T.LAW_LINKS });
  fill(ROOT, esc);
  return { esgDocs, lawDocs };
};
module.exports.documents = documents;
module.exports.PRACTICAL = PRACTICAL;
