// Builds two pages from the World Bank's 2026 reports on urban heat in South Asia, with words from tools/wb-heat-text.js:
//   /a-livable-future/       the July 2026 report, read for action (findings with limits, fifteen interventions mapped to
//                            Common Shade, where to start, governance, existing schemes, decision-makers, studies behind it)
//   /heat-risk-assessment/   the March 2026 technical note as a guide for city teams (three levels, how cities went about
//                            it, questions and methods by part of the risk, where Common Shade can help a team start)
// Every line rests on terms verify-sources.yml found (batch 2026-12-wb-heat); lines without them are left out and named.
// Called by tools/build-pages.js.
"use strict";
const fs = require("fs"), path = require("path");
const T = require("./wb-heat-text.js");

// the two pages' own styles (written beside /a-livable-future/ and linked from both, so styles.css and its cache version
// stay as they are); every value is a site token from the type and card scales
const CSS = `.wbh-h3{font-family:var(--font-body);font-weight:700;font-size:var(--fs-18);line-height:1.15;text-transform:none;margin:20px 0 6px}
.wbh .cs-card .wbh-h3{margin-top:2px}
.wbh-fig{font-family:var(--font-body);font-weight:700;font-size:var(--fs-22);line-height:1.15;margin-bottom:6px}
.wbh .cs-card p+p,.wbh .cs-card p+ul,.wbh .cs-card ul+p{margin-top:8px}
.wbh .cs-card ul{padding-left:18px}
.wbh .hub-grid{margin-top:12px}
.wbh .br-ex li+li{margin-top:8px}
.wbh q.hr-t::before,.wbh q.hr-t::after{content:none}
`;

module.exports = function build({ page, write, esc, ROOT }) {
  const V = (fs.readFileSync(path.join(ROOT, "index.html"), "utf8").match(/styles\.css\?v=(\d+)/) || [, "1"])[1];
  fs.mkdirSync(path.join(ROOT, "a-livable-future"), { recursive: true });
  fs.writeFileSync(path.join(ROOT, "a-livable-future", "wb-heat.css"), CSS);
  const HEAD = `<link rel="stylesheet" href="/a-livable-future/wb-heat.css?v=${V}">`;
  const exists = u => { const p = u.split("#")[0].replace(/^\//, ""); return fs.existsSync(path.join(ROOT, p, "index.html")) || fs.existsSync(path.join(ROOT, p)); };
  const link = ([u, t]) => { if (!exists(u)) throw new Error(`wb-heat: link to a page that does not exist: ${u}`); return `<a href="${esc(u)}">${esc(t)}</a>`; };
  const ext = (u, t) => `<a href="${esc(u)}" target="_blank" rel="noopener">${t}<span class="visually-hidden"> (opens in a new tab)</span></a>`;
  const pg = c => c.page ? ` <span class="sol-note">(page ${c.page})</span>` : "";
  const held = T.heldBack();
  const G = require("./source-gate.js");
  const lf = require("./source-gate.js").get(T.LF.src), tn = require("./source-gate.js").get(T.TN.src);
  if (!lf || !tn) throw new Error("wb-heat: the reports are not staged (run research/2026-12/wb-heat/stage.js)");

  // ---------- /a-livable-future/ ----------
  const F = T.FINDINGS.filter(T.ok), D = T.gate(T.DONE).shown, S = T.gate(T.SCHEMES).shown, M = T.gate(T.MARKET).shown, L = T.gate(T.LIMITS).shown;
  const studies = T.studies("all");
  const lfBody = `
  <article class="container br wbh">
    <header class="br-head"><p class="eyebrow">Read for action · World Bank, July 2026</p>
      <h1 class="pg-h1">${esc(T.LF.title)}</h1>
      <p class="pg-lede">${esc(T.LF.lede)}</p>
      <p class="br-meta">The report: ${ext(lf.url, `<i>${esc(T.LF.report)}</i> (PDF)`)} · ${ext(T.LF.page, "publication page")} · The method behind it for cities: <a href="/${T.TN.slug}/">${esc(T.TN.title)}</a></p>
    </header>

    <nav class="br-s" aria-label="On this page"><ul class="sol-bar">
      <li><a href="#finds">What it finds</a></li><li><a href="#done">Already done</a></li><li><a href="#fifteen">Fifteen interventions</a></li>
      <li><a href="#start">Where to start</a></li><li><a href="#governance">Governance</a></li><li><a href="#existing">Existing schemes</a></li>
      <li><a href="#readers">For each decision-maker</a></li><li><a href="#studies">Studies behind it</a></li><li><a href="#limits">Limits</a></li></ul></nav>

    ${F.length ? `<section class="br-s" id="finds"><h2>What it finds</h2>
      <p class="br-lede">Each figure stays in the report's own frame, with what it is not.</p>
      <ul class="hub-grid">${F.map(f => `<li class="cs-card"><p class="wbh-fig">${esc(f.fig)}</p><p><b>${esc(f.label)}.</b> ${esc(f.detail)}</p>
        <p class="sol-note">What it is not: ${esc(f.limit)} Report, page ${f.page}.</p></li>`).join("")}</ul></section>` : ""}

    ${D.length ? `<section class="br-s" id="done"><h2>What has already been done, as the report describes it</h2>
      <ul class="br-ex">${D.map(c => `<li>${c.text}${pg(c)}</li>`).join("")}</ul>
      <p class="sol-note">India's notification of heatwaves as a disaster is followed step by step on <a href="/signals/">Signals</a>.</p></section>` : ""}

    ${T.ok(T.INTERVENTIONS_CLAIM) ? `<section class="br-s" id="fifteen"><h2>Fifteen interventions in three pillars</h2>
      <p class="br-lede">The report's agenda, with where Common Shade already covers each one. A blank means the site has no page on it yet.</p>
      ${T.PILLARS.map(p => `<h3 class="wbh-h3">${esc(p.name)}</h3><p class="sol-note">${esc(p.aim)}</p>
      <div class="br-tablewrap" role="region" aria-label="${esc(p.name)}: interventions" tabindex="0"><table class="br-table">
        <thead><tr><th scope="col">No.</th><th scope="col">Intervention</th><th scope="col">On Common Shade</th></tr></thead>
        <tbody>${T.INTERVENTIONS.filter(i => i.pillar === p.id).map(i => `<tr id="i${i.n}"><td>${String(i.n).padStart(2, "0")}</td><td>${esc(i.name)}<br><span class="sol-note">${esc(i.kind)}</span></td><td>${i.links.length ? i.links.map(link).join("<br>") : `<span class="sol-note">Not covered yet</span>`}</td></tr>`).join("")}</tbody>
      </table></div>`).join("")}</section>` : ""}

    ${T.ok(T.CLUSTER_CLAIM) ? `<section class="br-s" id="start"><h2>Where to start</h2>
      <p class="br-lede">The report sorts the fifteen by how fast they protect people and how much institutional work they take, in four clusters it presents in the order a government might take them up, while starting the slow ones now.</p>
      <ol class="hub-grid wbh-clusters">${T.CLUSTERS.map(c => `<li class="cs-card"><p class="cs-note__label">${esc(c.id)} · ${esc(c.who)}</p><h3 class="wbh-h3">${esc(c.name)}</h3><p>${esc(c.text)}</p>
        <p class="sol-note">Interventions named: ${c.ns.map(n => `<a href="#i${n}">${String(n).padStart(2, "0")}</a>`).join(", ")}</p></li>`).join("")}</ol>
      <p class="sol-note">${esc(T.CLUSTER_NOTE)}</p>
      ${T.ok(T.TENURE) ? `<div class="cs-note cs-note--watch"><p class="cs-note__label">Within one tenure</p><p>${esc(T.TENURE.text)}${pg(T.TENURE)}</p></div>` : ""}</section>` : ""}

    ${T.ok(T.DIMENSIONS_CLAIM) ? `<section class="br-s" id="governance"><h2>Six dimensions of heat governance</h2>
      <p class="br-lede">Where a government can look at its own practice, with the examples the report gives from heat action plans in the region.</p>
      <div class="br-tablewrap" role="region" aria-label="Six dimensions of heat governance" tabindex="0"><table class="br-table">
        <thead><tr><th scope="col">Dimension</th><th scope="col">Examples in the report</th></tr></thead>
        <tbody>${T.DIMENSIONS.map(([d, e]) => `<tr><td><b>${esc(d)}</b></td><td>${esc(e)}</td></tr>`).join("")}</tbody></table></div>
      <div class="cs-note cs-note--limit"><p class="cs-note__label">How to read it</p><p>${esc(T.DIMENSIONS_NOTE)} Read the plans themselves in the <a href="/resources/heat-action-plans/india/">India heat action plan archive</a>.</p></div></section>` : ""}

    ${S.length ? `<section class="br-s" id="existing"><h2>Working within what already exists</h2>
      <p class="br-lede">For most of what the report proposes, it finds no new programme is needed: changes to the guidelines, operating rules and design standards of schemes that already reach hundreds of millions of people.</p>
      <ul class="br-ex">${S.map(c => `<li>${c.text}${pg(c)}</li>`).join("")}</ul></section>` : ""}

    <section class="br-s" id="readers"><h2>What each decision-maker can do now</h2>
      <p class="br-lede">The report addresses four groups. Its suggestions, in Common Shade's words, starting with what protects people fastest within existing powers.</p>
      <div class="hub-grid">${T.READERS.filter(r => !r.claim || T.ok(r.claim)).map(r => `<section class="cs-card" id="for-${r.id}"><h3 class="wbh-h3">${esc(r.who)}</h3><p class="sol-note">${esc(r.note)}</p>
        <ul>${r.acts.map(a => `<li>${esc(a)}</li>`).join("")}</ul></section>`).join("")}</div>
      ${M.length ? `<div class="cs-note cs-note--example"><p class="cs-note__label">The market the report describes</p>${M.map(c => `<p>${esc(c.text)}${pg(c)}</p>`).join("")}</div>` : ""}
      ${T.ok(T.ELSEWHERE) ? `<p>${esc(T.ELSEWHERE.text)}${pg(T.ELSEWHERE)}</p>` : ""}</section>

    ${studies.length ? `<section class="br-s" id="studies"><h2>The studies behind it</h2>
      <p class="br-lede">Studies and data the two reports cite, each opened and checked before it is listed here. The <a href="/evidence-map/">Evidence map</a> reads the wider literature.</p>
      <ul class="refs__list">${studies.map(s => `<li>${ext(s.url, esc(s.title))} <span class="sol-note">${esc(s.publisher)}, ${s.year} · ${esc(s.use)}</span></li>`).join("")}</ul></section>` : ""}

    <section class="br-s" id="limits"><h2>Limits</h2>
      <ul>${L.map(c => `<li>${esc(c.text)}</li>`).join("")}<li>The words on this page are Common Shade's reading of the report; where it quotes or follows the report closely, the page number is given. The report's own wording decides.</li></ul></section>
  </article>`;
  write(T.LF.slug, page(T.LF.slug, T.LF.title, T.LF.desc, lfBody, HEAD));

  // ---------- /heat-risk-assessment/ ----------
  const P = T.gate(T.PROCESS).shown, Qs = T.gate(T.QUESTIONS).shown, Th = T.gate(T.THIN.list).shown;
  const aspects = [...new Set(Qs.map(q => q.aspect))];
  const tnBody = `
  <article class="container br wbh">
    <header class="br-head"><p class="eyebrow">A guide for city teams · from a World Bank technical note, March 2026</p>
      <h1 class="pg-h1">${esc(T.TN.title)}</h1>
      <p class="pg-lede">${esc(T.TN.lede)}</p>
      <p class="br-meta">The note: ${ext(tn.url, `<i>${esc(T.TN.report)}</i> (PDF)`)} · What the region's agenda looks like: <a href="/${T.LF.slug}/">${esc(T.LF.title)}</a></p>
    </header>

    ${T.ok(T.LEVELS_CLAIM) ? `<section class="br-s" id="levels"><h2>Three levels of assessment</h2>
      <p class="br-lede">Which one fits depends on where a city stands, from first look to designing specific investments. Data, time, methods and who takes part differ a great deal between them.</p>
      <ol class="hub-grid">${T.LEVELS.map(l => `<li class="cs-card" id="level-${l.n}"><p class="cs-note__label">Level ${l.n} · ${esc(l.scale)}</p><h3 class="wbh-h3">${esc(l.name)}</h3>
        <p><b>When:</b> ${esc(l.when)}</p><p><b>Aim:</b> ${esc(l.aim)}</p>
        <ul>${l.outcomes.map(o => `<li>${esc(o)}</li>`).join("")}</ul><p class="sol-note">${esc(l.approach)}</p>
        ${l.questions.length && T.ok(T.PRELIM_Q_CLAIM) ? `<p><b>Questions it answers:</b></p><ul>${l.questions.map(q => `<li>${esc(q)}</li>`).join("")}</ul>` : ""}
        <p class="sol-note">Start on Common Shade: ${l.start.map(link).join(" · ")}</p></li>`).join("")}</ol></section>` : ""}

    ${T.ok(T.CHANNELS) ? `<section class="br-s" id="channels"><h2>Three ways heat does harm</h2><p>${esc(T.CHANNELS.text)}${pg(T.CHANNELS)}</p></section>` : ""}

    ${P.length ? `<section class="br-s" id="process"><h2>How cities have gone about it</h2>
      <p class="br-lede">The note draws on cities with a strong evidence base (Singapore, Tokyo, Ahmedabad, Paris, Miami-Dade and Phoenix) and finds these traits in common.</p>
      <ul class="br-ex">${P.map(c => `<li>${c.text}${pg(c)}</li>`).join("")}</ul></section>` : ""}

    ${Qs.length ? `<section class="br-s" id="questions"><h2>Questions, methods and where to start</h2>
      <p class="br-lede">The note's questions for each part of the risk and the methods that answer them, with a starting point on Common Shade beside each.</p>
      ${aspects.map(a => `<h3 class="wbh-h3" id="q-${esc(a.toLowerCase().replace(/\s+/g, "-"))}">${esc(a)}</h3>
      <div class="br-tablewrap" role="region" aria-label="${esc(a)}: questions and methods" tabindex="0"><table class="br-table">
        <thead><tr><th scope="col">Question to ask</th><th scope="col">Methods</th><th scope="col">Start on Common Shade</th></tr></thead>
        <tbody>${Qs.filter(q => q.aspect === a).map(q => `<tr><td>${esc(q.q)}</td><td>${esc(q.methods)}</td><td>${q.start.length ? q.start.map(link).join("<br>") : `<span class="sol-note">${esc(T.NONE)}</span>`}</td></tr>`).join("")}</tbody></table></div>`).join("")}
      <p class="sol-note">Questions and methods: the note, pages 12 and 13.</p></section>` : ""}

    ${Th.length ? `<section class="br-s" id="thin-records"><h2>${esc(T.THIN.h)}</h2>
      <p class="br-lede">${esc(T.THIN.lede)}</p>
      <ul class="br-ex">${Th.map(c => { const g = G.get(c.src) || {}; return `<li>${esc(c.text)} <span class="sol-note">${ext(g.read || g.url, esc(g.title || c.src))}</span></li>`; }).join("")}</ul></section>` : ""}

    <section class="br-s" id="limits"><h2>Limits</h2><div class="cs-note cs-note--limit"><p class="cs-note__label">How to read it</p><p>${esc(T.TN_LIMIT)}</p></div></section>
  </article>`;
  write(T.TN.slug, page(T.TN.slug, T.TN.title, T.TN.desc, tnBody, HEAD));

  console.log(`  ${T.LF.slug}: ${F.length} findings, ${D.length} examples, ${studies.length} studies; ${T.TN.slug}: ${Qs.length} questions${held.length ? `; held back until their terms are found: ${held.length} (${[...new Set(held)].slice(0, 6).join(" | ")}${held.length > 6 ? " ..." : ""})` : ""}`);
  return { lf: T.LF, tn: T.TN, held };
};
