// Common Shade: the solutions library's publication gate, shared by the library (tools/build-solutions.js), the city
// route (tools/city-solutions.js) and the checks. A record is published when at least one of its evidence lines,
// examples or effects still has a source that passed the link check (research/2026-10/link-status.json). Nothing here
// reads generated HTML, so the city pages, built before the library, see exactly the records the library will show.
"use strict";
const ORIGIN = require("./site-origin.js");
const fs = require("fs"), path = require("path");
const ROOT = path.join(__dirname, ".."), R = path.join(ROOT, "research", "2026-10");
const J = f => JSON.parse(fs.readFileSync(path.join(R, f), "utf8"));
const LIBS = [
  { type: "passive", label: "Passive cooling", file: "passive_solutions.json", key: "passive_solutions" },
  { type: "active", label: "Active cooling", file: "active_solutions.json", key: "active_solutions" },
  { type: "policy", label: "Plans, work and money", file: "policy_and_finance_solutions.json", key: "policy_and_finance_solutions" }
];
const STATUS = fs.existsSync(path.join(R, "link-status.json")) ? J("link-status.json") : {};
const live = u => !!u && STATUS[u] !== "FAIL" && !new RegExp(String.raw`^https?:\/\/(www\.)?${ORIGIN.OWN_RE}`).test(u);   // never cite the site to itself
const T = x => x == null ? "" : typeof x === "string" ? x : x.text || x.result || x.risk || x.logic || x.specific || x.proposed || "";
const srcMap = rec => { const m = {}; (Array.isArray(rec.sources) ? rec.sources : []).forEach(s => { if (s && s.url) { m[s.url] = s.label || s.url; if (s.id) m["#" + s.id] = s; } }); return m; };
// the same three tests the card builder makes before it gives a record a card
function publishable(rec) {
  const ev = (rec.evidence || []).some(e => e && e.source && live(e.source.url));
  const m = srcMap(rec), ex = (rec.examples || []).some(x => { const s = x.source || (x.source_id && m["#" + x.source_id]); return !!(s && live(s.url)); });
  const ef = (rec.effect || []).filter(e => e && T(e) && (!e.source || live(e.source.url))).slice(0, 3).length > 0;
  return ev || ex || ef;
}
let cache = null;
function all() {
  if (cache) return cache;
  cache = LIBS.flatMap(l => J(l.file)[l.key].map(rec => ({ id: rec.id, name: rec.name, type: l.type, label: l.label, rec, published: publishable(rec) })));
  return cache;
}
const published = () => all().filter(x => x.published);

// ---- solutions added by the sx500 programme (data/solutions/sx500.json, written by research/2026-12/solutions-500/
// assemble.js). One rule, read by the library, the reconciliation test and the API: a claim is shown only when the
// source check found every term it rests on (tools/source-gate.js found()); a record is published only when at least
// one claim of what it does, where it was done or what changed is shown. Nothing typed in the data decides this.
const SX_FILE = path.join(ROOT, "data", "solutions", "sx500.json");
const SX_MODES = { passive: "Passive cooling", active: "Active cooling", practice: "Practices and operations", policy: "Plans, work and money" };
const CORE = ["does", "implemented", "outcome"];
let sxCache = null;
function sxAll() {
  if (sxCache) return sxCache;
  const G = require("./source-gate.js");
  const X = fs.existsSync(SX_FILE) ? JSON.parse(fs.readFileSync(SX_FILE, "utf8")) : { records: [], sources: [], decisions: [] };
  const src = Object.fromEntries((X.sources || []).map(s => [s.id, s]));
  sxCache = (X.records || []).map(rec => {
    const claims = (rec.claims || []).map(c => ({ ...c, shown: G.found(c.s, c.q), source: src[c.s] || null }));
    const shown = claims.filter(c => c.shown);
    const published = shown.some(c => CORE.includes(c.k));
    return { id: rec.id, name: rec.name, type: rec.mode, label: SX_MODES[rec.mode], rec, claims, shown, published, sx: true,
      pending: claims.filter(c => !c.shown).map(c => c.s) };
  });
  return sxCache;
}
const sxPublished = () => sxAll().filter(x => x.published);
const sxData = () => fs.existsSync(SX_FILE) ? JSON.parse(fs.readFileSync(SX_FILE, "utf8")) : { records: [], sources: [], decisions: [] };
module.exports = { LIBS, STATUS, live, T, srcMap, publishable, all, published, SX_MODES, sxAll, sxPublished, sxData };
