// Builds /heat-and-security/ ("Heat and security: what defence documents see, and what they miss") from
// tools/heat-security-text.js: what defence and intelligence documents say about extreme heat, line by line in their
// own checked words (batch 2026-12-heat-security), Common Shade's labelled reading of what they do not yet see about
// ordinary people, limits, and every document on the owner's list with its own check (linked only once it passed).
// Reuses the World Bank heat pages' stylesheet (tools/build-wb-heat.js). Called by tools/build-pages.js.
"use strict";
const fs = require("fs"), path = require("path");
const T = require("./heat-security-text.js"), G = require("./source-gate.js");

// every document on the owner's list, with its check: "checked" (it opened and its own words were found) or
// "not confirmed" (it could not be checked automatically)
function documents(ROOT) {
  const list = JSON.parse(fs.readFileSync(path.join(ROOT, "research", "2026-12", "heat-security", "sources-as-shared.json"), "utf8")).sources;
  return list.map(s => { const sid = T.id(s.id), g = G.get(sid);
    // checked: every term found, or at least the run of its title the stage script put first (the document is as cited)
    const status = g && (G.passed(sid) || G.found(sid, (g.expect || []).slice(0, 1))) ? "checked" : "not confirmed";
    return { id: s.id, sid, title: s.title, agency: T.agency(s.agency), year: s.year, url: (g && g.url) || s.url, status }; })
    .sort((a, b) => a.year - b.year || a.agency.localeCompare(b.agency));
}

module.exports = function build({ page, write, esc, ROOT }) {
  const V = (fs.readFileSync(path.join(ROOT, "index.html"), "utf8").match(/styles\.css\?v=(\d+)/) || [, "1"])[1];
  const HEAD = `<link rel="stylesheet" href="/a-livable-future/wb-heat.css?v=${V}">`;
  const exists = u => { const p = u.split("#")[0].replace(/^\//, ""); return !p || fs.existsSync(path.join(ROOT, p, "index.html")) || fs.existsSync(path.join(ROOT, p)); };
  const link = ([u, t]) => { if (!exists(u)) throw new Error(`heat-security: link to a page that does not exist: ${u}`); return `<a href="${esc(u)}">${esc(t)}</a>`; };
  const ext = (u, t) => `<a href="${esc(u)}" target="_blank" rel="noopener">${t}<span class="visually-hidden"> (opens in a new tab)</span></a>`;
  const held = T.heldBack(), D = documents(ROOT), n = s => D.filter(d => d.status === s).length;
  const src = c => { const d = D.find(x => x.sid === T.via(c)); const g = G.get(T.via(c)); return d ? `<span class="sol-note">${ext(d.url, esc(`${d.agency}, ${d.year}`))}</span>` : g ? `<span class="sol-note">${ext(g.url, esc(g.title || "Source"))}</span>` : ""; };
  const section = s => { const sh = T.gate(s.list).shown; return sh.length ? `<section class="br-s" id="${s.id}"><h2>${esc(s.h)}</h2><p class="br-lede">${esc(s.lede)}</p><ul class="br-ex">${sh.map(c => `<li>${esc(c.text)} ${src(c)}</li>`).join("")}</ul></section>` : ""; };
  const shown = T.SECTIONS.filter(s => T.gate(s.list).shown.length);
  const STATUS = { checked: "Opened and checked", "not confirmed": "Not yet confirmed: could not be checked automatically" };

  const html = `
  <article class="container br wbh">
    <header class="br-head"><p class="eyebrow">Understand · Heat as continuity failure</p>
      <h1 class="pg-h1">${esc(T.PAGE.title)}</h1>
      <p class="pg-lede">${esc(T.PAGE.lede)}</p>
    </header>
    <nav class="br-s" aria-label="On this page"><ul class="sol-bar">
      ${shown.map(s => `<li><a href="#${s.id}">${esc(s.h.split(",")[0])}</a></li>`).join("")}<li><a href="#reading">What they do not yet see</a></li><li><a href="#limits">Limits</a></li><li><a href="#documents">The documents</a></li></ul></nav>
    ${T.SECTIONS.map(section).join("")}
    <section class="br-s" id="reading"><h2>What these documents do not yet see</h2>
      <div class="cs-note cs-note--example"><p class="cs-note__label">Common Shade's reading, not the documents'</p>
      <ul>${T.READING.map(([t, l]) => `<li>${esc(t)} <span class="sol-note">${l.map(link).join(" · ")}</span></li>`).join("")}</ul></div>
      <div class="cs-note cs-note--limit"><p class="cs-note__label">Whose framing</p><p>${esc(T.FRAME)}</p></div></section>
    <section class="br-s" id="limits"><h2>Limits</h2><ul>${T.LIMITS.map(t => `<li>${esc(t)}</li>`).join("")}</ul>
      <p class="sol-note">Read beside this: ${T.LINKS.map(link).join(" · ")}</p></section>
    <section class="br-s" id="documents"><h2>The documents, checked one by one</h2>
      <p class="br-lede">Government, multilateral and independent documents on heat and security, from 2020 on. A document is linked once it opened and its own words were found there. ${n("checked")} of ${D.length} are checked so far.</p>
      <ol class="refs__list">${D.map(d => `<li>${d.status === "checked" ? ext(d.url, esc(d.title)) : `<q class="hr-t">${esc(d.title)}</q>`} <span class="sol-note">${esc(d.agency)} · ${d.year} · ${esc(STATUS[d.status])}</span></li>`).join("")}</ol></section>
  </article>`;
  write(T.PAGE.slug, page(T.PAGE.slug, T.PAGE.title, T.PAGE.desc, html, HEAD));
  console.log(`  ${T.PAGE.slug}: ${T.gate(T.ALL()).shown.length} of ${T.ALL().length} lines, ${n("checked")} of ${D.length} documents checked${held.length ? `; held back until their terms are found: ${held.join(" | ")}` : ""}`);
  return { held, documents: D };
};
module.exports.documents = documents;
