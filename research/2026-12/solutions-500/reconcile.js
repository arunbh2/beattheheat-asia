#!/usr/bin/env node
// sx500 reconciliation: the executable test of the programme's count. It reads the frozen baseline (baseline.json),
// the legacy library and the sx500 records through the one publication rule (tools/solution-records.js), and:
//   - fails when an id is reused, a baseline id disappears without a recorded retirement or merger (with its alias),
//     an id published before disappears, a decision points at an id that does not exist, two records share a
//     fingerprint (hazard, action, mechanism, delivery), or a record names a nearest alternative that does not exist
//   - counts candidates, screened, duplicates, merged, rejected, held, pending, accepted, awaiting verification,
//     published and (with --live) live, each from data, never typed
//   - writes ledger.json (machine-readable, cumulative) and STATUS.md (short, for a person), with the next exact action
// The target is never relaxed: max(631, B + 500) distinct eligible published ids AND 500 net new accepted concepts.
// Not meeting it is reported as a deficit, not a failure; a broken invariant is a failure (exit 1).
// Usage: node reconcile.js [--live]   (--live reads the production index to count what is live)
"use strict";
const fs = require("fs"), path = require("path"), crypto = require("crypto");
const D = __dirname, ROOT = path.join(D, "..", "..", "..");
const S = require(path.join(ROOT, "tools", "solution-records.js"));
const BASE = JSON.parse(fs.readFileSync(path.join(D, "baseline.json"), "utf8"));
const LEDGER = path.join(D, "ledger.json"), STATUS = path.join(D, "STATUS.md");
const prev = fs.existsSync(LEDGER) ? JSON.parse(fs.readFileSync(LEDGER, "utf8")) : {};
const X = S.sxData(), sx = S.sxAll(), legacy = S.all();
const RET = fs.existsSync(path.join(D, "retirements.json")) ? JSON.parse(fs.readFileSync(path.join(D, "retirements.json"), "utf8")) : [];
const bad = [];

// ---- baseline integrity
const { sha256: _h, ...REST } = BASE, h = crypto.createHash("sha256").update(JSON.stringify(REST)).digest("hex");
if (h !== BASE.sha256) bad.push("baseline.json ids no longer match their hash; the baseline is frozen and is never edited");
const B = BASE.dedup_count, TARGET = Math.max(631, B + 500);
if (BASE.target !== TARGET) bad.push(`baseline target ${BASE.target} differs from max(631, B + 500) = ${TARGET}`);
const legacyIds = new Set(legacy.map(x => x.id)), sxIds = new Set(sx.map(x => x.id));
const retired = new Map(RET.map(r => [r.id, r]));
for (const id of BASE.ids) if (!legacyIds.has(id)) {
  const r = retired.get(id);
  if (!r) bad.push(`baseline id ${id} is gone with no retirement or merger recorded in retirements.json`);
  else if (r.into && !legacyIds.has(r.into) && !sxIds.has(r.into)) bad.push(`baseline id ${id} merged into ${r.into}, which does not exist`);
}
// ---- ids
for (const id of sxIds) if (legacyIds.has(id) || BASE.ids.includes(id)) bad.push(`${id} reuses a baseline id`);
const everSx = new Set(prev.ids_ever || []); sx.forEach(x => everSx.add(x.id));
for (const id of prev.ids_ever || []) if (!sxIds.has(id) && !retired.has(id)) bad.push(`${id} was recorded before and is gone with no retirement in retirements.json`);
for (const id of prev.published_ever || []) { const x = sx.find(y => y.id === id); if (x && !x.published) bad.push(`${id} was published before and is not now: a source check changed, or a claim was edited; record why in retirements.json or restore it`); }
const all = new Set([...legacyIds, ...sxIds]);
for (const x of sx) for (const n of x.rec.nearest || []) if (!all.has(n)) bad.push(`${x.id}: nearest alternative ${n} does not exist`);
for (const d of X.decisions || []) if (d.into && !all.has(d.into)) bad.push(`decision on "${d.cand}" points at ${d.into}, which does not exist`);
// ---- duplicate audit: fingerprints (result is left out: the same intervention measured two ways is one intervention)
const fpKey = r => ["hazard", "action", "mechanism", "delivery"].map(k => String(r.fp[k]).toLowerCase().trim()).join(" | ");
const seenFp = new Map();
for (const x of sx) { const k = fpKey(x.rec); if (seenFp.has(k)) bad.push(`${x.id} and ${seenFp.get(k)} share a fingerprint (${k})`); seenFp.set(k, x.id); }
const seenName = new Map();
for (const x of [...legacy, ...sx]) { const k = x.name.toLowerCase().replace(/[^a-z0-9]+/g, " ").trim(); if (seenName.has(k)) bad.push(`${x.id} and ${seenName.get(k)} have the same name`); seenName.set(k, x.id); }

// ---- the re-extraction sample: per batch, a seeded 20% (at least 5, or every record when fewer), stratified by mode.
// Each sampled claim is read again against the passages the source check itself captured (_excerpts.json): its quote
// and every number in its words must be there. This is a second, mechanical pass by the same pipeline, not an
// independent expert or community review; a person's review of the sample is recorded as pending until done.
const EXC = (() => { const f = path.join(ROOT, "data", "inbox", "2026-12-sx500", "_excerpts.json"); return fs.existsSync(f) ? JSON.parse(fs.readFileSync(f, "utf8")) : {}; })();
const normT = t => String(t || "").toLowerCase().replace(/[\u2018\u2019]/g, "'").replace(/[\u201c\u201d]/g, '"').replace(/[\u2010-\u2015\u2212]/g, "-").replace(/\s+/g, " ").trim();
function seeded(seed) { let x = parseInt(crypto.createHash("sha256").update(seed).digest("hex").slice(0, 8), 16) || 1; return () => (x = (x * 1103515245 + 12345) % 2147483648) / 2147483648; }
function sampleOf(b) {
  const recs = b.records.map(id => sx.find(x => x.id === id)).filter(Boolean), n = Math.min(recs.length, Math.max(5, Math.ceil(recs.length * 0.2)));
  const rnd = seeded("sx500:" + b.batch), strata = {};
  recs.forEach(r => (strata[r.rec.mode] = strata[r.rec.mode] || []).push(r));
  Object.values(strata).forEach(a => a.sort((p, q) => (p.id < q.id ? -1 : 1)).forEach(r => (r._k = rnd())));
  const pick = [], modes = Object.keys(strata).sort();
  modes.forEach(m => strata[m].sort((p, q) => p._k - q._k));
  for (let i = 0; pick.length < n; i++) { const m = modes[i % modes.length]; const r = strata[m].shift(); if (r) pick.push(r); if (modes.every(k => !strata[k].length)) break; }
  return pick.map(r => ({ id: r.id, mode: r.rec.mode, claims: r.claims.map(c => {
    const e = EXC[c.s], text = e ? normT([].concat(e.around || [], e.opening || []).join(" ")) : "";
    if (!e || !text) return { k: c.k, source: c.s, reread: "not re-read: the source check captured no passage" };
    const quotes = [].concat(c.q || []).map(q => ({ q, there: text.includes(normT(q)) }));
    const nums = [...new Set((String(c.t).match(/\d+(?:[.,]\d+)?/g) || []))].map(v => ({ v, there: text.includes(v) }));
    const ok = quotes.every(x => x.there) && nums.every(x => x.there);
    return { k: c.k, source: c.s, shown: c.shown, reread: ok ? "agrees" : "differs: check by hand", quotes_missing: quotes.filter(x => !x.there).map(x => x.q), numbers_missing: nums.filter(x => !x.there).map(x => x.v) };
  }) }));
}
const SAMPLES = (X.batches || []).map(b => ({ batch: b.batch, of: b.records.length, method: "seeded 20% (at least 5), stratified by mode; claims re-read against the checked passages; same pipeline, not independent", human_review: "pending", records: sampleOf(b) }));

// ---- counts, all from data
const leads = fs.existsSync(path.join(D, "leads.json")) ? JSON.parse(fs.readFileSync(path.join(D, "leads.json"), "utf8")) : [];
const dec = X.decisions || [], by = k => dec.filter(d => d.decision === k).length;
const legacyPub = legacy.filter(x => x.published).map(x => x.id), sxPub = sx.filter(x => x.published).map(x => x.id);
const retiredBase = BASE.ids.filter(id => !legacyIds.has(id) || !legacy.find(x => x.id === id).published);
const counts = {
  candidates_raw_leads: Array.isArray(leads) ? leads.length : Object.keys(leads).length,
  screened: sx.length + dec.filter(d => d.decision !== "accepted").length,
  duplicate: by("duplicate"), merged: by("merged"), enriched: by("enriched"), rejected: by("rejected"), held: by("held"), pending: by("pending"), withdrawn: by("withdrawn"),
  accepted: sx.length, awaiting_verification: sx.filter(x => !x.published).length, published: sxPub.length,
  live: null
};
// ---- live, only when asked and only from production
async function live() {
  if (!process.argv.includes("--live")) return prev.live || null;
  try {
    const r = await fetch("https://beattheheat.asia/solutions/index.json", { signal: AbortSignal.timeout(30000) });
    if (!r.ok) return { checked: new Date().toISOString(), status: r.status, sx: null };
    const j = await r.json(), ids = (j.items || j).map(i => i.id);
    return { checked: new Date().toISOString(), status: 200, sx: ids.filter(i => /^sx_/.test(i)).length, total: ids.length };
  } catch (e) { return { checked: new Date().toISOString(), status: "unreachable", sx: null }; }
}
(async () => {
  const L = await live(); counts.live = L && L.sx;
  const eligible = legacyPub.length + sxPub.length, netNew = sxPub.length;
  const gapIds = Math.max(0, TARGET - eligible), gapNew = Math.max(0, 500 - netNew);
  // pending sources: staged but the check has not confirmed every term a claim rests on
  const pendingSrc = [...new Set(sx.flatMap(x => x.pending))];
  const lc = path.join(ROOT, "data", "inbox", "2026-12-sx500", "link-check.json");
  const checked = fs.existsSync(lc) ? Object.keys((JSON.parse(fs.readFileSync(lc, "utf8"))._terms) || {}).length : 0;
  const nextBatch = "b" + String((X.batches || []).length).padStart(2, "0");
  const next = bad.length ? "Fix the failures listed by node research/2026-12/solutions-500/reconcile.js"
    : pendingSrc.length && checked === 0 ? "Run verify-sources.yml with month 2026-12-sx500, wait for its commit, fast-forward, then rerun this script"
    : `Write batches/${nextBatch}.js (about 25 records from the leads), then node stage.js, node assemble.js and verify-sources.yml`;
  const ledger = {
    programme: "sx500", method_version: "1.0", taxonomy_version: "domains-24 v1",
    baseline: { commit: BASE.commit, date: BASE.date, B, sha256: BASE.sha256, by_type: BASE.by_type },
    target: { eligible_ids: TARGET, net_new_concepts: 500 },
    now: { eligible_published_ids: eligible, legacy_published: legacyPub.length, baseline_retired_or_unpublished: retiredBase, sx_published: netNew },
    deficit: { eligible_ids: gapIds, net_new_concepts: gapNew }, complete: gapIds === 0 && gapNew === 0 && !bad.length,
    counts, live: L,
    batches: (X.batches || []).map(b => ({ ...b, published: b.records.filter(id => sxPub.includes(id)) })),
    verification: { batch: "2026-12-sx500", sources_staged: (X.sources || []).length, sources_checked: checked, claims_waiting_on: pendingSrc },
    searches: fs.existsSync(path.join(D, "search-log.json")) ? JSON.parse(fs.readFileSync(path.join(D, "search-log.json"), "utf8")).length : 0,
    duplicate_links: dec.filter(d => d.into).map(d => ({ cand: d.cand, decision: d.decision, into: d.into, batch: d.batch })),
    ids_ever: [...everSx].sort(), published_ever: [...new Set([...(prev.published_ever || []), ...sxPub])].sort(),
    reextraction: SAMPLES.map(x => ({ batch: x.batch, of: x.of, sampled: x.records.length, claims_agree: x.records.flatMap(r => r.claims).filter(c => c.reread === "agrees").length, claims_differ: x.records.flatMap(r => r.claims).filter(c => /^differs/.test(c.reread)).length, claims_not_reread: x.records.flatMap(r => r.claims).filter(c => /^not re-read/.test(c.reread)).length, human_review: x.human_review })),
    failures: bad, next
  };
  fs.mkdirSync(path.join(D, "samples"), { recursive: true });
  SAMPLES.forEach(x => fs.writeFileSync(path.join(D, "samples", x.batch + ".json"), JSON.stringify(x, null, 1) + "\n"));
  fs.writeFileSync(LEDGER, JSON.stringify(ledger, null, 1) + "\n");
  const md = `# sx500 status

Generated by \`node research/2026-12/solutions-500/reconcile.js\`; do not edit by hand.

**${ledger.complete ? "Complete." : "Incomplete."}** ${eligible} eligible published solution ids of a target of ${TARGET}; ${netNew} net new accepted and published concepts of 500.

| | Count |
|---|---|
| Baseline B (frozen ${BASE.date}, ${BASE.commit.slice(0, 8)}) | ${B} |
| Baseline records retired or no longer published | ${retiredBase.length} |
| Raw leads from logged searches (${ledger.searches} queries) | ${counts.candidates_raw_leads} |
| Screened (written as records or decided) | ${counts.screened} |
| Duplicates of an existing record | ${counts.duplicate} |
| Merged into an existing record | ${counts.merged} |
| Enriching an existing record (evidence for it, not counted as new) | ${counts.enriched} |
| Rejected | ${counts.rejected} |
| Held | ${counts.held} |
| Pending a source | ${counts.pending} |
| Withdrawn | ${counts.withdrawn} |
| Accepted (records written) | ${counts.accepted} |
| Awaiting verification | ${counts.awaiting_verification} |
| Published (passed the source check) | ${counts.published} |
| Live in production | ${counts.live == null ? "not measured" : counts.live} |

Deficit: ${gapIds} eligible ids and ${gapNew} net new concepts.

Re-extraction sample (a second mechanical reading against the checked passages, not independent review): ${ledger.reextraction.map(r => `${r.batch}: ${r.sampled} of ${r.of} records, ${r.claims_agree} claims agree, ${r.claims_differ} differ, ${r.claims_not_reread} not re-read; human review ${r.human_review}`).join("; ") || "no batches yet"}.

Failures: ${bad.length ? "\n" + bad.map(b => "- " + b).join("\n") : "none"}

Next exact action: ${next}

Resume: \`node research/2026-12/solutions-500/resume.js\`
`;
  fs.writeFileSync(STATUS, md);
  console.log(md);
  if (bad.length) process.exit(1);
})();
