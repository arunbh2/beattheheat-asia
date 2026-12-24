// Phase 6.4: the private pipeline that proposes evidence statements for the heat graph. It reads the public checkout and
// a private folder beside it, and nothing it proposes is public until a named person decides and `apply` writes it.
//   node tools/taxonomy/phase64.js status       where the work stands and the next command
//   node tools/taxonomy/phase64.js inventory    every Phase 6.3 line and every study on the Evidence map, each with one answer
//   node tools/taxonomy/phase64.js candidates   read the private proposals and fix their fingerprints, ten at a time
//   node tools/taxonomy/phase64.js validate     check every proposal (types, words, figures, roles, places, duplicates)
//   node tools/taxonomy/phase64.js packet       the sheet a person decides from, the same in JSON, and a blank response
//   node tools/taxonomy/phase64.js preview      a private page showing how the proposals would read
//   node tools/taxonomy/phase64.js apply <response.json> --decision D-00nn [--write]   accepted statements, into the taxonomy
//   node tools/taxonomy/phase64.js release      does the public edition hold exactly the approved statements, and is there anything to release
//   node tools/taxonomy/phase64.js intake       after new studies arrive: only what changed since the last inventory
//   node tools/taxonomy/phase64.js resume       run the first step that is missing or out of date
// State: ../beattheheat-asia.phase6-state/64 (PHASE64_STATE names another folder). Every write is a rename, so a stopped
// run leaves the last whole file. The lock names its process; a lock whose process is gone, or older than 30 minutes,
// is taken over and the takeover is noted. A fresh clone without that folder still builds the public pages.
"use strict";
const fs = require("fs"), path = require("path");
const P = require("./phase64-core.js");
const DIR = process.env.PHASE64_STATE || path.join(P.ROOT, "..", "beattheheat-asia.phase6-state", "64");
if (!path.relative(P.ROOT, DIR).startsWith("..")) { console.error(`phase64: ${DIR} is inside the checkout; the working state stays outside it`); process.exit(2); }
const f = (...x) => path.join(DIR, ...x), has = p => fs.existsSync(f(p)), read = p => JSON.parse(fs.readFileSync(f(p), "utf8"));
const put = (p, t) => { fs.mkdirSync(path.dirname(f(p)), { recursive: true }); const tmp = f(p + ".tmp" + process.pid); fs.writeFileSync(tmp, typeof t === "string" ? t : JSON.stringify(t, null, 1) + "\n"); fs.renameSync(tmp, f(p)); };
const now = () => new Date().toISOString();
const state = () => has("state.json") ? read("state.json") : { steps: {}, notes: [] };
const code = () => P.sha(["phase64-core.js", "graph-schema-62a.js", "phase64.js"].map(x => fs.readFileSync(path.join(__dirname, x), "utf8")).join("\n"));
const inputs = () => fs.existsSync(f("input")) ? P.sha(fs.readdirSync(f("input")).filter(x => /\.js$/.test(x)).sort().map(x => fs.readFileSync(f("input", x), "utf8")).join("\n")) : null;
const studiesPrint = () => P.sha(P.studies().map(s => [s.key, s.state, s.source]));
const stamp = () => P.sha([code(), inputs(), studiesPrint()]);
const load = () => { if (!has("input/candidates-src.js")) throw new Error(`no proposals at ${f("input/candidates-src.js")}; the private folder is empty, so there is nothing to propose`); return require(f("input/candidates-src.js")); };
const published = () => { try { return P.J("evidence/heat-taxonomy/connections/record-index.json").assertions; } catch (e) { return []; } };
const studyKey = () => { const m = new Map(); for (const s of P.studies()) for (const id of s.sources) m.set("study:" + id, s.key); return id => m.get(id) || null; };

function lock() {
  fs.mkdirSync(DIR, { recursive: true }); const p = f("lock.json");
  try { fs.writeFileSync(p, JSON.stringify({ pid: process.pid, at: now() }), { flag: "wx" }); }
  catch (e) {
    let l = {}; try { l = JSON.parse(fs.readFileSync(p, "utf8")); } catch (x) { /* half-written */ }
    let alive = false; try { process.kill(l.pid, 0); alive = true; } catch (x) { alive = x.code === "EPERM"; }
    if (alive && Date.now() - Date.parse(l.at) < 30 * 60000) throw new Error(`another run holds the lock (process ${l.pid}, since ${l.at})`);
    const s = state(); s.notes.push(`${now()} took over a lock left by process ${l.pid || "unknown"} (${l.at || "no time"})`); put("state.json", s);
    put("lock.json", { pid: process.pid, at: now() });
  }
  process.on("exit", () => { try { if (JSON.parse(fs.readFileSync(p, "utf8")).pid === process.pid) fs.unlinkSync(p); } catch (e) { /* gone */ } });
}
function done(step, info) { const s = state(); s.steps[step] = Object.assign({ at: now(), stamp: stamp() }, info); s.next = nextStep(s); put("state.json", s); put("NEXT.md", nextMd(s)); }
const ORDER = ["inventory", "candidates", "validate", "packet", "preview", "release"];
const nextStep = s => ORDER.find(x => !s.steps[x] || s.steps[x].stamp !== stamp()) || null;
const nextMd = s => `# Phase 6.4: where it stands\n\n${ORDER.map(x => `- ${x}: ${s.steps[x] ? (s.steps[x].stamp === stamp() ? "done " : "out of date, last run ") + s.steps[x].at + (s.steps[x].say ? " - " + s.steps[x].say : "") : "not run"}`).join("\n")}\n\nNext: \`node tools/taxonomy/phase64.js ${s.next || "status"}\`\n${s.notes.length ? "\nNotes:\n" + s.notes.map(n => "- " + n).join("\n") + "\n" : ""}`;

const CMD = {
  status() { const s = state(); console.log(`State folder: ${DIR}`); console.log(nextMd(Object.assign(s, { next: nextStep(s) }))); },
  inventory() {
    const D = require(f("input/dispositions.js")), { C } = load(), ids = new Set(C.map(c => c.id)), bySrc = new Map(); for (const c of C) for (const r of c.refs) bySrc.set(r.sourceId, (bySrc.get(r.sourceId) || []).concat(c.id));
    const pub = published(), pubSrc = new Set(pub.flatMap(a => a.sources.map(x => x.id)).filter(Boolean));
    const claims = P.claims63().map(l => { const d = D.L[l.key]; if (!d) throw new Error(`${l.key} has no answer in input/dispositions.js`); if (!ids.has(d) && !D.REASONS[d]) throw new Error(`${l.key}: unknown reason ${d}`); if (d === "R-HELD-SOURCE" && l.ok) throw new Error(`${l.key} is marked held and its words were found`); if (!l.ok && d !== "R-HELD-SOURCE") throw new Error(`${l.key} rests on words not found`); return { key: l.key, phase: l.phase, source: l.src, answer: ids.has(d) ? "candidate" : "left out", ref: d }; });
    const studies = P.studies().map(s => { const cand = [...new Set(s.sources.flatMap(x => bySrc.get(x) || []))];
      const st = s.sources.some(x => pubSrc.has(x)) ? ["already covered", null] : cand.length ? ["candidate", cand.join(", ")] : s.state === "passed" ? ["no admissible relationship", D.study(s.title || "")] : s.state === "not opened" ? ["unavailable", null] : ["pending full text", null];
      return { key: s.key, title: s.title, source: s.source, rows: s.rows, addresses: s.sources.length, answer: st[0], ref: st[1], read: s.state === "passed" ? "title, limits and the passage the source check kept" : "title and listing only" }; });
    const n = (a, k) => a.reduce((o, x) => (o[x[k]] = (o[x[k]] || 0) + 1, o), {});
    const old = has("inventory.json") ? new Map(read("inventory.json").studies.map(s => [s.key, s.answer])) : null;
    const fresh = old ? studies.filter(s => old.get(s.key) !== s.answer) : [];
    const phases = {}; for (const c of claims) { const p = phases[c.phase] = phases[c.phase] || { lines: 0, candidate: 0, leftOut: 0 }; p.lines++; c.answer === "candidate" ? p.candidate++ : p.leftOut++; }
    const out = { at: now(), claims, studies, reasons: D.REASONS, counts: { claims: claims.length, claimsBy: n(claims, "answer"), phases, mapRows: studies.reduce((a, s) => a + s.rows, 0), studies: studies.length, studiesBy: n(studies, "answer") }, changed: fresh.map(s => s.key) };
    put("inventory.json", out); console.log(JSON.stringify(out.counts, null, 1)); if (old) console.log(`${fresh.length} studies changed since the last inventory`);
    done("inventory", { say: `${claims.length} lines, ${studies.length} studies from ${out.counts.mapRows} rows` });
  },
  candidates() {
    const { C, terms } = load(), rows = has("candidates.json") ? read("candidates.json").rows : [], old = new Map(rows.map(r => [r.id, r])); let reused = 0; const out = [];
    for (let i = 0; i < C.length; i += 10) {
      for (const c of C.slice(i, i + 10)) { const fp = P.fingerprint(c), o = old.get(c.id); if (o && o.fingerprint === fp) { reused++; out.push(Object.assign({}, c, { fingerprint: fp, prepared: o.prepared })); } else out.push(Object.assign({}, c, { fingerprint: fp, prepared: now() })); }
      const s = state(); s.batch = { step: "candidates", last: out[out.length - 1].id, done: out.length, of: C.length }; put("state.json", s);
    }
    put("candidates.json", { rows: out, terms: terms.map(t => Object.assign({}, t, { fingerprint: P.sha(t) })) });
    console.log(`${out.length} proposals (${reused} unchanged), ${terms.length} missing terms`); done("candidates", { say: `${out.length} proposals` });
  },
  validate() {
    const { rows } = read("candidates.json"), X = { all: rows, published: published(), studyKey: studyKey() };
    const res = rows.map(c => ({ id: c.id, fingerprint: c.fingerprint, problems: P.check(c, X), hold: c.hold || null }));
    for (const r of res) console.log(`${r.problems.length ? "held " : r.hold ? "hold " : "ready"} ${r.id}${r.problems.length ? ": " + r.problems.join("; ") : ""}`);
    const ready = res.filter(r => !r.problems.length && !r.hold).length; put("validation.json", { at: now(), results: res }); console.log(`${ready} ready for a decision, ${res.length - ready} held, 0 approved`);
    done("validate", { say: `${ready} ready, ${res.length - ready} held` });
  },
  packet() {
    const { rows, terms } = read("candidates.json"), V = new Map(read("validation.json").results.map(r => [r.id, r]));
    for (const c of rows) if (!V.get(c.id) || V.get(c.id).fingerprint !== P.fingerprint(c)) throw new Error(`${c.id} changed since it was checked; run validate first`);
    const lab = id => (P.endpoint(id) || {}).label || id, M = P.G.MEANING;
    const members = rows.slice().sort((a, b) => b.value - a.value || (b.conflicts || []).length - (a.conflicts || []).length || (a.id < b.id ? -1 : 1)).map(c => { const v = V.get(c.id), held = v.problems.length || c.hold; const srcs = c.refs.map(r => { const s = P.SG.get(r.sourceId); return { id: s.id, title: s.title, publisher: s.publisher, year: s.year, url: s.url, locator: r.locator, words: r.terms }; });
      return { id: c.id, fingerprint: c.fingerprint, reads: `${lab(c.subject)} - ${M[c.predicate][0]} - ${lab(c.object)}`, claim: c.claim, subject: c.subject, predicate: c.predicate, object: c.object, scope: c.scope, period: c.period, population: c.population, design: c.design, comparator: c.comparator || null, measure: c.measure, estimate: c.estimate || null, evidenceKind: c.evidenceKind, transfer: c.transfer, limitation: c.limitation, conflicts: c.conflicts || [], read: c.read || null, risk: c.risk, sources: srcs, recommendation: held ? "hold" : "accept", why: held ? (c.hold || v.problems.join("; ")) : null }; });
    const T = terms.map(t => ({ id: t.id, fingerprint: t.fingerprint, label: t.label, definition: t.definition, near: t.near.map(n => `${lab(n)} (${n})`), why: t.why, recommendation: "accept", effect: "Accepting a term opens it for the usual term review; it does not classify any record." }));
    const p = { packet: "phase-6.4", madeAt: now(), what: "Proposed evidence statements. None is approved. Accepting one says the link and its limits are worded correctly; it does not say the measure works.", members, terms: T }; p.fingerprint = P.packetPrint(p);
    put("packet.json", p);
    put("response-template.json", { _read: "This blank form is not a decision. It counts once a named person has filled it in and says where the decision was given.", packet: p.fingerprint, decidedBy: "<role of the person deciding>", decidedOn: "<YYYY-MM-DD>", where: "<message or meeting where the decision was given>", decisions: Object.fromEntries(members.concat(T).map(m => [m.id, { choice: "", changes: {} }])) });
    const md = [`# Decision packet: evidence statements for the heat graph`, ``, `Packet ${p.fingerprint}. ${members.length} statements and ${T.length} terms. Nothing here is approved or public.`, ``, p.what, ``, `Ready to accept: ${members.filter(m => m.recommendation === "accept").length}. Recommended to hold: ${members.filter(m => m.recommendation === "hold").length}.`, ``];
    for (const m of members) md.push(`## ${m.id}: ${m.recommendation}`, ``, m.claim, ``, `- Link: ${m.reads}`, `- Where and when: ${m.scope}; ${m.period}`, `- Who and how: ${m.population}; ${m.design}${m.comparator ? "; compared with " + m.comparator : ""}`, `- Measured: ${m.measure}${m.estimate ? ` (source's words: "${m.estimate.quote}")` : ""}`, `- Limit: ${m.limitation}`, m.conflicts.length ? `- Read beside: ${m.conflicts.join(", ")}` : null, m.read ? `- Read in the paper, not in the kept passage: ${Object.entries(m.read).map(([k, v]) => `${k} (${v})`).join(", ")}` : null, `- Risk of misreading: ${m.risk}`, m.why ? `- Why hold: ${m.why}` : null, ...m.sources.map(s => `- Source: [${s.title}](${s.url}), ${s.publisher}, ${s.year}; ${s.locator}; words checked: ${s.words.map(w => `"${w}"`).join(", ")}`), ``);
    md.push(`# Missing terms, decided apart from the statements`, ``); for (const t of T) md.push(`## ${t.id}: ${t.label}`, ``, t.definition, ``, `- Nearest terms: ${t.near.join(", ")}`, `- Why: ${t.why}`, `- ${t.effect}`, ``);
    md.push(`# How to answer`, ``, `Fill in response-template.json (accept, narrow, reject or defer; leave out what you have not decided), then run:`, ``, `    node tools/taxonomy/phase64.js apply <response.json> --decision D-0063 --write && node tools/build-static.js`, ``);
    put("packet.md", md.filter(x => x !== null).join("\n")); console.log(`packet ${p.fingerprint}: ${members.length} statements, ${T.length} terms\n${f("packet.md")}`); done("packet", { say: `packet ${p.fingerprint}`, packet: p.fingerprint });
  },
  preview() {
    const p = read("packet.json"), e = s => String(s == null ? "" : s).replace(/[&<>"]/g, c => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;" }[c]));
    put("preview.html", `<!doctype html><html lang="en"><meta charset="utf-8"><meta name="viewport" content="width=device-width"><meta name="robots" content="noindex"><title>Private preview</title><style>body{font:16px/1.55 system-ui;max-width:46rem;margin:0 auto;padding:16px;color:#1b1a17}article{border-top:1px solid #1b1a17;padding:16px 0}h2{font-size:18px;margin:0 0 8px}small{font-size:14px;color:#55524a}b{font-weight:700}</style><p><b>Private preview.</b> Proposals only; none is approved. Packet ${e(p.fingerprint)}.</p>${p.members.map(m => `<article id="${e(m.id)}"><small>${e(m.recommendation === "hold" ? "Recommended to hold" : "Ready for a decision")} · ${e(m.id)}</small><h2>${e(m.claim)}</h2><p>${e(m.scope)}. ${e(m.period)}.</p><p><b>What it does not show.</b> ${e(m.limitation)}</p>${m.why ? `<p><b>Why hold.</b> ${e(m.why)}</p>` : ""}${m.sources.map(s => `<p><small><a href="${e(s.url)}">${e(s.title)}</a>, ${e(s.publisher)}, ${e(s.year)}; ${e(s.locator)}</small></p>`).join("")}</article>`).join("")}</html>\n`);
    console.log(f("preview.html")); done("preview", {});
  },
  apply(args) {
    const file = args.find(a => /\.json$/.test(a)), dec = args[args.indexOf("--decision") + 1], write = args.includes("--write"); if (!file || !/^D-\d{4}$/.test(dec || "")) throw new Error("usage: apply <response.json> --decision D-00nn [--write]");
    const p = read("packet.json"), r = JSON.parse(fs.readFileSync(file, "utf8")), { rows, terms } = read("candidates.json"), cur = new Map(rows.map(c => [c.id, P.fingerprint(c)]).concat(terms.map(t => { const { fingerprint, ...own } = t; return [t.id, P.sha(own)]; })));
    for (const [k, d] of Object.entries(r.decisions || {})) if (d && d.choice === "") delete r.decisions[k];
    const bad = P.readResponse(p, r, cur); if (bad.length) throw new Error("the response is refused:\n  " + bad.join("\n  "));
    const log = fs.readFileSync(path.join(P.ROOT, "research/2026-12/heat-taxonomy/decision-log.csv"), "utf8").split("\n").find(l => l.startsWith(`"${dec}"`)); if (!log || !/"adopted"/.test(log)) throw new Error(`${dec} is not in the decision log as adopted; add its row first, in the owner's own terms`);
    const T = P.L.load(), have = new Set(T.entities.map(e => e.id)), src = new Set(T.sources.map(s => s.id)), S = [], E = [], Q = [], A = {}, W = {};
    for (const [id, d] of Object.entries(r.decisions)) { const c = rows.find(x => x.id === id); if (!c || !["accept", "narrow"].includes(d.choice)) continue;
      const n = Object.assign({}, c, d.choice === "narrow" ? d.changes : {}), why = P.check(n, { all: rows, published: published() }); if (why.length) throw new Error(`${id}: ${why.join("; ")}`);
      const o = P.asStored(n, dec); S.push(o.statement); Object.assign(W, o.terms); A[o.statement.id] = o.approval; for (const x of o.entities) if (!have.has(x.id)) { have.add(x.id); E.push(x); } for (const x of o.sources) if (!src.has(x.id)) { src.add(x.id); Q.push(x); } }
    T.assertions.push(...S); T.entities.push(...E); T.sources.push(...Q); const errs = P.L.validateAll(T).filter(x => S.some(s => x.includes(s.id))); if (errs.length) throw new Error("the taxonomy refuses it:\n  " + errs.join("\n  "));
    console.log(`${S.length} statements accepted, ${E.length} records and ${Q.length} sources to add${write ? "" : " (dry run; add --write)"}`); if (!write || !S.length) return;
    const t = dec.toLowerCase().replace("-", ""), base = path.join(P.ROOT, "data/taxonomy"), w = (x, o) => fs.writeFileSync(x, JSON.stringify(o, null, 1) + "\n");
    w(path.join(base, "assertions", `owner-${t}.json`), { _meta: { what: `Statements accepted under ${dec} from the Phase 6.4 packet ${p.fingerprint}. Each says where something was studied or who did it, with its limit.`, terms: W }, records: S });
    w(path.join(base, "entities", `owner-${t}.json`), { _meta: { what: `Records the ${dec} statements name.` }, entities: E, sources: Q });
    for (const a of [path.join(base, "registry/approvals.json"), path.join(P.ROOT, "research/2026-12/heat-taxonomy/approvals.json")]) { const j = JSON.parse(fs.readFileSync(a, "utf8")); j.decisions[dec] = { date: r.decidedOn, scope: `${S.length} evidence statements from packet ${p.fingerprint}`, by: "the site owner (non-personal record)" }; Object.assign(j.records, A); w(a, j); }
    console.log("written; now raise the edition in data/taxonomy/release.json and rebuild");
  },
  release() {
    const T = P.L.load(), appr = new Set(T.assertions.filter(a => a.status === "approved" && ((T.approvals.records || {})[a.id] || {}).hash === P.L.statementHash(a)).map(a => a.id)), pub = published().map(a => a.id);
    const extra = pub.filter(x => !appr.has(x)), held = [...appr].filter(x => !pub.includes(x)); if (extra.length) throw new Error(`published without a bound approval: ${extra.join(", ")}`);
    const leak = has("candidates.json") ? read("candidates.json").rows.map(c => c.id).filter(id => /^c64-/.test(id) && !pub.includes("assertion:" + id)) : [], hit = []; const walk = d => { for (const x of fs.readdirSync(d, { withFileTypes: true })) { const q = path.join(d, x.name); if (x.isDirectory()) walk(q); else if (/\.(html|json|md|csv|ttl|jsonld|js|txt)$/.test(x.name)) { const t = fs.readFileSync(q, "utf8"); if (leak.some(id => t.includes(id))) hit.push(path.relative(P.ROOT, q)); } } };
    walk(path.join(P.ROOT, "evidence/heat-taxonomy")); for (const x of ["llms-full.txt", "llms.txt", "for-ai.json"]) if (leak.some(id => fs.readFileSync(path.join(P.ROOT, x), "utf8").includes(id))) hit.push(x); if (hit.length) throw new Error("a private proposal is in a served file: " + hit.join(", "));
    console.log(`${pub.length} statements public, all bound to a decision.${held.length ? " Approved and held by a check: " + held.join(", ") + "." : ""} No undecided or held proposal is in a served file.\nNothing new to release until a decision accepts a proposal; the edition number stays.`); done("release", { say: `${pub.length} public` });
  },
  intake() { const before = has("inventory.json") ? read("inventory.json").at : "never"; CMD.inventory(); const i = read("inventory.json"), ch = i.studies.filter(s => i.changed.includes(s.key)); console.log(`Since ${before}:`); for (const s of ch) console.log(`  ${s.answer}: ${s.title} (${s.source || "no staged source"})`); console.log(ch.length ? "Write proposals for the ones that fit into input/candidates-src.js, then resume." : "Nothing new to read."); },
  resume() { let n = nextStep(state()); if (!n) return console.log("Every step is up to date. The next move is a decision on the packet: " + f("packet.md")); while (n) { console.log(`\n== ${n}`); CMD[n]([]); const m = nextStep(state()); if (m === n) throw new Error(`${n} did not complete`); n = m; } }
};
if (require.main === module) { const [c, ...a] = process.argv.slice(2); if (!CMD[c]) { console.error("phase64: one of " + Object.keys(CMD).join(", ")); process.exit(2); } try { if (c !== "status") lock(); CMD[c](a); } catch (e) { console.error("phase64: " + e.message); process.exitCode = 1; } }
module.exports = { DIR };
