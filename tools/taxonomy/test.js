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
t("every approved concept is hash-bound to D-0013", T.approved.every(c => T.approvals.concepts[c.id]?.hash === L.contentHash(c) && c.reviewRef === "D-0013"), "approval hash or reviewRef mismatch");
const pv = L.publicView(T), pvIds = new Set(pv.map(c => c.id));
t("public view holds approved concepts only, with no link to a draft", pv.length === T.approved.length && pv.every(c => [...c.broader, ...c.related].every(o => pvIds.has(o))), "a draft leaked into the public view");
t("no assignment, mapping or framework mapping is approved", [...T.assignments, ...T.mappings, ...T.assertions].every(x => x.status !== "approved") && T.fmaps.every(m => m.reviewerStatus !== "approved"), "an approval was filled in");

// 4. identity: URIs, slash convention, registry
t("concept URIs sit under the verified origin and root", T.registry.ids.every(x => x.uri === `${L.ORIGIN}/evidence/heat-taxonomy/concept/${x.id}/` && x.uri.endsWith("/")), "uri pattern");
t("registry next is above every id", T.registry.next > Math.max(...T.registry.ids.map(x => +x.id.slice(5))), "next");
t("ids keep their research allocation", T.registry.ids.every(x => R("research/2026-12/heat-taxonomy/ids.json").keys[x.key] === x.id), "an id moved");

// 5. kit interchange: every record converts to the kit contract and back without loss
const kitSchema = n => R("data/schema/taxonomy/kit/" + n + "-schema.json");
for (const [kind, list] of [["concept", [...T.approved, ...T.candidates]], ["mapping", T.mappings], ["assignment", T.assignments], ["relationship", T.assertions]]) {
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
for (const e of T.entities) t(`adapter round trip ${e.id}`, JSON.stringify(A.denormalise(e)) === JSON.stringify(A.normalise(e.collection, e.originalId).rec) && e.id === `${e.collection}:${e.originalId}`, "the original record or id changed");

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
t("integration is off and no site builder reads the taxonomy", mig.integration === false && !mig.readers.length, `readers: ${mig.readers.join(", ")}`);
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

console.log(`taxonomy tests: ${pass} passed, ${fails.length} failed`);
if (fails.length) { console.log(fails.map(f => "  FAIL " + f).join("\n")); process.exit(1); }
module.exports = {};
