// The heat taxonomy's working edition: /evidence/heat-taxonomy/ ("Heat Taxonomy - A shared language for heat"), Phase 6.0 Prompt 06 (D-0054).
//
//   page({ page, write })  called by tools/build-pages.js. Writes, under evidence/heat-taxonomy/:
//                            index.html            the landing: question, intro, the working edition label and what it
//                                                  covers, the four routes, how to cite, downloads and corrections
//                            explore/              search, seven ways in, the rest folded, every term A to Z, relationships
//                                                  in plain words (works without JavaScript)
//                            facet/<T01..T16>/     one page per facet, broader terms with narrower ones under them
//                            concept/              every term A to Z;  concept/<id>/  one page per term
//                            classify/ invest/ gaps/  the three tools (static page that says what it needs, then ui.js)
//                            downloads/            the files and their SHA-256 hashes, from one public snapshot
//                            assets/               the shared cores, ui.js, txp.js (window.TXP) and taxonomy.css
//   context()              compact entries on /evidence/, /fund/, /heat-tools/ and /plan/investment/ (<!--htx--> markers)
//   md(SITE)               the llms-full.txt section
//   publicState()          { cfg, snap, audit } for the checks
//
// Every output is fed by one projection, tools/taxonomy/release-06.js publicSnapshot(): approved terms whose recorded
// approval matches their current words, English labels, links between published terms only, the withheld link refused,
// and assignments, assertions and mappings only with a matching approval record (none yet). The flag is
// data/taxonomy/release.json: closed unless it is complete and names an adopted decision; closed, this removes the folder
// and empties the marker blocks, so a rebuild is the rollback. The private audit of what was held goes outside the
// checkout (PHASE6_STATE, default ../beattheheat-asia.phase6-state/06/audit.json), never into a served file.
"use strict";
const ORIGIN = require("./site-origin.js");
const fs = require("fs"), path = require("path"), crypto = require("crypto");
const ROOT = path.join(__dirname, "..");
const R = require("./taxonomy/release-06.js"), L = require("./taxonomy/lib.js"), X = require("./taxonomy/explore.js");
const W = require("./taxonomy/experience/words.js"), WALK = require("./taxonomy/experience/walk-core.js"), EXPLAIN = require("./taxonomy/experience/explain-core.js");
const F = require("./taxonomy/experience/finance-core.js"), G = require("./taxonomy/experience/gaps-core.js");
const H = require("./heat-taxonomy-text.js");

const DIR = "evidence/heat-taxonomy";
const OUT = path.join(ROOT, DIR);
const CORES = ["search-core.js", "experience/walk-core.js", "experience/explain-core.js", "experience/classify-core.js", "experience/finance-core.js", "experience/gaps-core.js", "experience/ui.js"];
const STATE = process.env.PHASE6_STATE || path.join(ROOT, "..", "beattheheat-asia.phase6-state");
const esc = s => String(s == null ? "" : s).replace(/[&<>"]/g, c => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;" }[c]));
const AS = require("./taxonomy/assign-61.js"), DW = require("./doorways.js");
const V = () => (fs.readFileSync(path.join(ROOT, "index.html"), "utf8").match(/styles\.css\?v=(\d+)/) || [, "1"])[1];
const sha = b => crypto.createHash("sha256").update(b).digest("hex");

let CACHE = null;
function publicState() {
  if (CACHE) return CACHE;
  const cfg = R.config();
  if (!cfg.open) return (CACHE = { cfg, snap: null, audit: null });
  const T = L.load(), { snap, audit } = R.publicSnapshot(T, cfg);
  return (CACHE = { cfg, T, snap, audit });
}
const counts = snap => ({ concepts: snap.concepts.length, facets: snap.facets.length, hierarchy: snap.hierarchy.length, related: snap.related.length,
  assignments: snap.assignments.length, assertions: snap.assertions.length, mappings: snap.mappings.length });

// ---------- the data the pages and the page script read, all from the snapshot ----------
function data(T, snap) {
  const broader = {}, related = {};
  snap.hierarchy.forEach(h => (broader[h.narrower] = broader[h.narrower] || []).push(h.broader));
  snap.related.forEach(r => { (related[r.from] = related[r.from] || []).push(r.to); (related[r.to] = related[r.to] || []).push(r.from); });
  const srcBy = new Map(snap.sources.map(s => [s.id, s]));
  const concepts = snap.concepts.map(c => ({ id: c.id, l: c.prefLabel, d: c.facet, b: broader[c.id] || [], r: [...new Set(related[c.id] || [])],
    def: c.definition, inc: c.include, exc: c.exclude, ex: c.example, near: c.nearMiss, a: c.altLabels || [],
    refs: (c.refs || []).map(r => ({ s: r.sourceId, at: r.locator })) }));
  // the search index, built from the projection: published terms, English names, senses of a homonym that name a published
  // term or a framework only
  const TP = { approved: concepts.map(c => ({ id: c.id, dimension: c.d, label: c.l, aliases: c.a, broader: c.b, definition: c.def, include: c.inc, status: "approved" })),
    candidates: [], homonyms: T.homonyms };
  const ix = X.index(TP, "release");
  // India's Climate Finance Taxonomy: the framework's own located words and the official activity codes, only while the
  // framework's source passed the check; Common Shade's readings and screening criteria are not in this edition
  const fw = T.frameworks.find(f => f.id === "icft-2026-12"), fwSrc = fw && T.sources.find(s => s.id === fw.sourceId);
  const fwOk = !!(fwSrc && fwSrc.checked === "passed");
  const icft = fwOk ? {
    framework: { id: fw.id, title: fw.title, authority: fw.authority, published: fw.published, version: fw.version, legalStatus: fw.legalStatus, url: fw.url },
    provisions: T.provisions.filter(p => p.framework === fw.id).map(p => ({ id: p.id, term: p.term, locator: `section ${p.section}, printed page ${p.printedPage}, PDF page ${p.pdfPage}`, topics: p.topics })),
    activities: T.activities.map(a => ({ id: a.id, system: a.system === "nic" ? "NIC-2025" : "ISIC Rev. 5", code: a.code, title: a.title, at: a.locator })),
    mappings: [], criteria: [] } : null;
  // per-term metadata for the term pages only (not sent to the page scripts): the term's own version and its canonical
  // address, read from the snapshot and checked against the registry; the scheme's version never stands in for either
  const meta = new Map(snap.concepts.map(c => {
    const reg = T.approved.find(x => x.id === c.id), want = L.conceptUri(c.id);
    if (!/^\d+\.\d+\.\d+$/.test(String(c.version || ""))) throw new Error(`heat taxonomy: ${c.id} has no term version in the snapshot`);
    if (!reg || reg.version !== c.version) throw new Error(`heat taxonomy: ${c.id} term version ${c.version} differs from the registry (${reg && reg.version})`);
    if (c.uri !== want || (reg.uri && reg.uri !== want)) throw new Error(`heat taxonomy: ${c.id} address ${c.uri} is not its canonical address ${want}`);
    return [c.id, { v: c.version, uri: c.uri }];
  }));
  return { concepts, ix, icft, srcBy, assignments: snap.assignments, meta };
}

// ---------- the page pieces ----------
const crumbsAt = trail => `<nav class="tx-crumbs" aria-label="In this vocabulary"><ol>${trail.map(([u, t], i) => i === trail.length - 1 ? `<li aria-current="page">${esc(t)}</li>` : `<li><a href="${u}">${esc(t)}</a></li>`).join("")}</ol></nav>`;
const top = [H.BASE, H.TITLE];
const badge = rel => `<p class="tx-ed"><a href="${H.BASE}#edition"><span class="tx-ed__l">${esc(rel.label)}</span> ${esc(rel.version)}, ${esc(rel.releaseDate)}</a></p>`;
// the site header draws the breadcrumbs (tools/site-nav.js, names in data/site/nav.json); trail documents the path only
const wrap = (rel, trail, inner) => `<article class="tx container">${badge(rel)}${inner}</article>`;
const conceptUrl = id => `${H.BASE}concept/${id}/`;

function shell(pg, slug, title, desc, body, { page: name, scripts = [] } = {}) {
  const v = V();
  const head = `<link rel="stylesheet" href="${H.BASE}assets/taxonomy.css?v=${v}">` + scripts.map(s => `<script src="${H.BASE}assets/${s}?v=${v}" defer></script>`).join("");
  return pg(slug, title, desc, body, head).replace('<main id="main" tabindex="-1">', `<main id="main" tabindex="-1" data-page="${name}">`);
}

function landing(rel, n, e) {
  return `<header class="tx-head"><h1>${esc(H.NAME.short)}</h1><p class="tx-qq">${esc(H.NAME.subtitle)}</p>${H.OPENING.map(p => `<p class="tx-lede">${esc(p)}</p>`).join("")}</header>
<ul class="tx-doors" aria-label="Four tools">${H.ROUTES.map(r => `<li><a href="${H.BASE}${r.path}"><strong>${esc(r.label)}</strong><span>${esc(r.say)}</span></a></li>`).join("")}</ul>
<section aria-labelledby="why-h" id="why"><h2 id="why-h">${esc(H.WHY.h)}</h2>${H.WHY.say.map(p => `<p>${esc(p)}</p>`).join("")}</section>
<section aria-labelledby="en-h" id="enables"><h2 id="en-h">${esc(H.ENABLES.h)}</h2><ol class="tx-helps">${H.ENABLES.items(n).map(([k, v]) => { const i = v.indexOf(". "); return `<li><strong>${esc(k)}</strong> ${esc(v.slice(0, i + 1))}${i > 0 && i < v.length - 2 ? ` <span class="tx-sec">${esc(v.slice(i + 2))}</span>` : ""}</li>`; }).join("")}</ol><p class="tx-sec">${esc(H.ENABLES.limit)}</p></section>
<section class="cs-card tx-edition" id="edition" aria-labelledby="ed-h"><h2 id="ed-h"><span class="tx-ed__l">${esc(e.label)}</span> What this edition is</h2>
<p><strong>${esc(e.summary)}</strong> ${esc(e.scope)}</p>
<p>${esc(e.notYet)} ${esc(H.UNKNOWN)}</p>
<details><summary>How the terms were written</summary><p>${esc(e.method)} ${esc(e.english)}</p><p>Content version ${esc(e.contentVersion)}. The version number changes when a term is added, removed or reworded; the content version changes with any change to the published data.</p></details>
<h3 id="cite">${esc(H.CITE.h)}</h3><p class="tx-sec">${esc(H.CITE.say)}</p><p class="tx-cite"><code>${esc(e.cite)}</code></p><p>${esc(e.licence)} ${esc(e.rights)}</p>
<p><a href="${H.BASE}connections/">${esc(H.CONNECT.title)}</a>: ${esc(H.CONNECT.desc)}</p>
<p><a href="${H.BASE}assertion/">${esc(H.ASSERT.indexTitle)}</a>: ${esc(H.ASSERT.indexSay)}</p>
<p><a href="${H.BASE}downloads/">Downloads</a>: CSV, JSON, JSON-LD, SKOS Turtle, a spreadsheet, a README, a citation file, the version history and a SHA-256 manifest. <a href="/corrections/">Corrections</a>: ${esc(e.corrections)}</p></section>
<section aria-labelledby="how-h"><h2 id="how-h">How terms connect, in plain words</h2><dl class="tx-rel">${H.RELATIONS.map(([k, v]) => `<dt>${esc(k)}</dt><dd>${esc(v)}</dd>`).join("")}</dl><p class="tx-sec">${esc(H.NO_MATCH)}</p></section>
<section aria-labelledby="ways-h"><h2 id="ways-h">Sixteen ways of looking</h2><p class="tx-sec">Each facet asks one question of a situation. Together they hold ${n.concepts} terms.</p>
<ul class="tx-chips">${Object.keys(W.FACETS).map(d => `<li><a href="${H.BASE}facet/${d}/">${esc(W.FACETS[d].name)}</a></li>`).join("")}</ul></section>
<p class="tx-close" id="working">${esc(H.CLOSING)} <a href="/corrections/">Send a correction</a> or <a href="/join/">share an example from practice</a>.</p>`;
}

function explorer(D, rel) {
  const by = new Map(D.concepts.map(c => [c.id, c]));
  const used = AS.targets(D.assignments), doors = DW.manifest().on;
  // records grouped by the collection they come from, so one large collection never hides another; up to USED_EACH per group
  const COLL = [["solution", "Solutions"], ["lk_practices", "Local practices"], ["cities", "Cities"], ["hap_archive", "India heat action plans"], ["loops", "Vicious cycles"], ["businesses", "Businesses"]];
  const USED_EACH = 12, USED_SHOWN = USED_EACH;
  const collOf = r => { const k = r.split(":")[0].replace(/^solutions$/, "solution"); return COLL.find(x => x[0] === k) ? k : "other"; };
  const usedGroups = rows => [...COLL, ["other", "Other records"]].map(([k, name]) => {
    const g = rows.filter(u => collOf(u.record) === k).sort((a, b) => (/^assignment:owner-/.test(b.id || "") ? 1 : 0) - (/^assignment:owner-/.test(a.id || "") ? 1 : 0)); if (!g.length) return "";
    return `<h3>${esc(name)} (${g.length})</h3><ul>${g.slice(0, USED_EACH).map(u => `<li>${u.page ? `<a href="${esc(u.page)}">${esc(u.label)}</a>` : esc(u.label)}<br><span class="tx-sec">${esc(u.meaning)}</span></li>`).join("")}</ul>${g.length > USED_EACH ? `<p class="tx-sec">${g.length - USED_EACH} more in this group.</p>` : ""}`;
  }).join("");
  const reads = c => doors ? DW.termLinks({ refs: c.refs.map(r => ({ sourceId: r.s, locator: r.at })) }) : [];
  const readsHtml = (list, say) => list.length ? `<h2>Read it on Common Shade</h2><p class="tx-sec">${esc(say)}</p><ul class="tx-chips">${list.map(l => `<li><a href="${esc(l.url)}">${esc(l.say.charAt(0).toUpperCase() + l.say.slice(1))}</a></li>`).join("")}</ul>` : "";
  const GR = WALK.build({ concepts: D.concepts, statements: [] });
  const link = id => `<a href="${conceptUrl(id)}">${esc(by.get(id).l)}</a>`;
  const out = {};
  const facetReads = list => { const n = new Map(); for (const c of list) for (const l of reads(c)) { const k = l.url.split("#")[0]; const e = n.get(k) || { url: k, say: l.say, n: 0 }; e.n++; n.set(k, e); } return [...n.values()].sort((a, b) => b.n - a.n || a.url.localeCompare(b.url)).slice(0, 3); };
  // facets
  for (const d of Object.keys(W.FACETS)) {
    const list = WALK.byFacet(GR, d), roots = list.filter(c => !c.b.length || !c.b.some(b => by.get(b) && by.get(b).d === d));
    const kids = c => (GR.adj[c.id] || []).filter(r => r.kind === "narrower").map(r => by.get(r.other)).filter(k => k.d === d).sort((a, b) => a.l.localeCompare(b.l));
    const tree = (c, seen) => { if (seen.has(c.id)) return ""; seen.add(c.id); const k = kids(c); return `<li>${link(c.id)}${k.length ? `<ul>${k.map(x => tree(x, seen)).join("")}</ul>` : ""}</li>`; };
    const seen = new Set();
    out[`facet/${d}`] = { title: W.FACETS[d].name, desc: `${W.FACETS[d].ask} ${list.length} terms in the ${H.TITLE}.`, page: "facet",
      body: wrap(rel, [top, [H.BASE + "explore/", "Explore"], [null, W.FACETS[d].name]], `<p class="tx-kick">Facet ${esc(d)}</p><h1>${esc(W.FACETS[d].name)}</h1><p class="tx-qq">${esc(W.FACETS[d].ask)}</p>
<p class="tx-sec">${list.length} terms, alphabetical, with narrower terms under the broader one. Choose one to see what it means and what it connects to.</p>
<ul class="tx-tree">${roots.sort((a, b) => a.l.localeCompare(b.l)).map(c => tree(c, seen)).join("")}</ul>${readsHtml(facetReads(list), "The pages most of these terms were drawn from: further reading, not evidence about the terms.")}<p><a href="${H.BASE}explore/">Other ways in</a></p>`) };
  }
  // concepts
  for (const c of D.concepts) {
    const rows = EXPLAIN.explain({ id: c.id, l: c.l, def: c.def, inc: c.inc, exc: c.exc, ex: c.ex, near: c.near }, [], W);
    const q = r => `<section aria-labelledby="q-${r.id}"><h3 id="q-${r.id}">${esc(r.q)}</h3>${r.empty ? `<p class="tx-sec">${esc(r.say)}</p>` : `<ul>${r.items.map(it => `<li><span class="tx-kind">${esc(it.kind)}</span> ${esc(it.text)}</li>`).join("")}</ul>`}</section>`;
    const nb = WALK.neighbours(GR, c.id);
    const lanes = { up: nb.rows.filter(r => r.kind === "broader"), down: nb.rows.filter(r => r.kind === "narrower"), side: nb.rows.filter(r => r.kind === "related") };
    const lane = (t, say, rs) => `<div class="tx-lane"><p class="tx-kind">${esc(t)}</p><p class="tx-sec">${esc(say)}</p>${rs.length ? `<ul class="tx-chips">${rs.map(r => `<li>${link(r.other)}</li>`).join("")}</ul>` : `<p class="tx-sec">None recorded.</p>`}</div>`;
    const src = c.refs.map(r => { const s = D.srcBy.get(r.s); return s ? `<li>${s.url ? `<a href="${esc(s.url)}">${esc(s.title)}</a>` : esc(s.title)}${s.publisher ? `, ${esc(s.publisher)}` : ""}${s.year ? ` (${esc(s.year)})` : ""}${r.at ? ` <span class="tx-sec">at ${esc(r.at)}</span>` : ""}</li>` : ""; }).filter(Boolean);
    const m = D.meta.get(c.id);
    if (!m) throw new Error(`heat taxonomy: no version or address for ${c.id}`);
    const answered = rows.filter(r => !r.empty), open = rows.filter(r => r.empty);
    const usedHtml = (used[c.id] || []).length ? `<p class="tx-sec">Records classified with this term by a recorded decision: ${used[c.id].length} in all. A classification says what a record describes; it is not evidence that anything was delivered or worked.</p>${usedGroups(used[c.id])}${used[c.id].length > USED_SHOWN ? `<p class="tx-sec">Every record is listed in the <a href="${H.BASE}connections/record-index.json">record index</a>.</p>` : ""}` : `<p class="tx-sec">No record in this edition is classified with this term yet. That means not yet reviewed, not none.</p>`;
    out[`concept/${c.id}`] = { title: c.l, desc: `${c.l}: ${c.def}`, page: "concept",
      body: wrap(rel, [top, [H.BASE + "facet/" + c.d + "/", W.FACETS[c.d].name], [null, c.l]], `<p class="tx-kick">${esc(W.FACETS[c.d].name)}</p><h1>${esc(c.l)}</h1>
${answered.map(q).join("")}
<h2>Where this term is used</h2>${usedHtml}
<h2>Connections</h2><p class="tx-sec">${esc(H.NOT_EVIDENCE)}</p>
<div class="tx-lanes">${lane("Broader", H.RELATIONS[0][1], lanes.up)}${lane("Related", H.RELATIONS[2][1], lanes.side)}${lane("Narrower", H.RELATIONS[1][1], lanes.down)}</div>
<h2>Where the term comes from</h2>${src.length ? `<ul>${src.join("")}</ul>` : `<p class="tx-sec">No source recorded.</p>`}
${reads(c).length ? readsHtml(reads(c), "Where Common Shade explains this: the page its definition was drawn from. Further reading, not evidence about the term.") : readsHtml(facetReads(WALK.byFacet(GR, c.d)), "This definition rests on outside sources. Pages most terms in its facet were drawn from: further reading about the area, not about this term.")}
<h2>What this edition does not answer yet</h2><p class="tx-sec">${esc(H.gapLine(open.length, rows.length))} No finding and no reading of India's Climate Finance Taxonomy is linked to this term in this edition, and no tier is assigned. A blank here is not evidence of absence.</p>
${open.length ? `<details><summary>The ${open.length} open questions</summary><ul>${open.map(r => `<li>${esc(r.q)}</li>`).join("")}</ul><p class="tx-sec">Working on one of these for a project? <a href="${H.BASE}gaps/">Name what you still need to know</a> turns it into one evidence question.</p></details>` : ""}
<h2>Cite this term</h2><dl class="tx-dl">
<dt>Also called</dt><dd>${c.a.length ? c.a.map(esc).join("; ") : "No other names recorded."}</dd>
<dt>Version</dt><dd>Term version ${esc(m.v)}, in ${esc(rel.label.toLowerCase())} ${esc(rel.version)}.</dd>
<dt>Permanent address</dt><dd><a href="${esc(m.uri)}">${esc(m.uri)}</a>, identifier <code>${esc(c.id)}</code></dd>
<dt>Corrections</dt><dd>Something wrong? The <a href="/corrections/?concept=${encodeURIComponent(c.id)}&amp;version=${encodeURIComponent(m.v)}">corrections page</a> says how to tell us; the link carries this term's identifier and version, nothing else. Quote the identifier ${esc(c.id)} and term version ${esc(m.v)}.</dd></dl>`) };
  }
  // A to Z
  const az = WALK.alphabetic(GR);
  const azHtml = Object.keys(az).map(k => `<h3>${esc(k)}</h3><ul class="tx-chips">${az[k].map(c => `<li>${link(c.id)}${(used[c.id] || []).length ? ` <span class="tx-sec">(${used[c.id].length} record${used[c.id].length === 1 ? "" : "s"})</span>` : ""}</li>`).join("")}</ul>`).join("");
  out.concept = { title: "Every term, A to Z", desc: `Every term in the ${H.TITLE}, from A to Z.`, page: "terms",
    body: wrap(rel, [top, [null, "Every term"]], `<h1>Every term, A to Z</h1><p class="tx-sec">${D.concepts.length} terms. Each has its own page with a definition and its connections.</p>${azHtml}`) };
  out.facet = { title: "Sixteen ways of looking", desc: `The sixteen facets of the ${H.TITLE}.`, page: "facets",
    body: wrap(rel, [top, [null, "Facets"]], `<h1>Sixteen ways of looking</h1><ul class="tx-doors">${Object.keys(W.FACETS).map(d => `<li><a href="${H.BASE}facet/${d}/"><strong>${esc(W.FACETS[d].name)}</strong><span>${esc(W.FACETS[d].ask)}</span></a></li>`).join("")}</ul>`) };
  out.explore = { title: "Explore the connections", desc: H.ROUTES[0].say, page: "explore", scripts: ["search-core.js", "txp.js", "ui.js"],
    body: wrap(rel, [top, [null, "Explore"]], `<h1>Explore the connections</h1>
<p class="tx-lede">Start with a person, a place, a kind of heat, a way to protect people, an institution, a way to pay or an outcome. Then move one connection at a time.</p>
<form role="search" id="xs" onsubmit="return false" hidden><label for="xq">Find a term</label><div class="row"><input id="xq" type="search" autocomplete="off" spellcheck="false"><button type="reset">Clear</button></div></form>
<div id="xr" aria-live="polite"></div><p class="tx-sec">${esc(H.NO_MATCH)} A term found here is a word in the vocabulary, not evidence.</p>
<h2>Where would you like to start?</h2><ul class="tx-doors">${W.START.map(s => `<li><a href="${H.BASE}facet/${s.id}/"><strong>${esc(s.label)}</strong><span>${esc(W.FACETS[s.id].ask)}</span></a></li>`).join("")}</ul>
<details><summary>More ways in</summary><ul class="tx-chips">${Object.keys(W.FACETS).filter(d => !W.START.some(s => s.id === d)).map(d => `<li><a href="${H.BASE}facet/${d}/">${esc(W.FACETS[d].name)}</a></li>`).join("")}</ul></details>
<h2>How terms connect, in plain words</h2><dl class="tx-rel">${H.RELATIONS.map(([k, v]) => `<dt>${esc(k)}</dt><dd>${esc(v)}</dd>`).join("")}</dl>
<details><summary>Every term from A to Z</summary><p class="tx-sec">A number beside a term counts the records classified with it by a recorded decision; it is not evidence that anything was delivered or worked.</p>${azHtml}</details>`) };
  return out;
}

function tools(D, rel) {
  const keepNote = `<p class="cs-note"><span class="cs-note__label">Stays in this browser</span><br>Nothing you type is sent anywhere or put in the address. It is kept in this browser only if you tick "Keep this in this browser", and Clear removes it.</p>`;
  const out = {};
  out.classify = { title: "Classify a project", desc: H.ROUTES[1].say, page: "classify", scripts: ["search-core.js", "classify-core.js", "txp.js", "ui.js"],
    body: wrap(rel, [top, [null, "Classify"]], `<h1>Classify a project</h1><p class="tx-lede">Describe a project in your own words or choose terms field by field. Suggestions show the exact words that triggered them, with what your words say about each: stated, intended, delivered, excluded, stopped or unclear. You accept, change or remove each one.</p>
${keepNote}<noscript><p class="cs-note cs-note--limit"><span class="cs-note__label">Needs JavaScript</span><br>This tool needs JavaScript. Every term is listed in <a href="${H.BASE}concept/">Every term, A to Z</a> and by facet in <a href="${H.BASE}explore/">Explore</a>, so you can choose terms by hand.</p></noscript>
<div id="app" data-app="classify"></div>`) };
  out.invest = { title: "Check a heat investment", desc: H.ROUTES[2].say, page: "invest", scripts: ["finance-core.js", "txp.js", "ui.js"],
    body: wrap(rel, [top, [null, "Check an investment"]], `<h1>Does this investment protect people from heat?</h1><p class="tx-lede">Ten questions as a checklist you fill in yourself, with India's Climate Finance Taxonomy's own words beside them. ${esc(H.NOT_ADVICE)}</p>
${keepNote}<p class="tx-sec">Already working on a plan? Continue in <a href="/plan/investment/">Assess a heat investment</a> or the <a href="/fund/heat-finance-lab/">Heat Finance Lab</a>.</p>
<noscript><p class="cs-note cs-note--limit"><span class="cs-note__label">Needs JavaScript</span><br>The checklist needs JavaScript. Its ten questions are below, to answer on paper.</p></noscript>
<ol class="tx-check" id="qs">${F.QUESTIONS.map(q => `<li>${esc(q.q)}</li>`).join("")}</ol>
<div id="app" data-app="invest"></div>`) };
  out.gaps = { title: "Name what you still need to know", desc: H.ROUTES[3].say, page: "gaps", scripts: ["gaps-core.js", "txp.js", "ui.js"],
    body: wrap(rel, [top, [null, "What you still need to know"]], `<h1>Name what you still need to know</h1><p class="tx-lede">Write one evidence question about a project: for whom, where, what is measured and what would change. Then note the evidence that would answer it, who is responsible and the next measurement. Print it or save it.</p>
${keepNote}<p class="tx-sec">${esc(H.UNKNOWN)} What you write here stays yours: it never enters any count on this site.</p>
<noscript><div class="cs-card"><p><strong>On paper:</strong> ${G.WS_FIELDS.map(f => esc(f.label)).join(", ")}. Then: ${G.WS_MORE.map(f => esc(f.label)).join(", ")}. The question reads: For [population] in [setting], does [measure] change [outcome]?</p></div></noscript>
<div id="app" data-app="gaps"></div>`) };
  return out;
}

function downloadsPage(rel, files) {
  const man = JSON.parse(files["manifest.json"].toString("utf8"));
  const rows = (man.files || []).map(f => `<tr><td><a href="${H.BASE}downloads/${esc(f.name || f.path)}" download>${esc(f.name || f.path)}</a></td><td>${esc(f.bytes != null ? f.bytes.toLocaleString("en") + " bytes" : "")}</td><td><code class="tx-hash">${esc(f.sha256)}</code></td></tr>`).join("");
  return { title: "Downloads", desc: `Every file of the ${H.TITLE}, ${rel.label.toLowerCase()} ${rel.version}, with SHA-256 hashes.`, page: "downloads",
    body: wrap(rel, [top, [null, "Downloads"]], `<h1>Downloads</h1><p class="tx-lede">The same published snapshot in every format. ${esc(rel.licence)}. ${esc(rel.rights)}</p>
<p class="tx-sec">${esc(rel.changes)} <a href="${H.BASE}downloads/manifest.json">manifest.json</a> lists every file with its SHA-256 hash and the snapshot it came from; <a href="${H.BASE}downloads/README.txt">README.txt</a> says what each holds.</p>
<div class="w" role="region" aria-label="Files and hashes" tabindex="0"><table><thead><tr><th scope="col">File</th><th scope="col">Size</th><th scope="col">SHA-256</th></tr></thead><tbody>
<tr><td><a href="${H.BASE}downloads/manifest.json" download>manifest.json</a></td><td>${files["manifest.json"].length.toLocaleString("en")} bytes</td><td><code class="tx-hash">${sha(files["manifest.json"])}</code></td></tr>${rows}</tbody></table></div>
<p>Cite as: ${esc(rel.cite)}</p>${(rel.previous || []).length ? `<h2>Earlier versions</h2><p class="tx-sec">Earlier versions stay where they were, unchanged, so a past citation still resolves to the words it cited.</p><ul>${rel.previous.map(p => `<li><a href="${H.BASE}downloads/${esc(p.version)}/manifest.json">${esc(p.version)}</a> (${esc(p.releaseDate)}): ${esc(p.changes)}</li>`).join("")}</ul>` : ""}`) };
}

// ---------- how records connect to terms (Phase 6.2A) ----------
// Four kinds of connection, kept apart: reading links (never exported here), record classifications (approved assignments
// only), evidence statements and external mappings (each only once approved). The record index carries the way from a
// record to its terms and back, and names every collection read, classified or not yet, so a missing one is explicit.
const GS = require("./taxonomy/graph-schema-62a.js");
function recordIndex(snap, rel) {
  const K = require("./taxonomy/cohorts-62a.js");
  const cf = path.join(L.DATA, "cohorts", "collections.json"), cols = fs.existsSync(cf) ? L.readJSON(cf).collections : [];
  const lab = new Map(snap.concepts.map(c => [c.id, c.prefLabel]));
  const recs = new Map();
  for (const a of snap.assignments) {
    const s = AS.source(a); if (s.why) continue;
    const r = recs.get(a.record) || { record: a.record, collection: String(a.record).split(":")[0], label: s.label, page: s.page, concepts: [] };
    r.concepts.push({ id: a.concept, label: lab.get(a.concept) || a.concept, uri: L.conceptUri(a.concept), field: a.field, quote: a.quote || "", meaning: a.meaning || "", decision: a.reviewRef });
    recs.set(a.record, r);
  }
  const records = [...recs.values()].sort((a, b) => a.record < b.record ? -1 : 1);
  const concepts = {}; for (const r of records) for (const c of r.concepts) (concepts[c.id] = concepts[c.id] || []).push(r.record);
  const norm = c => c === "solution" ? "solutions" : c;
  const byCol = {}; for (const r of records) byCol[norm(r.collection)] = (byCol[norm(r.collection)] || 0) + 1;
  const collections = cols.map(c => ({ collection: c.collection, name: K.NAMED[c.collection] || c.collection, recordsRead: c.eligible, classified: byCol[c.collection] || 0,
    state: byCol[c.collection] ? "classified" : "not yet classified" })).sort((a, b) => a.name < b.name ? -1 : 1);
  return { "@context": { cs: ORIGIN.ID + "/evidence/heat-taxonomy/schema/#" }, title: "Heat Taxonomy: record index",
    edition: rel.version, releaseDate: rel.releaseDate, contentVersion: rel.contentVersion, schema: "application-schema.json",
    meaning: "Which records the public edition classifies with which terms, and the way back from a term to its records. A classification says what a record describes; it is not evidence that anything was delivered or worked. A collection marked not yet classified has not been reviewed; that is not the same as no match.",
    counts: { records: records.length, classifications: records.reduce((n, r) => n + r.concepts.length, 0), assertions: snap.assertions.length, mappings: snap.mappings.length },
    collections, records, concepts, assertions: statements(snap, { records }) };
}
// a study checked through Europe PMC's machine-readable copy opens for a reader on its own page there
const readUrl = u => String(u || "").replace(/^https:\/\/www\.ebi\.ac\.uk\/europepmc\/webservices\/rest\/(PMC\d+)\/fullTextXML$/, "https://europepmc.org/article/PMC/$1");
// a relationship that does not end in a joining word takes a colon before what it names
const joined = reads => /(?:\b(?:in|for|out|by|with|to|of)|,)$/.test(reads) ? reads : reads + ":";
// a term linked to another term, from one study, is never read as true of every place the term covers
const within = s => /^CS-C-/.test(s.subject) && !s.study ? `${esc(H.CONNECT.within)} ` : "";
// evidence statements the edition publishes, read for people: each end named, the study as cited, the decision behind it
function statements(snap, ix) {
  const SG = require("./source-gate.js"), sc = GS.schema();
  let reg = {}; try { reg = L.readJSON(path.join(L.DATA, "registry", "approvals.json")).records || {}; } catch (e) { /* none */ }
  const byRec = new Map((ix ? ix.records : []).map(r => [r.record, r]));
  // labels of records that carry no classification yet (an organisation, an instrument), from the taxonomy's own entity records
  let ents = new Map(); try { ents = new Map(L.load().entities.map(e => [e.id, e])); } catch (e) { /* none */ }
  const entLabel = id => { const e = ents.get(id) || ents.get(String(id).replace(/^solutions:/, "solution:")); return e ? e.label : null; };
  const conceptLabel = id => { const c = snap.concepts.find(x => x.id === id); return c ? c.prefLabel : null; };
  // a source; Common Shade's own record is named by its public page, never by the data file behind it
  const srcOf = (r, subj) => {
    if (/^site:/.test(r.sourceId)) return { id: null, title: subj ? `Common Shade record: ${subj.label}` : "Common Shade record", publisher: "Common Shade", year: null, url: subj && subj.page ? SITE_URL + subj.page : "", locator: r.locator || "", kind: kindOf(r.sourceId) };
    const x = snap.sources.find(y => y.id === r.sourceId) || {};
    return { id: r.sourceId, title: x.title || r.sourceId, publisher: x.publisher || "", year: x.year || null, url: readUrl(x.url), locator: r.locator || "", kind: kindOf(r.sourceId) };
  };
  return snap.assertions.map(a => {
    const subj = byRec.get(a.subject), p = sc.predicates.find(x => x.id === a.predicate);
    const sid = String(a.object).replace(/^study:/, ""), st = /^study:/.test(a.object) ? SG.get(sid) : null;
    return Object.assign({ id: a.id, uri: a.uri, subject: a.subject, subjectLabel: subj ? subj.label : (entLabel(a.subject) || conceptLabel(a.subject) || a.subject), subjectPage: subj ? subj.page : conceptLabel(a.subject) ? conceptUrl(a.subject) : null,
      predicate: a.predicate, reads: p ? p.meaning : a.predicate, object: a.object, objectLabel: entLabel(a.object) || conceptLabel(a.object),
      study: st && st.ok ? { title: st.title, publisher: st.publisher, year: st.year, url: readUrl(st.url) } : null,
      claim: a.claim, scope: a.scope, period: a.period, certainty: a.certainty, limitation: a.limitation, decision: (reg[a.id] || {}).decision || null,
      page: assertionPath(a.id), concepts: subj ? subj.concepts.map(c => ({ id: c.id, label: c.label })) : [],
      sources: (a.refs || []).map(r => srcOf(r, subj)),
      qualifiers: (snap.qualifiers || []).filter(q => q.statement === a.id).map(q => ({ id: q.id, uri: q.uri, anchor: q.id.replace(/:/g, "-"), kind: q.kind, about: q.about || "statement", note: q.note, items: q.items,
        sources: q.refs.map(r => srcOf(r, subj)) })) },
      a.activation ? { activation: Object.assign({}, a.activation, { timingLabel: conceptLabel(a.activation.timing) }) } : {});
  });
}
// one address per published statement, without a colon in the folder name (a colon breaks some checkouts);
// the identifier URI keeps its form and the 404 page forwards it here (tools/build-pages.js)
const assertionPath = id => `${H.BASE}assertion/${String(id).replace(/^assertion:/, "")}/`;
const kindOf = id => { if (/^site:/.test(id)) return "Common Shade's own record"; const g = require("./source-gate.js").get(id); return (g && g.kind) || "Checked source"; };
const srcHtml = x => `<li>${x.url ? `<a href="${esc(x.url)}" rel="noopener">${esc(x.title)}</a>` : esc(x.title)}${x.publisher ? `, ${esc(x.publisher)}` : ""}${x.year ? ` (${esc(x.year)})` : ""}. <span class="tx-sec">${esc(x.kind)}${x.locator ? `; where: ${esc(x.locator)}` : ""}.</span></li>`;
function groupsOf(list) {
  const known = new Set(H.ASSERT.groups.map(g => g[0])), out = H.ASSERT.groups.map(([p, h]) => [h, list.filter(s => s.predicate === p)]);
  return out.concat([[H.ASSERT.groupOther, list.filter(s => !known.has(s.predicate))]]).filter(g => g[1].length);
}
function assertionPages(ix, rel) {
  const A = H.ASSERT, out = {};
  for (const s of ix.assertions) {
    const local = s.id.replace(/^assertion:/, "");
    const qs = s.qualifiers.map(q => `<section class="cs-card" id="${esc(q.anchor)}" aria-labelledby="${esc(q.anchor)}-h"><h3 id="${esc(q.anchor)}-h">${esc(A.qkind[q.kind] || q.kind)}</h3><p class="tx-sec">${esc(q.note)}</p>
<dl class="tx-dl">${q.items.map(i => `<dt>${esc(A.role[i.role] || i.role)}</dt><dd>${esc(i.text)}</dd>`).join("")}</dl><p class="tx-kind">Sources for this note</p><ul>${q.sources.map(srcHtml).join("")}</ul><p class="tx-sec">Permanent ID: <code>${esc(q.id)}</code></p></section>`).join("");
    const body = wrap(rel, [top, [H.BASE + "assertion/", A.indexTitle], [null, local]], `<p class="tx-kick">${esc(A.kick)}</p><h1>${esc(s.claim)}</h1>
<p class="tx-lede">${within(s)}${s.subjectPage ? `<a href="${esc(s.subjectPage)}">${esc(s.subjectLabel)}</a>` : esc(s.subjectLabel)} ${esc(joined(s.reads))} ${s.study ? `<a href="${esc(s.study.url)}" rel="noopener">${esc(s.study.title)}</a> (${esc(s.study.publisher)}, ${esc(s.study.year)})` : s.objectLabel ? esc(s.objectLabel) : `<code>${esc(s.object)}</code>`}.</p>
${s.activation ? actHtml(s) : ""}
<dl class="tx-dl"><dt>${esc(A.labels.subject)}</dt><dd><code>${esc(s.subject)}</code></dd><dt>${esc(A.labels.relation)}</dt><dd><code>${esc(s.predicate)}</code>: ${esc(s.reads)}</dd><dt>${esc(A.labels.entity)}</dt><dd><code>${esc(s.object)}</code></dd>
<dt>${esc(A.labels.where)}</dt><dd>${esc(s.scope)}</dd><dt>${esc(A.labels.when)}</dt><dd>${esc(s.period)}</dd><dt>${esc(A.labels.certainty)}</dt><dd>${esc(A.certainty[s.certainty] || s.certainty)}</dd><dt>${esc(A.labels.limitation)}</dt><dd>${esc(s.limitation)}</dd>${s.decision ? `<dt>${esc(A.labels.decision)}</dt><dd>${esc(s.decision)}</dd>` : ""}</dl>
<h2>${esc(A.sourcesH)}</h2><p class="tx-sec">${esc(A.sourcesSay)}</p><ul>${s.sources.map(srcHtml).join("")}</ul>
${qs ? `<h2>${esc(A.qH)}</h2><p class="tx-sec">${esc(A.qSay)}</p>${qs}` : ""}
${s.concepts.length ? `<h2>${esc(A.relatedH)}</h2><p class="tx-sec">${esc(A.relatedSay)}</p><ul class="tx-chips">${s.concepts.map(c => `<li><a href="${conceptUrl(c.id)}">${esc(c.label)}</a></li>`).join("")}</ul>` : ""}
<h2>${esc(A.idH)}</h2><p>${esc(A.idSay)}</p><dl class="tx-dl"><dt>ID</dt><dd><code>${esc(s.id)}</code></dd><dt>URI</dt><dd><code>${esc(s.uri)}</code></dd><dt>${esc(A.labels.page)}</dt><dd><a href="${esc(s.page)}">${esc(SITE_URL + s.page)}</a></dd></dl>
<h2>${esc(H.CITE.statementH)}</h2><p class="tx-cite"><code>${esc(H.CITE.statement(s.id.replace(/^assertion:/, ""), rel, SITE_URL + s.page))}</code></p>
<h2>${esc(A.corrH)}</h2><p>${esc(A.corrSay)} <a href="/corrections/">${esc(A.corrLink)}</a>.</p>`);
    out[`assertion/${local}`] = { title: A.pageTitle(s.claim), desc: s.claim, page: "assertion", body };
  }
  out.assertion = { title: A.indexTitle, desc: A.indexSay, page: "assertion",
    body: wrap(rel, [top, [null, A.indexTitle]], `<h1>${esc(A.indexTitle)}</h1><p class="tx-lede">${esc(A.indexSay)}</p>${ix.assertions.length ? groupsOf(ix.assertions).map(([h, l], i) => `<section aria-labelledby="sg-${i}"><h2 id="sg-${i}">${esc(h)}</h2><ul class="tx-st">${l.map(s => `<li><p><a href="${esc(s.page)}"><strong>${esc(s.claim)}</strong></a></p><p class="tx-sec"><code>${esc(s.id)}</code>${s.qualifiers.length ? `; ${s.qualifiers.length} ${s.qualifiers.length === 1 ? "note" : "notes"} on what was measured` : ""}</p></li>`).join("")}</ul></section>`).join("") : `<p>${esc(A.none)}</p>`}`) };
  return out;
}
// D-0062: the activation's own fields, then the chain it sits in, each step named as recorded here or not
function actHtml(s) {
  const A = H.ASSERT, v = s.activation, L_ = A.labels;
  const t = v.timing ? `<a href="${conceptUrl(v.timing)}">${esc(v.timingLabel || v.timing)}</a> (<code>${esc(v.timing)}</code>)` : "";
  return `<section class="cs-card" aria-labelledby="act-h"><h2 id="act-h">${esc(A.actH)}</h2><p class="tx-sec">${esc(A.actSay)}</p>
<dl class="tx-dl"><dt>${esc(L_.instrument)}</dt><dd>${esc(s.objectLabel || v.instrument)} (<code>${esc(v.instrument)}</code>)</dd>${v.operation ? `<dt>${esc(L_.operation)}</dt><dd><code>${esc(v.operation)}</code></dd>` : ""}<dt>${esc(L_.activatedOn)}</dt><dd><time datetime="${esc(v.activatedOn)}">${esc(v.activatedOn)}</time></dd><dt>${esc(L_.geography)}</dt><dd>${esc(v.geography)}</dd>${t ? `<dt>${esc(L_.timing)}</dt><dd>${t}</dd>` : ""}</dl>
<h3>${esc(A.chainH)}</h3><ol class="tx-chain">${A.chain.map(k => `<li><strong>${esc(k)}</strong>: ${esc(A.chainHere[k] || A.chainNone)}</li>`).join("")}</ol><p class="tx-sec">${esc(A.chainSay)}</p></section>`;
}
const SITE_URL = ORIGIN.SITE;
// the four questions a reader brings to a statement, answered only from its own fields and its published notes
function four(s) {
  const Q = H.CONNECT.ask, note = s.qualifiers.find(q => q.kind === "finding"), pick = r => note && (note.items.find(i => i.role === r) || {}).text;
  const did = ["implements", "finances", "maintains", "activates", "operatesIn"].includes(s.predicate);
  const not = s.qualifiers.flatMap(q => q.items).filter(i => i.role === "not").map(i => i.text);
  return [[Q[0], did ? H.CONNECT.notStudy + " " + s.scope : `${s.scope.replace(/\.$/, "")}. ${s.period.replace(/\.$/, "")}.`], [Q[1], did ? `${s.subjectLabel}. ${s.period}.` : H.CONNECT.noRole],
    [Q[2], [pick("outcome"), pick("finding")].filter(Boolean).join(" ") || (s.study ? H.CONNECT.inStudy : H.CONNECT.noMeasure)], [Q[3], [s.limitation, ...not].join(" ")]];
}
// published statements by each end, source, study and relationship; the way back always names the same statement
function lookup(ix, rel) {
  const add = (o, k, id) => { if (k) (o[k] = o[k] || []).includes(id) || o[k].push(id); }, out = { edition: rel.version, meaning: H.CONNECT.noMatch, byEntity: {}, bySource: {}, byStudy: {}, byPredicate: {}, byStatement: {} };
  for (const s of ix.assertions) {
    add(out.byEntity, s.subject, s.id); add(out.byEntity, s.object, s.id); add(out.byPredicate, s.predicate, s.id); if (s.study) add(out.byStudy, s.object, s.id);
    for (const x of s.sources) add(out.bySource, x.id, s.id); if (s.activation) add(out.byEntity, s.activation.timing, s.id);
    out.byStatement[s.id] = { page: s.page, subject: s.subject, predicate: s.predicate, object: s.object };
  }
  for (const k of ["byEntity", "bySource", "byStudy", "byPredicate"]) out[k] = Object.fromEntries(Object.keys(out[k]).sort().map(x => [x, out[k][x].sort()]));
  return out;
}
const statementHtml = s => `<li><p>${within(s)}<strong>${s.subjectPage ? `<a href="${esc(s.subjectPage)}">${esc(s.subjectLabel)}</a>` : esc(s.subjectLabel)}</strong> ${esc(joined(s.reads))} ${s.study ? `<a href="${esc(s.study.url)}" rel="noopener">${esc(s.study.title)}</a> (${esc(s.study.publisher)}, ${esc(s.study.year)})` : s.objectLabel ? esc(s.objectLabel) : `<code>${esc(s.object)}</code>`}${s.activation ? ` (${esc(s.activation.activatedOn)}, ${esc(s.activation.geography)})` : ""}.</p>
<p><a href="${esc(s.page)}">${esc(s.claim)}</a></p><dl class="tx-dl">${four(s).map(([q, a]) => `<dt>${esc(q)}</dt><dd>${esc(a)}</dd>`).join("")}<dt>Certainty</dt><dd>${esc(s.certainty)}</dd></dl></li>`;   // the recorded decision is on the statement's own page
function connections(snap, rel, n) {
  const sc = GS.schema(), ix = recordIndex(snap, rel);
  const files = { "application-schema.json": JSON.stringify(Object.assign({ edition: rel.version }, sc), null, 1) + "\n", "data-dictionary.csv": GS.dictionaryCsv(sc), "record-index.json": JSON.stringify(ix, null, 1) + "\n", "statement-lookup.json": JSON.stringify(lookup(ix, rel), null, 1) + "\n" };
  const C = H.CONNECT, ex = ix.records[0];
  const notYet = ix.collections.filter(c => c.state !== "classified");
  const body = wrap(rel, [top, [null, C.title]], `<h1>${esc(C.title)}</h1><p class="tx-lede">${esc(C.lede)}</p>
<section aria-labelledby="k-h"><h2 id="k-h">${esc(C.kindsH)}</h2><div class="tx-lanes">${C.kinds.map(([k, h, say]) => `<div class="tx-lane"><p class="tx-kind">${esc(h)}</p><p><strong>${k === "navigation" ? esc(C.navCount) : k === "assignment" ? esc(C.count(ix.counts.classifications, ix.counts.records)) : k === "assertion" ? esc(C.none(ix.counts.assertions, "evidence statements")) : esc(C.none(ix.counts.mappings, "external mappings"))}</strong></p><p class="tx-sec">${esc(say)}</p></div>`).join("")}</div></section>
<section aria-labelledby="rt-h"><h2 id="rt-h">${esc(C.roundH)}</h2>${ex ? `<ol><li>${esc(C.round[0])} <a href="${esc(ex.page || "#")}">${esc(ex.label)}</a> (<code>${esc(ex.record)}</code>).</li><li>${esc(C.round[1])} ${ex.concepts.map(c => `<a href="${conceptUrl(c.id)}">${esc(c.label)}</a> (${esc(c.field)}: "${esc(c.quote)}")`).join("; ")}.</li><li>${esc(C.round[2])}</li></ol><p class="tx-sec">${esc(ex.concepts[0].meaning)}</p>` : `<p>${esc(C.noRound)}</p>`}</section>
${ix.assertions.length ? `<section aria-labelledby="st-h"><h2 id="st-h">${esc(C.stH)}</h2><p class="tx-sec">${esc(C.stSay)}</p><ul class="tx-st">${ix.assertions.map(statementHtml).join("")}</ul><h3>${esc(C.noMatchH)}</h3><p>${esc(C.noMatch)}</p></section>` : ""}
<section aria-labelledby="col-h"><h2 id="col-h">${esc(C.colH)}</h2><p class="tx-sec">${esc(C.colSay(notYet.length, ix.collections.length))}</p>
<div class="w" role="region" aria-label="${esc(C.colH)}" tabindex="0"><table><thead><tr><th scope="col">Collection</th><th scope="col">Records read</th><th scope="col">Classified in this edition</th><th scope="col">State</th></tr></thead><tbody>${ix.collections.map(c => `<tr><td>${esc(c.name)}</td><td>${c.recordsRead}</td><td>${c.classified}</td><td>${esc(c.state)}</td></tr>`).join("")}</tbody></table></div></section>
<section aria-labelledby="p-h"><h2 id="p-h">${esc(C.predH)}</h2><p class="tx-sec">${esc(C.predSay)}</p>
<div class="w" role="region" aria-label="${esc(C.predH)}" tabindex="0"><table><thead><tr><th scope="col">Predicate</th><th scope="col">Reads as</th><th scope="col">From</th><th scope="col">To</th><th scope="col">Needs evidence kind and limitation</th></tr></thead><tbody>${sc.predicates.map(p => `<tr><td><code>${esc(p.id)}</code></td><td>${esc(p.meaning)}</td><td>${esc(p.domain.join(", "))}</td><td>${esc(p.range.join(", "))}</td><td>${p.evidence.required ? "yes" : "when the source names one"}</td></tr>`).join("")}</tbody></table></div></section>
<section aria-labelledby="f-h"><h2 id="f-h">${esc(C.filesH)}</h2><ul>${C.files.map(([f, say]) => `<li><a href="${H.BASE}connections/${f}" download>${f}</a>: ${esc(say)}</li>`).join("")}</ul><p class="tx-sec">${esc(C.filesSay)}</p></section>`);
  return { files, page: { title: C.title, desc: C.desc, page: "connections", body } };
}

const CSS = `/* The heat taxonomy's working edition (tools/build-heat-taxonomy.js writes this file). Tokens from styles.css. */
.tx{max-width:72rem;margin:0 auto;padding:16px 16px 64px}
.tx h1{font-family:var(--font-body,inherit);font-weight:800;font-size:clamp(1.75rem,1.4rem + 1.6vw,2.5rem);line-height:1.15;margin:.5rem 0 .75rem;overflow-wrap:anywhere}
.tx h2{font-size:var(--fs-22,1.375rem);line-height:1.15;margin:2rem 0 .5rem;overflow-wrap:anywhere}
.tx h3{font-size:var(--fs-18,1.125rem);line-height:1.15;margin:1.25rem 0 .4rem}
.tx p,.tx li,.tx dd{max-width:68ch}
.tx-lede{font-family:var(--font-serif,Georgia,serif);font-size:1.25rem;line-height:1.45;color:var(--grey-700)}
.tx-helps{padding-left:1.4em;margin:.5rem 0}
.tx-helps li{margin-bottom:.5rem;line-height:1.55}
.tx-close{margin-top:2rem;padding-top:1rem;border-top:1px solid var(--line);font-size:var(--fs-14,.875rem);line-height:1.5;color:var(--grey-700)}
.tx-qq{font-size:var(--fs-22,1.375rem);font-weight:700;line-height:1.15;margin:.25rem 0 .5rem}
.tx-kick,.tx-kind,.tx-ed__l,.lab{font-size:var(--fs-12,.75rem);font-weight:700;letter-spacing:var(--label-track,.08em);text-transform:uppercase;color:var(--grey-700)}
.tx-sec,.sec{font-size:var(--fs-14,.875rem);line-height:1.5;color:var(--grey-700)}
.tx-crumbs ol{display:flex;flex-wrap:wrap;gap:4px 8px;list-style:none;padding:0;margin:0;font-size:var(--fs-14,.875rem)}
.tx-crumbs li+li::before{content:"/";margin-right:8px;color:var(--grey-500)}
.tx-ed{margin:.5rem 0 0;font-size:var(--fs-14,.875rem)}
.tx-ed a{display:inline-flex;flex-wrap:wrap;gap:6px;align-items:center;min-height:32px;padding:2px 10px;border:1px solid var(--line-strong,#999);border-radius:999px;background:var(--sand-50,#fff);text-decoration:none}
.tx-edition{margin:1.5rem 0}
.tx-edition h2{margin-top:0}
.tx-lede+.tx-lede,.tx section>p+p{margin-top:12px}.tx-doors{display:grid;grid-template-columns:repeat(auto-fit,minmax(min(100%,15rem),1fr));gap:0 32px;padding:0;margin:1rem 0;list-style:none}
.tx-doors a{display:block;height:100%;text-decoration:none;border-top:1px solid var(--ink);padding:14px 0 18px}
.tx-doors a:focus-visible{border-color:var(--ink)}
.tx-doors strong{display:block;font-size:var(--fs-18,1.125rem);margin-bottom:.25rem;text-decoration:underline;text-decoration-color:var(--orange);text-underline-offset:.2em}
.tx-doors span{font-size:var(--fs-14,.875rem);line-height:1.5;color:var(--grey-700)}
.tx-chips,.chips{display:flex;flex-wrap:wrap;gap:8px;padding:0;margin:.5rem 0;list-style:none}
.tx-chips a,.chips a{display:inline-flex;align-items:center;min-height:40px;padding:6px 12px;border:1px solid var(--line-strong,#999);border-radius:999px;background:#fff;text-decoration:none;font-size:var(--fs-14,.875rem)}
.tx-tree ul{padding-left:1.25rem}
.tx-tree li{margin:.35rem 0}
.tx-tree a{display:inline-block;min-height:24px;padding:2px 0}
.tx-st strong a{display:inline-block;padding:2px 0}
.tx-rel dt,.tx-dl dt{font-weight:700;margin-top:.5rem}
.tx-rel dd,.tx-dl dd{margin:0 0 .25rem}
.tx-cite code{display:block;white-space:normal;overflow-wrap:anywhere;padding:var(--pad-compact,12px);background:var(--sand-50,#fbf8f2);border:1px solid var(--line);border-radius:var(--r-sm,4px);font-size:var(--fs-14,.875rem);line-height:1.5}
.tx-lanes{display:grid;grid-template-columns:repeat(auto-fit,minmax(min(100%,16rem),1fr));gap:12px}
.tx-lane{border:1px solid var(--line);border-radius:var(--r-md,8px);padding:var(--pad-compact,12px);background:#fff}
.tx-hash{font-size:var(--fs-12,.75rem);overflow-wrap:anywhere;word-break:break-all}
.tx-check li{margin:.35rem 0}
.tx-q{font-size:var(--fs-18,1.125rem);font-weight:700}
.tx .card{background:#fff;border:1px solid var(--line);border-radius:var(--r-md,8px);padding:var(--pad-std,16px);margin:0 0 .75rem}
.tx .note{border:1px solid var(--line);background:var(--canvas);border-radius:var(--r-md,8px);padding:var(--pad-compact,12px);margin:.75rem 0}
.tx .note--limit{border-color:var(--ember)}
.tx .row{display:flex;flex-wrap:wrap;gap:8px;align-items:center;margin:.5rem 0}
.tx .grid2{display:grid;grid-template-columns:repeat(auto-fit,minmax(min(100%,20rem),1fr));gap:12px}
.tx .w{overflow-x:auto;max-width:100%}
.tx table{border-collapse:collapse;font-size:var(--fs-14,.875rem);min-width:100%}
.tx th,.tx td{border:1px solid var(--line);padding:6px 8px;text-align:left;vertical-align:top;overflow-wrap:break-word}
.tx th{background:var(--sand-50,#fff)}
.tx button:not(.cs-sh),.tx .btnx{font:inherit;font-size:var(--fs-14,.875rem);min-height:40px;padding:6px 14px;border:1px solid var(--ink);border-radius:var(--r-sm,4px);background:#fff;color:var(--ink);cursor:pointer;touch-action:manipulation}
.tx button.pri{background:var(--orange);border-color:var(--orange)}
.tx input,.tx select,.tx textarea{font:inherit;font-size:16px;max-width:100%;min-height:40px;padding:6px 8px;border:1px solid var(--line-strong,#999);border-radius:var(--r-sm,4px);background:#fff;color:var(--ink)}
.tx textarea{width:100%;min-height:6rem}
.tx label{font-weight:600}
.tx input[type=radio],.tx input[type=checkbox]{accent-color:var(--orange);width:18px;height:18px;min-height:0;margin:0 6px 0 0;vertical-align:middle}
.tx fieldset{border:1px solid var(--line);border-radius:var(--r-md,8px);padding:var(--pad-compact,12px);margin:0 0 .75rem;min-width:0}
.tx legend{font-weight:700;padding:0 4px}
.tx details{border-top:1px solid var(--line);padding:.5rem 0}
.tx summary{cursor:pointer;font-weight:700;min-height:32px;padding:4px 0}
.tx .sr{position:absolute;width:1px;height:1px;overflow:hidden;clip:rect(0 0 0 0)}
.tx .st{display:inline-block;border:1px solid var(--line-strong,#999);border-radius:var(--r-sm,4px);padding:0 6px;font-size:var(--fs-12,.75rem);font-weight:700;background:#fff}
@media (hover:hover) and (pointer:fine){.tx-doors a:hover,.tx-chips a:hover,.chips a:hover{border-color:var(--ink)}}
@media (prefers-reduced-motion:no-preference){.tx button:active{transform:scale(.98)}}
@media print{.noprint,.csn,.csn-sub,footer{display:none!important}.tx{padding:0}}
`;

function page({ page: pg, write }) {
  CACHE = null;
  const S = publicState();
  if (!S.cfg.open) { fs.rmSync(OUT, { recursive: true, force: true }); console.log(`heat taxonomy: closed (${S.cfg.why || "release flag"}); ${DIR}/ removed`); return; }
  const { T, snap, audit } = S, rel = snap.release, n = counts(snap), e = H.edition(rel, n);
  fs.rmSync(OUT, { recursive: true, force: true });
  const D = data(T, snap);
  // the assets: the shared cores, the page script and the data it reads
  fs.mkdirSync(path.join(OUT, "assets"), { recursive: true });
  for (const c of CORES) fs.copyFileSync(path.join(__dirname, "taxonomy", c), path.join(OUT, "assets", path.basename(c)));
  const words = { COPY: Object.assign({}, W.COPY, { intro: H.INTRO, title: H.TITLE }), FACETS: W.FACETS, START: W.START, QUESTIONS: W.QUESTIONS, EMPTY: W.EMPTY, STATES: W.STATES };
  const TXP = { edition: "public", mode: "public", conceptBase: H.BASE + "concept/", words,
    concepts: D.concepts.map(c => Object.assign({}, c, { refs: undefined })), ix: D.ix,
    icft: D.icft || { framework: { title: "India's Climate Finance Taxonomy", authority: "", published: "", version: "", legalStatus: "", url: "" }, provisions: [], activities: [], mappings: [], criteria: [] },
    gaps: { records: [], counts: null, coverage: { read: 0, total: 0 }, absences: [], na: [] }, statements: [], totals: { eligible: 0, approvedTags: 0 } };
  fs.writeFileSync(path.join(OUT, "assets", "txp.js"), `window.TXP=${JSON.stringify(TXP).replace(/</g, "\\u003c")};\n`);
  fs.writeFileSync(path.join(OUT, "assets", "taxonomy.css"), CSS);
  // the pages
  const pages = Object.assign({ "": { title: H.NAME.full, desc: H.DESC, page: "home", body: `<article class="tx container">${badge(rel)}${landing(rel, n, e)}</article>` } },
    explorer(D, rel), tools(D, rel));
  // the downloads, from the same snapshot
  const files = R.files(snap); delete files["truth.nt"];
  fs.mkdirSync(path.join(OUT, "downloads"), { recursive: true });
  for (const [name, buf] of Object.entries(files)) fs.writeFileSync(path.join(OUT, "downloads", name), buf);
  // earlier versions stay downloadable, byte for byte, so a past citation still resolves to the words it cited
  for (const p of rel.previous || []) { const src = path.join(L.DATA, "releases", p.version); if (!fs.existsSync(src)) continue; const to = path.join(OUT, "downloads", p.version); fs.mkdirSync(to, { recursive: true }); for (const f of fs.readdirSync(src).sort()) fs.copyFileSync(path.join(src, f), path.join(to, f)); }
  pages.downloads = downloadsPage(rel, files);
  const cx = connections(snap, rel, n);
  fs.mkdirSync(path.join(OUT, "connections"), { recursive: true });
  for (const [name, body] of Object.entries(cx.files)) fs.writeFileSync(path.join(OUT, "connections", name), body);
  pages.connections = cx.page;
  Object.assign(pages, assertionPages(recordIndex(snap, rel), rel));
  for (const [k, p] of Object.entries(pages)) {
    const slug = k ? `${DIR}/${k}` : DIR;
    write(slug, shell(pg, slug, p.title === H.NAME.full ? p.title : `${p.title} · ${H.TITLE}`, p.desc, p.body, { page: p.page, scripts: p.scripts }));
  }
  // the private audit, outside the checkout
  try { const a = path.join(STATE, "06"); fs.mkdirSync(a, { recursive: true }); fs.writeFileSync(path.join(a, "audit.json"), JSON.stringify(audit, null, 1) + "\n"); } catch (err) { /* a build without the state folder still builds */ }
  console.log(`heat taxonomy: ${rel.label.toLowerCase()} ${rel.version}: ${n.concepts} terms, ${n.facets} facets, ${n.hierarchy} broader links, ${n.related} related pairs, ${n.assignments} assignments, ${n.assertions} assertions, ${n.mappings} mappings; ${Object.keys(pages).length} pages, ${Object.keys(files).length} downloads; held ${audit.concepts.held.length} terms, ${audit.labels.length} names, ${audit.links.length} links`);
}

// ---------- compact entries on other pages ----------
const SPOTS = [
  ["evidence/index.html", "Look up a word", "Look up what a heat term means, what it includes and leaves out, and how it connects to people, places, protection and money."],
  ["fund/index.html", "Check a heat investment", "Ten questions on whether an investment protects people from heat, as a checklist you fill in yourself, with India's Climate Finance Taxonomy's own words beside them."],
  ["heat-tools/index.html", "Classify a project in shared terms", "Describe a project in your own words and get suggested terms with the words that triggered them; nothing leaves your browser."],
  ["plan/investment/index.html", "Name what you still need to know", "Write one evidence question for this investment: population, setting, measure and outcome, with the evidence it needs and the next measurement."]
];
const ROUTE_OF = { "Look up a word": "explore/", "Check a heat investment": "invest/", "Classify a project in shared terms": "classify/", "Name what you still need to know": "gaps/" };
function context() {
  const open = publicState().cfg.open;
  for (const [f, h, say] of SPOTS) {
    const p = path.join(ROOT, f); if (!fs.existsSync(p)) continue;
    let s = fs.readFileSync(p, "utf8");
    const block = open ? `<!--htx--><div class="container"><aside class="cs-note" aria-label="${esc(H.TITLE)}"><p class="cs-note__label">${esc(H.TITLE)}</p><p><a href="${H.BASE}${ROUTE_OF[h]}">${esc(h)}</a>: ${esc(say)}</p></aside></div><!--/htx-->` : "<!--htx--><!--/htx-->";
    if (/<!--htx-->[\s\S]*?<!--\/htx-->/.test(s)) s = s.replace(/<!--htx-->[\s\S]*?<!--\/htx-->/, block);
    else if (s.includes("</main>")) s = s.replace(/(\s*)<\/main>/, `\n${block}$1</main>`);
    else continue;
    fs.writeFileSync(p, s);
  }
}

function md(SITE) { const S = publicState(); return S.cfg.open ? H.md(SITE, S.snap.release, counts(S.snap)) : ""; }

module.exports = { page, context, md, publicState, counts, DIR, OUT, SPOTS };
