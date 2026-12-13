// Common Shade: the solutions library's publication gate, shared by the library (tools/build-solutions.js), the city
// route (tools/city-solutions.js) and the checks. A record is published when at least one of its evidence lines,
// examples or effects still has a source that passed the link check (research/2026-10/link-status.json). Nothing here
// reads generated HTML, so the city pages, built before the library, see exactly the records the library will show.
"use strict";
const fs = require("fs"), path = require("path");
const ROOT = path.join(__dirname, ".."), R = path.join(ROOT, "research", "2026-10");
const J = f => JSON.parse(fs.readFileSync(path.join(R, f), "utf8"));
const LIBS = [
  { type: "passive", label: "Passive cooling", file: "passive_solutions.json", key: "passive_solutions" },
  { type: "active", label: "Active cooling", file: "active_solutions.json", key: "active_solutions" },
  { type: "policy", label: "Plans, work and money", file: "policy_and_finance_solutions.json", key: "policy_and_finance_solutions" }
];
const STATUS = fs.existsSync(path.join(R, "link-status.json")) ? J("link-status.json") : {};
const live = u => !!u && STATUS[u] !== "FAIL" && !/^https?:\/\/(www\.)?beattheheat\.asia/.test(u);   // never cite the site to itself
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
module.exports = { LIBS, STATUS, live, T, srcMap, publishable, all, published };
