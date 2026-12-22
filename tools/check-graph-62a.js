#!/usr/bin/env node
"use strict";
// Phase 6.2A: the record classification layer and the public relationship schema.
//   1. the cohorts and the owner's approval packet are fresh (a stale packet hash would let an approval name the wrong set)
//   2. every predicate passes its valid, reversed, unsupported and wrong-type fixtures
//   3. a scratch decision on a sample of cohorts plans, binds and validates in memory (record -> assignment -> term -> record),
//      and a tampered copy is held: a quote changed after binding, and an assignment whose decision is missing
//   4. the published record index matches the public snapshot, links back from every term, and holds no held id
//   5. the connections files exist and keep editorial links apart from classifications
//   7. the owner's decisions of 19 December 2026: D-0058's 23 cohorts (993 rows, 502 records in the frozen packet) are
//      public exactly once each, K-023 and K-290 stay rejected, cohort ids keep the first packet's numbers, the second
//      packet's screen covers every ready cohort once, and the one statement approved under D-0059 is public, bound to its
//      whole content and held when any of it changes; a D-0058 tag is held when its quote or its term changes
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
  ((sc.predicates || []).length === 18 + G.EXT.length && G.KIT.length === 18 && (sc.extensions || []).length === G.EXT.length) ? ok(`application schema lists the kit's eighteen predicates and ${G.EXT.length} named extension`) : bad(`application schema lists ${(sc.predicates || []).length} predicates`);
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

// 7. the decisions of 19 December 2026
{
  const FZ = path.join(ROOT, "docs", "architecture", "phase-6.2a", "packet-01f16fcaa0efa0d0", "cohort-members.csv");
  const dec = (T.approvals.decisions || {})["D-0058"], d59 = (T.approvals.decisions || {})["D-0059"];
  if (!dec || dec.packet !== "01f16fcaa0efa0d0" || (dec.cohorts || []).length !== 23) bad("D-0058 is not recorded with packet 01f16fcaa0efa0d0 and 23 cohorts");
  else if (!fs.existsSync(FZ)) bad("the frozen first packet's member list is missing");
  else {
    const want = new Set(dec.cohorts), rows = fs.readFileSync(FZ, "utf8").trim().split("\n").slice(1).map(l => l.split(",")).filter(c => want.has(c[0]));
    const recs = new Set(rows.map(c => c[7])), pairs = new Set(rows.map(c => c[7].replace(/^solution:/, "solutions:") + " " + c[5]));
    rows.length === 993 && recs.size === 502 ? ok("the 23 approved cohorts hold 993 membership rows on 502 records in the frozen packet") : bad(`approved cohorts: ${rows.length} rows on ${recs.size} records, not 993 on 502`);
    const pub = new Map(); for (const a of snap.assignments) { const k = a.record.replace(/^solution:/, "solutions:") + " " + a.concept; pub.set(k, (pub.get(k) || 0) + 1); }
    const gone = [...pairs].filter(k => !pub.has(k)), dup = [...pub].filter(([, n]) => n > 1).map(([k]) => k);
    !gone.length && !dup.length ? ok(`every approved membership is public once (${pairs.size} distinct record-term pairs; the K-286 overlap with D-0057 kept once)`) : bad(`approved memberships: ${gone.length} not public, ${dup.length} public twice (${[...gone, ...dup].slice(0, 3).join("; ")})`);
    const rej = r.cohorts.filter(k => ["K-023", "K-290"].includes(k.id) || (k.field === "settings" && k.values.includes("summer")));
    !rej.length && (dec.rejected || []).join() === "K-023,K-290" ? ok("K-023 and K-290 stay rejected: no cohort reads a summer setting") : bad("a summer setting cohort is back: " + rej.map(k => k.id).join(", "));
    const real = snap.assignments.find(a => /^assignment:d-0058-/.test(a.id)), raw = real && T.assignments.find(a => a.id === real.id);
    if (raw) {
      AS.check(Object.assign({}, raw, { quote: raw.quote + " (edited)" }), T, T.approvals, null) ? ok("a D-0058 tag whose quote changes is held") : bad("a D-0058 tag whose quote changed was not held");
      const A3 = JSON.parse(JSON.stringify(T.approvals)); A3.records[raw.id].hash = "0000000000000000";
      AS.check(raw, T, A3, null) ? ok("a D-0058 tag whose bound fingerprint no longer matches is held") : bad("a D-0058 tag with a stale fingerprint was not held");
    } else bad("no D-0058 assignment in the snapshot");
  }
  const fp = path.join(ROOT, "data", "taxonomy", "cohorts", "packet-01f16fcaa0efa0d0.json");
  if (fs.existsSync(fp)) { const old = new Map(JSON.parse(fs.readFileSync(fp, "utf8")).cohorts.map(k => [k.id, [k.collection, k.field, k.values.join("|"), k.concept].join("§")]));
    const moved = r.cohorts.filter(k => old.has(k.id) && old.get(k.id) !== [k.collection, k.field, k.values.join("|"), k.concept].join("§")).map(k => k.id);
    !moved.length ? ok(`cohort ids keep the first packet's numbers (${r.cohorts.filter(k => old.has(k.id)).length} checked)`) : bad("cohort ids renumbered: " + moved.slice(0, 5).join(", ")); }
  // the second packet is frozen (D-0060): its screen is read against the cohorts as they stood in it
  const F2 = JSON.parse(fs.readFileSync(path.join(ROOT, "data", "taxonomy", "cohorts", "packet-fb109187a6cc9f3f.json"), "utf8"));
  const ready2 = F2.cohorts.filter(k => k.state.startsWith("ready") && k.open);
  const SC = require("./taxonomy/screen-62a2.js").screen(ready2);
  F2._meta.packet.hash === "fb109187a6cc9f3f" && !SC.missing.length && !SC.stale.length ? ok(`the frozen second packet's screen places all ${ready2.length} of its ready cohorts once`) : bad(`screen of the frozen second packet: missing ${SC.missing.join(", ")}; not ready ${SC.stale.join(", ")}`);
  r.ready.some(k => dec && dec.cohorts.includes(k.id)) ? bad("a D-0058 cohort is ready for a decision again") : ok("no D-0058 cohort is ready for a decision again");
  // D-0060: 64 cohorts of the frozen second packet, 246 proposed tags on 210 records, 11 members held with reasons
  const d60 = (T.approvals.decisions || {})["D-0060"], M2 = path.join(ROOT, "docs", "architecture", "phase-6.2a", "packet-2", "cohort-members.csv");
  if (!d60 || d60.packet !== "fb109187a6cc9f3f" || (d60.cohorts || []).length !== 64) bad("D-0060 is not recorded with packet fb109187a6cc9f3f and 64 cohorts");
  else {
    const want = new Set(d60.cohorts), rows = fs.readFileSync(M2, "utf8").trim().split("\n").slice(1).map(l => l.match(/("([^"]|"")*"|[^,]*)(,|$)/g).map(c => c.replace(/,$/, "").replace(/^"|"$/g, ""))).filter(c => want.has(c[0]));
    const recs = new Set(rows.map(c => c[9]));
    rows.length === 246 && recs.size === 210 ? ok("the 64 approved cohorts hold 246 proposed tags on 210 records in the frozen second packet") : bad(`D-0060 cohorts: ${rows.length} rows on ${recs.size} records, not 246 on 210`);
    const held = d60.held || [], hk = new Set(held.map(h => h.cohort + " " + h.record));
    held.length === 11 && held.every(h => h.reason && rows.some(c => c[0] === h.cohort && c[9] === h.record)) ? ok("11 members are held, each a member of its cohort with a reason") : bad(`D-0060 holds: ${held.length}, or one names no member or reason`);
    const want60 = rows.filter(c => !hk.has(c[0] + " " + c[9])).map(c => c[9] + " " + c[7]);
    const pub = new Map(); for (const a of snap.assignments) { const k = a.record.replace(/^solution:/, "solutions:") + " " + a.concept; pub.set(k, (pub.get(k) || 0) + 1); }
    const gone = want60.filter(k => !pub.has(k)), dup = want60.filter(k => pub.get(k) > 1), leak = rows.filter(c => hk.has(c[0] + " " + c[9]) && snap.assignments.some(a => a.reviewRef === "D-0060" && a.record === c[9] && a.concept === c[7]));
    !gone.length && !dup.length && !leak.length ? ok(`every D-0060 member not held is public once (${want60.length}), and no held member is published under it`) : bad(`D-0060: ${gone.length} not public, ${dup.length} twice, ${leak.length} held members published`);
    for (const id of ["K-063", "K-079", "K-088", "K-102", "K-237", "K-238", "K-279", "K-280", "K-283"]) if (want.has(id)) bad(`${id} was approved; the owner held it for a lookup correction`);
    const back = r.cohorts.filter(k => ["K-063", "K-079", "K-088", "K-102", "K-237", "K-238", "K-279", "K-280", "K-283"].includes(k.id));
    !back.length ? ok("the nine weak cohorts are not reformed: their corrected lookups no longer produce those groups") : bad("a corrected cohort is back: " + back.map(k => k.id).join(", "));
    const lk = require(path.join(ROOT, "research", "2026-12", "heat-taxonomy", "lookups.js"));
    lk.LOOKUPS.result_kind["measured result"].kind === "candidate" && lk.LOOKUPS.lk_setting.public.kind === "candidate" && ["heatstress", "excessdeaths", "shadegap"].every(g => Object.keys(lk.REF_NOT["data/core/GLOSSARY.json"][g] || {}).length) ? ok("measured result and public are ambiguous, and three glossary citations are refused as identities") : bad("a section 02 lookup correction is missing");
    const mixed = r.cohorts.filter(k => k.collection === "solutions" && k.field === "places" && k.values.some(v => /^neighbourhoods?$/.test(v)));
    !mixed.length ? ok("no exact cohort rests on neighbourhoods: an ambiguous value never joins an exact tag's evidence") : bad("neighbourhoods is evidence for an exact cohort: " + mixed.map(k => k.id).join(", "));
    const ap = new Map(F2.cohorts.map(k => [k.id, new Set(k.members.map(m => m.record))]));
    const crept = r.ready.filter(k => want.has(k.id)).flatMap(k => k.members.filter(m => !m.alreadyPublic && !m.heldBy && ap.get(k.id) && ap.get(k.id).has(m.record)).map(m => k.id + " " + m.record));
    !crept.length ? ok("an approved D-0060 cohort is open only for members it gained after the packet (never approved)") : bad("approved members still open: " + crept.slice(0, 3).join(", "));
  }
  const st = snap.assertions || [], m01 = st.find(a => a.id === "assertion:ev4a-m01"), raw01 = T.assertions.find(a => a.id === "assertion:ev4a-m01");
  if (!d59 || !m01 || !raw01) bad("assertion:ev4a-m01 is not public under D-0059");
  else {
    // every public statement stands under the decision that approved it, and each decision published what it said
    const want = { "D-0059": 1, "D-0062": 1, "D-0063": 29, "D-0064": 1 }, got = {}; st.forEach(a => { const d = ((T.approvals.records || {})[a.id] || {}).decision || "none"; got[d] = (got[d] || 0) + 1; });
    JSON.stringify(Object.entries(got).sort()) === JSON.stringify(Object.entries(want).sort()) ? ok(`${st.length} statements are public, each under its own decision: ${Object.entries(want).map(([d, n]) => `${n} under ${d}`).join(", ")}`) : bad(`public statements by decision are ${JSON.stringify(got)}, expected ${JSON.stringify(want)}; after a new decision, add it here with the number it approved`);
    const kol = st.find(a => a.id === "assertion:c64-kolkata-homes"); kol && kol.subject === "CS-C-000030" && /Kolkata/.test(kol.claim) && /not about dwellings in general/.test(kol.scope) && /not illness/.test(kol.limitation) ? ok("the Kolkata statement stays with the homes studied and says it is not about dwellings in general (D-0064)") : bad("the Kolkata statement lost its limit to the homes studied");
    ["Pathum Thani", "parking", "not an operating street market"].every(w => JSON.stringify(m01).includes(w)) && m01.limitation ? ok("the statement keeps its location, the parking-area setting and its limitation") : bad("the statement lost its setting or limitation");
    const Gt = require("./source-gate.js"), terms = (JSON.parse(fs.readFileSync(path.join(ROOT, "data", "taxonomy", "assertions", "owner-d0059.json"), "utf8"))._meta || {}).terms || {};
    Object.entries(terms).every(([id, t]) => Gt.found(id, t)) && Object.keys(terms).length ? ok("its source passed with every term it rests on") : bad("its source terms are not all found");
    for (const [k, v] of [["claim", raw01.claim + " (edited)"], ["limitation", ""], ["scope", "An operating street market."]]) {
      const T3 = Object.assign({}, T, { assertions: T.assertions.map(a => a.id === raw01.id ? Object.assign({}, a, { [k]: v }) : a) });
      R.publicSnapshot(T3, R.config()).snap.assertions.some(a => a.id === raw01.id) ? bad(`a statement whose ${k} changed stays public`) : ok(`a statement whose ${k} changes is held`);
    }
  }  // D-0061 (Phase 6.2B): the m04 finding is a qualifier beside m01; b02 waits on a signature the owner has not changed, and b01 and b03 wait with it
  const d61 = (T.approvals.decisions || {})["D-0061"], qs = snap.qualifiers || [];
  if (!d61) bad("D-0061 is not recorded");
  else {
    const q4 = qs.find(q => q.id === "qualifier:d61-m04-outcome");
    q4 && q4.statement === "assertion:ev4a-m01" ? ok("the m04 finding is public as a qualifier on assertion:ev4a-m01 (D-0061)") : bad("the m04 qualifier is not public beside m01");
    q4 && ["mean radiant temperature", "1.1 m", "roof surface", "PET"].every(w => JSON.stringify(q4).includes(w)) && q4.items.some(i => i.role === "not") ? ok("it names the outcome measured and what it is not") : bad("the m04 qualifier lost its outcome or its not-this line");
    const heldB02 = ((require(path.join(ROOT, "data", "taxonomy", "qualifiers", "owner-d0061.json"))._meta || {}).heldStatements || []).find(h => h.id === "assertion:ev4a-b02");
    heldB02 && heldB02.predicate === "implements" && heldB02.object === "CS-C-000136" && heldB02.status === "held" && heldB02.supersededBy ? ok("the D-0061 form of b02 (implements Anticipatory action) stays recorded and held, superseded by D-0062") : bad("the D-0061 form of b02 was changed or lost");
    const Q = require("./taxonomy/qualifiers-62b.js"), raw4 = Q.load().find(q => q.id === "qualifier:d61-m04-outcome");
    const edited = Object.assign({}, raw4, { items: raw4.items.map((i, n) => n ? i : Object.assign({}, i, { text: i.text + " (edited)" })) });
    const T4 = Object.assign({}, T, { qualifiers: Q.load().map(q => q.id === raw4.id ? edited : q) });
    !(R.publicSnapshot(T4, R.config()).snap.qualifiers || []).some(q => q.id === raw4.id) ? ok("a qualifier edited after its approval is held") : bad("an edited qualifier stays public");
    const b03 = Q.load().find(q => q.id === "qualifier:d61-b03-delivery");
    b03 && ["18,000", "20,000", "243", "200", "4,000", "5,000"].every(w => JSON.stringify(b03).includes(w)) && b03.items.some(i => i.role === "reader") ? ok("b03 keeps both figures of each pair side by side, with a reader's explanation") : bad("b03 lost a figure or its explanation");
  }
}

// D-0062: activates. An activation is one dated event for one place; it is not delivery, receipt, protective action,
// a measured outcome or a standing service, and implements still never points to a timing term
{
  const d62 = (T.approvals.decisions || {})["D-0062"], st = snap.assertions || [], qs = snap.qualifiers || [];
  const b02 = st.find(a => a.id === "assertion:ev4a-b02"), raw = T.assertions.find(a => a.id === "assertion:ev4a-b02");
  if (!d62 || !b02 || !raw) bad("assertion:ev4a-b02 is not public under D-0062");
  else {
    b02.predicate === "activates" && b02.subject === "organisations:bdrcs" && b02.object === "instruments:eap2023bd05" && b02.activation && b02.activation.instrument === "EAP2023BD05" && b02.activation.activatedOn === "2024-04-21" && /Dhaka/.test(b02.activation.geography) && b02.activation.timing === "CS-C-000136"
      ? ok("b02 reads: the Bangladesh Red Crescent Society activates EAP2023BD05, 2024-04-21, Dhaka, with Anticipatory action as its timing") : bad("b02 lost its activation fields: " + JSON.stringify(b02.activation));
    const Gt = require("./source-gate.js"), terms = (require(path.join(ROOT, "data", "taxonomy", "assertions", "owner-d0062.json"))._meta || {}).terms || {};
    Object.keys(terms).length && Object.entries(terms).every(([id, t]) => Gt.found(id, t)) ? ok("its activation notice passed the source check with every term it rests on") : bad("an activation term was not found in the IFRC notice");
    const p = G.EXT.find(x => x.id === "activates"); p && p.transitive === false && G.KIT.every(k => k.id !== "activates") ? ok("activates is a non-transitive extension; the kit's predicates are unchanged") : bad("activates is missing, transitive or inside the kit list");
    const impl = G.KIT.find(x => x.id === "implements"); impl && !impl.to.includes("timing") && !impl.to.includes("instrument") ? ok("implements is not widened: it reaches no timing term and no instrument") : bad("implements was widened");
    const q1 = qs.find(q => q.id === "qualifier:d61-b01-conditions"), q3 = qs.find(q => q.id === "qualifier:d61-b03-delivery");
    q1 && q1.about === "instrument" && q1.items.some(i => i.role === "pre-activation") && q1.items.some(i => i.role === "activation") ? ok("b01 is public as conditions of the instrument, pre-activation and activation apart") : bad("b01 is not public with its two trigger stages");
    q3 && ["18,000", "20,000", "243", "200", "4,000", "5,000"].every(w => JSON.stringify(q3).includes(w)) && q3.items.some(i => i.role === "reader") && q3.items.some(i => i.role === "not") && !q3.items.some(i => i.role === "outcome" || i.role === "finding") ? ok("b03 is public as delivery as reported, both figures of each pair kept, nothing read as an outcome") : bad("b03 lost a figure, its explanation or its not-this line");
    const Tn = (k, v) => Object.assign({}, T, { assertions: T.assertions.map(a => a.id === raw.id ? Object.assign({}, a, { activation: Object.assign({}, a.activation, { [k]: v }) }) : a) });
    !R.publicSnapshot(Tn("activatedOn", "2024-04-22"), R.config()).snap.assertions.some(a => a.id === raw.id) ? ok("an activation whose date changes is held") : bad("an edited activation stays public");
  }
  // regression fixtures: each one must be refused
  const fx = (sub, obj, extra) => Object.assign({ subject: { id: "x", class: sub }, object: { id: "y", class: obj }, refs: [{ sourceId: "s", locator: "p" }] }, extra);
  const act = { claim: "An institution activated its protocol for one city on one date.", limitation: "One activation; not delivery or an outcome.", activation: { instrument: "X-1", activatedOn: "2024-04-21", geography: "A city" } };
  const cases = [
    ["implements pointing to a timing concept", Object.assign(fx("actor", "timing"), { predicate: "implements" })],
    ["an activation read as delivery", Object.assign(fx("actor", "instrument", act), { predicate: "activates", claim: "The Society activated its protocol and delivered cash to 4,000 households." })],
    ["an activation read as a measured impact", Object.assign(fx("actor", "instrument", act), { predicate: "activates", claim: "The activation reduced heat deaths in Dhaka." })],
    ["one activation read as a standing forecasting service", Object.assign(fx("actor", "instrument", act), { predicate: "activates", claim: "The Society operates a heat forecasting and early warning service for Dhaka." })],
    ["activates pointing to a timing concept", Object.assign(fx("actor", "timing", act), { predicate: "activates" })],
    ["an activation with no date or place", Object.assign(fx("actor", "instrument", Object.assign({}, act, { activation: { instrument: "X-1" } })), { predicate: "activates" })],
    ["activation fields on another predicate", Object.assign(fx("actor", "project", act), { predicate: "implements" })]
  ];
  for (const [n, c] of cases) G.validate(c).length ? ok(`refused: ${n}`) : bad(`accepted: ${n}`);
  G.validate(Object.assign(fx("actor", "instrument", act), { predicate: "activates" })).length ? bad("a well-formed activation is refused") : ok("a well-formed activation passes");
  // the stored graph: lib refuses implements to a timing term, an activation timing outside T10, and an activation claim of delivery
  const Lt = (mut) => { const T2 = L.load(); T2.assertions = T2.assertions.map(a => a.id === "assertion:ev4a-b02" ? mut(JSON.parse(JSON.stringify(a))) : a); return L.validateAll(T2).filter(e => JSON.stringify(e).includes("ev4a-b02")); };
  Lt(a => Object.assign(a, { predicate: "implements", object: "CS-C-000136", activation: undefined })).length ? ok("the registry refuses implements to Anticipatory action (a timing term)") : bad("the registry accepts implements to a timing term");
  Lt(a => { a.activation.timing = "CS-C-000112"; return a; }).length ? ok("the registry refuses an activation timing outside the timing facet") : bad("the registry accepts a non-timing activation timing");
  Lt(a => Object.assign(a, { claim: a.claim + " Cash was delivered to 4,000 households." })).length ? ok("the registry refuses an activation claim that speaks of delivery") : bad("the registry accepts delivery in an activation claim");
  // qualifier rules: delivery is not measured impact; trigger stages only on conditions
  const Q = require("./taxonomy/qualifiers-62b.js"), base = Q.load().find(q => q.id === "qualifier:d61-b03-delivery");
  Q.shape(Object.assign({}, base, { items: base.items.concat([{ role: "outcome", text: "Fewer people fell ill." }]) })).length ? ok("refused: a delivery qualifier that reports a measured outcome") : bad("accepted: delivery read as measured impact");
  Q.shape(Object.assign({}, base, { items: base.items.concat([{ role: "activation", text: "x" }]) })).length ? ok("refused: trigger stages on a delivery qualifier") : bad("accepted: trigger stages on delivery");
}

console.log(fail.length ? `\ngraph 62a: ${fail.length} failing` : "\ngraph 62a: all passed");
process.exit(fail.length ? 1 : 0);
