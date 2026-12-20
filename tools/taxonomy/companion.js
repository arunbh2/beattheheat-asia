// Heat taxonomy, Prompt 04A work package C: companion records beside immutable statements. Node only, no network.
//
//   node tools/taxonomy/companion.js           validate the companions and write their state report
//   node tools/taxonomy/companion.js --check   fail if the report differs from a fresh run
//
// Rules this module keeps (tested in tools/taxonomy/test.js):
//  - A companion is keyed to a statement's id, version and content hash. The statement and its hash never change here.
//    A changed statement makes every companion keyed to the old hash "stale"; a stale, expired, invalid or unapproved
//    companion is never active, and the report names why.
//  - A statement that needs a material qualifier which is not active is withheld. Nothing here changes a release node
//    or edge: the release graph is built from approved material only, and no companion is approved.
//  - Applicability keeps the target context apart from the source evidence; each fact is judged comparable,
//    materially different, unresolved or outside scope. There is no score.
//  - Quantities: an operation is refused unless measurement identity, unit, baseline, denominator, time basis, currency
//    and price year all agree. Air, surface, WBGT and wet-bulb temperature are different measures. Coverage is not
//    payout, commitment is not expenditure, unique people are not person-days and households are not people.
//  - Disagreement records each relation with a reason and a comparability judgement. There is no majority vote.
//  - Partial dates keep their precision; comparing two overlapping partial dates gives "unknown".
"use strict";
const fs = require("fs"), path = require("path");
const L = require("./lib.js");

const DIR = path.join(L.DATA, "companions");
const FILE = path.join(DIR, "records-04a.json"), REPORT = path.join(DIR, "state-04a.json");
const AS_OF = "2026-12-18";   // the report's fixed reading date, so two builds give the same bytes

// the immutable part of a statement: what a companion is keyed to
const hashStatement = s => L.sha(JSON.stringify(L.stable([s.id, s.subject, s.predicate, s.object, s.scope || null, s.period || null, s.claim, s.certainty, s.limitation, (s.refs || []).map(r => [r.sourceId, r.locator]), s.version || "0.1.0"].concat(s.activation ? [s.activation] : []))));

function statements() {
  const out = new Map();
  for (const a of L.readJSON(path.join(L.DATA, "assertions", "slice.json")).records) out.set(a.id, a);
  for (const i of L.readJSON(path.join(L.DATA, "evidence", "drafts-04a.json")).investigations) for (const s of i.statements) out.set(s.id, { ...s, version: s.version || "0.1.0" });
  return out;
}

// ---------- quantities ----------
const MEASURES = {
  "air temperature": "temperature:air", "surface temperature": "temperature:surface", "land surface temperature": "temperature:land-surface",
  "WBGT": "temperature:wbgt", "mean radiant temperature": "temperature:mean-radiant", "wet-bulb temperature": "temperature:wet-bulb", "physiological equivalent temperature": "index:pet",
  coverage: "money:coverage", payout: "money:payout", commitment: "money:commitment", expenditure: "money:expenditure", premium: "money:premium",
  "unique people": "count:people", "person-days": "count:person-days", households: "count:households", members: "count:members"
};
const identity = q => MEASURES[q.measure] || "other:" + q.measure;
const KEYS = ["unit", "baseline", "denominator", "timeBasis", "currency", "priceYear"];
function combine(op, a, b) {
  if (!["add", "subtract", "compare"].includes(op)) return { ok: false, why: "operation not allowed: " + op };
  for (const q of [a, b]) if (q.value === null || typeof q.value !== "number" || !Number.isFinite(q.value)) return { ok: false, why: q.value === null ? "a value is missing (" + (q.nullReason || "no reason given") + ")" : "a value is not a finite number" };
  if (identity(a) !== identity(b)) return { ok: false, why: `different measures: ${a.measure} and ${b.measure}` };
  for (const k of KEYS) if ((a[k] ?? null) !== (b[k] ?? null)) return { ok: false, why: `${k} differs: ${a[k] ?? "none"} and ${b[k] ?? "none"}` };
  if (op === "add" && /^temperature:|^index:/.test(identity(a))) return { ok: false, why: "temperatures are not added" };
  const v = op === "add" ? a.value + b.value : op === "subtract" ? a.value - b.value : Math.sign(a.value - b.value);
  return { ok: true, value: v, unit: op === "compare" ? null : a.unit };
}

// ---------- partial dates ----------
const span = d => { const y = d.year, m = d.month, dd = d.day;
  if (!m) return [`${y}-01-01`, `${y}-12-31`];
  const mm = String(m).padStart(2, "0"); if (!dd) return [`${y}-${mm}-01`, `${y}-${mm}-${new Date(Date.UTC(y, m, 0)).getUTCDate()}`];
  const s = `${y}-${mm}-${String(dd).padStart(2, "0")}`; return [s, s]; };
function before(a, b) { const [, ae] = span(a), [bs] = span(b), [as] = span(a), [, be] = span(b); return ae < bs ? true : as > be ? false : "unknown"; }
const validDate = d => d && Number.isInteger(d.year) && (!d.month || (d.month >= 1 && d.month <= 12)) && (!d.day || (d.month && d.day >= 1 && d.day <= new Date(Date.UTC(d.year, d.month, 0)).getUTCDate()));

// ---------- disagreement ----------
// a list, never a verdict: no count of sides decides anything
const disagreements = (recs, statementId) => recs.filter(r => r.kind === "disagreement" && r.target.statement === statementId).map(r => ({ relation: r.body.relation, other: r.body.other, reason: r.body.reason, comparability: r.body.comparability.judgement }));

// ---------- state ----------
function stateOf(rec, S, asOf = AS_OF) {
  const errs = L.check("companion", rec);
  if (rec.kind === "quantity" && rec.body.range && (rec.body.range.length !== 2 || !rec.body.range.every(Number.isFinite) || rec.body.range[0] > rec.body.range[1])) errs.push("range must be two finite numbers, low first");
  if (rec.kind === "quantity" && typeof rec.body.value === "number" && !Number.isFinite(rec.body.value)) errs.push("value is not finite");
  if (rec.kind === "time") for (const k of ["from", "to", "at"]) if (rec.body[k] && !validDate(rec.body[k])) errs.push(`time.${k} is not a valid partial date`);
  if (rec.kind === "applicability" && JSON.stringify(rec.body).match(/"score"|"rating"|"weight"/)) errs.push("applicability carries no score");
  if (errs.length) return { state: "invalid", why: errs };
  const s = S.get(rec.target.statement);
  if (!s && !rec.fixture) return { state: "invalid", why: ["no such statement"] };
  if (s && (s.version !== rec.target.version || hashStatement(s) !== rec.target.contentHash)) return { state: "stale", why: ["the statement changed since this companion was written"] };
  if (rec.validUntil && rec.validUntil < asOf) return { state: "expired", why: ["valid until " + rec.validUntil] };
  if (rec.validFrom > asOf) return { state: "not yet valid", why: ["valid from " + rec.validFrom] };
  if (rec.status !== "approved") return { state: "inactive", why: ["not approved"] };
  return { state: "active", why: [] };
}
// a statement that needs a material qualifier is withheld until that qualifier is active
function withheld(statementId, recs, S, asOf) {
  const mat = recs.filter(r => r.target.statement === statementId && r.material);
  const blocking = mat.filter(r => stateOf(r, S, asOf).state !== "active").map(r => r.id);
  return { withheld: blocking.length > 0, because: blocking };
}

function run() {
  const S = statements(), src = L.readJSON(FILE), recs = src.records;
  const ids = new Set(), errors = [];
  for (const r of recs) { if (ids.has(r.id)) errors.push("duplicate " + r.id); ids.add(r.id); }
  const rows = recs.map(r => ({ id: r.id, kind: r.kind, statement: r.target.statement, material: r.material, fixture: !!r.fixture, ...stateOf(r, S) }));
  const targets = [...new Set(recs.filter(r => !r.fixture).map(r => r.target.statement))].sort();
  const report = {
    _meta: { what: "State of each Prompt 04A companion record on the fixed reading date. No companion is approved, so none is active; a statement with a material qualifier that is not active is withheld. Nothing here enters the release graph.", asOf: AS_OF },
    counts: { records: rows.length, byState: rows.reduce((o, r) => (o[r.state] = (o[r.state] || 0) + 1, o), {}), byKind: rows.reduce((o, r) => (o[r.kind] = (o[r.kind] || 0) + 1, o), {}) },
    records: rows,
    statements: targets.map(id => ({ id, ...withheld(id, recs, S, AS_OF), disagreements: disagreements(recs, id) }))
  };
  for (const r of rows) if (!r.fixture && r.state === "invalid") errors.push(`${r.id}: ${r.why.join("; ")}`);
  return { report, errors, file: L.ser(report) };
}

module.exports = { hashStatement, statements, combine, identity, before, validDate, stateOf, withheld, disagreements, run, FILE, REPORT, AS_OF };

if (require.main === module) {
  const x = run();
  if (x.errors.length) { console.error("companion: " + x.errors.join("\n  ")); process.exit(1); }
  if (process.argv.includes("--check")) {
    if (!fs.existsSync(REPORT) || fs.readFileSync(REPORT, "utf8") !== x.file) { console.error("companion --check: state-04a.json differs; run node tools/taxonomy/companion.js"); process.exit(1); }
    console.log(`companion --check: match (${JSON.stringify(x.report.counts.byState)})`);
  } else { fs.writeFileSync(REPORT, x.file); console.log(`companion: ${JSON.stringify(x.report.counts)}`); }
}
