// Common Shade: "Assess a heat investment" (/plan/investment/ and its seven pages, plus six sector workbooks).
// Words and definitions: tools/heat-investment-text.js. Rules: plan/investment/core.js. Page script:
// plan/investment/investment.js. Styles: plan/investment/investment.css.
// Every page is a blank worksheet that prints and reads without JavaScript; with JavaScript the same fields are bound to
// the visitor's own assessment, kept in this browser only. Nothing here is a worked example: no field is prefilled and no
// public file holds an answer. The method's lines rest on staged sources (batch 2026-12-heat-investment) and show their
// source only once found() confirms the terms; a row whose source did not pass shows as Common Shade's design choice.
//   page({ page, write })   all routes, called by tools/build-pages.js
//   md(SITE)                the llms-full.txt section
//   capabilities()          the capability manifest (also written to docs/phase-5a-capabilities.md by this builder)
"use strict";
const fs = require("fs"), path = require("path");
const ROOT = path.join(__dirname, "..");
const T = require("./heat-investment-text.js"), H = require("../plan/investment/core.js"), G = require("./source-gate.js");
const esc = s => String(s == null ? "" : s).replace(/[&<>"]/g, c => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;" }[c]));
const V = () => (fs.readFileSync(path.join(ROOT, "index.html"), "utf8").match(/styles\.css\?v=(\d+)/) || [, "1"])[1];
const SITE = "https://beattheheat.asia";

// ---------- method gate ----------
function trace() {
  return T.TRACE.map(t => {
    const src = t.basis ? G.get(t.basis) : null, alt = t.alt ? G.get(t.alt) : null;
    let shown = !!(t.basis && G.found(t.basis, t.terms)), use = src;
    if (!shown && t.alt && G.found(t.alt, t.terms)) { shown = true; use = alt; }
    return Object.assign({}, t, { shown, src: shown ? use : null, held: !!t.basis && !shown });
  });
}
function domainBasis(d) {
  const b = d.basis, ok = b.src && G.found(b.src, b.terms || []);
  return { ok, src: ok ? G.get(b.src) : null, why: ok ? b.why : (b.src ? "Common Shade design choice: " + b.why.replace(/^Common Shade design choice: /, "") : b.why) };
}
const srcLink = s => s ? `<a href="${esc(s.url)}" rel="noopener" target="_blank">${esc((s.publisher ? s.publisher + ": " : "") + s.title)}${s.year ? ", " + esc(s.year) : ""}<span class="visually-hidden"> (opens in a new tab)</span></a>` : "";

// ---------- fields: the worksheet and the form are one ----------
const fid = p => "hia-" + p.replace(/[^a-z0-9]+/gi, "-");
const STATE_OPTS = () => H.STATES.map(s => `<option value="${s}">${esc(T.METHOD_TEXT.states[s])}</option>`).join("");
function text(p, label, hint, rows) {
  const id = fid(p);
  return `<p class="hia-f"><label for="${id}">${esc(label)}</label>${hint ? `<span class="hia-hint" id="${id}-h">${esc(hint)}</span>` : ""}${rows ? `<textarea id="${id}" data-f="${esc(p)}" rows="${rows}" maxlength="600"${hint ? ` aria-describedby="${id}-h"` : ""}></textarea>` : `<input id="${id}" type="text" data-f="${esc(p)}" maxlength="160"${hint ? ` aria-describedby="${id}-h"` : ""}>`}</p>`;
}
function select(p, label, opts) { const id = fid(p); return `<p class="hia-f hia-f--s"><label for="${id}">${esc(label)}</label><select id="${id}" data-f="${esc(p)}"><option value="">Not answered</option>${opts.map(([v, l]) => `<option value="${esc(v)}">${esc(l)}</option>`).join("")}</select></p>`; }
function stateSel(p, label) { const id = fid(p); return `<p class="hia-f hia-f--s"><label for="${id}">${esc(label || "How sure is this?")}</label><select id="${id}" data-f="${esc(p)}">${STATE_OPTS()}</select></p>`; }
function check(p, label) { const id = fid(p); return `<p class="hia-f hia-f--c"><input id="${id}" type="checkbox" data-f="${esc(p)}"> <label for="${id}">${esc(label)}</label></p>`; }

// ---------- shared pieces ----------
const PRIV = `<p class="hia-priv">${esc(T.OPEN.privacy)}</p>`;
function bar() {
  return `<div class="hia-bar cs-card" id="hia-bar" hidden>
    <p class="hia-bar__now"><span id="hia-which">No assessment open.</span> <span class="hia-mode" id="hia-mode"></span></p>
    <p class="hia-row"><label for="hia-pick" class="visually-hidden">Open an assessment</label><select id="hia-pick"></select>
      <button type="button" class="btn" id="hia-new">New assessment</button>
      <button type="button" class="btn" id="hia-save" disabled>Save in this browser</button>
      <button type="button" class="btn btn--ghost" id="hia-temp" aria-pressed="false">Temporary: do not save</button></p>
    <details class="hia-more"><summary>Download, import or delete</summary>
      <p class="hia-row"><button type="button" class="btn btn--ghost" id="hia-export">Download as JSON</button>
        <label class="btn btn--ghost hia-file" for="hia-import">Import a JSON file</label><input id="hia-import" type="file" accept="application/json,.json" class="visually-hidden">
        <button type="button" class="btn btn--ghost" id="hia-delete">Delete this assessment</button></p>
      <div id="hia-preview" hidden></div></details>
    <div class="cs-note cs-note--watch" id="hia-scope" hidden><p class="cs-note__label">Before saving</p><p>Saving keeps this assessment in this browser on this device, and nowhere else. Anyone using this browser can open it. Describe groups by their role or work, never by name, and leave out contact details, health histories and exact addresses. You can download it as a file, and delete it at any time.</p><p class="hia-row"><button type="button" class="btn" id="hia-scope-ok">Save in this browser</button> <button type="button" class="btn btn--ghost" id="hia-scope-no">Not now</button></p></div>
    <p class="hia-status" id="hia-status" role="status" aria-live="polite"></p></div>`;
}
function head(r, eyebrow, lede) {
  return `<header class="br-head hia-head"><p class="eyebrow">${esc(eyebrow || "Act · Plan a response")}</p><h1 class="pg-h1">${esc(r.h1)}</h1>${lede ? `<p class="pg-lede">${esc(lede)}</p>` : ""}${PRIV}</header>`;
}
function subnav(key) {
  const items = [["home", "Start"], ["gender", "A. Who can use it"], ["sectors", "B. Sector workbooks"], ["compare", "C. Compare options"], ["warnings", "D. Warning to action"], ["indicators", "E. What to measure"], ["note", "The note"], ["method", "How this works"]];
  return `<nav class="hia-nav" aria-label="Assess a heat investment"><ul>${items.map(([k, l]) => { const r = T.ROUTES.find(x => x.key === k); return `<li><a href="${r.path}"${k === key ? ' aria-current="page"' : ""}${k === "method" ? ' class="hia-method-link"' : ""}>${esc(l)}</a></li>`; }).join("")}</ul></nav>`;
}
const noJs = `<noscript><div class="cs-note cs-note--watch"><p class="cs-note__label">Without JavaScript</p><p>${esc(T.OPEN.noJs)}</p></div></noscript>`;
const methodLine = `<p class="hia-mline"><a class="hia-method-link" href="${T.BASE}method/">How this assessment works</a> · Method version ${esc(T.METHOD.version)}, reviewed ${esc(T.METHOD.reviewed)}.</p>`;
const printBtn = `<p class="hia-row hia-noprint"><button type="button" class="btn btn--ghost" data-hia-print hidden>Print this worksheet</button></p>`;

// ---------- pages ----------
function home(r) {
  const quick = T.QUICK.map(q => `<fieldset class="hia-q cs-card" data-quick="${q.id}"><legend>${esc(q.q)}</legend>
      ${q.answers.map(([v, l, follow, mod]) => `<p class="hia-f hia-f--c"><input type="radio" name="hia-quick-${q.id}" id="hia-quick-${q.id}-${v}" value="${v}" data-follow="${esc(follow)}" data-mod="${esc(T.ROUTES.find(x => x.key === mod).path)}"> <label for="hia-quick-${q.id}-${v}">${esc(l)}</label></p>`).join("")}
      <div class="hia-follow" data-follow-for="${q.id}"><noscript><ul class="he-list">${q.answers.map(([, l, follow, mod]) => `<li>${esc(l)}: ${esc(follow)} <a href="${T.ROUTES.find(x => x.key === mod).path}">${esc(T.ROUTES.find(x => x.key === mod).h1)}</a></li>`).join("")}</ul></noscript></div></fieldset>`).join("");
  const tasks = T.CAPS.map(c => { const rt = T.ROUTES.find(x => x.key === c.key); return `<li><a href="${rt.path}"><b>${esc(c.action)}</b></a>: ${esc(c.question)} <span class="hia-hint">You get: ${esc(c.output)}.</span></li>`; }).join("") +
    `<li><a href="${T.BASE}note/"><b>Review the investment note</b></a>: What is decided, what is open, and what evidence comes next? <span class="hia-hint">You get: a draft for local review, printable and downloadable, built only from what you entered.</span></li>`;
  return `<article class="container br hia" data-hia-page="home">
    ${head(r, "Act · Plan a response", T.OPEN.lede)}${subnav("home")}${noJs}${bar()}
    <section class="br-s" aria-labelledby="hia-first-h"><h2 id="hia-first-h">${esc(T.OPEN.first)}</h2>
      ${text("keep", "The service, livelihood or place that needs to keep working", T.OPEN.firstHint, 3)}
      <div class="hia-start"><p class="hia-f hia-f--s"><label for="hia-sector">Or start from a sector</label><select id="hia-sector" data-f="sector"><option value="">Choose a sector</option>${T.SECTOR_LIST.map(s => `<option value="${s.slug}">${esc(s.name)}</option>`).join("")}</select></p>
      <p class="hia-hint" id="hia-from" hidden></p></div>
      ${text("decision", "The decision this assessment supports", "For example, which of two or three options to fund, or how to change a design. Say who decides.", 2)}
      ${text("current", "Current practice", "What happens now, without the investment. The comparison uses it as the reference.", 2)}
      ${text("horizon", "Time horizon", "The period the decision covers, such as the next three hot seasons.")}
      ${text("setting", "Setting and scale", "The kind of place and its scale (household, neighbourhood, city). Not an exact address.")}
    </section>
    <section class="br-s" aria-labelledby="hia-quick-h"><h2 id="hia-quick-h">The quick route: three questions</h2>
      <p>These are the three questions of the earlier check on each action in Plan a response. Each answer opens one next question and the part of the assessment that takes it further.</p>${quick}</section>
    <section class="br-s" aria-labelledby="hia-tasks-h"><h2 id="hia-tasks-h">Five tasks, in order</h2>
      <p>Each task stands on its own. Doing them in order lets each one use what the one before found.</p>
      <ol class="hia-tasks">${tasks}</ol></section>
    <section class="br-s" aria-labelledby="hia-what-h"><h2 id="hia-what-h">What this is, and is not</h2>
      <p>A structured aid for a team preparing or reviewing a heat investment. ${esc(T.METHOD_TEXT.limits)}</p>${methodLine}</section>
  </article>`;
}

function gender(r) {
  const doms = T.DOMAINS.map((d, i) => { const b = domainBasis(d); return `<fieldset class="hia-dom cs-card" id="dom-${d.id}"><legend><span class="hia-n">${i + 1}</span> ${esc(d.title)}</legend>
      <p class="hia-qq">${esc(d.q)}</p><p class="hia-hint">${esc(d.follow)}</p>
      ${text(`domains.${d.id}.answer`, "What the team knows", "", 3)}
      <div class="hia-pair">${stateSel(`domains.${d.id}.state`)}${check(`domains.${d.id}.barrier`, "This is a barrier the design could change")}</div>
      ${text(`domains.${d.id}.reason`, "If not applicable, why", "")}
      ${text(`domains.${d.id}.evidence`, "Evidence the team holds", "Evidence that could help: " + d.evidence, 2)}
      <details class="hia-why"><summary>Kind of response, and where this question comes from</summary><p>${esc(d.response)}</p><p class="hia-hint">${b.src ? `From ${srcLink(b.src)}. ` : ""}${esc(b.why)}</p></details></fieldset>`; }).join("");
  return `<article class="container br hia" data-hia-page="gender">
    ${head(r, "Assess a heat investment · A", "Find what stops some people from using the protection, and what in the design could change it.")}${subnav("gender")}${noJs}${bar()}
    <section class="br-s" aria-labelledby="hia-g-intro"><h2 id="hia-g-intro">Before the questions</h2>
      <p>This is a design review, not a scoring of people. Describe groups by role, work or setting (for example, women harvest workers on daily wages), never by name. Answers stay with the team.</p>
      <div class="cs-note cs-note--limit"><p class="cs-note__label">Not a formal category</p><p>ADB assigns a gender category to its own projects under its own guidelines. This review assigns no category and certifies nothing; it asks what in the design could change.</p></div>
      ${text("missing", "Whose experience is missing from what the team knows?", "Name the groups, not people, and how the team could learn from them.", 3)}</section>
    <section class="br-s" aria-labelledby="hia-g-groups"><h2 id="hia-g-groups">Groups and their hours</h2>
      <p>List the groups the investment is meant for, and the hours each cannot avoid heat. A period that ends before it starts runs past midnight.</p>
      <div id="hia-groups" class="hia-list"></div><p class="hia-row hia-js"><button type="button" class="btn btn--ghost" id="hia-add-group" hidden>Add a group</button></p>
      <div id="hia-periods" class="hia-list"></div><p class="hia-row hia-js"><button type="button" class="btn btn--ghost" id="hia-add-period" hidden>Add a time period</button></p>
      <p class="hia-hint" id="hia-covered" role="status"></p>
      <table class="hia-blank hia-print-only"><caption>Time periods (blank worksheet)</caption><thead><tr><th scope="col">Group</th><th scope="col">Start</th><th scope="col">End</th><th scope="col">Activity</th><th scope="col">Paid</th><th scope="col">Care</th><th scope="col">Protection</th></tr></thead><tbody>${"<tr><td></td><td></td><td></td><td></td><td></td><td></td><td></td></tr>".repeat(4)}</tbody></table></section>
    <section class="br-s" aria-labelledby="hia-g-dom"><h2 id="hia-g-dom">Ten questions</h2>
      <p>For each, record what the team knows and how sure it is. A barrier the team marks becomes a draft design change below; an unknown becomes a question to answer; conflicting evidence becomes an item to review. Nothing is accepted for the team.</p>${doms}</section>
    <section class="br-s" aria-labelledby="hia-g-rev"><h2 id="hia-g-rev">Design revision table</h2>
      <p>Each change records the barrier, who it affects, the evidence, what was planned before, what is proposed, who decides, the budget line and how it will be checked. Only changes the team accepts pass to the note and the plan.</p>
      <div id="hia-items" aria-live="polite"></div><div id="hia-changes" class="hia-list"></div>
      <table class="hia-blank hia-print-only"><caption>Design changes (blank worksheet)</caption><thead><tr><th scope="col">Barrier</th><th scope="col">Who it affects</th><th scope="col">Proposed change</th><th scope="col">Who decides</th><th scope="col">Budget line</th><th scope="col">Status</th></tr></thead><tbody>${"<tr><td></td><td></td><td></td><td></td><td></td><td></td></tr>".repeat(4)}</tbody></table></section>
    ${printBtn}${methodLine}
  </article>`;
}

function sectorsIndex(r) {
  return `<article class="container br hia" data-hia-page="sectors">
    ${head(r, "Assess a heat investment · B", "Six workbooks, each with a climate, a sector and a gender assessment for one service or livelihood.")}${subnav("sectors")}
    <ul class="hia-cards">${T.SECTOR_LIST.map(s => `<li class="cs-card"><h2 class="hia-ct"><a href="${T.BASE}sectors/${s.slug}/">${esc(s.name)}</a></h2><p>${esc(s.decision)}</p><p class="hia-hint">Unit of analysis: ${esc(s.unit)}.</p></li>`).join("")}</ul>
    <p>Six sectors because the project document behind this method names them as sectors its assessments may include. Each workbook asks for the climate figure in its own terms, and keeps hazard, exposure, vulnerability and capacity apart.</p>${methodLine}
  </article>`;
}

function sector(s) {
  const r = { h1: s.name + ": a sector workbook" }, p = `sectorData.${s.slug}`;
  return `<article class="container br hia" data-hia-page="sector" data-sector="${s.slug}">
    ${head(r, "Assess a heat investment · B · Sector workbooks", s.decision)}${subnav("sectors")}${noJs}${bar()}
    <section class="br-s" aria-labelledby="hia-s-unit"><h2 id="hia-s-unit">The unit of analysis</h2><p>${esc(s.unit)}.</p>
      ${text("boundaries", "Boundaries of this assessment", "What is inside and outside the assessment, in the team's words.", 2)}</section>
    <section class="br-s" aria-labelledby="hia-s-climate"><h2 id="hia-s-climate">Climate assessment</h2>
      ${T.CLIMATE.map(([k, q]) => `<div class="hia-item">${text(`${p}.climate.${k}.answer`, q, "", 2)}${stateSel(`${p}.climate.${k}.state`)}</div>`).join("")}
      <p class="hia-hint">Compound failures to test in this sector: ${s.pairs.map(([a, b]) => `${esc(a)} with ${esc(b.toLowerCase())}`).join("; ")}.</p></section>
    <section class="br-s" aria-labelledby="hia-s-sector"><h2 id="hia-s-sector">Sector assessment</h2>
      ${s.prompts.map((q, i) => `<div class="hia-item">${text(`${p}.sector.p${i + 1}.answer`, q, "", 2)}${stateSel(`${p}.sector.p${i + 1}.state`)}</div>`).join("")}
      <p class="hia-hint">Evidence that could help: ${esc(s.evidence)}</p>
      <h3 class="hia-h3">Ways to respond</h3><ul class="he-list">${s.pathways.map(([k, d]) => `<li><b>${esc(k)}</b>: ${esc(d)}.</li>`).join("")}</ul>
      <p class="hia-hint">An operational change is listed so that a capital investment is never the only option compared.</p></section>
    <section class="br-s" aria-labelledby="hia-s-gender"><h2 id="hia-s-gender">Gender assessment</h2>
      <div class="hia-item">${text(`${p}.gender.g1.answer`, s.gender, "", 3)}${stateSel(`${p}.gender.g1.state`)}</div>
      <div class="hia-item">${text(`${p}.gender.g2.answer`, "The critical issue in this sector: " + s.critical, "", 2)}${stateSel(`${p}.gender.g2.state`)}</div>
      <p>The ten questions in <a href="${T.BASE}gender/">Who can use the investment?</a> go further, for any sector.</p></section>
    <section class="br-s" aria-labelledby="hia-s-run"><h2 id="hia-s-run">Delivery, running and upkeep</h2>
      ${s.delivery.map((q, i) => `<div class="hia-item">${text(`${p}.sector.d${i + 1}.answer`, q, "", 2)}${stateSel(`${p}.sector.d${i + 1}.state`)}</div>`).join("")}
      <div class="hia-item">${text(`${p}.sector.m1.answer`, s.maintain, "", 2)}${stateSel(`${p}.sector.m1.state`)}</div></section>
    <section class="br-s" aria-labelledby="hia-s-ind"><h2 id="hia-s-ind">What could be measured</h2>
      <ul class="he-list">${s.indicators.map(id => { const d = T.INDICATORS.find(x => x.id === id); return `<li><a href="${T.BASE}indicators/#${id}">${esc(d.name)}</a></li>`; }).join("")}</ul></section>
    ${printBtn}${methodLine}
  </article>`;
}

function compare(r) {
  const crit = T.CRITERIA.map(c => `<tr><th scope="row">${esc(c.name)}<span class="hia-hint">${esc(c.dir)}</span></th><td>${esc(c.least)}</td><td>${esc(c.mid)}</td><td>${esc(c.most)}</td></tr>`).join("");
  const blank = `<table class="hia-blank"><caption>Options against criteria (blank worksheet)</caption><thead><tr><th scope="col">Criterion</th><th scope="col">Current practice</th><th scope="col">Option 1</th><th scope="col">Option 2</th><th scope="col">Weight</th></tr></thead><tbody>${T.CRITERIA.map(c => `<tr><th scope="row">${esc(c.name)}</th><td></td><td></td><td></td><td></td></tr>`).join("")}</tbody></table>`;
  return `<article class="container br hia" data-hia-page="compare">
    ${head(r, "Assess a heat investment · C", "Compare two or three options with current practice: conditions first, then evidence, then weights, then the tests that could change the order.")}${subnav("compare")}${noJs}${bar()}
    <section class="br-s" aria-labelledby="hia-c-1"><h2 id="hia-c-1">1. Agree what is being compared</h2>
      <p>${esc(T.MCDA.intro)}</p>
      ${text("compare.objective", "The common objective", "What every option is meant to achieve, for whom, at what scale and by when.", 2)}
      ${check("compare.confirmed", "The team confirms the options answer the same decision, and no two criteria count the same thing")}
      <div id="hia-options" class="hia-list"></div><p class="hia-row hia-js"><button type="button" class="btn btn--ghost" id="hia-add-option" hidden>Add an option</button></p>
      <p class="hia-hint">Current practice is one of the options and the reference. At most three options. From your solutions shortlist: <span id="hia-shortlist">none</span>.</p></section>
    <section class="br-s" aria-labelledby="hia-c-2"><h2 id="hia-c-2">2. Conditions before any weight</h2>
      <p>An option that does not meet one of these is redesigned or set aside, never balanced against a lower cost. Not applicable needs a reason.</p>
      <ul class="he-list">${T.GATES.map(([, n, q]) => `<li><b>${esc(n)}</b>: ${esc(q)}</li>`).join("")}</ul><div id="hia-gates"></div></section>
    <section class="br-s" aria-labelledby="hia-c-3"><h2 id="hia-c-3">3. Evidence for each criterion</h2>
      <p>Set the least and most preferred levels for each criterion before scoring any option, so that adding an option never changes another's value. A measured criterion uses a straight line between them: value = 100 x (observed - least) / (most - least). A value outside the two levels is refused unless the team records why it accepts the nearest end. A rubric criterion takes a value from 0 to 100 that the team agrees, with the middle level described in words first.</p>
      <div class="hia-scroll" role="region" aria-label="Criteria and anchors" tabindex="0"><table class="hia-crit"><caption>Eleven criteria and the levels that anchor them</caption><thead><tr><th scope="col">Criterion</th><th scope="col">Least preferred</th><th scope="col">Middle level</th><th scope="col">Most preferred</th></tr></thead><tbody>${crit}</tbody></table></div>
      <details class="hia-why"><summary>What each criterion covers</summary><dl class="hia-dl">${T.CRITERIA.map(c => `<dt>${esc(c.name)}</dt><dd>${esc(c.def)} ${esc(c.note)}</dd>`).join("")}</dl></details>
      <div id="hia-matrix"></div><noscript>${blank}</noscript><div class="hia-print-only">${blank}</div></section>
    <section class="br-s" aria-labelledby="hia-c-4"><h2 id="hia-c-4">4. Weights, and what they mean</h2>
      <p>${esc(T.MCDA.swing)}</p><p class="hia-hint">${esc(T.MCDA.additive)}</p><div id="hia-weights"></div></section>
    <section class="br-s" aria-labelledby="hia-c-5"><h2 id="hia-c-5">5. Result and tests</h2>
      <p class="hia-hint">${esc(T.MCDA.points)} ${esc(T.MCDA.bounds)}</p>
      <div id="hia-result" aria-live="polite"><p>Nothing is computed until the conditions, evidence and weights above are entered.</p></div>
      <p class="hia-hint">${esc(T.MCDA.tests)}</p>
      <dl class="hia-dl">${Object.entries(T.MCDA.readings).map(([k, v]) => `<dt>${esc(k)}</dt><dd>${esc(v)}</dd>`).join("")}</dl></section>
    ${printBtn}${methodLine}
  </article>`;
}

function warnings(r) {
  const st = T.STAGE_LIST.map((s, i) => `<fieldset class="hia-dom cs-card" id="stage-${s.id}"><legend><span class="hia-n">${i + 1}</span> ${esc(s.name)}</legend>
      <p class="hia-qq">${esc(s.q)}</p><p class="hia-hint">${esc(s.note)}</p>
      <div class="hia-pair">${select(`warning.stages.${s.id}.plan`, "In planning", H.PLAN_STAGE.map(k => [k, T.WARN.plan[k]]))}${select(`warning.stages.${s.id}.event`, "In a drill or event", H.EVENT_STAGE.map(k => [k, T.WARN.event[k]]))}</div>
      ${text(`warning.stages.${s.id}.role`, "Role responsible (a role, not a person)", "")}
      ${text(`warning.stages.${s.id}.fallback`, "Fallback if this step fails", "")}
      ${text(`warning.stages.${s.id}.tested`, "Last tested, and how", "A drill, an exercise or a real event, with its date.")}
      ${text(`warning.stages.${s.id}.excluded`, "Who could be missed at this step", "Groups, never people.")}
      ${text(`warning.stages.${s.id}.na`, "If not applicable, why", "")}
      ${text(`warning.stages.${s.id}.open`, "What is still open", "", 2)}</fieldset>`).join("");
  return `<article class="container br hia" data-hia-page="warnings">
    ${head(r, "Assess a heat investment · D", "Follow one warning to one protective action, step by step, and find the earliest step that is not yet arranged.")}${subnav("warnings")}${noJs}${bar()}
    <section class="br-s" aria-labelledby="hia-w-1"><h2 id="hia-w-1">${esc(T.WARN.entry)}</h2>
      <div class="cs-note cs-note--limit"><p class="cs-note__label">Limits</p><p>${esc(T.WARN.limits)}</p></div>
      ${select("warning.mode", "This review is for", H.MODES.map(k => [k, T.WARN.modes[k]]))}
      ${text("warning.action", "The protective action", "One action, such as opening a cooling space or shifting work hours.")}
      ${text("warning.group", "The group it is for", "A group by role or work, never by name.")}
      ${text("warning.source", "The official warning or protocol it starts from", "Name the authority and product. If none exists, say so.")}
      ${text("warning.trigger", "The trigger, as the protocol states it", "Leave blank if the trigger is not known; planning can continue.")}
      ${text("warning.role", "Who activates the action (a role)", "")}
      <p class="hia-hint">${esc(T.WARN.frameworks)}</p></section>
    <section class="br-s" aria-labelledby="hia-w-2"><h2 id="hia-w-2">Six steps from warning to protection</h2>${st}</section>
    <section class="br-s" aria-labelledby="hia-w-3"><h2 id="hia-w-3">Is there time to act?</h2>
      <p>Enter times with their time zone, such as 2026-05-01T06:00+05:30. A time without a zone is not used.</p>
      <div class="hia-pair">${text("warning.times.received", "When the warning reaches the people who act", "")}${text("warning.times.required", "When the action has to be in place", "")}</div>
      ${text("warning.times.prep", "Minutes needed to prepare the action", "")}
      <p id="hia-margin" class="hia-out" role="status"></p></section>
    <section class="br-s" aria-labelledby="hia-w-4"><h2 id="hia-w-4">Who was reached</h2>
      <p>One group, one count of people. Channels are listed one by one and never added up; people reached by any channel are entered once.</p>
      ${text("warning.reach.cohort", "The group counted", "")}
      <div class="hia-pair">${text("warning.reach.denominator", "People in the group", "")}${text("warning.reach.any", "Reached by any channel", "")}</div>
      ${text("warning.reach.threshold", "Smallest count the team will show", "Counts below this could identify people and are flagged.")}
      <div id="hia-channels" class="hia-list"></div><p class="hia-row hia-js"><button type="button" class="btn btn--ghost" id="hia-add-channel" hidden>Add a channel</button></p>
      <p id="hia-reach" class="hia-out" role="status"></p></section>
    <section class="br-s" aria-labelledby="hia-w-5"><h2 id="hia-w-5">Where the chain is weakest</h2><div id="hia-chain" aria-live="polite"><p>Answer the six steps to see the earliest one not yet arranged.</p></div></section>
    <section class="br-s" aria-labelledby="hia-w-6"><h2 id="hia-w-6">Draft action protocol</h2>
      <div id="hia-protocol"><p class="hia-hint">The protocol is built from the steps above and marked as a draft for local approval.</p></div></section>
    ${printBtn}${methodLine}
  </article>`;
}

function indicators(r) {
  const F = [["definition", "Definition"], ["decision", "Decision it informs"], ["unit", "Unit"], ["population", "Population"], ["period", "Period"], ["include", "Included"], ["exclude", "Excluded"], ["numerator", "Numerator"], ["denominator", "Denominator"], ["zero", "A value of zero means"], ["undefinedWhen", "Undefined when"], ["direction", "Direction"], ["geography", "Geography"], ["method", "Method"], ["sampling", "Sampling"], ["dataSource", "Data source"], ["instrument", "Instrument"], ["timing", "Timing"], ["quality", "Quality checks"], ["missing", "Missing data"], ["bias", "Bias to watch"], ["disaggregation", "Disaggregation"], ["aggregation", "Aggregation"], ["institution", "Institution"], ["collector", "Collects"], ["verifier", "Verifies"], ["forum", "Reviewed at"], ["actor", "Acts on it"], ["baseline", "Baseline"], ["target", "Target"], ["burden", "Collection burden"], ["assumptions", "Assumptions"], ["limits", "Limits"], ["safeguards", "Safeguards"], ["inference", "What it can show"], ["ifWorse", "If it gets worse"], ["countermeasure", "Counter-check"], ["basis", "Basis"]];
  const lvl = { input: "Input", output: "Output", outcome: "Outcome" }, kind = { proposed: "Proposed by Common Shade", adapted: "Adapted from common practice" };
  const defs = T.INDICATORS.map(d => `<li class="hia-ind cs-card" id="${d.id}" data-domain="${d.domain}" data-level="${d.level}" data-burden="${d.burden}" data-source="${d.sourceKind}" data-sectors="${d.sectors.join(" ")}">
      <h3 class="hia-ct">${esc(d.name)}</h3><p class="hia-tags"><span>${esc(T.IND_DOMAINS.find(x => x[0] === d.domain)[1])}</span><span>${esc(lvl[d.level])}</span><span>${esc(kind[d.kind])}</span><span>Version ${esc(d.version)}</span></p>
      <p>${esc(d.definition)}</p>
      <details><summary>Full definition</summary><dl class="hia-dl">${F.map(([k, l]) => `<dt>${esc(l)}</dt><dd>${esc(Array.isArray(d[k]) ? d[k].join(", ") : d[k])}</dd>`).join("")}<dt>Sectors</dt><dd>${esc(d.sectors.join(", "))}</dd><dt>Calculation</dt><dd>${esc(d.calc ? { proportion: "Numerator divided by denominator", gap: "Difference between two proportions, in percentage points", change: "After minus before, in the same unit" }[d.calc] : "Not a calculation: a coded review")}</dd></dl></details>
      <p class="hia-row hia-js"><button type="button" class="btn btn--ghost" data-ind-add="${d.id}" hidden>Add to my measurement plan</button></p></li>`).join("");
  const opt = (id, l, list) => `<p class="hia-f hia-f--s"><label for="${id}">${esc(l)}</label><select id="${id}"><option value="">Any</option>${list.map(([v, t]) => `<option value="${esc(v)}">${esc(t)}</option>`).join("")}</select></p>`;
  return `<article class="container br hia" data-hia-page="indicators">
    ${head(r, "Assess a heat investment · E", "Choose a small set of measures: one intended result, one on who benefits, one on what could go wrong. Each has a full definition; values stay blank until measured.")}${subnav("indicators")}${noJs}${bar()}
    <section class="br-s" aria-labelledby="hia-i-plan"><h2 id="hia-i-plan">My measurement plan</h2>
      <p id="hia-suggest" class="hia-hint"></p><div id="hia-iplan" aria-live="polite"><p>No measures chosen yet.</p></div>
      ${text("indicators.change", "What result would change the design, and who decides then?", "", 2)}</section>
    <section class="br-s" aria-labelledby="hia-i-lib"><h2 id="hia-i-lib">The library</h2>
      <div class="hia-filters hia-js" hidden><p class="hia-f"><label for="hia-isearch">Search the definitions</label><input id="hia-isearch" type="search" autocomplete="off"></p>
        ${opt("hia-idomain", "Domain", T.IND_DOMAINS)}${opt("hia-isector", "Sector", T.SECTOR_LIST.map(s => [s.slug, s.name]))}${opt("hia-ilevel", "Level", Object.entries(lvl))}${opt("hia-iburden", "Collection burden", [["low", "Low"], ["medium", "Medium"], ["high", "High"]])}
        <p class="hia-hint" id="hia-icount" role="status" aria-live="polite"></p></div>
      <ul class="hia-inds">${defs}</ul>
      <p class="hia-hint">A blank value is never read as zero. A baseline or target stays pending until the team sets it. No sample values are shown.</p></section>
    ${methodLine}
  </article>`;
}

function method(r, tr) {
  const M = T.METHOD_TEXT;
  const rows = tr.map(t => `<tr><th scope="row">${esc(t.part)}</th><td>${t.shown ? srcLink(t.src) : t.held ? "Common Shade design choice, read beside a source the source check could not yet confirm" : "Common Shade design choice"}</td><td>${esc(t.use)}</td></tr>`).join("");
  return `<article class="container br hia" data-hia-page="method">
    ${head(r, "Assess a heat investment · Method", "What the assessment asks, what each part rests on, and what it leaves out.")}${subnav("method")}
    <section class="br-s" aria-labelledby="hia-m-v"><h2 id="hia-m-v">Version</h2><p>Method version ${esc(T.METHOD.version)}, reviewed ${esc(T.METHOD.reviewed)}. Record schema ${T.METHOD.schema}. An assessment saved under an earlier version is read with that version noted.</p>
      <ul class="he-list">${M.versions.map(v => `<li>${esc(v.v)} (${esc(v.date)}): ${esc(v.what)}</li>`).join("")}</ul></section>
    <section class="br-s" aria-labelledby="hia-m-p"><h2 id="hia-m-p">What it is for</h2><p>${esc(M.purpose)}</p><p>${esc(M.inputs)}</p><p>${esc(M.knowledge)}</p>
      <div class="cs-note cs-note--limit"><p class="cs-note__label">Limits</p><p>${esc(M.limits)}</p></div></section>
    <section class="br-s" aria-labelledby="hia-m-t"><h2 id="hia-m-t">Where each part comes from</h2>
      <p>Each row names the checked source it rests on, or says it is Common Shade's own choice. Reading a source is not an endorsement by its publisher, and nothing here implies that any institution has reviewed or approved this method.</p>
      <div class="hia-scroll" role="region" aria-label="Where each part comes from" tabindex="0"><table class="hia-crit"><thead><tr><th scope="col">Part</th><th scope="col">Rests on</th><th scope="col">How it is used here</th></tr></thead><tbody>${rows}</tbody></table></div></section>
    <section class="br-s" aria-labelledby="hia-m-s"><h2 id="hia-m-s">How sure is an answer?</h2><dl class="hia-dl">${H.STATES.map(s => `<dt>${esc(M.states[s])}</dt><dd>${s === "na" ? "Needs its reason. " : ""}${s === "conflicting" ? "Shown as an item to review, never averaged. " : ""}${s === "unknown" ? "Becomes a question to answer. " : ""}</dd>`).join("")}</dl>
      <p>Every statement in a note is one of: ${Object.values(M.kinds).map(esc).join("; ")}.</p></section>
    <section class="br-s" aria-labelledby="hia-m-c"><h2 id="hia-m-c">Comparing options</h2><p>${esc(T.MCDA.intro)}</p><p>${esc(T.MCDA.additive)}</p><p>${esc(T.MCDA.swing)}</p><p>${esc(T.MCDA.points)}</p><p>${esc(T.MCDA.tests)}</p><p>${esc(T.MCDA.bounds)}</p>
      <p>Weights are normalised so they add to one, and shown in whole points that add to 100. Totals are computed at full precision; two options whose totals round to the same whole number are shown as tied, with no hidden tie-breaker. Nothing is computed when every weight is zero, and a blank weight is never read as zero.</p></section>
    <section class="br-s" aria-labelledby="hia-m-d"><h2 id="hia-m-d">Warning to action</h2><p>${esc(T.WARN.frameworks)}</p><p>${esc(T.WARN.limits)}</p></section>
    <section class="br-s" aria-labelledby="hia-m-x"><h2 id="hia-m-x">Approaches left out, and why</h2><ul class="he-list">${M.rejected.map(x => `<li>${esc(x)}</li>`).join("")}</ul></section>
    <section class="br-s" aria-labelledby="hia-m-pr"><h2 id="hia-m-pr">Privacy</h2><p>Answers stay in this browser (the key cs-heat-assessment-v1), and only when the visitor chooses to save. Nothing is sent, synced or counted. No answer, text or place a visitor enters is written into a web address. A file downloaded is the visitor's own. See <a href="/privacy/">Privacy</a>.</p></section>
    <section class="br-s" aria-labelledby="hia-m-test"><h2 id="hia-m-test">Testing with practitioners</h2><p>Usability testing with practitioners is planned and pending: no participant has yet taken part, and no field validation has been done.</p></section>
  </article>`;
}

function note(r) {
  return `<article class="container br hia" data-hia-page="note">
    ${head(r, "Assess a heat investment · The note", "A summary built only from what the team entered, with every gap named.")}${subnav("note")}${noJs}${bar()}
    <p class="hia-draft" role="note"><b>Draft for local review.</b> This note is a working draft of the team's own assessment. It is not approved, certified or validated by Common Shade or anyone else.</p>
    <div id="hia-note"><div class="hia-note-blank cs-card"><h2>Nothing to put in a note yet</h2><p>A note is built from an assessment you have started in this browser. With no answers there is no note, only the blank worksheets: <a href="${T.BASE}gender/">A</a>, <a href="${T.BASE}sectors/">B</a>, <a href="${T.BASE}compare/">C</a>, <a href="${T.BASE}warnings/">D</a>, <a href="${T.BASE}indicators/">E</a>.</p></div></div>
    <section class="br-s hia-js" aria-labelledby="hia-n-dec" id="hia-note-fields" hidden><h2 id="hia-n-dec">The team's decision</h2>
      <p class="hia-f hia-f--s"><label for="hia-note-selected">The option the team selects</label><select id="hia-note-selected" data-f="note.selected"><option value="">Not chosen yet</option></select></p>
      ${text("note.reason", "Why", "", 2)}${text("note.dissent", "Disagreement recorded", "", 2)}
      ${text("note.next", "The next action", "", 2)}${text("note.nextRole", "Who takes it (a role)", "")}${text("note.institution", "Institution responsible", "")}
      <p class="hia-row"><button type="button" class="btn btn--ghost" id="hia-reviewed">Mark this note as reviewed</button> <button type="button" class="btn btn--ghost" data-hia-print>Print</button> <button type="button" class="btn btn--ghost" id="hia-note-json">Download as JSON</button></p>
      <h3 class="hia-h3">Add to my plan</h3><p>Accepted actions can be added to Plan a response. You see exactly what would change first; nothing is added twice.</p>
      <p class="hia-row"><button type="button" class="btn btn--ghost" id="hia-plan-diff">Show what would change</button></p><div id="hia-plan-out" aria-live="polite"></div></section>
    ${methodLine}
  </article>`;
}

// ---------- the capability manifest ----------
function capabilities() {
  return T.CAPS.map(c => { const rt = T.ROUTES.find(x => x.key === c.key); return { id: c.id, route: rt.path, title: rt.h1, question: c.question, primary_action: c.action, output: c.output, aliases: c.aliases, hub: c.hub,
    owns: { A: "assessment.domains, groups, periods, changes", B: "assessment.sectorData", C: "assessment.options, compare", D: "assessment.warning", E: "assessment.indicators" }[c.id],
    reads: c.id === "C" ? ["sessionStorage cs-solution-shortlist-v1 (solution ids)", "assessment.changes (accepted)"] : c.id === "E" ? ["assessment.sector"] : ["bth-plan-v1 investChecks (read only)"],
    storage: H.KEY, method: T.METHOD.version, status: "built", children: c.id === "B" ? T.SECTOR_LIST.map(s => ({ slug: s.slug, route: `${T.BASE}sectors/${s.slug}/` })) : undefined }; });
}

function page({ page: pg, write }) {
  const tr = trace(), v = V();
  const levers = (() => { try { const vm = require("vm"), c = {}; vm.createContext(c); vm.runInContext(fs.readFileSync(path.join(ROOT, "data.js"), "utf8") + ";this.X=LEVERS", c); return c.X.map(l => ({ id: l.id, title: l.title })); } catch (e) { return []; } })();
  const data = { base: T.BASE, method: T.METHOD, criteria: T.CRITERIA.map(c => ({ id: c.id, name: c.name, dir: c.dir })), gates: T.GATES.map(([id, name]) => ({ id, name })),
    domains: T.DOMAINS.map(d => ({ id: d.id, title: d.title, response: d.response })), stages: T.STAGE_LIST.map(s => ({ id: s.id, name: s.name })), sectors: T.SECTOR_LIST.map(s => ({ slug: s.slug, name: s.name, indicators: s.indicators })),
    indicators: T.INDICATORS.map(d => ({ id: d.id, name: d.name, domain: d.domain, role: d.role, level: d.level, burden: d.burden, sourceKind: d.sourceKind, sectors: d.sectors, definition: d.definition, calc: d.calc, unit: d.unit })),
    quick: T.QUICK.map(q => ({ id: q.id, q: q.q })), warn: { plan: T.WARN.plan, event: T.WARN.event, modes: T.WARN.modes }, readings: T.MCDA.readings, states: T.METHOD_TEXT.states, levers };
  const HEAD = `<link rel="stylesheet" href="/a-livable-future/wb-heat.css?v=${v}"><link rel="stylesheet" href="/plan/investment/investment.css?v=${v}"><script>window.HIA_DEF=${JSON.stringify(data).replace(/</g, "\\u003c")}</script><script src="/plan/investment/core.js?v=${v}" defer></script><script src="/plan/investment/investment.js?v=${v}" defer></script>`;
  const desc = { home: "Check who can benefit from a heat investment, compare options and decide what still needs evidence. Five tasks, blank worksheets, answers kept in your browser only.",
    gender: "Ten questions on who can use a heat investment, with design changes the team can accept or decline. No scores, no names.",
    sectors: "Six sector workbooks for heat investments (agriculture, urban development, water, energy, transport, health), each with a climate, sector and gender assessment.",
    compare: "Compare two or three heat investment options with current practice: conditions first, fixed anchors, swing weights, and the tests that could change the order.",
    warnings: "Follow one heat warning to one protective action in six steps, find the earliest step not yet arranged, and draft an action protocol for local approval.",
    indicators: "A library of fully defined measures for heat investments across nine domains, with a small measurement plan. Values stay blank until measured.",
    method: "How the heat investment assessment works: version, sources for each part, states of evidence, the comparison method and what it leaves out.",
    note: "A draft note for local review, built only from the team's own assessment in this browser." };
  const build = { home, gender, sectors: sectorsIndex, compare, warnings, indicators, method: x => method(x, tr), note };
  for (const r of T.ROUTES) write(r.path.replace(/^\/|\/$/g, ""), pg(r.path.replace(/^\/|\/$/g, ""), r.title, desc[r.key], build[r.key](r), HEAD));
  for (const s of T.SECTOR_LIST) write(`plan/investment/sectors/${s.slug}`, pg(`plan/investment/sectors/${s.slug}`, `${s.name}: heat investment workbook`, `${s.decision} A climate, sector and gender assessment for ${s.name.toLowerCase()}, with blank worksheets and answers kept in your browser only.`, sector(s), HEAD));
  // the capability manifest (public: what each capability is, never what anyone entered)
  fs.writeFileSync(path.join(ROOT, "plan", "investment", "capabilities.json"), JSON.stringify({ about: "Common Shade: Assess a heat investment. What each capability does and where it lives. It holds no assessment and no answer.", method: T.METHOD, capabilities: capabilities() }, null, 1) + "\n");
  const held = tr.filter(t => t.held).map(t => t.basis);
  console.log(`  plan/investment: ${T.ROUTES.length + T.SECTOR_LIST.length} pages, ${T.INDICATORS.length} indicator definitions, ${tr.filter(t => t.shown).length} method rows on checked sources${held.length ? `; shown as design choices until their source passes: ${held.join(", ")}` : ""}`);
}

function md(site) {
  const tr = trace();
  return [`## Assess a heat investment`, "", `${site}${T.BASE}: ${T.OPEN.lede} A structured aid in five tasks, for a team preparing or reviewing a heat investment. Answers stay in the visitor's browser; nothing here is a worked example. Method version ${T.METHOD.version}, reviewed ${T.METHOD.reviewed}.`, "",
    `First question: ${T.OPEN.first}`, "", "Quick route: " + T.QUICK.map(q => q.q).join(" "), "",
    ...T.CAPS.map(c => `- ${c.id}. ${T.ROUTES.find(x => x.key === c.key).h1} (${site}${T.ROUTES.find(x => x.key === c.key).path}): ${c.question} Output: ${c.output}.`), "",
    "Sector workbooks: " + T.SECTOR_LIST.map(s => `${s.name} (${site}${T.BASE}sectors/${s.slug}/): ${s.decision}`).join(" "), "",
    "Comparing options: " + T.MCDA.intro + " " + T.MCDA.points + " " + T.MCDA.bounds, "",
    "Criteria: " + T.CRITERIA.map(c => `${c.name} (${c.dir.toLowerCase()})`).join("; ") + ".", "",
    "Six steps from warning to action: " + T.STAGE_LIST.map(s => s.name).join("; ") + ". " + T.WARN.limits, "",
    `Indicator library: ${T.INDICATORS.length} definitions across ${T.IND_DOMAINS.length} domains (${T.IND_DOMAINS.map(d => d[1]).join(", ")}). Values stay blank until measured.`, "",
    "Where each part comes from: " + tr.map(t => `${t.part}: ${t.shown ? (t.src.publisher ? t.src.publisher + ", " : "") + t.src.title : "Common Shade design choice"}.`).join(" "), "",
    "Limits: " + T.METHOD_TEXT.limits, ""].join("\n");
}

module.exports = { page, md, capabilities, trace };
