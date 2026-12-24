#!/usr/bin/env node
"use strict";
// Evidence statements, proposed and published (Phase 6.4). Fails, saying what to fix, when:
//   - a proposal the rules refuse would pass: reversed ends, an invented end, the wrong type, a changed figure or unit,
//     deaths read into a study of visits, proof wording, a plan shown as done, a publisher shown as the payer, another
//     place offered as local, an excluded pair, a duplicate, a missing limit, a decision filled in by the proposal itself;
//   - a decision packet could be applied blank, stale, altered, under another packet's name or for a held item;
//   - a stopped run, a left-over lock or a second run would change the result;
//   - "What the evidence connects" shows anything but the published edition, or stays when a statement is withdrawn;
//   - the lookup of statements leaves out an end or the way back;
//   - a private proposal, or its working folder, is named in a served file.
// The proposals here are invented for the test and rest on injected passages; none is evidence. Needs no private folder.
const fs = require("fs"), path = require("path"), os = require("os"), { spawnSync } = require("child_process");
const ROOT = path.join(__dirname, ".."), P = require("./taxonomy/phase64-core.js"), B = require("./build-evidence-connects.js");
const fails = [], ok = (c, m) => { if (!c) fails.push(m); return c; };
let n = 0;

// ---- 1. the rules ----
const TEXT = { "p63-ev-us": "An invented passage. Over 2,817 counties, alerts were linked with 3.4% fewer visits. The Test Fund paid for the pilot. The council will take responsibility for the maintenance. The council installed the benches in 2020." };
const X = { passage: id => TEXT[id] || "", found: () => true, all: [], published: [] };
const good = { id: "c64-test", state: "candidate", decision: null, subject: "CS-C-000122", predicate: "studiedIn", object: "study:p63-ev-us", claim: "Heat alerts were studied against clinic visits in 2,817 counties.", scope: "Test counties", period: "2020", geography: "Test place", design: "Invented", population: "Adults", measure: "Clinic visits", evidenceKind: "association", certainty: "documented", limitation: "An invented record used only to test the rules.", refs: [{ sourceId: "p63-ev-us", locator: "abstract", terms: ["x"] }], estimate: { value: "3.4", unit: "%", quote: "3.4% fewer visits" }, transfer: "elsewhere" };
const proj = "city_ecosystem_activities:hyderabad/hyd-pilot";
const role = o => Object.assign({}, good, { estimate: null, claim: "Invented delivery record.", evidenceKind: "implementation record", subject: "organisations:ghmc", predicate: "implements", object: proj, roleQuote: "The council installed the benches in 2020" }, o);
const refuse = (o, re, what, x) => { n++; const r = P.check(Object.assign({}, good, o), Object.assign({}, X, x)); ok(r.some(y => re.test(y)), `rules: ${what} was not refused (${r.join("; ") || "no reason given"})`); };
{ const r = P.check(good, X); ok(!r.length, "rules: a sound proposal was refused: " + r.join("; ")); const q = P.check(role({}), X); ok(!q.length, "rules: a sound delivery proposal was refused: " + q.join("; ")); }
refuse({ subject: good.object, object: good.subject }, /./, "reversed ends");
refuse({ subject: "CS-C-000999" }, /not an approved term/, "a term that does not exist");
refuse({ object: "study:no-such-study" }, /not an approved term/, "a study that was never staged");
refuse({ object: "organisations:ghmc" }, /./, "an organisation offered as a study");
refuse({ subject: "CS-C-000136" }, /./, "a timing term offered as a measure");
refuse({ predicate: "relatedTo" }, /./, "an untyped relationship");
refuse({ claim: "Heat alerts were studied against clinic visits in 3,817 counties." }, /3,817/, "a changed figure");
refuse({ estimate: { value: "3.4", unit: "°C", quote: "3.4% fewer visits" } }, /unit/, "a changed unit");
refuse({ estimate: { value: "4.3", unit: "%", quote: "4.3% fewer visits" } }, /not in the source/, "a changed estimate");
refuse({ period: "1987" }, /1987/, "a wrong year");
refuse({ claim: "Heat alerts were studied and deaths fell." }, /deaths/, "deaths read into a study of visits");
refuse({ claim: "Heat alerts prevent illness." }, /proof/, "proof wording");
refuse({ limitation: "" }, /limitation/, "a missing limit");
refuse({ local: true }, /local/, "another place offered as local");
refuse({ decision: "D-0099" }, /no decision/, "a proposal that approves itself");
refuse({ state: "approved" }, /no decision/, "a proposal marked approved");
refuse({ evidenceKind: "simulation" }, /modelled/, "a model not named as one");
refuse({ subject: "CS-C-000093", object: "CS-C-000027" }, /stays excluded/, "the excluded pair");
refuse({ subject: "CS-C-000122", predicate: "reducesExposureTo", object: "CS-C-000001" }, /not a lower exposure/, "a warning read as lower exposure");
refuse({ subject: "CS-C-000200", predicate: "observedIn", object: proj }, /disagree/, "avoided deaths read as an observed outcome");
refuse({ subject: "CS-C-000002", predicate: "contributesTo", object: "CS-C-000072" }, /one cause of/, "an association read as a cause");
refuse({ conflicts: ["c64-missing"] }, /not a candidate/, "a disagreement with nothing");
refuse({}, /same link/, "the same link twice", { all: [Object.assign({}, good, { id: "c64-other" })] });
refuse({}, /published edition/, "a link already published", { published: [good] });
refuse({}, /second address/, "one study under two addresses", { all: [Object.assign({}, good, { id: "c64-other", object: "study:p63-ev-germany" })], studyKey: () => "one" });
refuse({}, /did not find/, "words the source check did not find", { found: () => false });
refuse(role({ roleQuote: null }), /no words/, "a role with no words behind it");
refuse(role({ roleQuote: "The council will take responsibility for the maintenance", predicate: "maintains" }), /plan/, "a plan shown as maintenance");
refuse(role({ predicate: "finances" }), /different role/, "the installer shown as the payer");
refuse(role({ predicate: "finances", roleQuote: "The Test Fund paid for the pilot", actorName: "Other Bank" }), /do not name/, "a publisher shown as the payer");
{ const st = { endpoint: id => Object.assign({}, P.endpoint(id), id === proj ? { status: "planned" } : {}) }; n++; ok(P.check(role({}), Object.assign({}, X, st)).some(r => /planned/.test(r)), "rules: planned work shown as done was not refused"); }
{ const a = P.fingerprint(good); n++; ok(a === P.fingerprint(Object.assign({}, good, { value: 9 })) && a !== P.fingerprint(Object.assign({}, good, { limitation: good.limitation + " Changed." })), "fingerprint: it follows the meaning of a proposal, and only that"); }

// ---- 2. decisions ----
{
  const m = [{ id: "c64-a", fingerprint: "a1", recommendation: "accept" }, { id: "c64-b", fingerprint: "b1", recommendation: "hold" }], p = { members: m, terms: [] }; p.fingerprint = P.packetPrint(p);
  const cur = new Map([["c64-a", "a1"], ["c64-b", "b1"]]), R = o => Object.assign({ packet: p.fingerprint, decidedBy: "test role", decidedOn: "2026-01-01", where: "a test", decisions: { "c64-a": { choice: "accept" } } }, o);
  ok(!P.readResponse(p, R(), cur).length, "decisions: a complete response was refused");
  for (const [what, r, pk, c] of [["blank", R({ decisions: {} })], ["placeholder", R({ decidedBy: "<role of the person deciding>" })], ["undated", R({ decidedOn: "soon" })], ["other packet", R({ packet: "0" })], ["stale", R(), p, new Map([["c64-a", "a2"]])],
    ["altered packet", R(), Object.assign({}, p, { members: [m[0]] })], ["held item accepted", R({ decisions: { "c64-b": { choice: "accept" } } })], ["not a member", R({ decisions: { "c64-z": { choice: "accept" } } })], ["empty narrowing", R({ decisions: { "c64-a": { choice: "narrow" } } })]]) { n++; ok(P.readResponse(pk || p, r, c || cur).length, `decisions: a response was accepted that is ${what}`); }
}

// ---- 3. the pipeline, in a folder of its own ----
const tmp = fs.mkdtempSync(path.join(os.tmpdir(), "cs-p64-")), cli = (d, ...a) => spawnSync(process.execPath, [path.join(ROOT, "tools/taxonomy/phase64.js"), ...a], { env: Object.assign({}, process.env, { PHASE64_STATE: d }), encoding: "utf8" });
{
  // a real staged study that no published statement uses, so a new edition never turns the invented proposals into repeats
  const used = new Set([...B.published().values()].map(a => a.object)), FREE = P.L.readJSON(path.join(ROOT, "data/inbox/2026-12-phase-63/sources.json")).map(s => P.SG.get(s.id)).find(s => s && s.ok && !used.has("study:" + s.id) && Object.values(s.terms || {}).some(Boolean) && P.endpoint("study:" + s.id));
  const one = i => `Object.assign({}, G, { id: "c64-t${i}", subject: "CS-C-${["000122", "000131", "000123", "000124", "000116", "000117", "000113", "000112", "000119", "000125", "000232", "000233"][i]}" })`;
  const src = `const G = ${JSON.stringify(Object.assign({}, good, { claim: "An invented proposal for the test.", estimate: null, period: "test", object: "study:" + FREE.id, value: 1, risk: "low", refs: [{ sourceId: FREE.id, locator: "abstract", terms: [Object.keys(P.SG.get(FREE.id).terms).find(t => P.SG.get(FREE.id).terms[t])] }] }))};\nmodule.exports = { C: [${[...Array(12).keys()].map(one).join(", ")}], terms: [{ id: "mt-t0", near: ["CS-C-000042"], label: "Invented term", definition: "An invented term for the test.", why: "Test." }] };\n`;
  const mk = d => { fs.mkdirSync(path.join(tmp, d, "input"), { recursive: true }); fs.writeFileSync(path.join(tmp, d, "input/candidates-src.js"), src); return path.join(tmp, d); }, bare = d => JSON.stringify(JSON.parse(fs.readFileSync(path.join(d, "candidates.json"), "utf8")).rows.map(r => [r.id, r.fingerprint]));
  const a = mk("clean"), b = mk("stopped");
  for (const s of ["candidates", "validate", "packet"]) { const r = cli(a, s); ok(r.status === 0, `pipeline: ${s} failed: ${r.stderr}`); }
  // a run that died half-way: a half-written file, a partial batch and a lock whose process is gone
  fs.writeFileSync(path.join(b, "candidates.json.tmp1"), "{"); fs.writeFileSync(path.join(b, "state.json"), JSON.stringify({ steps: {}, notes: [], batch: { step: "candidates", last: "c64-t9", done: 10, of: 12 } })); fs.writeFileSync(path.join(b, "lock.json"), JSON.stringify({ pid: 999999999, at: "2020-01-01T00:00:00Z" }));
  let r = cli(b, "packet"); ok(r.status !== 0, "pipeline: a packet was made from a partial batch");
  for (const s of ["candidates", "validate", "packet"]) { r = cli(b, s); ok(r.status === 0, `pipeline: ${s} failed after a stopped run: ${r.stderr}`); }
  ok(bare(a) === bare(b), "pipeline: a resumed run differs from a clean one"); ok(/took over a lock/.test(fs.readFileSync(path.join(b, "state.json"), "utf8")), "pipeline: taking over a left-over lock was not noted");
  fs.writeFileSync(path.join(b, "lock.json"), JSON.stringify({ pid: process.pid, at: new Date().toISOString() })); ok(cli(b, "candidates").status !== 0, "pipeline: two runs could hold the lock at once"); fs.unlinkSync(path.join(b, "lock.json"));
  const pk = JSON.parse(fs.readFileSync(path.join(a, "packet.json"), "utf8")), rf = path.join(a, "r.json"), ans = (o, d) => { fs.writeFileSync(rf, JSON.stringify(Object.assign({ packet: pk.fingerprint, decidedBy: "test role", decidedOn: "2026-01-01", where: "a test", decisions: { "c64-t0": { choice: "accept" } } }, o))); return cli(a, "apply", rf, "--decision", d || "D-0062"); };
  r = ans({}); ok(r.status === 0 && /1 statements accepted/.test(r.stdout), "pipeline: a sound response did not pass its dry run: " + r.stderr);
  r = ans({ decisions: { "c64-t0": { choice: "accept" }, "mt-t0": { choice: "accept" } } }); ok(r.status === 0 && /1 statements accepted/.test(r.stdout), "pipeline: an unchanged missing term could not be decided: " + r.stderr);
  { const cf = path.join(a, "candidates.json"), was = fs.readFileSync(cf, "utf8"); fs.writeFileSync(cf, was.replace("An invented term for the test.", "A changed definition.")); ok(ans({ decisions: { "mt-t0": { choice: "accept" } } }).status !== 0, "pipeline: a missing term changed after the packet was accepted"); fs.writeFileSync(cf, was); n += 2; }
  ok(ans({}, "D-9999").status !== 0, "pipeline: a decision missing from the log was accepted"); fs.copyFileSync(path.join(a, "response-template.json"), rf); ok(cli(a, "apply", rf, "--decision", "D-0062").status !== 0, "pipeline: the blank template was accepted"); n += 5;
  r = spawnSync(process.execPath, [path.join(ROOT, "tools/taxonomy/phase64.js"), "status"], { env: Object.assign({}, process.env, { PHASE64_STATE: path.join(ROOT, "data") }), encoding: "utf8" }); ok(r.status !== 0, "pipeline: its working folder could sit inside the checkout");
}
fs.rmSync(tmp, { recursive: true, force: true });

// ---- 4. what readers see ----
const M = B.manifest(), by = B.published(), dry = B.run({ dry: true, quiet: true });
ok(!dry.changed.length, `pages: ${dry.changed.slice(0, 3).join(", ")} would change on a rerun; run node tools/build-static.js`);
const SITEFILE = u => path.join(ROOT, u.split("#")[0].replace(/^\//, ""), "index.html");
for (const [k, list] of Object.entries(M.pages)) for (const e of list) {
  ok(by.has(e.statement), `pages: /${k}/ names ${e.statement}, which is not published; remove the line from data/site/evidence-connects.json`);
  const f = SITEFILE(e.next.to), h = (e.next.to.split("#")[1] || ""); ok(fs.existsSync(f) && (!h || fs.readFileSync(f, "utf8").includes(`id="${h}"`)), `pages: /${k}/ sends a reader to ${e.next.to}, which is not there`);
  if (/\b(should|must)\b|—|–/i.test(e.next.ask + e.next.say)) fails.push(`pages: the next step on /${k}/ breaks the voice rules`);
}
for (const [k, list] of Object.entries(dry.plan)) { const s = fs.readFileSync(path.join(ROOT, k, "index.html"), "utf8"), m = s.match(/<!--ec-->([\s\S]*?)<!--\/ec-->/), a = s.indexOf("<!--ec-->"); ok(m && a > s.indexOf("<main") && a < s.lastIndexOf("</main>"), `pages: /${k}/ has no block inside its main part`); if (m) for (const e of list) { const t = by.get(e.statement); ok(m[1].includes(t.page) && m[1].includes("What it does not show"), `pages: /${k}/ shows ${e.statement} without its limit or its record`); } }
{ // withdrawal and restoration: the pages follow the published edition both ways
  const left = new Map(by); left.delete([...by.keys()][0]); const w = B.run({ dry: true, quiet: true, by: left }), none = B.run({ dry: true, quiet: true, by: new Map() });
  ok(w.changed.length && !Object.values(w.plan).flat().some(e => !left.has(e.statement)), "pages: a withdrawn statement would stay on a page"); ok(!Object.keys(none.plan).length && none.changed.length === Object.keys(dry.plan).length, "pages: with nothing published a block would stay"); ok(!B.run({ dry: true, quiet: true }).changed.length, "pages: restoring a statement does not bring the same page back"); n += 3;
}
{ // the same at the gate: a changed word holds the statement until a new decision
  const R6 = require("./taxonomy/release-06.js"), T = P.L.load(), cfg = R6.config(); if (cfg.open) { const ids = t => R6.publicSnapshot(t, cfg).snap.assertions.map(a => a.id).sort().join(), all = ids(T), i = T.assertions.findIndex(a => all.includes(a.id)), was = T.assertions[i]; T.assertions[i] = Object.assign({}, was, { limitation: was.limitation + " Changed." }); ok(!ids(T).split(",").includes(was.id), "gate: a statement whose words changed is still published"); T.assertions[i] = was; ok(ids(T) === all, "gate: restoring the words does not restore the statement"); n += 2; } }
{ // both directions of the lookup, one statement ID
  const d = path.join(ROOT, "evidence/heat-taxonomy/connections"), LK = JSON.parse(fs.readFileSync(path.join(d, "statement-lookup.json"), "utf8")), A = JSON.parse(fs.readFileSync(path.join(d, "record-index.json"), "utf8")).assertions;
  ok(Object.keys(LK.byStatement).length === A.length, "lookup: its statements differ from the edition's"); const known = new Set(A.map(a => a.id));
  for (const a of A) { for (const x of [a.subject, a.object]) ok((LK.byEntity[x] || []).includes(a.id), `lookup: ${x} does not lead to ${a.id}`); ok((LK.byPredicate[a.predicate] || []).includes(a.id), `lookup: ${a.predicate} does not lead to ${a.id}`); }
  for (const k of ["byEntity", "bySource", "byStudy", "byPredicate"]) for (const v of Object.values(LK[k])) for (const id of v) ok(known.has(id), `lookup: ${k} names ${id}, which is not published`);
  const c = fs.readFileSync(path.join(d, "index.html"), "utf8"); for (const q of require("./heat-taxonomy-text.js").CONNECT.ask) ok(c.includes(q), `connections page: "${q}" is missing`);
}
{ // reference questions: the expected answers were written from the sources, apart from the lookup
  const Q = JSON.parse(fs.readFileSync(path.join(ROOT, "tools/taxonomy/reference-questions-64.json"), "utf8")).questions, d = path.join(ROOT, "evidence/heat-taxonomy"), LK = JSON.parse(fs.readFileSync(path.join(d, "connections/statement-lookup.json"), "utf8"));
  for (const q of Q) { n++; const got = (LK[q.by[0]] || {})[q.by[1]] || []; ok(got.slice().sort().join() === q.expect.slice().sort().join(), `reference ${q.id}: "${q.ask}" leads to ${got.join(", ") || "nothing"}, expected ${q.expect.join(", ") || "nothing"}; if a decision changed the edition, reread the source and update the question`);
    const text = q.expect.map(id => fs.readFileSync(path.join(d, "assertion", id.split(":")[1], "index.html"), "utf8").replace(/<[^>]+>/g, " ").replace(/&#39;|&rsquo;/g, "'").replace(/\s+/g, " ")).join(" ").toLowerCase();
    for (const w of q.words) ok(text.includes(w.toLowerCase()), `reference ${q.id}: the statement page no longer says "${w}"`); for (const w of q.never) ok(!text.includes(w.toLowerCase()), `reference ${q.id}: the statement page now says "${w}", which the source does not show`); }
}
{ // the weekly reconciliation reaches every place a statement stands
  const m = by.get("assertion:ev4a-m01"); if (m) { const r = spawnSync(process.execPath, [path.join(ROOT, "tools/reconcile/cli.js"), "impact", m.sources[0].id], { encoding: "utf8" }).stdout; for (const [k, l] of Object.entries(dry.plan)) if (l.some(e => e.statement === m.id)) ok(r.includes(`/${k}/#ec-h`), `reconcile: a change in ${m.sources[0].id} would not flag /${k}/`); ok(r.includes("/assertion/ev4a-m01/"), "reconcile: a changed source would not flag its statement"); n++; }
}
// ---- 5. nothing private is served ----
{ // a proposal keeps its short name once a decision publishes it; any other short name in a served file is a leak
  const r = spawnSync("git", ["grep", "-noE", "[\">]c64-[a-z0-9-]+|phase6-state", "--", "*.html", "*.json", "*.txt", "*.md", "*.csv", ":!docs/", ":!tools/", ":!CLAUDE.md", ":!PHASE-6-*", ":!workers/"], { cwd: ROOT, encoding: "utf8", maxBuffer: 1 << 26 });
  const isPublic = x => by.has("assertion:" + x.slice(1)), leaks = r.stdout.trim().split("\n").filter(Boolean).filter(l => !isPublic(l.split(":").slice(2).join(":")));
  ok(!isPublic('"c64-never-decided'), "private: an undecided short name would pass"); n++;
  ok(!leaks.length, "private: a served file names a private proposal or its folder: " + leaks.slice(0, 4).join(", ")); }

if (fails.length) { console.error("Phase 6.4:\n  - " + fails.join("\n  - ")); process.exit(1); }
console.log(`Phase 6.4: ${n} refusals and recoveries tested, ${by.size} published statements shown on ${Object.keys(dry.plan).length} pages, lookups agree both ways, nothing private served`);
