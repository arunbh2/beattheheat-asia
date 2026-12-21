// Common Shade: the rules of evidence reconciliation (Phase 6.3J), shared by the command line (cli.js), the weekly job and
// tools/check-reconcile.js. Pure functions only: no files, no network. A change is a reason to look again, never a verdict.
"use strict";
const crypto = require("crypto");
const sha = s => crypto.createHash("sha256").update(typeof s === "string" ? s : stable(s)).digest("hex");
function stable(x) { return JSON.stringify(x, (k, v) => v && typeof v === "object" && !Array.isArray(v) ? Object.fromEntries(Object.entries(v).sort(([a], [b]) => a < b ? -1 : 1)) : v); }
const norm = s => String(s || "").toLowerCase().replace(/[’‘]/g, "'").replace(/[“”]/g, '"').replace(/\s+/g, " ").trim();

// ---- identity: one work, however it was reached ----
const TRACK = /^(utm_\w+|fbclid|gclid|mc_cid|mc_eid|igshid)$/i;   // only parameters that never select a different document
function normUrl(u) {
  let x; try { x = new URL(String(u).trim()); } catch (e) { return ""; }
  if (!/^https?:$/.test(x.protocol)) return "";
  const arch = x.href.match(/^https?:\/\/web\.archive\.org\/web\/\d+(?:[a-z]{2}_)?\/(https?:.*)$/i); if (arch) return normUrl(arch[1]);
  [...x.searchParams.keys()].filter(k => TRACK.test(k)).forEach(k => x.searchParams.delete(k));
  const q = x.searchParams.toString();
  return (x.host.toLowerCase().replace(/^www\./, "") + x.pathname.replace(/\/+$/, "") + (q ? "?" + q : "")).replace(/%28/g, "(").replace(/%29/g, ")");
}
function doiOf(u) {
  let s = String(u || ""); try { s = decodeURIComponent(s); } catch (e) {}
  const m = s.match(/\b(10\.\d{4,9}\/[^\s?#&"<>]+)/); if (m) return m[1].replace(/\/(full|abstract|pdf|epdf|fulltext)$/i, "").replace(/[.,;)]+$/, t => (m[1].match(/\(/g) || []).length > (m[1].slice(0, -t.length).match(/\)/g) || []).length ? t : "").toLowerCase();
  const n = s.match(/nature\.com\/articles\/(s\d{5}-\d{3}-\d+-\w+)/i); return n ? "10.1038/" + n[1].toLowerCase() : "";
}
const pmcOf = u => (String(u || "").match(/\b(PMC\d{4,})\b/i) || [, ""])[1].toUpperCase();
const pmidOf = u => (String(u || "").match(/pubmed\.ncbi\.nlm\.nih\.gov\/(\d+)/) || String(u || "").match(/europepmc\.org\/article\/MED\/(\d+)/i) || String(u || "").match(/EXT_ID(?::|%3A)(\d+)/i) || [, ""])[1];
function keysOf(s) {   // every identifier a record carries; a verified identifier comes before an address
  const k = [], d = doiOf(s.doi || "") || doiOf(s.url), p = pmcOf(s.url), m = s.pmid || pmidOf(s.url);
  if (d) k.push("doi:" + d); if (p) k.push("pmc:" + p); if (m) k.push("pmid:" + m); const u = normUrl(s.url); if (u) k.push("url:" + u);
  return k;
}
const titleKey = t => norm(t).replace(/<[^>]+>/g, "").replace(/[^\p{L}\p{N}]+/gu, " ").trim();
// works(records, aliases): groups records that share an identifier, plus reviewed merges, less reviewed splits. A split wins
// over every automatic match, so a wrong merge can be undone without touching either record.
function works(records, aliases) {
  aliases = aliases || {}; const par = {}, find = x => par[x] === x ? x : (par[x] = find(par[x])); records.forEach(r => { par[r.id] = r.id; });
  const barred = new Set((aliases.split || []).flatMap(s => s.ids.flatMap(a => s.ids.filter(b => b !== a).map(b => a + "|" + b)))), group = {}; records.forEach(r => { group[r.id] = [r.id]; });
  const join = (a, b) => { const x = find(a), y = find(b); if (x === y) return true; if (group[x].some(i => group[y].some(j => barred.has(i + "|" + j)))) return false; const [k, o] = x < y ? [x, y] : [y, x]; par[o] = k; group[k] = group[k].concat(group[o]); return true; };
  const by = {}; records.forEach(r => keysOf(r).forEach(k => { (by[k] = by[k] || []).push(r.id); }));
  Object.values(by).forEach(ids => ids.slice(1).forEach(i => join(ids[0], i)));
  (aliases.merge || []).forEach(m => m.ids.slice(1).forEach(i => { if (par[i] && par[m.ids[0]]) join(m.ids[0], i); }));
  const out = {}; records.forEach(r => { const w = find(r.id); (out[w] = out[w] || { id: w, records: [], keys: [] }).records.push(r.id); out[w].keys.push(...keysOf(r)); });
  Object.values(out).forEach(w => { w.records.sort(); w.keys = [...new Set(w.keys)].sort(); }); return out;
}
// same title and year at different identifiers: a possible edition, mirror or series; a person decides, nothing merges
function possibleDuplicates(records, W, aliases) {
  const of = {}; Object.values(W).forEach(w => w.records.forEach(r => { of[r] = w.id; })); const by = {}, done = new Set(((aliases || {}).split || []).map(s => [...s.ids].sort().join("|")));
  records.forEach(r => { const t = titleKey(r.title); if (t.length >= 30) (by[t + "|" + (r.year || "")] = by[t + "|" + (r.year || "")] || []).push(r.id); });
  return Object.values(by).map(ids => [...new Set(ids)]).filter(ids => new Set(ids.map(i => of[i])).size > 1 && !done.has([...ids].sort().join("|"))).map(ids => ids.sort());
}

// ---- passages: did the words a line rests on change? ----
function sentenceAt(t, i, len) {   // the sentence around a position, at most 260 characters each way
  let a = Math.max(0, i - 260), b = Math.min(t.length, i + len + 260); const L = t.slice(a, i), R = t.slice(i + len, b);
  const l = [...L.matchAll(/[.!?]["')\]]?\s+(?=[\p{Lu}\d"“(])/gu)].pop(); if (l) a += l.index + l[0].length; const r = R.match(/[.!?](?=["')\]]?\s+[\p{Lu}\d"“(]|\s*$)/u); if (r) b = i + len + r.index + 1;
  return t.slice(a, b).trim();
}
function sentences(t, term) { const n = String(t).replace(/\s+/g, " "), low = norm(n).length === n.trim().length ? norm(n) : n.toLowerCase(), s = n.trim(), k = norm(term), out = []; let i = -1; while (k && (i = low.indexOf(k, i + 1)) > -1 && out.length < 40) out.push(sentenceAt(s, i, k.length)); return [...new Set(out)]; }
const NUM = /[-−–]?\s?\d[\d,]*(?:\.\d+)?\s?(?:%|°\s?[CF]|percent|per cent|percentage points?|million|billion|crore|lakh|hours?|days?|years?|kW\w*|US\$|₹)?/gi;
const nums = s => (String(s).match(NUM) || []).map(x => x.replace(/[\s,]/g, "").replace(/[−–]/g, "-").replace(/percent$|percent$/i, "%").toLowerCase()).sort();
const NEG = /\b(no|not|never|without|neither|nor|cannot|none|unless|except|fails? to|n't)\b/gi;
function signals(a, b) { const s = []; if (stable(nums(a)) !== stable(nums(b))) s.push("a number, unit or sign"); if (stable((norm(a).match(NEG) || []).sort()) !== stable((norm(b).match(NEG) || []).sort())) s.push("a negation"); return s; }
const overlap = (a, b) => { const A = new Set(norm(a).split(" ")), B = new Set(norm(b).split(" ")); let n = 0; A.forEach(x => { if (B.has(x)) n++; }); return n / Math.max(1, Math.min(A.size, B.size)); };
// comparePassages(old passages, new text, terms): for each term found before. "same": its sentence is still there word for word;
// "changed": the term is there and no earlier sentence is; "missing": the term is gone
function comparePassages(around, now, terms) {
  const N = norm(now);
  return terms.map(term => { const old = [...new Set((around || []).flatMap(p => sentences(p, term)))], here = N.includes(norm(term));
    if (!old.length) return { term, state: here ? "present" : "missing", old: "", now: "" };
    const kept = old.filter(s => N.includes(norm(s))); if (kept.length) return { term, state: "same", lost: old.length - kept.length, old: kept[0], now: kept[0] };
    if (!here) return { term, state: "missing", old: old[0], now: "" };
    let best = { o: old[0], s: "", v: -1 }; const fresh = sentences(now, term); old.forEach(o => fresh.forEach(s => { const v = overlap(o, s); if (v > best.v) best = { o, s, v }; }));
    return { term, state: "changed", old: best.o, now: best.s, signals: signals(best.o, best.s) }; });
}
// what one reading of a page means. A page that did not open says nothing about its evidence.
function classify(prev, got, cmp) {
  if (!got.ok) return { event: got.status === 304 ? "unchanged" : [401, 403, 429, 999].includes(got.status) ? "blocked" : [404, 410].includes(got.status) ? "broken-link" : "unreachable", support: "not read" };
  if (got.wall) return { event: "blocked", support: "not read" };
  const gone = cmp.filter(c => c.state === "missing"), ch = cmp.filter(c => c.state === "changed");
  if (gone.length) return { event: "support-missing", support: "look again", terms: gone.concat(ch) };
  if (ch.length) return { event: "passage-changed", support: "look again", terms: ch, material: ch.some(c => c.signals.length) };
  if (got.moved) return { event: "moved", support: "holds" };
  return { event: prev && prev.hash && prev.hash !== got.hash ? "page-changed-passage-same" : "unchanged", support: "holds" };
}

// ---- tracing: from a source to its uses, and back ----
const CARRY = new Set(["supports", "derives", "uses", "exports"]);   // edges a change travels along; "related" and "context" never carry it
function reach(edges, starts, dir) {
  const next = {}; edges.filter(e => CARRY.has(e.type)).forEach(e => { const [a, b] = dir === "back" ? [e.to, e.from] : [e.from, e.to]; (next[a] = next[a] || []).push([b, e]); });
  const seen = new Set(starts), q = [...starts], hit = []; while (q.length) { const x = q.shift(); (next[x] || []).forEach(([y, e]) => { if (!seen.has(y)) { seen.add(y); q.push(y); hit.push({ id: y, via: e.type, from: x }); } }); } return hit;
}
function cycles(edges) {   // loops among derivations: a figure that ends up supporting itself
  const next = {}; edges.filter(e => CARRY.has(e.type)).forEach(e => (next[e.from] = next[e.from] || []).push(e.to)); const st = {}, out = [];
  Object.keys(next).forEach(root => { if (st[root]) return; const stack = [[root, 0]]; st[root] = 1; while (stack.length) { const f = stack[stack.length - 1], n = next[f[0]] || []; if (f[1] < n.length) { const y = n[f[1]++]; if (st[y] === 1) out.push(stack.map(s => s[0]).slice(stack.findIndex(s => s[0] === y)).concat(y)); else if (!st[y]) { st[y] = 1; stack.push([y, 0]); } } else { st[f[0]] = 2; stack.pop(); } } }); return out;
}

// ---- decisions ----
const ACTIONS = ["preserve", "add support", "narrow", "correct", "supersede", "withdraw", "reject", "defer", "investigate"];
const SENSITIVE = /workplace-heat-law|\/fund\/|insurance|paying-when-heat|heat-health|heat-and-disability|\/care-through|first-aid|csr/;
function priority(ev) {
  const shown = (ev.pages || []).length > 0, risky = (ev.pages || []).some(p => SENSITIVE.test(p));
  if (["retraction", "withdrawal", "expression_of_concern", "removal"].includes(ev.event)) return shown ? 1 : 3;
  if (["support-missing", "passage-changed"].includes(ev.event)) return !shown ? 3 : ev.material && risky ? 1 : ev.event === "support-missing" || ev.material ? 2 : 3;
  if (["correction", "erratum", "corrigendum", "new_version", "conflict", "clarification"].includes(ev.event)) return shown ? 2 : 3;
  return 3;
}
const changeId = ev => "chg-" + sha([ev.source, ev.event, ev.fingerprint || ""]).slice(0, 10);
const bindingOf = it => sha({ id: it.id, event: it.event, sources: it.sources, evidence: it.evidence, uses: it.uses }).slice(0, 16);   // the exact version, evidence and scope a decision was given for
function checkDecision(d, item) {
  const p = []; if (!item) return ["no open item with this change id"];
  if (!ACTIONS.includes(d.decision)) p.push(`decision is "${d.decision}"; use one of ${ACTIONS.join(", ")}`);
  if (!d.by || /\b(claude|gpt|assistant|bot|script|ai|automation)\b/i.test(d.by)) p.push("by: a named role or person decides; a program never does");
  if (d.withdrawn) p.push("withdrawn: write a new decision to apply it again");
  if (!d.receipt) p.push("receipt: where the decision was given (a message, a review or a merged pull request)");
  if (!/^\d{4}-\d{2}-\d{2}$/.test(d.date || "")) p.push("date: YYYY-MM-DD");
  if (d.binding !== item.binding) p.push("stale: the evidence or its uses changed after this decision was given; read the item again");
  if (["narrow", "correct", "supersede", "add support"].includes(d.decision) && !(d.edits || []).length) p.push(`${d.decision}: needs edits [{ file, old, new }] to the canonical input`);
  if (d.decision === "withdraw" && !(d.hold || []).length) p.push("withdraw: needs hold [source ids]");
  (d.edits || []).forEach(e => { if (!editable(e.file)) p.push(`${e.file}: not a canonical input (edit the data or text module, never a built page)`); if (!e.old || e.new === undefined) p.push(`${e.file}: old and new are both needed`); });
  return p;
}
const editable = f => /^(data\/(core|site|evidence|solutions|heat-economy|funding|living-knowledge|social-protection|national|city-ecosystems|heat-tools|kb)\/|research\/[^\s]+claims\.(js|json)$|tools\/[a-z0-9-]+-(text|words)\.js$)/.test(f) && !/\.\./.test(f) && !/taxonomy|_ledger|briefs\//.test(f);
// a publication date, a check date and an unknown stay three things
const tally = xs => xs.reduce((a, x) => (a[x] = (a[x] || 0) + 1, a), {});
module.exports = { sha, stable, norm, normUrl, doiOf, pmcOf, pmidOf, keysOf, titleKey, works, possibleDuplicates, sentences, signals, comparePassages, classify, reach, cycles, ACTIONS, priority, changeId, bindingOf, checkDecision, editable, tally, SENSITIVE };
