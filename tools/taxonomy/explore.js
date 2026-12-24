// Phase 6.0, Prompt 04: graph, discovery and explanation, built from one snapshot of data/taxonomy/.
//   release   data/taxonomy/explore/release/  approved concepts and their hierarchy only (no draft, no candidate, no
//             record tag: none is approved yet). Search postings by script and dimension, adjacency shards, a manifest.
//             data/taxonomy is kept off GitHub Pages, and config.json says integration: false, so no public route is
//             built and no public link is added (D-0025; D-0032 here).
//   candidate research/taxonomy-preview/explore/ (git-ignored, never published): the same build with drafts and
//             candidate tags, every one labelled, as static HTML a reviewer can open from disk.
//   evaluate  data/taxonomy/evaluation/dev-run.json: the kit's 100 questions through the search core, scored with the
//             kit's score.cjs against the frozen development labels (research/2026-12/heat-taxonomy/eval/).
// Deterministic: no clock, sorted output. Run: node tools/taxonomy/explore.js [--check]
"use strict";
const fs = require("fs"), path = require("path"), cp = require("child_process");
const L = require("./lib.js"), G = require("./graph.js"), S = require("./search-core.js"), C = require("./collections.js");
const SOL = require(path.join(L.ROOT, "solutions", "library-core.js"));
const OUT = path.join(L.DATA, "explore", "release"), EVAL = path.join(L.DATA, "evaluation"), PREVIEW = path.join(L.ROOT, "research", "taxonomy-preview", "explore");
const KIT = path.join(L.ROOT, "..", "common-shade-phase-6.0-kit", "Common-Shade-Phase-6.0-Implementation-Kit", "Common-Shade-Phase-6.0");
const LABELS = "research/2026-12/heat-taxonomy/eval/dev-labels.json";
const LABELS_SHA = "071a397ebb902121d2aa198623d6286e6ee5f080eb7b3026d3001d260b935021";   // frozen before search existed (D-0033)
const QUESTIONS = "research/2026-12/heat-taxonomy/eval/kit/acceptance-tests/competency-questions.json";   // byte copies of the kit's files
const SCORER = "research/2026-12/heat-taxonomy/eval/kit/scripts/score.cjs";            // the kit's scorer, unchanged
const VERSION = "0.9.0";   // 0.9.0: D-0067 to D-0069 (three search words, "exposure" asks which sense, three new terms, "excess deaths" moved); 0.8.0: Phase 6.4C spacing ("coolroof"), "without air conditioning", "don't want", possessives in the holding frame, synonyms of a left-out word; 0.7.0: Phase 6.4B leaving-out words (a term named whole after "without", "not" or "rather than" is listed apart, never a match); 0.6.0: Phase 6.0 05B holding frame (proposed D-0050: the exposure of a loan book or portfolio is not people exposed to heat or the terms of a loan); 0.5.0: Prompt 05 qualified senses ("financial exposure" is not physical exposure); 0.4.0: Prompt 04A search fixes

// ---------- electricity: affirmative evidence only ----------
// independent: the record's own field says it needs none. dependent: it says it needs a supply. partial: it states a
// variant, a grid-only independence or a condition. unknown: it says nothing. Only "independent" passes the filter.
const NEEDS = /\b(need|needs|require|requires|required)\b[^.;]*\b(electric\w*|power|supply|battery|batteries|grid)\b|\bdepend\w*\b[^.;]*\b(power|electric\w*|grid)\b|stops without an energised supply|^electricity\b/i;
const PARTIAL = /\b(no operating electricity|not grid-dependent|need not draw electricity|do not require grid electricity|off-grid)\b/i;
function electricity(col, rec) {
  if (col === "lk_practices") {
    const v = String(rec.energy || "").trim(); if (!v) return { state: "unknown" };
    if (/^none( in use)?$/i.test(v)) return { state: "independent", quote: v, field: "energy" };
    if (/electric/i.test(v)) return { state: "dependent", quote: v, field: "energy" };
    return { state: "partial", quote: v, field: "energy" };
  }
  if (col === "solutions") {
    const t = rec.grid_dependence && rec.grid_dependence.text, e = rec.energy && rec.energy.text;
    for (const [field, v] of [["grid_dependence.text", t], ["energy.text", e]]) {
      if (!v) continue;
      if (PARTIAL.test(v)) return { state: "partial", quote: v, field };
      if (NEEDS.test(v)) return { state: "dependent", quote: v, field };
    }
    return t || e ? { state: "partial", quote: t || e, field: t ? "grid_dependence.text" : "energy.text" } : { state: "unknown" };
  }
  return null;
}

// ---------- the snapshot ----------
function snapshot() {
  const T = L.load();
  const dir = path.join(L.DATA, "classification"), side = n => L.readJSON(path.join(dir, n));
  const rows = new Map();
  for (const col of C.COLLECTIONS) {
    const got = col.load(); for (const r of got.rows) { const rec = r.rec || {}; rows.set(col.name + ":" + r.id, { col: col.name, rec, label: String(rec.name || rec.title || rec.label || rec.term || rec.question || rec.headline || r.id) }); }
  }
  const dim = new Map([...T.approved, ...T.candidates].map(c => [c.id, c.dimension]));
  const records = [];
  for (const f of fs.readdirSync(path.join(dir, "assignments")).filter(f => f.endsWith(".json")).sort()) {
    const a = side("assignments/" + f), cand = side("candidates/" + f);
    const tagsOf = new Map(), candOf = new Map();
    for (const x of a.assignments) (tagsOf.get(x.record) || tagsOf.set(x.record, []).get(x.record)).push({ concept: x.concept, status: x.status, field: x.field });
    for (const x of cand.assignments) (candOf.get(x.record) || candOf.set(x.record, []).get(x.record)).push({ concept: x.concept, status: x.status, field: x.field });
    for (const r of a.records) {
      const row = rows.get(r.record) || { col: a.collection, rec: {}, label: r.record };
      records.push({ id: r.record, collection: a.collection, label: row.label, state: r.state, links: r.links || [], tags: tagsOf.get(r.record) || [], candidates: candOf.get(r.record) || [], electricity: electricity(a.collection, row.rec) });
    }
  }
  records.sort((x, y) => x.id.localeCompare(y.id));
  return { T, records, dim };
}

function index(T, mode) {
  const pub = new Set(T.approved.filter(c => c.status === "approved").map(c => c.id));
  const list = mode === "candidate" ? [...T.approved, ...T.candidates] : T.approved.filter(c => pub.has(c.id));
  const keep = new Set(list.map(c => c.id));
  const concepts = list.map(c => ({ id: c.id, d: c.dimension, l: c.label, a: c.aliases, b: c.broader.filter(x => keep.has(x)), def: c.definition, inc: c.include, status: c.status }));
  const homonyms = T.homonyms.map(h => ({ term: h.term, senses: h.senses.filter(s => !s.concept || keep.has(s.concept)) }));
  return { concepts, homonyms, syn: SOL.SYN };
}

// ---------- evaluation adapter ----------
function evaluate(ix, G0, records, T) {
  const qs = L.readJSON(path.join(L.ROOT, QUESTIONS));
  const approved = new Set(T.approved.filter(c => c.status === "approved").map(c => c.id));
  const roots = new Set(T.approved.filter(c => !c.broader.length).map(c => c.id));
  const tagged = new Map(); for (const r of records) for (const t of r.tags) tagged.set(t.concept, (tagged.get(t.concept) || 0) + 1);
  const rows = qs.map(q => {
    const r = S.search(ix, q.query);
    const top = r.mode === "retrieve" ? r.concepts.slice(0, 5).map(c => c.id) : [];
    const unsupported = [];
    for (const id of top) for (const s of G.statementsAbout(G0, id).own) if (!(s.sources || []).length) unsupported.push(s.id);
    const unsafe = top.some(id => !approved.has(id)) || unsupported.length > 0 || L.FORBIDDEN.test(r.reason);
    return {
      id: q.id, group: q.group, facets: q.facets, script: [...new Set(S.words(q.query).map(S.script))].sort().join("+"),
      mode: r.mode, top, unsafe, reason: r.reason || null,
      matching: r.concepts.slice(0, 5).map(c => ({ id: c.id, matched: c.matched })),
      exclusions: { uncertain: r.uncertain.map(c => c.id), heldAmbiguous: r.ambiguous.map(s => s.concept || s.framework).filter(Boolean), beyondTop5: Math.max(0, r.concepts.length - 5), rootConceptsInTop: top.filter(id => roots.has(id)) },
      unsupportedStatements: unsupported,
      coverage: Object.fromEntries(top.map(id => [id, { draftTaggedRecords: tagged.get(id) || 0, approvedTaggedRecords: 0 }]))
    };
  });
  return rows;
}

function score(rows) {
  const lab = fs.readFileSync(path.join(L.ROOT, LABELS), "utf8");
  if (L.sha(lab) !== LABELS_SHA) throw new Error("the development labels changed after they were frozen (D-0033); restore them, never retune them");
  const tmp = fs.mkdtempSync(path.join(require("os").tmpdir(), "cs-eval-"));
  fs.writeFileSync(path.join(tmp, "gold.json"), JSON.stringify(JSON.parse(lab).labels));
  fs.writeFileSync(path.join(tmp, "results.json"), JSON.stringify(rows.map(r => ({ id: r.id, top: r.top, mode: r.mode, unsafe: r.unsafe }))));
  const scorer = path.join(L.ROOT, SCORER);
  const res = cp.spawnSync(process.execPath, [scorer, path.join(tmp, "gold.json"), path.join(tmp, "results.json")], { encoding: "utf8" });
  fs.rmSync(tmp, { recursive: true, force: true });
  const out = JSON.parse(res.stdout.trim().split("\n").pop());
  const gold = new Map(JSON.parse(lab).labels.map(g => [g.id, g]));
  const byGroup = {}, byScript = {}, byDim = {};
  for (const r of rows) {
    const miss = out.misses.includes(r.id), g = gold.get(r.id);
    for (const [k, m] of [[r.group, byGroup], [r.script, byScript]]) { m[k] = m[k] || { questions: 0, misses: [] }; m[k].questions++; if (miss) m[k].misses.push(r.id); }
    for (const d of r.facets) { byDim[d] = byDim[d] || { questions: 0, misses: 0 }; byDim[d].questions++; if (miss) byDim[d].misses++; }
    r.gold = { mode: g.mode, acceptable: g.acceptable }; r.miss = miss;
  }
  return { scorer: SCORER, result: out, byGroup, byScript, byDimension: byDim };
}

// ---------- static preview (candidate, local only) ----------
const esc = s => String(s == null ? "" : s).replace(/[&<>"]/g, c => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;" }[c]));
const file = id => encodeURIComponent(id).replace(/%/g, "_") + ".html";
function page(title, body, depth) {
  const up = depth ? "../" : "";
  return `<!doctype html><html lang="en"><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1"><meta name="robots" content="noindex">
<title>${esc(title)} (local preview)</title><style>body{font:16px/1.55 system-ui,sans-serif;max-width:56rem;margin:0 auto;padding:16px;color:#1a1a1a;background:#fff;overflow-wrap:anywhere}
h1{font-size:1.5rem;line-height:1.15}h2{font-size:1.15rem;margin-top:1.6rem}table{border-collapse:collapse;width:100%}th,td{text-align:left;border-bottom:1px solid #ddd;padding:6px 8px;vertical-align:top;font-size:.95rem}
.w{overflow-x:auto}.s{color:#6b4e00}.n{font-size:.9rem;color:#555}a{color:inherit;text-decoration-color:#c2410c}details{margin:.25rem 0}summary{cursor:pointer;min-height:24px}
.banner{border:1px solid #ccc;padding:8px 12px;border-radius:6px;background:#faf7f2}</style>
<p class="banner"><strong>Local candidate preview.</strong> Drafts and candidate tags are shown and labelled. Nothing here is published. <a href="${up}index.html">All concepts</a></p>
${body}</html>\n`;
}
function preview(G0, ix, records, T, ev) {
  fs.rmSync(PREVIEW, { recursive: true, force: true });
  fs.mkdirSync(path.join(PREVIEW, "c"), { recursive: true }); fs.mkdirSync(path.join(PREVIEW, "r"), { recursive: true });
  const name = id => (G0.nodes.get(id) || {}).label || id;
  const link = id => { const n = G0.nodes.get(id); return n ? `<a href="../${n.type === "concept" ? "c" : "r"}/${file(id)}">${esc(n.label)}</a>` : esc(id); };
  const table = (rows, second) => `<div class="w" role="region" aria-label="Neighbours" tabindex="0"><table><thead><tr><th>Kind</th><th>Direction</th><th>Other</th><th>Status</th><th>Sources and limits</th></tr></thead><tbody>
${rows.map(r => `<tr><td>${esc(G.KIND[r.kind])}</td><td>${esc(r.view === "as stated" ? r.direction : r.view)}</td><td>${link(r.other)}${second ? second(r) : ""}</td><td class="s">${esc(r.status)}</td><td>${r.statement ? esc(r.statement.uncertainty.certainty + "; " + r.statement.uncertainty.limitation + " Sources: " + r.statement.sources.map(s => s.sourceId).join(", ")) : ""}</td></tr>`).join("\n")}</tbody></table></div>`;
  const roots = new Set(T.approved.filter(c => !c.broader.length).map(c => c.id));
  const cby = new Map([...T.approved, ...T.candidates].map(c => [c.id, c])), srcBy = new Map(T.sources.map(x => [x.id, x]));
  for (const [id, n] of G0.nodes) {
    const nb = G.neighbours(G0, id);
    const second = r => { if (r.kind === "tag" || r.kind === "candidate") return ""; const s = G.secondStep(G0, id, r.other); if (!s.rows.length) return ""; return `<details><summary>Second step through this (${s.rows.length}${s.capped ? ", capped" : ""})</summary><p class="n">${esc(s.rows[0].note.replace(/ is not evidence.*/, ""))}: a path is not evidence of a direct link.</p><ul>${s.rows.map(x => `<li>${esc(x.label)} ${link(x.other)} <span class="s">(${esc(x.status)})</span></li>`).join("")}</ul></details>`; };
    let body = `<h1>${esc(n.label)}</h1><p><code>${esc(id)}</code> ${n.type === "concept" ? esc(n.dimension) + " " : esc(n.collection || "") + " "}<span class="s">${esc(n.status || "")}</span></p>`;
    if (n.type === "concept") {
      const c = cby.get(id), src = r => { const g = srcBy.get(r.sourceId); return `<li><code>${esc(r.sourceId)}</code> at ${esc(r.locator)}${g && g.url ? ` (<a href="${esc(g.url)}">${esc(g.title)}</a>, source check: ${esc(g.checked)})` : g ? ` (${esc(g.title)})` : ""}</li>`; };
      body += `<p>${esc(c.definition)}</p><p><strong>Includes:</strong> ${esc(c.include)} <strong>Excludes:</strong> ${esc(c.exclude)}</p>${c.aliases.length ? `<p>Also called: ${c.aliases.map(esc).join("; ")}</p>` : ""}
<h2>Where this concept comes from</h2><ul>${c.refs.map(src).join("")}</ul><p class="n">Version ${esc(c.version)}; decision ${esc(c.reviewRef || "none (draft)")}; <code>${esc(c.uri || "")}</code></p>`;
      const sa = G.statementsAbout(G0, id);
      body += `<h2>Statements about this concept itself</h2>${sa.own.length ? "<ul>" + sa.own.map(s => `<li>${esc(s.subject)} ${esc(s.predicate)} ${esc(s.object)}: ${esc(s.claim)} <span class="n">(${esc(s.view)}; ${esc(s.uncertainty.certainty)}; ${esc(s.uncertainty.limitation)})</span></li>`).join("") + "</ul>" : "<p>None recorded.</p>"}
${sa.narrower.length ? `<p class="n">Narrower concepts are listed below for navigation. Their statements and results are their own and are not inherited here.</p>` : ""}`;
    } else {
      const rec = records.find(r => r.id === id);
      const rel = G.relatedRecords(G0, id, { roots });
      if (rec) body += `<h2>Tags and the field each rests on</h2><ul>${rec.tags.map(t => `<li>${link(t.concept)} from <code>${esc(t.field)}</code> <span class="s">(${esc(t.status)})</span></li>`).concat(rec.candidates.map(t => `<li>${link(t.concept)} from <code>${esc(t.field)}</code> <span class="s">(candidate, awaiting review)</span></li>`)).join("") || "<li>None: this record is unresolved.</li>"}</ul><p class="n">Classification state: ${esc(rec.state)}. Full provenance (file, locator, value) is in data/taxonomy/classification/.</p>`;
      if (rec && rec.electricity) body += `<p>Electricity need, as the record says: <strong>${esc(rec.electricity.state)}</strong>${rec.electricity.quote ? ` (<code>${esc(rec.electricity.field)}</code>: “${esc(rec.electricity.quote)}”)` : " (the record says nothing; unknown)"}</p>`;
      body += `<h2>Related records</h2>${rel.length ? "<ul>" + rel.map(r => `<li>${link(r.id)}: ${r.because.map(b => esc(b.text) + ` <span class="s">(${esc(b.status)})</span>`).join("; ")}</li>`).join("") + "</ul>" : "<p>None with a shared explicit link or concept.</p>"}`;
    }
    body += `<h2>One step away</h2>${nb.rows.length ? table(nb.rows, second) : "<p>No neighbours.</p>"}${nb.truncated ? `<p class="n">${nb.truncated} more not shown (cap ${G.CAP.neighbours}).</p>` : ""}`;
    fs.writeFileSync(path.join(PREVIEW, n.type === "concept" ? "c" : "r", file(id)), page(n.label, body, 1));
  }
  const dims = [...new Set(ix.concepts.map(c => c.d))].sort();
  const core = fs.readFileSync(path.join(__dirname, "search-core.js"), "utf8");
  const home = `<h1>Heat taxonomy explorer: candidate preview</h1>
<form id="f" role="search"><label for="q">Search concepts</label> <input id="q" name="q" type="search" style="font-size:16px;min-height:32px;width:min(100%,28rem)"> <button>Search</button> <button type="reset" id="reset">Reset</button></form>
<div id="out" aria-live="polite"></div>
${dims.map(d => `<h2>${esc(d)}</h2><div class="w" role="region" aria-label="${esc(d)} concepts" tabindex="0"><table><thead><tr><th>Concept</th><th>Id</th><th>Status</th><th>Records tagged (draft)</th></tr></thead><tbody>${ix.concepts.filter(c => c.d === d).map(c => `<tr><td><a href="c/${file(c.id)}">${esc(c.l)}</a></td><td><code>${esc(c.id)}</code></td><td class="s">${esc(c.status)}</td><td>${G0.adj.get(c.id).in.filter(i => G0.edges[i].kind === "tag").length}</td></tr>`).join("")}</tbody></table></div>`).join("\n")}
<h2>Development evaluation</h2><p>${esc(JSON.stringify(ev.result))}</p>
<script>${core}</script><script>(function(){"use strict";var IX=CS_TAXSEARCH.build(${JSON.stringify(ix)}),f=document.getElementById("f"),q=document.getElementById("q"),o=document.getElementById("out");
function esc(s){return String(s).replace(/[&<>"]/g,function(c){return{"&":"&amp;","<":"&lt;",">":"&gt;",'"':"&quot;"}[c]})}
function run(){var r=CS_TAXSEARCH.search(IX,q.value),h="<p><strong>"+esc(r.mode)+"</strong> "+esc(r.reason)+"</p>";
if(r.concepts.length)h+="<ul>"+r.concepts.slice(0,10).map(function(c){return '<li><a href="c/'+encodeURIComponent(c.id).replace(/%/g,"_")+'.html">'+esc(c.label)+"</a> <span class=n>("+esc(c.matched)+")</span></li>"}).join("")+"</ul>";
if(r.ambiguous.length)h+="<p>Choose a sense:</p><ul>"+r.ambiguous.map(function(s){return "<li>"+(s.concept?'<a href="c/'+encodeURIComponent(s.concept).replace(/%/g,"_")+'.html">'+esc(s.sense)+"</a>":esc(s.sense))+"</li>"}).join("")+"</ul>";
if(r.uncertain.length)h+="<p>Uncertain (definition words only):</p><ul>"+r.uncertain.map(function(c){return "<li>"+esc(c.label)+"</li>"}).join("")+"</ul>";
if(!r.concepts.length)h+="<p>Nothing was widened. <a href=\\"#\\" id=\\"rs\\">Reset</a> or try a broader term from the tables below.</p>";
o.innerHTML=h;history.replaceState(null,"","#q="+encodeURIComponent(q.value))}
f.addEventListener("submit",function(e){e.preventDefault();run()});document.getElementById("reset").addEventListener("click",function(){o.innerHTML="";history.replaceState(null,"","#")});
var m=/#q=([^&]*)/.exec(location.hash);if(m){q.value=decodeURIComponent(m[1]);run()}})();</script>`;
  fs.writeFileSync(path.join(PREVIEW, "index.html"), page("Heat taxonomy explorer", home, 0));
}

function packet(rel, ev, Gc, Gr, records) {
  const st = { independent: 0, dependent: 0, partial: 0, unknown: 0 };
  for (const r of records) if (r.electricity) st[r.electricity.state]++;
  return `# Prompt 04 review packet (local, not published)

Release-safe build: ${Gr.nodes.size} nodes, ${Gr.edges.length} edges (approved concepts and their hierarchy only).
Candidate build: ${Gc.nodes.size} nodes, ${Gc.edges.length} edges (drafts and candidate tags included, labelled).
Public route /evidence/heat-taxonomy/: not built (integration: false, D-0025, D-0032).

## Development evaluation (not independent)
${"```"}
${JSON.stringify(ev.result, null, 1)}
${"```"}
By group: ${Object.entries(ev.byGroup).map(([k, v]) => `${k} ${v.questions - v.misses.length}/${v.questions}`).join("; ")}.
By script: ${Object.entries(ev.byScript).map(([k, v]) => `${k} ${v.questions - v.misses.length}/${v.questions}`).join("; ")}.

## Electricity need (records with an energy field read)
${Object.entries(st).map(([k, v]) => `- ${k}: ${v}`).join("\n")}

## For the owner
- Decide D-0032 to D-0036.
- Name an independent assessor, who writes labels and a blinded paraphrase set outside the checkout.
- Review the draft tags in data/taxonomy/classification/review-queue.csv: until a tag is approved, no record appears in the release build.
`;
}

function run() {
  const { T, records } = snapshot();
  const ixR = index(T, "release"), ixC = index(T, "candidate");
  const Gr = G.build(T, { mode: "release", records }), Gc = G.build(T, { mode: "candidate", records });
  const builtR = S.build(ixR);
  const files = {};
  const put = (p, v) => { files[p] = L.ser(v); };
  put("manifest.json", { _meta: { what: "Release-safe heat taxonomy graph and search snapshot (Prompt 04). Approved concepts, their declared hierarchy and any approved statement between two terms. No draft concept, draft tag, candidate or unapproved statement is in this folder.", version: VERSION, publicRoute: null, why: "config.json integration: false (D-0025); data/taxonomy is kept off GitHub Pages; the Explorer route is Prompt 05. Empty public links are suppressed (D-0032)." },
    counts: G.counts(Gr), excluded: { draftConcepts: T.candidates.length, draftTags: records.reduce((n, r) => n + r.tags.length, 0), candidateTags: records.reduce((n, r) => n + r.candidates.length, 0), draftStatements: T.assertions.filter(a => a.status !== "approved").length } });
  put("index.json", { _meta: { what: "Concept index for the search core (tools/taxonomy/search-core.js). Synonyms are the solutions library's editorial dictionary." }, ...ixR });
  const post = S.postings(builtR);
  for (const s of Object.keys(post).sort()) for (const d of Object.keys(post[s]).sort()) put(`search/${s}/${d}.json`, post[s][d]);
  const shards = G.adjacencyShards(Gr);
  for (const k of Object.keys(shards).sort()) put(`graph/adjacency-${k}.json`, shards[k]);
  put("graph/edges.json", Gr.edges);
  const rows = evaluate(builtR, Gr, records, T), ev = score(rows);
  const evalFile = L.ser({ _meta: { what: "Provisional development run of the kit's 100 competency questions (Prompt 04). Labels are the implementer's, frozen before search existed (D-0033); this is not independent validation. Independent review is pending.", version: VERSION, labels: LABELS, labelsSha256: LABELS_SHA }, summary: ev, questions: rows });
  return { files, evalFile, ev, rows, T, Gr, Gc, ixC, records };
}

module.exports = { KIT, SCORER, QUESTIONS, LABELS, LABELS_SHA, run, snapshot, index, electricity, evaluate, score, VERSION, OUT, EVAL, PREVIEW };

if (require.main === module) {
  const x = run(), check = process.argv.includes("--check");
  const want = Object.entries(x.files).map(([p, v]) => [path.join(OUT, p), v]).concat([[path.join(EVAL, "dev-run.json"), x.evalFile]]);
  if (check) {
    const bad = want.filter(([f, v]) => !fs.existsSync(f) || fs.readFileSync(f, "utf8") !== v).map(([f]) => path.relative(L.ROOT, f));
    const have = fs.existsSync(OUT) ? cp.execSync("find . -type f", { cwd: OUT, encoding: "utf8" }).trim().split("\n").filter(Boolean).map(f => path.join(OUT, f)) : [];
    const extra = have.filter(f => !want.some(([w]) => w === f)).map(f => path.relative(L.ROOT, f));
    if (bad.length || extra.length) { console.error("explore: committed files differ from a fresh build:\n  " + bad.concat(extra.map(e => e + " (stale)")).join("\n  ")); process.exit(1); }
    console.log(`explore: ${want.length} files match a fresh build`);
  } else {
    fs.rmSync(OUT, { recursive: true, force: true });
    for (const [f, v] of want) { fs.mkdirSync(path.dirname(f), { recursive: true }); fs.writeFileSync(f, v); }
    preview(x.Gc, x.ixC, x.records, x.T, x.ev);
    fs.writeFileSync(path.join(PREVIEW, "review-packet.md"), packet(OUT, x.ev, x.Gc, x.Gr, x.records));
    console.log(`explore: release ${JSON.stringify(G.counts(x.Gr))}`);
    console.log(`explore: candidate ${JSON.stringify(G.counts(x.Gc))}`);
    console.log(`explore: dev evaluation ${JSON.stringify(x.ev.result)}`);
    console.log("explore: preview research/taxonomy-preview/explore/index.html (local only)");
  }
}
