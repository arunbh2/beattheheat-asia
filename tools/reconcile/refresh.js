// Common Shade: the four readers of evidence reconciliation. Each keeps its own cursor and date of last success in state.json,
// saves after every request, and stops at the time limit with its queue kept, so the next run carries on where it stopped.
//   notices   Crossref, in batches: corrections, retractions and expressions of concern for every DOI the site has staged
//   pages     the oldest due sources: is the sentence each line rests on still there, word for word?
//   discover  one stream a run: addresses its catalogue lists now that were not listed before (tools/ingest-study/harvest.js seed)
//   cites     every four weeks, OpenAlex: new work on heat that cites a study the pages show
// A failed answer is recorded as a failure, never as "nothing found", and never moves a cursor.
"use strict";
const fs = require("fs"), path = require("path"), os = require("os"), { spawnSync } = require("child_process"), C = require("./core.js"), F = require("./fetch.js"), R = require("../source-read.js");
const day = d => (d || new Date()).toISOString().slice(0, 10), plus = (d, n) => day(new Date(Date.parse(d) + n * 864e5));
const ok = (P, n) => { P.last_ok = day(); P.failures = 0; delete P.error; delete P.next_retry; Object.assign(P, n || {}); }, bad = (P, e, wait) => { P.failures = (P.failures || 0) + 1; P.error = String(e.message || e).slice(0, 160); P.next_retry = plus(day(), Math.min(14, wait * P.failures)); };
const usesBy = ix => { const u = {}; ix.uses.forEach(x => { const s = x.source ? [x.source] : Object.keys((ix.claimBy[x.claim] || { rests: {} }).rests); s.forEach(i => { (u[ix.workOf[i] || i] = u[ix.workOf[i] || i] || new Set()).add(x.page); }); }); return u; };
const pagesOf = (ix, U, id) => [...(U[ix.workOf[id] || id] || [])].sort();
function event(X, ev) { ev.pages = pagesOf(X.ix, X.U, ev.source); ev.priority = C.priority(ev); ev.id = C.changeId(ev); const had = X.events.items[ev.id]; X.events.items[ev.id] = Object.assign({ first_seen: day() }, had, ev, { last_seen: day() }); if (!had) X.fresh.push(ev.id); return ev; }

// a study cited by its PubMed or PMC number carries no DOI, so the notices check would miss it: Europe PMC gives the pair once
async function ids(X) {
  const M = X.st.read("ids.json", { about: "PubMed and PMC numbers to DOIs, from Europe PMC; an empty value means Europe PMC lists none. Written by tools/reconcile/refresh.js.", doi: {} }), want = [...new Set(X.ix.sources.filter(s => !C.doiOf(s.doi || "") && !C.doiOf(s.url)).map(s => s.pmid || C.pmidOf(s.url) || C.pmcOf(s.url)).filter(Boolean).map(String))].filter(k => !(k in M.doi)); let got = 0;
  for (let i = 0; i < want.length && !X.late(); i += 25) { const part = want.slice(i, i + 25), q = part.map(k => /^PMC/.test(k) ? `PMCID:${k}` : `(EXT_ID:${k} AND SRC:MED)`).join(" OR "); X.count("europepmc"); const j = await F.json("https://www.ebi.ac.uk/europepmc/webservices/rest/search?format=json&resultType=lite&pageSize=100&query=" + encodeURIComponent(q), X.lim), R1 = j.resultList.result; part.forEach(k => { const r = R1.find(r => r.pmid === k || r.pmcid === k); if (r) { M.doi[k] = String(r.doi || "").toLowerCase(); if (r.doi) got++; } }); X.st.write("ids.json", M); await F.sleep(300); }
  X.ix.sources.forEach(s => { if (!C.doiOf(s.doi || "") && !C.doiOf(s.url)) s.doi = M.doi[s.pmid || C.pmidOf(s.url)] || M.doi[C.pmcOf(s.url)] || s.doi; }); if (want.length) X.say(`ids: ${got} of ${want.length} PubMed and PMC numbers have a DOI`);
}
async function notices(X) {
  try { await ids(X); } catch (e) { X.say("ids: Europe PMC did not answer (" + e.message + "); studies cited only by number wait for the next run"); }
  const P = X.state.providers.notices = X.state.providers.notices || {}, by = {}; X.ix.sources.forEach(s => { const d = C.doiOf(s.doi || "") || C.doiOf(s.url); if (d && !/[,|]/.test(d)) (by[d] = by[d] || []).push(s.id); });
  const all = Object.keys(by).sort(), q = P.queue && P.queue.length ? P.queue : all.slice(), B = 40; if (!P.queue || !P.queue.length) { P.answered = 0; P.unknown = []; } P.asked = all.length;
  while (q.length) { if (X.late()) { P.queue = q; X.save(); X.say(`notices: stopped at the time limit, ${q.length} left`); return; }
    const part = q.slice(0, B); let j; try { X.count("crossref"); j = await F.json("https://api.crossref.org/works?rows=100&filter=" + part.map(d => "doi:" + encodeURIComponent(d)).join(","), X.lim); }
    catch (e) { bad(P, e, 2); P.queue = q; X.save(); X.say("notices: " + e.message + "; the queue is kept"); return; }
    const got = new Set(); for (const w of j.message.items) { const d = String(w.DOI).toLowerCase(); got.add(d); (w["updated-by"] || []).forEach(n => { if (/^10\./.test(n.DOI || "") && n.DOI.toLowerCase() !== d || n.type === "retraction") { const at = (n.updated && (n.updated["date-time"] || "").slice(0, 10)) || ""; by[d] && event(X, { source: by[d][0], event: String(n.type).toLowerCase().replace(/[ -]/g, "_"), fingerprint: (n.DOI || "").toLowerCase() + "|" + n.type, evidence: { said_by: n.source === "retraction-watch" ? "Retraction Watch, through Crossref" : "the publisher, through Crossref", notice: "https://doi.org/" + n.DOI, date: at, work: "https://doi.org/" + d } }); } }); }
    P.answered += got.size; P.unknown.push(...part.filter(d => !got.has(d))); q.splice(0, B); P.queue = q; X.save(); await F.sleep(300); }
  delete P.queue; P.unknown.sort(); ok(P); X.save(); X.say(`notices: ${P.answered} of ${P.asked} DOIs answered; ${P.unknown.length} are not Crossref's (another registry, or a wrong DOI)`);
}
function due(X, o) {   // the oldest due first, one stream after another, so a quiet stream is never starved
  const D = X.cfg.due_days, T = day(), st = X.state.sources, rows = X.ix.sources.filter(s => s.url && s.around.length && Object.values(s.terms).some(Boolean) && !/web\.archive\.org/.test(s.url)).map(s => { const z = st[s.id] || {}, pg = pagesOf(X.ix, X.U, s.id), every = !pg.length ? D.unused : pg.some(p => C.SENSITIVE.test(p)) ? D.sensitive : D.shown, seen = z.read || s.checked || "2026-11-01"; return { s, pg, at: z.fails ? plus(z.tried, D.retry * z.fails) : plus(seen, every), seen }; });
  let L = rows; if (o.source) L = L.filter(r => new RegExp("^(?:" + o.source + ")$").test(r.s.id)); if (o.stream) L = L.filter(r => X.streamOf(r.s).includes(o.stream)); if (o.since) L = L.filter(r => r.seen >= o.since); if (o.until) L = L.filter(r => r.seen <= o.until);
  const forced = o.source || o.stream || o.since || o.until, all = L.filter(r => r.at <= T); if (!forced) L = all; L.sort((a, b) => a.at < b.at ? -1 : a.at > b.at ? 1 : a.s.id < b.s.id ? -1 : 1);
  const lanes = {}; L.forEach(r => { const k = X.streamOf(r.s)[0] || "other"; (lanes[k] = lanes[k] || []).push(r); }); const out = [], seen = new Set(); while (Object.values(lanes).some(l => l.length)) for (const k of Object.keys(lanes).sort()) { const r = lanes[k].shift(); if (r && !seen.has(C.normUrl(r.s.url))) { seen.add(C.normUrl(r.s.url)); out.push(r); } } return { list: out, overdue: all.length };
}
const WALL = /captcha|enable javascript|access denied|are you (a )?human|verify you are|cf-chl|request unsuccessful|checking your browser/i;
async function pages(X, o) {
  const P = X.state.providers.pages = X.state.providers.pages || {}, d = due(X, o), n = Math.min(o.limit || X.cfg.limits.pages, d.list.length), by = Object.fromEntries(X.ix.sources.map(s => [s.id, s]));
  const q = !o.source && !o.stream && P.queue && P.queue.length ? P.queue.filter(i => by[i]) : d.list.slice(0, n).map(r => r.s.id), T = {}; P.overdue = d.overdue;
  if (X.dry) { X.say(`pages: ${d.overdue} due; this run would read ${q.length}: ${q.slice(0, 12).join(", ")}${q.length > 12 ? " ..." : ""}`); return; }
  while (q.length) { if (X.late()) break; const s = by[q[0]], z = X.state.sources[s.id] = X.state.sources[s.id] || {}; X.count("pages");
    const terms = Object.keys(s.terms).filter(t => s.terms[t]); let g = await F.read(s.url, X.lim, z.result === "unchanged" ? { etag: z.etag, modified: z.modified } : null), cmp = [], body = "";
    if (g.ok) { body = R.text(g.raw); const hit = () => terms.some(t => R.norm(body).includes(R.norm(t))); if (s.render && !hit()) body += " " + R.text(R.rendered(s.url)); if (!hit()) { const e = await R.europePmc(s.url); if (e) body += " " + e; } if (!hit() && (body.length < 2500 || WALL.test(body.slice(0, 4000)))) g.wall = true; g.hash = C.sha(R.norm(body)).slice(0, 16); cmp = C.comparePassages(s.around, body, terms);
      if (!g.wall && cmp.some(c => c.state === "missing")) { await F.sleep(X.lim.retry_wait_ms); const g2 = await F.read(s.url, X.lim); if (g2.ok) { const c2 = C.comparePassages(s.around, body + " " + R.text(g2.raw), terms); cmp = c2; g.twice = true; } } }
    const v = C.classify(z, g, cmp); T[v.event] = (T[v.event] || 0) + 1; z.tried = day(); z.result = v.event;
    if (["blocked", "unreachable", "broken-link"].includes(v.event)) { z.fails = Math.min(9, (z.fails || 0) + 1); z.why = String(g.status).slice(0, 60); if (v.event === "broken-link" && z.fails >= 2) event(X, { source: s.id, event: "broken-link", fingerprint: String(g.status), evidence: { answer: g.status, times: z.fails, archive: s.archive } }); }
    else { delete z.fails; delete z.why; z.read = day(); if (g.status !== 304) { z.hash = g.hash; if (g.etag) z.etag = g.etag; if (g.modified) z.modified = g.modified; }
      if (v.event === "moved") event(X, { source: s.id, event: "moved", fingerprint: C.normUrl(g.url), evidence: { from: s.url, to: g.url } });
      if (v.terms) event(X, { source: s.id, event: v.event, material: v.event === "support-missing" || !!v.material, fingerprint: C.sha(v.terms.map(t => [t.term, t.now])).slice(0, 12), evidence: { read: g.url, read_twice: !!g.twice, passages: v.terms.slice(0, 6).map(t => ({ words: t.term, state: t.state, before: t.old.slice(0, 360), now: (t.now || "").slice(0, 360), changed: t.signals || [] })), still_there: cmp.filter(c => c.state === "same").length } }); }
    q.shift(); if (!o.source && !o.stream) P.queue = q; X.save(); }
  if (!q.length) { delete P.queue; ok(P); } X.save(); X.say(`pages: ${JSON.stringify(T)}; ${q.length} left in this run; ${d.overdue} were due`);
}
const known = (X, id) => { try { return new Map(fs.readFileSync(X.st.f(`known/${id}.txt`), "utf8").trim().split("\n").filter(Boolean).map(l => l.split(" "))); } catch (e) { return new Map(); } };
const saveKnown = (X, id, m) => X.st.write(`known/${id}.txt`, [...m].sort(([a], [b]) => a < b ? -1 : 1).map(x => x.join(" ").trim()).join("\n") + "\n");
async function discover(X, o) {
  const P = X.state.providers.discover = X.state.providers.discover || { streams: {} }, S = X.streams.filter(s => s.manifest && (!o.stream || s.id === o.stream)); if (!P.streams) P.streams = {};
  const pick = S.filter(s => { const z = P.streams[s.id] || {}; return o.stream || !z.next_retry || z.next_retry <= day(); }).sort((a, b) => ((P.streams[a.id] || {}).last_ok || "") < ((P.streams[b.id] || {}).last_ok || "") ? -1 : 1).slice(0, o.stream ? 1 : X.cfg.discover_streams_per_run);
  for (const s of pick) { if (X.dry) { X.say("discover: would list stream " + s.id); continue; } const z = P.streams[s.id] = P.streams[s.id] || {}, tmp = fs.mkdtempSync(path.join(os.tmpdir(), "reconcile-")); X.count("discover");
    const left = Math.max(60000, X.end - Date.now()), r = spawnSync(process.execPath, [path.join(__dirname, "..", "ingest-study", "harvest.js"), path.join(X.st.root, s.manifest), "seed"], { env: Object.assign({}, process.env, { HARVEST_STATE: tmp }), timeout: left, encoding: "utf8", maxBuffer: 32e6 });
    let q = null; try { q = JSON.parse(fs.readFileSync(path.join(tmp, fs.readdirSync(tmp)[0], "queue.json"), "utf8")); } catch (e) {} const log = (() => { try { return fs.readFileSync(path.join(tmp, fs.readdirSync(tmp)[0], "log.jsonl"), "utf8"); } catch (e) { return ""; } })(); fs.rmSync(tmp, { recursive: true, force: true });
    const items = q ? Object.values(q.items) : []; if (r.status !== 0 || !items.length) { bad(z, r.error || (r.stderr || "").trim().split("\n").find(l => /Error|gave no/.test(l)) || "no addresses listed", 7); X.save(); X.say(`discover ${s.id}: not read (${z.error})`); continue; }
    const k = known(X, s.id), base = k.size === 0, fresh = [], later = []; for (const i of items) { const h = i.id.slice(-10), m = (i.lastmod || (i.meta && i.meta.date) || "").slice(0, 10); if (!k.has(h)) fresh.push(i); else if (m && k.get(h) && m > k.get(h)) later.push(i); k.set(h, m || k.get(h) || ""); }
    const M = JSON.parse(fs.readFileSync(path.join(X.st.root, s.manifest), "utf8")), rx = new RegExp(M.families.heat + "|cool", "i"), name = i => decodeURIComponent((i.title || i.url.replace(/^https?:\/\/[^/]+/, "")).replace(/%(?![0-9a-f]{2})/gi, "")).replace(/[-_/]+/g, " "); 
    const lead = (i, kind) => ({ kind, url: i.url, title: i.title || name(i).trim().slice(0, 140), listed: (i.lastmod || (i.meta && i.meta.date) || "").slice(0, 10), stream: s.id, found: day() });
    if (!base) { fresh.filter(i => rx.test(name(i))).slice(0, 60).forEach(i => X.lead(lead(i, "new address"))); const cited = new Set(X.ix.sources.map(x => C.normUrl(x.url))); later.filter(i => cited.has(C.normUrl(i.url))).forEach(i => X.lead(lead(i, "cited page changed"))); }
    saveKnown(X, s.id, k); ok(z, { listed: items.length, new: base ? null : fresh.length, changed: base ? null : later.length, partial: /"incomplete":true|"failed":\["/.test(log) }); X.save(); X.say(`discover ${s.id}: ${items.length} listed, ${base ? "first list kept as the baseline" : fresh.length + " new, " + later.length + " changed since"}${z.partial ? "; some lists did not answer" : ""}`); }
  if (pick.length && pick.every(s => !(P.streams[s.id] || {}).error)) ok(P);
}
// a citation alone is a weak reason to read: keep work on heat about a covered place, or that draws on three studies we show
const HEAT = /heat|\bhot\b|wbgt|cool(ing|er)?\b|thermal|temperature/i, PLACE = /india|bangladesh|nepal|sri lanka|pakistan|myanmar|thai|cambodia|\blao|viet ?nam|malaysia|singapore|indonesia|philippin|south asia|southeast asia|delhi|mumbai|dhaka|karachi|jakarta|bangkok|manila|hanoi|kolkata|chennai|ahmedabad|gujarat|bengal|maharashtra|odisha|kerala|punjab|tamil/i;
const near = (title, n) => HEAT.test(title) && (PLACE.test(title) || n >= 3);
async function cites(X, o) {
  const P = X.state.providers.cites = X.state.providers.cites || {}, T = day(); if (!o.force && !(P.queue || []).length && P.last_ok && plus(P.last_ok, X.cfg.cites_every_days) > T) { X.say(`cites: next due ${plus(P.last_ok, X.cfg.cites_every_days)}`); return; }
  const by = {}; X.ix.sources.forEach(s => { const d = C.doiOf(s.doi || "") || C.doiOf(s.url); if (d && !/[,|]/.test(d) && pagesOf(X.ix, X.U, s.id).length) by[d] = s.id; });
  const q = P.queue && P.queue.length ? P.queue : Object.keys(by).sort(), from = P.queue && P.queue.length ? P.from : P.last_ok ? plus(P.last_ok, -14) : o.since || plus(T, -60); P.from = from; if (!(P.queue || []).length) P.set_aside = 0; if (X.dry) { X.say(`cites: would ask for work since ${from} citing ${q.length} studies`); return; }
  while (q.length) { if (X.late()) { P.queue = q; X.save(); X.say(`cites: stopped at the time limit, ${q.length} left`); return; } const part = q.slice(0, 40); let more = true, page = 1;
    try { X.count("openalex"); const w = await F.json("https://api.openalex.org/works?per-page=50&select=id,doi&filter=doi:" + part.map(encodeURIComponent).join("|"), X.lim), id = Object.fromEntries((w.results || []).map(r => [r.id.split("/").pop(), String(r.doi || "").replace("https://doi.org/", "").toLowerCase()])), ks = Object.keys(id);
      while (ks.length && more && page < 6) { X.count("openalex"); const j = await F.json(`https://api.openalex.org/works?per-page=100&page=${page}&select=id,doi,title,publication_date,referenced_works,type&filter=cites:${ks.join("|")},from_publication_date:${from},to_publication_date:${T},title_and_abstract.search:${encodeURIComponent('heat OR heatwave OR "thermal comfort" OR WBGT')}`, X.lim);
        (j.results || []).forEach(r => { const c = (r.referenced_works || []).map(x => id[x.split("/").pop()]).filter(Boolean); if (r.title && c.length) { if (!near(r.title, c.length)) { P.set_aside = (P.set_aside || 0) + 1; return; } X.lead({ kind: "cites a study we show", url: r.doi || r.id, title: r.title.slice(0, 200), listed: r.publication_date, cites: [...new Set(c.map(d => by[d]).filter(Boolean))].sort().slice(0, 8), found: T }); } }); more = (j.results || []).length === 100; page++; } }
    catch (e) { bad(P, e, 3); P.queue = q; X.save(); X.say("cites: " + e.message + "; the queue is kept"); return; }
    q.splice(0, 40); P.queue = q; X.save(); await F.sleep(400); }
  delete P.queue; ok(P); X.save(); X.say(`cites: asked for work since ${from}; ${P.set_aside} on other places set aside`);
}
module.exports = { near, notices, pages, discover, cites, due, usesBy, pagesOf, known, saveKnown, event, day, plus };
