// Common Shade: Phase 4 of briefs/new-pages-100x-prompt.md on the fourteen newest pages and on city and country pages,
// with the words in tools/page-follow-text.js.
//   pages(): on each of the fourteen pages, before "Limits" and between <!--pf--> markers, "In numbers, for your country"
//     (figures from data/live, one country at a time, kept in the address by lens-tool/numbers.js; without JavaScript
//     every country is listed), "Moving now" (Signals records under the page's topics) and "Open questions" (also on the
//     learning agenda); and an Atom feed of the page's changes from data/site/growth.json, linked from the head.
//     Called by tools/build-pages.js after build-lens-tools.js.
//   context(): "Read on the newest pages" on every city and country page (between <!--rn-ctx--> markers, before
//     </main>): the checked lines of the fourteen pages that name the place. Akola, Nanded and Jalgaon list every page
//     with what it says, or does not yet say, about the city, its region and its state. Called at the end of
//     tools/build-static.js. Both are safe to rerun.
"use strict";
const ORIGIN = require("./site-origin.js");
const fs = require("fs"), path = require("path");
const T = require("./page-follow-text.js"), LT = require("./build-lens-tools.js"), G = require("./source-gate.js");
const ROOT = path.join(__dirname, "..");
const esc = s => String(s == null ? "" : s).replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;").replace(/"/g, "&quot;");
const xml = esc;
// a source and a "more" link sit inside a short sentence ("Source: ...", "On the page: ..."), so they read, and tap, as
// links in text on city pages too, which carry only a small inline stylesheet
const ext = s => s ? ` <span class="src">${esc(T.READ.source)} <a href="${esc(s.url)}" target="_blank" rel="noopener">${esc(s.label)}<span class="visually-hidden"> (opens in a new tab)</span></a></span>` : "";

// every shown line of a page, with its checked source (the lens and report pages through build-lens-tools.js's pool)
function lines(slug) {
  if (slug === "understand/csr") { const C = require("./csr-text.js"); return C.gate(C.ALL()).shown.map(c => ({ text: c.text, src: src(c) })); }
  if (slug === "understand/corporate-esg" || slug === "act/workplace-heat-law") {
    const E = require("./esg-workplace-text.js"), all = slug === "act/workplace-heat-law" ? E.ALL_LAW() : E.ALL_ESG(), shown = new Set(E.gate(all).shown);
    return all.filter(c => shown.has(c)).map(c => ({ text: c.text, src: src(c) }));
  }
  // the loan tool reads both money pages at once; here each page keeps its own lines
  const F = require("./fund-lenses-text.js"), own = { "fund/banks-regulators": F.BR, "fund/private-capital": F.PC }[slug];
  const P = own ? (() => { const all = F.ALL(own), sh = new Set(F.gate(all).shown); return all.map(c => ({ c, text: c.cells ? `${c.cells.join(", ")}: ${c.text}` : c.text, shown: sh.has(c) })); })() : LT.pool(slug), seen = new Set();
  return P.filter(l => l.shown && !seen.has(l.text) && seen.add(l.text)).map(l => ({ text: l.text, src: src(l.c) }));
}
function src(c) { const sid = [].concat(c.src).find(s => G.found(s, c.terms)); const g = sid && G.get(sid); return g && g.url ? { url: g.url, label: `${g.publisher || g.title}${g.year ? `, ${g.year}` : ""}` } : null; }
const words = list => new RegExp(`(^|[^\\p{L}])(${list.map(w => w.replace(/[.*+?^${}()|[\]\\]/g, "\\$&")).join("|")})(?![\\p{L}])`, "u");

// ---------- the fourteen pages ----------
function feedOf(p, growth) {
  const mine = growth.filter(e => (e.pages || []).some(([u]) => u === `/${p.slug}/`)).sort((a, b) => b.added.localeCompare(a.added));
  const self = `${T.SITE}/${p.slug}/feed.xml`;
  return `<?xml version="1.0" encoding="UTF-8"?>\n<feed xmlns="http://www.w3.org/2005/Atom">\n  <title>${xml(T.FEED.title(p.short))}</title>\n  <subtitle>${xml(T.FEED.subtitle)}</subtitle>\n  <link href="${self}" rel="self" type="application/atom+xml"/>\n  <link href="${T.SITE}/${p.slug}/" rel="alternate" type="text/html"/>\n  <id>${ORIGIN.ID}/${p.slug}/</id>\n  <updated>${mine.length ? mine[0].added : "2026-12-06"}T00:00:00Z</updated>\n  <rights>CC BY 4.0</rights>\n${mine.map(e => `  <entry>\n    <title>${xml(e.title)}</title>\n    <link href="${T.SITE}/growing/#${xml(e.id)}" rel="alternate" type="text/html"/>\n    <id>${ORIGIN.ID}/growing/#${xml(e.id)}</id>\n    <updated>${e.added}T00:00:00Z</updated>\n    <summary>${xml(e.why)}</summary>\n  </entry>`).join("\n")}\n</feed>\n`;
}
// the figures for one page: per country, each with its value, year, source and what it is not
function numbers(slug, regions, live) {
  const N = T.NUMBERS, keys = N.byPage[slug] || [];
  return regions.countries.slice().sort((a, b) => a.name.localeCompare(b.name)).map(c => ({ slug: c.slug, name: c.name, figs: keys.map(k => {
    const F = T.FIG[k], D = live[F.feed], ind = D && D.indicators.find(i => i.code === F.series || (F.feed === "ilostat-informal"));
    const r = D && D.data.find(x => x.iso3 === c.iso3 && x.series === F.series);
    const label = F.feed === "ilostat-informal" ? "Informal employment, share of all employment" : ind ? ind.label : k;
    const unit = F.feed === "ilostat-informal" ? "%" : ind ? ind.unit : "";
    const value = r ? `${Math.round(r.value * 10) / 10}${/%/.test(unit) ? "%" : ` ${unit}`}` : null;
    return { k, label, value, year: r ? r.year : null, feed: F.feed, source: D ? D._meta.source || D._meta.title : F.feed, stale: D && D._meta.stale ? String(D._meta.fetched_at || "").slice(0, 10) : null, not: F.not };
  }) }));
}
function numbersHtml(slug, rows) {
  const N = T.NUMBERS;
  const fig = f => `<li><b>${esc(f.label)}:</b> ${f.value ? `${esc(f.value)} (${esc(f.year)})` : esc(N.missing)} <span class="sol-note">${esc(f.source.split(",")[0])}. ${esc(f.not)}${f.stale ? ` ${esc(N.stale(f.stale))}` : ""}</span></li>`;
  return `<section class="br-s" id="${N.id}"><h2>${esc(N.h)}</h2><p class="br-lede">${esc(N.lede)}</p>
      <p class="sol-note" data-num-nojs>${esc(N.nojs)}</p>
      <form class="wl-form" data-num hidden action="#${N.id}"><label>${esc(N.label)}<select name="country"><option value="">${esc(N.ph)}</option>${rows.map(c => `<option value="${esc(c.slug)}">${esc(c.name)}</option>`).join("")}</select></label></form>
      <p data-num-empty hidden>${esc(N.empty)}</p>
      ${rows.map(c => `<div class="cs-card pf-num" data-country="${esc(c.slug)}"><h3 class="wbh-h3">${esc(c.name)}</h3><ul>${c.figs.map(fig).join("")}</ul></div>`).join("\n      ")}
      <p class="sol-note"><a href="/sources/open-data/">${esc(N.more)}</a> · <a href="/countries/">Country snapshots</a></p></section>`;
}
function movingHtml(p) {
  const SC = require("./signals-context.js"), ST = require("./signals-text.js"), M = T.MOVING;
  const ids = new Set(), rows = [];
  p.topics.forEach(t => SC.topicRows(t).forEach(r => { if (!ids.has(r.s.id)) { ids.add(r.s.id); rows.push(r); } }));
  const names = p.topics.map(t => ST.TOPICS[t]).join(" and ");
  const parts = p.topics.map(t => SC.topicList(esc, t, 3)).filter(x => x.n);
  return { n: rows.length, html: `<section class="br-s" id="${M.id}"><h2>${esc(M.h)}</h2><p class="br-lede">${esc(M.lede(names))}</p>
      ${parts.length ? parts.map(x => x.html).join("") : `<p>${esc(M.none)}</p>`}
      <p>${p.topics.map(t => `<a href="/signals/?topic=${esc(t)}">${esc(ST.TOPICS[t])} on Signals</a>`).join(" · ")}</p></section>` };
}
function questionsHtml(q) {
  const Q = T.QUESTIONS;
  return `<section class="br-s" id="${Q.id}"><h2>${esc(Q.h)}</h2><p class="br-lede">${esc(Q.lede)}</p>
      <ul><li id="${esc(q.id)}">${esc(q.q)} <span class="sol-note">${esc(Q.have)}: ${esc(q.have)} · <a href="/evidence-map/#${esc(q.id)}">${esc(Q.link)}</a></span></li></ul></section>`;
}

// "In short" at the page's opening (Phase 5): the fifty-word reading from SHORT, copyable for a chat, with a link to
// open it in WhatsApp (nothing is posted for the reader) and to the page's two-page printed sheet
function shortHtml(p) {
  const S = T.IN_SHORT, text = T.SHORT[p.slug], url = `${T.SITE}/${p.slug}/`;
  if (!text) throw new Error(`page follow: /${p.slug}/ has no "In short" text in SHORT (tools/page-follow-text.js)`);
  return `<aside class="cs-note pf-short" id="in-short" aria-label="${esc(S.label)}"><p class="cs-note__label">${esc(S.label)}</p><p data-pf-text>${esc(text)}</p>
      <div class="wl-acts" data-pf-copy="${esc(S.chat(text, url))}" data-label="${esc(S.copy)}" data-ok="${esc(S.copied)}" data-no="${esc(S.failed)}"><a class="btn btn--ghost" href="https://wa.me/?text=${encodeURIComponent(S.chat(text, url))}" target="_blank" rel="noopener">${esc(S.open)}<span class="visually-hidden"> (opens in a new tab)</span></a><a class="btn btn--ghost" href="/print/${sheetSlug(p.slug)}/">${esc(S.print)}</a></div>
      <p class="sol-note" data-pf-said role="status" aria-live="polite"></p></aside>`;
}
const sheetSlug = slug => slug.split("/").pop();
const SHORTB = /<!--pfs-->[\s\S]*?<!--\/pfs-->\s*/g;
const BLOCK = /<!--pf-->[\s\S]*?<!--\/pf-->\s*/g, HEAD = /<!--pfh-->[\s\S]*?<!--\/pfh-->/g, NAVL = /<!--pfl-->[\s\S]*?<!--\/pfl-->/g;
function pages({ V } = {}) {
  V = V || (fs.readFileSync(path.join(ROOT, "index.html"), "utf8").match(/styles\.css\?v=(\d+)/) || [, "1"])[1];
  const regions = require("./open-data/regions.json"), live = {};
  for (const f of ["ilostat-informal", "worldbank", "who-gho"]) { const p = path.join(ROOT, "data", "live", `${f}.json`); live[f] = fs.existsSync(p) ? JSON.parse(fs.readFileSync(p, "utf8")) : null; }
  const growth = JSON.parse(fs.readFileSync(path.join(ROOT, "data", "site", "growth.json"), "utf8")).entries;
  const learning = JSON.parse(fs.readFileSync(path.join(ROOT, "data", "site", "learning.json"), "utf8")).questions;
  const out = [];
  for (const p of T.PAGES) {
    const file = path.join(ROOT, p.slug, "index.html");
    if (!fs.existsSync(file)) throw new Error(`page follow: /${p.slug}/ is not written yet`);
    let h = fs.readFileSync(file, "utf8").replace(BLOCK, "").replace(HEAD, "").replace(NAVL, "").replace(SHORTB, "");
    const h1m = h.match(/<h1 class="(?:pg-h1|cs-title[^"]*)">/), h1 = h1m ? h1m.index : -1, hEnd = h1 > 0 ? h.indexOf("</header>", h1) : -1;
    if (hEnd < 0) throw new Error(`page follow: /${p.slug}/ has no page header to hold "In short"`);
    h = h.slice(0, hEnd) + `<!--pfs-->${shortHtml(p)}<!--/pfs-->\n    ` + h.slice(hEnd);
    const rows = numbers(p.slug, regions, live), parts = [numbersHtml(p.slug, rows)], nav = [[T.NUMBERS.id, T.NUMBERS.h]];
    let moving = null;
    if (!(p.has || {}).moving) { moving = movingHtml(p); parts.push(moving.html); nav.push([T.MOVING.id, T.MOVING.h]); }
    const q = T.NEW_QUESTIONS[p.slug];
    if (q) {
      if (!learning.some(x => x.id === q.id)) throw new Error(`page follow: the open question ${q.id} for /${p.slug}/ is not on the learning agenda (data/site/learning.json)`);
      parts.push(questionsHtml(q)); nav.push([T.QUESTIONS.id, T.QUESTIONS.h]);
    }
    const at = h.indexOf('<section class="br-s" id="limits"');
    if (at < 0) throw new Error(`page follow: /${p.slug}/ has no Limits section to stand before`);
    h = h.slice(0, at) + `<!--pf-->${parts.join("\n    ")}<!--/pf-->\n    ` + h.slice(at);
    const navAt = h.indexOf('aria-label="On this page"'), li = navAt > 0 ? h.indexOf('<li><a href="#limits">', navAt) : -1;
    if (li > 0) h = h.slice(0, li) + `<!--pfl-->${nav.map(([i, t]) => `<li><a href="#${i}">${esc(t)}</a></li>`).join("")}<!--/pfl-->` + h.slice(li);
    h = h.replace("</head>", `<!--pfh--><link rel="alternate" type="application/atom+xml" title="${esc(T.FEED.title(p.short))}" href="/${p.slug}/feed.xml"><script src="/lens-tool/numbers.js?v=${V}" defer></script><!--/pfh--></head>`);
    fs.writeFileSync(file, h);
    fs.writeFileSync(path.join(ROOT, p.slug, "feed.xml"), feedOf(p, growth));
    out.push({ slug: p.slug, countries: rows.length, moving: moving ? moving.n : null, question: q ? q.id : null });
  }
  console.log(`  page follow: figures, Moving now, open questions and a feed on ${out.length} pages`);
  return out;
}

// ---------- "Read on the newest pages" on city and country pages ----------
function placeBlock(place, terms, all, opts = {}) {
  const R = T.READ, re = words(terms), n = T.PLACE.length;
  const hits = T.PLACE.map(p => ({ p, ls: all[p.slug].filter(l => re.test(l.text)) }));
  const named = hits.filter(x => x.ls.length);
  const item = ({ p, ls }) => `<li><a href="/${p.slug}/"><b>${esc(p.short)}</b></a>${ls.length ? `<ul class="br-ex">${ls.slice(0, 2).map(l => `<li>${esc(l.text)}${ext(l.src)}</li>`).join("")}</ul>${ls.length > 2 ? `<p class="src">${esc(R.moreLead)} <a href="/${p.slug}/">${esc(R.more(ls.length - 2))}</a></p>` : ""}` : ` <span class="sol-note">${esc(R.none(opts.noneOf || place))}</span>`}</li>`;
  // the pages that do not name the place are listed once, together, so the same sentence is not repeated page by page
  const rest = opts.every ? hits.filter(x => !x.ls.length) : [];
  const restHtml = rest.length ? `<p class="hub-p">${esc(R.noneAll(opts.noneOf || place))} ${rest.map(({ p }) => `<a href="/${p.slug}/">${esc(p.short)}</a>`).join(" · ")}</p>` : "";
  return { k: named.length, html: `<section class="container hub" aria-label="${esc(R.h)}" id="newest-pages"><h2 class="hub-h">${esc(R.h)}</h2><p class="hub-p">${esc(R.lede(R.count(named.length, n, place)))}${opts.every ? ` ${esc(R.region)} ${esc(R.regionNote)}` : ""}</p>${named.length ? `<ul class="he-list">${named.map(item).join("")}</ul>` : ""}${restHtml}</section>` };
}
function context() {
  const all = {}; T.PLACE.forEach(p => { all[p.slug] = lines(p.slug); });
  const ins = (file, block) => {
    if (!fs.existsSync(file)) return false;
    let h = fs.readFileSync(file, "utf8").replace(/\n?\s*<!--rn-ctx-->[\s\S]*?<!--\/rn-ctx-->/, ""); const at = h.lastIndexOf("</main>"); if (at < 0) return false;
    fs.writeFileSync(file, h.slice(0, at) + `\n  <!--rn-ctx-->${block}<!--/rn-ctx-->\n` + h.slice(at)); return true;
  };
  const CN = require("./city-names.js"), cities = JSON.parse(fs.readFileSync(path.join(ROOT, "data", "core", "LIVE_CITIES.json"), "utf8"));
  const done = { cities: 0, countries: 0 }, report = [];
  for (const c of cities) {
    const extra = T.REGIONS[c.id] || [], terms = [...CN.names(c), ...extra];
    const b = placeBlock(c.name, terms, all, extra.length ? { every: true, noneOf: [c.name, ...extra].join(", ").replace(/, ([^,]*)$/, " or $1") } : {});
    if (ins(path.join(ROOT, "cities", c.id, "index.html"), b.html)) { done.cities++; if (extra.length) report.push(`${c.name} ${b.k}`); }
  }
  for (const c of require("./open-data/regions.json").countries) {
    const b = placeBlock(c.name, [c.name, ...(T.DEMONYM[c.name] || [])], all);
    if (ins(path.join(ROOT, "countries", c.slug, "index.html"), b.html)) { done.countries++; report.push(`${c.name} ${b.k}`); }
  }
  console.log(`  read on the newest pages: ${done.cities} city and ${done.countries} country pages (pages naming the place: ${report.join(", ")})`);
  return done;
}

// as text for llms-full.txt: what each place is named in, from the same lines
function md(site = T.SITE) {
  const all = {}; T.PLACE.forEach(p => { all[p.slug] = lines(p.slug); });
  const out = [`## The newest pages, ${T.IN_SHORT.label.toLowerCase()}`, "", "The fifty-word reading at the opening of each page, also on its two-page printed sheet.", "",
    ...T.PAGES.map(p => `- ${p.short} (${site}/${p.slug}/, printed sheet ${site}/print/${sheetSlug(p.slug)}/): ${T.SHORT[p.slug]}`), "",
    `## ${T.READ.h}, by country`, "", "Which of the newest pages name each country in their checked lines (page addresses below; the lines are on each page)."];
  for (const c of require("./open-data/regions.json").countries) {
    const re = words([c.name, ...(T.DEMONYM[c.name] || [])]), named = T.PLACE.filter(p => all[p.slug].some(l => re.test(l.text)));
    out.push(`- ${c.name}: ${named.length ? named.map(p => `${p.short} (${site}/${p.slug}/)`).join("; ") : "not named yet on these pages"}`);
  }
  return out.join("\n");
}

// ---------- two-page sheets (Phase 5), written by tools/build-print.js ----------
// For each page: its fifty-word reading, the first checked lines each with its source number, up to six questions (the
// page's own tool: lens tool items resting on a shown line, the ESG questions for buyers and investors, or the workplace
// questions), its open question, up to three Signals records under its topics, and the not-advice note of its tool.
const SHEET_LINES = 18, SHEET_QS = 6, SHEET_MOVING = 3;
function sheetData(p) {
  const L = require("./lens-tools-text.js"), E = require("./esg-workplace-text.js"), SC = require("./signals-context.js");
  const ls = lines(p.slug).slice(0, SHEET_LINES), sources = [];
  const num = s => { if (!s) return null; let i = sources.findIndex(x => x.url === s.url); if (i < 0) { sources.push(s); i = sources.length - 1; } return i + 1; };
  const shown = ls.map(l => ({ text: l.text, n: num(l.src) }));
  let qs = [], note;
  if (p.slug === "understand/csr") {
    const W = require("./csr-words.js"); qs = W.QUESTIONS.all.slice(); note = W.NOT_ADVICE;
  } else if (p.slug === "understand/corporate-esg") {
    const ok = E.gate(E.ALL_ESG()).shown, line = k => ok.find(c => c.key === k || c.over === k);
    const list = E.ASK.list.filter(([, , k]) => line(k));
    const take = role => list.filter(([r, rule]) => r === role && !rule).map(x => x[3]);
    qs = [...take("buyer").slice(0, 3), ...take("investor").slice(0, 3)]; note = E.NOT_INVEST;
  } else if (p.slug === "act/workplace-heat-law") {
    const Q = E.APPLIES.questions; qs = [...Q.all, Q.contract, Q.platform, Q.informal]; note = E.NOT_LEGAL;
  } else {
    const t = L.forPage(p.slug);
    if (!t) throw new Error(`page follow: /${p.slug}/ has no tool to give its sheet questions and its note`);
    const seen = new Set(); qs = LT.resolve(t, p.slug).items.filter(i => i.q && !seen.has(i.q) && seen.add(i.q)).map(i => i.q); note = t.note;
  }
  const ids = new Set(), moving = [];
  p.topics.forEach(t => SC.topicRows(t).forEach(r => { if (!ids.has(r.s.id) && moving.length < SHEET_MOVING) { ids.add(r.s.id); moving.push({ title: r.s.title, url: `/signals/#${r.s.id}` }); } }));
  return { slug: sheetSlug(p.slug), page: p.slug, title: `${p.short}: the two-page sheet`, lede: T.SHORT[p.slug], lines: shown, more: lines(p.slug).length - shown.length, questions: qs.slice(0, SHEET_QS), open: T.NEW_QUESTIONS[p.slug] || null, moving, note, sources };
}
function sheetBody(d) {
  const S = T.SHEET;
  return `<h2>${esc(S.lines)}</h2><p style="font-size:8pt;color:#5E6570">${esc(S.linesNote)}</p>
  <ol class="tight">${d.lines.map(l => `<li style="break-inside:avoid">${esc(l.text)}${l.n ? ` <b>[${l.n}]</b>` : ""}</li>`).join("")}</ol>
  <div class="cols"><div><h2>${esc(S.ask)}</h2><ul class="check">${d.questions.map(q => `<li style="break-inside:avoid">${esc(q)}</li>`).join("")}</ul></div>
  <div><h2>${esc(S.moving)}</h2>${d.moving.length ? `<ul class="tight">${d.moving.map(m => `<li>${esc(m.title)}</li>`).join("")}</ul>` : `<p>${esc(S.movingNone)}</p>`}
  ${d.open ? `<h2>${esc(S.open)}</h2><p>${esc(d.open.q)}</p>` : ""}</div></div>
  <div class="box" style="margin-top:8px;break-inside:avoid"><b>${esc(S.noteLabel)}.</b> ${esc(d.note)}</div>`;
}
function sheets() { return T.PAGES.map(p => { const d = sheetData(p); return Object.assign(d, { body: sheetBody(d) }); }); }

module.exports = { sheets, sheetData, pages, context, md, lines, numbers, placeBlock, words, sheetSlug };
