// Phase 6.4: the pure rules behind the graph's private pipeline (tools/taxonomy/phase64.js). Everything here reads the
// checkout only, so a fresh clone gives the same answers; candidate wording and working state live outside the checkout.
//   studies()      every row of the Evidence map, joined into distinct studies by DOI, PMC number, PMID or title
//   claims63()     every line of the Phase 6.3 reading, with its check
//   endpoint(id)   what a statement can point at, resolved from the site's own records and never from the proposal
//   check(c, X)    every reason a candidate is refused; an empty list means ready for a person's decision, never approved
"use strict";
const fs = require("fs"), path = require("path"), crypto = require("crypto");
const ROOT = path.join(__dirname, "..", "..");
const J = p => JSON.parse(fs.readFileSync(path.join(ROOT, p), "utf8"));
const canon = v => Array.isArray(v) ? v.map(canon) : v && typeof v === "object" ? Object.fromEntries(Object.keys(v).sort().map(k => [k, canon(v[k])])) : v;
const sha = o => crypto.createHash("sha256").update(typeof o === "string" ? o : JSON.stringify(canon(o))).digest("hex").slice(0, 16);
const SG = require("../source-gate.js"), G = require("./graph-schema-62a.js"), L = require("./lib.js");

// ---- study identity ----
const normTitle = t => String(t || "").toLowerCase().normalize("NFKD").replace(/[^a-z0-9]+/g, " ").trim();
function idsOf(url, title) {
  const u = decodeURIComponent(String(url || "")), out = [];
  const doi = u.match(/10\.\d{4,9}\/[^\s?#"]+/); if (doi) out.push("doi:" + doi[0].toLowerCase().replace(/(\/full(text)?|\/abstract|\/pdf|\.pdf)$/, ""));
  const pmc = u.match(/PMC(\d+)/i); if (pmc) out.push("pmc:" + pmc[1]);
  const pmid = u.match(/pubmed(?:\.ncbi\.nlm\.nih\.gov)?\/(\d+)|\/MED\/(\d+)/i); if (pmid) out.push("pmid:" + (pmid[1] || pmid[2]));
  out.push("url:" + u.toLowerCase().replace(/^https?:\/\/(www\.)?/, "").replace(/\/$/, ""));
  const t = normTitle(title); if (t.length > 25) out.push("title:" + t.slice(0, 70));
  return out;
}
function joinStudies(rows, staged) {
  const parent = new Map(), find = k => { while (parent.get(k) !== k) k = parent.get(k); return k; }, add = k => { if (!parent.has(k)) parent.set(k, k); return k; }, join = (a, b) => { a = find(add(a)); b = find(add(b)); if (a !== b) parent.set(b, a); };
  const link = r => { const k = idsOf(r.url, r.title); (r.check ? k.concat(idsOf(r.check)) : k).forEach((x, i, a) => i ? join(a[0], x) : add(x)); return k[0]; };
  const rk = rows.map(link), sk = staged.map(link), by = new Map();
  rows.forEach((r, i) => { const k = find(rk[i]); if (!by.has(k)) by.set(k, { rows: [], sources: [] }); by.get(k).rows.push(r); });
  staged.forEach((s, i) => { const g = by.get(find(sk[i])); if (g) g.sources.push(s); });
  return [...by.values()].map(g => {
    const s = g.sources.slice().sort((a, b) => (b.ok ? 2 : b.opened ? 1 : 0) - (a.ok ? 2 : a.opened ? 1 : 0) || (a.id < b.id ? -1 : 1)), r = g.rows[0];
    return { key: "st-" + sha(idsOf(r.url, r.title).find(x => /^(doi|pmc|pmid)/.test(x)) || normTitle(r.title)), title: r.title, by: r.by, year: r.year, grade: r.grade, where: r.where, limit: r.limit, url: r.url, cycles: [...new Set(g.rows.map(x => x.cycle))], rows: g.rows.length,
      source: s[0] ? s[0].id : null, sources: s.map(x => x.id), state: !s[0] ? "not staged" : s[0].ok ? "passed" : s[0].opened ? "opened, some words not found" : "not opened" };
  });
}
const studies = () => joinStudies(J("evidence-map/studies.json").studies, SG.all());
const claims63 = () => require("../../research/2026-12/phase-63/claims.js").LINES.map(l => ({ key: l.key, phase: l.phase, src: l.src, page: l.page, text: l.text, terms: l.terms, ok: SG.found(l.src, l.terms) }));

// ---- passages: the checked source's own sentences, as the source check kept them ----
const EX = new Map();
function passage(src) {
  const r = SG.get(src); if (!r) return "";
  if (!EX.has(r.batch)) { let j = {}; try { j = J(`data/inbox/${r.batch}/_excerpts.json`); } catch (e) { /* the batch keeps no excerpts */ } EX.set(r.batch, j); }
  const j = EX.get(r.batch), e = j[src] || Object.values(j).find(x => x && x.url === r.url) || {};
  return [r.title, ...Object.keys(r.terms || {}).filter(t => r.terms[t]), ...(e.around || [])].join(" \n ");
}
const flat = t => String(t || "").toLowerCase().replace(/[\u2010-\u2015\u2212]/g, "-").replace(/[\u2018\u2019]/g, "'").replace(/\u00b7/g, ".").replace(/\s+/g, " ");

// ---- endpoints ----
let ROWS = null;
function rowsOf(name) {
  if (!ROWS) ROWS = new Map();
  if (!ROWS.has(name)) { const c = require("./collections.js").COLLECTIONS.find(x => x.name === name); ROWS.set(name, c ? new Map(c.load().rows.map(r => [r.id, r])) : null); }
  return ROWS.get(name);
}
let CON = null;
const concepts = () => CON || (CON = new Map(J("data/taxonomy/concepts/approved.json").concepts.map(c => [c.id, c])));
// what an id is, read from the vocabulary, the source register or the site's own collections; null when nothing holds it
function endpoint(id) {
  const s = String(id || ""), facet = x => (concepts().get(x) || {}).dimension;
  if (/^CS-C-\d{6}$/.test(s)) { const c = concepts().get(s); return c ? { id: s, label: c.label, classes: G.classesOf(s, facet), facet: c.dimension } : null; }
  const k = s.indexOf(":"); if (k < 0) return null;
  const col = s.slice(0, k), rid = s.slice(k + 1);
  if (col === "study") { const r = SG.get(rid); return r && r.ok ? { id: s, label: r.title, classes: ["study"], url: r.url } : null; }
  if (col === "instruments") { const e = L.load().entities.find(x => x.id === s); return e ? { id: s, label: e.label, classes: ["instrument"] } : null; }
  const m = rowsOf(col === "solution" ? "solutions" : col), r = m && m.get(rid); if (!r) return null;
  return { id: s, label: r.rec.label || r.rec.name || r.rec.title || rid, classes: G.classesOf(s, facet), status: r.rec.status || null, file: r.file, locator: r.locator };
}

// ---- the check ----
const key = c => [c.subject, c.predicate, c.object].join(" ");
const MEANS = ["subject", "predicate", "object", "claim", "scope", "period", "geography", "population", "comparator", "measure", "estimate", "design", "evidenceKind", "certainty", "limitation", "refs", "read"];
const fingerprint = c => sha([MEANS.map(k => c[k] === undefined ? null : c[k]), (c.refs || []).map(r => sha(flat(passage(r.sourceId))))]);
// refused whatever the source says, because a decision or a definition already settles it
const REFUSED = [
  { why: "CS-C-000093 to CS-C-000027 stays excluded by decision", test: c => [c.subject, c.object].sort().join() === "CS-C-000027,CS-C-000093" },
  { why: "a warning reaching people is not a lower exposure or an avoided death", test: c => c.predicate === "reducesExposureTo" && /^CS-C-000(104|121|122|123)$/.test(c.subject) },
  { why: "avoided illness and death is not an observed outcome of any one plan while the studies disagree", test: c => c.predicate === "observedIn" && c.subject === "CS-C-000200" },
  { why: "a public health threshold is not an insurance trigger", test: c => [c.subject, c.object].includes("CS-C-000171") && /threshold/i.test(c.claim || "") }
];
const PLANNED = /\b(will (be|take|provide|install|open|fund|run)|plans? to|planned|proposed|intends?|to be (built|installed|funded)|aims? to|target(s|ed)?)\b/i;
const ROLE_WORDS = { finances: /\b(fund(ed|s|ing)?|financ\w+|grants?|supported by|paid|budget|sending|allocat\w+)\b/i, implements: /\b(implement\w*|install\w*|fitted|operat(es|ed)|opened|set up|introduced|distribut\w+|carried out|led by|partnered)\b/i, maintains: /\b(maintain\w*|maintenance|upkeep|servic(es|ed|ing)|repaints?|repaired)\b/i };
const EFFECT = /\b(proves?|proven|shows? that .{0,60}\bworks?|prevents?|saves? lives|saved lives|protects? (people|workers|women)|eliminates?|guarantees?)\b/i;
const HARM = /\b(death|deaths|mortality|died)\b/i;
const numbers = t => (String(t || "").match(/\d[\d,]*(?:\.\d+)?/g) || []).map(x => x.replace(/,$/, ""));

// c: a candidate. X: { all: other candidates, published: public statements, conflicts }. Returns the reasons it is refused.
function check(c, X) {
  X = X || {}; const out = [], refs = c.refs || [], S = endpoint(c.subject), O = endpoint(c.object), end = X.endpoint;
  const s = (end && end(c.subject)) || S, o = (end && end(c.object)) || O;
  if (!/^c64-[a-z0-9-]+$/.test(c.id || "") && !/^h63c-\d\d$/.test(c.id || "")) out.push("the id is not a Phase 6.4 or 6.3C candidate id");
  if (c.state !== "candidate" || c.decision) out.push("a candidate carries no decision or approval of its own");
  if (!s) out.push(`${c.subject} is not an approved term or a record the site holds`);
  if (!o) out.push(`${c.object} is not an approved term or a record the site holds`);
  for (const r of REFUSED) if (r.test(c)) out.push(r.why);
  if (s && o) out.push(...G.validate(Object.assign({}, c, { subject: { id: c.subject, classes: s.classes }, object: { id: c.object, classes: o.classes } })));
  for (const f of ["claim", "scope", "period", "geography", "design", "limitation"]) if (!String(c[f] || "").trim()) out.push(`no ${f}`);
  if (String(c.limitation || "").length < 20) out.push("the limitation is not stated in words");
  // sources
  const text = (X.passage || passage), body = flat(refs.map(r => text(r.sourceId)).join(" \n "));
  for (const r of refs) { if (!r.locator) out.push(`${r.sourceId}: no locator`); if (!(r.terms || []).length) out.push(`${r.sourceId}: no words named`); else if (!(X.found || SG.found)(r.sourceId, r.terms)) out.push(`${r.sourceId}: the source check did not find every word it rests on`); }
  if (/^study:/.test(c.object) && c.predicate === "studiedIn" && !refs.some(r => "study:" + r.sourceId === c.object)) out.push("the study named is not among the sources");
  // every figure is the source's own, with its unit beside it
  // (a figure read elsewhere in the paper is allowed only with a note of where; the packet shows that note)
  const have = new Set(numbers(body).concat(refs.map(r => String((SG.get(r.sourceId) || {}).year || "")), Object.keys(c.read || {})).map(x => x.replace(/,/g, "")));
  for (const n of new Set([c.claim, c.scope, c.period].flatMap(numbers))) if (n.length > 1 && !have.has(n.replace(/,/g, ""))) out.push(`${n} is not in the passage the source check kept`);
  if (c.estimate) { const q = flat(c.estimate.quote), v = String(c.estimate.value);
    if (!q || !body.includes(q)) out.push("the estimate's words are not in the source");
    else { if (!q.replace(/,/g, "").includes(v.replace(/,/g, "").toLowerCase())) out.push("the estimate's value is not in its quoted words"); if (!q.includes(flat(c.estimate.unit))) out.push("the estimate's unit is not in its quoted words"); } }
  // what was measured
  if (HARM.test(c.claim || "") && !HARM.test(c.measure || "")) out.push("the claim speaks of deaths and the study measured something else");
  if (EFFECT.test(c.claim || "")) out.push("the claim is worded as proof of protection");
  if (c.predicate === "contributesTo" && ["association", "simulation", "projection"].includes(c.evidenceKind)) out.push("this link reads as one cause of, and the evidence is " + (c.evidenceKind === "association" ? "an association" : "a model"));
  if (["simulation", "projection"].includes(c.evidenceKind) && !/\b(model\w*|simulat\w*|estimat\w*|chamber|laboratory)\b/i.test(c.claim || "")) out.push("a modelled result says so in its claim");
  if (c.local === true && c.transfer !== "local") out.push("a result from another place is offered as local");
  // who did what
  if (ROLE_WORDS[c.predicate]) {
    const q = flat(c.roleQuote);
    if (!q || !body.includes(q)) out.push(`no words in the source say who ${({ finances: "pays", implements: "carries it out", maintains: "keeps it running" })[c.predicate]}`);
    else { if (!ROLE_WORDS[c.predicate].test(c.roleQuote)) out.push("the words quoted name a different role"); if (PLANNED.test(c.roleQuote)) out.push("the words quoted describe a plan, not something done"); }
    if (c.actorName && q && !q.includes(flat(c.actorName))) out.push("the words quoted do not name the organisation");
    const st = o && o.status; if (st && ["planned", "proposed", "announced"].includes(st)) out.push(`the record says ${st}, so nothing has been carried out or paid for yet`);
  }
  // identity
  const others = (X.all || []).filter(x => x !== c && x.id !== c.id);
  if (others.some(x => key(x) === key(c))) out.push("another candidate makes the same link");
  if ((X.published || []).some(x => key({ subject: String(x.subject).replace(/^solutions:/, "solution:"), predicate: x.predicate, object: x.object }) === key(c))) out.push("the published edition already makes this link");
  if (X.studyKey && /^study:/.test(c.object)) { const k = X.studyKey(c.object); if (k && others.some(x => x.subject === c.subject && x.predicate === c.predicate && x.object !== c.object && X.studyKey(x.object) === k)) out.push("another candidate rests on the same study under a second address"); }
  for (const id of c.conflicts || []) if (!(X.all || []).some(x => x.id === id)) out.push(`the disagreement names ${id}, which is not a candidate`);
  return [...new Set(out)];
}

// ---- decisions ----
// A packet is fixed by its fingerprint. A response counts only when it names that fingerprint, its members, who decided
// and where; the blank template can never pass.
const packetPrint = p => sha([p.members.map(m => [m.id, m.fingerprint]), (p.terms || []).map(t => [t.id, t.fingerprint])]);
const CHOICES = ["accept", "narrow", "reject", "defer"];
function readResponse(p, r, current) {
  const out = [];
  if (!r || r.packet !== p.fingerprint) out.push("the response names a different packet");
  if (packetPrint(p) !== p.fingerprint) out.push("the packet was changed after it was made");
  for (const f of ["decidedBy", "decidedOn", "where"]) if (!r || !String(r[f] || "").trim() || /[<>]|fill in|your name/i.test(r[f])) out.push(`${f} is still blank or a placeholder`);
  if (r && r.decidedOn && !/^\d{4}-\d{2}-\d{2}$/.test(r.decidedOn)) out.push("decidedOn is not a date");
  const mem = new Map(p.members.concat(p.terms || []).map(m => [m.id, m])), D = (r && r.decisions) || {};
  for (const [id, d] of Object.entries(D)) {
    const m = mem.get(id); if (!m) { out.push(`${id} is not in this packet`); continue; }
    if (!CHOICES.includes(d.choice)) out.push(`${id}: choose one of ${CHOICES.join(", ")}`);
    if (d.choice === "accept" && m.recommendation === "hold") out.push(`${id}: held for a reason the packet gives; narrow it first`);
    if (d.choice === "narrow" && !(d.changes && Object.keys(d.changes).length)) out.push(`${id}: a narrowing says what changes`);
    if (current && current.get(id) !== m.fingerprint) out.push(`${id} changed after the packet was made`);
  }
  if (!Object.keys(D).length) out.push("no decisions recorded");
  return out;
}
// an accepted candidate as the taxonomy stores it: the statement, the records it names and the sources behind it
function asStored(c, decision) {
  const E = id => { if (/^CS-C-/.test(id)) return null; const e = endpoint(id), col = id.split(":")[0], rid = id.slice(col.length + 1), r = col === "study" ? SG.get(rid) : null;
    return { id, collection: col, type: e.classes[0], label: e.label, originalId: rid, source: r ? { file: `data/inbox/${r.batch}/sources.json`, locator: `id=${rid}` } : { file: e.file, locator: e.locator } }; };
  const statement = { id: "assertion:" + c.id, subject: c.subject, predicate: c.predicate, object: c.object, scope: c.scope, period: c.period, claim: c.claim, certainty: "documented", limitation: c.limitation, status: "approved",
    refs: c.refs.map(r => ({ sourceId: r.sourceId, locator: r.locator })), version: "0.1.0", reviewRef: decision };
  const sources = c.refs.map(r => { const s = SG.get(r.sourceId); return { id: s.id, kind: "staged", title: s.title, publisher: s.publisher || "", year: +s.year || null, url: s.url, batch: s.batch, checked: "passed" }; });
  return { statement, entities: [E(c.subject), E(c.object)].filter(Boolean), sources, terms: Object.fromEntries(c.refs.map(r => [r.sourceId, r.terms])), approval: { kind: "statement", hash: L.statementHash(statement), decision } };
}
module.exports = { ROOT, J, canon, sha, flat, normTitle, idsOf, joinStudies, studies, claims63, passage, endpoint, concepts, key, fingerprint, check, packetPrint, readResponse, asStored, CHOICES, SG, G, L };
