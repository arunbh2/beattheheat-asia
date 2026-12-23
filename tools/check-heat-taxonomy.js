// Common Shade: the heat taxonomy's working edition (/evidence/heat-taxonomy/, tools/build-heat-taxonomy.js, D-0054).
// Fails, naming what to fix, when:
//   - the release flag opens when it is incomplete, unpublished, not a prerelease version or not an adopted decision
//   - the published counts differ from an independent count of approved, hash-matching terms and their links
//   - the withheld link (CS-C-000093 to CS-C-000027, either way) or any draft, held or unapproved id, a private note key,
//     a fixture marker or a local path is in any served file of the edition, llms.txt, llms-full.txt, the sitemaps or the
//     search index (a planted canary must be caught, and a draft approved by a status string alone must be held)
//   - a serializer stops round-tripping, a download's SHA-256 differs from the manifest, or the manifest lists a file
//     that is not published
//   - with RDFLib installed (tools/taxonomy/rdf/requirements.txt; CI installs it), the Turtle, JSON-LD and truth graphs
//     are not isomorphic or SPARQL on a published term gives the wrong answer
//   - a page is missing or does not read without JavaScript (every term reachable from the A to Z list and its facet;
//     each term page with its definition; the tools saying what they need), or the compact entries are missing
//   - assignments, assertions or mappings are counted above zero while none has an approval record
//   node tools/check-heat-taxonomy.js
"use strict";
const fs = require("fs"), path = require("path"), os = require("os"), crypto = require("crypto");
const ROOT = path.join(__dirname, "..");
const R = require("./taxonomy/release-06.js"), L = require("./taxonomy/lib.js"), S = require("./taxonomy/serialize-06.js");
const B = require("./build-heat-taxonomy.js"), H = require("./heat-taxonomy-text.js");
const bad = [], notes = [];
const fail = m => bad.push(m), ok = (c, m) => { if (!c) fail(m); };
const read = f => fs.readFileSync(path.join(ROOT, f), "utf8");
const tmp = fs.mkdtempSync(path.join(os.tmpdir(), "cs-htx-"));

// ---------- 1. the flag fails closed ----------
const LOGF = path.join(ROOT, "research", "2026-12", "heat-taxonomy", "decision-log.csv");
const real = JSON.parse(read("data/taxonomy/release.json"));
const tryFlag = (o, why) => { const f = path.join(tmp, "release.json"); fs.writeFileSync(f, JSON.stringify(o)); const c = R.config(f); ok(!c.open, `release flag opens with ${why}: R.config() must fail closed`); };
tryFlag(Object.assign({}, real, { publish: false }), "publish false");
tryFlag(Object.assign({}, real, { version: "0.1.0" }), "a non-prerelease version");
tryFlag(Object.assign({}, real, { version: "latest" }), "a version that is not semantic");
tryFlag(Object.assign({}, real, { releaseDate: "soon" }), "a release date that is not a date");
tryFlag(Object.assign({}, real, { decision: "D-9999" }), "a decision that is not in the log");
tryFlag(Object.assign({}, real, { licence: "" }), "no licence");
ok(!R.config(path.join(tmp, "missing.json")).open, "release flag opens with no file: it must fail closed");
const cfg = R.config();
if (!cfg.open) {
  ok(!fs.existsSync(B.OUT), `the release flag is closed (${cfg.why}) but ${B.DIR}/ exists: rebuild so the folder is removed`);
  for (const [f] of B.SPOTS) if (fs.existsSync(path.join(ROOT, f))) ok(!/<!--htx-->[^]*?href="\/evidence\/heat-taxonomy/.test(read(f)), `${f}: the compact entry links to the edition while the flag is closed`);
  ok(!/href="\/evidence\/heat-taxonomy\//.test((read("index.html").match(/<main[^]*?<\/main>/) || [""])[0]), "homepage: the <main> links to the edition while the flag is closed: rebuild");
  finish(`closed (${cfg.why}): nothing published, compact entries empty`);
}

// ---------- 2. the snapshot against an independent count ----------
const T = L.load(), { snap, audit } = R.publicSnapshot(T, cfg);
const appr = L.readJSON(path.join(L.DATA, "registry", "approvals.json"));
const log = fs.readFileSync(LOGF, "utf8");
const pub = new Set(T.approved.filter(c => c.status === "approved" && appr.concepts[c.id] && appr.concepts[c.id].hash === L.contentHash(c)
  && new RegExp(`^"?${appr.concepts[c.id].decision}"?,`, "m").test(log)).map(c => c.id));
const WITHHELD = [["CS-C-000093", "CS-C-000027"]];
const withheld = (a, b) => WITHHELD.some(([x, y]) => (a === x && b === y) || (a === y && b === x));
const expH = new Set(), expR = new Set();
T.approved.filter(c => pub.has(c.id)).forEach(c => { c.broader.filter(b => pub.has(b)).forEach(b => expH.add(c.id + ">" + b)); c.related.filter(r => pub.has(r) && !withheld(c.id, r)).forEach(r => expR.add([c.id, r].sort().join("~"))); });
const facets = new Set(T.approved.filter(c => pub.has(c.id)).map(c => c.dimension));
ok(snap.concepts.length === pub.size, `terms: published ${snap.concepts.length}, independent count of approved hash-matching terms ${pub.size}`);
ok(snap.hierarchy.length === expH.size, `broader links: published ${snap.hierarchy.length}, independent count ${expH.size}`);
ok(snap.related.length === expR.size, `related pairs: published ${snap.related.length}, independent count ${expR.size}`);
ok(snap.facets.length === facets.size, `facets: published ${snap.facets.length}, independent count ${facets.size}`);
ok(snap.concepts.every(c => pub.has(c.id)), "a published term has no matching approval record");
ok(!snap.related.some(r => withheld(r.from, r.to)), "the withheld link CS-C-000093 to CS-C-000027 is in the snapshot");
ok(!snap.concepts.some(c => c.id === "CS-C-000027"), "CS-C-000027 (a draft) is in the snapshot");
ok(!("excluded" in snap), "the snapshot carries an exclusions list: exclusions belong in the private audit only");
const approvedRecords = id => !!(appr.records && appr.records[id]);
["assignments", "assertions", "mappings"].forEach(k => ok(snap[k].every(r => approvedRecords(r.id)), `${k}: a published row has no approval record`));
ok(snap.release && snap.release.version === cfg.version && snap.release.releaseDate === cfg.releaseDate, "the snapshot's version or date differs from data/taxonomy/release.json");
ok(snap.release.version !== snap.release.contentVersion && !/serializer/.test(snap.release.version), "scheme, content and software versions are not kept apart");
ok(snap.concepts.every(c => (c.altLabels || []).every(R.ENGLISH)), "a name in another script is published: labels are English only in this edition");

// ---------- 3. the canary and the leak scan ----------
const can = R.canary(T, path.join(tmp, "canary"));
ok(!can.leakedIntoSnap, "canary: a planted draft term reached the public snapshot");
ok(can.pretenderHeld, "canary: a draft marked approved by a status string alone was not held");
ok(can.cleanHits === 0 && can.dirtyCaught, "canary: the leak scan missed a planted draft or flagged a clean snapshot");
const served = [B.DIR, "llms.txt", "llms-full.txt", "sitemap.xml", "sitemap.json", "search-index.json", "for-ai.json", "feed.xml"].concat(B.SPOTS.map(s => s[0]), B.SPOTS.map(s => s[0].replace(/\.html$/, ".md")));
const scan = R.scan(served.map(f => path.join(ROOT, f)), T, audit);
scan.hits.forEach(h => fail(`leak: ${path.relative(ROOT, h.file)} holds ${h.what}`));
// the served tree outside the edition: nothing excluded by _config.yml may be needed, and no draft id in a served page
const conf = read("_config.yml");
["data/taxonomy", "research/2026-12/heat-taxonomy", "research/2026-12/india-cft", "tools/taxonomy", "docs/architecture"].forEach(d => ok(new RegExp(`^\\s+- ${d.replace(/\//g, "\\/")}\\s*$`, "m").test(conf), `_config.yml does not exclude ${d}: its working files hold draft ids`));

// ---------- 4. downloads, serializers and RDF ----------
const dl = path.join(B.OUT, "downloads");
const built = R.files(snap); delete built["truth.nt"];
const man = JSON.parse(fs.readFileSync(path.join(dl, "manifest.json"), "utf8"));
for (const f of man.files) {
  const p = path.join(dl, f.name); if (!fs.existsSync(p)) { fail(`downloads: ${f.name} is in the manifest but not published`); continue; }
  const h = crypto.createHash("sha256").update(fs.readFileSync(p)).digest("hex");
  ok(h === f.sha256, `downloads: ${f.name} SHA-256 ${h.slice(0, 12)} differs from the manifest ${f.sha256.slice(0, 12)}`);
  ok(built[f.name] && Buffer.compare(built[f.name], fs.readFileSync(p)) === 0, `downloads: ${f.name} is not what the snapshot builds now: rebuild`);
}
// past editions: every file against the manifest published with it, and against the frozen copy the build restores it from
let pastFiles = 0; const PAST = (JSON.parse(fs.readFileSync(path.join(L.DATA, "release.json"), "utf8")).previous || []).map(p => p.version);
for (const v of PAST) {
  const d = path.join(dl, v), z = path.join(L.DATA, "releases", v), sha = p => crypto.createHash("sha256").update(fs.readFileSync(p)).digest("hex");
  if (!fs.existsSync(path.join(d, "manifest.json"))) { fail(`edition ${v}: its downloads folder or manifest is missing. node tools/build-static.js restores it from data/taxonomy/releases/${v}/`); continue; }
  for (const f of JSON.parse(fs.readFileSync(path.join(d, "manifest.json"), "utf8")).files) { pastFiles++; const p = path.join(d, f.name);
    ok(fs.existsSync(p) && sha(p) === f.sha256, `edition ${v}: ${f.name} is missing or differs from the manifest it was published with. A past edition never changes: restore it from Git.`); }
  for (const n of fs.readdirSync(z)) ok(fs.existsSync(path.join(d, n)) && sha(path.join(d, n)) === sha(path.join(z, n)), `edition ${v}: ${n} differs from the frozen copy in data/taxonomy/releases/${v}/`);
}
ok(!man.excluded && !JSON.stringify(man).includes("withheld"), "the public manifest lists exclusions: they belong in the private audit");
["concepts.csv", "scheme.jsonld", "scheme.ttl", "heat-taxonomy.xlsx", "README.txt", "CITATION.cff", "CHANGELOG.md", "snapshot.json", "assignments.csv", "assertions.csv", "mappings.csv", "tables.schema.json"].forEach(f => ok(fs.existsSync(path.join(dl, f)), `downloads: ${f} is missing`));
const sc = S.checks(snap, built, { rebuild: () => R.publicSnapshot(L.load(), R.config()).snap });
sc.filter(c => c.pass === false).forEach(c => fail(`serializer: ${c.name}${c.detail ? " (" + String(c.detail).slice(0, 160) + ")" : ""}`));
const rdfDir = path.join(tmp, "rdf"); fs.mkdirSync(rdfDir, { recursive: true });
for (const [k, v] of Object.entries(R.files(snap))) fs.writeFileSync(path.join(rdfDir, k), v);
const rdf = R.rdf(rdfDir, "CS-C-000093");
if (!rdf.available) notes.push(rdf.why);
else if (rdf.ok === false) fail("RDFLib: " + rdf.error);
else {
  const iso = rdf.isomorphic || {};
  ok(iso.turtle_vs_truth && iso.jsonld_vs_truth && iso.turtle_vs_jsonld, `RDFLib: the Turtle, JSON-LD and truth graphs are not isomorphic (${JSON.stringify(rdf.diff)})`);
  const q = rdf.sparql || {}, c93 = snap.concepts.find(c => c.id === "CS-C-000093");
  ok(q.term && q.term[0] && q.term[0][1] === c93.prefLabel, `RDFLib SPARQL: CS-C-000093's label reads ${JSON.stringify(q.term)}`);
  ok(Array.isArray(q.links) && !q.links.some(l => l[1] === "CS-C-000027"), "RDFLib SPARQL: CS-C-000093 links to CS-C-000027 in the published graph");
  const expLinks = snap.hierarchy.filter(h => h.narrower === "CS-C-000093" || h.broader === "CS-C-000093").length + snap.related.filter(r => r.from === "CS-C-000093" || r.to === "CS-C-000093").length;
  ok(q.links && q.links.length === expLinks, `RDFLib SPARQL: CS-C-000093 has ${q.links && q.links.length} links, the snapshot ${expLinks}`);
  ok(q.concepts === snap.concepts.length, `RDFLib SPARQL: ${q.concepts} concepts in the graph, ${snap.concepts.length} published`);
  notes.push(`${rdf.parser}: ${rdf.triples && rdf.triples.ttl} triples, Turtle, JSON-LD and truth isomorphic`);
}

// ---------- 5. pages without JavaScript ----------
const page = rel => { const p = path.join(B.OUT, rel, "index.html"); return fs.existsSync(p) ? fs.readFileSync(p, "utf8") : null; };
const home = page("");
const esc = t => t.replace(/&/g, "&amp;").replace(/'/g, "&#39;").replace(/"/g, "&quot;");
ok(home && home.includes(`<h1>${H.NAME.short}</h1>`) && home.includes(H.NAME.subtitle) && H.OPENING.every(t => home.includes(t) || home.includes(esc(t))), "landing: the name (Heat Taxonomy), the subtitle (A shared language for heat) or the opening is missing");
ok(home && /<title>Heat Taxonomy - A shared language for heat/.test(home), "landing: the browser title is not 'Heat Taxonomy - A shared language for heat'");
ok(home && home.includes(H.CLOSING.split(".")[0]) && /class="tx-close"[^]*?href="\/corrections\/"/.test(home), "landing: the closing statement or its corrections link is missing");
{ const hm = read("index.html"), main = (hm.match(/<main[^]*?<\/main>/) || [""])[0];
  ok(/href="\/evidence\/heat-taxonomy\/"/.test(main) && main.includes(H.HOME.h.replace(/&/g, "&amp;")), "homepage: the <main> has no Heat Taxonomy entry linking /evidence/heat-taxonomy/");
  ok((main.match(/id="heat-taxonomy"/g) || []).length === 1, "homepage: the Heat Taxonomy entry is missing or written twice"); }
ok(home && /id="edition"/.test(home) && home.includes(cfg.version) && home.includes(cfg.releaseDate) && home.includes("/corrections/") && home.includes("downloads/"), "landing: the working edition explanation (version, date, corrections, downloads) is missing");
ok(home && /How to cite/.test(home) && home.includes(snap.release.cite.replace(/&/g, "&amp;")), "landing: the citation is missing");
H.ROUTES.forEach(r => { const s = page(r.path.replace(/\/$/, "")); ok(s, `route ${r.path} is missing`); if (s) ok(/data-page="/.test(s) && /<h1>/.test(s), `route ${r.path}: no h1 or data-page`); });
const explore = page("explore") || "", az = page("concept") || "";
const linked = new Set([...az.matchAll(/href="\/evidence\/heat-taxonomy\/concept\/(CS-C-\d{6})\/"/g)].map(m => m[1]));
ok(linked.size === snap.concepts.length, `Every term A to Z links ${linked.size} terms, ${snap.concepts.length} published`);
ok(explore.includes(H.NO_MATCH.replace(/&/g, "&amp;")), "explore: the no match is not no evidence line is missing");
let facetLinked = new Set();
for (const f of snap.facets) { const s = page("facet/" + f.id); if (!s) { fail(`facet page ${f.id} is missing`); continue; } [...s.matchAll(/concept\/(CS-C-\d{6})\//g)].forEach(m => facetLinked.add(m[1])); }
ok(facetLinked.size === snap.concepts.length, `facet pages reach ${facetLinked.size} of ${snap.concepts.length} terms`);
let missing = 0;
for (const c of snap.concepts) {
  const s = page("concept/" + c.id); if (!s) { missing++; continue; }
  const d = c.definition.replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;").replace(/"/g, "&quot;");
  if (!s.includes(d)) fail(`concept ${c.id}: the definition is not on its page`);
  const lbl = c.prefLabel || "", e1 = lbl.replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;");
  if (!lbl || ![e1, e1.replace(/'/g, "&#39;"), e1.replace(/"/g, "&quot;")].some(v => s.includes(`<h1>${v}</h1>`))) fail(`concept ${c.id}: its own name is not its H1`);
  if (lbl && !new RegExp("<h1>" + lbl.replace(/&/g, "&amp;").replace(/[.*+?^${}()|[\]\\]/g, "\\$&") + "</h1>").test(s)) fail(`concept ${c.id}: its own name is not its H1`);
  if (!/href="\/evidence\/heat-taxonomy\/"[^>]*>Heat Taxonomy</.test(s)) fail(`concept ${c.id}: the breadcrumb does not lead to Heat Taxonomy`);
  ok(c.uri === `${L.ORIGIN}${H.BASE}concept/${c.id}/`, `concept ${c.id}: its URI ${c.uri} is not its page`);
}
ok(!missing, `${missing} term pages are missing`);
ok(/<noscript>/.test(page("classify") || "") && /<noscript>/.test(page("invest") || "") && /<noscript>/.test(page("gaps") || ""), "a tool page does not say what it needs without JavaScript");
const inv = ((page("invest") || "").match(/<main[^]*?<\/main>/) || [""])[0];
ok(/Not advice, not a rating, not a tier/.test(inv) && !/(Tier|tier) [123]\b|eligible for|certified/i.test(inv.replace(/not a tier/g, "")), "invest: the not-advice line is missing, or a tier, eligibility or certification is named");
const dlp = page("downloads") || "";
man.files.forEach(f => ok(dlp.includes(f.sha256), `downloads page: ${f.name}'s hash is not shown`));
const txp = fs.readFileSync(path.join(B.OUT, "assets", "txp.js"), "utf8");
const D = JSON.parse(txp.replace(/^window\.TXP=/, "").replace(/;\s*$/, ""));
ok(D.edition === "public" && D.statements.length === 0 && D.icft.mappings.length === 0 && D.icft.criteria.length === 0, "txp.js: the public data carries statements, mappings or criteria");
ok(D.concepts.length === snap.concepts.length && D.concepts.every(c => pub.has(c.id)) && D.ix.concepts.every(c => pub.has(c.id)), "txp.js: the page data or search index holds a term that is not published");
ok(D.ix.homonyms.every(h => h.senses.every(s => s.framework || pub.has(s.concept))), "txp.js: a homonym sense names a term that is not published");
ok(D.concepts.every(c => c.a.every(R.ENGLISH)), "txp.js: a name in another script is in the search data");
for (const [f] of B.SPOTS) if (fs.existsSync(path.join(ROOT, f))) ok(/<!--htx-->[^]*?href="\/evidence\/heat-taxonomy\/[a-z]+\/"[^]*?<!--\/htx-->/.test(read(f)), `${f}: the compact entry is missing`);
ok(read("sitemap.xml").includes("/evidence/heat-taxonomy/"), "sitemap.xml does not list the edition");
ok(read("llms-full.txt").includes(H.TITLE) && read("llms-full.txt").includes(snap.release.cite), "llms-full.txt has no section for the edition");
ok(read("data/site/nav.json").includes('"/evidence/heat-taxonomy/"'), "the edition is not in the Evidence section of the menu");

finish(`working edition ${cfg.version} (${cfg.releaseDate}): ${snap.concepts.length} terms, ${snap.facets.length} facets, ${snap.hierarchy.length} broader links, ${snap.related.length} related pairs; ${snap.assignments.length} assignments, ${snap.assertions.length} assertions, ${snap.mappings.length} mappings; leak scan clean over ${scan.scanned} paths (${scan.forbidden.ids} ids, ${scan.forbidden.words} markers), canary caught; ${man.files.length + 1} downloads hash-matched, and ${pastFiles} files of ${PAST.length} past editions; ${sc.filter(c => c.pass).length} serializer checks${notes.length ? "; " + notes.join("; ") : ""}`);

function finish(msg) {
  fs.rmSync(tmp, { recursive: true, force: true });
  if (bad.length) { console.log(bad.map(b => "  FAIL " + b).join("\n")); console.log(`heat taxonomy check: ${bad.length} problem(s)`); process.exit(1); }
  console.log("heat taxonomy check passed: " + msg); process.exit(0);
}
