// Builds /understand/csr/ ("Company giving and heat: what corporate social responsibility can fund", Understand,
// tier 2, beside Corporate ESG) from tools/csr-text.js (checked lines, batch 2026-12-csr-heat) and tools/csr-words.js
// (Common Shade's own words, labelled). It opens with its not-advice note, then the tool "Prepare a CSR proposal for
// heat" (understand/csr/csr-core.js and csr.js; the checked lines passed in as window.CSRDATA), a plain-English primer,
// the rules country by country at equal depth (a line shows only when verify-sources.yml found every term it names),
// what is written about company money and heat, what usually goes wrong (about practice, never a company), Common
// Shade's reading, the open question (Moving now, figures by country, "In short" and the feed come from
// tools/build-page-follow.js), limits, the printable
// checklist and the sources, each linked once it passed. Reuses the World Bank heat pages' stylesheet and the ESG
// tools' small stylesheet. Called by tools/build-pages.js after tools/build-esg-workplace.js.
"use strict";
const fs = require("fs"), path = require("path");
const T = require("./csr-text.js"), W = require("./csr-words.js"), G = require("./source-gate.js");
const { documents, APPLIES_CSS } = require("./build-esg-workplace.js");
// a source staged twice at one address is listed once: find its document by id, then by address
const docOf = (D, sid) => D.find(x => x.sid === sid) || D.find(x => x.url === ((G.get(sid) || {}).url));

const CSS = `${APPLIES_CSS}.sol-note a{display:inline-block;padding-block:3px}.csr-check{list-style:none;padding:0;margin:var(--s-2) 0}.csr-check li{display:flex;gap:10px;align-items:flex-start;padding:6px 0}.csr-check input{width:22px;height:22px;margin-top:2px;flex:none}
.csr-kind{font-weight:700}
.csr-q{margin:var(--s-2) 0}.csr-q dt{font-weight:700;margin-top:var(--s-2)}.csr-q dd{margin:4px 0 0}.csr-nf{color:var(--grey-700)}
.csr-plan .wl-form{display:grid;grid-template-columns:repeat(auto-fit,minmax(min(100%,220px),1fr));gap:var(--s-2)}.csr-plan input{font-size:16px;min-height:44px;width:100%;box-sizing:border-box}
.csr-c .br-ex>li+li,#heat .br-ex>li+li{margin-top:var(--s-3)}.csr-c .br-ex .sol-note a,#heat .br-ex .sol-note a{position:relative}.csr-c .br-ex .sol-note a::after,#heat .br-ex .sol-note a::after{content:"";position:absolute;inset:-4px -4px}
.csr-c>summary{cursor:pointer;min-height:44px;display:flex;align-items:center;gap:8px;font-weight:700;font-size:var(--fs-18);line-height:1.4}
.csr-c{border-top:1px solid var(--line);padding:var(--s-2) 0}
@media print{html.csr-print .wbh>:not(.csr-tool),html.csr-print .csr-tool>:not([data-csr]),html.csr-print .csr-tool form,html.csr-print .wl-acts{display:none!important}
html.csr-print[data-csr-part=note] [data-part]:not([data-print~=note]),html.csr-print[data-csr-part=check] [data-part]:not([data-print~=check]),html.csr-print[data-csr-part=committee] [data-part]:not([data-print~=committee]){display:none!important}
html:not(.csr-print) .csr-printcheck{display:block}}
`;

// the data the tool reads: the shown lines with their tags and source, country by country
function data(D) {
  const countries = {};
  for (const [code, c] of Object.entries(T.COUNTRIES)) {
    const shown = T.gate(c.lines).shown;
    countries[code] = { name: c.name, kind: c.kind, common: T.answers(code).map(a => ({ id: a.id, q: a.q, lines: a.lines.map(l => l.text) })), fit: c.fit || {}, questions: c.questions || [], checklist: c.checklist || [],
      lines: shown.map(l => { const d = docOf(D, T.via(l)); return { text: l.text, a: l.a, i: l.i, src: d && d.status === "checked" ? { url: d.url, label: `${d.publisher}, ${d.year}` } : null }; }) };
  }
  return { countries, note: W.NOT_ADVICE, words: Object.assign({}, W.TOOL, { action: W.ACTION, impl: W.IMPL, questions: W.QUESTIONS, checklist: W.CHECKLIST, note: W.NOTE, common: W.COMMON_W, plan: W.PLAN, pots: W.POTS, committee: W.COMMITTEE, implH: W.IMPL_H }) };
}

module.exports = function build({ page, write, esc, ROOT }) {
  const P = T.PAGE, V = (fs.readFileSync(path.join(ROOT, "index.html"), "utf8").match(/styles\.css\?v=(\d+)/) || [, "1"])[1];
  fs.mkdirSync(path.join(ROOT, P.slug), { recursive: true });
  fs.writeFileSync(path.join(ROOT, P.slug, "csr.css"), CSS);
  const HEAD = `<link rel="stylesheet" href="/a-livable-future/wb-heat.css?v=${V}"><link rel="stylesheet" href="/${P.slug}/csr.css?v=${V}"><script defer src="/${P.slug}/csr-core.js?v=${V}"></script><script defer src="/${P.slug}/csr.js?v=${V}"></script>`;
  const exists = u => { const p = u.split("#")[0].replace(/^\//, ""); return !p || fs.existsSync(path.join(ROOT, p, "index.html")) || fs.existsSync(path.join(ROOT, p)) || p.replace(/\/$/, "") === P.slug; };
  const link = ([u, t]) => { if (!exists(u)) throw new Error(`csr: link to a page that does not exist: ${u}`); return `<a href="${esc(u)}">${esc(t)}</a>`; };
  const ext = (u, t) => `<a href="${esc(u)}" target="_blank" rel="noopener">${t}<span class="visually-hidden"> (opens in a new tab)</span></a>`;
  const STATUS = { checked: "Opened and checked", "not confirmed": "Not yet confirmed: could not be checked automatically" };

  const all = T.ALL(), D = documents(all), n = s => D.filter(d => d.status === s).length;
  const src = c => { const d = docOf(D, T.via(c)); return d ? ` <span class="sol-note">${ext(d.url, esc(`${d.publisher}, ${d.year}`))}</span>` : ""; };
  const ul = list => `<ul class="br-ex">${list.map(c => `<li>${esc(c.text)}${src(c)}</li>`).join("")}</ul>`;

  // the four common questions, answered only from shown lines; otherwise "Not found in the sources read"
  const common = code => `<h3 class="wl-h">${esc(W.COMMON_W.h)}</h3><dl class="csr-q">${T.answers(code).map(a => `<dt>${esc(a.q)}</dt><dd>${a.lines.length ? a.lines.map(l => `${esc(l.text)}${src(l)}`).join("<br>") : `<span class="csr-nf">${esc(W.COMMON_W.none)}</span>`}</dd>`).join("")}</dl><p class="sol-note">${esc(W.COMMON_W.note)}</p>`;
  const country = ([code, c]) => { const sh = T.gate(c.lines).shown;
    return `<details class="csr-c" id="c-${code}"><summary>${esc(c.name)}</summary>
      <p><span class="csr-kind">${esc(c.kind)}</span></p>
      ${sh.length ? ul(sh) : `<p>${esc(W.TOOL.none)}</p>`}
      ${common(code)}
      ${c.reading ? `<div class="cs-note cs-note--example"><p class="cs-note__label">Common Shade's reading, not the sources'</p><p>${esc(c.reading)}</p></div>` : ""}
      <p class="sol-note"><a href="/print/csr-${code}/">Print ${esc(c.name)} on two pages</a></p>
    </details>`; };
  const ev = T.gate(T.EVIDENCE).shown;
  const Q = JSON.parse(fs.readFileSync(path.join(ROOT, "data", "site", "learning.json"), "utf8")).questions.find(x => x.id === T.QUESTION);
  if (!Q) throw new Error(`csr: the open question ${T.QUESTION} is not on the learning agenda (data/site/learning.json)`);
  const DATA = JSON.stringify(data(D)).replace(/</g, "\\u003c");
  const opt = (list, ph) => `<option value="">${esc(ph)}</option>${list.map(([v, t]) => `<option value="${esc(v)}">${esc(t)}</option>`).join("")}`;
  const TL = W.TOOL;

  const html = `
  <article class="container br wbh">
    <header class="br-head"><p class="eyebrow">Understand · Who pays for protection</p>
      <h1 class="pg-h1">${esc(P.title)}</h1>
      <p class="pg-lede">${esc(P.lede)}</p>
      <div class="cs-note cs-note--limit" role="note"><p class="cs-note__label">Not advice</p><p>${esc(W.NOT_ADVICE)}</p></div>
    </header>
    <nav class="br-s" aria-label="On this page"><ul class="sol-bar">
      <li><a href="#${TL.id}">${esc(TL.h)}</a></li><li><a href="#plain-english">CSR in plain English</a></li><li><a href="#countries">Country by country</a></li>${ev.length ? `<li><a href="#heat">Company money and heat</a></li>` : ""}<li><a href="#practice">What tends to go wrong</a></li><li><a href="#reading">Common Shade's reading</a></li><li><a href="#limits">Limits</a></li><li><a href="#checklist">Checklist</a></li><li><a href="#sources">Sources</a></li></ul></nav>
    <section class="br-s wl-tool csr-tool" id="${TL.id}"><h2>${esc(TL.h)}</h2>
      <p class="br-lede">${esc(TL.lede)}</p>
      <p class="sol-note" data-csr-nojs>${esc(TL.nojs)}</p>
      <div data-csr hidden><form class="wl-form" action="#${TL.id}">
        <label>${esc(W.COMMITTEE.role)}<select name="r">${W.COMMITTEE.roles.map(([v, t]) => `<option value="${esc(v)}">${esc(t)}</option>`).join("")}</select></label>
        <label>Country<select name="c">${opt(Object.entries(T.COUNTRIES).map(([k, c]) => [k, c.name]), "Choose a country")}</select></label>
        <label>Heat protection<select name="a">${opt(W.ACTION, "Choose a protection")}</select></label>
        <label>Who would carry it out<select name="i">${opt(W.IMPL, "Choose who")}</select></label>
      </form><div data-csr-out></div></div>
      <script>window.CSRDATA=${DATA};</script></section>
    <section class="br-s" id="plain-english"><h2>CSR in plain English</h2>
      <p class="br-lede">Common Shade's explainer. The checked rules follow, country by country.</p>
      <div class="hub-grid">${W.PRIMER.map(([h, t], i) => `<div class="cs-card"><h3>${i + 1}. ${esc(h)}</h3><p>${esc(t)}</p></div>`).join("")}</div></section>
    <section class="br-s" id="countries"><h2>Country by country</h2>
      <p class="br-lede">The seven covered countries, in alphabetical order and read at the same depth. Each line is in its source's own checked words; open a country to read its rules.</p>
      ${Object.entries(T.COUNTRIES).map(country).join("")}</section>
    ${ev.length ? `<section class="br-s" id="heat"><h2>What is written about company money and heat</h2><p class="br-lede">${esc(T.EVIDENCE_LEDE)}</p>${ul(ev)}</section>` : ""}
    <section class="br-s" id="practice"><h2>What tends to go wrong</h2>
      <p class="br-lede">Common Shade's reading of common practice, about how proposals are written and funded, never about any company.</p>
      <div class="hub-grid">${W.PRACTICE.map(([h, t]) => `<div class="cs-card"><h3>${esc(h)}</h3><p>${esc(t)}</p></div>`).join("")}</div></section>
    <section class="br-s" id="reading"><h2>Where heat could fit</h2>
      <div class="cs-note cs-note--example"><p class="cs-note__label">Common Shade's reading, not the sources'</p>
      <ul>${W.READING.map(([t, l]) => `<li>${esc(t)} <span class="sol-note">${l.map(link).join(" · ")}</span></li>`).join("")}</ul></div></section>
    <section class="br-s" id="open-question"><h2>An open question</h2><p class="br-lede">${esc(Q.q)}</p><p class="sol-note">On the <a href="/evidence-map/#${esc(Q.id)}">learning agenda</a>: ${esc(Q.have)}</p></section>
    <section class="br-s" id="limits"><h2>Limits</h2><ul>${W.LIMITS.map(t => `<li>${esc(t)}</li>`).join("")}</ul>
      <p class="sol-note">Read beside this: ${W.LINKS.map(link).join(" · ")}</p></section>
    <section class="br-s" id="checklist"><h2>${esc(W.CHECKLIST.title)}</h2>
      <p class="br-lede">The same list the tool gives, for any country, to print or copy.</p>
      <ul class="csr-check">${W.CHECKLIST.all.map((t, i) => `<li><input type="checkbox" id="csr-p${i}"> <label for="csr-p${i}">${esc(t)}</label></li>`).join("")}</ul></section>
    <section class="br-s" id="sources"><h2>The sources, checked one by one</h2>
      <p class="br-lede">A source is linked once it opened and the words its lines rest on were found there. ${n("checked")} of ${D.length} are checked so far.</p>
      <ol class="refs__list">${D.map(d => `<li>${d.status === "checked" ? ext(d.url, esc(d.title)) : `<q class="hr-t">${esc(d.title)}</q>`} <span class="sol-note">${esc(d.publisher)} · ${esc(String(d.year))} · ${esc(STATUS[d.status])}</span></li>`).join("")}</ol></section>
  </article>`;
  write(P.slug, page(P.slug, P.title, P.desc, html, HEAD));
  openData(D, ROOT);
  const g = T.gate(all);
  console.log(`  ${P.slug}: ${g.shown.length} of ${all.length} lines, ${n("checked")} of ${D.length} sources checked${g.held.length ? `; held back until their terms are found: ${g.held.map(c => `${c.src[0]}: ${c.terms.join(" + ")}`).join(" | ")}` : ""}`);
  return D;
};
module.exports.data = data;

// open data (Phase 4 of briefs/csr-100x-prompt.md): data/static/csr-rules.json, one row per checked line, with its
// country, source and check, the a and i tags (Common Shade's reading, labelled) and the four common answers. Feeds the
// partner API (/v1/csr-rules, MCP get_csr_rules). No company, no spending figure, no score; under 100 KB.
function openData(D, ROOT) {
  const src = c => { const d = docOf(D, T.via(c)); return d ? { id: d.sid, title: d.title, publisher: d.publisher, year: d.year, url: d.url, check: d.status } : null; };
  const row = c => ({ line: c.text, source: src(c), protections: c.a, implementers: c.i });
  const countries = Object.entries(T.COUNTRIES).map(([code, c]) => ({ code, name: c.name, kind: c.kind,
    url: `${T.SITE}/${T.PAGE.slug}/#c-${code}`, tool: `${T.SITE}/${T.PAGE.slug}/?c=${code}#prepare`,
    lines: T.gate(c.lines).shown.map(row),
    common: T.answers(code).map(a => ({ id: a.id, question: a.q, answer: a.lines.length ? "found" : "not found in the sources read", lines: a.lines.map(l => l.text) })),
    reading: c.reading || null })).sort((a, b) => a.name.localeCompare(b.name));
  const out = { about: `${T.PAGE.title}: the checked lines on corporate social responsibility (CSR) rules in the seven covered countries, as read on ${T.SITE}/${T.PAGE.slug}/.`,
    licence: "CC BY 4.0 (Common Shade's words); sources remain their owners'", page: `${T.SITE}/${T.PAGE.slug}/`, not_advice: W.NOT_ADVICE,
    reading: "protections and implementers are Common Shade's reading of each line's own words; kind and reading are Common Shade's, labelled.",
    not_found: W.COMMON_W.note, protections: W.ACTION.map(([id, label]) => ({ id, label })), implementers: W.IMPL.map(([id, label]) => ({ id, label })),
    countries, evidence: T.gate(T.EVIDENCE).shown.map(row) };
  const s = JSON.stringify(out, null, 1) + "\n";
  if (s.length > 100000) throw new Error(`csr: csr-rules.json is ${s.length} bytes, over 100 KB`);
  fs.mkdirSync(path.join(ROOT, "data/static"), { recursive: true });
  fs.writeFileSync(path.join(ROOT, "data/static/csr-rules.json"), s);
}
module.exports.openData = openData;

// "Company giving rules here" (Phase 3 of briefs/csr-100x-prompt.md): on each covered country's page and on the pages of
// the cities in it, between <!--csr-ctx--> markers before </main>: the country's kind of rule, its first two checked
// lines with their sources, Common Shade's reading (labelled) and links to the rules and to the tool with the country
// chosen. A city's block says the rules are national. Called at the end of tools/build-static.js; safe to rerun.
const CTX = /\n?\s*<!--csr-ctx-->[\s\S]*?<!--\/csr-ctx-->/;
function placeBlock(code, city) {
  const esc = s => String(s == null ? "" : s).replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;").replace(/"/g, "&quot;");
  const c = T.COUNTRIES[code], P = W.PLACE, sh = T.gate(c.lines).shown, G2 = require("./source-gate.js");
  const src = l => { const g = G2.get(T.via(l)); return g && g.url ? ` <span class="src">Source: <a href="${esc(g.url)}" target="_blank" rel="noopener">${esc(`${g.publisher}, ${g.year}`)}<span class="visually-hidden"> (opens in a new tab)</span></a></span>` : ""; };
  const u = `/${T.PAGE.slug}/`;
  return `<section class="container hub" id="company-giving" aria-label="${esc(P.h(c.name))}"><h2 class="hub-h">${esc(P.h(c.name))}</h2>
    <p class="hub-p">${esc(P.lede)}${city ? ` ${esc(P.city(city, c.name))}` : ""}</p>
    <p class="hub-p"><b>${esc(P.kind)}</b> ${esc(c.kind)}</p>
    <ul class="br-ex">${sh.slice(0, 2).map(l => `<li>${esc(l.text)}${src(l)}</li>`).join("")}</ul>
    ${c.reading ? `<p class="hub-p"><b>${esc(P.reading)}</b> ${esc(c.reading)}</p>` : ""}
    <p class="hub-p"><a href="${u}?c=${code}#${W.TOOL.id}">${esc(P.tool(c.name))}</a> · <a href="${u}#c-${code}">${esc(P.rules(c.name))}</a>${sh.length > 2 ? ` (${esc(P.more(sh.length - 2))})` : ""}. ${esc(P.note)}</p></section>`;
}
function context(ROOT) {
  const ins = (file, block) => {
    if (!fs.existsSync(file)) return false;
    let h = fs.readFileSync(file, "utf8").replace(CTX, ""); const at = h.lastIndexOf("</main>"); if (at < 0) return false;
    fs.writeFileSync(file, h.slice(0, at) + `\n  <!--csr-ctx-->${block}<!--/csr-ctx-->\n` + h.slice(at)); return true;
  };
  const regions = require("./open-data/regions.json").countries, byName = {};
  for (const [code, c] of Object.entries(T.COUNTRIES)) byName[c.name] = code;
  const done = { countries: 0, cities: 0 };
  for (const r of regions) { const code = byName[r.name]; if (code && ins(path.join(ROOT, "countries", r.slug, "index.html"), placeBlock(code))) done.countries++; }
  for (const c of JSON.parse(fs.readFileSync(path.join(ROOT, "data", "core", "LIVE_CITIES.json"), "utf8"))) {
    const code = byName[c.country]; if (code && ins(path.join(ROOT, "cities", c.id, "index.html"), placeBlock(code, c.name))) done.cities++;
  }
  console.log(`  company giving rules: ${done.countries} country and ${done.cities} city pages`);
  return done;
}
module.exports.context = context;
module.exports.placeBlock = placeBlock;

// country print sheets (Phase 4): /print/csr-<code>/, two pages each, written by tools/build-print.js. The country's
// checked lines numbered by source, the four common questions, the questions and checklist, the labelled reading and
// the not-advice note. Countries are never set side by side.
function sheets() {
  const esc = s => String(s ?? "").replace(/[&<>"]/g, c => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;" }[c]));
  const D = documents(T.ALL());
  return Object.entries(T.COUNTRIES).sort((a, b) => a[1].name.localeCompare(b[1].name)).map(([code, c]) => {
    const src = [], num = l => { const d = docOf(D, T.via(l)); if (!d || d.status !== "checked") return ""; let i = src.findIndex(x => x.url === d.url); if (i < 0) { src.push({ label: `${d.publisher}, ${d.year}`, url: d.url }); i = src.length - 1; } return ` [${i + 1}]`; };
    const sh = T.gate(c.lines).shown;
    const body = `<h2>The rules, in their checked words</h2><p style="font-size:8.4pt"><b>${esc(c.kind)}</b> (Common Shade's reading)</p>
  <ul class="check">${sh.length ? sh.map(l => `<li>${esc(l.text)}${num(l)}</li>`).join("") : `<li>${esc(W.TOOL.none)}</li>`}</ul>
  <h2>${esc(W.COMMON_W.h)}</h2><table><tbody>${T.answers(code).map(a => `<tr><td><b>${esc(a.q)}</b></td><td>${a.lines.length ? a.lines.map(l => esc(l.text) + num(l)).join("<br>") : `<i>${esc(W.COMMON_W.none)}</i>`}</td></tr>`).join("")}</tbody></table>
  <p style="font-size:7.6pt;color:#5E6570">${esc(W.COMMON_W.note)}</p>
  ${c.reading ? `<div class="box" style="margin-top:6px;break-inside:avoid"><b>Common Shade's reading, not the sources':</b> ${esc(c.reading)}</div>` : ""}
  <h2>Questions to ask before a proposal</h2><ul class="check">${[...W.QUESTIONS.all, ...(c.questions || [])].map(q => `<li>${esc(q)}</li>`).join("")}</ul>
  <h2>${esc(W.CHECKLIST.title)}</h2><ul class="check">${[...W.CHECKLIST.all, ...(c.checklist || [])].map(q => `<li>${esc(q)}</li>`).join("")}</ul>
  <div class="box" style="margin-top:8px;break-inside:avoid">${esc(W.NOT_ADVICE)} No company is named and nothing is scored. Prepare a concept note for ${esc(c.name)}: ${esc(T.SITE.replace(/^https?:\/\//, ""))}/${T.PAGE.slug}/?c=${code}#prepare</div>`;
    return { slug: `csr-${code}`, code, title: `${c.name}: company giving (CSR) and heat`, lede: `What ${c.name === "Philippines" ? "the Philippines'" : c.name + "'s"} CSR rules ask of companies, in checked words, and the questions to settle before a heat proposal reaches a CSR committee.`, body, live: `/${T.PAGE.slug}/#c-${code}`, sources: src };
  });
}
module.exports.sheets = sheets;
