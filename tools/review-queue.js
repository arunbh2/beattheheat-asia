#!/usr/bin/env node
// Common Shade: joins review queues that several runs wrote apart. The daily sweep reads one seventh of the network a
// day, and a weekly job can run twice, so the same cycle can sit in several open pull requests. This file holds the one
// set of rules for putting them together, shared by the workflows and by tools/check-review-queue.js:
//   - an organisation keeps its latest read in the cycle, and never loses its last successful one
//   - a page that did not open, or lost words an earlier read found, never replaces a read that worked
//   - leads join by address or DOI, never by title; a second round of a call or a moved deadline stays visible
//   - a decision a person wrote is never replaced
//   - joining the same parts twice changes nothing
// It reads and writes files in the checkout only, decides nothing and publishes nothing.
//
//   node tools/review-queue.js sweep <part-dir> [<part-dir> ...]   each part holds data/funding/... as one run left it
//   node tools/review-queue.js leads <file.json> <part.json> [...]  a weekly leads file (Signals, funding, evidence)
//   node tools/review-queue.js seen <seen.json> <part.json> [...]   the evidence queue's list of studies already screened
"use strict";
const fs = require("fs"), path = require("path");
const TRACK = /^(utm_.*|fbclid|gclid|mc_cid|mc_eid|ref|source)$/i;

// one address, however it was copied; a DOI in any form is the DOI
const doi = s => { const m = String(s || "").match(/\b10\.\d{4,9}\/[^\s"<>?#]+/); return m ? m[0].toLowerCase().replace(/[).,;]+$/, "").replace(/v\d+(\.full(\.pdf)?)?$/, "") : null; };
function key(lead) {
 const d = doi(lead.doi) || doi(lead.url); if (d) return "doi:" + d;
 try {
  const u = new URL(lead.url); [...u.searchParams.keys()].filter(k => TRACK.test(k)).forEach(k => u.searchParams.delete(k)); u.searchParams.sort();
  return "url:" + u.hostname.replace(/^www\./, "").toLowerCase() + u.pathname.replace(/\/+$/, "") + u.search;
 } catch (e) { return "id:" + (lead.id || lead.title || JSON.stringify(lead)); }
}
const decided = d => d && d !== "pending";
const dl = l => l.deadline || l.deadline_text || l.closes || null;

// two readings of one lead: the later reading's facts, a person's decision whichever reading holds it, a moved deadline kept
function joinLead(a, b) {
 const out = Object.assign({}, a); Object.entries(b).forEach(([k, v]) => { if (v !== null && v !== undefined && v !== "") out[k] = v; });
 if (decided(a.decision)) ["decision", "review", "note", "reason"].forEach(k => { if (a[k] !== undefined) out[k] = a[k]; });
 const past = [...(a.earlier_deadlines || []), ...(b.earlier_deadlines || [])]; if (dl(a) && dl(b) && dl(a) !== dl(b)) past.push(dl(a));
 const keep = [...new Set(past)].filter(x => x !== dl(out)); if (keep.length) out.earlier_deadlines = keep; else delete out.earlier_deadlines;
 return out;
}
function joinLeads(lists) {
 const at = new Map(); lists.forEach(list => (list || []).forEach(l => { const k = key(l); at.set(k, at.has(k) ? joinLead(at.get(k), l) : l); }));
 return [...at.values()];
}

const GOOD = new Set(["candidates", "none", "found"]);
const later = (a, b) => (a || "") >= (b || "") ? a : b;
function joinOrg(a, b) {
 if (!a) return b; if (!b) return a;
 let [old, now] = a.cycle !== b.cycle ? (a.cycle < b.cycle ? [a, b] : [b, a]) : (a.attempted || "") <= (b.attempted || "") ? [a, b] : [b, a];
 if (a.cycle === b.cycle && GOOD.has(old.status) && !GOOD.has(now.status)) [old, now] = [now, old]; // an outage never hides a read that worked
 const out = Object.assign({}, now), ls = later(old.last_success, now.last_success) || null;
 out.last_success = ls; out.last_success_status = (ls === now.last_success ? now : old).last_success_status || null;
 if (a.cycle === b.cycle) { const r = [now, old].find(x => x.reviewed); if (r) { out.reviewed = r.reviewed; out.review_note = r.review_note; } }
 return out;
}
// ledgers in any order: the newest cycle leads, and organisations not read in it keep their latest cycle
function joinLedgers(ledgers) {
 const L = ledgers.filter(Boolean), out = Object.assign({}, L[0], { orgs: {} });
 L.forEach(x => { if (x.cycle && (!out.cycle || x.cycle.id > out.cycle.id)) out.cycle = x.cycle; else if (x.cycle && out.cycle && x.cycle.id === out.cycle.id && x.cycle.started < out.cycle.started) out.cycle = x.cycle; out.updated = later(out.updated, x.updated); });
 [...new Set(L.flatMap(x => Object.keys(x.orgs || {})))].forEach(id => { out.orgs[id] = L.reduce((p, x) => joinOrg(p, (x.orgs || {})[id]), null); });
 return out;
}
function joinSweeps(files) {
 const F = files.filter(Boolean); if (!F.length) return null; const orgs = {};
 F.forEach(f => Object.entries(f.orgs || {}).forEach(([id, l]) => { orgs[id] = joinLeads([orgs[id], l]); }));
 return Object.assign({}, F[0], { orgs: Object.fromEntries(Object.entries(orgs).sort(([a], [b]) => a < b ? -1 : 1)) });
}

// the source check's readings of listings: a later reading replaces an earlier one only when it asked for the same words and lost none
const found = e => Object.entries((e && e.found) || {}).filter(([, v]) => v).map(([k]) => k);
const worked = e => /^(OK|REDIRECT)$/.test((e && e.status) || "");
function betterRead(a, b) {
 if (!a) return b; if (!b || (b.checked || "") < (a.checked || "")) return a;
 const has = new Set(found(b)), asked = new Set(Object.keys(b.found || {}));
 return (worked(a) && !worked(b)) || found(a).some(t => !has.has(t)) || Object.keys(a.found || {}).some(t => !asked.has(t)) ? a : b;
}
function joinChecks(parts) { // {excerpts, sources, links}
 const P = parts.filter(p => p && p.excerpts), ex = {}, from = {};
 P.forEach((p, i) => Object.keys(p.excerpts).forEach(id => { const w = betterRead(ex[id], p.excerpts[id]); if (w !== ex[id]) { ex[id] = w; from[id] = i; } }));
 const ids = [...new Set(P.flatMap(p => p.sources.map(s => s.id)))], byId = P.map(p => Object.fromEntries(p.sources.map(s => [s.id, s])));
 // the first part (the checkout) owns what a source is asked for; a run adds only the archived copy its reading used
 const sources = ids.map(id => { const own = byId.find(b => b[id])[id], got = id in from && byId[from[id]][id]; return got && got.archive ? Object.assign({}, own, { archive: got.archive }) : own; });
 const links = JSON.parse(JSON.stringify(P[0].links)); links._terms = links._terms || {};
 sources.forEach(s => { const i = from[s.id]; if (i === undefined) return; const l = P[i].links; if (l[s.url] !== undefined) links[s.url] = l[s.url]; if ((l._terms || {})[s.url]) links._terms[s.url] = l._terms[s.url]; });
 return { excerpts: ex, sources, links };
}

// a weekly leads file: its own run's record of what was searched, every lead of every run, and no decision lost
function joinRuns(files) {
 const F = files.filter(Boolean), last = F[F.length - 1], out = Object.assign({}, F[0], last, { candidates: joinLeads(F.map(f => f.candidates)) });
 const wide = F.map(f => f.run).filter(r => r && r.since).sort((a, b) => a.since < b.since ? -1 : 1)[0]; if (wide && last.run) out.run = Object.assign({}, last.run, { since: wide.since, days: Math.max(...F.map(f => (f.run || {}).days || 0)) });
 if (F.some(f => f.status_changes)) out.status_changes = [...new Map(F.flatMap(f => f.status_changes || []).map(c => [c.id, c])).values()];
 return out;
}
module.exports = { doi, key, joinLead, joinLeads, joinOrg, joinLedgers, joinSweeps, betterRead, joinChecks, joinRuns };

if (require.main === module) {
 const ROOT = path.join(__dirname, ".."), [cmd, ...a] = process.argv.slice(2);
 const read = f => fs.existsSync(f) ? JSON.parse(fs.readFileSync(f, "utf8")) : null, write = (f, j, n = 1) => { fs.mkdirSync(path.dirname(f), { recursive: true }); fs.writeFileSync(f, JSON.stringify(j, null, n) + "\n"); };
 if (cmd === "sweep" && a.length) {
  const dirs = [ROOT, ...a], led = "data/funding/coverage.json", cand = "data/funding/candidates", ib = "data/inbox/2026-11-funding-opps";
  write(path.join(ROOT, led), joinLedgers(dirs.map(d => read(path.join(d, led)))));
  const names = new Set(dirs.flatMap(d => fs.existsSync(path.join(d, cand)) ? fs.readdirSync(path.join(d, cand)).filter(f => /^sweep-\d{4}-\d{2}-\d{2}\.json$/.test(f)) : []));
  // a cycle already reviewed and closed stays as it was: only the parts' newest cycle, or one the checkout never had, is written
  const newest = [...names].filter(n => a.some(d => fs.existsSync(path.join(d, cand, n)))).sort().pop();
  [...names].filter(n => n === newest || !fs.existsSync(path.join(ROOT, cand, n))).forEach(n => write(path.join(ROOT, cand, n), joinSweeps(dirs.map(d => read(path.join(d, cand, n))))));
  const C = joinChecks(dirs.map(d => ({ excerpts: read(path.join(d, ib, "_excerpts.json")), sources: read(path.join(d, ib, "sources.json")), links: read(path.join(d, ib, "link-check.json")) })));
  write(path.join(ROOT, ib, "_excerpts.json"), C.excerpts); write(path.join(ROOT, ib, "sources.json"), C.sources); write(path.join(ROOT, ib, "link-check.json"), C.links);
  console.log(`joined ${a.length} part(s): ${names.size} leads file(s), the coverage ledger and the listing checks`);
 } else if (cmd === "leads" && a.length > 1) {
  const j = joinRuns(a.map(read)); write(a[0], j); console.log(`${a[0]}: ${j.candidates.length} lead(s), ${j.candidates.filter(c => decided(c.decision)).length} already decided`);
 } else if (cmd === "seen" && a.length > 1) {
  const S = a.map(read).filter(Boolean); const keys = [...new Set(S.flatMap(s => s.keys))].sort(); write(a[0], { about: S[0].about, keys }, 0); console.log(`${keys.length} studies already screened`);
 } else { console.error("usage: review-queue.js sweep <part-dir>... | leads <file> <part>... | seen <file> <part>..."); process.exit(1); }
}
