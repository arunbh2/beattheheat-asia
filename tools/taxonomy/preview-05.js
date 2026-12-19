// Private preview of the four taxonomy experiences and the owner review workbench (Phase 6.0, Prompt 05).
//
//   node tools/taxonomy/preview-05.js            writes research/taxonomy-preview/p05/ (git-ignored, never published)
//
// Three separate previews, never mixed:
//   release/    MODE A, release-equivalent: approved concepts only. Every draft (record tags, statements, companions,
//               framework mappings, screening criteria, rules) is left out, and the page says so where it would be.
//   dev/        MODE B, development: approved concepts plus the fictional examples in data/taxonomy/preview/
//               synthetic-05.json, labelled as fiction on every page.
//   workbench/  the owner review workbench: the real drafts awaiting a decision, read only. It writes no approval,
//               no receipt and no decision; a reviewer's notes stay in their browser unless they export a worksheet.
// The candidate research-review preview (research/taxonomy-preview/explore/, written by explore.js) stays apart.
// data/taxonomy/config.json keeps integration: false; no site builder reads anything written here.
"use strict";
const fs = require("fs"), path = require("path");
const L = require("./lib.js"), X = require("./explore.js");
const W = require("./experience/words.js"), WALK = require("./experience/walk-core.js"), EXPLAIN = require("./experience/explain-core.js");
const GAPS = require("./experience/gaps-core.js");
const RP = require("./review-policy.js");

const ROOT = path.join(__dirname, "..", "..");
const OUT = path.join(ROOT, "research", "taxonomy-preview", "p05");
const SYN = path.join(L.DATA, "preview", "synthetic-05.json");
const DLOG = path.join(ROOT, "research", "2026-12", "heat-taxonomy", "decision-log.csv");
const CORES = ["search-core.js", "experience/walk-core.js", "experience/explain-core.js", "experience/classify-core.js", "experience/finance-core.js", "experience/gaps-core.js", "experience/ui.js"];

const esc = s => String(s == null ? "" : s).replace(/[&<>"']/g, c => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[c]));
const file = id => id.replace(/[^A-Za-z0-9-]/g, "_") + ".html";
const write = (p, s) => { fs.mkdirSync(path.dirname(p), { recursive: true }); fs.writeFileSync(p, s); };

// ---------- the page shell: the site's own fonts, stylesheet and tokens, plus a small sheet for these pages ----------
const CSS = `
.tx{max-width:72rem;margin:0 auto;padding:var(--s-4,16px) 16px var(--s-8,64px)}
.tx *{box-sizing:border-box}
.tx h1{font-family:var(--font-body);font-weight:800;font-size:clamp(1.75rem,1.4rem + 1.6vw,2.5rem);line-height:1.15;margin:.5rem 0 .75rem;overflow-wrap:anywhere}
.tx h2{font-size:var(--fs-22);line-height:1.15;margin:2rem 0 .5rem;overflow-wrap:anywhere}
.tx h3{font-size:var(--fs-18);line-height:1.15;margin:1.25rem 0 .4rem}
.tx p,.tx li{max-width:var(--measure,68ch)}
.tx .lede{font-family:var(--font-serif);font-size:var(--fs-lead,1.25rem);line-height:1.45;color:var(--grey-700)}
.tx .q{font-size:var(--fs-22);font-weight:700;margin:.25rem 0}
.tx .lab{font-size:var(--fs-12);font-weight:700;letter-spacing:var(--label-track,.08em);text-transform:uppercase;color:var(--grey-700)}
.tx .sec{font-size:var(--fs-14);line-height:1.5;color:var(--grey-700)}
.tx .mode{border:1px solid var(--line);background:var(--sand-50,#f7f2ea);border-radius:var(--r-md,8px);padding:var(--pad-compact,12px);margin:0 0 1rem}
.tx .mode strong{display:block}
.tx .crumbs{font-size:var(--fs-14);margin:.5rem 0 0}
.tx .crumbs a,.tx a{color:inherit;text-decoration-color:var(--orange);text-underline-offset:.2em}
.tx .card{background:#fff;border:1px solid var(--line);border-radius:var(--r-md,8px);padding:var(--pad-std,16px);margin:0 0 .75rem}
.tx .note{border:1px solid var(--line);background:var(--canvas);border-radius:var(--r-md,8px);padding:var(--pad-compact,12px);margin:.75rem 0}
.tx .note--limit{border-color:var(--ember);background:color-mix(in srgb,var(--ember) 6%,#fff)}
.tx .note--fix{border-color:var(--break);background:color-mix(in srgb,var(--break) 6%,#fff)}
.tx .doors{display:grid;grid-template-columns:repeat(auto-fit,minmax(min(100%,15rem),1fr));gap:12px;padding:0;list-style:none}
.tx .doors a{display:block;height:100%;text-decoration:none;background:#fff;border:1px solid var(--line);border-radius:var(--r-md,8px);padding:var(--pad-std,16px)}
.tx .doors a:hover,.tx .doors a:focus-visible{border-color:var(--ink)}
.tx .doors strong{display:block;font-size:var(--fs-18);margin-bottom:.25rem;text-decoration:underline;text-decoration-color:var(--orange);text-underline-offset:.2em}
.tx .chips{display:flex;flex-wrap:wrap;gap:8px;padding:0;margin:.5rem 0;list-style:none}
.tx .chips a,.tx .chip{display:inline-flex;align-items:center;min-height:40px;padding:6px 12px;border:1px solid var(--line-strong,#bbb);border-radius:999px;background:#fff;text-decoration:none;font-size:var(--fs-14)}
.tx .chips a:hover,.tx .chips a:focus-visible{border-color:var(--ink)}
.tx button,.tx .btnx{font:inherit;font-size:var(--fs-14);min-height:40px;padding:6px 14px;border:1px solid var(--ink);border-radius:var(--r-sm,4px);background:#fff;color:var(--ink);cursor:pointer;touch-action:manipulation}
.tx button.pri{background:var(--orange);border-color:var(--orange)}
.tx button:active{transform:scale(.98)}
.tx input,.tx select,.tx textarea{font:inherit;font-size:16px;max-width:100%;min-height:40px;padding:6px 8px;border:1px solid var(--line-strong,#999);border-radius:var(--r-sm,4px);background:#fff;color:var(--ink)}
.tx textarea{width:100%;min-height:6rem}
.tx label{font-weight:600}
.tx label:has(>input[type=radio]),.tx label:has(>input[type=checkbox]){display:inline-flex;align-items:center;gap:8px;min-height:32px;cursor:pointer}
.tx input[type=radio],.tx input[type=checkbox]{accent-color:var(--orange);width:18px;height:18px;margin:0;flex:none}
.tx fieldset{border:1px solid var(--line);border-radius:var(--r-md,8px);padding:var(--pad-compact,12px);margin:0 0 .75rem;min-width:0}
.tx legend{font-weight:700;padding:0 4px}
.tx details{border-top:1px solid var(--line);padding:.5rem 0}
.tx summary{cursor:pointer;font-weight:700;min-height:32px;padding:4px 0}
.tx .w{overflow-x:auto;max-width:100%}
.tx table{border-collapse:collapse;font-size:var(--fs-14);min-width:100%}
.tx th,.tx td{border:1px solid var(--line);padding:6px 8px;text-align:left;vertical-align:top;overflow-wrap:break-word}
.tx th{background:var(--sand-50,#f7f2ea)}
.tx .row{display:flex;flex-wrap:wrap;gap:8px;align-items:center;margin:.5rem 0}
.tx .grid2{display:grid;grid-template-columns:repeat(auto-fit,minmax(min(100%,20rem),1fr));gap:12px}
.tx .strip{display:grid;grid-template-columns:minmax(0,1fr);gap:8px;margin:.75rem 0}
.tx .strip .me{border:2px solid var(--ink);border-radius:var(--r-md,8px);padding:var(--pad-compact,12px);background:#fff;font-weight:700;text-align:center}
.tx .strip .lane{border:1px dashed var(--line-strong,#bbb);border-radius:var(--r-md,8px);padding:8px}
.tx .kind{font-size:var(--fs-12);font-weight:700;letter-spacing:var(--label-track,.08em);text-transform:uppercase}
.tx .st{display:inline-block;border:1px solid var(--line-strong,#aaa);border-radius:var(--r-sm,4px);padding:0 6px;font-size:var(--fs-12);font-weight:700;background:#fff}
.tx .st--found{border-color:var(--break)}.tx .st--absent,.tx .st--thin{border-color:var(--amber)}.tx .st--unassessed,.tx .st--partial{border-style:dashed}
.tx .cell{width:100%;min-height:40px;text-align:left;background:#fff}
.tx .sr{position:absolute;width:1px;height:1px;overflow:hidden;clip:rect(0 0 0 0);white-space:nowrap}
.tx mark{background:color-mix(in srgb,var(--orange) 30%,#fff)}
.tx .hide{display:none}
@media (min-width:768px){.tx .strip{grid-template-columns:1fr 1.2fr 1fr;align-items:start}.tx .strip .me{grid-column:2;grid-row:1/3;align-self:center}}
@media (prefers-reduced-motion:reduce){.tx *{transition:none!important;animation:none!important}.tx button:active{transform:none}}
@media print{.tx .noprint,.tx .mode button,.tx form[role=search]{display:none!important}.tx details{border:0}.tx details>*{display:block}.tx a{text-decoration:none}.tx .card{break-inside:avoid}}
`;
const page = (title, body, o = {}) => `<!doctype html>
<html lang="en"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width, initial-scale=1">
<meta name="robots" content="noindex,nofollow"><title>${esc(title)} (private preview)</title>
<link rel="stylesheet" href="/fonts/fonts.css"><link rel="stylesheet" href="/styles.css"><style>${CSS}</style></head>
<body><main class="tx" id="main" data-page="${esc(o.page || "")}" data-mode="${esc(o.mode || "")}">
${o.banner || ""}${body}
</main>${(o.scripts || []).map(s => `<script src="${esc(s)}"></script>`).join("")}</body></html>
`;

// ---------- data for one mode ----------
function modeData(T, mode, syn) {
  const concepts = T.approved.map(c => ({ id: c.id, l: c.label, d: c.dimension, b: c.broader.filter(x => T.approved.some(a => a.id === x)), r: c.related.filter(x => T.approved.some(a => a.id === x)),
    def: c.definition, inc: c.include, exc: c.exclude, ex: c.example, near: c.nearMiss, a: c.aliases, v: c.version, ref: c.reviewRef, uri: c.uri,
    refs: c.refs.map(r => ({ s: r.sourceId, at: r.locator })) }));
  const known = new Set(concepts.map(c => c.id));
  const ix = X.index(T, "release");
  // only approved concepts may be searched in either mode
  if (ix.concepts.some(c => !known.has(c.id))) throw new Error("the release index holds a concept that is not approved");
  const cov = JSON.parse(fs.readFileSync(path.join(L.DATA, "classification", "coverage.json"), "utf8"));
  const fw = T.frameworks.find(f => f.id === "icft-2026-12");
  const icft = {
    framework: { id: fw.id, title: fw.title, authority: fw.authority, published: fw.published, version: fw.version, legalStatus: fw.legalStatus, url: fw.url, sectors: fw.sectors, categories: fw.categories.map(c => c.label) },
    // the framework's own located words only; Common Shade's paraphrases are drafts and stay out
    provisions: T.provisions.filter(p => p.framework === fw.id).map(p => ({ id: p.id, term: p.term, locator: `section ${p.section}, printed page ${p.printedPage}, PDF page ${p.pdfPage}`, topics: p.topics })),
    activities: T.activities.map(a => ({ id: a.id, system: a.system === "nic" ? "NIC-2025" : "ISIC Rev. 5", code: a.code, title: a.title, at: a.locator })),
    mappings: mode === "dev" ? syn.mappings : [],
    criteria: mode === "dev" ? (syn.criteria || []) : []
  };
  let records, coverage, statements, absences = [], na = [];
  if (mode === "release") {
    // Every eligible record has been read, but no record tag is approved yet: each is "not yet assessed" here.
    records = []; coverage = { read: cov.collections.length, total: cov.collections.length };
    statements = [];
    var counts = cov.collections.map(c => ({ c: c.collection, n: c.eligible }));
  } else {
    records = syn.records.map(r => { r.tags.forEach(t => { if (!known.has(t)) throw new Error(`synthetic record ${r.id} tags ${t}, which is not approved`); }); return r; });
    coverage = syn.coverage; statements = syn.statements; absences = syn.absences; na = syn.na;
  }
  return { mode, concepts, ix, icft, records, counts: counts || null, coverage, statements, absences, na,
    totals: { eligible: cov.totals.eligible, approvedTags: 0, draftStatements: L.readJSON(path.join(L.DATA, "evidence", "drafts-04a.json")).investigations.reduce((n, i) => n + i.statements.length, 0) } };
}

const banner = mode => {
  const m = W.MODES[mode];
  return `<div class="mode noprint-no" role="note"><strong>${esc(m.label)}</strong><span class="sec">${esc(m.say)} Private: not on the public site, not in search, not in any export.</span>
<span class="sec"> <a href="../../index.html">All previews</a></span></div>`;
};
const crumbs = (mode, depth, here) => `<p class="crumbs">${["<a href=\"" + "../".repeat(depth) + "index.html\">" + esc(W.COPY.title) + "</a>"].concat(here ? [esc(here)] : []).join(" / ")}</p>`;

// ---------- the explorer's static pages (they work with no JavaScript) ----------
function explorer(D, dir) {
  const by = new Map(D.concepts.map(c => [c.id, c]));
  const G = WALK.build({ concepts: D.concepts, statements: D.statements });
  const recFor = id => D.records.filter(r => r.assessed && r.tags.includes(id));
  const link = (id, up = "") => `<a href="${up}${file(id)}">${esc(by.get(id).l)}</a>`;
  const stmt = s => s.kind === "empirical"
    ? `<dl class="sec"><dt>Source</dt><dd>${esc(s.evidence)}</dd><dt>Direction</dt><dd>${esc(s.direction)}</dd><dt>Scope</dt><dd>${esc(s.scope)}</dd><dt>Uncertainty</dt><dd>${esc(s.uncertainty)}</dd><dt>Limitations</dt><dd>${esc(s.limitations)}</dd></dl>` : "";
  const rowHtml = (id, r) => {
    const s2 = WALK.secondStep(G, id, r.other);
    return `<li><span class="kind">${esc(WALK.KIND[r.kind])}</span><br>${link(r.other)}${r.statement ? `: ${esc(r.statement.text)} <span class="sec">(${esc(r.view)})</span>${stmt(r.statement)}` : ""}
${s2.rows.length ? `<details><summary>One step further through ${esc(by.get(r.other).l)} (${s2.rows.length}${s2.capped ? ", first " + WALK.CAP.second : ""})</summary><p class="note note--limit">${esc(s2.note)}</p><ul>${s2.rows.map(x => `<li><span class="kind">${esc(WALK.KIND[x.kind])}</span> ${link(x.other)}</li>`).join("")}</ul></details>` : ""}</li>`;
  };
  const facetPage = d => {
    const list = WALK.byFacet(G, d);
    const roots = list.filter(c => !c.b.length);
    const tree = c => `<li>${link(c.id, "../c/")}${(G.adj[c.id] || []).filter(r => r.kind === "narrower").length ? `<ul>${(G.adj[c.id]).filter(r => r.kind === "narrower").map(r => by.get(r.other)).filter(k => k.d === d).sort((a, b) => a.l.localeCompare(b.l)).map(tree).join("")}</ul>` : ""}</li>`;
    return page(W.FACETS[d].name, `${crumbs(D.mode, 3, "Explore")}
<h1>${esc(W.FACETS[d].name)}</h1><p class="q">${esc(W.FACETS[d].ask)}</p><p class="sec">${list.length} terms, alphabetical, with narrower terms under the broader one. Choose one to see what it means and what it connects to.</p>
<ul>${roots.map(tree).join("")}</ul><p><a href="../index.html">Other ways in</a></p>`, { mode: D.mode, page: "facet", banner: banner(D.mode) });
  };
  for (const d of Object.keys(W.FACETS)) write(path.join(dir, "explore", "f", d + ".html"), facetPage(d));

  for (const c of D.concepts) {
    const rows = EXPLAIN.explain({ id: c.id, l: c.l, def: c.def, inc: c.inc, exc: c.exc, ex: c.ex, near: c.near }, D.statements.filter(s => !G.refused.some(x => x.id === s.id)), W);
    const q = r => `<section aria-labelledby="q-${r.id}"><h3 id="q-${r.id}">${esc(r.q)}</h3>${r.empty ? `<p class="sec">${esc(r.say)}</p>` : `<ul>${r.items.map(it => `<li><span class="kind">${esc(it.kind)}</span> ${esc(it.text)}${it.evidence ? `<span class="sec"> Source: ${esc(it.evidence)}. Scope: ${esc(it.scope)}. Uncertainty: ${esc(it.uncertainty)}. Limitations: ${esc(it.limitations)}.</span>` : ""}</li>`).join("")}</ul>`}</section>`;
    const nb = WALK.neighbours(G, c.id);
    const lanes = { up: nb.rows.filter(r => r.kind === "broader"), down: nb.rows.filter(r => r.kind === "narrower"), side: nb.rows.filter(r => !["broader", "narrower"].includes(r.kind)) };
    const lane = (t, rs) => `<div class="lane"><p class="kind">${esc(t)}</p>${rs.length ? `<ul class="chips">${rs.map(r => `<li>${link(r.other)}</li>`).join("")}</ul>` : `<p class="sec">None</p>`}</div>`;
    const recs = recFor(c.id);
    const body = `${crumbs(D.mode, 3, W.FACETS[c.d].name)}
<p class="lab">${esc(W.FACETS[c.d].name)}</p><h1>${esc(c.l)}</h1>
<p class="sec">${EXPLAIN.documented(rows)} of the eleven questions below have something documented in the content reviewed so far. This is a count, not a score.</p>${D.mode === "release" ? `<p class="note note--limit" data-unreviewed><span class="lab">Unknown, not none</span><br>${esc(W.UNREVIEWED(D.totals.eligible, D.totals.draftStatements))}</p>` : ""}
${q(rows[0])}${q(rows[1])}
<details><summary>More about this: nine more questions</summary>${rows.slice(2).map(q).join("")}</details>
<h2>Connections, one at a time</h2>
<p class="sec">Broader, narrower and related terms are ways to move around the vocabulary. They are not evidence. A finding appears only with its source, direction, scope, uncertainty and limitations.</p>
<div class="strip" aria-hidden="true">${lane("Broader", lanes.up)}<div class="me">${esc(c.l)}</div>${lane("Related and findings", lanes.side)}${lane("Narrower", lanes.down)}</div>
<h3>The same connections as a list</h3>${nb.rows.length ? `<ul>${nb.rows.map(r => rowHtml(c.id, r)).join("")}</ul>` : "<p>No connections recorded.</p>"}${nb.truncated ? `<p class="sec">${nb.truncated} more not shown.</p>` : ""}
<h2>Records that use this term</h2>
${D.mode === "release" ? `<p class="sec">No record tag has been reviewed yet, so no record is listed here: 0 of ${D.totals.eligible} records read have reviewed tags. This does not mean that no record uses this term.</p>`
  : recs.length ? `<ul>${recs.map(r => `<li>${esc(r.label)} <span class="sec">(${esc(r.collection)}; fictional)</span></li>`).join("")}</ul>` : `<p class="sec">No fictional record carries this term.</p>`}
<h2>Reading it against India's Climate Finance Taxonomy</h2>
${(D.icft.mappings.filter(m => m.concept === c.id)).map(m => `<p class="note note--limit"><span class="lab">Common Shade's reading, not the framework's</span><br>${esc(m.interpretation)} <span class="sec">(${esc(m.status)})</span></p>`).join("") || `<p class="sec">No reading of this term against the framework has been reviewed. Nothing here says the framework covers it or not.</p>`}
<details><summary>Details: version, names, sources and corrections</summary>
<dl><dt>Also called</dt><dd>${c.a.length ? c.a.map(esc).join("; ") : "No other names recorded."}</dd>
<dt>Translated names</dt><dd>None reviewed as translations yet. Names in other scripts above are recorded as other names, not as translations.</dd>
<dt>Version and decision</dt><dd>Version ${esc(c.v)}; approved by decision ${esc(c.ref)}.</dd>
<dt>Where the term comes from</dt><dd><ul>${c.refs.map(r => `<li><code>${esc(r.s)}</code> at ${esc(r.at)}</li>`).join("")}</ul></dd>
<dt>Reserved address</dt><dd><code>${esc(c.uri)}</code> (reserved, not live)</dd>
<dt>Corrections</dt><dd>Something wrong? The <a href="/corrections/">corrections page</a> says how to tell us.</dd>
<dt>Reuse</dt><dd>Identifier <code>${esc(c.id)}</code>. Open data and an API entry are planned for after review; nothing is published yet.</dd></dl></details>`;
    write(path.join(dir, "explore", "c", file(c.id)), page(c.l, body, { mode: D.mode, page: "concept", banner: banner(D.mode) }));
  }
  // explorer home: seven ways in, nine more folded, search for readers with JavaScript, the A to Z list for those without
  const az = WALK.alphabetic(G);
  const home = `${crumbs(D.mode, 2, "Explore")}<h1>Explore the connections</h1>
<p class="lede">Start with a person, a place, a kind of heat, a way to protect people, an institution, a way to pay or an outcome. Then move one connection at a time.</p>
<form role="search" class="noprint" id="xs" onsubmit="return false"><label for="xq">Find a term</label><div class="row"><input id="xq" type="search" autocomplete="off" spellcheck="false"><button type="reset">Clear</button></div></form>
<div id="xr" aria-live="polite"></div>${D.mode === "release" ? `<p class="sec" data-unreviewed>A term found here is a word in the vocabulary, not evidence. ${esc(W.UNREVIEWED(D.totals.eligible, D.totals.draftStatements))}</p>` : ""}
<h2>Where would you like to start?</h2><ul class="doors">${W.START.map(s => `<li><a href="f/${s.id}.html"><strong>${esc(s.label)}</strong><span class="sec">${esc(W.FACETS[s.id].ask)}</span></a></li>`).join("")}</ul>
<details><summary>More ways in</summary><ul class="chips">${Object.keys(W.FACETS).filter(d => !W.START.some(s => s.id === d)).map(d => `<li><a href="f/${d}.html">${esc(W.FACETS[d].name)}</a></li>`).join("")}</ul></details>
<details><summary>Every term from A to Z</summary>${Object.keys(az).map(k => `<h3>${esc(k)}</h3><ul class="chips">${az[k].map(c => `<li><a href="c/${file(c.id)}">${esc(c.l)}</a></li>`).join("")}</ul>`).join("")}</details>`;
  write(path.join(dir, "explore", "index.html"), page("Explore the connections", home, { mode: D.mode, page: "explore", banner: banner(D.mode), scripts: ["../assets/search-core.js", "../data.js", "../assets/ui.js"] }));
  return G;
}

// ---------- the three interactive experiences: a static page that says what it needs, enhanced by ui.js ----------
function apps(D, dir) {
  const scripts = names => names.map(n => "../assets/" + n).concat(["../data.js", "../assets/ui.js"]);
  write(path.join(dir, "classify", "index.html"), page("Classify a project", `${crumbs(D.mode, 2, "Classify")}
<h1>Classify a project</h1><p class="lede">Describe a project in your own words or choose terms field by field. Suggestions show the exact words that triggered them. You accept, change or remove each one.</p>
<p class="note"><span class="lab">Stays in this browser</span><br>Nothing you type is sent anywhere or put in the address. It is kept only if you choose to keep it.</p>
<noscript><p class="note note--limit">This tool needs JavaScript. Every term is still listed in <a href="../explore/index.html">Explore the connections</a>.</p></noscript>
<div id="app" data-app="classify"></div>`, { mode: D.mode, page: "classify", banner: banner(D.mode), scripts: scripts(["classify-core.js"]) }));
  write(path.join(dir, "invest", "index.html"), page("Examine a heat investment", `${crumbs(D.mode, 2, "Examine")}
<h1>Does this investment protect people from heat?</h1><p class="lede">Ten questions, with India's Climate Finance Taxonomy read beside them. Decision support only: no eligibility verdict, rating, certification or financing promise.</p>
<p class="note"><span class="lab">Stays in this browser</span><br>Nothing you type is sent anywhere or put in the address. It is kept only if you choose to keep it.</p>
<p class="sec">Already working on a plan? Continue in <a href="/plan/investment/">Assess a heat investment</a> or the <a href="/fund/heat-finance-lab/">Heat Finance Lab</a>; this screen does not copy their calculators.</p>
<noscript><p class="note note--limit">This screen needs JavaScript. The questions are listed in <a href="#qs">the list below</a>.</p><ol id="qs">${require("./experience/finance-core.js").QUESTIONS.map(q => `<li>${esc(q.q)}</li>`).join("")}</ol></noscript>
<div id="app" data-app="invest"></div>`, { mode: D.mode, page: "invest", banner: banner(D.mode), scripts: scripts(["finance-core.js"]) }));
  // the gaps table for the default view is written into the page, so it reads without JavaScript
  const P = GAPS.prepare(gapData(D));
  const t = GAPS.table(P, { a: "T04", b: "T09", filter: "", expand: false });
  write(path.join(dir, "gaps", "index.html"), page("Find gaps in the evidence", `${crumbs(D.mode, 2, "Gaps")}
<h1>Find gaps in the evidence</h1><p class="lede">Set two ways of looking side by side. Each cell says whether records were found, none were found, or nothing has been assessed yet. A gap in Common Shade's records is not a gap in the world.</p>${D.mode === "release" ? `<p class="note note--limit" data-unreviewed><span class="lab">Unknown, not none</span><br>${esc(W.UNREVIEWED(D.totals.eligible, D.totals.draftStatements))} Every cell below reads \u201cnot yet assessed\u201d for that reason.</p>` : ""}
<div id="app" data-app="gaps"><h2>${esc(W.FACETS.T04.name)} by ${esc(W.FACETS.T09.name).toLowerCase()}</h2>${staticTable(t, P)}</div>`, { mode: D.mode, page: "gaps", banner: banner(D.mode), scripts: scripts(["gaps-core.js"]) }));
}
function gapData(D) {
  const records = D.records.slice();
  if (D.counts) D.counts.forEach(x => { for (let i = 0; i < x.n; i++) records.push({ id: x.c + ":" + i, label: "", collection: x.c, kind: "", assessed: false, tags: [], measured: false }); });
  return { concepts: D.concepts, records, coverage: D.coverage, absences: D.absences, na: D.na };
}
function staticTable(t, P) {
  const d = t.denominator;
  return `<p class="sec">${d.inView} records in view; ${d.assessed} with reviewed terms; ${d.unassessed} not yet assessed. ${esc(t.counted)} ${esc(t.apart)}</p>
<div class="w" role="region" aria-label="Gaps table" tabindex="0"><table><thead><tr><th scope="col">Rows by columns</th>${t.cols.map(c => `<th scope="col">${esc(c.l)}</th>`).join("")}</tr></thead><tbody>
${t.rows.map((r, i) => `<tr><th scope="row">${esc(r.l)}</th>${t.cells[i].map(x => `<td><span class="st st--${x.state}">${esc(W.STATES[x.state].label)}</span>${x.n ? " " + x.n : ""}</td>`).join("")}</tr>`).join("\n")}</tbody></table></div>
<dl class="sec">${Object.keys(W.STATES).map(k => `<dt>${esc(W.STATES[k].label)}</dt><dd>${esc(W.STATES[k].say)}</dd>`).join("")}</dl>`;
}

// ---------- one mode ----------
function buildMode(T, mode, syn) {
  const dir = path.join(OUT, mode), D = modeData(T, mode, syn);
  fs.mkdirSync(path.join(dir, "assets"), { recursive: true });
  for (const c of CORES) fs.copyFileSync(path.join(__dirname, c), path.join(dir, "assets", path.basename(c)));
  const words = { COPY: W.COPY, FACETS: W.FACETS, START: W.START, QUESTIONS: W.QUESTIONS, EMPTY: W.EMPTY, STATES: W.STATES, MODES: W.MODES };
  write(path.join(dir, "data.js"), `window.TXP=${JSON.stringify({ mode, words, concepts: D.concepts, ix: D.ix, icft: D.icft, gaps: { records: D.records, counts: D.counts, coverage: D.coverage, absences: D.absences, na: D.na }, statements: D.statements, totals: D.totals })};\n`);
  const G = explorer(D, dir);
  apps(D, dir);
  const home = `<h1>${esc(W.COPY.title)}</h1><p class="q">${esc(W.COPY.question)}</p><p class="lede">${esc(W.COPY.intro)}</p>
<ul class="doors">${W.COPY.doors.map(d => `<li><a href="${{ explore: "explore", classify: "classify", invest: "invest", gaps: "gaps" }[d.id]}/index.html"><strong>${esc(d.label)}</strong><span class="sec">${esc(d.say)}</span></a></li>`).join("")}</ul>`;
  write(path.join(dir, "index.html"), page(W.COPY.title, home, { mode, page: "home", banner: banner(mode) }));
  return { mode, concepts: D.concepts.length, statementsShown: D.statements.length - G.refused.length, refused: G.refused, records: D.records.length };
}

// ---------- the owner review workbench ----------
function csv(text) {
  const rows = []; let row = [], f = "", q = false;
  for (let i = 0; i < text.length; i++) {
    const ch = text[i];
    if (q) { if (ch === '"') { if (text[i + 1] === '"') { f += '"'; i++; } else q = false; } else f += ch; }
    else if (ch === '"') q = true; else if (ch === ",") { row.push(f); f = ""; } else if (ch === "\n") { row.push(f); rows.push(row); row = []; f = ""; } else if (ch !== "\r") f += ch;
  }
  if (f || row.length) { row.push(f); rows.push(row); }
  const [h, ...rest] = rows; return rest.map(r => Object.fromEntries(h.map((k, i) => [k, r[i] || ""])));
}
// A companion's own words when it has a note; otherwise its body read as a sentence, never the word "undefined".
function companionText(c) {
  if (c.note) return c.note;
  const b = c.body || {}, d = x => x ? [x.day, ["", "January", "February", "March", "April", "May", "June", "July", "August", "September", "October", "November", "December"][x.month || 0], x.year].filter(Boolean).join(" ") : "";
  if (c.kind === "time") return b.at ? `${b.what || "date"}: ${d(b.at)}` : `${b.what || "period"}: ${d(b.from)} to ${d(b.to)}`;
  if (c.kind === "disagreement") return `${b.relation || "relates to"} ${b.other || "another source"}: ${b.reason || "no reason given"}`;
  return Object.entries(b).map(([k, v]) => `${k}: ${typeof v === "object" ? JSON.stringify(v) : v}`).join("; ") || "no detail given";
}
function workbench(T) {
  const J = p => JSON.parse(fs.readFileSync(path.join(L.DATA, p), "utf8"));
  const lab = id => (T.approved.find(c => c.id === id) || T.candidates.find(c => c.id === id) || {}).label || id;
  const dim = id => (T.approved.find(c => c.id === id) || {}).dimension || null;
  const srcVer = id => { const s = T.sources.find(x => x.id === id); return { id, checked: s ? s.checked || s.kind || null : (/^site:/.test(id) ? "site file" : null) }; };
  const ledger = J("classification/ledger.json"), lookups = fs.readFileSync(path.join(L.DATA, "classification", "lookups.json"), "utf8");
  const mappingVersion = `${ledger.version}+${require("crypto").createHash("sha256").update(lookups).digest("hex").slice(0, 12)}`;
  const companions = J("companions/records-04a.json").records;
  const items = [];
  const add = o => { o.meta = Object.assign({ contentHash: RP.contentHash(o.content || o.explain) }, o.meta); delete o.content; items.push(Object.assign({ risk: "medium", priority: "later" }, o)); };
  // 1. decisions recorded as proposals
  const FIN = new Set(["D-0014", "D-0015", "D-0017", "D-0018", "D-0019", "D-0020", "D-0029"]), FIRST = new Set(["D-0031", "D-0039", "D-0040", "D-0042", "D-0043"]);
  for (const d of csv(fs.readFileSync(DLOG, "utf8")).filter(r => /propos/i.test(r.review_state))) {
    add({ id: d.decision_id, group: "Decisions recorded as proposals", collection: "decision log", type: "decision", risk: FIN.has(d.decision_id) ? "high" : "medium", priority: FIRST.has(d.decision_id) ? "first" : FIN.has(d.decision_id) ? "soon" : "later",
      explain: d.topic, source: `research/2026-12/heat-taxonomy/decision-log.csv (${d.date}); sources: ${d.source_refs}`, change: d.decision, why: d.rationale,
      yes: `The decision becomes the working rule for ${d.affected_ids || "the records it names"}. Nothing is published by approving it: integration stays off.`,
      no: `The alternatives recorded (${d.alternatives}) are reopened; work resting on the proposal stays a draft.`, open: "The decision log records the reasoning; it has had no second reviewer.", content: d,
      meta: { kind: "decision", governance: true } });
  }
  // 2. search proposals
  const SP = J("proposals/search-04a.json");
  for (const a of SP.aliases) add({ id: a.id, group: "Proposed other names (aliases)", collection: "search", type: "alias", risk: /low/i.test(a.risk) ? "low" : "medium", priority: "soon",
    explain: `Let “${a.alias}” find ${lab(a.concept)} (${a.concept}).`, source: a.basis, change: `Add “${a.alias}” as an other name of ${lab(a.concept)}.`, why: `It would answer development questions ${a.for.join(", ")}.`,
    yes: "Changes the approved concept, so its content hash changes and its approval (D-0013) lapses until approved again with the new name.", no: "The name stays out; the questions it answers stay misses in the development evaluation.", open: a.risk, content: a,
    meta: { kind: "alias", concept: a.concept, dimension: dim(a.concept) } });
  for (const h of SP.homonyms) add({ id: h.id, group: "Words with more than one meaning", collection: "search", type: "homonym", risk: "medium", priority: "soon",
    explain: `“${h.term}” has ${h.senses.length} senses.`, source: h.senses.map(s => (s.concept ? lab(s.concept) + ": " : "") + s.sense).join(" | "), change: "Record the senses so a search asks which one is meant.", why: `Questions ${h.for.join(", ")}.`,
    yes: "Search shows the senses side by side; no concept changes.", no: "Search keeps the general rule added in Prompt 05 (a money word before a shared word is read apart).", open: h.risk, content: h,
    meta: { kind: "homonym", changesConcept: false } });
  // 3. the review batch of 25
  for (const b of J("review/batch-04a.json").items) add({ id: b.id, group: "Record tags: the batch of 25", collection: b.record.split(":")[0], type: "tag", risk: b.group === "direct" ? "low" : b.group === "control" ? "control" : "medium", priority: "first",
    explain: b.reviewQuestion, source: `${b.record}, field ${b.field} (${b.source})`, change: `Tag ${b.record} with ${b.proposed.label} (${b.proposed.id}).`, why: b.whyItFits, yes: b.consequences, no: "The record stays out of the release graph; nothing else changes.",
    open: (b.controlNote ? "Control item: " + b.controlNote + " " : "") + `Near miss to rule out: ${b.nearMiss}`, content: Object.assign({}, b, { decision: undefined, reviewRef: undefined }),
    meta: { kind: "tag", match: b.group === "direct" ? "direct" : b.group === "control" ? "control" : "word", exact: b.method === "direct", collection: b.record.split(":")[0], record: b.record,
      fieldPath: b.field.replace(/="[^"]*"/g, "=…"), mappingVersion, concept: b.proposed.id, dimension: dim(b.proposed.id), sourceVersions: [{ id: b.source, hash: b.sourceHash }] } });
  for (const it of items) if (it.meta && it.meta.match === "control") { it.yes = "Nothing is tagged: a control never creates a live tag. Accepting it shows the field was not read; the expected reading is to reject it."; it.change = "None: a control tests the reading. " + it.change.replace(/^Tag /, "It asks whether the field alone supports tagging "); }
  // 4. draft statements
  for (const inv of J("evidence/drafts-04a.json").investigations) for (const s of inv.statements) add({ id: s.id, group: "Draft evidence statements", collection: inv.id, type: "statement", risk: "medium", priority: "soon",
    explain: s.claim, source: (s.refs || []).map(r => `${r.sourceId} at ${r.locator}${r.gate && !r.gate.ok ? " (source check not passed)" : ""}`).join("; "), change: `Record: ${s.subject} ${s.predicate} ${s.object}.`, why: inv.question,
    yes: "The statement can answer questions on the release-equivalent pages, with its limits.", no: "The statement stays out; the question it answers reads “not yet documented”.", open: `${s.evidenceKind}, ${s.certainty}. ${s.limitation}`, content: Object.assign({}, s, { reviewRef: undefined }),
    meta: (() => { const mat = companions.filter(c => c.target.statement === s.id && c.material); const failed = (s.refs || []).filter(r => r.gate && !r.gate.ok).map(r => r.sourceId);
      return { kind: "statement", group: inv.id, predicate: s.predicate, reportsDelivery: s.evidenceKind === "implementation record", dimensions: [s.object, s.subject].map(dim).filter(Boolean), finance: /^fmap:|^framework:|^insurance_products:/.test(s.subject) || dim(s.object) === "T12",
        materialQualifiers: mat.map(c => c.id), materialQualifiersMissing: mat.filter(c => c.status !== "active").map(c => c.id), sourcesFailed: failed, sourceVersions: (s.refs || []).map(r => srcVer(r.sourceId)) }; })() });
  // 5. companions
  for (const c of J("companions/records-04a.json").records) add({ id: c.id, group: "Companion qualifiers", collection: c.kind, type: "companion", risk: c.material ? "medium" : "low", priority: "later",
    explain: `${c.kind} qualifier for ${c.target.statement}: ${companionText(c)}`, content: Object.assign({}, c, { reviewRef: undefined }),
    meta: { kind: "companion", material: !!c.material, parent: c.target.statement, sourceVersions: (c.refs || []).map(r => srcVer(r.sourceId)) }, source: (c.refs || []).map(r => `${r.sourceId} at ${r.locator}`).join("; ") || "no source named", change: "Activate the qualifier beside its statement.", why: JSON.stringify(c.body).slice(0, 300),
    yes: "The statement carries this qualifier wherever it shows.", no: "The qualifier stays inactive; the statement shows without it.", open: c.material ? "Marked material: it changes how the statement reads." : "Not marked material." });
  // 6. rules
  for (const r of J("rules/rules-04a.json").rules) add({ id: r.id, group: "Candidate reasoning rules", collection: "rules", type: "rule", risk: "high", priority: "later",
    explain: `${r.title}: ${r.purpose}`, source: r.refs.map(x => x.note || x.id).join("; "), change: `Allow the rule to run: ${r.output}`, why: r.scope,
    yes: "The rule may run against real records in a later prompt, with its output labelled.", no: "The rule runs only on fictional cases, as now.", open: r.limitations, content: r, meta: { kind: "rule" } });
  // 7. source checks not passed, found in the drafts
  const checks = [];
  for (const inv of J("evidence/drafts-04a.json").investigations) for (const s of inv.statements) for (const r of s.refs || []) if (r.gate && !r.gate.ok) checks.push({ id: `${s.id}/${r.sourceId}`, r, s });
  for (const x of checks) add({ id: x.id, group: "Source checks not yet passed", collection: "sources", type: "source", risk: "high", priority: "first", explain: `${x.r.sourceId} at ${x.r.locator}`, source: x.r.sourceId, change: "Rerun the source check or change the terms.", why: `Statement ${x.s.id} rests on it.`, yes: "Not applicable: a source passes by the check, not by approval.", no: "The statement stays held.", open: JSON.stringify(x.r.gate), content: x.r, meta: { kind: "source", sourcesFailed: [x.r.sourceId] } });
  // 8. India Climate Finance Taxonomy readings
  for (const m of T.fmaps) add({ id: m.id, group: "Readings against India's Climate Finance Taxonomy", collection: m.framework, type: "framework mapping", risk: "high", priority: "soon",
    explain: `${lab(m.concept)} read as “${m.assessment}” (${m.relationship}).`, source: m.provisions.map(p => `${p.id} at ${p.locator}`).join("; "), change: m.interpretation, why: (m.conditions || []).join(" "),
    yes: "The reading can show as Common Shade's interpretation beside the framework's own words. It never assigns a tier (officialClassification stays null).", no: "The concept shows no reading against the framework.", open: (m.unresolved || []).join(" ") || "Unresolved technical criteria remain for every sector read.", content: m,
    meta: { kind: "framework mapping", concept: m.concept, sourceVersions: m.provisions.map(p => ({ id: p.id, locator: p.locator })) } });
  // 9. the withheld link
  add({ id: "CS-C-000093 → CS-C-000027", group: "Withheld links", collection: "concepts", type: "link", risk: "medium", priority: "later", explain: "An approved concept (Cooling demand feedback) links to a draft concept.", source: "data/taxonomy/concepts/approved.json", change: "Approve the draft concept or drop the link.", why: "D-0024 keeps the link and filters it from release views.", yes: "The link shows in release views.", no: "The link stays filtered.", open: "Approving the draft concept is a separate decision.", content: { from: "CS-C-000093", to: "CS-C-000027" },
    meta: { kind: "link", targetStatus: (T.approved.some(c => c.id === "CS-C-000027") ? "approved" : "draft") } });
  for (const it of items) { const r = RP.route(it); it.route = r.route; it.routeReasons = r.reasons; it.releaseBlocks = r.releaseBlocks; it.groupKey = r.groupKey || r.cohortKey || ""; }
  return items;
}
function workbenchPage(items) {
  const groups = [...new Set(items.map(i => i.group))];
  const opts = k => [...new Set(items.map(i => i[k]))].sort().map(v => `<option>${esc(v)}</option>`).join("");
  const plan = RP.plan(items), RT = { individual: "Read on its own", group: "Read as one group", cohort: "Identical exact matches, read through a sample", control: "Control: inspected, never tagged" };
  const card = i => `<article class="card" data-risk="${esc(i.risk)}" data-collection="${esc(i.collection)}" data-type="${esc(i.type)}" data-route="${esc(i.route)}" data-reason="${esc(i.routeReasons.join(" "))}" data-group="${esc(i.groupKey)}" data-blocks="${esc(i.releaseBlocks.join(" "))}" data-hash="${esc(i.meta.contentHash)}" data-id="${esc(i.id)}">
<h3>${esc(i.id)} <span class="st">${esc(i.risk)} risk</span> <span class="st">${esc(i.priority)}</span></h3>
<dl><dt>In plain words</dt><dd>${esc(i.explain)}</dd><dt>Original source or record</dt><dd>${esc(i.source)}</dd><dt>Proposed change</dt><dd>${esc(i.change)}</dd><dt>Why</dt><dd>${esc(i.why)}</dd>
<dt>If approved</dt><dd>${esc(i.yes)}</dd><dt>If rejected</dt><dd>${esc(i.no)}</dd><dt>What remains uncertain</dt><dd>${esc(i.open)}</dd><dt>Suggested priority</dt><dd>${esc(i.priority)}</dd>
<dt>Route (D-0048, in force from 19 December 2026)</dt><dd>${esc(RT[i.route])}${i.groupKey ? ` <span class="sec">(${esc(i.groupKey)})</span>` : ""}. ${esc(i.routeReasons.join(" "))}</dd>
${i.releaseBlocks.length ? `<dt>Held from release whatever the reading</dt><dd>${esc(i.releaseBlocks.join(" "))}</dd>` : ""}<dt>Content hash read</dt><dd class="sec"><code>${esc(i.meta.contentHash.slice(0, 16))}</code></dd></dl>
<div class="noprint wb-mark"></div></article>`;
  const body = `<p class="crumbs"><a href="../index.html">All previews</a> / Owner review workbench</p>
<h1>Owner review workbench</h1>
<p class="lede">Everything awaiting a decision, in one place, read from the drafts as they stand. ${items.length} items in ${groups.length} groups.</p>
<div class="note note--limit"><span class="lab">This page approves nothing</span><br>It writes no approval, no decision and no receipt. Your notes stay in this browser and leave it only if you download a worksheet. A worksheet is a record of your reading, not an approval: approvals are still recorded by you in the decision log, as now.</div>
<details><summary>A proposed way to route the review (D-0048, a proposal that replaces D-0044)</summary>
<p>Items are routed by D-0048 (in force from 19 December 2026): individual, group, cohort or control. A route says how an item is read and recorded; it approves nothing. Every decision is still recorded by a person, and sampling alone never authorises promotion.</p>
<ol><li><strong>Read on its own</strong>: any change to an approved concept, every proposed other name, the withheld link, governance decisions, finance and status tags, readings against India's Climate Finance Taxonomy, material qualifiers, claims about people, harm or cause, rules, conflicts and unresolved sources, and anything whose kind or fields are missing.</li>
<li><strong>Read as one group</strong>: a stated scope, its members listed by id and content hash, its exclusions and exceptions recorded. A record added later is never covered by the group's decision.</li>
<li><strong>Identical exact matches</strong>: the same collection, field, mapping version and concept. A reproducible sample of five (or all, if fewer) is read first; one failure sends the whole cohort back to one-by-one reading. Five is a working minimum, not a statistical assurance.</li>
<li><strong>Controls</strong> are read one by one, outside every batch, and never create a tag. "Underway" alone proves neither pilot nor operational; "season" alone proves neither pre-season nor during-event.</li></ol>
<p>Every approval names the content hash it read; a later change to the item or its source sends it back. A failed source check or a missing material qualifier holds an item from release even after a positive reading.</p>
<p class="sec">Workload today: ${plan.workload.before.decisions} decisions. Under the proposal: ${plan.workload.after.decisions} decisions (${plan.workload.after.individual} one by one, ${plan.workload.after.groupDecisions} groups, ${plan.workload.after.cohortDecisions} cohorts), ${plan.workload.after.controlsInspected} controls inspected, ${plan.workload.after.itemsRead} items read. Held from release whatever the reading: ${plan.releaseBlocked.length}.</p></details>
<form class="noprint" id="wbf" onsubmit="return false"><fieldset><legend>Show</legend><div class="row">
<label>Risk <select name="risk"><option value="">Any</option>${opts("risk")}</select></label>
<label>Collection <select name="collection"><option value="">Any</option>${opts("collection")}</select></label>
<label>Kind of decision <select name="type"><option value="">Any</option>${opts("type")}</select></label>
<label>Proposed route <select name="route"><option value="">Any</option>${opts("route")}</select></label></div>
<p id="wbn" class="sec" aria-live="polite"></p></fieldset>
<div class="row"><label><input type="checkbox" id="wbkeep"> Keep my notes in this browser</label><button type="button" id="wbcsv">Download worksheet (CSV)</button><button type="button" id="wbjson">Download worksheet (JSON)</button><button type="button" id="wbclear">Clear my notes</button><button type="button" onclick="print()">Print</button></div></form>
${groups.map(g => `<section><h2>${esc(g)} (${items.filter(i => i.group === g).length})</h2>${items.filter(i => i.group === g).map(card).join("\n")}</section>`).join("\n")}
${items.some(i => i.type === "source") ? "" : `<section><h2>Source checks not yet passed (0)</h2><p class="sec">Every source the drafts rest on passed its check or is one of the site's own files. Nothing here waits on a source check.</p></section>`}`;
  return page("Owner review workbench", body, { page: "workbench", scripts: ["workbench.js"] });
}
const WB_JS = `(function(){"use strict";
var KEY="cs-tx-workbench-v1",store=null;try{store=window.localStorage;store.getItem("x")}catch(e){store=null}
var notes={};try{var s=store&&store.getItem(KEY);if(s){notes=JSON.parse(s)||{};document.getElementById("wbkeep").checked=true}}catch(e){notes={}}
var keep=function(){var k=document.getElementById("wbkeep");if(!store)return;try{if(k.checked)store.setItem(KEY,JSON.stringify(notes));else store.removeItem(KEY)}catch(e){}};
var cards=[].slice.call(document.querySelectorAll("article[data-id]"));
cards.forEach(function(c){var id=c.getAttribute("data-id"),n=notes[id]||{reading:"",note:""},m=c.querySelector(".wb-mark"),uid="r"+Math.random().toString(36).slice(2);
m.innerHTML='<fieldset><legend>My reading (not an approval)</legend><div class="row">'+["not read","agree","disagree","unsure"].map(function(v){return '<label><input type="radio" name="'+uid+'" value="'+v+'"> '+v+'</label>'}).join("")+'</div><label>Note <textarea maxlength="1000"></textarea></label></fieldset>';
var r=m.querySelectorAll("input"),t=m.querySelector("textarea");[].forEach.call(r,function(x){x.checked=x.value===(n.reading||"not read");x.addEventListener("change",function(){notes[id]=notes[id]||{};notes[id].reading=x.value;keep()})});t.value=n.note||"";t.addEventListener("input",function(){notes[id]=notes[id]||{};notes[id].note=t.value.slice(0,1000);keep()})});
var f=document.getElementById("wbf"),out=document.getElementById("wbn");function show(){var q={risk:f.risk.value,collection:f.collection.value,type:f.type.value,route:f.route.value},n=0;cards.forEach(function(c){var ok=["risk","collection","type","route"].every(function(k){return !q[k]||c.getAttribute("data-"+k)===q[k]});c.classList.toggle("hide",!ok);if(ok)n++});out.textContent=n+" of "+cards.length+" items shown."}
f.addEventListener("change",show);show();document.getElementById("wbkeep").addEventListener("change",keep);
var rows=function(){return cards.map(function(c){var id=c.getAttribute("data-id"),n=notes[id]||{};return{id:id,risk:c.getAttribute("data-risk"),collection:c.getAttribute("data-collection"),type:c.getAttribute("data-type"),route:c.getAttribute("data-route"),route_reason:c.getAttribute("data-reason"),group:c.getAttribute("data-group"),release_blocks:c.getAttribute("data-blocks"),content_hash:c.getAttribute("data-hash"),reading:n.reading||"not read",note:n.note||""}})};
var save=function(name,type,text){var a=document.createElement("a");a.href=URL.createObjectURL(new Blob([text],{type:type}));a.download=name;document.body.appendChild(a);a.click();setTimeout(function(){URL.revokeObjectURL(a.href);a.remove()},0)};
var cell=function(v){v=String(v);if(/^[=+\\-@\\t\\r]/.test(v))v="'"+v;return /[",\\n]/.test(v)?'"'+v.replace(/"/g,'""')+'"':v};
document.getElementById("wbcsv").addEventListener("click",function(){var r=rows(),h=["id","risk","collection","type","route","route_reason","group","release_blocks","content_hash","reading","note"];save("review-worksheet.csv","text/csv",["# A reviewer's worksheet: not an approval record"].concat([h.join(",")]).concat(r.map(function(x){return h.map(function(k){return cell(x[k])}).join(",")})).join("\\n")+"\\n")});
document.getElementById("wbjson").addEventListener("click",function(){save("review-worksheet.json","application/json",JSON.stringify({kind:"common-shade-review-worksheet",version:2,routing:"D-0048, in force from 2026-12-19 (D-0053)",note:"A reviewer's worksheet: not an approval record.",items:rows()},null,1))});
document.getElementById("wbclear").addEventListener("click",function(){notes={};if(store)try{store.removeItem(KEY)}catch(e){}location.reload()});
})();`;

// ---------- main ----------
function main() {
  const T = L.load();
  if (T.config.integration !== false) throw new Error("data/taxonomy/config.json integration is not false; the preview refuses to run");
  const syn = JSON.parse(fs.readFileSync(SYN, "utf8"));
  fs.rmSync(OUT, { recursive: true, force: true });
  const a = buildMode(T, "release", syn), b = buildMode(T, "dev", syn);
  const items = workbench(T);
  write(path.join(OUT, "workbench", "index.html"), workbenchPage(items));
  write(path.join(OUT, "workbench", "workbench.js"), WB_JS);
  write(path.join(OUT, "index.html"), page("Private previews", `<h1>Private previews: ${esc(W.COPY.title)}</h1>
<p class="lede">Three previews, kept apart. None is published, indexed or exported.</p>
<ul class="doors"><li><a href="release/index.html"><strong>${esc(W.MODES.release.label)}</strong><span class="sec">${esc(W.MODES.release.say)}</span></a></li>
<li><a href="dev/index.html"><strong>${esc(W.MODES.dev.label)}</strong><span class="sec">${esc(W.MODES.dev.say)}</span></a></li>
<li><a href="workbench/index.html"><strong>Owner review workbench</strong><span class="sec">${items.length} items awaiting a decision, with what approval and rejection would change. It approves nothing.</span></a></li>
<li><a href="../explore/index.html"><strong>Candidate research-review preview</strong><span class="sec">The earlier preview of every candidate concept and draft tag, for research review only.</span></a></li></ul>`, { page: "previews" }));
  const groups = {}; items.forEach(i => { groups[i.group] = (groups[i.group] || 0) + 1; });
  console.log(`preview-05: ${path.relative(ROOT, OUT)}/`);
  console.log(`  release: ${a.concepts} approved concepts, ${a.statementsShown} statements, ${a.records} records with reviewed tags`);
  console.log(`  dev: ${b.concepts} approved concepts, ${b.statementsShown} fictional statements shown, ${b.refused.length} refused (${b.refused.map(r => r.id + ": missing " + r.missing.join(", ")).join("; ")}), ${b.records} fictional records`);
  console.log(`  workbench: ${items.length} items: ${Object.entries(groups).map(([k, v]) => k + " " + v).join("; ")}`);
}
if (require.main === module) main();
module.exports = { OUT, SYN, modeData, workbench };
