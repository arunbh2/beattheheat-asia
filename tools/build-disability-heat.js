// Common Shade: /heat-and-disability/ ("Disability and extreme heat") and its printable check, /heat-and-disability/check/.
// Words: tools/disability-heat-text.js (shared with llms-full.txt). Evidence: research/2026-12/disability-heat/studies.js,
// each line shown only when tools/source-gate.js finds its source passed verify-sources.yml. Called by build-pages.js;
// tools/check-disability.js checks it.
"use strict";
const { SLUG, T, md } = require("./disability-heat-text.js");
const G = require("./source-gate.js");
const { S, REUSED } = require("../research/2026-12/disability-heat/studies.js");
const readable = u => { const m = String(u).match(/(PMC\d+)\/fullTextXML/); return m ? `https://pmc.ncbi.nlm.nih.gov/articles/${m[1]}/` : u; };
const RES = { review: "review", measured: "measured", association: "association", reported: "reported", guidance: "guidance" };
// every evidence line, by pathway, gated
function lines() {
  const by = {};
  S.filter(s => G.passed(s.id)).forEach(s => (by[s.path] = by[s.path] || []).push({ id: s.id, text: s.finding, kind: s.article, result: RES[s.result], transfer: s.transfer, where: s.place, url: readable(s.url), label: s.journal, year: s.year, limits: s.limits }));
  REUSED.filter(([id]) => G.passed(id)).forEach(([id, title, path, note, result]) => { const g = G.get(id);
    (by[path] = by[path] || []).push({ id, text: note, kind: "Study (staged in an earlier batch)", result: RES[result], transfer: /India|Kolkata|Bangladesh/.test(title + " " + note) ? "local" : "comparable", where: "", url: readable(g.url), label: g.publisher, year: g.year, limits: "" }); });
  return by;
}
module.exports = function build({ page, write, esc, hero, V }) {
  const ext = (u, t) => `<a href="${esc(u)}" target="_blank" rel="noopener">${t}<span class="visually-hidden"> (opens in a new tab)</span></a>`;
  const by = lines(), all = Object.values(by).flat();
  const ev = l => `<li class="he-ev"><span class="he-kind">${esc(l.kind)}</span> ${esc(l.text)} <span class="he-meta">(${esc(T.kind[l.result] || l.result)}. <span class="dh-tr">${esc(T.transfer[l.transfer])}</span>${l.limits ? ` Its limit: ${esc(l.limits)}` : ""})</span> <span class="he-src">${ext(l.url, esc(String(l.label).split(";")[0]))}${l.year ? `, ${esc(String(l.year))}` : ""}</span></li>`;
  const evBox = id => (by[id] || []).length ? `<div class="he-evbox"><h4 class="he-h3">What the evidence says</h4><ul class="he-evs">${by[id].map(ev).join("")}</ul></div>` : `<p class="he-meta">No study on this pathway passed the source check in this scan.</p>`;
  const rights = ["dh-crpd-art11", "dh-crpd-art9"].filter(G.passed).map(id => { const s = S.find(x => x.id === id); return `<li class="he-ev"><span class="he-kind">Treaty text</span> ${esc(s.finding)} <span class="he-src">${ext(s.url, esc(s.journal))}</span></li>`; });
  const local = all.filter(l => l.transfer === "local").length;
  const body = `${hero(T.kicker, T.title, T.lede)}
  <div class="container he">
    <nav aria-label="On this page"><ul class="dh-jump">${[["why", "Why this matters"], ["pathways", "Eight pathways"], ["evidence", "How far the evidence travels"], ["roles", "Who can act"], ["check", "Accessibility check"], ["season", "Before a hot season"], ["easy-read", "Easy read"], ["uncertain", "What we do not know"], ["across", "Across Common Shade"]].map(([a, t]) => `<li><a href="#${a}">${t}</a></li>`).join("")}</ul></nav>
    <section class="he-sec" id="why" aria-labelledby="why-h"><h2 class="hub-h" id="why-h">Why this matters</h2>${T.why.map(p => `<p class="hub-p">${esc(p)}</p>`).join("")}
      <p class="hub-p">${esc(T.rights)}</p>${rights.length ? `<ul class="he-evs">${rights.join("")}</ul>` : ""}
      <p class="hub-p">${esc(T.people)}</p><p class="hub-p">${esc(T.outcome)}</p></section>
    <section class="he-sec" id="pathways" aria-labelledby="pw-h"><h2 class="hub-h" id="pw-h">Eight pathways where heat meets barriers</h2>
      <ol class="dh-paths">${T.paths.map(p => `<li class="cs-card dh-path" id="${p.id}"><h3>${esc(p.h)}</h3><p>${esc(p.what)}</p><p class="dh-who"><b>Who meets this barrier:</b> ${esc(p.who)}</p>
        <h4 class="he-h3">Who can change it</h4><ul class="dh-roles">${p.change.map(([r, c]) => `<li><b>${esc(r)}.</b> ${esc(c)}</li>`).join("")}</ul>
        <p class="cs-note cs-note--watch"><span class="cs-note__label">Watch for</span> ${esc(p.watch)}</p>${evBox(p.id)}</li>`).join("")}</ol>
      <p class="he-meta">${esc(T.rolesNote)}</p></section>
    <section class="he-sec" id="evidence" aria-labelledby="ev-h"><h2 class="hub-h" id="ev-h">How far the evidence travels</h2><p class="hub-p">${esc(T.evidenceIntro)}</p>
      <p class="hub-p">${esc(T.thin)} Of the ${all.length} evidence lines on this page, ${local} come from South or Southeast Asia.</p>
      ${by.data ? `<div class="he-evbox"><h3 class="he-h3">Disability as a group, and who gets counted</h3><ul class="he-evs">${by.data.map(ev).join("")}</ul></div>` : ""}
      ${by.plans ? `<div class="he-evbox"><h3 class="he-h3">Plans and programmes</h3><ul class="he-evs">${by.plans.map(ev).join("")}</ul></div>` : ""}</section>
    <section class="he-sec" id="roles" aria-labelledby="ro-h"><h2 class="hub-h" id="ro-h">What people and institutions can do</h2><p class="he-meta">${esc(T.rolesNote)}</p>
      <div class="he-aud">${T.roles.map(([r, c]) => `<article class="cs-card"><h3 class="he-h3">${esc(r)}</h3><p>${esc(c)}</p></article>`).join("")}</div></section>
    <section class="he-sec" id="check" aria-labelledby="ck-h"><h2 class="hub-h" id="ck-h">${esc(T.check.h)}</h2><p class="hub-p">${esc(T.check.lede)}</p>
      ${T.check.groups.map(([g, qs]) => `<h3 class="he-h3">${esc(g)}</h3><ul class="he-list">${qs.map(q => `<li>${esc(q)}</li>`).join("")}</ul>`).join("")}
      <p class="hub-p"><a href="/${SLUG}/check/">Open the printable check</a></p></section>
    <section class="he-sec" id="season" aria-labelledby="se-h"><h2 class="hub-h" id="se-h">${esc(T.sheet.h)}</h2><p class="hub-p">${esc(T.sheet.lede)}</p><ul class="he-list">${T.sheet.qs.map(q => `<li>${esc(q)}</li>`).join("")}</ul></section>
    <section class="he-sec" id="easy-read" aria-labelledby="ez-h"><h2 class="hub-h" id="ez-h">${esc(T.easy.h)}</h2><ul class="he-list dh-easy">${T.easy.lines.map(l => `<li>${esc(l)}</li>`).join("")}</ul></section>
    <section class="he-gaps" id="uncertain" aria-labelledby="un-h"><h2 class="hub-h" id="un-h">What we know, and what we do not</h2><dl>
      <div><dt>What we know</dt><dd><ul>${T.gaps.know.map(x => `<li>${esc(x)}</li>`).join("")}</ul></dd></div>
      <div><dt>What has been tested</dt><dd><ul>${T.gaps.tested.map(x => `<li>${esc(x)}</li>`).join("")}</ul></dd></div>
      <div><dt>What remains uncertain</dt><dd><ul>${T.gaps.unsure.map(x => `<li>${esc(x)}</li>`).join("")}</ul></dd></div>
      <div><dt>What a useful next study would ask</dt><dd>${esc(T.gaps.next)}</dd></div>
      <div><dt>What needs measuring</dt><dd>${esc(T.gaps.measure)}</dd></div></dl></section>
    <section class="he-sec" id="across" aria-labelledby="ac-h"><h2 class="hub-h" id="ac-h">Across Common Shade</h2><ul class="he-qs">${T.across.map(([u, t, d]) => `<li><a href="${u}"><b>${esc(t)}</b><span>${esc(d)}</span></a></li>`).join("")}</ul></section>
    <section class="he-sec" id="review" aria-labelledby="rv-h"><h2 class="hub-h" id="rv-h">Review and method</h2><p class="hub-p">${esc(T.review)} <a href="/join/">Join or send a correction</a>.</p><p class="he-meta">${esc(T.method)} Last substantive review: 30 November 2026.</p></section>
  </div>`;
  const css = `\n  <link rel="stylesheet" href="/health-equity/he.css?v=${V}"><link rel="stylesheet" href="/${SLUG}/dh.css?v=${V}">`;
  write(SLUG, page(SLUG, `${T.title}: pathways, evidence and what can change`, T.desc, body, css));
  // the printable check: A4, citations kept
  const cite = ["dh-evac-review", "dh-deaf-israel", "dh-iran-mobility", "dh-crpd-art9"].filter(G.passed).map(id => { const s = S.find(x => x.id === id); return `${esc(s.by)}, ${esc(s.journal)}, ${s.year}: ${esc(readable(s.url))}`; });
  const chk = `<section class="container dh-check" aria-labelledby="ck1">
    <p class="no-print"><a href="/${SLUG}/#check">Back to Disability and extreme heat</a> · <button type="button" class="btn" onclick="window.print()">Print this check</button></p>
    <h1 id="ck1">${esc(T.check.h)}</h1><p>${esc(T.check.lede)}</p>
    <p>Place checked: ______________________ &nbsp; Date: __________ &nbsp; Checked with: ______________________</p>
    ${T.check.groups.map(([g, qs]) => `<section><h2>${esc(g)}</h2><ul class="dh-boxes">${qs.map(q => `<li><span class="dh-box" aria-hidden="true"></span><span>${esc(q)} <span class="visually-hidden">(yes, no or not sure)</span></span></li>`).join("")}</ul></section>`).join("")}
    <section><h2>Barriers found, and who will fix them</h2><p>______________________________________________________________</p><p>______________________________________________________________</p></section>
    <p class="dh-note">From Common Shade, ${esc("beattheheat.asia/" + SLUG + "/")}. Questions drawn from the barriers these sources describe: ${cite.join("; ")}. No score; passing certifies nothing. Free to use under CC BY 4.0.</p>
  </section>`;
  write(`${SLUG}/check`, page(`${SLUG}/check`, "Accessibility check for cooling places and warnings", "A printable check of cooling places and heat warnings for disabled people: getting there, getting in, knowing about it, and who decided. No score.", chk, css));
  console.log(`disability and heat: 2 pages, ${all.length} evidence lines shown (${local} from South or Southeast Asia), ${S.length - S.filter(s => G.passed(s.id)).length} staged sources not passed`);
};
module.exports.md = SITE => md(SITE, Object.fromEntries(Object.entries(lines()).map(([k, v]) => [k, v.map(l => `${l.text} (${T.kind[l.result] || l.result}; ${T.transfer[l.transfer]}; ${l.url})`)])));
module.exports.lines = lines;
