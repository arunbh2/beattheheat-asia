// The Heat Finance Lab (/fund/heat-finance-lab/): the course pages, the workspace shell, the downloadable files and
// the contextual links on other pages. Words: tools/heat-finance-lab-text.js (and the cases, weeks and review
// modules it re-exports). Engine: fund/heat-finance-lab/c2c-core.js; every figure on a page is computed here from
// the case documents (fund/heat-finance-lab/c2c-cases.js) at build time, never typed.
//   page({ page, write })   the routes (called by build-pages.js)
//   context()               links on Fund, the investment review, matching solution and sector pages (end of build-static.js)
//   md(site)                the llms-full.txt section
"use strict";
const fs = require("fs"), path = require("path");
const ROOT = path.join(__dirname, "..");
const T = require("./heat-finance-lab-text.js");
const C = require("../fund/heat-finance-lab/c2c-core.js");
const K = require("../fund/heat-finance-lab/c2c-cases.js");
const E = require("../fund/heat-finance-lab/c2c-export.js");
const P = require("../fund/heat-finance-lab/c2c-docs.js");
const esc = s => String(s == null ? "" : s).replace(/[&<>"']/g, c => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[c]));
const V = () => (fs.readFileSync(path.join(ROOT, "index.html"), "utf8").match(/styles\.css\?v=(\d+)/) || [, "1"])[1];
const B = T.BASE, F = x => C.fmt(x), mins = n => `${n} min`;
const json = o => JSON.stringify(o).replace(/</g, "\\u003c");

// method sources: shown as checked only once the source check found their terms
let gate = null; try { gate = require("./source-gate.js"); } catch (e) {}
const checked = id => { try { return !!(gate && gate.passed && gate.passed(id)); } catch (e) { return false; } };

// ---------- shared pieces ----------
function head(h1, lede, eyebrow) {
  return `<header class="br-head c2c-head"><p class="eyebrow">${esc(eyebrow || T.PAGE.eyebrow)}</p><h1 class="pg-h1">${esc(h1)}</h1>${lede ? `<p class="pg-lede">${esc(lede)}</p>` : ""}
    <p class="c2c-pilot"><span class="c2c-tag">${esc(T.PAGE.pilot)}</span> ${esc(T.PAGE.notAdvice)}</p></header>`;
}
function subnav(key) {
  return `<nav class="c2c-nav" aria-label="${esc(T.PAGE.title)}"><ul>${T.PAGE.routes.map(r => `<li><a href="${r.path}"${r.id === key ? ' aria-current="page"' : ""}>${esc(r.title)}</a></li>`).join("")}</ul></nav>`;
}
const tbl = (cap, head, rows, cls) => `<div class="br-tablewrap" role="region" aria-label="${esc(cap)}" tabindex="0"><table class="br-table ${cls || ""}"><caption>${esc(cap)}</caption><thead><tr>${head.map(h => `<th scope="col">${esc(h)}</th>`).join("")}</tr></thead><tbody>${rows.map(r => `<tr>${r.map((c, i) => i === 0 ? `<th scope="row">${c}</th>` : `<td>${c}</td>`).join("")}</tr>`).join("")}</tbody></table></div>`;
const note = (label, text, kind) => `<div class="cs-note cs-note--${kind || "limit"}"><p class="cs-note__label">${esc(label)}</p><p>${esc(text)}</p></div>`;
const reveal = (summary, inner) => `<details class="c2c-reveal"><summary>${esc(summary)}</summary>${inner}</details>`;
const ul = a => `<ul class="he-list">${a.map(x => `<li>${esc(x)}</li>`).join("")}</ul>`;
const res = r => r && r.ok ? F(r.value) : `<span class="c2c-na">${esc(r ? r.reason : "Not available")}</span>`;

// ---------- engine figures for a case, computed at build ----------
function figures(id) {
  const doc = K.get(id), w = T.CASES[id], out = { doc, scen: [] };
  for (const s of doc.scenarios) {
    const r = C.results(doc, s.id), g = r.gap.slice(1).filter(x => x !== null);
    out.scen.push({ id: s.id, label: s.label, r, maxGap: g.length ? Math.max(...g) : null, minD: r.dscr && r.dscr.ok && r.dscr.min ? r.dscr.min.value : null });
  }
  const base = { ...(w.reverse && w.reverse.base) };
  const metric = w.reverse ? w.reverse.metric : "npv";
  out.shocks = (w.shocks || []).filter(s => s.overrides).map(s => { const o = { ...s.overrides }, v = C.results(Object.assign({}, doc, { scenarios: [{ id: "x", overrides: o }] }), "x"); return { label: s.label, npv: v.npv, gap: v.gap[1], dscr: v.dscr && v.dscr.ok && v.dscr.min ? v.dscr.min.value : null }; });
  if (w.compound) { const v = C.results(Object.assign({}, doc, { scenarios: [{ id: "x", overrides: w.compound.overrides }] }), "x"); out.compound = { label: w.compound.label, npv: v.npv, gap: v.gap[1], dscr: v.dscr && v.dscr.ok && v.dscr.min ? v.dscr.min.value : null }; }
  if (w.reverse) out.reverse = C.reverseStress(doc, base, w.reverse.input, w.reverse.lo, w.reverse.hi, metric, w.reverse.threshold);
  const ids = doc.inputs.filter(i => !["horizon", "rate", "months"].includes(i.id) && i.value && !/switch|years/.test(i.unit)).map(i => i.id);
  out.ranked = C.ranked(doc, base, ids, 0.8, 1.2, doc.debt ? "mindscr" : "npv").slice(0, 5);
  return out;
}

// ---------- start ----------
const lk = ([href, label]) => `<a href="${/^\//.test(href) ? href : B + href}">${esc(label)}</a>`;
const list = a => a.map(lk).join(", ");
function start() {
  const Fc = T.FIRST, P = T.PAGE;
  const opts = Fc.options.map(o => `<p class="c2c-opt"><input type="radio" name="c2c-first" id="c2c-first-${o.id}" value="${o.id}"> <label for="c2c-first-${o.id}">${esc(o.label)}</label></p>`).join("");
  const consequences = Fc.options.map(o => `<div class="c2c-out" data-first-out="${o.id}" hidden><p><strong>${esc(o.label)}.</strong> ${esc(o.consequence)}</p><p class="c2c-q">${esc(o.question)}</p></div>`).join("");
  const cases = T.ORDER.map(id => { const c = T.CASES[id]; return `<li><a href="${B}cases/${id}/"><b>${esc(c.title)}</b></a>: ${esc(c.teaches)} <span class="c2c-hint">${esc(c.sector)}</span></li>`; }).join("");
  const S = T.STAGES, Q = T.QUESTIONS, W = T.PATHWAYS;
  return `<article class="container br c2c" data-c2c-page="start">
    <header class="br-head c2c-head"><p class="eyebrow">${esc(P.eyebrow)}</p><h1 class="pg-h1">${esc(P.title)}</h1>
      <p class="pg-lede">${esc(P.question)}</p>
      <p>${esc(P.descriptor)} ${esc(P.promise)}</p>
      <p>${esc(P.deck)}</p>
      <p class="c2c-hint">${esc(P.transfer)}</p>
      <p class="c2c-actions"><a class="btn btn--primary" href="${B}workspace/?case=market">${esc(P.actions.primary)}</a> <a class="btn btn--ghost" href="${B}workspace/?case=blank">${esc(P.actions.secondary)}</a><span data-c2c-resume hidden> <a href="${B}workspace/?resume=1">${esc(P.actions.resume)}</a></span></p>
      <p class="c2c-pilot"><span class="c2c-tag">${esc(P.pilot)}</span> ${esc(P.notAdvice)}</p></header>
    ${subnav("start")}
    <section class="br-s" aria-labelledby="c2c-ways-h"><h2 id="c2c-ways-h">${esc(W.h)}</h2><p>${esc(W.note)}</p>
      <ul class="he-list c2c-ways">${W.list.map(x => `<li id="way-${x.id}"><strong>${esc(x.who)}</strong> ${esc(x.text)} ${list(x.links)}.</li>`).join("")}</ul></section>
    <section class="br-s c2c-first" aria-labelledby="c2c-first-h"><p class="c2c-tag c2c-tag--fic">${esc(P.fictional)}</p>
      <h2 id="c2c-first-h" class="c2c-ask">${esc(Fc.question)}</h2>
      <fieldset class="c2c-choice"><legend class="visually-hidden">Choose who pays</legend>${opts}</fieldset>
      <div aria-live="polite" class="c2c-outs">${consequences}</div>
      <noscript>${Fc.options.map(o => `<p><strong>${esc(o.label)}:</strong> ${esc(o.consequence)} <em>${esc(o.question)}</em></p>`).join("")}</noscript>
      <p class="c2c-hint">There is no single right answer. You can change your mind at any time.</p>
      <p class="c2c-next" data-first-next hidden>${esc(Fc.next)}</p>
      <p class="c2c-quiet"><a href="${B}cases/">${esc(P.actions.quiet[0])}</a> · <a href="${B}methods/#glossary">${esc(P.actions.quiet[1])}</a> · <a href="${B}facilitator/">${esc(P.actions.quiet[2])}</a></p>
    </section>
    <section class="br-s" aria-labelledby="c2c-stages-h"><h2 id="c2c-stages-h">${esc(S.h)}</h2><p>${esc(S.lede)}</p><p class="c2c-hint">${esc(S.note)}</p>
      <ol class="c2c-stages">${S.list.map(x => `<li id="stage-${x.n}"><strong>${esc(x.n)}. ${esc(x.name)}.</strong> ${esc(x.q)}<br><span class="c2c-hint">In the Lab: ${list(x.lab)}. Across Common Shade: ${list(x.site)}.</span></li>`).join("")}</ol></section>
    <section class="br-s" aria-labelledby="c2c-four-h"><h2 id="c2c-four-h">${esc(Q.h)}</h2>
      <ol class="c2c-stages">${Q.list.map(x => `<li><strong>${esc(x.q)}</strong> ${esc(x.a)}<br><span class="c2c-hint">See it in ${list(x.see)}.</span></li>`).join("")}</ol>
      ${note("Worth remembering", Q.observation, "example")}
      <h3>${esc(Q.pairsH)}</h3>${ul(Q.pairs)}</section>
    <section class="br-s" aria-labelledby="c2c-cases-h"><h2 id="c2c-cases-h">${esc(P.heads.cases)}</h2><p>Each case is a fictional setting with invented figures, built to teach one kind of financing decision.</p><ul class="he-list">${cases}</ul></section>
    <section class="br-s" aria-labelledby="c2c-routes-h"><h2 id="c2c-routes-h">Two ways through</h2><p>${esc(P.routesNote)}</p>
      <div class="c2c-two"><div class="cs-card"><h3>A short route through one case</h3><ol>${P.shortRoute.map(x => `<li>${esc(x)}</li>`).join("")}</ol><p><a href="${B}workspace/?case=market">Start the short route</a></p></div>
      <div class="cs-card"><h3>The ${T.NWEEKS}-week programme</h3><p>${T.WEEKS.length} teaching weeks, ${(T.WEEKS.length * 5)} learning hours: ${T.WEEKS.length * 90 / 60} hours of instruction and ${T.WEEKS.length * 210 / 60} of application, with four gates. The schedule is an adaptable teaching resource: a cohort can take it at its own pace.</p><p><a href="${B}weeks/">See the ${T.NWEEKS} weeks</a></p></div></div></section>
    <section class="br-s" aria-labelledby="c2c-what-h"><h2 id="c2c-what-h">What this is, and is not</h2>
      <p>A free learning environment for people who design, assess, finance and implement climate projects, with or without a finance background. A well-defended decision to fund a public service, change a design, gather evidence or stop counts as a good outcome. Nothing here raises money, scores a project or says whether it would be funded.</p>
      <p>${esc(P.storage.explain)}</p></section>
  </article>`;
}

// ---------- cases ----------
function casesIndex() {
  return `<article class="container br c2c" data-c2c-page="cases">${head(T.PAGE.heads.cases, "Six fictional settings, each built to teach one kind of financing decision. Every figure is an invented exercise.")}${subnav("cases")}
    ${T.ORDER.map(id => { const c = T.CASES[id], f = figures(id), b = f.scen[0]; return `<section class="br-s cs-card c2c-casecard"><h2><a href="${B}cases/${id}/">${esc(c.title)}</a></h2><p class="c2c-hint">${esc(c.sector)}</p><p>${esc(c.choice.question)}</p><p>${esc(T.CASES[id].metric)} in the base scenario: ${b.maxGap !== null && /gap/i.test(c.metric) ? F(Math.max(0, b.maxGap)) : res(b.r.npv)} INR (illustrative).</p></section>`; }).join("")}
  </article>`;
}
const cols = doc => ({ gap: doc.items.some(i => i.kind === "budget"), dscr: !!doc.debt });
const ratio = v => v === null || v === undefined ? "–" : v.toFixed(2);
const irrCell = r => r.irr.ok ? (r.irr.value * 100).toFixed(2) + "%" : `<span class="c2c-na">${esc(r.irr.state === "ambiguous" ? "More than one rate" : "Not applicable")}</span>`;
function caseRow(f, s) { const k = cols(f.doc), r = s.r, row = [esc(s.label), res(r.npv)]; if (k.gap) row.push(s.maxGap === null ? "–" : s.maxGap > 0 ? F(s.maxGap) : "None"); if (k.dscr) row.push(ratio(s.minD)); row.push(irrCell(r)); return row; }
const ledgerName = id => id ? id[0].toUpperCase() + id.slice(1) : "";
// The case in brief: ten things a reader needs before the detail, each read from the case record or computed from its model
function brief(id, c, f, doc) {
  const top = f.ranked && f.ranked.length ? f.ranked[0] : null, inp = top ? (doc.inputs.find(i => i.id === top.id) || {}).label || top.id : null;
  const rows = [
    ["The decision", c.alternatives[0] + ", or one of the alternatives below"],
    ["Who decides", c.owner],
    ["Who is affected", c.groups.map(g => g.who).join("; ")],
    ["The financing question", c.teaches],
    ["The assumption most likely to change the decision", inp ? `${inp}: of the inputs tested 20% lower and higher, it moves the ${doc.debt ? "lowest cover ratio" : "net present value"} most.${c.reverse ? " " + c.reverse.question : ""}` : "Not computed for this case."],
    ["Who gains and who carries the risk", c.inclusion],
    ["What the model can show", `Cash flows by year for the entity that pays, the ${c.metric.toLowerCase()}, and how both move under each shock, in combination and in reverse.`],
    ["What the model cannot show", "Whether any figure holds in a real place: every figure is invented. It cannot show whether the intervention works, or who benefits in practice."],
    ["Evidence needed before investing", `${c.fieldCheck} ${c.changeCourse}`],
    ["How the lesson travels", c.transfer]
  ];
  return `<section class="br-s" aria-labelledby="cb-h"><h2 id="cb-h">The case in brief</h2><dl class="c2c-brief">${rows.map(([k, v]) => `<dt>${esc(k)}</dt><dd>${esc(v)}</dd>`).join("")}</dl></section>`;
}
function casePage(id) {
  const c = T.CASES[id], f = figures(id), doc = f.doc, b = f.scen[0], ev = b.r.ev;
  const flows = tbl(`Cash flows by line item, ${b.label} (INR, illustrative)`, ["Line item", "Ledger", "Kind"].concat(Array.from({ length: ev.T + 1 }, (_, t) => `Year ${t}`)), ev.rows.map(x => [esc(x.label), esc(ledgerName(x.ledger)), esc(x.kind)].concat(x.values.map(v => v === null ? "blank" : F(v)))));
  const k = cols(doc), rate = (C.inputMap(doc).rate * 100).toFixed(0);
  const sc = tbl("Results by scenario (INR, illustrative)", ["Scenario", `Net present value at ${rate}%`].concat(k.gap ? ["Largest annual gap"] : [], k.dscr ? ["Lowest cover ratio"] : [], ["Internal rate of return"]), f.scen.map(s => caseRow(f, s)));
  const sh = f.shocks.length ? tbl("Shocks, one at a time, and combined (INR, illustrative)", ["Shock", "Net present value"].concat(k.gap ? ["Year 1 gap"] : [], k.dscr ? ["Lowest cover ratio"] : []), f.shocks.concat(f.compound ? [f.compound] : []).map(s => [esc(s.label), res(s.npv)].concat(k.gap ? [s.gap === null || s.gap === undefined ? "–" : F(s.gap)] : [], k.dscr ? [ratio(s.dscr)] : []))) : "";
  const timing = (c.shocks || []).filter(s => !s.overrides).map(s => `<li><strong>${esc(s.label)}.</strong> ${esc(s.note || "")} <a href="${B}workspace/?case=${id}">Try it in the workspace's month-by-month cash view.</a></li>`).join("");
  const rv = c.reverse ? `<p><strong>Reverse stress:</strong> ${esc(c.reverse.question)} ${f.reverse && f.reverse.ok ? `<span class="c2c-num">${esc(/share/.test((doc.inputs.find(i => i.id === c.reverse.input) || {}).unit || "") ? (f.reverse.value * 100).toFixed(2) + "%" : C.fmt(f.reverse.value) + " INR")}</span>` : `<span class="c2c-na">${esc(f.reverse ? f.reverse.reason : "Not available")}</span>`}</p>` : "";
  const rk = f.ranked.length ? `<p><strong>What moves the result most</strong> (each input 20% lower and higher): ${esc(f.ranked.map(x => `${(doc.inputs.find(i => i.id === x.id) || {}).label || x.id}${x.swing === null ? " (not available)" : ` (swing ${doc.debt ? x.swing.toFixed(2) : F(x.swing)})`}`).join("; "))}.</p>` : "";
  const ind = c.indicator, indRows = ["definition", "numerator", "denominator", "baseline", "method", "disaggregation", "frequency", "role", "limitation", "trigger"].map(k => [esc(k[0].toUpperCase() + k.slice(1)), esc(ind[k])]);
  const unpaid = c.unpaid ? (() => { const m = C.inputMap(doc), t = C.timeBurden(m[c.unpaid.hours], m[c.unpaid.days], m[c.unpaid.people]); return `<h3>Unpaid time, side by side with cash</h3><p>${t.ok ? `${esc(m[c.unpaid.hours])} hours × ${esc(m[c.unpaid.days])} days × ${esc(m[c.unpaid.people])} people = <span class="c2c-num">${F(t.value)}</span> person-hours a year.` : esc(t.reason)} ${esc(c.unpaid.note)}</p>`; })() : "";
  const events = c.events ? tbl(c.events.note, c.events.head.slice(1).length ? c.events.head : c.events.head, c.events.rows.map(r => r.map(esc))) : "";
  return `<article class="container br c2c" data-c2c-page="case" data-case="${id}">${head(c.title, c.short + ". " + c.choice.question, `${T.PAGE.eyebrow} / Case`)}${subnav("cases")}
    <p class="c2c-tag c2c-tag--fic">${esc(T.PAGE.modes.fixture)} · ${esc(T.PAGE.fictional)}</p>
    <p class="c2c-actions"><a class="btn btn--primary" href="${B}workspace/?case=${id}">Open this case in the workspace</a> <a class="btn btn--ghost" href="${B}downloads/#${id}">Download its files</a></p>
    ${brief(id, c, f, doc)}
    <section class="br-s" aria-labelledby="sc-h"><h2 id="sc-h">The setting</h2><p>${esc(c.scene)}</p><p><strong>Who decides:</strong> ${esc(c.owner)}</p>
      <h3>Who is affected, and what they ask for</h3><ul class="he-list">${c.groups.map(g => `<li><strong>${esc(g.who)}:</strong> ${esc(g.priority)}</li>`).join("")}</ul>
      <h3>Alternatives</h3>${ul(c.alternatives)}<h3>Without the project</h3><p>${esc(c.counterfactual)}</p>
      <h3>How the system fits together</h3><p>${esc(c.system.text)}</p>${ul(c.system.nodes)}
      ${c.dialogue ? `<h3>A conversation in the room</h3>${ul(c.dialogue)}` : ""}</section>
    <section class="br-s" aria-labelledby="ch-h"><h2 id="ch-h">The first decision</h2><p class="c2c-ask">${esc(c.choice.question)}</p>
      ${c.choice.options.map(o => reveal(o.label, `<p>${esc(o.consequence)}</p><p class="c2c-q">${esc(o.question)}</p>`)).join("")}</section>
    <section class="br-s" aria-labelledby="nm-h"><h2 id="nm-h">Check the maths</h2><p>${esc(c.assumptions)}</p>${flows}${sc}${unpaid}
      ${reveal("Reveal the worked answer", ul(c.key))}</section>
    ${c.reveal ? `<section class="br-s" aria-labelledby="rv-h"><h2 id="rv-h">${esc(c.reveal.at)}</h2><p>${esc(c.reveal.text)}</p></section>` : ""}
    <section class="br-s" aria-labelledby="st-h"><h2 id="st-h">Stress and reverse stress</h2><p>A stress test shows what happens if an assumption is wrong. It is not a forecast.</p>${sh}${timing ? `<ul class="he-list">${timing}</ul>` : ""}${rv}${rk}${doc.debt ? "<p class=\"c2c-hint\">Swings are in the lowest cover ratio.</p>" : ""}${events}</section>
    <section class="br-s" aria-labelledby="fi-h"><h2 id="fi-h">Ways to pay</h2><ul class="he-list">${c.financing.map(x => `<li><strong>${esc(x.name)}.</strong> ${esc(x.fit)} <em>Downside:</em> ${esc(x.downside)}</li>`).join("")}</ul>
      ${c.unsuitable ? note("Not suitable here", `${c.unsuitable.name}. ${c.unsuitable.why}`, "watch") : ""}<p><strong>Additionality:</strong> ${esc(c.additionality)}</p><p><strong>Maintenance:</strong> ${esc(c.maintenance)}</p></section>
    <section class="br-s" aria-labelledby="in-h"><h2 id="in-h">Who carries it</h2><p>${esc(c.inclusion)}</p>
      <h3>One indicator, in full: ${esc(ind.name)}</h3>${tbl(ind.name, ["Field", "What it says"], indRows)}</section>
    <section class="br-s" aria-labelledby="mm-h"><h2 id="mm-h">A decision a committee could record</h2><p>${esc(c.memo.decision)}</p><p>${esc(c.memo.funded)}</p>
      <h3>Before money moves</h3><p><strong>Field check:</strong> ${esc(c.fieldCheck)}</p><p><strong>What would change course:</strong> ${esc(c.changeCourse)}</p>
      <h3>Apply it elsewhere</h3><p>${esc(c.transfer)}</p></section>
  </article>`;
}

// ---------- weeks ----------
function weeksIndex() {
  const ins = T.WEEKS.reduce((n, w) => n + w.activities.filter(a => a.part === "instruction").reduce((s, a) => s + a.min, 0), 0);
  const app = T.WEEKS.reduce((n, w) => n + w.activities.filter(a => a.part === "application").reduce((s, a) => s + a.min, 0), 0);
  const rows = T.WEEKS.map(w => [`<a href="${B}weeks/${w.id}/">W${String(w.n).padStart(2, "0")}</a>`, esc(w.title), esc(w.mode), esc(T.CASES[w.case].short), w.gate ? `Gate ${w.gate.slice(1)}` : "", mins(w.activities.filter(a => a.part === "instruction").reduce((s, a) => s + a.min, 0)), mins(w.activities.filter(a => a.part === "application").reduce((s, a) => s + a.min, 0))]);
  return `<article class="container br c2c" data-c2c-page="weeks">${head(T.PAGE.heads.weeks, `Twelve teaching weeks inside a four-month envelope: ${ins / 60} hours of structured instruction and ${app / 60} of application, ${(ins + app) / 60} learning hours in all. Every activity is counted once; nothing extra is hidden outside these hours.`)}${subnav("weeks")}
    ${tbl("The participant calendar", ["Week", "Question", "Mode", "Case", "Gate", "Instruction", "Application"], rows)}
    <p class="c2c-hint">Suggested schedule: ${esc(T.FACILITATOR.calendar)}</p>
    <section class="br-s" aria-labelledby="tt-h"><h2 id="tt-h">Transfer tasks</h2><p>Six tasks carry the method into another sector, and one optional extension. None reuses heat figures.</p>
      <ul class="he-list">${T.TRANSFER.map(t => `<li><strong>${esc(t.title)}</strong>${t.optional ? " (optional)" : ""}, in <a href="${B}weeks/${t.week}/">W${t.week.slice(1)}</a>: ${esc(t.decision)}</li>`).join("")}</ul></section>
    <section class="br-s" aria-labelledby="gt-h"><h2 id="gt-h">Four gates</h2><ul class="he-list">${T.GATES.map(g => `<li><strong>Gate ${g.id.slice(1)}</strong> (W${g.week.slice(1)}): ${esc(g.what)}</li>`).join("")}</ul></section>
  </article>`;
}
function weekPage(w) {
  const c = T.CASES[w.case], tr = T.TRANSFER.find(t => t.week === w.id), sec = T.MEMO.filter(m => m.week === w.id);
  const act = tbl("Activities, in minutes", ["Activity", "Part", "Minutes", "Output", "Roles"], w.activities.map(a => [esc(a.medium + ": " + a.what), esc(a.part), String(a.min), esc(a.output), esc(a.roles)]));
  const prev = T.WEEKS[w.n - 2], next = T.WEEKS[w.n];
  return `<article class="container br c2c" data-c2c-page="week" data-week="${w.id}">${head(`W${String(w.n).padStart(2, "0")} · ${w.title}`, w.capability, `${T.PAGE.eyebrow} / Week ${w.n}`)}${subnav("weeks")}
    <p class="c2c-meta">${esc(w.mode)} · 90 minutes of instruction and 210 of application · Practice case: <a href="${B}cases/${w.case}/">${esc(c.title)}</a>${w.gate ? ` · Gate ${w.gate.slice(1)}` : ""}</p>
    <div class="c2c-views" data-c2c-views><p class="c2c-viewnav" role="tablist" aria-label="Three ways into this lesson" hidden>${T.PAGE.views.map((v, i) => `<button type="button" role="tab" id="tab-${v.id}" aria-controls="${v.id}" aria-selected="${i === 0}"${i ? ' tabindex="-1"' : ""}>${esc(v.label)}</button>`).join("")}</p>
    <section class="br-s c2c-view" id="understand" role="tabpanel" aria-labelledby="tab-understand"><h2>${esc(T.PAGE.views[0].label)}</h2><p>${esc(w.explain)}</p>
      <p><strong>Units:</strong> ${esc(w.units)}</p><p class="c2c-formula"><strong>The rule:</strong> ${esc(w.formula)}</p>
      <h3>The calculation, step by step</h3><ol>${w.calc.steps.map(s => `<li>${esc(s)}</li>`).join("")}</ol>
      ${note("A common mistake", w.mistake.text, "watch")}<p>${esc(w.mistake.feedback)}</p></section>
    <section class="br-s c2c-view" id="try" role="tabpanel" aria-labelledby="tab-try"><h2>${esc(T.PAGE.views[1].label)}</h2>
      <p><strong>Predict first:</strong> ${esc(w.tryit.predict)}</p><p><strong>Then run it:</strong> ${esc(w.tryit.input)} <a href="${B}workspace/?case=${w.case}">Open the ${esc(c.short.toLowerCase())} case</a></p>
      <p><strong>Reverse one assumption:</strong> ${esc(w.tryit.reverse)}</p></section>
    <section class="br-s c2c-view" id="elsewhere" role="tabpanel" aria-labelledby="tab-elsewhere"><h2>${esc(T.PAGE.views[2].label)}</h2><p>${esc(w.elsewhere.prompt)} <a href="${B}workspace/?case=blank">Open a clean project</a> (no figures carried over).</p>
      <p>What changes:</p>${ul(w.elsewhere.changes)}
      ${tr ? `<div class="cs-card c2c-transfer"><h3>Transfer task: ${esc(tr.title)}${tr.optional ? " (optional)" : ""}</h3><p><strong>Decision:</strong> ${esc(tr.decision)}</p><p><strong>Payment mechanism:</strong> ${esc(tr.mechanism)}</p>${ul(tr.changes)}<p><strong>Evidence to gather:</strong> ${esc(tr.evidence)}</p></div>` : ""}</section></div>
    <section class="br-s" aria-labelledby="as-h"><h2 id="as-h">Assignment</h2><p>${esc(w.assignment)}</p><p><strong>Inclusion question:</strong> ${esc(w.inclusion)}</p>
      <p><strong>Output:</strong> ${esc(w.output)}</p>${sec.length ? `<p><strong>Memo sections this week adds to:</strong> ${esc(sec.map(s => s.title).join(", "))}.</p>` : ""}
      <h3>Optional AI challenge</h3><p class="c2c-prompt">${esc(w.ai.prompt)}</p><p><strong>Verify:</strong> ${esc(w.ai.verify)}</p><p><strong>Without AI:</strong> ${esc(w.ai.noAi)} Graded the same way.</p>
      <p><strong>Review question:</strong> ${esc(w.review)}</p>
      ${reveal("For assessors", `<p>${esc(w.assessor)}</p>`)}</section>
    <section class="br-s" aria-labelledby="ac-h"><h2 id="ac-h">The 300 minutes</h2>${act}</section>
    <nav class="c2c-pager" aria-label="Weeks">${prev ? `<a href="${B}weeks/${prev.id}/">Previous: W${String(prev.n).padStart(2, "0")} ${esc(prev.title)}</a>` : "<span></span>"}${next ? `<a href="${B}weeks/${next.id}/">Next: W${String(next.n).padStart(2, "0")} ${esc(next.title)}</a>` : ""}</nav>
  </article>`;
}

// ---------- workspace (the tool; c2c.js fills it) ----------
function workspace() {
  return `<article class="container br c2c c2c-ws" data-c2c-page="workspace">${head(T.PAGE.heads.workspace, "Choose a case or start a clean project. Change any input and the results, the gap and the ledgers update beside it. Nothing leaves this browser.")}${subnav("workspace")}
    <noscript>${note("Without JavaScript", "The workspace needs JavaScript. Every case page shows its full tables, and the downloads page has the workbook, the memo and the pitch for each case, and a blank workbook.", "watch")}</noscript>
    <div id="c2c-app" class="c2c-app" aria-busy="true"><p class="c2c-hint">Loading the workspace…</p></div>
  </article>`;
}

// ---------- methods ----------
function methods() {
  const R = T;
  const src = R.METHOD.sources.map(s => `<li><strong>${esc(s.title)}</strong>, ${esc(s.publisher)} (${esc(s.year)}). Used for: ${esc(s.use)} <span class="c2c-hint">${checked(s.id) ? "Checked against the original." : "Not yet checked against the original; read as a pointer only."}</span></li>`).join("");
  const persp = R.PERSPECTIVES.map(p => `<div class="cs-card c2c-persp"><h3>${esc(p.title)}</h3><p>${esc(p.right)}</p><ol>${p.questions.map(q => `<li>${esc(q)}</li>`).join("")}</ol><p><strong>Accepts as evidence:</strong> ${esc(p.accepts)}</p><p><strong>Follow-up:</strong> ${esc(p.followUp)}</p><p><strong>Revises a view when:</strong> ${esc(p.revise)}</p></div>`).join("");
  const loops = tbl("Six trigger, question and resolution loops", ["Trigger", "Question", "Resolution"], R.LOOPS.map(l => [esc(l.trigger), esc(l.question), esc(l.resolution.join("; "))]));
  const rub = tbl("Teaching rubric (weights total 100)", ["Component", "Weight"].concat(R.RUBRIC.levels), R.RUBRIC.rows.map(r => [esc(r.title), String(r.weight)].concat(r.anchors.map(esc))));
  const pl = R.PLANTED;
  return `<article class="container br c2c" data-c2c-page="methods">${head(T.PAGE.heads.methods, "The conventions every calculation follows, the words in plain language, how the committee rehearsal and AI register work, and how learning is assessed.")}${subnav("methods")}
    <section class="br-s" id="conventions" aria-labelledby="cv-h"><h2 id="cv-h">Calculation conventions</h2>${ul(R.METHOD.conventions)}<h3>Sources read for the conventions</h3><ul class="he-list">${src}</ul>${note("Limits", R.METHOD.limits)}</section>
    <section class="br-s" id="glossary" aria-labelledby="gl-h"><h2 id="gl-h">Glossary</h2><dl class="c2c-dl">${R.GLOSSARY.map(g => `<dt id="g-${g.id}">${esc(g.term)}</dt><dd>${esc(g.def)}</dd>`).join("")}</dl></section>
    <section class="br-s" id="committee" aria-labelledby="cm-h"><h2 id="cm-h">Committee rehearsal</h2><p>A rules-based rehearsal: each perspective asks its questions when the project shows its trigger. It is a rehearsal, not anyone's decision, and it never stands in for the people affected. Labels kept apart: ${esc(Object.values(R.REVIEW_KINDS).join("; "))}.</p>
      <div class="c2c-grid">${persp}</div>${loops}
      <h3>${esc(R.CLINIC.title)}</h3><ol>${R.CLINIC.steps.map(s => `<li>${esc(s)}</li>`).join("")}</ol><p>${esc(R.CLINIC.brief)}</p></section>
    <section class="br-s" id="ai" aria-labelledby="ai-h"><h2 id="ai-h">Using AI, optionally</h2><p>${esc(R.AI.intro)}</p>${note("Before you copy anything", R.AI.warning, "watch")}${ul(R.AI.rules)}
      <h3>Prompt templates</h3><dl class="c2c-dl">${R.AI.templates.map(t => `<dt>${esc(t.title)}</dt><dd class="c2c-prompt">${esc(t.text)}</dd>`).join("")}</dl>
      <h3>The verification register records</h3><p>${esc(R.AI.register.join("; "))}.</p><p>${esc(R.AI.noAi)}</p></section>
    <section class="br-s" id="planted" aria-labelledby="pl-h"><h2 id="pl-h">${esc(pl.title)}</h2><p class="c2c-tag c2c-tag--fic">${esc(pl.setting)}</p>
      <blockquote class="c2c-planted">${pl.text.map(t => `<p>${esc(t)}</p>`).join("")}</blockquote>
      <p>Find three errors before you open the answers.</p>${pl.errors.map((e, i) => reveal(`Answer ${i + 1}: ${e.label}`, `<p>${esc(e.answer)}</p>`)).join("")}</section>
    <section class="br-s" id="rubric" aria-labelledby="rb-h"><h2 id="rb-h">Assessment rubric</h2><p>${esc(R.RUBRIC.note)}</p>${rub}<p><strong>Sent back for revision regardless of total:</strong> ${esc(R.RUBRIC.flags.join(", "))}. ${esc(R.RUBRIC.flagNote)}</p></section>
    <section class="br-s" id="measures" aria-labelledby="ms-h"><h2 id="ms-h">Measuring learning</h2>
      ${[R.MEASURES.pre, R.MEASURES.post].map(m => `<h3>${esc(m.title)}</h3><p>${esc(m.text)}</p><ol>${m.questions.map(q => `<li>${esc(q)}</li>`).join("")}</ol>`).join("")}
      <h3>A transfer exercise</h3><p>${esc(R.MEASURES.transfer)}</p><h3>Follow-up at ${R.MEASURES.followUp.days.join(" and ")} days</h3><ol>${R.MEASURES.followUp.questions.map(q => `<li>${esc(q)}</li>`).join("")}</ol><p>${esc(R.MEASURES.followUp.note)}</p>
      <p><strong>Tracked alongside completion:</strong> ${esc(R.MEASURES.track.join(", "))}.</p></section>
  </article>`;
}

// ---------- facilitator ----------
function facilitator() {
  const R = T, FA = R.FACILITATOR, PR = R.PROGRAMME, VA = R.VALIDATION;
  const run = T.WEEKS.map(w => `<details class="c2c-run"><summary>W${String(w.n).padStart(2, "0")} · ${esc(w.title)} (${esc(w.mode)})</summary>${tbl(`Run sheet, week ${w.n}`, ["Activity", "Part", "Minutes", "Output", "Roles"], w.activities.map(a => [esc(a.medium + ": " + a.what), esc(a.part), String(a.min), esc(a.output), esc(a.roles)]))}<p><strong>Assessor guidance:</strong> ${esc(w.assessor)}</p></details>`).join("");
  const keys = T.ORDER.map(id => `<details class="c2c-run"><summary>${esc(T.CASES[id].title)}</summary>${ul(T.CASES[id].key)}</details>`).join("") + T.TRANSFER.map(t => `<details class="c2c-run"><summary>Transfer: ${esc(t.title)}</summary><p>${esc(t.key)}</p></details>`).join("");
  const budget = tbl("An illustrative delivery budget for one example cohort (USD, editable in the downloaded file)", ["Line", "Unit", "Quantity", "Rate (USD)", "Who pays", "Total"], PR.budget.map(b => [esc(b.line), esc(b.unit), String(b.qty), b.rate === null ? '<span class="c2c-na">Needs a quote</span>' : String(b.rate), b.payer === "host" ? "Host" : "Delivery partner", b.rate === null ? '<span class="c2c-na">Incomplete</span>' : F(b.qty * b.rate)]));
  return `<article class="container br c2c" data-c2c-page="facilitator">${head(T.PAGE.heads.facilitator, "Everything a facilitator needs to run the programme with a group, including from downloaded files without internet. Answer keys are kept here, apart from the participant downloads.")}${subnav("facilitator")}
    <p class="c2c-actions"><a class="btn btn--primary" href="${B}downloads/facilitator-pack.docx" download>Download the facilitator pack (Word)</a> <a class="btn btn--ghost" href="${B}downloads/programme-pack.docx" download>Programme design pack (Word)</a> <button type="button" class="btn btn--ghost" data-c2c-print hidden>Print this guide</button></p>
    <section class="br-s" id="cohort" aria-labelledby="co-h"><h2 id="co-h">Organising the cohort</h2><p>${esc(FA.groups)}</p><p>${esc(FA.calendar)}</p>
      <h3>Coaching</h3><p>${esc(FA.coaching.note)}</p>${ul(FA.coaching.slots)}<h3>Accessibility</h3>${ul(FA.accessibility)}<p>${esc(FA.offline)}</p></section>
    <section class="br-s" id="permissions" aria-labelledby="pe-h"><h2 id="pe-h">Live-project permissions checklist</h2><ul class="c2c-checks">${FA.permissions.map(p => `<li>${esc(p)}</li>`).join("")}</ul></section>
    <section class="br-s" id="runsheets" aria-labelledby="rs-h"><h2 id="rs-h">Run sheets, week by week</h2>${run}</section>
    <section class="br-s" id="clinic" aria-labelledby="cl-h"><h2 id="cl-h">Clinic script and coaching prompts</h2><ol>${FA.clinicScript.map(s => `<li>${esc(s)}</li>`).join("")}</ol><p>${esc(R.CLINIC.brief)}</p>${ul(FA.coachingPrompts)}</section>
    <section class="br-s" id="cards" aria-labelledby="cc-h"><h2 id="cc-h">Committee cards</h2><div class="c2c-grid">${R.PERSPECTIVES.map(p => `<div class="cs-card c2c-persp"><h3>${esc(p.title)}</h3><ol>${p.questions.map(q => `<li>${esc(q)}</li>`).join("")}</ol></div>`).join("")}</div></section>
    <section class="br-s" id="keys" aria-labelledby="ky-h"><h2 id="ky-h">Answer keys, with defensible alternatives</h2>${keys}<details class="c2c-run"><summary>${esc(R.PLANTED.title)}</summary>${ul(R.PLANTED.errors.map(e => `${e.label}: ${e.answer}`))}</details></section>
    <section class="br-s" id="feedback" aria-labelledby="fb-h"><h2 id="fb-h">Feedback and follow-up</h2><h3>Weekly feedback (anonymous)</h3><ol>${FA.feedback.map(q => `<li>${esc(q)}</li>`).join("")}</ol><h3>Follow-up at 30 and 90 days</h3><ol>${R.MEASURES.followUp.questions.map(q => `<li>${esc(q)}</li>`).join("")}</ol></section>
    <section class="br-s" id="programme" aria-labelledby="pg-h"><h2 id="pg-h">Programme design pack</h2>${ul(PR.concept)}
      ${tbl("What learners need, and where the Lab provides it", ["What learners need", "Where the Lab provides it"], PR.matrix.map(m => [esc(m.need), esc(m.feature)]))}
      ${tbl("Platform and AI tools", ["Tool", "Licence", "Cost basis", "No-cost substitute"], PR.tools.map(t => [esc(t.tool), esc(t.licence), esc(t.cost), esc(t.substitute)]))}
      ${tbl("Faculty roles and experience", ["Role", "Experience"], PR.roles.map(r => [esc(r.role), esc(r.experience)]))}
      <p>${esc(PR.budgetNote)}</p>${budget}<p class="c2c-hint">Cost per participant is shown only once every line has a rate. Travel lines are alternatives: a local or a travelling cohort.</p></section>
    <section class="br-s" id="validation" aria-labelledby="va-h"><h2 id="va-h">Human validation pack</h2><p class="c2c-tag">${esc(VA.status)}</p><p>Blinded tasks for: ${esc(VA.roles.join(", "))}.</p><ol>${VA.tasks.map(t => `<li>${esc(t)}</li>`).join("")}</ol><p>${esc(VA.finance)}</p><p>${esc(VA.domain)}</p><p><strong>Record:</strong> ${esc(VA.record.join(", "))}.</p></section>
  </article>`;
}

// ---------- downloads (files written at build from the case documents) ----------
function downloadsPage(made) {
  const dn = (id, name) => { const ext = name.slice(name.lastIndexOf(".")), stem = name.slice(0, name.lastIndexOf(".")).split("-").map(w => w[0].toUpperCase() + w.slice(1)).join("-"); return `${C.LAB.file}-${id === "" ? "" : (id === "blank" ? "Blank" : T.CASES[id].short.replace(/\W+/g, "-")) + "-"}${stem}${ext}`; };
  const lis = id => made[id].map(f => `<li><a href="${B}downloads/${id}/${f.name}" download="${esc(dn(id, f.name))}">${esc(f.name)}</a> <span class="c2c-hint">${esc(f.kind)}: ${esc(f.note)}</span></li>`).join("");
  return `<article class="container br c2c" data-c2c-page="downloads">${head(T.PAGE.heads.downloads, "Every file for every case, made from the same model as the pages. Real Word, Excel and PowerPoint files you can edit; no macros and no links to other files.")}${subnav("downloads")}
    <p class="c2c-hint">Your own project's files are made in your browser from the workspace (Download project pack). Nothing is uploaded.</p>
    <section class="br-s" id="blank" aria-labelledby="bl-h"><h2 id="bl-h">Blank project</h2><ul class="he-list">${lis("blank")}</ul></section>
    ${T.ORDER.map(id => `<section class="br-s" id="${id}" aria-labelledby="dl-${id}"><h2 id="dl-${id}">${esc(T.CASES[id].title)}</h2><p class="c2c-tag c2c-tag--fic">${esc(T.PAGE.modes.fixture)}</p><p><a class="btn btn--primary" href="${B}downloads/${id}-pack.zip" download="${esc(dn(id, "pack.zip"))}">Download the ${esc(T.CASES[id].short.toLowerCase())} pack (ZIP)</a></p><ul class="he-list">${lis(id)}</ul></section>`).join("")}
    <section class="br-s" id="facilitation" aria-labelledby="fa-h"><h2 id="fa-h">For facilitators and institutions</h2><ul class="he-list">
      <li><a href="${B}downloads/facilitator-pack.docx" download="${esc(dn("", "facilitator-pack.docx"))}">facilitator-pack.docx</a> <span class="c2c-hint">Schedule, run sheets, case briefs, answer keys, checklists, scripts, cards, rubric, feedback and follow-up forms.</span></li>
      <li><a href="${B}downloads/facilitator-example.docx" download="${esc(dn("", "facilitator-example.docx"))}">facilitator-example.docx</a> <span class="c2c-hint">A filled synthetic example of a cohort's week 6 record.</span></li>
      <li><a href="${B}downloads/programme-pack.docx" download="${esc(dn("", "programme-pack.docx"))}">programme-pack.docx</a> <span class="c2c-hint">An adaptable teaching resource: a programme concept, an example delivery plan, tools, roles and a validation pack.</span></li>
      <li><a href="${B}downloads/delivery-budget.csv" download="${esc(dn("", "delivery-budget.csv"))}">delivery-budget.csv</a> <span class="c2c-hint">An illustrative planning resource: a sample delivery budget in USD, with rates blank where a quote is needed.</span></li>
      <li><a href="${B}downloads/lessons.zip" download="${esc(dn("", "lessons.zip"))}">lessons.zip</a> <span class="c2c-hint">All twelve lessons as plain HTML for low bandwidth and offline use, with a blank worksheet.</span></li></ul></section>
  </article>`;
}

// ---------- facilitator and programme documents ----------
function facilitatorBlocks(filled) {
  const b = [{ h: 1, text: filled ? T.PAGE.full(T.PAGE.resources.example + " (week 6)") : T.PAGE.full(T.PAGE.resources.facilitator) }, { label: T.PAGE.pilot }];
  if (filled) {
    b.push({ label: "Synthetic: every role, answer and figure below is invented for the example. No real cohort or person." });
    b.push({ h: 2, text: "Week 6 record, group C (synthetic)" }, { table: [["Field", "Entry"], ["Case", "Cold storage (illustrative)"], ["Prediction before running", "Cover stays above 1 at 40% use"], ["Result", "Lowest cover ratio 0.60 at 40% use (from the model)"], ["Utilisation at cover 1", "About 52.1% (reverse stress)"], ["Economic benefit kept off the debt schedule", "Farmers' avoided spoilage"], ["Decision", "Proceed with conditions: one season of paid bookings first"], ["Dissent recorded", "Lender perspective: wants a reserve before drawing the full loan"], ["Gate 2 status", "Provisional: debt schedule reconciled; treasury months not yet checked"]], head: true });
    return b;
  }
  b.push({ h: 2, text: "Organising the cohort" }, { p: T.FACILITATOR.groups }, { p: T.FACILITATOR.calendar }, { p: T.FACILITATOR.coaching.note });
  b.push({ h: 2, text: "Twelve-week schedule" }, { table: [["Week", "Question", "Mode", "Gate", "Instruction", "Application"]].concat(T.WEEKS.map(w => [`W${String(w.n).padStart(2, "0")}`, w.title, w.mode, w.gate || "", "90 min", "210 min"])), head: true });
  T.WEEKS.forEach(w => { b.push({ h: 3, text: `Run sheet W${String(w.n).padStart(2, "0")}: ${w.title}` }, { table: [["Minutes", "Part", "Activity", "Output", "Roles"]].concat(w.activities.map(a => [String(a.min), a.part, a.medium + ": " + a.what, a.output, a.roles])), head: true }, { p: "Assignment: " + w.assignment }, { p: "Assessor guidance: " + w.assessor }); });
  b.push({ h: 2, text: "Case briefs" }); T.ORDER.forEach(id => { const c = T.CASES[id]; b.push({ h: 3, text: c.title }, { p: c.scene }, { p: "Decision: " + c.choice.question }); });
  b.push({ h: 2, text: "Answer keys (facilitator only)" }); T.ORDER.forEach(id => { b.push({ h: 3, text: T.CASES[id].title }); T.CASES[id].key.forEach(k => b.push({ p: k })); });
  T.TRANSFER.forEach(t => b.push({ p: `Transfer, ${t.title}: ${t.key}` })); T.PLANTED.errors.forEach(e => b.push({ p: `${T.PLANTED.title}, ${e.label}: ${e.answer}` }));
  b.push({ h: 2, text: "Live-project permissions checklist" }); T.FACILITATOR.permissions.forEach(p => b.push({ p: "☐ " + p }));
  b.push({ h: 2, text: "Group assignments (blank)" }, { table: [["Group", "Members (roles only)", "Project per member", "Live or synthetic track"]].concat([1, 2, 3, 4, 5].map(n => [String(n), "", "", ""])), head: true });
  b.push({ h: 2, text: "Clinic script" }); T.FACILITATOR.clinicScript.forEach(s => b.push({ p: s })); b.push({ p: T.CLINIC.brief });
  b.push({ h: 2, text: "Coaching prompts" }); T.FACILITATOR.coachingPrompts.forEach(s => b.push({ p: s }));
  b.push({ h: 2, text: "Coaching booking template" }, { table: [["Slot", "Learner (initials or role)", "Gate", "Question brought", "Notes kept by"]].concat([1, 2, 3, 4, 5, 6].map(n => [String(n), "", "", "", "Learner"])), head: true });
  b.push({ h: 2, text: "Committee cards" }); T.PERSPECTIVES.forEach(p => { b.push({ h: 3, text: p.title }, { p: p.right }); p.questions.forEach(q => b.push({ p: "• " + q })); });
  b.push({ h: 2, text: "Offline exercises" }, { p: T.FACILITATOR.offline }, { p: T.PLANTED.setting }); T.PLANTED.text.forEach(t => b.push({ p: t }));
  b.push({ h: 2, text: "Assessment rubric" }, { p: T.RUBRIC.note }, { table: [["Component", "Weight"].concat(T.RUBRIC.levels)].concat(T.RUBRIC.rows.map(r => [r.title, String(r.weight)].concat(r.anchors))), head: true }, { p: "Sent back for revision regardless of total: " + T.RUBRIC.flags.join(", ") + "." });
  b.push({ h: 2, text: "Feedback sheet (anonymous)" }); T.FACILITATOR.feedback.forEach(q => b.push({ p: q + " ______________________" }));
  b.push({ h: 2, text: "Follow-up form (30 and 90 days, voluntary)" }); T.MEASURES.followUp.questions.forEach(q => b.push({ p: q + " ______________________" })); b.push({ p: T.MEASURES.followUp.note });
  b.push({ h: 2, text: "Excel template" }, { p: "Use workbook.xlsx from the blank project download: every result is a live formula over the input cells." });
  return b;
}
function programmeBlocks() {
  const PR = T.PROGRAMME, VA = T.VALIDATION, b = [{ h: 1, text: T.PAGE.full(T.PAGE.resources.programmePack) }, { label: T.PAGE.pilot }, { h: 2, text: "Programme concept" }];
  PR.concept.forEach(p => b.push({ p }));
  b.push({ h: 2, text: "What learners need, and where the Lab provides it" }, { table: [["What learners need", "Where the Lab provides it"]].concat(PR.matrix.map(m => [m.need, m.feature])), head: true });
  b.push({ h: 2, text: "Week-by-week delivery plan" }, { table: [["Week", "Question", "Mode", "Gate"]].concat(T.WEEKS.map(w => [`W${String(w.n).padStart(2, "0")}`, w.title, w.mode, w.gate || ""])), head: true });
  b.push({ h: 2, text: "Platform and AI tools" }, { table: [["Tool", "Licence", "Cost basis", "No-cost substitute"]].concat(PR.tools.map(t => [t.tool, t.licence, t.cost, t.substitute])), head: true });
  b.push({ h: 2, text: "Faculty roles" }, { table: [["Role", "Experience required"]].concat(PR.roles.map(r => [r.role, r.experience])), head: true }, { p: "Faculty CVs, track record and references come from the delivering institution; none are supplied here." });
  b.push({ h: 2, text: "Delivery budget (USD)" }, { p: PR.budgetNote }, { table: [["Line", "Unit", "Quantity", "Rate", "Who pays"]].concat(PR.budget.map(x => [x.line, x.unit, String(x.qty), x.rate === null ? "Needs a quote" : String(x.rate), x.payer === "host" ? "Host" : "Delivery partner"])), head: true }, { p: `Participants: ${PR.participants}. Cost per participant is calculated only once every rate is filled in. Exchange date, if any conversion is used: not stated.` });
  b.push({ h: 2, text: "Human validation pack" }, { p: VA.status }); VA.tasks.forEach(t => b.push({ p: "• " + t })); b.push({ p: VA.finance }, { p: VA.domain });
  return b;
}
function lessonHtml(w) {
  const e = esc; return `<!doctype html><html lang="en"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width, initial-scale=1"><title>W${String(w.n).padStart(2, "0")} ${e(w.title)}</title><style>body{font:16px/1.55 system-ui,sans-serif;color:#16202B;background:#FAF7F2;max-width:42em;margin:1em auto;padding:0 1em}h1{font-size:1.5em}table{border-collapse:collapse}td,th{border-bottom:1px solid #E6DFD4;padding:4px 6px;text-align:left}</style></head><body>
<p>${e(T.PAGE.pilot)}</p><h1>W${String(w.n).padStart(2, "0")} · ${e(w.title)}</h1><p>${e(w.capability)}</p>
<h2>Understand it</h2><p>${e(w.explain)}</p><p>Units: ${e(w.units)}</p><p>Rule: ${e(w.formula)}</p><ol>${w.calc.steps.map(s => `<li>${e(s)}</li>`).join("")}</ol><p>Common mistake: ${e(w.mistake.text)} ${e(w.mistake.feedback)}</p>
<h2>Try it in heat</h2><p>${e(w.tryit.predict)}</p><p>${e(w.tryit.input)}</p><p>${e(w.tryit.reverse)}</p>
<h2>Apply it elsewhere</h2><p>${e(w.elsewhere.prompt)}</p><ul>${w.elsewhere.changes.map(c => `<li>${e(c)}</li>`).join("")}</ul>
<h2>Assignment</h2><p>${e(w.assignment)}</p><p>Inclusion: ${e(w.inclusion)}</p><p>Output: ${e(w.output)}</p><p>Review: ${e(w.review)}</p>
<h2>Activities</h2><table><tr><th>Minutes</th><th>Activity</th><th>Output</th></tr>${w.activities.map(a => `<tr><td>${a.min}</td><td>${e(a.medium + ": " + a.what)}</td><td>${e(a.output)}</td></tr>`).join("")}</table>
<p><small>${e(E.LABEL)}</small></p></body></html>\n`;
}
function worksheetHtml() {
  return `<!doctype html><html lang="en"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width, initial-scale=1"><title>Blank worksheet</title><style>body{font:16px/1.55 system-ui,sans-serif;max-width:42em;margin:1em auto;padding:0 1em}td,th{border:1px solid #999;padding:6px 8px;height:1.6em}table{border-collapse:collapse;width:100%}</style></head><body>
<h1>${esc(T.PAGE.full("Blank worksheet"))}</h1><p>${esc(T.PAGE.pilot)}</p>
<h2>Decision</h2><table><tr><th>Owner</th><td></td></tr><tr><th>Decision and date</th><td></td></tr><tr><th>Alternatives (including improving current operations)</th><td></td></tr><tr><th>Without the project</th><td></td></tr></table>
<h2>Cost book</h2><table><tr><th>Line</th><th>Quantity</th><th>Unit rate</th><th>Year(s)</th><th>Source and price date</th></tr>${"<tr><td></td><td></td><td></td><td></td><td></td></tr>".repeat(8)}</table>
<h2>Annual gap</h2><table><tr><th>Running cost a year</th><td></td></tr><tr><th>Budget line or receipts</th><td></td></tr><tr><th>Gap = running cost − budget</th><td></td></tr></table>
<h2>Unpaid time</h2><table><tr><th>Task</th><th>Hours</th><th>× times a year</th><th>× people</th><th>= person-hours</th><th>Who can decline?</th></tr>${"<tr><td></td><td></td><td></td><td></td><td></td><td></td></tr>".repeat(3)}</table>
<h2>Next 90 days</h2><table><tr><th>Action</th><th>Role</th><th>Due</th><th>Condition</th></tr>${"<tr><td></td><td></td><td></td><td></td></tr>".repeat(4)}</table>
<p><small>${esc(E.LABEL)}</small></p></body></html>\n`;
}

function makeDownloads() {
  const dir = path.join(ROOT, "fund/heat-finance-lab/downloads"), made = {};
  fs.mkdirSync(dir, { recursive: true });
  const put = (rel, data) => { const p = path.join(dir, rel); fs.mkdirSync(path.dirname(p), { recursive: true }); const buf = typeof data === "string" ? Buffer.from(data, "utf8") : Buffer.from(data); if (!fs.existsSync(p) || !fs.readFileSync(p).equals(buf)) fs.writeFileSync(p, buf); };
  for (const id of ["blank"].concat(T.ORDER)) {
    const doc = id === "blank" ? Object.assign(K.blank("market"), { id: "blank", caseId: "", title: "My project", currency: "", mode: "own", inputs: [{ id: "horizon", label: "Horizon", unit: "years", value: null }, { id: "rate", label: "Discount rate (real)", unit: "per year", value: null }], items: [], scenarios: [{ id: "base", label: "Base", overrides: {} }] }) : K.get(id);
    const words = T.forDocs(id === "blank" ? "own" : id), files = P.files(doc, words, "base");
    made[id] = files.filter(f => !/^csv\//.test(f.name)).concat([{ name: "registers.zip", kind: "ZIP", note: "The CSV registers." }]);
    files.forEach(f => { if (!/^csv\//.test(f.name)) put(`${id}/${f.name}`, f.data); });
    put(`${id}/registers.zip`, E.zip(files.filter(f => /^csv\//.test(f.name)).map(f => ({ name: f.name.slice(4), data: f.data }))));
    if (id !== "blank") put(`${id}-pack.zip`, P.pack(doc, words, "base"));
  }
  put("facilitator-pack.docx", E.docx(T.PAGE.full(T.PAGE.resources.facilitator), facilitatorBlocks(false)));
  put("facilitator-example.docx", E.docx(T.PAGE.full(T.PAGE.resources.example), facilitatorBlocks(true)));
  put("programme-pack.docx", E.docx(T.PAGE.full(T.PAGE.resources.programmePack), programmeBlocks()));
  put("delivery-budget.csv", E.csv([["line", "unit", "quantity", "rate_usd", "needs_quote", "who_pays", "cohort", "total_usd"]].concat(T.PROGRAMME.budget.map(b => [b.line, b.unit, b.qty, b.rate === null ? "" : b.rate, b.quote ? "yes" : "no", b.payer, b.cohort || "both", b.rate === null ? "" : b.qty * b.rate]))));
  put("lessons.zip", E.zip(T.WEEKS.map(w => ({ name: `${w.id}.html`, data: lessonHtml(w) })).concat([{ name: "blank-worksheet.html", data: worksheetHtml() }])));
  // the words each case's files are made from, fetched only when a reader asks the workspace for a file
  put("words.json", json(Object.fromEntries(["own"].concat(T.ORDER).map(id => [id, T.forDocs(id)]))));
  return made;
}

// the data the workspace script reads (case words it shows live; the documents themselves come from c2c-cases.js)
function wsDef() {
  const cases = {}; T.ORDER.forEach(id => { const c = T.CASES[id]; cases[id] = { title: c.title, short: c.short, sector: c.sector, choice: c.choice, shocks: c.shocks, compound: c.compound, reverse: c.reverse, metric: c.metric, unpaid: c.unpaid || null, sources: c.sources || null, indicator: c.indicator, groups: c.groups, inclusion: c.inclusion, fieldCheck: c.fieldCheck, changeCourse: c.changeCourse, reveal: c.reveal || null, financing: c.financing.map(f => f.name), unsuitable: c.unsuitable || null }; });
  return { base: B, labels: { pilot: T.PAGE.pilot, fictional: T.PAGE.fictional, modes: T.PAGE.modes, states: T.PAGE.states, decisions: T.PAGE.decisions, storage: T.PAGE.storage, notAdvice: T.PAGE.notAdvice },
    cases, order: T.ORDER, memo: T.MEMO, perspectives: T.PERSPECTIVES.map(p => ({ id: p.id, title: p.title, right: p.right, questions: p.questions, accepts: p.accepts, followUp: p.followUp, on: p.on })), loops: T.LOOPS, kinds: T.REVIEW_KINDS,
    ai: { intro: T.AI.intro, warning: T.AI.warning, templates: T.AI.templates, noAi: T.AI.noAi } };
}
// what the workspace page carries inline (what its first view needs), and the parts c2c.js fetches when a reader opens
// a case (workspace/case-<id>.json) or the committee, AI or memo tab (workspace/review.json)
function wsSplit() {
  const d = wsDef(), titles = Object.fromEntries(d.order.map(id => [id, d.cases[id].title]));
  return { inline: { base: d.base, labels: d.labels, order: d.order, titles, memo: d.memo, kinds: d.kinds }, cases: d.cases, review: { perspectives: d.perspectives, loops: d.loops, ai: d.ai } };
}
function writeWorkspaceData() {
  const dir = path.join(ROOT, "fund/heat-finance-lab/workspace"), sp = wsSplit(), put = (f, o) => { const p = path.join(dir, f), b = Buffer.from(json(o), "utf8"); fs.mkdirSync(dir, { recursive: true }); if (!fs.existsSync(p) || !fs.readFileSync(p).equals(b)) fs.writeFileSync(p, b); };
  Object.keys(sp.cases).forEach(id => put(`case-${id}.json`, sp.cases[id]));
  put("review.json", sp.review);
  return sp;
}

function page({ page: pg, write }) {
  const v = V(), css = `<link rel="stylesheet" href="/a-livable-future/wb-heat.css?v=${v}"><link rel="stylesheet" href="${B}c2c.css?v=${v}">`;
  const js = `<script src="${B}c2c-pages.js?v=${v}" defer></script>`;
  const slug = p => (B + p).replace(/^\/|\/$/g, "");
  write(slug(""), pg(slug(""), T.PAGE.title, T.PAGE.description, start(), css + js));
  write(slug("cases"), pg(slug("cases"), `${T.PAGE.heads.cases} · ${T.PAGE.title}`, "Six fictional teaching cases for climate project finance: a market, a school, cold storage, a factory, rented housing and heat warnings with insurance.", casesIndex(), css));
  T.ORDER.forEach(id => write(slug(`cases/${id}`), pg(slug(`cases/${id}`), `${T.CASES[id].title} · ${T.PAGE.title}`, `${T.CASES[id].choice.question} An illustrative teaching case with invented figures: the setting, the model, stress tests, ways to pay and who carries the cost.`, casePage(id), css + js)));
  write(slug("weeks"), pg(slug("weeks"), `${T.PAGE.heads.weeks} · ${T.PAGE.title}`, "Twelve teaching weeks, 60 learning hours, four gates and six transfer tasks: from a decision that needs money to a defended funding request.", weeksIndex(), css));
  T.WEEKS.forEach(w => write(slug(`weeks/${w.id}`), pg(slug(`weeks/${w.id}`), `W${String(w.n).padStart(2, "0")} ${w.title} · ${T.PAGE.title}`, `${w.capability} Ninety minutes of instruction and 210 of application, in three views: understand it, try it in heat, apply it elsewhere.`, weekPage(w), css + js)));
  write(slug("workspace"), pg(slug("workspace"), `${T.PAGE.heads.workspace} · ${T.PAGE.title}`, "An editable model for a climate project: cash flows, the annual gap, ledgers, stress tests, capital, unpaid time, a committee rehearsal and downloadable files. Nothing leaves your browser.",
    workspace(), css + `<script>window.C2C_DEF=${json(writeWorkspaceData().inline)}</script><script src="${B}c2c-core.js?v=${v}" defer></script><script src="${B}c2c.js?v=${v}" defer></script>`));
  write(slug("methods"), pg(slug("methods"), `${T.PAGE.heads.methods} · ${T.PAGE.title}`, "Calculation conventions, a plain-language glossary, the committee rehearsal, optional AI use with a verification register, a planted-error exercise and the teaching rubric.", methods(), css + js));
  write(slug("facilitator"), pg(slug("facilitator"), `${T.PAGE.heads.facilitator} · ${T.PAGE.title}`, "Run the programme with a group: an adaptable schedule, run sheets, answer keys, permissions checklist, clinic script, committee cards, rubric, programme design pack and validation pack.", facilitator(), css + js));
  const made = makeDownloads();
  write(slug("downloads"), pg(slug("downloads"), `${T.PAGE.heads.downloads} · ${T.PAGE.title}`, "Editable Word, Excel and PowerPoint files for every teaching case and a blank project, the facilitator and programme packs, and plain HTML lessons for offline use.", downloadsPage(made), css));
  console.log(`  heat finance lab: ${T.PAGE.routes.length} routes, ${T.ORDER.length} cases, ${T.WEEKS.length} weeks, ${Object.values(made).reduce((n, a) => n + a.length, 0)} case files`);
  // the earlier address: a hand-over for every page, a byte copy of every download (tools/moved.js), and the manifest
  const MV = require("./moved.js"), man = [];
  for (const old of Object.keys(MV.TREES)) if (MV.TREES[old] === B.slice(1)) man.push(...MV.writeTree(old));
  const mf = path.join(ROOT, "research/2026-12/heat-finance-lab/migration.json");
  fs.mkdirSync(path.dirname(mf), { recursive: true }); fs.writeFileSync(mf, JSON.stringify({ note: "Generated by tools/build-heat-finance-lab.js from the built pages; checked by tools/check-heat-finance-lab-pages.js.", pages: man.filter(m => m.kind === "page").length, files: man.filter(m => m.kind === "file").length, entries: man }, null, 1) + "\n");
  console.log(`  heat finance lab: ${man.filter(m => m.kind === "page").length} hand-overs and ${man.filter(m => m.kind === "file").length} download copies at the earlier address`);
}

// ---------- links on other pages ----------
const strip = (h, m) => h.replace(new RegExp(`<!--${m}-->[\\s\\S]*?<!--/${m}-->\\n?`, "g"), "");
const put = (h, m, block, at) => { const i = at(h); return i < 0 ? h : h.slice(0, i) + `<!--${m}-->${block}<!--/${m}-->\n` + h.slice(i); };
// solution and setting pages that match a case: the case's sector, by page address
const CASE_LINKS = { market: ["market-heat/index.html"], factory: ["factory-heat/index.html"], school: [], storage: ["understand/food-and-agriculture/index.html"], housing: [], warning: ["paying-when-heat-strikes/insurance/index.html"] };
function context() {
  const rw = (rel, f) => { const file = path.join(ROOT, rel); if (!fs.existsSync(file)) return false; const a = fs.readFileSync(file, "utf8"), b = f(a); if (b !== a) fs.writeFileSync(file, b); return true; };
  const end = x => x.lastIndexOf("</main>"); let n = 0;
  const box = (h, t, href, link) => `<aside class="container cs-card c2c-link"><p class="cs-note__label">${esc(h)}</p><p>${esc(t)} <a href="${href}">${esc(link)}</a></p></aside>`;
  if (rw("fund/index.html", h => put(strip(h, "c2c-fund"), "c2c-fund", box("Learn it with a case", `${T.PAGE.title} takes a climate project from its first assumption to a funding decision, with ${T.NCASES === 6 ? "six" : T.NCASES} illustrative heat cases or your own project.`, B, `Explore the ${T.PAGE.short}`), end))) n++;
  if (rw("plan/investment/review/index.html", h => put(strip(h, "c2c-review"), "c2c-review", box("Practise the financial case", "Build the cash flows, the annual gap and the debt schedule behind a funding case, and rehearse a committee.", B + "workspace/?case=blank", `Open the ${T.PAGE.short} workspace`), end))) n++;
  for (const [id, rels] of Object.entries(CASE_LINKS)) for (const rel of rels) if (rw(rel, h => put(strip(h, "c2c-case"), "c2c-case", box("A teaching case", `${T.CASES[id].title}: ${T.CASES[id].choice.question}`, `${B}cases/${id}/`, `Practise financing this intervention in the ${T.PAGE.short}`), end))) n++;
  console.log(`  heat finance lab: links on ${n} pages`);
}

// ---------- llms-full.txt ----------
function md() { return T.llms(); }

module.exports = { page, context, md, figures, wsDef, wsSplit, facilitatorBlocks, programmeBlocks, CASE_LINKS };
