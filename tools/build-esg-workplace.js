// Builds two linked pages from tools/esg-workplace-text.js (batch 2026-12-esg-workplace):
//   /understand/corporate-esg/  Corporate ESG and supply chains: who counts heat? (Understand, tier 2)
//   /act/workplace-heat-law/    Workplace heat law in Asia: a practical guide (Act, tier 2)
// Each opens with its note (not investment advice; not legal advice, consult qualified local counsel), then Common
// Shade's plain-English explainer, the checked lines (a line shows only when verify-sources.yml found every term it
// names), Common Shade's labelled reading, labelled proposals, limits and the sources, each linked once it passed.
// The law page also carries "What applies to my workplace" (Phase 3 of briefs/new-pages-100x-prompt.md): the checked
// lines with their fit, passed in as window.WLAW, matched in the browser by act/workplace-heat-law/applies-core.js, with
// its own small stylesheet (applies.css, written here); the ESG page carries "Questions to ask about heat" the same way
// (window.ASKDATA, understand/corporate-esg/questions-core.js and questions.js, questions.css). Also fills the pointer on Practical actions (<!--wl:practical--> markers in practical/index.html). Reuses the World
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

// the tools' small stylesheet (written beside each page as applies.css and questions.css): one scale for boxes and type (tools/card-rules.js, tools/type-rules.js); print keeps the result only
const APPLIES_CSS = `.wl-form{display:grid;grid-template-columns:repeat(auto-fill,minmax(min(100%,240px),1fr));gap:var(--s-3);margin:var(--s-3) 0}
.wl-form label{display:flex;flex-direction:column;gap:4px;font-weight:700;font-size:var(--fs-14);line-height:1.4}
.wl-form select{min-height:44px;max-width:100%;font:inherit;font-weight:400;font-size:var(--fs-16);padding:6px 10px;border:1px solid var(--line-strong);border-radius:var(--r-sm);background:#fff;color:var(--ink)}
.wl-res{margin-top:var(--s-3)}
.wl-h{font-family:var(--font-body);font-weight:700;font-size:var(--fs-18);line-height:1.15;text-transform:none;margin:var(--s-4) 0 var(--s-2)}
.wl-other{margin-top:var(--s-4)}.wl-other>summary{cursor:pointer;font-weight:700;min-height:44px;display:flex;align-items:center}
.wl-acts{display:flex;flex-wrap:wrap;gap:var(--s-2);align-items:center;margin-top:var(--s-3)}
.wl-lab{margin-top:var(--s-3)}
.ask-list{padding-left:22px;margin:var(--s-2) 0 var(--s-3)}.ask-list>li+li{margin-top:var(--s-3)}.ask-q{font-weight:700}
@media print{html.wl-print .wbh>:not(.wl-tool),html.wl-print .wl-tool>:not([data-wl]):not([data-ask]),html.wl-print .wl-tool form,html.wl-print .wl-acts{display:none!important}html.wl-print .wl-other{display:block}html.wl-print .wl-other>*{display:block}}
`;

module.exports = function build({ page, write, esc, ROOT }) {
  const V = (fs.readFileSync(path.join(ROOT, "index.html"), "utf8").match(/styles\.css\?v=(\d+)/) || [, "1"])[1];
  const HEAD = `<link rel="stylesheet" href="/a-livable-future/wb-heat.css?v=${V}">`;
  fs.mkdirSync(path.join(ROOT, T.LAW.slug), { recursive: true });
  fs.writeFileSync(path.join(ROOT, T.LAW.slug, "applies.css"), APPLIES_CSS);
  fs.mkdirSync(path.join(ROOT, T.ESG.slug), { recursive: true });
  fs.writeFileSync(path.join(ROOT, T.ESG.slug, "questions.css"), APPLIES_CSS);
  const ESG_HEAD = `${HEAD}<link rel="stylesheet" href="/${T.ESG.slug}/questions.css?v=${V}"><script defer src="/${T.ESG.slug}/questions-core.js?v=${V}"></script><script defer src="/${T.ESG.slug}/questions.js?v=${V}"></script>`;
  const LAW_HEAD = `${HEAD}<link rel="stylesheet" href="/${T.LAW.slug}/applies.css?v=${V}"><script defer src="/${T.LAW.slug}/applies-core.js?v=${V}"></script><script defer src="/${T.LAW.slug}/applies.js?v=${V}"></script>`;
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
      ${opts.tool ? `<li><a href="#${opts.toolId}">${esc(opts.toolH)}</a></li>` : ""}<li><a href="#${opts.explainId}">${esc(opts.explainNav)}</a></li>${shown.map(s => `<li><a href="#${s.id}">${esc(s.h)}</a></li>`).join("")}<li><a href="#reading">${esc(opts.readingNav)}</a></li><li><a href="#proposals">Proposals</a></li><li><a href="#sources">Sources</a></li></ul></nav>
    ${opts.tool ? opts.tool(D, src) : ""}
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
    write(P.slug, page(P.slug, P.title, P.desc, html, opts.head || HEAD));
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

  // "What applies to my workplace": the form, a no-JS note, and the checked lines with their fit and source as data
  const A = T.APPLIES;
  const tool = (D, src) => {
    const shown = T.gate(T.ALL_LAW()).shown, at = new Set(shown.map(c => c.fit.at));
    const lines = shown.map(c => { const d = D.find(x => x.sid === T.via(c)); return { text: c.text, at: c.fit.at, where: c.fit.where, who: c.fit.who, names: c.fit.names,
      src: d && d.status === "checked" ? { url: d.url, label: `${d.publisher}, ${d.year}` } : null }; });
    const countries = Object.fromEntries(Object.entries(A.countries).filter(([k]) => at.has(k)));
    const opt = (list, ph) => `<option value="">${esc(ph)}</option>${list.map(([v, t]) => `<option value="${esc(v)}">${esc(t)}</option>`).join("")}`;
    const data = JSON.stringify({ lines, note: T.NOT_LEGAL, words: Object.assign({}, A, { countries }) }).replace(/</g, "\\u003c");
    return `<section class="br-s wl-tool" id="${A.id}"><h2>${esc(A.h)}</h2>
      <p class="br-lede">${esc(A.lede)}</p>
      <p class="sol-note" data-wl-nojs>${esc(A.nojs)}</p>
      <div data-wl hidden><form class="wl-form" action="#${A.id}">
        <label>Country<select name="c">${opt(Object.entries(countries).sort((a, b) => a[1].replace(/^The /, "").localeCompare(b[1].replace(/^The /, ""))), "Choose a country")}</select></label>
        <label>Where the work happens<select name="where">${opt(A.where, "Choose a place")}</select></label>
        <label>How the work is arranged<select name="who">${opt(A.who, "Choose an arrangement")}</select></label>
      </form><div data-wl-out></div></div>
      <p class="sol-note">A rule on paper and a break that is paid are two questions. Check the second with <a href="/rest-without-losing-income/#a-break-without-losing-pay">Can workers take a safe break without losing pay?</a></p>
      <script>window.WLAW=${data};</script></section>`;
  };

  // "Questions to ask about heat": each question joined to the checked line it rests on (a key, or the primary-text line
  // that replaced it), dropped while that line is held
  const Q = T.ASK;
  const ask = D => {
    const shown = T.gate(T.ALL_ESG()).shown, line = k => shown.find(c => c.key === k || c.over === k);
    const list = Q.list.filter(([, , k]) => line(k)).map(([role, rule, k, text]) => { const c = line(k), d = D.find(x => x.sid === T.via(c));
      return { role, rule, text, basis: { text: c.text, src: d && d.status === "checked" ? { url: d.url, label: `${d.publisher}, ${d.year}` } : null } }; });
    const opt = (list, ph) => `${ph ? `<option value="">${esc(ph)}</option>` : ""}${list.map(([v, t]) => `<option value="${esc(v)}">${esc(t)}</option>`).join("")}`;
    const words = Object.assign({}, Q); delete words.list;
    const data = JSON.stringify({ list, note: T.NOT_INVEST, words }).replace(/</g, "\\u003c");
    return `<section class="br-s wl-tool" id="${Q.id}"><h2>${esc(Q.h)}</h2>
      <p class="br-lede">${esc(Q.lede)}</p>
      <p class="sol-note" data-ask-nojs>${esc(Q.nojs)}</p>
      <div data-ask hidden><form class="wl-form" action="#${Q.id}">
        <label>Who you are<select name="role">${opt(Q.role, "Choose who you are")}</select></label>
        <label>The reporting rule, if you know it<select name="rule">${opt(Q.rule)}</select></label>
      </form><div data-ask-out></div></div>
      <script>window.ASKDATA=${data};</script></section>`;
  };

  const esgDocs = one(T.ESG, T.ESG_SECTIONS, { eyebrow: "Understand · Heat as continuity failure", noteLabel: "Not investment advice", note: T.NOT_INVEST,
    explainId: "plain-english", explainNav: "ESG in plain English", explain: primer, tool: ask, toolId: Q.id, toolH: Q.h, head: ESG_HEAD, readingNav: "What reporting does not yet see", readingH: "What reporting does not yet see",
    reading: T.ESG_READING, propLabel: "Proposals, not adopted by any regulator", proposals: T.ESG_PROPOSALS, limits: T.ESG_LIMITS, links: T.ESG_LINKS });
  const lawDocs = one(T.LAW, T.LAW_SECTIONS, { eyebrow: "Act · At work", noteLabel: "Not legal advice", note: T.NOT_LEGAL,
    explainId: "kinds", explainNav: "Four kinds of rule", explain: kinds, tool, toolId: A.id, toolH: A.h, head: LAW_HEAD, readingNav: "What the rules do not yet reach", readingH: "What these rules do not yet reach",
    reading: T.LAW_READING, propLabel: "Proposals, not adopted law", proposals: T.LAW_PROPOSALS, limits: T.LAW_LIMITS, links: T.LAW_LINKS });
  fill(ROOT, esc);
  return { esgDocs, lawDocs };
};
module.exports.documents = documents;
module.exports.PRACTICAL = PRACTICAL;
module.exports.APPLIES_CSS = APPLIES_CSS;
