// Prompt 04A work package D: declarative reasoning rules and their evaluator. Not public; nothing here reaches a page.
// Run: node tools/taxonomy/rules.js [--check]
//
// The contract (docs/architecture/TAXONOMY-REASONING-CONTRACT.md):
// - A rule reads named facts from a fixed registry. No eval, no Function, no property paths, no templates that run,
//   no recursion beyond MAX_DEPTH, no rule reading another rule's output (no chaining).
// - Five truth states: TRUE, FALSE, UNKNOWN, CONTESTED, NA (not applicable). NOT keeps UNKNOWN, CONTESTED and NA.
//   ALL: FALSE on any confirmed false; else CONTESTED, else UNKNOWN, else NA if any operand is one; else TRUE.
//   ANY: TRUE on any confirmed true; else CONTESTED, else UNKNOWN; NA when every operand is NA; else FALSE.
//   Empty groups are refused when a rule is read.
// - Comparisons: "<" and ">" are strict (equal is FALSE); "<=", ">=" and "=" hold at equality. Both sides carry the
//   registry unit; a value in another unit, or a value that is not a finite number, is refused.
// - Results: outside scope, not applicable, not raised, cannot conclude, contested, raised, raised (qualified), excepted.
//   A contested or unknown condition never gives "not raised"; an unknown or contested exception never excepts and
//   leaves the finding qualified. Missing evidence never yields a favourable result.
// - A fact resting on a statement that is withheld (companion.js) is read as unknown.
"use strict";
const fs = require("fs"), path = require("path");
const L = require("./lib.js"), C = require("./companion.js");

const DIR = path.join(L.DATA, "rules");
const RULES = path.join(DIR, "rules-04a.json"), SCEN = path.join(DIR, "scenarios-04a.json"), OUT = path.join(DIR, "derivations-04a.json");
const MAX_DEPTH = 4, MAX_NODES = 24;
const T = "TRUE", F = "FALSE", U = "UNKNOWN", X = "CONTESTED", N = "NA";
const OPS = ["<", "<=", ">", ">=", "="];
const NAME = /^[a-z][A-Za-z0-9]*$/;
const RESULT = { out: "outside scope", na: "not applicable", no: "not raised", unk: "cannot conclude", con: "contested", yes: "raised", q: "raised (qualified)", ex: "excepted" };
const FAVOURABLE = new Set([RESULT.no, RESULT.ex]);

// ---------- reading a rule ----------
function checkCond(c, reg, depth, count, used, errs, where) {
  if (depth > MAX_DEPTH) { errs.push(`${where}: nested deeper than ${MAX_DEPTH}`); return; }
  if (++count.n > MAX_NODES) { errs.push(`${where}: more than ${MAX_NODES} parts`); return; }
  if (!c || typeof c !== "object" || Array.isArray(c)) { errs.push(`${where}: a condition is an object`); return; }
  const keys = Object.keys(c).sort().join();
  if (keys === "all" || keys === "any") {
    const g = c.all || c.any;
    if (!Array.isArray(g) || !g.length) { errs.push(`${where}: empty or malformed ${keys} group`); return; }
    g.forEach((x, i) => checkCond(x, reg, depth + 1, count, used, errs, `${where}.${keys}[${i}]`)); return;
  }
  if (keys === "not") return checkCond(c.not, reg, depth + 1, count, used, errs, where + ".not");
  const f = c.fact;
  if (typeof f !== "string" || !NAME.test(f) || !Object.prototype.hasOwnProperty.call(reg, f)) { errs.push(`${where}: unknown fact ${JSON.stringify(f)}`); return; }
  used.add(f); const d = reg[f];
  if (keys === "fact,is") { if (d.type !== "bool" || typeof c.is !== "boolean") errs.push(`${where}: "is" needs a true/false fact and value`); return; }
  if (keys === "fact,in") { if (d.type !== "enum" || !Array.isArray(c.in) || !c.in.length || !c.in.every(v => d.values.includes(v))) errs.push(`${where}: "in" needs values from ${f}'s list`); return; }
  if (keys === "cmp,fact,value" || keys === "cmp,fact,other" || keys === "cmp,fact,unit,value") {
    if (d.type !== "number") { errs.push(`${where}: ${f} is not a number`); return; }
    if (!OPS.includes(c.cmp)) { errs.push(`${where}: comparison ${JSON.stringify(c.cmp)} not allowed`); return; }
    if ("other" in c) { const o = c.other; if (typeof o !== "string" || !Object.prototype.hasOwnProperty.call(reg, o) || reg[o].type !== "number") { errs.push(`${where}: other fact ${JSON.stringify(o)} is not a number fact`); return; } if (reg[o].unit !== d.unit) errs.push(`${where}: ${f} and ${o} have different units`); used.add(o); return; }
    if (typeof c.value !== "number" || !Number.isFinite(c.value)) errs.push(`${where}: threshold is not a finite number`);
    if (c.unit !== undefined && c.unit !== d.unit) errs.push(`${where}: threshold unit ${c.unit} is not ${d.unit}`);
    return;
  }
  errs.push(`${where}: condition keys ${keys} not allowed`);
}
const TOKEN = /\{fact:([A-Za-z0-9]+)\}/g;
function checkRule(r, reg) {
  const errs = L.check("rule", r).map(e => `${r.id || "?"}: ${e}`), used = new Set();
  if (errs.length) return { errs, used };
  checkCond(r.condition, reg, 1, { n: 0 }, used, errs, r.id);
  r.exceptions.forEach((e, i) => checkCond(e, reg, 1, { n: 0 }, used, errs, `${r.id}.exceptions[${i}]`));
  const rest = r.output.replace(TOKEN, (m, f) => { if (!used.has(f)) errs.push(`${r.id}: output names ${f}, which the rule does not read`); return ""; });
  if (/[{}$`]/.test(rest)) errs.push(`${r.id}: output holds a placeholder that is not {fact:name}`);
  return { errs, used };
}
function load(rulesFile = RULES) {
  const src = L.readJSON(rulesFile), reg = src.facts, errs = [];
  for (const [k, d] of Object.entries(reg)) {
    if (!NAME.test(k)) errs.push(`fact name ${k}`);
    if (!["bool", "number", "enum"].includes(d.type)) errs.push(`fact ${k}: type ${d.type}`);
    if (d.type === "number" && !d.unit) errs.push(`fact ${k}: a number needs a unit`);
    if (d.type === "enum" && !(Array.isArray(d.values) && d.values.length)) errs.push(`fact ${k}: an enum needs values`);
  }
  const ids = new Set(), used = {};
  for (const r of src.rules) { if (ids.has(r.id)) errs.push("repeated rule " + r.id); ids.add(r.id); const c = checkRule(r, reg); errs.push(...c.errs); used[r.id] = [...c.used].sort(); }
  return { src, reg, rules: src.rules, used, errs };
}

// ---------- reading a fact ----------
// a fact in a scenario: {value, unit?, claims?, source?} | {state: "unknown"|"not applicable"} | {state: "contested", values: [...]}
function readFact(name, facts, reg, ctx) {
  const d = reg[name], f = facts[name];
  if (!f) return { state: U, why: "not provided" };
  if (f.claims) { const held = f.claims.filter(id => ctx.withheld.has(id)); if (held.length) return { state: U, why: "rests on withheld statement " + held.join(", ") }; }
  if (f.state === "unknown") return { state: U, why: f.why || "unknown" };
  if (f.state === "not applicable") return { state: N, why: f.why || "not applicable" };
  if (f.state === "contested") return { state: X, why: "sources disagree: " + f.values.map(v => JSON.stringify(v.value) + (v.source ? " (" + v.source + ")" : "")).join(" vs ") };
  const v = f.value;
  if (d.type === "bool" && typeof v !== "boolean") throw new Error(`fact ${name}: ${JSON.stringify(v)} is not true or false`);
  if (d.type === "enum" && !d.values.includes(v)) throw new Error(`fact ${name}: ${JSON.stringify(v)} is not one of its values`);
  if (d.type === "number") { if (typeof v !== "number" || !Number.isFinite(v)) throw new Error(`fact ${name}: value is not a finite number`); if (f.unit !== d.unit) throw new Error(`fact ${name}: unit ${f.unit} is not ${d.unit}`); }
  return { state: "value", value: v };
}

// ---------- evaluating ----------
function evalCond(c, facts, reg, ctx, trace) {
  if (c.all || c.any) {
    const vs = (c.all || c.any).map(x => evalCond(x, facts, reg, ctx, trace));
    if (c.all) return vs.includes(F) ? F : vs.includes(X) ? X : vs.includes(U) ? U : vs.includes(N) ? N : T;
    return vs.includes(T) ? T : vs.includes(X) ? X : vs.includes(U) ? U : vs.every(v => v === N) ? N : F;
  }
  if (c.not) { const v = evalCond(c.not, facts, reg, ctx, trace); return v === T ? F : v === F ? T : v; }
  const a = readFact(c.fact, facts, reg, ctx); trace.push({ fact: c.fact, ...a });
  let b = null;
  if ("other" in c) { b = readFact(c.other, facts, reg, ctx); trace.push({ fact: c.other, ...b }); }
  const states = [a, b].filter(Boolean).map(x => x.state);
  if (states.includes(X)) return X; if (states.includes(U)) return U; if (states.includes(N)) return N;
  if ("is" in c) return a.value === c.is ? T : F;
  if ("in" in c) return c.in.includes(a.value) ? T : F;
  const x = a.value, y = b ? b.value : c.value;
  const r = c.cmp === "<" ? x < y : c.cmp === "<=" ? x <= y : c.cmp === ">" ? x > y : c.cmp === ">=" ? x >= y : x === y;
  return r ? T : F;
}
function render(tpl, facts) { return tpl.replace(TOKEN, (m, f) => facts[f] && "value" in facts[f] ? String(facts[f].value) : "[" + f + " not known]"); }

function evaluate(rule, scenario, reg, ctx) {
  const types = scenario.inputTypes;
  if (!rule.inputTypes.some(t => types.includes(t))) return { rule: rule.id, version: rule.version, result: RESULT.out, truth: null, missing: [], conflicts: [], exceptions: [] };
  const trace = [], truth = evalCond(rule.condition, scenario.facts, reg, ctx, trace);
  const missing = [...new Set(trace.filter(t => t.state === U).map(t => t.fact))], conflicts = [...new Set(trace.filter(t => t.state === X).map(t => t.fact))];
  const out = { rule: rule.id, version: rule.version, truth, missing, conflicts, exceptions: [] };
  if (truth === N) return { ...out, result: RESULT.na };
  if (truth === F) return { ...out, result: RESULT.no };
  if (truth === U) return { ...out, result: RESULT.unk };
  if (truth === X) return { ...out, result: RESULT.con };
  const ex = rule.exceptions.map(e => { const tr = []; const v = evalCond(e, scenario.facts, reg, ctx, tr); return { truth: v, facts: tr.map(t => t.fact), missing: tr.filter(t => t.state === U).map(t => t.fact), conflicts: tr.filter(t => t.state === X).map(t => t.fact) }; });
  out.exceptions = ex;
  if (ex.some(e => e.truth === T)) return { ...out, result: RESULT.ex };
  const open = ex.filter(e => e.truth === U || e.truth === X);
  for (const e of open) { out.missing.push(...e.missing.filter(f => !out.missing.includes(f))); out.conflicts.push(...e.conflicts.filter(f => !out.conflicts.includes(f))); }
  return { ...out, result: open.length ? RESULT.q : RESULT.yes, text: render(rule.output, scenario.facts) };
}

// ---------- derivations ----------
function context() {
  const S = C.statements(), recs = L.readJSON(C.FILE).records, withheld = new Set();
  for (const id of S.keys()) if (C.withheld(id, recs, S, C.AS_OF).withheld) withheld.add(id);
  return { S, withheld };
}
function derive(scenario, variant, L0, ctx) {
  const { reg, rules } = L0, sc = { inputTypes: scenario.inputTypes, facts: variant.facts };
  const results = rules.map(r => evaluate(r, sc, reg, ctx));
  const inScope = results.filter(r => r.result !== RESULT.out);
  const claimIds = [...new Set(Object.values(variant.facts).flatMap(f => f.claims || []))].sort();
  const claims = claimIds.map(id => { const s = ctx.S.get(id); if (!s) throw new Error(`${scenario.id}/${variant.id}: claim ${id} does not exist`); return { id, version: s.version, contentHash: C.hashStatement(s), withheld: ctx.withheld.has(id) }; });
  const sources = [...new Set(Object.values(variant.facts).flatMap(f => [f.source, ...(f.values || []).map(v => v.source)]).filter(Boolean))].sort();
  const by = k => inScope.filter(r => r.result === k).map(r => r.rule);
  const missing = [...new Set(inScope.flatMap(r => r.missing))].sort(), conflicts = [...new Set(inScope.flatMap(r => r.conflicts))].sort();
  const rec = {
    scenario: scenario.id, variant: variant.id, synthetic: true, label: scenario.label + " (" + variant.id + ")",
    inputs: { inputTypes: scenario.inputTypes, facts: variant.facts },
    claims, sources,
    checks: { factsRead: Object.keys(variant.facts).length, claimsWithheld: claims.filter(c => c.withheld).map(c => c.id), rulesInScope: inScope.length },
    rules: inScope.map(r => ({ id: r.rule, version: r.version, result: r.result, missing: r.missing, conflicts: r.conflicts, ...(r.text ? { text: r.text } : {}) })),
    assumptions: variant.assumptions || scenario.assumptions || [],
    exceptions: inScope.filter(r => r.result === RESULT.ex).map(r => r.rule),
    missingFacts: missing, conflicts,
    finding: { raised: by(RESULT.yes), qualified: by(RESULT.q), cannotConclude: by(RESULT.unk), contested: by(RESULT.con), notRaised: by(RESULT.no), excepted: by(RESULT.ex), notApplicable: by(RESULT.na) },
    limits: ["Synthetic scenario: not evidence about any real place, programme or person.", "Rules and claims are drafts with no review; nothing here is a conclusion of Common Shade.", "Not raised means the rule's condition is false on the facts given, not that the protection works."],
    whatCouldChange: [...missing.map(f => `knowing ${f}`), ...conflicts.map(f => `resolving the disagreement on ${f}`)]
  };
  rec.explanation = explain(rec, L0);
  rec.hash = L.sha(JSON.stringify(L.stable(rec)));
  return rec;
}
function explain(rec, L0) {
  const t = id => L0.rules.find(r => r.id === id).title.toLowerCase();
  const list = ids => ids.map(t).join("; ");
  const f = rec.finding, parts = [];
  if (f.raised.length) parts.push(`Raised: ${list(f.raised)}.`);
  if (f.qualified.length) parts.push(`Raised with an open exception: ${list(f.qualified)}.`);
  if (f.contested.length) parts.push(`Sources disagree, so no conclusion: ${list(f.contested)}.`);
  if (f.cannotConclude.length) parts.push(`Cannot conclude for lack of facts: ${list(f.cannotConclude)}.`);
  if (f.excepted.length) parts.push(`Not raised because a documented exception holds: ${list(f.excepted)}.`);
  if (!parts.length) parts.push("No rule in scope raised a concern on the facts given.");
  return `${rec.label}: ${parts.join(" ")} Synthetic scenario; draft rules.`;
}

function run() {
  const L0 = load(), errors = [...L0.errs];
  if (errors.length) return { errors, files: {} };
  const ctx = context(), sc = L.readJSON(SCEN), recs = [];
  for (const s of sc.scenarios) for (const v of s.variants) recs.push(derive(s, v, L0, ctx));
  const report = { _meta: { what: "Deterministic derivation records for the five synthetic paired scenarios of Prompt 04A. Each record's hash covers everything in it except the hash; run details are kept apart in _run.", rules: L0.src._meta.version, scenarios: sc._meta.version }, derivations: recs, _run: { tool: "tools/taxonomy/rules.js", asOf: C.AS_OF } };
  return { errors, files: { [OUT]: L.ser(report) }, report, L0, ctx };
}

if (require.main === module) {
  const r = run();
  if (r.errors.length) { console.error("rules: " + r.errors.join("\n")); process.exit(1); }
  const sum = r.report.derivations.map(d => `${d.scenario}/${d.variant}: ${Object.entries(d.finding).filter(([, v]) => v.length).map(([k, v]) => k + " " + v.length).join(", ")}`).join("\n  ");
  if (process.argv.includes("--check")) {
    const bad = Object.entries(r.files).filter(([f, v]) => !fs.existsSync(f) || fs.readFileSync(f, "utf8") !== v).map(([f]) => path.relative(L.ROOT, f));
    if (bad.length) { console.error("rules --check: differs from a fresh run: " + bad.join(", ") + "\n  run node tools/taxonomy/rules.js"); process.exit(1); }
    console.log(`rules --check: match (${r.L0.rules.length} rules, ${r.report.derivations.length} derivations)`);
  } else { for (const [f, v] of Object.entries(r.files)) fs.writeFileSync(f, v); console.log("rules:\n  " + sum); }
}
module.exports = { load, checkRule, readFact, evalCond, evaluate, derive, explain, context, run, RESULT, FAVOURABLE, T, F, U, X, N, RULES, SCEN, OUT, MAX_DEPTH, MAX_NODES };
