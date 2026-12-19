#!/usr/bin/env node
"use strict";
// Phase 6.2A: the record classification layer and the public relationship schema.
//   1. the cohorts and the owner's approval packet are fresh (a stale packet hash would let an approval name the wrong set)
//   2. every one of the eighteen predicates passes its valid, reversed, unsupported and wrong-type fixtures
//   3. a scratch decision on a sample of cohorts plans, binds and validates in memory (record -> assignment -> term -> record),
//      and a tampered copy is held: a quote changed after binding, and an assignment whose decision is missing
//   4. the published record index matches the public snapshot, links back from every term, and holds no held id
//   5. the connections files exist and keep editorial links apart from classifications
// Nothing is written.
const fs = require("fs"), path = require("path"), { execFileSync } = require("child_process");
const ROOT = path.join(__dirname, ".."), fail = [], ok = m => console.log("  ok  " + m), bad = m => { fail.push(m); console.log("  FAIL " + m); };
const L = require("./taxonomy/lib.js"), K = require("./taxonomy/cohorts-62a.js"), G = require("./taxonomy/graph-schema-62a.js"), R = require("./taxonomy/release-06.js"), AS = require("./taxonomy/assign-61.js");
const run = f => { try { execFileSync("node", [path.join(ROOT, "tools", "taxonomy", f), "--check"], { stdio: "pipe" }); return null; } catch (e) { return String(e.stdout || e.message).trim(); } };

// 1
for (const f of ["cohorts-62a.js", "packet-62a.js"]) { const e = run(f); e ? bad(`${f}: ${e}`) : ok(`${f} output is fresh`); }

// 2
const fx = G.fixtures(), broken = fx.filter(x => !(x.valid && x.reversed && x.unsupported && x.wrongType));
broken.length ? bad("predicate fixtures failing: " + broken.map(x => x.predicate).join(", ")) : ok(`${fx.length} predicates pass valid, reversed, unsupported and wrong-type fixtures`);

// 3
const T = L.load(), r = K.run();
const sample = [...new Map(r.ready.map(k => [k.collection, k])).values()].slice(0, 6).map(k => k.id);
const D = "D-SCRATCH-CHECK", A = JSON.parse(JSON.stringify(T.approvals || {}));
A.decisions = Object.assign({}, A.decisions, { [D]: { date: "2000-01-01", scope: "scratch decision held in memory by the check; never written", by: "check", cohorts: sample, packet: r.packet.hash } });
const p = K.plan(r, D, sample, T), A2 = K.bindAll(p, T, A);
const strip = a => { const b = Object.assign({}, a); delete b.cohort; return b; };
const T2 = Object.assign({}, T, { entities: T.entities.concat(p.entities), sources: T.sources.concat(p.sources), assignments: T.assignments.concat(p.assignments.map(strip)), approvals: A2 });
const errs = L.validateAll(T2);
errs.length ? bad(`scratch decision on ${sample.join(", ")}: ${errs.slice(0, 3).join(" | ")}`) : ok(`scratch decision on ${sample.length} cohorts: ${p.assignments.length} assignments bind and validate`);
const held = p.assignments.map(strip).filter(a => AS.check(a, T2, A2, null)); held.length ? bad(`${held.length} scratch assignments held after binding`) : ok("every scratch assignment passes the binding check");
const { snap: s2 } = R.publicSnapshot(T2, R.config());
const back = new Set(s2.assignments.map(a => a.record + " " + a.concept)), lost = p.assignments.filter(a => !back.has(a.record + " " + a.concept));
lost.length ? bad(`${lost.length} scratch assignments do not reach the public snapshot`) : ok("round trip: every scratch record reaches its term in the snapshot and back");
const tq = JSON.parse(JSON.stringify(p.assignments[0])); delete tq.cohort; tq.quote += " (edited)";
AS.check(tq, T2, A2, null) ? ok("a quote changed after binding is held") : bad("a quote changed after binding was not held");
const tn = Object.assign(strip(p.assignments[0]), { reviewRef: "D-NOT-RECORDED" });
AS.check(tn, T2, A2, null) ? ok("an assignment naming an unrecorded decision is held") : bad("an assignment naming an unrecorded decision was not held");
const blocked = r.cohorts.filter(k => !k.state.startsWith("ready"));
blocked.some(k => r.ready.includes(k)) ? bad("a blocked cohort is in the packet") : ok(`${blocked.length} blocked cohort(s) left out of the packet`);

// 4
const dir = path.join(ROOT, "evidence", "heat-taxonomy", "connections"), { snap } = R.publicSnapshot(T, R.config());
const files = ["index.html", "index.md", "application-schema.json", "data-dictionary.csv", "record-index.json"];
const missing = files.filter(f => !fs.existsSync(path.join(dir, f)));
if (missing.length) bad("connections files missing: " + missing.join(", ")); else {
  ok("connections files present");
  const ix = JSON.parse(fs.readFileSync(path.join(dir, "record-index.json"), "utf8"));
  const recs = new Set(snap.assignments.map(a => a.record));
  ix.counts.classifications === snap.assignments.length && ix.counts.records === recs.size && ix.records.length === recs.size ? ok(`record index matches the snapshot (${recs.size} record, ${snap.assignments.length} classifications)`) : bad(`record index ${JSON.stringify(ix.counts)} differs from the snapshot (${recs.size} records, ${snap.assignments.length} classifications)`);
  const pairs = ix.records.flatMap(x => x.concepts.map(c => x.record + " " + c.id)), backs = Object.entries(ix.concepts).flatMap(([c, rs]) => rs.map(x => (x.record || x) + " " + c));
  pairs.sort().join() === backs.sort().join() ? ok("every record-to-term link has its term-to-record link") : bad("record index forward and back links differ");
  const cols = new Set(ix.collections.map(c => c.collection)); const nc = require(path.join(ROOT, "data", "taxonomy", "cohorts", "collections.json")).collections.length;
  cols.size === nc ? ok(`all ${nc} collections listed with a state`) : bad(`record index lists ${cols.size} collections, ${nc} were read`);
  const pub = new Set(snap.concepts.map(c => c.id));
  for (const f of files) { const t = fs.readFileSync(path.join(dir, f), "utf8"); const ids = [...new Set(t.match(/CS-C-\d{6}/g) || [])].filter(id => !pub.has(id)); if (ids.length) bad(`${f} names held ids: ${ids.join(", ")}`); if (/\/home\/|research\/2026|data\/taxonomy\//.test(t)) bad(`${f} names an internal path`); }
  ok("no held id or internal path in the connections files");
  const sc = JSON.parse(fs.readFileSync(path.join(dir, "application-schema.json"), "utf8"));
  ((sc.predicates || []).length === 18) ? ok("application schema lists the eighteen predicates") : bad(`application schema lists ${(sc.predicates || []).length} predicates`);
  /doorway|where to go next/i.test(JSON.stringify(sc.predicates || [])) ? bad("an editorial link is typed as a predicate") : ok("editorial links stay outside the predicates");
}

// 6. the Classify page's language limit: Hindi, Marathi and Tamil text is named as not read (never "no match"); mixed text
//    still reads its English words; a term page's corrections link carries the term's id and version and nothing else
const CC = require("./taxonomy/experience/classify-core.js");
const Pp = CC.phrases(snap.concepts.map(c => ({ id: c.id, l: c.prefLabel, d: c.facet, a: c.altLabels || [] })).filter(c => c.l));
const LG = [["Hindi", "बाज़ार में छाया और पीने का पानी", "Devanagari"], ["Marathi", "बाजारात सावली आणि पिण्याचे पाणी", "Devanagari"], ["Tamil", "சந்தையில் நிழல் மற்றும் குடிநீர்", "Tamil"]];
for (const [n, t, sc] of LG) { const a = CC.analyse("", t, Pp); a.language.onlyUnread && a.language.unread.some(x => x.startsWith(sc)) && !a.positive.length ? ok(`${n} text is named as not read (${sc}), with no suggestion invented`) : bad(`${n} text: ${JSON.stringify(a.language)}`); }
const mx = CC.analyse("", "A shade structure over the market stalls, बाज़ार में छाया", Pp);
mx.language.mixed && mx.positive.length ? ok(`mixed text: the English words still give ${mx.positive.length} suggestion(s) and the Devanagari part is named as not read`) : bad("mixed text: " + JSON.stringify(mx.language) + " " + mx.positive.length);
const cp = path.join(ROOT, "evidence", "heat-taxonomy", "concept", "CS-C-000112", "index.html");
if (fs.existsSync(cp)) { const links = (fs.readFileSync(cp, "utf8").match(/href="\/corrections\/[^"]*"/g) || []); const q = links.map(h => h.replace(/^href="\/corrections\/\??|"$/g, "")).filter(Boolean);
  q.length && q.every(x => /^concept=CS-C-\d{6}&amp;version=[0-9][0-9A-Za-z.\-]*$/.test(x)) ? ok("the term page's corrections link carries only the term id and version") : bad("corrections link on a term page: " + (q.join(" ") || "none with a query")); }

console.log(fail.length ? `\ngraph 62a: ${fail.length} failing` : "\ngraph 62a: all passed");
process.exit(fail.length ? 1 : 0);
