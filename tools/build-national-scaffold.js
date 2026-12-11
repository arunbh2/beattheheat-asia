// Builds the national heat resilience scaffold (the brief: briefs/national-heat-scaffold-prompt.md):
//   page()     /plan/national/ ("National heat plan workbook", Act, tier 2): the workbook for city and county teams,
//              run by plan/national/national.js on plan/national/national-core.js, with the countries' checked records
//              as window.NHS; without JavaScript the same worksheet prints blank
//   json       /plan/national/scaffold.json: every country's gated record (also read by the partner API bundle)
//   context()  "Heat resilience, stage by stage" (#stage-by-stage) on each country page, between <!--nhs--> markers,
//              placed after the snapshot's own sections and before the blocks other builders add (safe to rerun)
// Words: tools/national-text.js. Model and gate: tools/national-model.js. Called by tools/build-pages.js (page) and at
// the end of tools/build-static.js (context).
"use strict";
const fs = require("fs"), path = require("path");
const M = require("./national-model.js"), T = require("./national-text.js"), G = require("./source-gate.js"), MO = require("./national-money.js");
const ROOT = path.join(__dirname, "..");
const REGIONS = require(path.join(ROOT, "tools", "open-data", "regions.json")).countries;
const esc = s => String(s == null ? "" : s).replace(/[&<>"]/g, c => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", "\"": "&quot;" })[c]);
const ext = (u, t) => `<a href="${esc(u)}" target="_blank" rel="noopener">${t}<span class="visually-hidden"> (opens in a new tab)</span></a>`;
const exists = u => { const p = u.split("#")[0].split("?")[0].replace(/^\//, ""); return !p || fs.existsSync(path.join(ROOT, p, "index.html")) || fs.existsSync(path.join(ROOT, p)); };
const link = ([u, t]) => { if (!exists(u)) throw new Error(`national scaffold: link to a page that does not exist: ${u}`); return `<a href="${esc(u)}">${esc(t)}</a>`; };
const V = () => (fs.readFileSync(path.join(ROOT, "index.html"), "utf8").match(/styles\.css\?v=(\d+)/) || [, "1"])[1];

function entryHTML(e) {
  const src = e.sources.map(s => s.url ? ext(s.url, esc(`${s.publisher || s.title}${s.year ? ", " + s.year : ""}`)) : esc(s.title)).join(" · ");
  return `<li>${esc(e.text)}${e.holder ? ` <span class="sol-note">${esc(T.SECTION.held)}: ${esc(e.holder)}.</span>` : ""} <span class="sol-note">${src}</span></li>`;
}
function leverHTML(l, v) {
  const state = T.stateWord(v.state);
  return `<li class="cs-row nhs-lever"><details><summary class="nhs-lever__h"><b>${esc(l.name)}</b> <span class="nhs-state nhs-state--${v.state}">${esc(state)}</span></summary>
    ${v.entries.length ? `<ul class="he-list">${v.entries.map(entryHTML).join("")}</ul>` : ""}
    <p class="sol-note">${esc(T.SECTION.types)}: ${l.types.map(t => esc(M.TYPES[t])).join("; ")}. Go further: ${l.go.map(link).join(" · ")}</p></details></li>`;
}

// the section for one country page
function section(r) {
  const S = T.SECTION, st = id => M.STAGES.find(s => s.id === id);
  const h3 = (id, n) => `<h3 class="nhs-stage" id="nhs-${id}">${n}. ${esc(st(id).name)}: ${esc(st(id).q)}</h3>`;
  const know = r.know ? `<div class="br-tablewrap" role="region" aria-label="${esc(r.name)}: country-average projections" tabindex="0"><table class="br-table">
      <thead><tr><th scope="col">Indicator</th><th scope="col">${esc(S.know.then)}</th><th scope="col">${esc(S.know.later)}</th></tr></thead>
      <tbody>${r.know.map(k => `<tr><th scope="row">${esc(k.label)}</th><td>${esc(T.span(Object.assign({ unit: k.unit }, k.then)))}</td><td>${esc(T.span(Object.assign({ unit: k.unit }, k.later)))}</td></tr>`).join("")}</tbody></table></div>
    <p class="sol-note">${esc(S.know.note)} ${esc(S.know.first)} Source: ${ext("https://climateknowledgeportal.worldbank.org/", "World Bank Climate Change Knowledge Portal")} (CC BY 4.0). City grid cells: ${link(["/heat-futures/", "Heat futures"])}. ${esc(S.know.enso)} ${link(["/el-nino/", "El Niño and heat in Asia"])}.</p>` : "";
  const see = `<p>${esc(S.see.lede)}</p>${r.see.length ? `<ul class="he-list">${r.see.map(c => `<li><a href="/cities/${esc(c.id)}/">${esc(c.name)}</a>, hottest month ${esc(c.month)}: WBGT median ${c.wbgt.median} °C, highest ${c.wbgt.highest} °C; UTCI median ${c.utci.median} °C, highest ${c.utci.highest} °C.</li>`).join("")}</ul>` : `<p>${esc(S.see.none)}</p>`}
    <div class="cs-note cs-note--limit"><p class="cs-note__label">What these figures are</p><p>${esc(S.see.note)} ${ext("https://open-meteo.com/", "Weather data by Open-Meteo.com")} (CC BY 4.0).</p></div>
    <p class="sol-note">Background figures on people (health, informal work, electricity, older people, urban share): ${link(["/sources/open-data/", "Open data feeds"])}.</p>`;
  const levers = stage => `<ul class="nhs-levers">${M.LEVERS.filter(l => l.stage === stage).map(l => leverHTML(l, r.levers[l.id])).join("")}</ul>`;
  const holders = {};
  for (const l of M.LEVERS) for (const e of r.levers[l.id].entries) if (e.holder) (holders[e.holder] = holders[e.holder] || new Set()).add(l.name);
  const H = Object.keys(holders).sort();
  const money = r.examined ? `<h4 class="nhs-sub">${esc(S.money.h)}</h4><p>${esc(S.money.lede)}${M.guideSays("questions") ? " " + esc(S.money.credit) : ""}</p>
    <ul class="nhs-levers">${M.FQ.map(q => { const v = r.finance[q.id]; return `<li class="cs-row nhs-lever">${v.entries.length ? `<details><summary class="nhs-lever__h"><b>${esc(q.q)}</b> <span class="nhs-state nhs-state--${v.state}">${esc(T.stateWord(v.state))}</span></summary><ul class="he-list">${v.entries.map(entryHTML).join("")}</ul></details>` : `<p class="nhs-lever__h"><b>${esc(q.q)}</b> <span class="nhs-state nhs-state--${v.state}">${esc(T.stateWord(v.state))}</span></p>`}</li>`; }).join("")}</ul>
    <h4 class="nhs-sub">${esc(S.holders.h)}</h4><p>${esc(S.holders.lede)}</p>${H.length ? `<ul class="he-list">${H.map(h => `<li><b>${esc(h)}</b>: ${[...holders[h]].map(esc).join("; ")}</li>`).join("")}</ul>` : `<p>${esc(M.STATE.none)}.</p>`}` : "";
  const sig = JSON.parse(fs.readFileSync(path.join(ROOT, "data", "site", "signals.json"), "utf8")).signals.filter(s => (s.places || []).includes(r.slug)).length;
  const q = JSON.parse(fs.readFileSync(path.join(ROOT, "data", "site", "learning.json"), "utf8")).questions.find(x => x.id === T.QUESTION);
  if (!q) throw new Error(`national scaffold: the open question ${T.QUESTION} is not on the learning agenda (data/site/learning.json)`);
  return `<section class="container cty-s nhs" id="${S.id}" aria-labelledby="${S.id}-h">
    <h2 id="${S.id}-h">${esc(S.h)}</h2>
    <p class="hub-p">${esc(S.lede(r.name))}</p>
    <nav aria-label="Stages"><ul class="sol-bar">${M.STAGES.map((s, i) => `<li><a href="#nhs-${s.id}">${i + 1}. ${esc(s.name)}</a></li>`).join("")}</ul></nav>
    ${h3("know", 1)}${know}
    ${h3("see", 2)}${see}
    ${h3("protect", 3)}<p>${esc(S.protect)}</p>${levers("protect")}
    ${h3("act", 4)}<p>${esc(S.act)}</p>${levers("act")}${money}
    <p class="sol-note">${esc(T.WORKBOOK.moneyH)} in ${esc(r.name)}: <a href="/plan/national/?country=${esc(r.slug)}#nhs-money-h">${esc((n => n ? T.WORKBOOK.linesN(n) : MO.NONE)(MO.country(r.slug).lines.length))}</a>${fs.existsSync(path.join(ROOT, "print", `heat-money-${r.slug}`, "index.html")) ? ` · <a href="/print/heat-money-${esc(r.slug)}/">Print two pages</a>` : ""}</p>
    ${h3("learn", 5)}<p>${esc(S.learn.lede)}</p>
    <ul class="he-list"><li>${esc(S.learn.moving)}: ${sig ? `<a href="#sg-ctx-h">the records Signals follows for ${esc(r.name)}</a>` : `<a href="/signals/">Signals</a>`}.</li><li>${esc(S.learn.question)}: ${esc(q.q)} <a href="/evidence-map/#${esc(q.id)}">On the learning agenda</a>.</li></ul>
    ${r.examined ? `<p class="sol-note"><b>${esc(S.read)}</b> (${esc(r.date)}): ${esc(r.read)}</p>` : ""}
    <p><a class="nhs-cta" href="/plan/national/?country=${esc(r.slug)}">${esc(S.workbook)}</a>${r.examined && fs.existsSync(path.join(ROOT, "print", `stage-by-stage-${r.slug}`, "index.html")) ? ` <a href="/print/stage-by-stage-${esc(r.slug)}/">Print two pages for ${esc(r.name)}</a>` : ""}</p>
  </section>`;
}

// /plan/national/
function page({ page: pg, write }) {
  const P = T.PAGE, R = T.records(), N = require(path.join(ROOT, "plan", "national", "national-core.js"));
  const W = T.WORKBOOK, cof = MO.cofog(), pef = MO.pefa();
  const srcLabel = l => l.sources.map(x => `${x.publisher || x.title}${x.year ? ", " + x.year : ""}`).join("; ");
  const money = R.map(r => Object.assign({ slug: r.slug, name: r.name }, MO.country(r.slug)));
  const costs = Object.fromEntries(R.map(r => { const c = MO.costs(r.slug); return [r.slug, c && !c.held ? { items: c.items.map(({ records, ...it }) => it) } : null]; }));
  const data = { levers: M.LEVERS.map(l => ({ id: l.id, name: l.name })),
    countries: R.map(r => ({ slug: r.slug, name: r.name, levers: Object.fromEntries(Object.entries(r.levers).map(([k, v]) => [k, { state: v.state, entries: v.entries.map(e => ({ text: e.text, holder: e.holder })) }])),
      money: money.find(m => m.slug === r.slug).lines.map(l => ({ kind: l.kind, heat: l.heat, text: l.text, src: srcLabel(l) })), costs: costs[r.slug] })),
    kinds: Object.entries(MO.KINDS), cofog: cof ? cof.levers : null, pefa: pef ? pef.questions : null,
    words: Object.assign({ none: M.STATE.none + ".", unexamined: T.SECTION.unexamined, checked: "Checked records for this lever", held: T.SECTION.held + ":", see: "Stage by stage for", currency: "Write the currency you budget in. Figures are never converted." }, W.js, { heat: MO.HEAT, moneyNone: MO.NONE }) };
  const moneyHTML = money.map(m => `<li class="cs-row nhs-lever"><details><summary class="nhs-lever__h"><b>${esc(m.name)}</b> <span class="sol-note">${m.lines.length ? esc(W.linesN(m.lines.length)) : esc(MO.NONE)}</span></summary>
      ${Object.entries(MO.KINDS).map(([k, name]) => { const ls = m.by[k]; return ls.length ? `<h4 class="nhs-sub">${esc(name)}</h4><ul class="he-list">${ls.map(l => `<li>${l.heat ? `<span class="nhs-state nhs-state--${l.heat === "named" ? "found" : "none"}">${esc(MO.HEAT[l.heat])}</span> ` : ""}${esc(l.text)} <span class="sol-note">${l.sources.map(x => x.url ? ext(x.url, esc(`${x.publisher || x.title}${x.year ? ", " + x.year : ""}`)) : esc(x.title)).join(" · ")}</span></li>`).join("")}</ul>` : ""; }).join("")}
      ${fs.existsSync(path.join(ROOT, "print", `heat-money-${m.slug}`, "index.html")) ? `<p class="sol-note"><a href="/print/heat-money-${esc(m.slug)}/">${esc(W.print)} ${esc(m.name)}</a></p>` : ""}</details></li>`).join("");
  const costHTML = R.map(r => { const c = MO.costs(r.slug); return c && !c.held ? `<h3 class="nhs-sub">${esc(r.name)}</h3><ul class="he-list">${c.items.map(it => `<li><b>${esc(it.name)}</b>, ${esc(it.unit)}: ${it.ranges.map(g => `${esc(g.years)}, ${g.awards} award${g.awards === 1 ? "" : "s"}: ${g.median != null ? `median ${esc(N.fmt(g.median, g.currency))}, ` : ""}${esc(N.fmt(g.low, g.currency))}${g.high !== g.low ? ` to ${esc(N.fmt(g.high, g.currency))}` : ""} ${esc(g.currency)}`).join("; ")}.</li>`).join("")}</ul><p class="sol-note">${esc(W.costFrom)} ${c.feeds.map(f => `${ext(f.url, esc(f.publisher))} (${esc(f.licence)})`).join(" · ")}. <a href="/data/static/heat-unit-costs-${esc(r.slug)}.json">${esc(W.costData)}</a></p>` : ""; }).join("");
  const blank = `<div id="nhs-blank"><div class="cs-note cs-note--watch"><p class="cs-note__label">Without JavaScript</p><p>${esc(P.noscript)}</p></div>
    <ol class="he-list"><li>What the action is, and the lever it belongs to (${M.LEVERS.map(l => esc(l.name)).join("; ")}).</li>
    <li>Main intervention type and a second if mixed: ${N.TYPES.map(t => esc(N.TYPE_NAME[t])).join("; ")}.</li>
    <li>Readiness, as the team sees it: ${N.READY.map(r => esc(N.READY_NAME[r])).join(", ")}.</li>
    <li>Costs on the team's own figures: capital cost, running cost a year, years it runs, people it is expected to cover. Lifecycle cost is capital cost plus running cost times years; cost per person covered is lifecycle cost divided by people covered.</li>
    <li>Who does what: ${N.RACI.map(r => esc(r[1])).join(", ")}.</li>
    <li>As the law reads: the rule, fund or budget head the action rests on.</li>
    <li>Budget lines, built up: for each line, what it is, capital or running, quantity, unit, unit cost and months; the line total is quantity times unit cost times months.</li>
    <li>Low and high figures for capital and running cost, if the team has them.</li>
    <li>When the money goes out: the first month of spending and the months the capital cost is spread over; the budget year's first month and the hot season's months.</li>
    <li>After the grant: the years of running cost a grant covers, and what pays after that.</li>
    <li>Budget and planning integration: ${N.CHECK.map(c => `${esc(c[1])} (${esc(c[2])})`).join("; ")}.</li></ol></div>`;
  const guide = M.guideSays("types") && M.guideSays("readiness") && M.guideSays("checklist") && M.guideSays("public");
  const se = G.get(M.GUIDE) || {};
  const html = `
  <article class="container br wbh nhs-page">
    <header class="br-head"><p class="eyebrow">Act · Plan a response</p>
      <h1 class="pg-h1">${esc(P.title)}</h1>
      <p class="pg-lede">${esc(P.lede)}</p>
      <p class="sol-note">${esc(P.stays)}</p>
    </header>
    <section class="br-s" aria-labelledby="nhs-start"><h2 id="nhs-start">${esc(P.start)}</h2>
      <p>Each country page reads Common Shade's checked records in five stages. ${R.map(r => `<a href="/countries/${esc(r.slug)}/#${T.SECTION.id}">${esc(r.name)}</a>`).join(" · ")}</p>
      <ol class="he-list">${M.STAGES.map(s => `<li><b>${esc(s.name)}</b>: ${esc(s.q)}</li>`).join("")}</ol></section>
    <section class="br-s" aria-labelledby="nhs-wb"><h2 id="nhs-wb">Your actions</h2>
      <div id="nhs-app"></div>${blank}
      <div id="nhs-tools" class="cs-card nhs-tools" hidden><p class="nhs-f"><label for="nhs-aud">Outline for</label><select id="nhs-aud">${Object.entries(N.AUDIENCES).map(([k, a]) => `<option value="${k}">${esc(a.name)}</option>`).join("")}</select></p>
        <p class="nhs-row"><button type="button" class="btn" id="nhs-md">Download as Markdown</button> <button type="button" class="btn btn--ghost" id="nhs-csv">Download budget lines as CSV</button> <button type="button" class="btn btn--ghost" id="nhs-json">Download as JSON</button> <button type="button" class="btn btn--ghost" id="nhs-print">Print</button> <button type="button" class="btn btn--ghost" id="nhs-clear">Clear</button></p>
        <p class="nhs-f"><label for="nhs-import">${esc(W.importL)}</label><input id="nhs-import" type="file" accept="application/json,.json" aria-describedby="nhs-import-h"><span class="sol-note" id="nhs-import-h">${esc(W.importH)}</span></p>
        <p class="sol-note" id="nhs-status" role="status" aria-live="polite"></p>
        <p class="sol-note">${esc(N.NO_GUARANTEE)}</p></div></section>
    <section class="br-s" aria-labelledby="nhs-money-h"><h2 id="nhs-money-h">${esc(W.moneyH)}</h2><p>${esc(W.moneyLede)}</p>
      <ul class="nhs-levers">${moneyHTML}</ul><p class="sol-note">${esc(W.moneyNote)}</p>
      ${cof ? `<div class="cs-row nhs-lever"><details><summary class="nhs-lever__h"><b>${esc(W.cofogH)}</b></summary><p class="sol-note">${esc(cof.about)} ${ext(cof.source.url, "Eurostat, 2019")}</p><ul class="he-list">${M.LEVERS.map(l => cof.levers[l.id] ? `<li>${esc(l.name)}: ${esc(cof.levers[l.id].join(" "))}</li>` : "").join("")}</ul></details></div>` : ""}</section>
    <section class="br-s" aria-labelledby="nhs-cost-h"><h2 id="nhs-cost-h">${esc(W.costH)}</h2><p>${esc(W.costLede)}</p>${costHTML || `<p>${esc(MO.NONE)}</p>`}
      <div class="cs-note cs-note--limit"><p class="cs-note__label">${esc(W.costLimitL)}</p><p>${esc(W.costLimit)}</p></div></section>
    ${pef ? `<section class="br-s" aria-labelledby="nhs-pefa-h"><h2 id="nhs-pefa-h">${esc(W.pefaH)}</h2><p>${esc(pef.about)}</p><ul class="he-list">${pef.questions.map(x => `<li><b>${esc(x.indicator)}</b>: ${esc(x.q)}</li>`).join("")}</ul><p class="sol-note">${ext(pef.source.url, esc(pef.source.publisher + ", " + pef.source.year))}</p></section>` : ""}
    <section class="br-s" aria-labelledby="nhs-lend"><h2 id="nhs-lend">${esc(P.lenders)}</h2>
      <p>${esc(N.LENDERS_ASK)}</p><div class="cs-note cs-note--limit"><p class="cs-note__label">Public good is not judged by revenue</p><p>${esc(P.public)}</p></div></section>
    <section class="br-s" aria-labelledby="nhs-src"><h2 id="nhs-src">Where this comes from</h2>
      <p>${guide ? `The intervention types, the readiness stages, the budget and planning integration checklist (ending with who funds running costs after a grant) and the measures for public-good actions follow ${se.url ? ext(se.url, "SEforALL's Investment Prospectus Guide for Heat and Cooling Action Plans") : "SEforALL's guide"} (2026), written for subnational governments; its examples are from Kenya and Europe. ` : ""}The roles follow the usual responsible, accountable, consulted and informed split. Nothing here rates a project, a city or a country, and nothing is advice.</p>
      <p class="sol-note">Read beside this: ${[["/plan/", "Plan a response"], ["/heat-economy/who-keeps-it-running/", "Who keeps it running"], ["/fund/public-finance/", "Public finance and heat"], ["/opportunities/", "Heat Opportunities"], ["/paying-when-heat-strikes/insurance/", "Heat insurance"]].map(link).join(" · ")}</p></section>
  </article>`;
  const HEAD = `<link rel="stylesheet" href="/a-livable-future/wb-heat.css?v=${V()}"><link rel="stylesheet" href="/plan/national/national.css?v=${V()}"><script>window.NHS=${JSON.stringify(data).replace(/</g, "\\u003c")}</script><script src="/plan/national/national-core.js?v=${V()}" defer></script><script src="/plan/national/national.js?v=${V()}" defer></script>`;
  write(P.slug, pg(P.slug, P.title, P.desc, html, HEAD));
  fs.writeFileSync(path.join(ROOT, "plan", "national", "scaffold.json"), JSON.stringify({ about: "Common Shade's national heat resilience scaffold: each covered country's checked records, stage by stage. Countries are listed alphabetically and never compared, scored or ranked. CC BY 4.0.", site: T.SITE + "/plan/national/", stages: M.STAGES, types: M.TYPES, levers: M.LEVERS.map(({ go, ...l }) => l), finance_questions: M.FQ.map(({ terms, ...q }) => q),
    money_kinds: MO.KINDS, money_note: W.moneyNote, cofog: cof, pefa: pef,
    countries: R.map(r => Object.assign({}, r, { money: money.find(m => m.slug === r.slug).lines, unit_costs: costs[r.slug] ? `${T.SITE}/data/static/heat-unit-costs-${r.slug}.json` : null })) }, null, 1) + "\n");
  const held = R.flatMap(r => r.held);
  const mheld = money.flatMap(m => m.held.map(h => `${m.slug}: ${h}`)).concat(R.flatMap(r => MO.HELD_COSTS(r.slug).map(f => `${r.slug} unit costs (${f})`)));
  console.log(`  plan/national: ${R.length} countries, ${R.filter(r => r.examined).length} examined, ${money.reduce((n, m) => n + m.lines.length, 0)} money lines${held.length ? `; held back until their terms are found: ${held.join(" | ")}` : ""}${mheld.length ? `; money lines held: ${mheld.join(" | ")}` : ""}${pef && pef.held ? `; ${pef.held} PEFA question(s) held` : ""}`);
}

// "Heat resilience, stage by stage" on each country page
function context() {
  let n = 0;
  for (const c of REGIONS) {
    const file = path.join(ROOT, "countries", c.slug, "index.html"); if (!fs.existsSync(file)) continue;
    let h = fs.readFileSync(file, "utf8").replace(/\n?\s*<!--nhs-->[\s\S]*?<!--\/nhs-->/, "");
    const marks = [...h.matchAll(/\n?\s*<!--(?:hx|hb|rn|od|hn|sg|op|lk|fs|pack)-ctx-->|\n?\s*<!--pack-->/g)].map(m => m.index);
    const at = marks.length ? Math.min(...marks) : h.lastIndexOf("</main>"); if (at < 0) continue;
    const block = `\n  <!--nhs-->${section(T.record(c.slug))}<!--/nhs-->`;
    h = h.slice(0, at) + block + h.slice(at);
    h = h.replace(/<link rel="stylesheet" href="\/plan\/national\/national\.css\?v=\d+">/g, "").replace("</head>", `<link rel="stylesheet" href="/plan/national/national.css?v=${V()}"></head>`);
    fs.writeFileSync(file, h); n++;
  }
  console.log(`  national scaffold: "Heat resilience, stage by stage" on ${n} country pages`);
  return n;
}

// two-page printable sheets, one per country read lever by lever (/print/stage-by-stage-<slug>/, written by tools/build-print.js)
function sheets() {
  return T.records().filter(r => r.examined).map(r => {
    const S = T.SECTION, src = [], num = s => { const k = s.url || s.title; let i = src.findIndex(x => x.url === k); if (i < 0) { src.push({ label: `${s.publisher || s.title}${s.year ? ", " + s.year : ""}: ${s.title}`, url: k }); i = src.length - 1; } return i + 1; };
    const cite = e => [...new Set(e.sources.filter(s => s.url).map(num))].map(n => `[${n}]`).join(" ");
    const row = (name, v) => `<tr><td><b>${esc(name)}</b></td><td>${esc(T.stateWord(v.state))}</td><td>${v.entries.map(e => `${esc(e.text)}${e.holder ? ` <i>${esc(S.held)}: ${esc(e.holder)}.</i>` : ""} ${cite(e)}`).join("<br>") || ""}</td></tr>`;
    const stage = id => { const st = M.STAGES.find(s => s.id === id); return `<h2>${esc(st.name)}: ${esc(st.q)}</h2><table><tbody>${M.LEVERS.filter(l => l.stage === id).map(l => row(l.name, r.levers[l.id])).join("")}</tbody></table>`; };
    const know = r.know ? `<h2>${esc(M.STAGES[0].name)}: ${esc(M.STAGES[0].q)}</h2><table><thead><tr><th>Indicator</th><th>${esc(S.know.then)}</th><th>${esc(S.know.later)}</th></tr></thead><tbody>${r.know.map(k => `<tr><td>${esc(k.label)}</td><td>${esc(T.span(Object.assign({ unit: k.unit }, k.then)))}</td><td>${esc(T.span(Object.assign({ unit: k.unit }, k.later)))}</td></tr>`).join("")}</tbody></table><p style="font-size:7.6pt;color:#5E6570">${esc(S.know.note)}</p>` : "";
    if (r.know) src.push({ label: "World Bank Climate Change Knowledge Portal (CC BY 4.0)", url: "https://climateknowledgeportal.worldbank.org/" });
    const body = `${know}${stage("protect")}${stage("act")}
  <h2>${esc(S.money.h)}</h2><table><tbody>${M.FQ.map(q => row(q.q, r.finance[q.id])).join("")}</tbody></table>
  <div class="box" style="margin-top:8px;break-inside:avoid"><b>${esc(S.read)}</b> (${esc(r.date)}): ${esc(r.read)} Nothing here compares, scores or ranks countries, and nothing is advice. ${esc(S.workbook)}: ${esc(T.SITE.replace(/^https?:\/\//, ""))}/plan/national/</div>`;
    return { slug: `stage-by-stage-${r.slug}`, title: `${r.name}: heat resilience, stage by stage`, lede: S.lede(r.name), body, live: `/countries/${r.slug}/#${S.id}`, sources: src };
  });
}

// two pages per covered country: how public money can reach a heat action (/print/heat-money-<slug>/)
function moneySheets() {
  const W = T.WORKBOOK, cof = MO.cofog(), pef = MO.pefa();
  return T.records().map(r => {
    const m = MO.country(r.slug), src = [], num = x => { let i = src.findIndex(y => y.url === x.url); if (i < 0) { src.push({ label: `${x.publisher || x.title}${x.year ? ", " + x.year : ""}: ${x.title}`, url: x.url }); i = src.length - 1; } return i + 1; };
    const kinds = Object.entries(MO.KINDS).map(([k, name]) => m.by[k].length ? `<h2>${esc(name)}</h2><ul>${m.by[k].map(l => `<li>${l.heat ? `<b>${esc(MO.HEAT[l.heat])}.</b> ` : ""}${esc(l.text)} ${[...new Set(l.sources.filter(x => x.url).map(num))].map(n => `[${n}]`).join(" ")}</li>`).join("")}</ul>` : "").join("");
    const c = MO.costs(r.slug), costs = c && !c.held ? `<h2>${esc(W.costH)}</h2><ul>${c.items.map(it => `<li><b>${esc(it.name)}</b>, ${esc(it.unit)}: ${it.ranges.map(g => `${esc(g.years)}, ${g.awards} award${g.awards === 1 ? "" : "s"}: ${g.median != null ? `median ${esc(N().fmt(g.median, g.currency))}, ` : ""}${esc(N().fmt(g.low, g.currency))}${g.high !== g.low ? ` to ${esc(N().fmt(g.high, g.currency))}` : ""} ${esc(g.currency)}`).join("; ")}.</li>`).join("")}</ul><p style="font-size:7.6pt;color:#5E6570">${esc(W.costLimit)}</p>` : "";
    if (c && !c.held) for (const f of c.feeds) src.push({ label: `${f.publisher} (${f.licence})`, url: f.url });
    const q = pef ? `<h2>${esc(W.pefaH)}</h2><table><tbody>${pef.questions.map(x => `<tr><td><b>${esc(x.indicator)}</b><br>${esc(x.q)}</td><td style="width:42%"></td></tr>`).join("")}</tbody></table>` : "";
    if (pef) src.push({ label: `${pef.source.publisher}, ${pef.source.year}: ${pef.source.title}`, url: pef.source.url });
    const cofog = cof ? `<h2>${esc(W.cofogH)}</h2><p style="font-size:8pt">${M.LEVERS.filter(l => cof.levers[l.id]).map(l => `${esc(l.name)}: ${esc(cof.levers[l.id].join(" "))}`).join(". ")}.</p>` : "";
    if (cof) src.push({ label: "Eurostat, 2019: Manual on sources and methods for the compilation of COFOG statistics", url: cof.source.url });
    const body = `${kinds || `<p>${esc(MO.NONE)}</p>`}${costs}${cofog}${q}
  <div class="box" style="margin-top:8px;break-inside:avoid">${esc(W.moneyNote)} Nothing here is legal or financial advice. ${esc(T.SECTION.workbook)}: ${esc(T.SITE.replace(/^https?:\/\//, ""))}/plan/national/?country=${esc(r.slug)}</div>`;
    return { slug: `heat-money-${r.slug}`, title: `${r.name}: how public money can reach a heat action`, lede: W.moneyLede, body, live: `/plan/national/?country=${r.slug}`, sources: src };
  });
}
const N = () => require(path.join(ROOT, "plan", "national", "national-core.js"));

module.exports = { page, context, section, sheets, moneySheets };
