// Builds the three Fund lenses, /fund/public-finance/, /fund/banks-regulators/ and /fund/private-capital/, from
// tools/fund-lenses-text.js: what budgets, supervisors and investors say about extreme heat, line by line in their own
// checked words (batch 2026-12-fund-lenses), a table per page whose rows carry the same gate, Common Shade's labelled
// reading of what each lens does not yet see, labelled proposals, limits, and every document on the owner's lists with
// its kind and its own check (linked only once it passed). Also writes the two source lists as open data in
// /data/static/ (bibliographic fields and check status only), and returns the lenses grid for the Understand hub.
// Reuses the World Bank heat pages' stylesheet and adds a small one of its own (fund/fund-lenses.css). Called by
// tools/build-pages.js.
"use strict";
const fs = require("fs"), path = require("path");
const T = require("./fund-lenses-text.js"), G = require("./source-gate.js");
const LISTS = [["finance-and-banking-sources", "Private capital, central banks, microfinance and financial regulation"], ["public-finance-sources", "Public finance, treasuries and procurement"]];

// every document on the owner's lists, with its kind and its check: "checked" (it opened and its own words were found)
// or "not confirmed" (it could not be checked automatically)
// plus the documents added after those lists (added-sources.json, each naming the list it joins)
function documents(ROOT) {
  return withPrimaries(base(ROOT), primaries(T, d => d.page === "/fund/public-finance/" ? "public-finance-sources" : "finance-and-banking-sources"));
}
function base(ROOT) {
  const dir = path.join(ROOT, "research", "2026-12", "fund-lenses"), added = JSON.parse(fs.readFileSync(path.join(dir, "added-sources.json"), "utf8")).sources;
  return LISTS.flatMap(([f]) => { const j = JSON.parse(fs.readFileSync(path.join(dir, `${f}-as-shared.json`), "utf8")); return (j.sources || j).map(s => Object.assign({ list: f }, s)); }).concat(added)
    .map(s => { const sid = T.id(s.id), g = G.get(sid);
      const status = g && (G.passed(sid) || G.found(sid, (g.expect || []).slice(0, 1))) ? "checked" : "not confirmed";
      const page = s.target_page || "/fund/public-finance/";
      return { id: s.id, sid, title: s.title, institution: s.institution, place: s.country_or_bloc, year: s.year, date: s.date, tier: s.tier, page, list: s.list, url: (g && g.url) || s.url, status }; })
    .sort((a, b) => a.year - b.year || a.institution.localeCompare(b.institution));
}
// the primary texts staged in Phase 2 of briefs/new-pages-100x-prompt.md (ids starting nx-) that a line cites: the
// document itself, read where a line rested on a summary or publication page, listed with its kind and its own check
// (a probe no line rests on is not listed). Shared with the system lenses; listOf names the open data list each joins.
function primaries(Tm, listOf) {
  const ids = [...new Set(Tm.EVERY().flatMap(c => c.src).filter(s => s.startsWith("nx-")))];
  return ids.map(sid => { const g = G.get(sid); if (!g) return null;
    const lines = Tm.EVERY().filter(c => c.src.includes(sid)), page = g.page || `/${Tm.PAGES.find(p => Tm.ALL(p).some(c => c.src.includes(sid))).slug}/`;
    const status = lines.some(c => G.found(sid, c.terms)) ? "checked" : "not confirmed";
    const d = { id: sid, sid, title: g.title, institution: g.publisher, place: "", year: g.year, date: "", tier: g.tier || 1, page, url: g.url, status };
    return Object.assign(d, { list: listOf(d) }); }).filter(Boolean);
}
// a primary text at an address already on the lists is that same document: it is listed once, under its first record,
// checked if either check found its words
function withPrimaries(D, P) {
  const out = D.slice();
  P.forEach(p => { const same = out.find(d => d.url.replace(/\/$/, "") === p.url.replace(/\/$/, ""));
    if (same) { if (p.status === "checked") same.status = "checked"; } else out.push(p); });
  return out.sort((a, b) => a.year - b.year || a.institution.localeCompare(b.institution));
}

const CSS = `.fl-pill{display:inline-block;min-height:32px;max-width:100%;padding:6px 12px;line-height:1.4;overflow-wrap:normal;word-break:normal;border:1px solid var(--line);border-radius:999px;background:#fff;font-size:var(--fs-12);font-weight:700;letter-spacing:var(--label-track);text-transform:uppercase;color:var(--grey-700);text-decoration:none}
.fl-pill:hover,.fl-pill:focus-visible{border-color:var(--line-strong);color:var(--ink)}
.fl-read{margin-top:16px}
.fl-tier{font-size:var(--fs-12);font-weight:700;letter-spacing:var(--label-track);text-transform:uppercase;color:var(--grey-700)}
.fl-table td:last-child{min-width:16rem}
.fl-sibs{margin-top:12px}
@media (max-width:640px){.fl-table thead{position:absolute;width:1px;height:1px;overflow:hidden;clip:rect(0 0 0 0)}.fl-table tr{display:block;padding:10px 0;border-bottom:1px solid var(--line)}.fl-table td{display:block;padding:2px 0;border:0}.fl-table td:last-child{min-width:0}.fl-table td[data-label]::before{content:attr(data-label) ": ";font-size:var(--fs-12);font-weight:700;letter-spacing:var(--label-track);text-transform:uppercase;color:var(--grey-700)}}
`;

// "On this page" (.cs-toc): one native disclosure, opened before first paint where the rail fits (1024px and wider) and
// whenever a reader follows a link into the page; shared by every template that has a contents list
const TOC_JS = `(function(){var d=document.currentScript.previousElementSibling,m=matchMedia("(min-width:1024px)");if(!d||d.tagName!=="DETAILS")return;function f(){d.open=m.matches}f();if(m.addEventListener)m.addEventListener("change",f)})()`;

// one lens page per record in T.PAGES, shared by the Fund lenses and the system lenses in Understand
// (tools/build-system-lenses.js): o.section (the eyebrow's section), o.sibs (label for the sibling lenses), o.data (the
// open data file a page's documents are in)
function lensPages(T, D, o, { page, write, esc, ROOT, HEAD }) {
  const exists = u => { const p = u.split("#")[0].replace(/^\//, ""); return !p || fs.existsSync(path.join(ROOT, p, "index.html")) || fs.existsSync(path.join(ROOT, p)); };
  // the lens pages are written in this same pass, so a link to a sibling (or to the other set of lenses) is allowed before it exists
  const SIBS = [...T.PAGES, ...(o.also || [])].map(p => `/${p.slug}/`);
  const link = ([u, t]) => { if (!SIBS.includes(u.split("#")[0]) && !exists(u)) throw new Error(`lenses: link to a page that does not exist: ${u}`); return `<a href="${esc(u)}">${esc(t)}</a>`; };
  const ext = (u, t) => `<a href="${esc(u)}" target="_blank" rel="noopener">${t}<span class="visually-hidden"> (opens in a new tab)</span></a>`;
  const src = c => { const sid = T.via(c), g = G.get(sid), d = D.find(x => x.sid === sid) || (g && D.find(x => x.url === g.url));
    if (d) return `<span class="sol-note">${ext(d.url, esc(`${d.institution}, ${d.year}`))} · <span class="fl-tier">${esc(T.TIER_SHORT[d.tier])}</span></span>`;
    return g ? `<span class="sol-note">${ext(g.url, esc(`${g.publisher || g.title}, ${g.year || ""}`.replace(/, $/, "")))}</span>` : ""; };
  const STATUS = { checked: "Opened and checked", "not confirmed": "Not yet confirmed: could not be checked automatically" };
  const out = [];
  for (const p of T.PAGES) {
    const rows = T.gate(p.TABLE.rows).shown, secs = p.SECTIONS.filter(s => T.gate(s.list).shown.length);
    const docs = D.filter(d => d.page === `/${p.slug}/`), n = s => docs.filter(d => d.status === s).length;
    const go = s => (s.go || []).length ? `<p class="sol-go">Where Common Shade covers it: ${s.go.map(link).join(" · ")}</p>` : "";
    const section = s => { const sh = T.gate(s.list).shown; return `<section class="br-s" id="${s.id}"><h2>${esc(s.h)}</h2><p class="br-lede">${esc(s.lede)}</p><ul class="br-ex">${sh.map(c => `<li>${esc(c.text)} ${src(c)}</li>`).join("")}</ul>${go(s)}</section>`; };
    const table = rows.length ? `<section class="br-s" id="${p.TABLE.id}"><h2>${esc(p.TABLE.h)}</h2><p class="br-lede">${esc(p.TABLE.lede)}</p>
      <div class="br-tablewrap" role="region" aria-label="${esc(p.TABLE.h)}" tabindex="0"><table class="br-table fl-table"><caption class="visually-hidden">${esc(p.TABLE.h)}</caption>
        <thead><tr>${p.TABLE.cols.map(c => `<th scope="col">${esc(c)}</th>`).join("")}</tr></thead>
        <tbody>${rows.map(r => `<tr>${r.cells.map((c, i) => `<td data-label="${esc(p.TABLE.cols[i])}">${i ? esc(c) : `<b>${esc(c)}</b>`}</td>`).join("")}<td data-label="${esc(p.TABLE.cols[2])}">${esc(r.text)} ${src(r)}</td></tr>`).join("")}</tbody></table></div>${go(p.TABLE)}</section>` : "";
    const sibs = T.PAGES.filter(x => x !== p);
    const nav = [...(rows.length ? [[p.TABLE.id, p.TABLE.h.split(",")[0]]] : []), ...secs.map(s => [s.id, s.h.split(/[,:]/)[0]]), ...(o.extraNav ? o.extraNav(p) : []), ["reading", "What these documents do not yet see"], ["proposals", "Proposals"], ...(p.QUESTIONS ? [["questions", "Open questions"]] : []), ["limits", "Limits"], ["documents", "The documents"]];
    // the editorial template (docs/design-system.md): a subject label, the title, one Newsreader lead, the scope of the
    // documents read, and one route into the argument; what the documents state is linked apart from Common Shade's reading
    const route = [...(o.route ? [o.route(p)] : []), rows.length ? `<b>What the documents state:</b> <a href="#${p.TABLE.id}">${esc(p.TABLE.h.split(",")[0])}</a>. <b>Common Shade's reading, kept apart:</b> <a href="#reading">What these documents do not yet see</a>.` : ""].filter(Boolean);
    const html = `
  <article class="container br wbh cs-ed">
    <header class="br-head cs-open cs-open--ed"><p class="cs-kicker"><a href="/understand/#lenses">${esc(o.section)} <span aria-hidden="true">·</span> Institutional and system lenses</a></p>
      <h1 class="cs-title cs-title--ed">${esc(p.title)}</h1>
      <p class="cs-lead">${esc(p.lede)}</p>
      <div class="cs-open__side">${route.map(r => `<p class="cs-route">${r}</p>`).join("")}</div>
      <p class="cs-src">Read from ${docs.length} documents in their own checked words; ${n("checked")} checked so far. <a href="#documents">The documents, one by one</a></p><!--cs-share-->
    </header>
    <div class="cs-ed__body">
    <details class="cs-toc" id="cs-toc"><summary>On this page</summary><nav aria-label="On this page"><ol class="cs-toc__l">${nav.map(([i, t]) => `<li><a href="#${i}">${esc(t)}</a></li>`).join("")}</ol></nav></details><script>${TOC_JS}</script>
    <div class="cs-ed__col"><!--cs-film-->
    <aside class="cs-note cs-note--limit fl-read" aria-labelledby="read-${p.tag.replace(/\W+/g, "-").toLowerCase()}"><p class="cs-note__label" id="read-${p.tag.replace(/\W+/g, "-").toLowerCase()}">${esc(T.READ.h)}</p>
      <p>${esc(T.READ.body)}</p>
      <ul>${[1, 2, 3].map(k => `<li><span class="fl-tier">${esc(T.TIER_SHORT[k])}</span>: ${esc(T.TIERS[k])}</li>`).join("")}</ul>
      <p><b>Not advice.</b> ${esc(T.READ.advice)}</p></aside>
    ${table}
    ${secs.map(section).join("")}
    ${o.extra ? o.extra(p) : ""}
    <section class="br-s" id="reading"><h2>What these documents do not yet see</h2>
      <div class="cs-note cs-note--example"><p class="cs-note__label">Common Shade's reading, not the documents'</p>
      <ul>${p.READING.map(([t, l]) => `<li>${esc(t)} <span class="sol-note">${l.map(link).join(" · ")}</span></li>`).join("")}</ul></div></section>
    <section class="br-s" id="proposals"><h2>Proposals, not findings</h2><p class="br-lede">Options the documents point to. None is tested here, and none is a recommendation.</p>
      <ul>${p.PROPOSALS.map(t => `<li>${esc(t)}</li>`).join("")}</ul></section>
    ${p.QUESTIONS ? `<section class="br-s" id="questions"><h2>Open questions</h2><p class="br-lede">What the documents read here do not yet measure. Each question is also on the <a href="/evidence-map/#learning">learning agenda</a>, with what could answer it.</p>
      <ul>${p.QUESTIONS.map(q => `<li id="${q.id}">${esc(q.q)} <span class="sol-note">What there is: ${esc(q.have)}</span></li>`).join("")}</ul></section>` : ""}
    <section class="br-s" id="limits"><h2>Limits</h2><ul>${T.LIMITS.map(t => `<li>${esc(t)}</li>`).join("")}</ul>
      <p class="sol-note fl-sibs">${esc(o.sibs)}: ${sibs.map(x => link([`/${x.slug}/`, x.short])).join(" · ")} · Read beside this: ${T.LINKS.map(link).join(" · ")}</p></section>
    <section class="br-s" id="documents"><h2>The documents, checked one by one</h2>
      <p class="br-lede">Every document behind this page, with its kind. A document is linked once it opened and its own words were found there. ${n("checked")} of ${docs.length} are checked so far; the list is also <a href="/data/static/${docs[0] ? docs[0].list : o.data}.json">open data</a>.</p>
      <ol class="refs__list">${docs.map(d => `<li>${d.status === "checked" ? ext(d.url, esc(d.title)) : `<q class="hr-t">${esc(d.title)}</q>`} <span class="sol-note">${esc(d.institution)} · ${d.year} · ${esc(T.TIER_SHORT[d.tier])} · ${esc(STATUS[d.status])}</span></li>`).join("")}</ol></section>
    ${o.next ? o.next(p) : ""}
    </div></div>
  </article>`;
    write(p.slug, page(p.slug, p.title, p.desc, html, HEAD));
    const held = T.heldBack(p);
    console.log(`  /${p.slug}/: ${T.gate(T.ALL(p)).shown.length} of ${T.ALL(p).length} lines, ${n("checked")} of ${docs.length} documents checked${held.length ? `; held back until their terms are found: ${held.join(" | ")}` : ""}`);
    out.push({ slug: p.slug, held, documents: docs });
  }

  return out;
}

module.exports = function build({ page, write, esc, ROOT }) {
  const V = (fs.readFileSync(path.join(ROOT, "index.html"), "utf8").match(/styles\.css\?v=(\d+)/) || [, "1"])[1];
  fs.mkdirSync(path.join(ROOT, "fund"), { recursive: true });
  fs.writeFileSync(path.join(ROOT, "fund", "fund-lenses.css"), CSS);
  const HEAD = `<link rel="stylesheet" href="/a-livable-future/wb-heat.css?v=${V}"><link rel="stylesheet" href="/fund/fund-lenses.css?v=${V}">`;
  const D = documents(ROOT);
  const next = () => `<nav class="cs-next" aria-label="Next"><p class="cs-next__k">Next</p><a class="cs-next__go" href="/opportunities/?view=funding">Open funding calls and tenders</a><a href="/heat-economy/where-costs-land/">Where heat's costs land</a><a href="/paying-when-heat-strikes/">Paying when heat strikes</a></nav>`;
  const out = lensPages(T, D, { section: "Fund", sibs: "The other lenses on money", data: "public-finance-sources", also: require("./system-lenses-text.js").PAGES, next }, { page, write, esc, ROOT, HEAD });

  // the two source lists as open data: bibliographic fields and the check, not the shared summaries (unchecked claims)
  fs.mkdirSync(path.join(ROOT, "data", "static"), { recursive: true });
  for (const [f, name] of LISTS) {
    const rows = D.filter(d => d.list === f).map(d => ({ id: d.id, title: d.title, institution: d.institution, place: d.place, year: d.year, date: d.date, kind: T.TIER_SHORT[d.tier], tier: d.tier, page: `${T.SITE}${d.page}`, url: d.url, check: d.status }));
    const body = { _meta: { name: `Common Shade: ${name} for extreme heat in South and Southeast Asia, documents read`, licence: "CC BY 4.0 for this index; each document remains with its issuing institution", source: `${T.SITE}/sources/#fund-lenses`, check: "checked = the document opened and its own words were found by Common Shade's source check; not confirmed = it could not be checked automatically. A summary of each document is not included: a page line appears only where the document's own words were found.", tiers: T.TIERS, records: rows.length }, sources: rows };
    const txt = JSON.stringify(body, null, 1) + "\n";
    if (Buffer.byteLength(txt) > 100 * 1024) throw new Error(`fund-lenses: data/static/${f}.json is over 100 KB`);
    fs.writeFileSync(path.join(ROOT, "data", "static", `${f}.json`), txt);
  }
  return out;
};

// the lenses grid for the Understand hub page (tools/build-pages.js)
module.exports.lensesHtml = function (esc) {
  const L = T.LENSES;
  return `<h2 class="hub-h" id="${L.id}">${esc(L.h)}</h2><p class="hub-p">${esc(L.lede)}</p>
      <ul class="hub-grid">${L.cards.map(c => `<li><a class="hub-card" href="${c.u}"><b>${esc(c.t)}</b><span>${esc(c.d)}</span>${c.tag ? `<small>In ${esc(c.tag)} <span aria-hidden="true">↗</span></small>` : ""}</a></li>`).join("")}</ul>`;
};
module.exports.documents = documents;
module.exports.lensPages = lensPages;
module.exports.primaries = primaries;
module.exports.withPrimaries = withPrimaries;
module.exports.CSS = CSS;
module.exports.TOC_JS = TOC_JS;
