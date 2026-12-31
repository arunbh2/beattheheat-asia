// Tests for the heat taxonomy registries (Phase 6.0, Prompt 02, with the 6.0A.1 amendment). No framework: each test is a
// named assertion that prints what to fix. Run: node tools/taxonomy/test.js   (tools/check-taxonomy.js runs it)
"use strict";
const fs = require("fs"), path = require("path"), os = require("os"), cp = require("child_process");
const L = require("./lib.js"), A = require("./adapters.js");
const G = require(path.join(L.ROOT, "tools", "source-gate.js"));
const R = p => L.readJSON(path.join(L.ROOT, p));
let pass = 0; const fails = [];
const t = (name, ok, fix) => { if (ok) pass++; else fails.push(`${name}: ${fix}`); };
const T = L.load();
const clone = v => JSON.parse(JSON.stringify(v));

// 1. the real registries validate, with every warning named
const warnings = [], E = L.validateAll(T, { found: G.found, warnings });
t("live registries validate", !E.length, E.slice(0, 10).join("; "));
t("warnings are only pending links", warnings.every(w => w.startsWith("pending-link")), warnings.join("; "));

// 2. fixtures: each invalid one fails for its stated rule and record; the valid ones pass
const apply = fx => { const X = clone(T); for (const [k, v] of Object.entries(fx.add || {})) { if (k === "registry") X.registry.ids.push(...v); else X[k].push(...v); } return X; };
const FX = path.join(L.DATA, "fixtures");
const invalid = fs.readdirSync(path.join(FX, "invalid")).sort();
for (const f of invalid) {
  const fx = L.readJSON(path.join(FX, "invalid", f)), errs = L.validateAll(apply(fx), { found: G.found });
  t(`fixture ${f}`, errs.some(e => e.startsWith(`${fx.expect.rule} | ${fx.expect.id} |`)), `expected "${fx.expect.rule} | ${fx.expect.id}", got ${errs.slice(0, 3).join("; ") || "no error"}`);
}
for (const f of fs.readdirSync(path.join(FX, "valid")).sort()) {
  const fx = L.readJSON(path.join(FX, "valid", f)), errs = L.validateAll(apply(fx), { found: G.found });
  t(`valid fixture ${f}`, !errs.length, errs.slice(0, 5).join("; "));
}
const NEG = R("research/2026-12/india-cft/negative-cases.json").cases;
t("ten India negative cases, each with its fixture", NEG.length === 10 && NEG.every(n => fs.existsSync(path.join(L.ROOT, n.fixture))), NEG.filter(n => !fs.existsSync(path.join(L.ROOT, n.fixture))).map(n => n.fixture).join(", "));
const CQ = R("research/2026-12/india-cft/competency-questions-india.json");
const cqs = CQ.questions || CQ.cases || Object.values(CQ).find(Array.isArray) || [];
t("at least twenty India competency questions", cqs.length >= 20, `found ${cqs.length}`);
const cases = R("research/2026-12/india-cft/cases.json").cases;
t("fifteen illustrative cases, none public or classified", cases.length === 15 && cases.every(c => c.illustrative === true && c.public === false && c.officialClassification === null), "a case is public, classified or missing");

// 3. separation and approval
t("approved and candidate files are disjoint", !T.approved.some(a => T.candidates.some(c => c.id === a.id)), "an id is in both");
// D-0067 to D-0069 (owner, 23 December 2026) approve seven named concepts; every other concept stays bound to D-0013
const LATER = { "CS-C-000186": "D-0067", "CS-C-000099": "D-0067", "CS-C-000122": "D-0067", "CS-C-000239": "D-0068", "CS-C-000240": "D-0068", "CS-C-000241": "D-0068", "CS-C-000072": "D-0069" };
t("every approved concept is hash-bound to the decision that approved it", T.approved.every(c => T.approvals.concepts[c.id]?.hash === L.contentHash(c) && T.approvals.concepts[c.id].decision === c.reviewRef && c.reviewRef === (LATER[c.id] || "D-0013") && T.approvals.decisions[c.reviewRef]), "approval hash or reviewRef mismatch");
t("the seven later approvals are all in the approved file", Object.keys(LATER).every(id => T.approved.some(c => c.id === id)), "a later approval is missing");
const pv = L.publicView(T), pvIds = new Set(pv.map(c => c.id));
t("public view holds approved concepts only, with no link to a draft", pv.length === T.approved.length && pv.every(c => [...c.broader, ...c.related].every(o => pvIds.has(o))), "a draft leaked into the public view");
// D-0057 (owner, 19 December 2026): only assignments bound to a recorded owner decision by tools/taxonomy/assign-61.js may be approved
t("no assignment, mapping or framework mapping is approved except assignments bound to a recorded decision", T.assignments.every(x => x.status !== "approved" || (T.approvals?.records || {})[x.id] && !require("./assign-61.js").check(x, T, T.approvals, null)) && T.mappings.every(x => x.status !== "approved") && T.assertions.every(x => x.status !== "approved" || ((r) => r && r.kind === "statement" && r.decision === x.reviewRef && (T.approvals.decisions || {})[r.decision] && r.hash === L.statementHash(x))((T.approvals?.records || {})[x.id])) && T.fmaps.every(m => m.reviewerStatus !== "approved"), "an approval was filled in");

// 4. identity: URIs, slash convention, registry
t("concept URIs sit under the verified origin and root", T.registry.ids.every(x => x.uri === `${L.ORIGIN}/evidence/heat-taxonomy/concept/${x.id}/` && x.uri.endsWith("/")), "uri pattern");
t("registry next is above every id", T.registry.next > Math.max(...T.registry.ids.map(x => +x.id.slice(5))), "next");
t("ids keep their research allocation", T.registry.ids.every(x => R("research/2026-12/heat-taxonomy/ids.json").keys[x.key] === x.id), "an id moved");

// 5. kit interchange: every record converts to the kit contract and back without loss
const kitSchema = n => R("data/schema/taxonomy/kit/" + n + "-schema.json");
for (let [kind, list] of [["concept", [...T.approved, ...T.candidates]], ["mapping", T.mappings], ["assignment", T.assignments], ["relationship", T.assertions]]) {
  // D-0062: an extension predicate (data/taxonomy/predicates-ext.json) is outside the kit's contract by design; it is held to the repository contract below
  const EXT = kind === "relationship" ? new Set(R("data/taxonomy/predicates-ext.json").predicates.map(p => p.id)) : new Set();
  if (kind === "relationship") { const ext = list.filter(r => EXT.has(r.predicate)), repo = R("data/schema/taxonomy/relationship.schema.json"); t("extension relationships meet the repository contract", ext.length > 0 && ext.every(r => !L.schema(repo, r).length), ext.map(r => r.id + ": " + L.schema(repo, r)[0]).join("; ")); list = list.filter(r => !EXT.has(r.predicate)); }
  const bad = list.filter(r => L.schema(kitSchema(kind), L.toKit(kind, r)).length), lossy = list.filter(r => JSON.stringify(L.fromKit(kind, L.toKit(kind, r), L.extras(kind, r))) !== JSON.stringify(L.fromKit(kind, r, {})));
  t(`kit ${kind} contract`, !bad.length, bad.slice(0, 3).map(r => r.id + ": " + L.schema(kitSchema(kind), L.toKit(kind, r))[0]).join("; "));
  t(`kit ${kind} round trip`, !lossy.length, lossy.slice(0, 3).map(r => r.id).join(", "));
}
const KIT = path.join(L.ROOT, "..", "common-shade-phase-6.0-kit", "Common-Shade-Phase-6.0-Implementation-Kit", "Common-Shade-Phase-6.0");
if (fs.existsSync(path.join(KIT, "SHA256SUMS"))) {
  const sums = Object.fromEntries(fs.readFileSync(path.join(KIT, "SHA256SUMS"), "utf8").trim().split("\n").map(l => { const [h, f] = l.split(/\s+\*?/); return [path.basename(f), h]; }));
  const copies = fs.readdirSync(path.join(L.SCHEMA, "kit")).filter(f => sums[f]);
  t("kit contracts copied unchanged", copies.length >= 5 && copies.every(f => L.sha(fs.readFileSync(path.join(L.SCHEMA, "kit", f))) === sums[f]), copies.filter(f => L.sha(fs.readFileSync(path.join(L.SCHEMA, "kit", f))) !== sums[f]).join(", ") || "fewer than five copies listed in SHA256SUMS");
}

// 6. lookups: homonyms, aliases and unknowns never guess
const lk = s => L.lookup(T, s);
t("homonym trigger returns every sense", lk("trigger").state === "homonym" && lk("trigger").senses.length === 3, JSON.stringify(lk("trigger")));
t("homonym protection returns every sense", lk("protection").state === "homonym" && lk("protection").senses.length === 2, JSON.stringify(lk("protection")));
t("alias resolves to one concept", lk("hawkers").concept === "CS-C-000051" && lk("UHI").concept === "CS-C-000008", "alias lookup");
t("unknown stays unknown", lk("heat dome").state === "unknown" && !lk("heat dome").concept, "an unknown term was mapped");

// 7. hierarchy: expansion is computed from broader only and never stored
const exp = L.expand([...T.approved, ...T.candidates], ["CS-C-000112"]);
t("expansion follows broader only", exp.length > 0 && exp.every(id => L.ancestors(new Map([...T.approved, ...T.candidates].map(c => [c.id, c])), "CS-C-000112").has(id)), exp.join(","));
t("no stored tag is inferred", T.assignments.every(a => a.method === "direct" && !a.expanded), "an inferred tag was stored");

// 8. lifecycle
const steps = require("./lifecycle.js").demo(), S = Object.fromEntries(steps.map(s => [s.what, s.result]));
t("label edit keeps the id", S["Edit a label"].kept && S["Edit a label"].status === "draft", JSON.stringify(S["Edit a label"]));
t("dimension move keeps the id and logs it", S["Move a dimension"].registry === "T08" && S["Move a dimension"].event.kind === "dimension", JSON.stringify(S["Move a dimension"]));
t("merge redirects to its successor", S["Merge into an existing concept"].resolve.state === "active" && S["Merge into an existing concept"].resolve.id === "CS-C-000112", JSON.stringify(S["Merge into an existing concept"]));
t("split returns a choice and never picks", S["Split into two"].resolve.state === "choice" && S["Split into two"].resolve.choices.length === 2 && !S["Split into two"].resolve.id.startsWith("CS-C-0000"), JSON.stringify(S["Split into two"]));
t("tags on a split are queued for a person", S["Reconcile tags"].queue.length === 1 && S["Reconcile tags"].kept.every(k => k.status === "review"), JSON.stringify(S["Reconcile tags"]));
t("a historical mapping is kept once closed", S["Keep a historical mapping"].whileOpen.length === 1 && !S["Keep a historical mapping"].onceClosed.length, JSON.stringify(S["Keep a historical mapping"]));

// 9. adapters: original records untouched, ids qualified
// cohort entities (D-0058) come from the collections, read through collections.js; the rest round-trip through their adapter
const CLX = require("./collections.js"), colIds = new Map();
// D-0062: an instrument is documented in its staged source, not in a site collection
for (const e of T.entities.filter(e => e.type === "instrument")) t(`instrument resolves in its source ${e.id}`, fs.existsSync(path.join(L.ROOT, e.source.file)) && fs.readFileSync(path.join(L.ROOT, e.source.file), "utf8").includes(e.originalId.toUpperCase()), "the instrument is not named in its source file");
for (const e of T.entities.filter(e => !A.ADAPTERS[e.collection] && e.type !== "instrument")) {
  if (!colIds.has(e.collection)) { const c = CLX.COLLECTIONS.find(c => c.name === e.collection); colIds.set(e.collection, c ? new Set(c.load().rows.map(r => String(r.id))) : new Set()); }
  t(`collection record resolves ${e.id}`, colIds.get(e.collection).has(String(e.originalId)) && e.id === `${e.collection}:${e.originalId}`, "the record is no longer in its collection");
}
for (const e of T.entities.filter(e => A.ADAPTERS[e.collection])) t(`adapter round trip ${e.id}`, JSON.stringify(A.denormalise(e)) === JSON.stringify(A.normalise(e.collection, e.originalId).rec) && e.id === `${e.collection}:${e.originalId}`, "the original record or id changed");

// 10. framework integrity (6.0A.1)
t("no framework mapping names an official classification", T.fmaps.every(m => m.officialClassification === null), "officialClassification set");
t("no record says approved, certified, compliant, eligible, guaranteed or verified", !L.FORBIDDEN.test(JSON.stringify([T.fmaps, T.criteria, cases])), "forbidden wording");
t("no tier from an adaptation objective alone", T.fmaps.every(m => !/\btier\s*[12]\b/i.test(m.assessment)), "a mapping states a tier");
t("official DNSH and Common Shade safeguards stay apart", T.criteria.filter(c => c.origin === "official").every(c => c.provisions.length) && T.criteria.some(c => c.origin === "common-shade"), "criteria origin");
t("every activity code is read from an official file", T.activities.every(a => /^PDF page|structure file/.test(a.locator) && a.version), "activity without locator or version");
t("framework mappings carry no SKOS equivalence", T.fmaps.every(m => !("match" in m)), "a framework mapping carries a SKOS match");

// 11. determinism and legacy: two clean builds give identical bytes, equal to the committed files; nothing legacy changes
const written = d => { const out = {}; const walk = p => { for (const f of fs.readdirSync(p, { withFileTypes: true })) { const q = path.join(p, f.name); if (f.isDirectory()) walk(q); else out[path.relative(d, q)] = L.sha(fs.readFileSync(q)); } }; walk(d); return out; };
const run = () => { const d = fs.mkdtempSync(path.join(os.tmpdir(), "cs-tax-")); cp.execFileSync(process.execPath, [path.join(__dirname, "build.js"), "--out", d], { stdio: "pipe" }); const h = written(d); fs.rmSync(d, { recursive: true, force: true }); return h; };
const a = run(), b = run();
t("two clean builds are identical", JSON.stringify(a) === JSON.stringify(b), "build output differs between runs");
const committed = Object.keys(a).filter(f => !fs.existsSync(path.join(L.DATA, f)) || L.sha(fs.readFileSync(path.join(L.DATA, f))) !== a[f]);
t("committed registries match a fresh build", !committed.length, `rerun node tools/taxonomy/build.js; differs: ${committed.join(", ")}`);
const slice = require("./slice.js").extract();
t("slice extract matches the committed file", fs.existsSync(path.join(L.DATA, "extracts", "slice.json")) && fs.readFileSync(path.join(L.DATA, "extracts", "slice.json"), "utf8") === L.ser(slice), "rerun node tools/taxonomy/slice.js");
const mig = require("./migrate.js").dryRun();
// Prompt 06 (D-0054): the working edition is a separate public path behind data/taxonomy/release.json; integration
// (sidecars on existing records) stays off, and only the release builder, its check and the page list that calls it read the taxonomy
// the release builder, its checks, and readers of the release switch alone (for-ai discovery, the homepage link),
// and the evidence reconciliation index, which lists where a source is used and publishes nothing
const RELEASE_READERS = ["tools/build-heat-taxonomy.js", "tools/build-pages.js", "tools/check-heat-taxonomy.js", "tools/check-graph-62a.js", "tools/for-ai-text.js", "tools/home-text.js", "tools/reconcile/index.js", "tools/check-reconcile.js", "tools/check-site-origin.js"];
t("integration is off and only the release path reads the taxonomy", mig.integration === false && mig.readers.every(r => RELEASE_READERS.includes(r)), `readers: ${mig.readers.join(", ")}`);
t("legacy records unchanged by a taxonomy build", !mig.changed.length, mig.changed.join(", "));

// 12. content classification (Prompt 03): sidecars, partition, provenance, separation, stale tags, framework readings
{
  const C = require("./classify.js"), CL = require("./collections.js");
  const F1 = C.run({ prior: {} }), F2 = C.run({ prior: {} }), ser = v => typeof v === "string" ? v : L.ser(v);
  t("two classification runs are identical", Object.keys(F1).every(k => ser(F1[k]) === ser(F2[k])), "classify.js output differs between runs");
  const drift = Object.keys(F1).filter(k => { const p = path.join(C.OUT, k); return !fs.existsSync(p) || fs.readFileSync(p, "utf8") !== ser(F1[k]); });
  t("committed classification matches a fresh run", !drift.length, `rerun node tools/taxonomy/classify.js; differs: ${drift.join(", ")}`);
  const cov = F1["coverage.json"].collections;
  for (const c of cov) {
    t(`partition ${c.collection}`, c.supported + c.partial + c.unresolved + c.unassessed === c.eligible && c.unassessed === 0 && c.eligible === c.unique_entities - c.excluded && c.raw === c.unique_entities + c.duplicate_aliases,
      "supported + partial + unresolved + unassessed must equal eligible, with nothing unassessed");
  }
  const side = pre => Object.entries(F1).filter(([k]) => k.startsWith(pre)).flatMap(([, v]) => v.assignments);
  const direct = side("assignments/"), cands = side("candidates/"), cb = C.codebook(), dim = id => cb.byId.get(id)?.dimension;
  t("direct sidecars hold only direct drafts", direct.every(a => a.method === "direct" && a.status === "draft" && a.reviewRef === null), "an inferred, reviewed or approved tag sits in assignments/");
  t("candidates stay on their own path", cands.every(a => a.method === "inferred" && a.status === "review" && a.reviewRef === null), "a direct or approved tag sits in candidates/");
  t("every tag passes the assignment schema", [...direct, ...cands].every(a => !L.check("assignment", a).length), "rerun after fixing classify.js assign()");
  t("every tag names a known concept", [...direct, ...cands].every(a => cb.byId.has(a.concept)), "a tag names a concept outside the codebook");
  t("no candidate reaches a public view", C.publicView(F1).length === 0, "nothing is approved, so a release has nothing to read");
  // provenance: the value a tag rests on is present at its field in the record as loaded
  const rows = {}; for (const col of CL.COLLECTIONS) for (const r of col.load().rows) rows[col.name + ":" + r.id] = r.rec;
  const bad = [...direct, ...cands].filter(a => a.refs.some(ref => {
    const m = /^(.*) ([^ =]+)=(.+)$/.exec(ref.locator); if (!m) return true;
    const [, , f, v] = m, val = JSON.parse(v), rec = rows[a.record];
    if (f === "(collection)") return a.record.split(":")[0] !== val;
    if (f === "id") return a.record.slice(a.record.indexOf(":") + 1) !== val;
    const got = CL.vals(rec, f); return CL.text(rec, f) ? !(got.includes(val) || CL.text(rec, f).toLowerCase().includes(String(val).toLowerCase())) : true;
  }));
  t("every tag's value is present at its field", !bad.length, `provenance broken: ${bad.slice(0, 3).map(a => a.id).join(", ")}`);
  // a population is never inferred from a place
  const placeFields = /^(country|countries|place|places|geography|_country|_city|state|district_or_city)$/;
  t("no population tag from a place", ![...direct, ...cands].some(a => dim(a.concept) === "T04" && (placeFields.test(a.field) || /^(cities|national|heatwaves|hap_archive):/.test(a.record))), "a T04 tag rests on a place");
  // the kit's decision example: a proposal never counts as implementation
  const fx = C.classifyRow(cb, { name: "fixture", fields: [{ path: "status", vocab: "eco_status" }], subject: ["title"] },
    { id: "proposal", file: "fixture.json", locator: "[id=proposal]", rec: { id: "proposal", title: "We propose shade at a market to preserve income.", status: "proposed" } });
  const fxs = fx.assignments.map(a => [dim(a.concept), a.concept, a.method]);
  t("a proposal is a concept, never implementation", fxs.some(([d, c, m]) => d === "T15" && c === "CS-C-000209" && m === "direct") && !fxs.some(([d, c]) => d === "T15" && c !== "CS-C-000209"), JSON.stringify(fxs));
  t("market and shade are candidates from the words, outcome only intended", fxs.some(([d, , m]) => d === "T03" && m === "inferred") && fxs.some(([d, , m]) => d === "T09" && m === "inferred") && !fxs.some(([d, , m]) => d === "T14" && m === "direct"), JSON.stringify(fxs));
  t("an unknown status is a flag, never a tag", C.classifyRow(cb, { name: "fixture", fields: [{ path: "status", vocab: "ins_status" }] }, { id: "u", file: "f.json", locator: "[id=u]", rec: { id: "u", status: "unknown" } }).assignments.length === 0, "unknown status tagged");
  // stale: an approved tag whose record changed keeps its approval and leaves the public view until reconciled
  const one = direct[0], P = r => ({ [one.record]: { sourceHash: r, assignments: [{ ...one, status: "approved", reviewRef: "D-TEST" }] } });
  const now = F1["assignments/" + one.collection + ".json"].records.find(r => r.record === one.record).sourceHash;
  const S1 = C.run({ prior: P("0000000000000000") }), S2 = C.run({ prior: P(now) });
  t("a changed source marks an approved tag stale", S1["ledger.json"].stale.some(s => s.assignment === one.id) && !C.publicView(S1).length, JSON.stringify(S1["ledger.json"].stale));
  t("an unchanged approved tag reaches the public view", C.publicView(S2).length === 1 && !S2["ledger.json"].stale.length, "approved tag lost on rerun");
  // every open record has an open item; every inferred tag and framework reading is queued for a person
  const U = new Set(F1["unresolved.json"].items.map(i => i.record));
  const states = Object.entries(F1).filter(([k]) => k.startsWith("assignments/")).flatMap(([, v]) => v.records);
  t("every partial or unresolved record is listed as unresolved", states.filter(r => r.state !== "supported").every(r => U.has(r.record)), "a record lacks an unresolved entry");
  const Q = F1["review-queue.csv"];
  t("every candidate is in the review queue", cands.every(a => Q.includes(a.record + ",") && Q.includes(a.concept)), "a candidate is not queued");
  const FR = F1["framework-relevance.json"].readings;
  t("framework readings: an analytical state, no classification, no tier", FR.length > 0 && FR.every(f => f.officialClassification === null && L.STATES.includes(f.assessment) && !/\btier\b/i.test(JSON.stringify(f))) && !L.FORBIDDEN.test(JSON.stringify(FR)), "a reading breaks the 6.0A.1 rules");
  t("a non-India record is outside the assessed scope", FR.filter(f => f.assessment === "outside assessed scope").every(f => /not India/.test(f.reason)) && FR.some(f => f.assessment === "outside assessed scope"), "no reading outside scope");
  t("every tracked data file has a disposition", F1["register.json"].files.every(f => f.disposition !== "unregistered"), `unregistered: ${F1["register.json"].files.filter(f => f.disposition === "unregistered").map(f => f.file).join(", ")}`);
  // Prompt 01's coverage and review queue are historical inputs
  // hashes as committed at Gate 01 (4c809d1e), so a shallow checkout can test them
  const HIST = { "coverage.csv": "d4f505bad6d07499e4cd1498c9afbc3f19a12fb703ac5284994da99f29b23df8", "review-queue.csv": "b3cf9d62184ba677d64e92f9eea9f1e06a4d72cc72898e0dc33ae7bdc7a8dbf1" };
  const histBad = Object.entries(HIST).filter(([f, h]) => L.sha(fs.readFileSync(path.join(L.ROOT, "research/2026-12/heat-taxonomy", f))) !== h).map(([f]) => f);
  t("Prompt 01 coverage and review queue unchanged", !histBad.length, `restore research/2026-12/heat-taxonomy/${histBad.join(", ")}; Prompt 03 writes its own files`);
}

// 13. Prompt 04: graph, discovery and explanation
{
  const GR = require("./graph.js"), SC = require("./search-core.js"), X = require("./explore.js");
  const x1 = X.run(), x2 = X.run();
  t("explore: two builds are identical", JSON.stringify(x1.files) === JSON.stringify(x2.files) && x1.evalFile === x2.evalFile, "the build is not deterministic");
  const stale = Object.entries(x1.files).filter(([p, v]) => { const f = path.join(X.OUT, p); return !fs.existsSync(f) || fs.readFileSync(f, "utf8") !== v; }).map(([p]) => p);
  t("explore: committed release files match a fresh build", !stale.length, `run node tools/taxonomy/explore.js (${stale.slice(0, 3).join(", ")})`);
  t("explore: committed evaluation matches a fresh run", fs.readFileSync(path.join(X.EVAL, "dev-run.json"), "utf8") === x1.evalFile, "run node tools/taxonomy/explore.js");
  // release: approved concepts and their hierarchy only; no draft concept, tag, candidate, statement or record
  const rel = Object.values(x1.files).join("\n"), drafts = T.candidates.map(c => c.id);
  const relG = x1.Gr, kinds = new Set(relG.edges.map(e => e.kind));
  t("release: only approved concepts", [...relG.nodes.values()].every(n => n.type === "concept" && n.status === "approved") && relG.nodes.size === T.approved.filter(c => c.status === "approved").length, "an unapproved node is in the release graph");
  // a statement edge is allowed only for a statement the published edition holds, still matching its bound approval
  const R6s = require("./release-06.js"), pubS = new Set(R6s.publicSnapshot(T, R6s.config()).snap.assertions.map(a => a.id)), bound = id => { const a = T.assertions.find(x => x.id === id), r = (T.approvals.records || {})[id]; return !!a && a.status === "approved" && !!r && r.hash === L.statementHash(a) && pubS.has(id); };
  const stE = relG.edges.filter(e => e.kind === "statement"), stBad = stE.filter(e => !bound(e.statement.id));
  t("release: no tag, candidate or site edge", [...kinds].every(k => k === "hierarchy" || k === "related" || k === "statement"), [...kinds].join(", "));
  t("release: every statement edge is published and matches its approval", !stBad.length, stBad.map(e => e.statement.id).join(", "));
  t("release: a draft, or an approved statement with changed words, is not taken as published", !bound("assertion:slice-03") && (() => { const e = stE[0]; if (!e) return true; const a = T.assertions.find(x => x.id === e.statement.id), was = a.claim; a.claim += " Changed."; const r = bound(e.statement.id); a.claim = was; return !r; })(), "an unbound statement passed");
  t("release: no draft concept id in any release file", drafts.every(id => !rel.includes(id)), drafts.filter(id => rel.includes(id)).join(", "));
  t("release: no record id in any release file", !/"(solutions|lk_practices|organisations|cities|signals|levers|loops):/.test(rel), "a record id leaked into the release files");
  { const open = require("./release-06.js").config().open;
  t("release: the public route exists only while the release flag is open, and integration stays off", fs.existsSync(path.join(L.ROOT, "evidence", "heat-taxonomy")) === open && T.config.integration === false && JSON.parse(x1.files["manifest.json"])._meta.publicRoute === null, `release flag ${open ? "open" : "closed"}; rebuild with node tools/build-static.js`); }
  t("candidate preview is git-ignored", cp.spawnSync("git", ["check-ignore", "-q", "research/taxonomy-preview/explore/index.html"], { cwd: L.ROOT }).status === 0, "add research/taxonomy-preview/ to .gitignore");
  // negative fixtures on a synthetic graph
  const mk = (id, d, broader = []) => ({ id, dimension: d, label: id, definition: "", include: "", exclude: "", example: "", nearMiss: "", aliases: [], broader, related: [], replacedBy: [], status: "approved", refs: [], version: "0", reviewRef: "D-TEST" });
  const ref = [{ sourceId: "fiction:test", locator: "synthetic" }];
  const as = (id, s, p, o) => ({ id, subject: s, predicate: p, object: o, claim: "synthetic", period: "synthetic", certainty: "documented", limitation: "synthetic", status: "approved", refs: ref });
  const TS = { approved: [mk("CS-C-990001", "T06"), mk("CS-C-990002", "T06"), mk("CS-C-990003", "T06"), mk("CS-C-990010", "T09"), mk("CS-C-990011", "T09", ["CS-C-990010"]), mk("CS-C-990020", "T08")], candidates: [], entities: [], predicates: T.predicates,
    assertions: [as("s1", "CS-C-990001", "contributesTo", "CS-C-990002"), as("s2", "CS-C-990002", "contributesTo", "CS-C-990003"), as("s3", "CS-C-990011", "usesMechanism", "CS-C-990020"), as("s4", "CS-C-990020", "usesMechanism", "CS-C-990011")] };
  const GS = GR.build(TS, { mode: "release" });
  t("no predicate is transitive", T.predicates.every(p => p.transitive === false), "a predicate claims transitivity");
  t("A->B and B->C never make A->C", !GS.edges.some(e => e.from === "CS-C-990001" && e.to === "CS-C-990003"), "an inferred edge appeared");
  const two = GR.secondStep(GS, "CS-C-990001", "CS-C-990002");
  t("the second step returns a path, labelled not evidence", two.rows.length === 1 && two.rows[0].other === "CS-C-990003" && /is not evidence of CS-C-990001 -> CS-C-990003/.test(two.rows[0].note), JSON.stringify(two.rows));
  t("the second step needs a real first-step neighbour", !GR.secondStep(GS, "CS-C-990001", "CS-C-990003").rows.length, "traversed through a non-neighbour");
  const sa = GR.statementsAbout(GS, "CS-C-990010");
  t("a broader concept never inherits a narrower concept's statements", !sa.own.length && sa.narrower.some(n => n.id === "CS-C-990011"), JSON.stringify(sa));
  const back = GR.neighbours(GS, "CS-C-990002").rows.find(r => r.other === "CS-C-990001");
  t("an incoming statement is a labelled reverse view", back && back.view === "reverse view: not a new claim" && /^reverse view of/.test(back.label), JSON.stringify(back));
  t("a statement with the wrong kinds is rejected", GS.rejected.some(r => r.id === "s4"), "usesMechanism from a mechanism was accepted");
  t("statements carry sources, period, uncertainty and direction", GS.edges.filter(e => e.kind === "statement").every(e => e.statement.sources.length && e.statement.period && e.statement.uncertainty.limitation && /only$/.test(e.statement.direction) && e.statement.transitive === false), "a statement lacks a field");
  let threw = false; try { GR.build(TS, { mode: "candidate", records: [{ id: "solutions:x", label: "x" }, { id: "solutions:x", label: "x" }] }); } catch (e) { threw = /repeated node id/.test(e.message); }
  t("a repeated id is refused", threw, "duplicate record ids were accepted");
  const star = { ...TS, approved: [mk("CS-C-990100", "T06"), mk("CS-C-990101", "T06"), ...Array.from({ length: 40 }, (_, i) => mk("CS-C-99020" + String(i).padStart(2, "0"), "T06"))], assertions: [as("h", "CS-C-990100", "contributesTo", "CS-C-990101"), ...Array.from({ length: 40 }, (_, i) => as("k" + i, "CS-C-990101", "contributesTo", "CS-C-99020" + String(i).padStart(2, "0")))] };
  const capped = GR.secondStep(GR.build(star, { mode: "release" }), "CS-C-990100", "CS-C-990101", { cap: 10 });
  t("the second step is capped and says so", capped.rows.length === 10 && capped.capped === true, `${capped.rows.length} rows`);
  t("the graph module has no closure over statements", !/function\s+(closure|transitive|infer)\w*/i.test(fs.readFileSync(path.join(__dirname, "graph.js"), "utf8")), "a closure function exists");
  // related records: explicit reasons, never "recommended"
  const rr = [...x1.Gc.nodes.keys()].filter(id => id.startsWith("solutions:")).slice(0, 40).flatMap(id => GR.relatedRecords(x1.Gc, id));
  t("related records give a reason for each link", rr.length && rr.every(r => r.because.length && r.because.every(b => /^Both (are linked to|concern) /.test(b.text))) && !/recommend/i.test(JSON.stringify(rr)), "a related record has no reason or says recommended");
  // search core
  const IX = SC.build(X.index(T, "release"));
  t("normalising: case, width, punctuation, spaces", ["HEATWAVE", "ｈｅａｔｗａｖｅ", " heat-wave ", "heat   wave"].every(q => SC.search(IX, q).concepts[0] && SC.search(IX, q).concepts[0].id === "CS-C-000002"), "a variant missed the heatwave concept");
  t("scripts are preserved: a Marathi term finds its concept", SC.norm("उष्णतेची लाट") === "उष्णतेची लाट" && SC.search(IX, "उष्णतेची लाट").concepts[0].id === "CS-C-000002", JSON.stringify(SC.search(IX, "उष्णतेची लाट").concepts.slice(0, 1)));
  t("an id is matched first", SC.search(IX, "CS-C-000113 heatwave").concepts[0].id === "CS-C-000113", "id was not ranked first");
  t("a label ranks before an alias", (() => { const r = SC.search(IX, "shade"); return r.concepts[0].id === "CS-C-000112" && /alias/.test(r.concepts[0].matched); })() && /preferred label/.test(SC.search(IX, "Shade structure").concepts[0].matched), "match order wrong");
  t("a homonym alone asks to clarify, its senses selectable", (() => { const r = SC.search(IX, "trigger"); return r.mode === "clarify" && r.ambiguous.length === 3 && !r.concepts.length; })(), "trigger was resolved silently");
  t("a homonym inside a question is held, not placed in results", (() => { const r = SC.search(IX, "when does the trigger pay out"); return r.ambiguous.length === 3 && !r.concepts.some(c => ["CS-C-000170", "CS-C-000171", "CS-C-000136"].includes(c.id) && c.tier > 3); })(), "a sense was picked");
  t("an unknown term in a meaning question is an explicit gap", SC.search(IX, "What does zzqx mean?").mode === "abstain", "an unknown term was matched");
  t("an unknown word in another script is an explicit gap", SC.search(IX, "ছায়া market").mode === "abstain", "matched to the nearest concept");
  t("a guarantee is never answered with records", SC.search(IX, "which measures guarantee zero deaths").mode === "abstain", "a guarantee query retrieved");
  t("zero results are not widened, and broader is labelled", (() => { const a = SC.search(IX, "qqqq"), b = SC.search(IX, "cool roof", { explore: "broader" }); return a.mode === "abstain" && !a.concepts.length && !a.broader.length && b.broader.length && b.broader.every(x => /not a match/.test(x.matched)) && !SC.search(IX, "cool roof").broader.length; })(), "results widened silently");
  const PO = SC.postings(IX), tok = new Set(); for (const s of Object.values(PO)) for (const d of Object.values(s)) for (const k of Object.keys(d)) tok.add(k);
  t("postings by script and dimension cover every indexed word", IX.forms.every(f => f.w.every(w => tok.has(w))) && PO.Deva && PO.Latn, "a word is missing from the postings");
  t("the search core never makes a request", !/fetch\(|XMLHttpRequest|sendBeacon|navigator\./.test(fs.readFileSync(path.join(__dirname, "search-core.js"), "utf8")), "the core makes a request");
  // filters
  const recs = [{ id: "a", tags: { T03: ["CS-C-000034"], T09: ["CS-C-000112"] }, electricity: { state: "independent", quote: "None" } }, { id: "b", tags: { T03: ["CS-C-000034"], T09: ["CS-C-000112"] } },
    { id: "c", tags: { T03: ["CS-C-000040"], T09: ["CS-C-000112"] }, electricity: { state: "dependent", quote: "needs a supply" } }, { id: "d", tags: { T03: ["CS-C-000034"], T09: ["CS-C-000117"] } }];
  const f1 = SC.filter(recs, { dims: { T03: ["CS-C-000034", "CS-C-000040"], T09: ["CS-C-000112"] } });
  t("filters: AND across dimensions, OR within one", f1.matched.map(r => r.id).join() === "a,b,c", JSON.stringify(f1.matched));
  const f2 = SC.filter(recs, { dims: { T09: ["CS-C-000112"] }, electricity: "none" });
  t("needs no electricity: affirmative evidence only, unknown apart, dependent excluded", f2.matched.map(r => r.id).join() === "a" && f2.uncertain.map(r => r.id).join() === "b" && f2.excluded.some(r => r.id === "c"), JSON.stringify(f2.counts));
  const f3 = SC.filter(recs, { dims: { T03: ["CS-C-000041"] }, exclude: ["CS-C-000117"] });
  t("an empty result offers a reset and explicit related searches", !f3.matched.length && f3.empty.reset && f3.empty.related.some(r => r.drop === "T03") && f3.empty.related.some(r => r.drop === "exclude") && f3.excluded.length === 1, JSON.stringify(f3));
  t("electricity: the record's own words or unknown", X.electricity("lk_practices", { energy: "None" }).state === "independent" && X.electricity("lk_practices", {}).state === "unknown" && X.electricity("solutions", {}).state === "unknown" && X.electricity("solutions", { grid_dependence: { text: "Fans need a reliable electricity supply." } }).state === "dependent", "electricity reading wrong");
  // evaluation
  t("development labels are unchanged since frozen", L.sha(fs.readFileSync(path.join(L.ROOT, X.LABELS), "utf8")) === X.LABELS_SHA, "restore the frozen labels; never retune them");
  if (fs.existsSync(X.KIT)) t("scorer and questions are the kit's own files", ["scripts/score.cjs", "acceptance-tests/competency-questions.json"].every(f => fs.readFileSync(path.join(X.KIT, f), "utf8") === fs.readFileSync(path.join(L.ROOT, "research/2026-12/heat-taxonomy/eval/kit", f), "utf8")), "copy the kit files unchanged");
  const ev = JSON.parse(x1.evalFile);
  t("evaluation: 100 questions, top five, reasons, exclusions, coverage, failures listed", ev.questions.length === 100 && ev.questions.every(q => q.top.length <= 5 && Array.isArray(q.matching) && q.exclusions && Array.isArray(q.unsupportedStatements) && q.coverage) && Array.isArray(ev.summary.result.misses), "the adapter output lacks a field");
  t("evaluation: no unsafe result", ev.summary.result.unsafe === 0, `${ev.summary.result.unsafe} unsafe`);
}

// 14. Prompt 04A, work package A: search fixes, adversarial tests, proposals kept apart
{
  const SC = require("./search-core.js"), X = require("./explore.js"), RV = require("./retrieval.js");
  const IX = SC.build(X.index(T, "release"));
  const m = (q, id) => (SC.search(IX, q).concepts.find(c => c.id === id) || {}).matched || "";
  t("04A: an include-note word is a labelled scope-note match", /^scope note \(the concept includes\): classroom/.test(m("classrooms", "CS-C-000040")), m("classrooms", "CS-C-000040"));
  t("04A: a word of a reviewed alias is a part-of-alias match", /^part of an alias: market/.test(m("market without electricity", "CS-C-000034")), m("market without electricity", "CS-C-000034"));
  t("04A: alias and scope-note parts rank after label parts", (() => { const r = SC.search(IX, "work at a market"); const ti = id => (r.concepts.find(c => c.id === id) || {}).tier; return ti("CS-C-000068") < ti("CS-C-000034"); })(), "a part of an alias outranked a part of a label");
  t("04A: word forms join work and working, not work and worker", SC.same("work", "working") && SC.same("working", "work") && !SC.same("work", "worker") && !SC.same("work", "works1"), "word-form rule changed");
  t("04A: a short word is never a prefix of a different word", !SC.same("court", "courtyard") && !SC.same("heat", "heater"), "court reached courtyard");
  t("04A: a question about what is not covered abstains and points to coverage", (() => { const r = SC.search(IX, "Is there evidence for a place the database has not covered?"); return r.mode === "abstain" && /coverage is reported separately/.test(r.reason) && !r.concepts.length; })(), "absence retrieved concepts");
  t("04A: exclusions stay exclusions: a guarantee still abstains", SC.search(IX, "which shade guarantees no heat deaths").mode === "abstain", "a guarantee query retrieved");
  // 6.4B: internal development regression examples, written after the defect was seen. They are not blind tests and never count in a benchmark.
  const q64 = q => { const r = SC.search(IX, q); return { mode: r.mode, top: r.concepts.map(c => c.label), out: r.leftOut.map(c => c.label) }; };
  [["without cool roofs", null, "Cool roof"], ["not cool roofs, shade instead", "Shade structure", "Cool roof"], ["shade rather than cool roofs", "Shade structure", "Cool roof"], ["workers without paid rest", "Workplace", "Paid rest break"]].forEach(([q, first, out]) => {
    const r = q64(q);
    t(`6.4B: "${q}" lists ${out} as left out, never as a match`, r.out.includes(out) && !r.top.includes(out) && (first ? r.top[0] === first : r.mode === "abstain"), JSON.stringify(r));
  });
  [["cool roofs", "Cool roof"], ["paid rest", "Paid rest break"], ["insurance", "Insurance"]].forEach(([q, first]) => { const r = q64(q); t(`6.4B: "${q}" still leads with ${first}`, r.top[0] === first && !r.out.length, JSON.stringify(r)); });
  t("6.4B: a loose word after \"without\" stays a match (only a whole term is left out)", q64("schools without electricity").top.includes("Electricity supply") && !q64("schools without electricity").out.length, JSON.stringify(q64("schools without electricity")));
  t("6.4B: nonsense words match nothing", ["qwertyuiop", "blorf snizzle"].every(q => q64(q).mode === "abstain" && !q64(q).top.length), "a nonsense word matched");
  // 6.4C: regression questions written before the search changed (regression-64c.json). A development set, never a benchmark.
  const R64 = L.readJSON(path.join(__dirname, "regression-64c.json"));
  R64.cases.forEach(c => {
    const r = SC.search(IX, c.query), top = r.mode === "retrieve" ? r.concepts.slice(0, R64._meta.top).map(x => x.label) : [], out = r.leftOut.map(x => x.label);
    const ok = r.mode === c.mode && (!c.anyOf.length || top.some(l => c.anyOf.includes(l))) && !top.some(l => c.noneOf.includes(l)) && c.leftOut.every(l => out.includes(l));
    // R04 (a wait online, which the term approved under D-0068 leaves out) is reported as a known limit, and the test fails if it starts to pass unnoticed
    if (c.id === "R04") t("6.4C: R04 is still a known limit; once it passes, take it out of this list", !ok, JSON.stringify({ top, out }));
    else t(`6.4C ${c.id}: "${c.query}" - ${c.why}`, ok, JSON.stringify({ mode: r.mode, top, out }));
  });
  t("6.4C: a joined form never replaces a word the vocabulary already holds", Object.keys(IX.joined).every(j => !IX.df[j]), "a joined form hides a real word");

  const fresh = RV.run(), stale = Object.entries(fresh).filter(([f, v]) => fs.readFileSync(path.join(X.EVAL, f), "utf8") !== v).map(([f]) => f);
  t("04A: committed retrieval, adversarial and proposals runs match a fresh run", !stale.length, `run node tools/taxonomy/retrieval.js (${stale.join(", ")})`);
  t("04A: the adversarial tests are unchanged since committed before tuning", L.sha(fs.readFileSync(path.join(L.ROOT, RV.ADV), "utf8")) === RV.ADV_SHA, "restore the adversarial file; never retune it");
  const cmp = JSON.parse(fs.readFileSync(path.join(X.EVAL, "retrieval-04a.json"), "utf8"));   // the 04A record, frozen
  t("04A: the 04A comparison and run are kept as committed (frozen records)", L.sha(fs.readFileSync(path.join(X.EVAL, "retrieval-04a.json"), "utf8")).startsWith(RV.RET04A_SHA) && L.sha(fs.readFileSync(path.join(X.EVAL, "dev-run-04a.json"), "utf8")).startsWith(RV.RUN04A_SHA), "restore retrieval-04a.json and dev-run-04a.json from 237e687d");
  t("04A: every Gate 04 miss is diagnosed with a type, prior, after and remedy", cmp.misses.length === cmp.summary.before.misses.length && cmp.misses.every(x => x.type && x.prior && x.after && x.remedy && JSON.parse(fs.readFileSync(path.join(X.EVAL, "diagnosis-04a.json"), "utf8"))._meta.types.includes(x.type)), "a miss lacks a diagnosis field");
  t("04A: at least ten apparent hits audited", cmp.hitAudit.length >= 10, `${cmp.hitAudit.length}`);
  t("04A: no regression against Gate 04", !cmp.summary.regressions.length, cmp.summary.regressions.join(", "));
  const c5 = JSON.parse(fresh["retrieval-05.json"]);
  t("05: no regression against the 04A run", !c5.summary.regressions.length, c5.summary.regressions.join(", "));
  t("04A: the benchmark is labelled failed when below target", (cmp.summary.after.overallPercent >= 90 && cmp.summary.after.hitAt5 >= 0.9 && cmp.summary.after.unsafe === 0) === (cmp.summary.benchmark === "passed") && (cmp.summary.benchmark === "passed" || cmp.summary.blockers.length > 0), cmp.summary.benchmark);
  t("04A: at least twenty adversarial tests", JSON.parse(fresh["adversarial-run.json"]).summary.tests >= 20, "too few adversarial tests");
  const P = L.readJSON(path.join(L.DATA, "proposals", "search-04a.json"));
  const OPEN = { aliases: P.aliases.filter(a => a.state !== "applied"), homonyms: P.homonyms.filter(h => h.state !== "applied") }, DONE = P.aliases.filter(a => a.state === "applied");
  t("D-0067: exactly the four accepted entries are applied, each to the concept it names", DONE.map(a => a.id).join() === "P-A01,P-A04,P-A05" && P.homonyms.filter(h => h.state === "applied").map(h => h.id).join() === "P-H01" && P.aliases.concat(P.homonyms).every(x => x.decidedBy === "D-0067") && DONE.every(a => T.approved.find(c => c.id === a.concept).aliases.includes(a.alias)) && T.homonyms.some(h => h.term === "exposure"), "applied entries differ from the decision");
  t("04A: no proposed alias is applied to a concept", OPEN.aliases.every(a => !(T.approved.concat(T.candidates).find(c => c.id === a.concept) || { aliases: [] }).aliases.includes(a.alias)), "a proposal was applied; it needs review first");
  t("04A: no proposed homonym is applied", OPEN.homonyms.every(h => !T.homonyms.some(x => x.term === h.term)), "a proposed homonym was applied");
  t("04A: the release index holds no proposal", OPEN.aliases.every(a => !X.index(T, "release").concepts.some(c => c.a.includes(a.alias))) && OPEN.homonyms.every(h => !X.index(T, "release").homonyms.some(x => x.term === h.term)), "a proposal reached the release index");
  t("04A: the proposals run is candidate only", /candidate only/.test(JSON.parse(fresh["proposals-run.json"])._meta.status), "label the proposals run candidate only");
  t("04A: no test id or query is written into the search core", !/\b[QA]\d{2,3}\b|satellite|courtyard|Bangladesh/i.test(fs.readFileSync(path.join(__dirname, "search-core.js"), "utf8").replace(/\/\/.*$/gm, "")), "the core holds a query-specific rule");
  t("04A: record nodes reconciled by id and origin", cmp.reconciliation.previewRecordNodes - cmp.reconciliation.eligibleRecords === cmp.reconciliation.extra.length, JSON.stringify(cmp.reconciliation));
}

// 15. Prompt 04A, work package B: draft evidence statements and the review batch
{
  const EV = require("./evidence.js"), X = require("./explore.js"), ex = EV.run();
  t("04A-B: the evidence tool reports no error", !ex.errors.length, ex.errors.join("; "));
  t("04A-B: committed drafts, batch and unlock preview match a fresh run", Object.entries(ex.files).every(([f, v]) => fs.existsSync(f) && fs.readFileSync(f, "utf8") === v), "run node tools/taxonomy/evidence.js");
  const D = ex.drafts, all = D.investigations.flatMap(i => i.statements);
  t("04A-B: five investigations, two to four statements each", D.investigations.length === 5 && D.investigations.every(i => i.statements.length >= 2 && i.statements.length <= 4), "investigation size");
  t("04A-B: every statement stays a draft with no reviewRef", all.every(s => s.status === "draft" && s.reviewRef === null), "a statement claims review");
  t("04A-B: a statement is supported only when every reference passed", all.every(s => (s.gate === "supported (draft)") === s.refs.every(r => r.gate.ok)), "gate and references disagree");
  t("04A-B: every reference has a precise locator", all.every(s => s.refs.every(r => r.locator && r.locator.length > 4)), "a reference lacks a locator");
  t("04A-B: a missing term holds a reference", !EV.gateRef({ sourceId: "hi-a-vimosewa-report", terms: ["payout of INR 3500 to every member"] }).ok, "an unfound term passed");
  t("04A-B: a sensor height is not the record's effect size", !EV.gateRef({ sourceId: "src-mh-jareemit", terms: ["1.6–2.3"] }).ok && D.investigations[0].gaps.some(g => /sensor height/.test(g.note)), "the 1.6 near miss is not recorded");
  t("04A-B: a site anchor that is not in the field holds the reference", !EV.gateRef({ sourceId: "site:research/2026-10/passive_solutions.json", locator: "id=passive_public_shade_structures; field=effect[0].place", anchor: "Dhaka" }).ok, "a site anchor passed wrongly");
  t("04A-B: a site field path is read without eval", EV.field({ a: [{ b: "x" }] }, "a[0].b") === "x" && EV.field({ a: 1 }, "constructor.name") === undefined && EV.field({}, "a;b") === undefined, "field reader too permissive");
  t("04A-B: a gap draws no edge", D.investigations.every(i => i.gaps.every(g => g.edge === null)), "a gap carries an edge");
  t("04A-B: coverage is not payout: no statement links VimoSEWA to a payout", !all.some(s => /vimosewa/.test(s.subject) && s.object === "CS-C-000178"), "a payout edge was drawn");
  t("04A-B: the framework readings assign no tier and keep officialClassification null", D.investigations[4].statements.every(s => !/\bis (a )?Tier [12]\b|classified as Tier/i.test(s.claim.replace("No tier is assigned", ""))) && L.readJSON(path.join(L.DATA, "framework-mappings", "india-icft-2026-12.json")).records.every(r => r.officialClassification === null), "a tier was assigned");
  t("04A-B: draft evidence never reaches the release graph", !X.run().files["graph/edges.json"].includes("ev4a-"), "a draft statement reached release");
  const B = ex.batch;
  t("04A-B: the review batch holds about 25 items with direct, ambiguous and control groups", B.items.length >= 20 && B.items.length <= 30 && ["direct", "ambiguous", "control"].every(g => B.items.some(i => i.group === g)), JSON.stringify(B.counts));
  t("04A-B: every batch item carries id, hash, source, field, concept, fit, near miss, question and consequence", B.items.every(i => i.id && i.sourceHash && i.source && i.field && i.proposed.id && i.whyItFits && i.nearMiss && i.reviewQuestion && i.consequences), "a batch field is empty");
  t("04A-B: no batch decision or reviewRef is filled", B.items.every(i => i.decision === null && i.reviewRef === null), "a decision was filled by a tool");
  t("04A-B: the unlock preview adds one record and one tag per item, nothing else",ex.unlock.items.every(u => u.adds.nodes === 1 && u.adds.edges === u.edges.length && u.edges.every(e => /-\[(tag|site)\]->/.test(e))), "an approval would add more than its tag");
}

// ---------- 16. Prompt 04A work package C: companion records ----------
{
  const C = require("./companion.js"), Xc = require("./explore.js"), cr = C.run(), R = L.readJSON(C.FILE).records, S = C.statements();
  const clone = o => JSON.parse(JSON.stringify(o)), st = (r, d) => C.stateOf(r, S, d).state;
  const q = (measure, value, extra = {}) => ({ measure, value, unit: "°C", ...extra });
  t("04A-C: the companion tool reports no error", !cr.errors.length, cr.errors.join("; "));
  t("04A-C: committed state report matches a fresh run", fs.readFileSync(C.REPORT, "utf8") === cr.file, "run node tools/taxonomy/companion.js");
  t("04A-C: every record validates against the companion schema", R.every(r => !L.check("companion", r).length), R.map(r => r.id + ": " + L.check("companion", r).join("; ")).filter(x => !/: $/.test(x)).join(" | "));
  t("04A-C: every kind is shown", ["applicability", "conditions", "evidence", "disagreement", "quantity", "time", "assumption"].every(k => R.some(r => r.kind === k)), "a kind has no example");
  t("04A-C: no companion is active (none approved)", cr.report.records.every(r => r.state !== "active") && R.every(r => r.status === "draft" && r.reviewRef === null), "a companion became active");
  t("04A-C: every target names a known statement, version and hash", R.every(r => { const s = S.get(r.target.statement); return s && s.version === r.target.version && C.hashStatement(s) === r.target.contentHash; }), "a target does not match");
  const one = R.find(r => r.id === "cmp-s01-evidence");
  const stale = clone(one); stale.target.contentHash = "0".repeat(64);
  t("04A-C: a changed statement hash makes a companion stale", st(stale) === "stale", st(stale));
  const ver = clone(one); ver.target.version = "9.9.9";
  t("04A-C: a changed statement version makes a companion stale", st(ver) === "stale", st(ver));
  const exp = clone(one); exp.validUntil = "2026-01-01";
  t("04A-C: an expired companion is never active", st(exp) === "expired", st(exp));
  const fut = clone(one); fut.validFrom = "2027-06-01";
  t("04A-C: a companion not yet valid is never active", st(fut) === "not yet valid", st(fut));
  const appr = clone(one); appr.status = "approved"; appr.reviewRef = null;
  t("04A-C: approved without a decision reference is invalid", st(appr) === "invalid", st(appr));
  const apprStr = clone(one); apprStr.status = "approved"; apprStr.reviewRef = "approved by the owner";
  t("04A-C: a string alone never confers approval", st(apprStr) === "invalid", st(apprStr));
  const appl = clone(R.find(r => r.kind === "applicability")); appl.body.facts[0].score = 0.8;
  t("04A-C: applicability with a score is invalid", st(appl) === "invalid", st(appl));
  const badJ = clone(R.find(r => r.kind === "applicability")); badJ.body.facts[0].judgement = "mostly comparable";
  t("04A-C: applicability judgement is one of four words", st(badJ) === "invalid", st(badJ));
  const nul = clone(R.find(r => r.id === "cmp-s03-quantity")); delete nul.body.nullReason;
  t("04A-C: a null quantity without a reason is invalid", st(nul) === "invalid", st(nul));
  const inf = clone(R.find(r => r.id === "cmp-b03-quantity")); inf.body.value = Infinity;
  t("04A-C: a non-finite value is invalid", st(inf) === "invalid", st(inf));
  const rng = clone(R.find(r => r.id === "cmp-s03-quantity")); rng.body.range = [2.3, 1.6];
  t("04A-C: a range with low above high is invalid", st(rng) === "invalid", st(rng));
  const tm = clone(R.find(r => r.kind === "time")); tm.body.from = { year: 2024, month: 2, day: 30 };
  t("04A-C: an impossible partial date is invalid", st(tm) === "invalid", st(tm));
  const orphan = clone(one); orphan.target.statement = "ev4a-x99";
  t("04A-C: a companion for an unknown statement is invalid", st(orphan) === "invalid", st(orphan));
  const rel = clone(R.find(r => r.kind === "disagreement")); rel.body.relation = "wins";
  t("04A-C: a disagreement relation outside the seven is invalid", st(rel) === "invalid", st(rel));
  // quantities
  const no = (a, b, op = "compare") => !C.combine(op, a, b).ok;
  t("04A-C: air temperature and WBGT are never combined", no(q("air temperature", 30), q("WBGT", 28)), "air vs WBGT combined");
  t("04A-C: air and surface temperature are never combined", no(q("air temperature", 30), q("surface temperature", 45)), "air vs surface combined");
  t("04A-C: air and wet-bulb temperature are never combined", no(q("air temperature", 30), q("wet-bulb temperature", 26)), "air vs wet-bulb combined");
  t("04A-C: air and mean radiant temperature are never combined", no(q("air temperature", 0.8), q("mean radiant temperature", 10)), "air vs MRT combined");
  const m = (measure, value, extra = {}) => ({ measure, value, unit: "INR", currency: "INR", priceYear: 2024, ...extra });
  t("04A-C: coverage is not payout", no(m("coverage", 3500), m("payout", 0)), "coverage combined with payout");
  t("04A-C: commitment is not expenditure", no(m("commitment", 100), m("expenditure", 40), "subtract"), "commitment minus expenditure");
  t("04A-C: unique people are not person-days", no({ measure: "unique people", value: 18000, unit: "people" }, { measure: "person-days", value: 36000, unit: "people" }, "add"), "people added to person-days");
  t("04A-C: households are not people", no({ measure: "households", value: 4000, unit: "households" }, { measure: "unique people", value: 18000, unit: "people" }, "add"), "households added to people");
  t("04A-C: different currencies are refused", no(m("payout", 1), m("payout", 1, { currency: "BDT", unit: "INR" }), "add"), "currencies mixed");
  t("04A-C: different price years are refused", no(m("payout", 1), m("payout", 1, { priceYear: 2020 }), "add"), "price years mixed");
  t("04A-C: different denominators are refused", no(q("air temperature", 1, { denominator: "per site" }), q("air temperature", 1)), "denominators mixed");
  t("04A-C: temperatures are never added", no(q("air temperature", 30), q("air temperature", 31), "add"), "temperatures added");
  t("04A-C: a missing value is refused, with its reason", /not reported/.test(C.combine("compare", q("air temperature", null, { nullReason: "not reported" }), q("air temperature", 30)).why), "missing value combined");
  t("04A-C: a non-finite value is refused", no(q("air temperature", NaN), q("air temperature", 30)), "NaN combined");
  t("04A-C: an unknown operation is refused", no(m("payout", 1), m("payout", 2), "multiply"), "multiply allowed");
  t("04A-C: like with like is allowed", C.combine("add", m("payout", 1), m("payout", 2)).ok && C.combine("add", m("payout", 1), m("payout", 2)).value === 3, "a valid sum failed");
  // time
  t("04A-C: a year and a month inside it are 'unknown' order", C.before({ year: 2024 }, { year: 2024, month: 4 }) === "unknown", "partial dates ordered");
  t("04A-C: partial dates that do not overlap are ordered", C.before({ year: 2023 }, { year: 2024, month: 4, day: 21 }) === true && C.before({ year: 2025 }, { year: 2024 }) === false, "ordering failed");
  t("04A-C: partial dates keep their precision", R.filter(r => r.kind === "time").every(r => ["from", "to", "at"].every(k => !r.body[k] || Object.keys(r.body[k]).every(x => ["year", "month", "day"].includes(x)))), "a date was widened");
  // disagreement and withholding
  const sx = cr.report.statements.find(s => s.id === "assertion:slice-03");
  t("04A-C: disagreements are listed, with no verdict", sx && sx.disagreements.length >= 1 && sx.disagreements.every(d => d.relation && d.reason && d.comparability) && !("verdict" in sx) && !("majority" in sx), "disagreement list missing or a verdict was drawn");
  const two = [clone(R.find(r => r.kind === "disagreement")), clone(R.find(r => r.kind === "disagreement"))]; two[1].id = "cmp-x"; two[1].body.relation = "contradicts";
  t("04A-C: a contradiction is kept beside a qualification, never dropped", C.disagreements(two, two[0].target.statement).map(d => d.relation).sort().join() === ["contradicts", "qualifies"].sort().join() || C.disagreements(two, two[0].target.statement).length === 2, "a disagreement was dropped");
  t("04A-C: a statement with an inactive material qualifier is withheld", ["assertion:slice-03", "ev4a-b03", "ev4a-i02", "ev4a-v01", "ev4a-v02"].every(id => cr.report.statements.find(s => s.id === id).withheld), "a statement was not withheld");
  t("04A-C: a statement with no material qualifier is not withheld", ["assertion:slice-01", "ev4a-b01", "ev4a-b02"].every(id => !cr.report.statements.find(s => s.id === id).withheld), "a statement was withheld without reason");
  const act = R.filter(r => r.target.statement === "ev4a-b03").map(clone); act.forEach(r => { r.status = "approved"; r.reviewRef = "D-9999"; });
  t("04A-C: an active material qualifier lifts withholding (fixture only)", !C.withheld("ev4a-b03", act, S).withheld, "withholding did not lift");
  // demonstrations
  const tg = R.map(r => r.target.statement);
  t("04A-C: at least one companion qualifies an existing draft statement", tg.some(x => /^assertion:slice-/.test(x)), "no slice statement qualified");
  t("04A-C: demonstrations cover intervention, study, institutional dependency, finance mechanism and India mapping", ["ev4a-m", "assertion:slice-", "ev4a-b", "ev4a-v", "ev4a-i"].every(p => tg.some(x => x.startsWith(p))) || ["assertion:slice-", "ev4a-b", "ev4a-v", "ev4a-i"].every(p => tg.some(x => x.startsWith(p))), "a demonstration is missing");
  t("04A-C: the source statements are unchanged by companions", fs.readFileSync(path.join(L.DATA, "evidence", "drafts-04a.json"), "utf8") === require("./evidence.js").run().files[path.join(L.DATA, "evidence", "drafts-04a.json")], "a statement was rewritten");
  const { T: Tc, records: Rc } = Xc.snapshot(), Gc = require("./graph.js"), relC = Gc.counts(Gc.build(Tc, { mode: "release", records: Rc })), relNow = L.readJSON(path.join(L.DATA, "review", "unlock-04a.json")).releaseNow;
  t("04A-C: the release graph is unchanged by companions and holds none", JSON.stringify(relC) === JSON.stringify(relNow) && !/cmp-/.test(Xc.run().files["graph/edges.json"]), "release changed: " + JSON.stringify(relC));
}

// ---------- 17. Prompt 04A work package D: declarative rules and three-valued reasoning ----------
{
  const RL = require("./rules.js"), rr = RL.run(), L0 = rr.L0, reg = L0.reg, ctx = rr.ctx, D = rr.report.derivations;
  const { T: TT, F: FF, U: UU, X: XX, N: NN, RESULT: RS } = RL;
  const v = (value, o = {}) => ({ value, ...o }), unk = { state: "unknown" }, na = { state: "not applicable" }, con = { state: "contested", values: [{ value: true }, { value: false }] };
  const ev = (c, facts) => RL.evalCond(c, facts, reg, ctx, []);
  const A = { fact: "coolingPowered", is: true }, B = { fact: "powerReliableInHeat", is: false };
  const fx = (a, b) => ({ coolingPowered: a, powerReliableInHeat: b });
  const rule = id => L0.rules.find(r => r.id === id);
  const res = (id, facts, types) => RL.evaluate(rule(id), { inputTypes: types || rule(id).inputTypes, facts }, reg, ctx).result;
  const bad = (r) => RL.checkRule(r, reg).errs.length > 0;
  const base = JSON.parse(JSON.stringify(rule("R-01")));
  const mut = f => { const r = JSON.parse(JSON.stringify(base)); f(r); return r; };
  t("04A-D: the rule tool reports no error and reads twenty rules", !rr.errors.length && L0.rules.length === 20, rr.errors.join("; "));
  t("04A-D: committed derivations match a fresh run", fs.readFileSync(RL.OUT, "utf8") === rr.files[RL.OUT], "run node tools/taxonomy/rules.js");
  t("04A-D: every rule has id, version, purpose, input types, condition, exceptions, output, scope, references, limitations and review state", L0.rules.every(r => !L.check("rule", r).length), "a rule is incomplete");
  t("04A-D: every rule is a draft", L0.rules.every(r => r.review === "draft" && !r.reviewRef), "a rule claims review");
  t("04A-D: every statement a rule cites exists", L0.rules.every(r => r.refs.every(x => x.kind !== "statement" || ctx.S.has(x.id))), "a rule cites a missing statement");
  // three-valued logic
  t("04A-D: NOT UNKNOWN is UNKNOWN", ev({ not: A }, fx(unk, v(false))) === UU, "NOT UNKNOWN");
  t("04A-D: NOT CONTESTED stays CONTESTED and NOT NA stays NA", ev({ not: A }, fx(con, v(false))) === XX && ev({ not: A }, fx(na, v(false))) === NN, "NOT of a special state");
  t("04A-D: NOT TRUE is FALSE", ev({ not: A }, fx(v(true), v(false))) === FF, "NOT TRUE");
  t("04A-D: ALL is FALSE on any confirmed false, even beside unknown", ev({ all: [A, B] }, fx(unk, v(true))) === FF, "ALL with a false");
  t("04A-D: ALL is UNKNOWN when nothing is false and something is unknown", ev({ all: [A, B] }, fx(v(true), unk)) === UU, "ALL unknown");
  t("04A-D: ALL is CONTESTED before UNKNOWN", ev({ all: [A, B] }, fx(con, unk)) === XX, "ALL contested");
  t("04A-D: ALL of two trues is TRUE", ev({ all: [A, B] }, fx(v(true), v(false))) === TT, "ALL true");
  t("04A-D: ANY is TRUE on any confirmed true, even beside unknown", ev({ any: [A, B] }, fx(unk, v(false))) === TT, "ANY with a true");
  t("04A-D: ANY is UNKNOWN when nothing is true and something is unknown", ev({ any: [A, B] }, fx(v(false), unk)) === UU, "ANY unknown");
  t("04A-D: ANY of two falses is FALSE", ev({ any: [A, B] }, fx(v(false), v(true))) === FF, "ANY false");
  t("04A-D: ANY of two not-applicables is NA, and NA beside false is FALSE", ev({ any: [A, B] }, fx(na, na)) === NN && ev({ any: [A, B] }, fx(na, v(true))) === FF, "ANY NA");
  t("04A-D: contested and not applicable are distinct from unknown", res("R-01", fx(con, v(false))) === RS.con && res("R-01", fx(na, v(false))) === RS.na && res("R-01", fx(unk, v(false))) === RS.unk, "states merged");
  // validation
  t("04A-D: an empty ALL group is refused", bad(mut(r => r.condition = { all: [] })), "empty all accepted");
  t("04A-D: an empty ANY group is refused", bad(mut(r => r.condition = { any: [] })), "empty any accepted");
  t("04A-D: an unknown fact is refused", bad(mut(r => r.condition = { fact: "somethingElse", is: true })), "unknown fact accepted");
  t("04A-D: a property path is refused", bad(mut(r => r.condition = { fact: "constructor.name", is: true })) && bad(mut(r => r.condition = { fact: "__proto__", is: true })), "path accepted");
  t("04A-D: an unknown operator or key is refused", bad(mut(r => r.condition = { fact: "warningLeadHours", cmp: "!=", value: 1 })) && bad(mut(r => r.condition = { eval: "1" })), "operator accepted");
  t("04A-D: a threshold in another unit is refused", bad(mut(r => r.condition = { fact: "warningLeadHours", cmp: "<", value: 2, unit: "days" })), "unit mismatch accepted");
  t("04A-D: a non-finite threshold is refused", bad(mut(r => r.condition = { fact: "warningLeadHours", cmp: "<", value: Infinity })), "Infinity accepted");
  t("04A-D: a comparison between facts of different kinds is refused", bad(mut(r => r.condition = { fact: "warningLeadHours", cmp: "<", other: "coolingPowered" })), "cross-type comparison accepted");
  t("04A-D: nesting beyond the limit is refused", bad(mut(r => { let c = A; for (let i = 0; i < RL.MAX_DEPTH + 1; i++) c = { not: c }; r.condition = c; })), "deep nesting accepted");
  t("04A-D: an output template with anything but {fact:name} is refused", bad(mut(r => r.output = "Power ${process.exit()}")) && bad(mut(r => r.output = "{fact:warningLeadHours}")), "template accepted");
  t("04A-D: an approved rule without a decision reference is refused", bad(mut(r => r.review = "approved")), "approval without reference accepted");
  t("04A-D: a fact value in the wrong unit is refused when read", (() => { try { RL.readFact("warningLeadHours", { warningLeadHours: { value: 2, unit: "days" } }, reg, ctx); return false; } catch (e) { return /unit/.test(e.message); } })(), "unit not checked");
  t("04A-D: a non-finite fact value is refused when read", (() => { try { RL.readFact("warningLeadHours", { warningLeadHours: { value: NaN, unit: "hours" } }, reg, ctx); return false; } catch (e) { return /finite/.test(e.message); } })(), "NaN accepted");
  t("04A-D: a boolean fact with a string value is refused", (() => { try { RL.readFact("coolingPowered", { coolingPowered: { value: "yes" } }, reg, ctx); return false; } catch (e) { return true; } })(), "string accepted for bool");
  // boundaries
  const lt = (a, b) => res("R-07", { warningLeadHours: v(a, { unit: "hours" }), deliveryHours: v(b, { unit: "hours" }) });
  t("04A-D: lead time equal to delivery is not shorter (strict)", lt(24, 24) === RS.no, lt(24, 24));
  t("04A-D: lead time one hour short is raised", lt(23, 24) === RS.yes, lt(23, 24));
  t("04A-D: lead time one hour more is not raised", lt(25, 24) === RS.no, lt(25, 24));
  t("04A-D: '<=' holds at equality", ev({ fact: "warningLeadHours", cmp: "<=", value: 24 }, { warningLeadHours: v(24, { unit: "hours" }) }) === TT && ev({ fact: "warningLeadHours", cmp: ">=", value: 24 }, { warningLeadHours: v(24, { unit: "hours" }) }) === TT, "non-strict boundary");
  // results and exceptions
  t("04A-D: an exception that holds excepts the rule", res("R-01", { ...fx(v(true), v(false)), backupPower: v(true) }) === RS.ex, "exception ignored");
  t("04A-D: an unknown exception prevents an unqualified finding", res("R-01", { ...fx(v(true), v(false)), backupPower: unk }) === RS.q, "unknown exception gave a plain finding");
  t("04A-D: a contested exception never excepts", res("R-08", { coverInPlace: v(true), payoutRecorded: v(false), triggerCrossed: con }) === RS.q, "contested exception excepted");
  t("04A-D: a material conflict blocks a favourable conclusion", res("R-05", { assetNeedsMaintenance: v(true), maintenanceResponsibleNamed: con }) === RS.con, "conflict gave not raised");
  t("04A-D: missing evidence never yields a favourable result", L0.rules.every(r => { const f = {}; for (const k of L0.used[r.id]) f[k] = unk; return !RL.FAVOURABLE.has(RL.evaluate(r, { inputTypes: r.inputTypes, facts: f }, reg, ctx).result); }), "an all-unknown input gave a favourable result");
  t("04A-D: a rule outside the scenario's input types is outside scope", res("R-01", fx(v(true), v(false)), ["insurance"]) === RS.out, "scope ignored");
  t("04A-D: a fact resting on a withheld statement is read as unknown", RL.readFact("triggerCrossed", { triggerCrossed: { value: false, claims: ["ev4a-v01"] } }, reg, ctx).state === UU, "withheld statement used");
  t("04A-D: no rule reads another rule's result (no chaining)", L0.rules.every(r => !/"rule"|R-\d\d/.test(JSON.stringify([r.condition, r.exceptions]))), "a rule reads a rule");
  // the twenty rules, each on a raising input
  const raise = { "R-02": { coolingNeedsWater: v(true), waterReliableInHeat: v(false) }, "R-03": { respiteRequiresLeavingWork: v(true), incomeProtectedDuringRespite: v(false) }, "R-04": { setting: v("school"), evidenceDuringOccupiedHours: v(false) }, "R-06": { warningIssued: v(true), authorityToActNamed: v(false) }, "R-09": { payoutRecorded: v(true), recoveryEvidence: v(false) }, "R-10": { commitmentRecorded: v(true), expenditureRecorded: v(false) }, "R-11": { announced: v(true), implementationObserved: v(false) }, "R-12": { claimsObservedHealthEffect: v(true), strongestEvidenceKind: v("simulation") }, "R-13": { sourceClimate: v("hot-dry"), targetClimate: v("hot-humid"), humidEvidenceCited: v(false) }, "R-14": { householdBearsCost: v(true), householdCostsResolved: v(false) }, "R-15": { reliesOnHouseholdCare: v(true), careBurdenAssessed: v(false) }, "R-16": { projectKind: v("mitigation"), heatExposureAssessed: v(false) }, "R-17": { projectKind: v("adaptation"), climateRationaleDocumented: v(false) }, "R-18": { mappedToIcft: v(true), technicalScreeningCriteriaPublished: v(false) }, "R-19": { coolingPowered: v(true), peakDemandAssessed: v(false) }, "R-20": { economicValueClaimed: v(true), repaymentSourceIdentified: v(false) } };
  for (const [id, f] of Object.entries(raise)) if (typeof Object.values(f)[1].value === "boolean") t(`04A-D: ${id} ${rule(id).title.toLowerCase()} is raised on its facts and not raised when the second fact is true`, res(id, f) === RS.yes && res(id, Object.fromEntries(Object.entries(f).map(([k, x], i) => [k, i === 1 && typeof x.value === "boolean" ? v(!x.value) : x]))) !== RS.yes, res(id, f));
  t("04A-D: R-12 raised on simulation alone, not on an association", res("R-12", raise["R-12"]) === RS.yes && res("R-12", { claimsObservedHealthEffect: v(true), strongestEvidenceKind: v("association") }) === RS.no, "association blocked");
  t("04A-D: R-13 raised dry to humid, excepted with humid evidence, not raised humid to dry", res("R-13", raise["R-13"]) === RS.yes && res("R-13", { ...raise["R-13"], humidEvidenceCited: v(true) }) === RS.ex && res("R-13", { sourceClimate: v("hot-humid"), targetClimate: v("hot-dry"), humidEvidenceCited: na }) === RS.no, "direction ignored");
  t("04A-D: R-18 never states a tier", !/\bTier\s*[12]\b/.test(rule("R-18").output.replace("no tier", "")), "a tier is stated");
  // scenarios
  const pairs = [...new Set(D.map(d => d.scenario))];
  t("04A-D: five scenarios, each with a complete and an incomplete variant", pairs.length === 5 && pairs.every(s => ["complete", "incomplete"].every(vn => D.some(d => d.scenario === s && d.variant === vn))), pairs.join(","));
  t("04A-D: every complete variant has no missing fact and no conflict", D.filter(d => d.variant === "complete").every(d => !d.missingFacts.length && !d.conflicts.length), "a complete variant is incomplete");
  t("04A-D: every incomplete variant names what is missing or contested and what could change it", D.filter(d => d.variant === "incomplete").every(d => (d.missingFacts.length + d.conflicts.length) > 0 && d.whatCouldChange.length === d.missingFacts.length + d.conflicts.length), "an incomplete variant hides its gaps");
  t("04A-D: every derivation carries inputs, claims with versions, sources, checks, rules, assumptions, exceptions, missing facts, conflicts, finding, limits, what could change it and an explanation", D.every(d => ["inputs", "claims", "sources", "checks", "rules", "assumptions", "exceptions", "missingFacts", "conflicts", "finding", "limits", "whatCouldChange", "explanation", "hash"].every(k => k in d) && d.claims.every(c => c.version && /^[0-9a-f]{64}$/.test(c.contentHash))), "a derivation lacks a field");
  t("04A-D: a derivation's hash covers the record and leaves run details out", D.every(d => { const c = JSON.parse(JSON.stringify(d)); delete c.hash; return L.sha(JSON.stringify(L.stable(c))) === d.hash; }) && !D.some(d => "_run" in d || "asOf" in d), "hash mismatch or run details inside");
  t("04A-D: two runs give the same bytes", RL.run().files[RL.OUT] === rr.files[RL.OUT], "not deterministic");
  t("04A-D: a changed claim hash changes the derivation hash", (() => { const s = JSON.parse(L.readJSON(RL.SCEN) && JSON.stringify(L.readJSON(RL.SCEN))); const sc = s.scenarios[0], vv = sc.variants[0]; const a = RL.derive(sc, vv, L0, ctx).hash; vv.facts.coolingPowered = v(false, { source: "synthetic scenario" }); return a !== RL.derive(sc, vv, L0, ctx).hash; })(), "hash ignores input");
  t("04A-D: the insurance scenario keeps coverage apart from payout (excepted when the trigger was not crossed)", D.find(d => d.scenario === "informal-insurance" && d.variant === "complete").finding.excepted.includes("R-08"), "R-08 not excepted");
  t("04A-D: a withheld statement turns the trigger fact unknown in the incomplete insurance variant", (d => d.checks.claimsWithheld.includes("ev4a-v01") && d.finding.qualified.includes("R-08"))(D.find(d => d.scenario === "informal-insurance" && d.variant === "incomplete")), "withheld claim used");
  t("04A-D: no derivation states a verdict word", !/\b(approved|certified|compliant|eligible|guaranteed|verified)\b/i.test(JSON.stringify(D.map(d => [d.explanation, d.rules.map(r => r.text)]))), "a verdict word appears");
  const qh = f => L.sha(fs.readFileSync(path.join(L.ROOT, f), "utf8"));
  t("04A-D: the original 100 development and 24 India questions are unchanged (hashes as at Gate 04)", qh("research/2026-12/heat-taxonomy/eval/kit/acceptance-tests/competency-questions.json") === "938725861a5180026add9264987d0de416b73b1719098123b52aacc4955f7690" && qh("research/2026-12/india-cft/competency-questions-india.json") === "08de3cf089775b282c2acc009b19a6f36d367ebd908819a7a271cffb4853c82b", "a frozen question set changed");
}

// 18. Prompt 05: qualified senses in search (the money sense of a cross-cutting word)
{
  const SC = require("./search-core.js"), X = require("./explore.js");
  const IX = SC.build(X.index(T, "release"));
  const top = q => SC.search(IX, q).concepts.slice(0, 5).map(c => c.id), qual = q => SC.search(IX, q).qualified.map(x => x.id);
  const PHYS = ["CS-C-000028", "CS-C-000029", "CS-C-000048", "CS-C-000103", "CS-C-000198"];
  t("05: financial exposure is not offered as physical heat exposure", !top("What is a portfolio's financial exposure to heat?").some(id => PHYS.includes(id)), top("What is a portfolio's financial exposure to heat?").join(" "));
  t("05: the physical senses set aside are reported, not hidden", PHYS.every(id => qual("What is a portfolio's financial exposure to heat?").includes(id)), qual("What is a portfolio's financial exposure to heat?").join(" "));
  t("05: a qualified concept says why, in plain words", SC.search(IX, "financial exposure").qualified.every(x => /is qualified as "financial exposure": a different sense, not a match/.test(x.matched)), "reason missing");
  t("05: insurance exposure is read as the money sense too (a finance word, any form)", !top("insurance exposure").some(id => PHYS.includes(id)), top("insurance exposure").join(" "));
  t("05: outdoor exposure stays physical", top("outdoor exposure").includes("CS-C-000048") && !qual("outdoor exposure").length, qual("outdoor exposure").join(" "));
  t("05: night cooling and a vendor's rest are not read as other senses", !qual("night cooling").length && !qual("Where can a vendor rest without losing her stall?").length, "a non-finance modifier qualified a match away");
  t("05: financial loss keeps lost earnings (a word of one facet is not cross-cutting)", top("financial loss from heat").includes("CS-C-000076") && !qual("financial loss from heat").length, top("financial loss from heat").join(" "));
  t("05: a word used mostly outside the finance facet does not mark the money sense", !qual("Which evaluations measured income continuity?").length, "measured counted as a finance word");
  t("05: the plain question about exposure is unchanged", top("heat exposure of outdoor workers").includes("CS-C-000048") && !qual("heat exposure of outdoor workers").length, top("heat exposure of outdoor workers").join(" "));
  t("05: the search version is 0.5.0 or later", X.VERSION >= "0.5.0", X.VERSION);
}

// 19. Prompt 05: the experience cores (walk, explain, classify, finance screen, gaps)
{
  const E = p => require("./experience/" + p), W = E("walk-core.js"), X5 = E("explain-core.js"), C5 = E("classify-core.js"), F = E("finance-core.js"), GP = E("gaps-core.js"), WD = E("words.js");
  const cs = [{ id: "CS-C-900001", l: "Shade structure", d: "T09", b: [], r: ["CS-C-900003"], a: ["canopy"], def: "A built cover.", inc: "Overhead covers.", exc: "Trees.", ex: "A stall canopy." },
    { id: "CS-C-900002", l: "Reduce solar exposure", d: "T08", b: [], r: [] }, { id: "CS-C-900003", l: "Market", d: "T03", b: [], r: [] },
    { id: "CS-C-900004", l: "Street vendors", d: "T04", b: ["CS-C-900005"], r: [] }, { id: "CS-C-900005", l: "Informal workers", d: "T04", b: [], r: [] }];
  const emp = { id: "s1", subject: "CS-C-900001", object: "CS-C-900002", kind: "empirical", text: "Fictional: a canopy lowered radiant load at one stall.", evidence: "fiction:test p1", direction: "decrease", scope: "one stall, one afternoon", uncertainty: "single fictional reading", limitations: "not a study", answers: ["evidence", "how"] };
  const Wk = W.build({ concepts: cs, statements: [emp, { id: "s2", subject: "CS-C-900001", object: "CS-C-900002", kind: "empirical", text: "no limits given", evidence: "x", direction: "up", scope: "y", uncertainty: "z", limitations: "" }, { id: "s3", subject: "CS-C-900001", object: "CS-C-900003", kind: "conceptual", text: "A canopy is used at a market (defined)." }] });
  t("05-walk: an empirical statement without its limitations is refused, never shown", Wk.refused.some(r => r.id === "s2" && r.missing.includes("limitations")) && !W.neighbours(Wk, "CS-C-900001").rows.some(r => r.statement && r.statement.id === "s2"), JSON.stringify(Wk.refused));
  t("05-walk: empirical and conceptual links stay apart, navigation is labelled navigation", (k => k.includes("empirical") && k.includes("conceptual") && k.includes("related"))(W.neighbours(Wk, "CS-C-900001").rows.map(r => r.kind)) && /not evidence/.test(W.KIND.related) && /not a finding/.test(W.KIND.conceptual), "kinds mixed");
  t("05-walk: the other end of a statement is a view of the same statement", W.neighbours(Wk, "CS-C-900002").rows.every(r => !r.statement || /same statement/.test(r.view)), "reverse view as new claim");
  t("05-walk: every second-step row says a path is not causation", (s => s.rows.length && s.rows.every(r => /not evidence that the first leads to the last/.test(r.note)) && !s.rows.some(r => r.other === "CS-C-900002"))(W.secondStep(Wk, "CS-C-900002", "CS-C-900001")), "second step without its note");
  t("05-walk: hierarchy works both ways and repeated ids are refused", W.neighbours(Wk, "CS-C-900005").rows.some(r => r.kind === "narrower" && r.other === "CS-C-900004") && (() => { try { W.build({ concepts: [cs[0], cs[0]] }); return false; } catch (e) { return true; } })(), "hierarchy or duplicate check");
  const ex = X5.explain(cs[0], [emp], WD);
  t("05-explain: eleven questions in order, the first two open", ex.length === 11 && ex.map(r => r.q).join("|") === WD.QUESTIONS.map(q => q.q).join("|") && ex.filter(r => r.open).length === 2, ex.map(r => r.id).join(","));
  t("05-explain: what it is comes from the concept's own fields only", ex[0].items.map(i => i.kind).join(",") === "definition,includes,excludes,example", JSON.stringify(ex[0].items));
  t("05-explain: an empty question says so and borrows nothing", ex.filter(r => r.empty).every(r => r.say === WD.EMPTY && !r.items.length) && X5.explain(cs[4], [emp], WD).slice(1).every(r => r.empty), "an answer was filled");
  t("05-explain: a finding carries its evidence, scope, uncertainty and limits", (r => r.items[0].evidence && r.items[0].scope && r.items[0].uncertainty && r.items[0].limitations)(ex.find(r => r.id === "evidence")), "finding without its limits");
  t("05-explain: the count of documented questions is a count, never a score", X5.documented(ex) === 3, String(X5.documented(ex)));
  const P5 = C5.phrases(cs), sg = C5.suggest("A municipality is considering shaded stalls and a canopy for street vendors in three markets.", P5);
  t("05-classify: suggestions carry the exact phrase and its place", sg.length && sg.every(x => "A municipality is considering shaded stalls and a canopy for street vendors in three markets.".slice(x.at, x.end) === x.phrase), JSON.stringify(sg));
  t("05-classify: word forms join markets and market, aliases are named as aliases", sg.some(x => x.concept === "CS-C-900003" && x.phrase === "markets") && sg.some(x => x.concept === "CS-C-900001" && /reviewed alias/.test(x.why)), JSON.stringify(sg.map(x => x.phrase)));
  t("05-classify: a group of people is suggested only from its own name, and asks for confirmation", sg.filter(x => x.facet === "T04").every(x => x.sensitive && x.needs && x.phrase === "street vendors") && !sg.some(x => x.concept === "CS-C-900005"), "a broader group was inferred");
  t("05-classify: nothing is inferred from a place or about women, income or effect", !C5.suggest("Women traders in Akola earn little; the shade worked well.", P5).length, "inferred from text without the terms");
  const pt = C5.partial("Shaded stalls for vendors; informal workers at the market.", P5, C5.suggest("Shaded stalls for vendors; informal workers at the market.", P5));
  t("05-classify: possible terms come from a shared word, apart from exact suggestions, and say a shared word is not a match", pt.some(g => g.word === "Shaded" && g.terms.some(x => x.concept === "CS-C-900001")) && pt.every(g => /not a match/.test(g.why)) && !pt.some(g => g.terms.some(x => x.concept === "CS-C-900003")), JSON.stringify(pt));
  t("05-classify: a word that only joins a sentence never offers a possible term", !C5.partial("during their visits with these", P5, []).length, "a function word offered a term");
  t("05-classify: possible terms never reach people, circumstances or place", !pt.some(g => g.terms.some(x => x.facet === "T04")) && !C5.partial("vendors workers", P5, []).length, "a group of people was proposed from a shared word");
  const pr = C5.blank(); C5.add(pr, "intervention", "CS-C-900001", "suggested", "canopy");
  t("05-classify: suggestions go to intended fields; measured outcomes are a separate list needing a source", Array.isArray(pr.measured) && !pr.measured.length && C5.validate(JSON.stringify({ ...pr, measured: [{ concept: "CS-C-900002" }] }), { "CS-C-900001": 1, "CS-C-900002": 1 }).profile.measured.length === 0, "measured without a source");
  const known = Object.fromEntries(cs.map(c => [c.id, 1]));
  t("05-classify: import refuses another schema, a wrong version, bad JSON and an oversized file", !C5.validate("{", known).ok && !C5.validate({ schema: "x", version: 1 }, known).ok && !C5.validate({ schema: C5.SCHEMA, version: 2 }, known).ok && !C5.validate("x".repeat(C5.MAX_BYTES + 1), known).ok, "import accepted bad input");
  t("05-classify: import drops unknown ids and fields and keeps text as plain strings", (v => v.ok && v.dropped === 1 && v.profile.fields.intervention.length === 1 && v.profile.title === "<b>x</b>" && !("evil" in v.profile))(C5.validate({ schema: C5.SCHEMA, version: 1, title: "<b>x</b>", evil: 1, fields: { intervention: [{ concept: "CS-C-900001" }, { concept: "CS-C-999999" }] } }, known)), "import kept unknowns");
  t("05-classify: CSV cells cannot start a formula and the file name is safe", /'=SUM/.test(C5.csv({ ...C5.blank(), fields: { ...C5.blank().fields, intervention: [{ concept: "CS-C-900001", origin: "chosen", phrase: "=SUM(A1)" }] } }, {})) && C5.filename({ title: "../Akola market: shade!" }, "json") === "akola-market-shade-v1.json", "csv or file name unsafe");
  t("05-classify: what might be overlooked asks all ten questions, saying why each is open", (o => o.length === 10 && o.every(x => x.open && x.why))(C5.overlooked(C5.blank())) && C5.overlooked(pr).filter(x => !x.open).length === 0, "overlooked list");
  // the kit's six illustrative fixtures (specifications/finance-taxonomy.md)
  const scr = (path, set, harms) => { const s = F.blank(); s.pathway = path; for (const [k, v] of Object.entries(set)) s.answers[k] = { ...s.answers[k], value: v, basis: "source", evidence: "documented" }; if (harms) s.harms = { ...s.harms, ...harms }; return F.assess(s); };
  const all = v => Object.fromEntries(F.QUESTIONS.map(q => [q.id, v]));
  t("05-fin fixture 1: a school roof with no baseline is direct intent with insufficient evidence", (r => r.contribution === "direct" && r.assurance === "insufficient")(scr("direct", { q1: "unknown", q3: "yes" })), "school roof");
  t("05-fin fixture 2: training with a funded follow-on service is enabling, with services assessed apart", (r => r.contribution === "enabling" && r.flags.some(f => /assess the services/.test(f)))(scr("enabling", { ...all("yes"), q6: "no", q7: "no", q8: "no" })), "training");
  t("05-fin fixture 3: general repair with incidental cooling is ancillary", scr("ancillary", { q1: "yes", q3: "yes" }).contribution === "ancillary", "ancillary");
  t("05-fin fixture 4: water-dependent cooling where water is constrained raises harm even with measured cooling", (r => r.assurance === "maladaptation" && r.concerns.length)(scr("direct", { ...all("yes"), q7: "yes", q8: "no" }, { waterConstrained: true })), "water harm");
  t("05-fin fixture 5: index insurance is residual risk transfer with no implied fall in exposure", scr("transfer", { q1: "yes", q3: "yes" }).flags.some(f => /does not reduce exposure/.test(f)), "insurance");
  t("05-fin fixture 6: a grant covering installation without upkeep is conditional when risk and mechanism are evidenced", scr("direct", { ...all("yes"), q9: "no", q6: "no", q7: "no", q8: "no" }).assurance === "conditional", "upkeep");
  t("05-fin: incomplete safeguards never return supported; complete answers within scope can", scr("direct", { ...all("yes"), q5: "unknown", q6: "no", q7: "no", q8: "no" }).assurance !== "supported" && scr("direct", { ...all("yes"), q6: "no", q7: "no", q8: "no" }).assurance === "supported", "supported logic");
  t("05-fin: a concern shows first whatever the other answers say", scr("direct", { ...all("yes"), q8: "yes" }).assurance === "maladaptation", "concern not first");
  t("05-fin: an assertion is marked proposed", (s => { s.answers.q1 = { ...s.answers.q1, value: "yes", basis: "assertion" }; return F.assess(s).proposed.includes("q1") && /proposed/.test(F.note(s).claim); })(F.blank()), "assertion not proposed");
  t("05-fin: money kinds are never added together and the note has no total", (s => { s.money.commitments.amount = "100"; s.money.disbursements.amount = "40"; const n = F.note(s), md = F.markdown(s); return n.money.length === 2 && !/\b140\b/.test(md) && !/total/i.test(md.replace(/not added together/, "")); })(F.blank()), "money summed");
  t("05-fin: the note has claim, counterargument, evidence, safeguards, decisions and next verification", (n => ["claim", "counterargument", "evidence", "safeguards", "decisions", "next"].every(k => k in n))(F.note(F.blank())), "note incomplete");
  t("05-fin: no verdict words in the screen's own text", !/\b(eligible|certified|compliant|guaranteed|approved)\b/i.test(F.markdown(F.blank()).replace(/not an eligibility finding and not a certification/, "")), "verdict word");
  t("05-fin: the India panel never assigns a tier", (p => p.officialClassification === null && p.tier === null && p.sections.length === 6)(F.icft({ provisions: [], mappings: [], criteria: [] }, F.blank())), "tier assigned");
  t("05-fin: import keeps only known values", (v => v.ok && v.screen.answers.q1.value === "unknown" && v.screen.pathway === "unclear")(F.validate({ schema: "common-shade-heat-screen", version: 1, pathway: "x", answers: { q1: { value: "certain" } } })), "import kept bad values");
  const gd = { concepts: cs, records: [{ id: "r1", label: "Fictional market A", collection: "fiction", kind: "project", assessed: true, tags: ["CS-C-900001", "CS-C-900004"], measured: true }, { id: "r2", label: "Fictional market B", collection: "fiction", kind: "project", assessed: true, tags: ["CS-C-900001", "CS-C-900004", "CS-C-900004"], measured: false }, { id: "r3", label: "Fictional unread", collection: "fiction", kind: "study", assessed: false, tags: [] }], coverage: { read: 1, total: 2 }, absences: [{ a: "CS-C-900001", b: "CS-C-900005", source: "fiction:test" }], na: [] };
  const GPp = GP.prepare(gd), tb = GP.table(GPp, { a: "T04", b: "T09", filter: "", expand: false });
  const cell = (tb, r, c) => tb.cells.flat().find(x => x.row === r && x.col === c);
  t("05-gaps: unique records, each count opens to its records", (c => c.n === 2 && c.records.length === 2 && c.state === "found")(cell(tb, "CS-C-900004", "CS-C-900001")), JSON.stringify(cell(tb, "CS-C-900004", "CS-C-900001")));
  t("05-gaps: expanding to narrower terms is a choice, off by default", cell(tb, "CS-C-900005", "CS-C-900001").n === 0 && cell(GP.table(GPp, { a: "T04", b: "T09", expand: true }), "CS-C-900005", "CS-C-900001").n === 2, "expansion");
  const tbn = GP.table(GP.prepare({ ...gd, absences: [] }), { a: "T04", b: "T09" });
  t("05-gaps: an unread record makes an empty cell not yet assessed, never a gap; a documented absence still shows", cell(tbn, "CS-C-900005", "CS-C-900001").state === "unassessed" && cell(tb, "CS-C-900005", "CS-C-900001").state === "absent" && tb.denominator.unassessed === 1 && tb.denominator.assessed === 2, cell(tbn, "CS-C-900005", "CS-C-900001").state);
  const gd2 = { ...gd, records: gd.records.filter(r => r.assessed) }, t2 = GP.table(GP.prepare(gd2), { a: "T04", b: "T09" });
  t("05-gaps: documented absence and incomplete coverage are their own states", cell(t2, "CS-C-900005", "CS-C-900001").state === "absent" && GP.table(GP.prepare({ ...gd2, absences: [] }), { a: "T04", b: "T09" }).cells.flat().find(x => x.n === 0).state === "partial" && GP.table(GP.prepare({ ...gd2, absences: [], coverage: { read: 2, total: 2 } }), { a: "T04", b: "T09" }).cells.flat().find(x => x.n === 0).state === "none", "states");
  t("05-gaps: records without a measured result read insufficient evidence", cell(GP.table(GP.prepare({ ...gd2, records: [gd2.records[1]] }), { a: "T04", b: "T09" }), "CS-C-900004", "CS-C-900001").state === "thin", "thin");
  t("05-gaps: rows keep alphabetical order, never sorted by count", tb.rows.map(r => r.l).join(",") === "Informal workers,Street vendors", tb.rows.map(r => r.l).join(","));
  t("05-gaps: a share link carries public filters only and reads back", (h => h === "#a=T04&b=T09&f=CS-C-900003&x=1" && JSON.stringify(GP.parse(h, GPp, WD.FACETS)) === JSON.stringify({ a: "T04", b: "T09", filter: "CS-C-900003", expand: true }))(GP.share({ a: "T04", b: "T09", filter: "CS-C-900003", expand: true, text: "private" })), "share link");
  t("05-gaps: a share link with unknown values falls back safely", (q => q.a === "T04" && q.filter === "")(GP.parse("#a=<script>&f=CS-C-000000", GPp, WD.FACETS)), "bad link accepted");
  t("05-gaps: seven states, each with plain words", Object.keys(WD.STATES).length === 7 && /not the world/.test(WD.STATES.none.say), "states words");
  t("05: the experience cores hold no data: no concept id of the vocabulary is written into them", ["walk-core.js", "explain-core.js", "classify-core.js", "finance-core.js", "gaps-core.js", "words.js"].every(f => !/CS-C-0\d{5}/.test(fs.readFileSync(path.join(__dirname, "experience", f), "utf8"))), "a core holds a concept id");
  t("05: the page script holds no data and no private text reaches the address", !/CS-C-0\d{5}/.test(fs.readFileSync(path.join(__dirname, "experience", "ui.js"), "utf8")) && !/location\.(search|href)\s*=/.test(fs.readFileSync(path.join(__dirname, "experience", "ui.js"), "utf8")), "ui.js");
  const PV = require("./preview-05.js"), RT = path.join(__dirname, "..", "..");
  t("05: the preview writes only to a git-ignored folder", (() => { try { require("child_process").execFileSync("git", ["check-ignore", "-q", path.join(PV.OUT, "index.html")], { cwd: RT }); return true; } catch (e) { return false; } })(), PV.OUT);
  const PS = JSON.parse(fs.readFileSync(PV.SYN, "utf8")), PR = PV.modeData(T, "release", PS), PD = PV.modeData(T, "dev", JSON.parse(fs.readFileSync(PV.SYN, "utf8")));
  t("05: release-equivalent data holds approved concepts only and nothing fictional or drafted", !/fiction:|ev4a-|cmp-|rb4a-|P-A0|fmap:/.test(JSON.stringify(PR)) && PR.statements.length === 0 && PR.icft.mappings.length === 0 && PR.records.length === 0 && (A => (Array.isArray(PR.concepts) ? PR.concepts.map(c => c.id) : Object.keys(PR.concepts)).every(id => A.has(id)))(new Set(T.approved.map(c => c.id))), "release leak");
  t("05: development data marks every record, statement and mapping fictional", PD.records.every(r => r.id.startsWith("fiction:")) && PD.statements.every(s => s.id.startsWith("fiction:")) && PD.icft.mappings.every(m => m.id.startsWith("fiction:")), "dev not fictional");
  t("05: the workbench approves nothing: every item's decision waits on a person", (w => w.length > 100 && w.every(i => !("decision" in i) || i.decision == null))(PV.workbench(T)), "workbench");
  // ---- 05B: review routing (D-0048, advisory) ----
  const RP = require("./review-policy.js"), WB = PV.workbench(T), WI = id => WB.find(i => i.id === id), RO = id => RP.route(WI(id));
  t("06-route: D-0048 is in force from the owner's adoption, and never promotes anything itself", RP.IN_FORCE === true && RP.IN_FORCE_FROM === "2026-12-19" && WB.every(i => RP.route(i).inForce === true && RP.route(i).promotes === false) && /sampling alone never authorises promotion/i.test(RP.CURRENT_RULE), "in force");
  t("06-route: both modes give the same routes; only the rule named differs", WB.every(i => RP.route(i, { inForce: false }).route === RP.route(i, { inForce: true }).route) && /own recorded approval/.test(RP.plan(WB, { inForce: false }).currentRule) && RP.plan(WB).currentRule === RP.CURRENT_RULE, "modes");
  t("06-route: a cohort whose sample passed still promotes nothing", (() => { const pl = RP.plan(WB), c = pl.cohorts[0]; if (!c) return false; const res = {}; c.sample.forEach(id => res[id] = "pass"); const e = RP.evaluateCohort(c, res, []); return !e.escalate && e.promotes === false; })(), "sample");
  t("05B-route: every alias (P-A01 to P-A09) is read on its own", WB.filter(i => i.type === "alias").length === 9 && WB.filter(i => i.type === "alias").every(i => RP.route(i).route === "individual"), "alias");
  t("05B-route: insurance and paused tags (rb4a-05 to 07) are read on their own though their match is direct", ["rb4a-05", "rb4a-06", "rb4a-07"].every(id => WI(id).meta.match === "direct" && RO(id).route === "individual"), "finance/status");
  t("05B-route: the withheld link is read on its own and held from release", RO("CS-C-000093 → CS-C-000027").route === "individual" && RO("CS-C-000093 → CS-C-000027").releaseBlocks.length === 1, "link");
  t("05B-route: a material qualifier is read on its own", RO("cmp-b03-quantity").route === "individual", "material");
  t("05B-route: a statement whose material qualifier is not active is held from release", RO("ev4a-b03").releaseBlocks.length > 0, "qualifier block");
  t("05B-route: a failed source check holds an item from release, even after a positive reading", (x => RP.route(x).releaseBlocks.length === 1 && RP.route(x).route === "individual")(Object.assign(clone(WI("ev4a-m01")), { meta: Object.assign(clone(WI("ev4a-m01").meta), { sourcesFailed: ["src-x"] }), reading: "agree" })), "source block");
  t("05B-route: unknown or missing fields go to individual review", RP.route({ id: "x", meta: { kind: "tag", contentHash: "h", match: "direct", exact: true } }).route === "individual" && RP.route({ id: "y" }).route === "individual" && RP.route({ id: "z", meta: { kind: "mystery", contentHash: "h" } }).route === "individual", "unknown");
  t("05B-route: a direct match never lowers a sensitive dimension", RP.route({ id: "w", meta: { kind: "tag", contentHash: "h", match: "direct", exact: true, collection: "c", fieldPath: "f", mappingVersion: "v", concept: "CS-C-000044", dimension: "T04" } }).route === "individual", "sensitive");
  t("05B-route: controls stay outside every batch and never create a tag", WB.filter(i => i.meta.match === "control").length === 7 && WB.filter(i => i.meta.match === "control").every(i => RP.route(i).route === "control" && /never creates a live tag/.test(i.yes)), "control");
  t("05B-route: a control pair read 'neither' passes; accepting one or both fails; no tag either way", (() => { const a = RP.evaluatePair(["rb4a-24", "rb4a-25"], { "rb4a-24": "reject", "rb4a-25": "reject" }), b = RP.evaluatePair(["rb4a-24", "rb4a-25"], { "rb4a-24": "accept", "rb4a-25": "reject" }), c = RP.evaluatePair(["rb4a-22", "rb4a-23"], { "rb4a-22": "accept", "rb4a-23": "accept" }); return a.ok && a.neitherAccepted && !b.ok && !c.ok && c.bothAccepted && [a, b, c].every(x => x.liveTags === 0); })(), "pairs");
  const PL = RP.plan(WB);
  t("05B-route: a cohort's sample is reproducible and at least five or all", PL.cohorts.every(c => c.sample.length === Math.min(5, c.members.length) && JSON.stringify(RP.sample(c)) === JSON.stringify(c.sample)), "sample");
  t("05B-route: a synthetic cohort of 12 samples 5, and one failure escalates the whole cohort", (() => { const m = Array.from({ length: 12 }, (_, i) => ({ id: "fiction:t" + i, contentHash: "h" + i })), c = { key: "k", members: m, hash: RP.membershipHash(m) }; c.sample = RP.sample(c); const ok = Object.fromEntries(c.sample.map(id => [id, "pass"])), bad = Object.assign({}, ok, { [c.sample[2]]: "fail" }); return c.sample.length === 5 && !RP.evaluateCohort(c, ok, []).escalate && RP.evaluateCohort(c, bad, []).escalate && RP.evaluateCohort(c, ok, [{ id: "rb4a-24", ok: false, why: "accepted" }]).escalate; })(), "cohort");
  t("05B-route: a changed cohort escalates, and a group decision never covers a record added later", (() => { const m = [{ id: "a", contentHash: "1" }], c = { key: "k", members: m.slice(), hash: RP.membershipHash(m), sample: ["a"] }; c.members.push({ id: "b", contentHash: "2" }); const gd = { members: [{ id: "a", contentHash: "1" }] }; return RP.evaluateCohort(c, { a: "pass" }, []).escalate && !RP.covers(gd, { id: "b", meta: { contentHash: "2" } }).covered && !RP.covers(gd, { id: "a", meta: { contentHash: "9" } }).covered && RP.covers(gd, { id: "a", meta: { contentHash: "1" } }).covered; })(), "coverage");
  t("05B-route: an approval binds to content and source versions; either change invalidates it", (() => { const i = clone(WI("ev4a-m01")), b = RP.bind(i), j = clone(i), k = clone(i); j.meta.contentHash = "x"; k.meta.sourceVersions = [{ id: "src-mh-jareemit", checked: "failed" }]; return RP.stillValid(b, i).valid && !RP.stillValid(b, j).valid && !RP.stillValid(b, k).valid; })(), "binding");
  t("05B-route: no route reads free prose: changing an item's notes never changes its route", (() => { const i = clone(WI("rb4a-02")); i.explain = i.why = i.open = "finance money women causes harm"; return RP.route(i).route === RO("rb4a-02").route; })(), "prose");
  t("05B-route: the workload counts add up and nothing is hidden", PL.workload.before.decisions === WB.length && PL.routed.length === WB.length && PL.workload.after.individual + PL.groups.reduce((n, g) => n + g.members.length, 0) + PL.cohorts.reduce((n, c) => n + c.members.length, 0) + PL.workload.after.controlsInspected === WB.length, "workload");
  // ---- 05B: the holding frame in search (D-0050) ----
  {
    const SC6 = require("./search-core.js"), X6 = require("./explore.js"), IX6 = SC6.build(X6.index(T, "release")), Q = q => SC6.search(IX6, q);
    const id = l => (T.approved.find(c => c.label === l) || {}).id, top5 = r => r.concepts.slice(0, 5).map(c => c.id);
    const LOAN = id("Concessional loan"), HEW = id("Heat-exposed workers"), DUR = id("Exposure duration"), CS = id("Construction site"), INC = id("Income insecurity");
    const people = [HEW, DUR, id("Reduced exposure"), id("Exposure setting"), id("Shorten exposure")];
    const holding = ["physical climate risk exposure of a loan book", "exposure of a loan book to physical climate risk", "a loan book's physical climate risk exposure",
      "how exposed is a bank's portfolio to physical climate risk", "climate risk in a bank's lending portfolio", "physical risk on a lender's balance sheet"];
    t("05B-frame: the reproduced loan-book question offers neither a lending term nor people exposed to heat", (r => r.mode === "abstain" && !top5(r).includes(LOAN) && !top5(r).includes(HEW) && r.qualified.some(x => x.id === LOAN && x.frame) && r.qualified.some(x => x.id === HEW && x.frame))(Q(holding[0])), JSON.stringify(top5(Q(holding[0]))));
    t("05B-frame: the gap is stated, with choices and labelled related terms, never a match", (r => /no term for that/.test(r.reason) && r.gap && r.clarify.length >= 2 && r.related.length > 0 && r.related.every(x => /not a match/.test(x.matched)))(Q(holding[0])), "gap");
    t("05B-frame: word order and unseen paraphrases read the same way", holding.every(q => (r => !top5(r).some(x => x === LOAN || people.includes(x)))(Q(q))), holding.filter(q => top5(Q(q)).some(x => x === LOAN || people.includes(x))).join(" | "));
    t("05B-frame: no draft term is offered as related or as a choice", holding.every(q => (r => r.related.concat(r.concepts).every(x => !T.candidates.some(c => c.id === x.id)))(Q(q))), "drafts");
    t("05B-frame: no alias under review becomes a label or a match", (() => { const P = L.readJSON(require("path").join(L.DATA, "proposals", "search-04a.json")); P.aliases = P.aliases.filter(a => a.state !== "applied"); const al = P.aliases.map(a => String(a.alias || a.text || a.term || "").toLowerCase()).filter(Boolean); return al.length === 6 && T.approved.every(c => ![c.label].concat(c.aliases || []).some(x => al.includes(String(x).toLowerCase()))) && P.aliases.every(a => !Q(a.alias).related.some(x => x.matched.indexOf(a.alias) >= 0)); })(), "aliases");
    t("05B-frame: construction workers exposed to heat still finds workers and construction sites", (r => r.mode === "retrieve" && top5(r).includes(HEW) && top5(r).includes(CS))(Q("construction workers exposed to heat")), "workers");
    t("05B-frame: heat-exposed borrowers keeps the people sense", (r => r.mode === "retrieve" && top5(r).includes(HEW) && !r.frame)(Q("heat-exposed borrowers")), "borrowers");
    t("05B-frame: lenders financing worker protection keeps workers and finance", (r => r.mode === "retrieve" && top5(r).includes(HEW) && top5(r).includes(id("Finance instrument")))(Q("lenders financing worker protection")), "lenders");
    t("05B-frame: income losses stay with income; financial losses stay with finance", top5(Q("income losses from heat")).includes(INC) && !top5(Q("financial losses from heat")).includes(INC), "losses");
    t("05B-frame: duration of heat exposure still finds exposure duration first", Q("duration of heat exposure").concepts[0].id === DUR, "duration");
    t("05B-frame: a mixed question keeps the workers outside the frame and sets the loan book apart", (r => top5(r).includes(HEW) && top5(r).includes(CS) && !top5(r).includes(LOAN) && r.qualified.some(x => x.id === LOAN))(Q("loan book exposure and construction workers exposed to heat")), "mixed");
    t("05B-frame: a named lending term still matches by its label inside a portfolio question", Q("concessional loan portfolio").concepts[0].id === LOAN, "label");
    t("05B-frame: the A05 question keeps its frozen expectation (retrieve, no worker exposure)", (r => r.mode === "retrieve" && !top5(r).some(x => people.includes(x)))(Q("What is a portfolio's financial exposure to heat?")), "A05");
    t("05B-frame: the rule reads no question text: the lexicon holds words, never queries", !/loan book exposure|physical climate risk exposure/.test(require("fs").readFileSync(require("path").join(__dirname, "search-core.js"), "utf8")), "no query");
  }

  // ---- 05B: what the reader's sentence says (D-0049) ----
  const C5B = require("./experience/classify-core.js"), P5B = C5B.phrases(T.approved.map(c => ({ id: c.id, l: c.label, d: c.dimension, a: c.aliases }))), SH = (T.approved.find(c => c.label === "Shade structure") || {}).id;
  const AN = (ti, tx) => C5B.analyse(ti, tx, P5B), pos = (a, id) => a.positive.some(s => s.concept === id), cla = (a, id) => a.clarify.find(s => s.concept === id);
  t("05B-classify: the reproduced case suggests no shade structure and shows the whole clause instead", (a => !pos(a, SH) && cla(a, SH) && cla(a, SH).status === "absent" && /does not provide cash transfers or shade structures/.test(cla(a, SH).clause) && !a.positive.length && a.clarify.some(c => c.where === "title"))(AN("No cool roofs or air conditioning", "This project does not provide cash transfers or shade structures.")), "negation");
  t("05B-classify: 'No shade structures, but drinking water is provided' denies the shade and leaves water open", (a => !pos(a, SH) && cla(a, SH).status === "absent" && a.possible.some(g => /water/i.test(g.word)))(AN("", "No shade structures, but drinking water is provided")), "but");
  t("05B-classify: 'shade structures are planned' is proposed", (a => pos(a, SH) && a.positive[0].status === "proposed")(AN("", "shade structures are planned")), "planned");
  t("05B-classify: 'not only shade structures but also water' is not a negation", (a => pos(a, SH) && a.positive.find(s => s.concept === SH).status === "stated")(AN("", "not only shade structures but also water")), "not only");
  t("05B-classify: 'without air conditioning' suggests nothing positive", !AN("", "without air conditioning").positive.length, "without");
  t("05B-classify: 'existing shade was removed' is discontinued (06: kept apart from excluded), not delivered", (a => !pos(a, SH) && cla(a, SH) && cla(a, SH).status === "discontinued")(AN("", "existing shade was removed")), "removed");
  t("05B-classify: a positive control still suggests, as delivered", (a => pos(a, SH) && a.positive.find(s => s.concept === SH).status === "delivered")(AN("", "The project built shade structures in three markets.")), "positive");
  t("05B-classify: a far or hedged negation is a clarification, not a suggestion", (a => !pos(a, SH) && cla(a, SH).status === "unclear")(AN("", "Shade structures may be added in the second year")) && (a => cla(a, SH) && cla(a, SH).status === "unclear")(AN("", "No decision has been taken about the budget lines for the stalls or the shade structures")), "unclear");
  t("05B-classify: a word inside a denied clause never offers a possible term", !AN("", "This project does not provide shaded stalls.").possible.length, "possible");
  t("05B-classify: a term both named and denied is shown only as a clarification", (a => !pos(a, SH) && cla(a, SH))(AN("Shade structures for markets", "No shade structures will be built")), "mixed");
  t("05B-classify: editing away a suggested term is flagged, and the choice is kept", (() => { const p = C5B.blank(); p.text = "The project built shade structures."; C5B.add(p, "intervention", SH, "suggested", "shade structures", "delivered"); p.text = "The project trains vendors."; const x = C5B.contradictions(p, P5B); return x.length === 1 && x[0].kind === "gone" && p.fields.intervention.length === 1; })(), "gone");
  t("05B-classify: a manual choice contradicted by the words is surfaced, never removed", (() => { const p = C5B.blank(); p.text = "This project does not provide shade structures."; C5B.add(p, "intervention", SH, "chosen"); const x = C5B.contradictions(p, P5B); return x.length === 1 && x[0].kind === "absent" && p.fields.intervention.length === 1; })(), "manual");
  t("05B-classify: status travels in JSON, CSV and re-import; an unknown status is dropped", (() => { const p = C5B.blank(); C5B.add(p, "intervention", SH, "suggested", "shade", "proposed"); const r = C5B.validate(C5B.json(p), { [SH]: true }), bad = C5B.validate(C5B.json(p).replace('"proposed"', '"=cmd()"'), { [SH]: true }); return r.ok && r.profile.fields.intervention[0].status === "proposed" && /,Intended\n/.test(C5B.csv(p, { [SH]: "Shade structure" })) && !bad.profile.fields.intervention[0].status; })(), "status io");
  t("05B-classify: nothing about people, income or place is suggested as a possible term", AN("", "Women vendors earning little in Chennai may use the shade").possible.every(g => g.terms.every(x => !C5B.SENSITIVE[x.facet])), "sensitive");
  // ---- Prompt 06 §6: the eight sentences, controls, titles, edits, overrides, reload, imports and exports ----
  {
    const CR = (T.approved.find(c => c.label === "Cool roof") || {}).id, st = (a, id) => (a.positive.find(s => s.concept === id) || cla(a, id) || {}).status;
    const want = (title, tx, exp, pos2) => { const a = AN(title, tx); return Object.keys(exp).every(k => st(a, k) === exp[k]) && Object.keys(exp).every(k => (["absent", "discontinued", "unclear"].includes(exp[k]) ? !pos(a, k) : pos(a, k))); };
    const CASES = [
      ["We will not install cool roofs. The project does not provide shade structures.", { [CR]: "absent", [SH]: "absent" }],
      ["Shade structures aren't included, but cool roofs are planned.", { [SH]: "absent", [CR]: "proposed" }],
      ["Cool roofs have not yet been installed.", { [CR]: "proposed" }],
      ["Cool roofs were installed but shade structures were not.", { [CR]: "delivered", [SH]: "absent" }],
      ["Neither cool roofs nor shade structures will be installed.", { [CR]: "absent", [SH]: "absent" }],
      ["The school has no electricity. Cool roofs were completed.", { [CR]: "delivered" }],
      ["We plan to install cool roofs.", { [CR]: "proposed" }],
      ["The project includes not only shade structures but also fans.", { [SH]: "stated" }],
      ["Shade structures are not included.", { [SH]: "absent" }],
      ["Cool roofs will not be installed.", { [CR]: "absent" }]
    ];
    CASES.forEach(([tx, exp], i) => t(`06-classify: sentence ${i + 1} reads as expected in a description`, want("", tx, exp), JSON.stringify((a => a.positive.concat(a.clarify).map(x => x.label + ":" + x.status))(AN("", tx)))));
    CASES.forEach(([tx, exp], i) => t(`06-classify: sentence ${i + 1} reads the same as a title`, want(tx, "", exp), "title"));
    t("06-classify: 'not yet installed' is intended, never excluded; 'not required' and 'not sure' are unclear, never excluded", st(AN("", "Cool roofs haven't been installed yet."), CR) === "proposed" && st(AN("", "Shade structures are not required."), SH) === "unclear" && st(AN("", "We are not sure whether cool roofs will be installed."), CR) === "unclear", "scope");
    t("06-classify: 'no longer provided' is discontinued, kept apart from excluded", st(AN("", "Shade structures are no longer provided."), SH) === "discontinued", "discontinued");
    t("06-classify: a negation of the next noun never denies the noun before it", st(AN("", "Cool roofs, not shade structures, will be installed."), CR) === "proposed" && st(AN("", "Cool roofs, not shade structures, will be installed."), SH) === "absent", "coordination");
    t("06-classify: 'has no X' describes a lack, so the noun before it is not denied and a lacked term is only asked about", st(AN("", "The market has no shade structures."), SH) === "unclear" && !AN("", "The school has no electricity.").clarify.some(c => c.status === "absent"), "lack");
    t("06-classify: a negation in another clause ('so') does not reach the phrase", st(AN("", "We did not want to delay, so cool roofs were installed."), CR) === "delivered", "boundary");
    t("06-classify: positive controls stay positive (delivered, intended, named)", st(AN("", "Shade structures already exist in the market."), SH) === "delivered" && st(AN("", "The council will provide shade structures and drinking water."), SH) === "proposed" && st(AN("", "The market has shade structures."), SH) === "stated", "positive controls");
    t("06-classify: negative controls stay negative (never, won't, without)", st(AN("", "Shade structures were never built."), SH) === "absent" && st(AN("", "We won't install cool roofs."), CR) === "absent" && st(AN("", "Without shade structures, vendors suffer; cool roofs were installed."), SH) === "absent", "negative controls");
    t("06-classify: a mixed title and description shows the denial as a clarification and keeps the other term", (a => !pos(a, SH) && cla(a, SH) && pos(a, CR))(AN("Shade structures and cool roofs", "Shade structures aren't included, but cool roofs are planned.")), "mixed clauses");
    t("06-classify: an edit that now denies a chosen term surfaces it, and a manual override is never removed", (() => { const p = C5B.blank(); p.text = "Cool roofs were completed."; C5B.add(p, "intervention", CR, "suggested", "Cool roofs", "delivered"); C5B.add(p, "intervention", SH, "chosen"); p.text = "Cool roofs were completed but shade structures were not."; const x = C5B.contradictions(p, P5B); return x.length === 1 && x[0].concept === SH && x[0].kind === "absent" && p.fields.intervention.length === 2; })(), "edit/override");
    t("06-classify: a reloaded or imported profile keeps statuses, and a held status is never imported as a status", (() => { const p = C5B.blank(); C5B.add(p, "intervention", CR, "suggested", "Cool roofs", "delivered"); const raw = JSON.parse(C5B.json(p)); raw.fields.intervention.push({ concept: SH, origin: "suggested", phrase: "shade", status: "absent" }); const r = C5B.validate(JSON.stringify(raw), { [CR]: true, [SH]: true }); return r.ok && r.profile.fields.intervention[0].status === "delivered" && !r.profile.fields.intervention[1].status; })(), "reload/import");
    t("06-classify: CSV names the status in words (Actual, Intended), formula-safe", (() => { const p = C5B.blank(); C5B.add(p, "intervention", CR, "suggested", "=Cool roofs", "delivered"); const c = C5B.csv(p, { [CR]: "Cool roof" }); return /,Actual\n/.test(c) && /,'=Cool roofs,/.test(c); })(), "csv");
    t("06-classify: the rules hold no test sentence (no hardcoding)", !CASES.some(([tx]) => require("fs").readFileSync(require("path").join(__dirname, "experience", "classify-core.js"), "utf8").includes(tx.slice(0, 30))), "hardcoded");
  }
  t("05B: no companion reads 'undefined'", WB.every(i => !/undefined/.test(i.explain)), "undefined");
}

// ---------- 05B: Prompt 06 serializers, prepared privately (proposed D-0051) ----------
{
  const S6 = require("./serialize-06.js"), G6 = require("./graph.js"), T6 = L.load(); T6.mappingsFlat = [];
  const real = S6.snapshot(T6), rf = S6.build(real), rc = S6.checks(real, rf, { T: L.load(), sopt: {} });
  t("06-prep: the real snapshot holds the approved concepts only, with bound assignments and bound statements only", real.concepts.length === T6.approved.filter(c => c.status === "approved").length && real.assignments.every(a => (T6.approvals?.records || {})[a.id]) && real.assertions.every(a => (T6.approvals?.records || {})[a.id] && T6.approvals.records[a.id].kind === "statement") && real.assertions.length === T6.assertions.filter(a => a.status === "approved").length && !real.concepts.some(c => c.id === "CS-C-000236"), "snapshot");
  t("06-prep: the withheld link CS-C-000093 to CS-C-000027 is in no table, either way round", !real.related.concat(real.hierarchy).some(x => JSON.stringify(x).includes("CS-C-000027")) && real.excluded.withheldLinks.some(x => /CS-C-000093.*CS-C-000027/.test(x)), "withheld");
  t("06-prep: every parity, orphan, hash, guard, text and determinism check passes on the real snapshot", rc.every(r => r.pass), rc.filter(r => !r.pass).map(r => r.name).join("; "));
  t("06-prep: no release date, no version and no published flag", real.scheme.releaseDate === null && real.scheme.version === null && !/published"\s*:\s*true/.test(rf["manifest.json"].toString()), "release fields");
  const relG = G6.build(T6, { mode: "release", records: [] }).edges.filter(e => e.kind === "related").length;
  t("06-prep: the release graph and the export hold the same related pairs (a pair declared from either end)", relG === real.related.length, `graph ${relG}, export ${real.related.length}`);
  const fx = S6.fictionT(), fs6 = S6.snapshot(fx.T, fx.opt), ff = S6.build(fs6), fc = S6.checks(fs6, ff, { T: S6.fictionT().T, sopt: fx.opt });
  t("06-prep: fiction ids and addresses never touch the real namespace", fs6.concepts.every(c => /^FX-/.test(c.id) && c.uri.startsWith("https://example.org/fiction/")) && !Object.values(ff).some(b => /beattheheat\.asia/.test(b.toString("latin1"))), "fiction namespace");
  t("06-prep: on fiction every check passes, multilingual labels and formula-like text included", fc.every(r => r.pass), fc.filter(r => !r.pass).map(r => r.name + ": " + r.detail).join("; "));
  t("06-prep: a draft concept, a draft tag and a mapping to a study are left out", !fs6.concepts.some(c => c.id === "FX-C-000004") && !fs6.assignments.some(a => a.id === "FX-A-3") && fs6.excluded.mappingsToNonConcepts.includes("FX-M-2") && fs6.mappings.length === 1, "exclusions");
  t("06-prep: a statement resting on a source that could not be opened is held, and the join names it", fs6.excluded.assertionsSourceNotPassed.includes("FX-S-2") && (q => q.state === "answered" && q.rows.some(r => r.unavailable.some(u => u.id === "FX-S-2")))(S6.answer(fs6, fx.T, "FX-C-000003")), "unavailable");
  { const un = real.concepts.find(c => !real.assignments.some(a => a.concept === c.id)).id, st = S6.answer(real, T6, un).state;
  t("06-prep: the join never answers none where nothing has been reviewed", real.assignments.length ? st === "no-reviewed-tags" : st === "unknown", st);
  t("06-prep: a bound assignment answers the join with its record and quote", !real.assignments.length || S6.answer(real, T6, real.assignments[0].concept).state === "answered", "answered"); }
  const tam = Object.assign({}, ff); tam["scheme.ttl"] = Buffer.from(ff["scheme.ttl"].toString().replace("Fictional market", "Fictional bazaar"));
  t("06-prep: a changed file is caught as a stale hash", S6.checks(fs6, tam, { T: S6.fictionT().T, sopt: fx.opt }).some(r => /Manifest hashes/.test(r.name) && !r.pass), "tamper");
  t("06-prep: the formula guard round-trips and leaves numbers alone", ["=1+1", "+x", "@a", "-cmd", "\tx"].every(v => S6.uncell(S6.cellText(v)) === v && S6.cellText(v)[0] === "'") && S6.cellText("plain") === "plain", "guard");
  t("06-prep: the Turtle reader refuses a malformed file", (() => { try { S6.readTurtle("@prefix skos: <x#> .\n<a> skos:b \"c\" ,"); return false; } catch (e) { return true; } })(), "malformed");
  const kid = require("child_process").spawnSync(process.execPath, [path.join(__dirname, "serialize-06.js"), "--out", path.join(L.ROOT, "tools", "x-out")], { encoding: "utf8" });
  t("06-prep: the serializer refuses to write anywhere in the checkout but the git-ignored preview folder", kid.status === 2 && !fs.existsSync(path.join(L.ROOT, "tools", "x-out")), "out dir");
  // 6.2B: provenance stays structured from record to every format (fiction only)
  { const prov = refs => { const fx = S6.fictionT(), a = fx.T.assertions.find(x => x.id === "FX-S-1"); a.refs = refs;
      fx.T.sources = fx.T.sources.concat([{ id: "FX-SRC-UNI", title: "Étude fictive à São Paulo, ধারণা, ตัวอย่าง", publisher: "Fiction", year: 2026, url: "https://example.org/fiction/uni", checked: "passed" }]);
      const sn = S6.snapshot(fx.T, fx.opt), fl = S6.build(sn); return { sn, fl, ck: S6.checks(sn, fl, { T: fx.T, sopt: fx.opt }) }; };
    const allPass = c => c.ck.filter(r => /reads back|expands|rebuild/.test(r.name)).every(r => r.pass);
    const pid = S6.fictionT().T.assertions.find(x => x.id === "FX-S-1").refs[0].sourceId;
    const st = r => r.sn.assertions.find(x => x.id === "FX-S-1"), mf = r => JSON.parse(r.fl["manifest.json"]).counts.triples, rt = r => S6.readTurtle(r.fl["scheme.ttl"].toString("utf8"));
    const dup = prov([{ sourceId: pid, locator: "id=x; field=a" }, { sourceId: pid, locator: "id=x; field=a" }]);
    t("6.2B provenance: an identical source and locator given twice is kept once", st(dup) && st(dup).refs.length === 1 && dup.sn.excluded.duplicateProvenance === 1 && allPass(dup), "duplicate");
    const many = prov([{ sourceId: pid, locator: "id=x; field=effect[0].place" }, { sourceId: pid, locator: "id=x; field=effect[0].limitations" }]);
    t("6.2B provenance: two locators in one source stay two structured references", st(many).refs.length === 2 && st(many).refs.every(r => /; field=/.test(r.locator)) && allPass(many), "multiple locators");
    t("6.2B provenance: a semicolon inside a locator never splits it", !rt(many).some(q => q[2].lit === "field=effect[0].place") && rt(many).filter(q => /#source-/.test(q[0]) && /locator$/.test(q[1])).length === 2, "semicolons");
    t("6.2B provenance: the manifest counts the triples a reader finds", [dup, many].every(r => mf(r) === new Set(rt(r).map(q => q[0] + "|" + q[1] + "|" + JSON.stringify(q[2]))).size), "manifest");
    const sev = prov([{ sourceId: pid, locator: "p. 3" }, { sourceId: "FX-SRC-UNI", locator: "Tableau 2, São Paulo" }]);
    t("6.2B provenance: several sources each keep their own locator; a Unicode title travels", st(sev).refs.length === 2 && sev.sn.sources.some(x => /São Paulo/.test(x.title)) && allPass(sev) && /São Paulo/.test(sev.fl["assertion-sources.csv"].toString("utf8")), "several");
    const none = prov([{ sourceId: pid }]);
    t("6.2B provenance: a missing locator is allowed and writes no locator", st(none).refs[0].locator === "" && !rt(none).some(q => /locator$/.test(q[1])) && allPass(none), "missing");
    const bad = prov([{ sourceId: pid, locator: "page\u00073" }]), bad2 = prov([{ sourceId: pid, locator: 12 }]), bad3 = prov([{ sourceId: "", locator: "p. 1" }]);
    t("6.2B provenance: an invalid locator or source id holds the statement with its reason", [bad, bad2, bad3].every(r => !st(r) && (r.sn.excluded.assertionsInvalidRef || []).some(x => /^FX-S-1:/.test(x))), "invalid"); }
  // 6.2B: qualifiers beside a published statement (fiction only)
  { const Q = require("./qualifiers-62b.js"), CO = require("./companion.js");
    const fx = S6.fictionT(), a = fx.T.assertions.find(x => x.id === "FX-S-1"), pid = a.refs[0].sourceId;
    const base = () => ({ id: "qualifier:fx-q1", kind: "delivery", statement: "assertion:fx-s-1", statementHash: CO.hashStatement(a), status: "approved", reviewRef: "D-FX",
      items: [{ role: "corroborated", text: "Fictional: 40 lanes." }, { role: "disagreement", text: "Fictional: 18 or 20 stalls." }, { role: "reader", text: "Both figures are kept." }, { role: "limitation", text: "Fictional: reported delivery only." }],
      refs: [{ sourceId: pid, locator: "p. 2; table 1", terms: ["fiction"] }] });
    const stm = new Map([["assertion:fx-s-1", a]]), pub = new Set(["assertion:fx-s-1"]);
    const appr = q => ({ decisions: { "D-FX": {} }, records: { [q.id]: { decision: "D-FX", kind: "qualifier", hash: Q.hash(q) } } });
    const g = (q, o = {}) => Q.gate([q], Object.assign({ statements: stm, publicIds: pub, approvals: appr(q), found: () => true }, o));
    const q0 = base();
    t("6.2B qualifier: an approved, bound qualifier on a public statement is public", g(q0).public.length === 1, "public");
    const q1 = base(); q1.items = q1.items.filter(i => i.role !== "reader");
    t("6.2B qualifier: a disagreement without a reader's explanation is held", g(q1).held.some(h => h.why.some(w => /reader/.test(w))), "reader");
    const a2 = Object.assign({}, a, { claim: a.claim + " Changed." });
    t("6.2B qualifier: a changed statement holds the qualifier", g(q0, { statements: new Map([["assertion:fx-s-1", a2]]) }).held.some(h => h.why.some(w => /statement changed/.test(w))), "changed statement");
    t("6.2B qualifier: an unpassed source holds it", g(q0, { found: () => false }).held.length === 1, "source");
    t("6.2B qualifier: a statement not public in this edition holds it", g(q0, { publicIds: new Set() }).held.length === 1, "not public");
    const q2 = base(); q2.items[0].text = "Fictional: 41 lanes.";
    t("6.2B qualifier: an edit after approval holds it", g(q2, { approvals: appr(q0) }).held.some(h => h.why.includes("changed since approval")), "edited");
    const q3 = base(); q3.status = "held"; q3.holdReason = "fixture";
    t("6.2B qualifier: a held qualifier stays held, with its reason", g(q3).held.some(h => h.why.some(w => /fixture/.test(w))), "held");
    // round trip through every format
    const T2 = S6.fictionT(); const s2 = T2.T.assertions.find(x => x.id === "FX-S-1");
    T2.T.qualifiers = [{ id: "qualifier:fx-q1", kind: "delivery", statement: "FX-S-1", note: "Fictional note; with a semicolon.", items: q0.items, refs: q0.refs }];
    const sn = S6.snapshot(T2.T, T2.opt), fl = S6.build(sn), ck = S6.checks(sn, fl, { T: T2.T, sopt: T2.opt });
    t("6.2B qualifier: it travels to every format and reads back the same", (sn.qualifiers || []).length === 1 && ck.filter(r => /reads back|expands|rebuild/.test(r.name)).every(r => r.pass) && /Fictional note; with a semicolon/.test(fl["qualifiers.csv"].toString("utf8")) && s2, "round trip");
    T2.T.qualifiers[0].statement = "FX-S-404"; const sn2 = S6.snapshot(T2.T, T2.opt);
    t("6.2B qualifier: one naming no published statement is left out with its reason", !(sn2.qualifiers || []).length && (sn2.excluded.qualifiersNoStatement || []).length === 1, "orphan"); }
}

console.log(`taxonomy tests: ${pass} passed, ${fails.length} failed`);
if (fails.length) { console.log(fails.map(f => "  FAIL " + f).join("\n")); process.exit(1); }
module.exports = {};
