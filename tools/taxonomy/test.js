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

console.log(`taxonomy tests: ${pass} passed, ${fails.length} failed`);
if (fails.length) { console.log(fails.map(f => "  FAIL " + f).join("\n")); process.exit(1); }
module.exports = {};
