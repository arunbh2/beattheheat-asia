// Common Shade: one question for any page that cites staged sources: did this source pass its content check?
//   passed(id)  true when the staged source with that id (in any data/inbox/<batch>/sources.json) had every expected
//               term found by verify-sources.yml (that batch's link-check.json)
//   get(id)     the staged record { id, title, publisher, year, url, kind, expect, batch }
//   all()       every staged record, each with ok (every expected term found) and opened
//   found(id, terms)  true when every one of these terms was found on that source's page (for a long report staged with
//               many terms, where a claim rests on a few of them; the page must have opened)
//   held(id, url)  the recorded decision that withdraws this source, or null. data/reconcile/holds.json is written only by
//               tools/reconcile/cli.js apply, from a decision a person recorded; lifting the hold brings the lines back
// Used by tools/build-health-equity.js, tools/build-wb-heat.js (found) and their checks.
"use strict";
const fs = require("fs"), path = require("path");
const IN = path.join(__dirname, "..", "data", "inbox");
const BY = {};
for (const b of fs.readdirSync(IN)) {
  const sf = path.join(IN, b, "sources.json"); if (!fs.existsSync(sf)) continue;
  const lf = path.join(IN, b, "link-check.json"), T = fs.existsSync(lf) ? (JSON.parse(fs.readFileSync(lf, "utf8"))._terms || {}) : {};
  let S; try { S = JSON.parse(fs.readFileSync(sf, "utf8")); } catch (e) { continue; }
  if (!Array.isArray(S)) continue;
  const L = fs.existsSync(lf) ? JSON.parse(fs.readFileSync(lf, "utf8")) : {};
  for (const s of S) {
    if (!s || !s.id) continue;
    const opened = /^(OK|REDIRECT)$/.test(L[s.url] || ""), terms = T[s.url] || {}, ok = (s.expect || []).length > 0 && (s.expect || []).every(e => terms[e] === true);
    if (!BY[s.id]) { BY[s.id] = Object.assign({ batch: b, opened, terms, ok }, s); continue; }
    // the same source staged again in a later batch at the same address, to check new terms (research/2026-12/urban-heat-risk):
    // a term found there counts as found on that source; nothing found earlier is lost and the first record keeps its batch
    const r = BY[s.id];
    if (r.url !== s.url || r.batch === b) continue;
    r.terms = Object.assign({}, r.terms, Object.fromEntries(Object.entries(terms).filter(([, v]) => v === true)));
    r.opened = r.opened || opened;
    r.expect = [...new Set((r.expect || []).concat(s.expect || []))]; // every term asked of this source, whichever batch asked (ok stays the first batch's)
  }
}
// ---- a recorded decision to withdraw a source, or some of its words, takes its lines off every page at the next build ----
const HF = process.env.RECONCILE_HOLDS || path.join(__dirname, "..", "data", "reconcile", "holds.json"), HOLDS = fs.existsSync(HF) ? JSON.parse(fs.readFileSync(HF, "utf8")).holds : [];
for (const h of HOLDS) { const r = BY[h.source]; if (!r) continue;
  if (h.terms) { h.terms.forEach(t => { if (t in r.terms) r.terms[t] = false; }); r.ok = r.ok && !h.terms.some(t => (r.expect || []).includes(t)); }
  else { r.terms = Object.fromEntries(Object.keys(r.terms).map(t => [t, false])); r.ok = false; r.opened = false; r.held = h.decision; } }
const bare = u => String(u || "").toLowerCase().replace(/^https?:\/\/(www\.)?/, "").replace(/\/$/, "");
const held = (id, url) => { const h = HOLDS.find(h => !h.terms && (h.source === id || (url && BY[h.source] && bare(BY[h.source].url) === bare(url)))); return h ? h.decision : null; };
const passed = id => !!(BY[id] && BY[id].ok), get = id => BY[id] || null;
const found = (id, terms) => { const r = BY[id]; return !!(r && (r.opened || r.ok) && terms.length && terms.every(t => r.terms[t] === true)); };
// every staged source with its check, for the homepage's count of what was read and what is held back (tools/build-home.js)
const all = () => Object.values(BY);
module.exports = { passed, get, found, all, held };
