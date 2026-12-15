// Climate to Capital (/fund/climate-to-capital/): the calculation engine against independent expectations, then the
// built pages. Expectations never come from the function under test: the 72 benchmark rows are read from the supplied
// CSV (research/2026-12/climate-to-capital/fixtures/benchmark.csv, written by check_cases.py) and recomputed here with
// this file's own arithmetic; the edge cases are literal values from the specification.
//   node tools/check-climate-to-capital.js            engine, fixtures, content, pages
//   node tools/check-climate-to-capital.js --engine   engine and fixtures only (no built pages needed)
"use strict";
const fs = require("fs"), path = require("path");
const ROOT = path.join(__dirname, "..");
const C = require("../fund/climate-to-capital/c2c-core.js");
const K = require("../fund/climate-to-capital/c2c-cases.js");
const errs = [], notes = [];
const fail = m => errs.push(m);
const near = (a, b, tol) => typeof a === "number" && typeof b === "number" && Math.abs(a - b) <= tol;

// ---------- 1. the 72 benchmark rows ----------
const csv = fs.readFileSync(path.join(ROOT, "research/2026-12/climate-to-capital/fixtures/benchmark.csv"), "utf8").trim().split(/\r?\n/);
const head = csv.shift().split(",");
const rows = csv.map(l => Object.fromEntries(l.split(",").map((v, i) => [head[i], v])));
if (rows.length !== 72) fail(`benchmark: ${rows.length} rows, expected 72`);
// this file's own NPV, independent of the engine
const npvRef = (f, r) => f.reduce((s, v, t) => s + v / Math.pow(1 + r, t), 0);
const MAP = { "market|base": ["market", "base"], "market|paid stewardship": ["market", "paid"], "school|base": ["school", "base"], "school|no bill savings": ["school", "nosave"],
  "storage|0.65": ["storage", "base"], "storage|0.4": ["storage", "low"], "factory|base": ["factory", "base"], "factory|no replacement": ["factory", "norepl"],
  "housing|owner": ["housing", "base"], "housing|owner with fee": ["housing", "fee"], "warning|public cost": ["warning", "base"], "warning|higher premium": ["warning", "premium"] };
const groups = {};
rows.forEach(r => { (groups[`${r.fictional_case}|${r.scenario}`] = groups[`${r.fictional_case}|${r.scenario}`] || []).push(r); });
let checked = 0;
for (const [key, list] of Object.entries(groups)) {
  const m = MAP[key]; if (!m) { fail(`benchmark: no case mapping for ${key}`); continue; }
  if (list.length !== 6) fail(`benchmark ${key}: ${list.length} rows`);
  const doc = K.get(m[0]), res = C.results(doc, m[1]);
  if (!res.ok) { fail(`${key}: engine returned ${res.reason}`); continue; }
  const expFlows = list.map(r => Number(r.incremental_cash_before_finance_INR)), csvNpv = Number(list[0].case_NPV_at_8pct_INR_repeated_do_not_sum);
  // the CSV's NPV agrees with this file's own arithmetic on the CSV's flows (rounded to 4 dp in the CSV)
  if (!near(npvRef(expFlows, 0.08), csvNpv, 0.0001)) fail(`${key}: benchmark CSV NPV ${csvNpv} does not match its own flows (${npvRef(expFlows, 0.08)})`);
  list.forEach((r, t) => {
    checked++;
    if (!near(res.flows[t], expFlows[t], 0.01)) fail(`${key} t${t}: flow ${res.flows[t]} expected ${expFlows[t]}`);
    if (!res.npv.ok || !near(res.npv.value, csvNpv, 0.01)) fail(`${key} t${t}: NPV ${res.npv.value} expected ${csvNpv}`);
    const bud = Number(r.operations_budget_separate_INR), ourBud = t === 0 ? 0 : res.budget[t];
    if (!near(ourBud, bud, 0.01)) fail(`${key} t${t}: budget ${ourBud} expected ${bud}`);
    const svc = Number(r.debt_service_INR), ourSvc = res.service ? res.service[t] : 0;
    if (!near(ourSvc, svc, 0.01)) fail(`${key} t${t}: debt service ${ourSvc} expected ${svc}`);
    const ds = r.DSCR_or_blank;
    if (ds === "") { if (res.dscr && res.dscr.rows[t] && res.dscr.rows[t].value !== undefined) fail(`${key} t${t}: DSCR shown where none is due`); }
    else { const row = res.dscr && res.dscr.rows[t]; if (!row || !near(row.value, Number(ds), 1e-6)) fail(`${key} t${t}: DSCR ${row && row.value} expected ${ds}`); }
  });
}
// the spec's named values, as literals
const SPEC = { "market|base": -1918687.81, "market|paid": -2158250.41, "school|base": -780218.70, "school|nosave": -1019781.30, "storage|base": 395626.02, "storage|low": -1001822.49,
  "factory|base": -337009.46, "factory|norepl": -241749.59, "housing|base": -1159708.40, "housing|fee": -920145.80, "warning|base": -1298542.01, "warning|premium": -1418323.31 };
for (const [k, v] of Object.entries(SPEC)) { const [c, s] = k.split("|"), r = C.results(K.get(c), s); if (!r.npv.ok || Math.abs(C.round(r.npv.value, 2) - v) > 0.005) fail(`spec NPV ${k}: ${r.npv.value} expected ${v}`); }

// ---------- 2. case-specific figures from the specification ----------
{ const d = K.get("market"), b = C.results(d, "base"), p = C.results(d, "paid");
  if (b.gap[1] !== 60000) fail(`market: base annual gap ${b.gap[1]}, expected 60000`);
  if (p.gap[1] !== 120000) fail(`market: paid stewardship gap ${p.gap[1]}, expected 120000`);
  const c100 = C.chargePerUnit(120000, 500, 12, 1), c80 = C.chargePerUnit(120000, 500, 12, 0.8);
  if (!near(c100.value, 20, 1e-9) || !near(c80.value, 25, 1e-9)) fail(`market: charges ${c100.value} and ${c80.value}, expected 20 and 25`);
  if (C.chargePerUnit(0, 500, 12, 1).state !== "not-applicable") fail("market: no gap gives a charge");
  const tb = C.timeBurden(2, 300, 4); if (tb.value !== 2400) fail("market: unpaid time 2 h × 300 × 4 is not 2,400 person-hours");
  const cap = d.inputs.filter(i => /^cap/.test(i.id)).reduce((s, i) => s + i.value, 0); if (cap !== 1200000) fail("market: capital decomposition does not add to 1,200,000");
  // a six-month late instalment: annual cash balances but a month runs short
  const ok = C.treasury(0, [{ label: "budget", annual: 120000, sign: 1, months: [1, 7] }, { label: "fees", annual: 60000, sign: 1, months: [1, 7] }, { label: "costs", annual: 180000, sign: -1 }]);
  const late = C.treasury(0, [{ label: "budget", annual: 120000, sign: 1, months: [1, 7], delay: 6 }, { label: "fees", annual: 60000, sign: 1, months: [1, 7] }, { label: "costs", annual: 180000, sign: -1 }]);
  if (ok.firstShortfall !== null || Math.abs(ok.closing) > 1e-6) fail("market: on-time instalments should not run short");
  if (late.firstShortfall === null) fail("market: a six-month late instalment shows no monthly shortfall");
  if (late.arrivesAfter <= 0) fail("market: the instalment pushed past the year is not reported");
}
{ const d = K.get("school"), b = C.results(d, "base"), n = C.results(d, "nosave");
  const du = [1, 2, 3, 4, 5].reduce((s, t) => s + 12000 / Math.pow(1.08, t), 0);
  if (!near(b.costPerUnit.value, 780218.6989 / du, 1e-4) || !near(n.costPerUnit.value, 1019781.3011 / du, 1e-4)) fail(`school: cost per discounted pupil-hour ${b.costPerUnit.value}, ${n.costPerUnit.value}`);
  if (b.debt) fail("school: a loan appears in a public expenditure case");
}
{ const d = K.get("storage"), b = C.results(d, "base"), l = C.results(d, "low");
  const exp = [1.428571, 1.538462, 1.666667, 1.818182];
  exp.forEach((e, i) => { if (!near(b.dscr.rows[i + 1].value, e, 1e-6)) fail(`storage: DSCR year ${i + 1} ${b.dscr.rows[i + 1].value} expected ${e}`); });
  if (!near(l.dscr.rows[1].value, 0.595238, 1e-6)) fail(`storage: DSCR at 40% ${l.dscr.rows[1].value}`);
  if (b.dscr.min.t !== 1 || l.dscr.min.t !== 1) fail("storage: minimum DSCR not in year 1");
  if (b.dscr.rows[5].state !== "not-applicable") fail("storage: DSCR shown in year 5 with nothing due");
  const cu = C.coverageUtilisation(310000, 420000, 20000, 70); if (!near(cu.value, 0.52142857, 1e-8)) fail(`storage: coverage utilisation ${cu.value}`);
  const be = C.breakEven(310000, 70, 20000); if (!near(be.value / 20000, 310000 / 1400000, 1e-12)) fail("storage: operating break-even");
  if (b.debt.rows[0].principal !== 300000 || b.debt.rows[0].interest !== 120000) fail("storage: year-one principal and interest");
  const eq = d.inputs.find(i => i.id === "equity").value, loan = d.inputs.find(i => i.id === "loan").value; if (eq + loan !== 2000000) fail("storage: loan and equity do not fund the capex");
}
{ const b = C.results(K.get("factory"), "base"); if (b.flows[3] !== 120000) fail(`factory: year 3 flow ${b.flows[3]}, expected 120000`); }
{ const d = K.get("housing"), f = C.results(d, "fee"), e = f.ev;
  const tenants = C.ledgerFlows(e, "tenants"); if (tenants[1] !== 50 * 12 * 50) fail(`housing: tenant ledger ${tenants[1]}, expected 30,000 (50 a month × 50 homes)`);
  if (f.consolidated.unpaired.length) fail("housing: the fee transfer does not cancel in the consolidated view");
  const cons = f.consolidated.flows, own = f.flows; if (cons[1] !== own[1] - 60000 + 60000 - 60000 + 90000 - 0 - 30000 + 0) { /* owner −40,000 + tenants' saving 90,000 = 50,000 */ }
  if (cons[1] !== -40000 + 90000) fail(`housing: consolidated year 1 ${cons[1]}, expected 50,000 (the fee cancels)`);
}
{ const d = K.get("warning"), b = C.results(d, "base"), p = C.results(d, "premium");
  if (b.gap[1] !== 40000 || p.gap[1] !== 70000) fail(`warning: gaps ${b.gap[1]} and ${p.gap[1]}, expected 40,000 and 70,000`); }

// ---------- 3. edge cases from the specification ----------
{ const a = C.npv([-100, 110], 0.10); if (!near(a.value, 0, 1e-9)) fail("edge: NPV [-100,110] at 10% is not zero");
  const i1 = C.irr([-100, 110]); if (!i1.ok || !near(i1.value, 0.10, 1e-6)) fail(`edge: IRR [-100,110] ${i1.value}`);
  const i2 = C.irr([-100, 230, -132]); if (i2.state !== "ambiguous" || i2.roots.length !== 2 || !near(i2.roots[0], 0.10, 1e-6) || !near(i2.roots[1], 0.20, 1e-6)) fail("edge: [-100,230,-132] does not report two roots at 10% and 20%");
  if (C.irr([-100, -20, -5]).ok) fail("edge: all-negative flows return an IRR");
  const i3 = C.irr([-100, 100]); if (!i3.ok || !near(i3.value, 0, 1e-9)) fail(`edge: IRR [-100,100] ${i3.value}`);
  if (!near(C.npv([-100, 100], 0).value, 0, 1e-12)) fail("edge: a zero discount rate fails");
  if (C.irr([0, 0, 0]).state !== "not-applicable") fail("edge: all-zero flows give an IRR");
  const z = C.dscr([null, 0], [0, 50]); if (z.rows[1].value !== 0 || z.rows[0].state !== "not-applicable") fail("edge: zero CFADS with service due is not 0, or no service is not N/A");
  if (C.dscr([null, 10], [0, 0]).state !== "not-applicable") fail("edge: no service at all is not N/A");
  if (C.toRupees(1, "crore").value !== 10000000 || C.toRupees(1, "lakh").value !== 100000) fail("edge: crore or lakh");
  if (C.areaCost(25.16, 190).value !== 47804000) fail("edge: 25.16 ha at 190 per m² is not 47,804,000");
  if (C.toRupees(1, "bushel").ok) fail("edge: an unrecognised unit is accepted");
  if (C.npv([-100, null, 50], 0.08).ok || C.npv([-100, "", 50], 0.08).ok) fail("edge: a blank flow became zero");
  if (C.num("") !== null || C.num("  ") !== null || C.num(undefined) !== null || C.num("0") !== 0 || C.num("1,20,000") !== 120000 || C.num("-5") !== -5) fail("edge: num() coercion");
  if (C.npv([-100, 50], -1).ok || C.npv([-100, 50], -1.5).ok) fail("edge: a rate at or below −100% is accepted");
  // debt: zero rate, grace, balloon, incomplete term
  const zr = C.debtSchedule({ principal: 1000, rate: 0, term: 4, method: "level" }); if (zr.rows.some(r => r.service !== 250)) fail("edge: zero-rate loan");
  const gb = C.debtSchedule({ principal: 1000, rate: 0.1, term: 4, grace: 1, balloon: 400 });
  if (gb.rows[0].principal !== 0 || gb.rows[0].interest !== 100 || !near(gb.rows[3].principal, 600, 1e-9) || gb.rows[3].close !== 0) fail("edge: grace and balloon");
  const cp = C.debtSchedule({ principal: 1000, rate: 0.1, term: 3, grace: 1, capitalise: true }); if (!near(cp.rows[0].close, 1100, 1e-9) || cp.rows[0].service !== 0) fail("edge: capitalised grace interest");
  cp.rows.forEach(r => { if (!near(r.close, r.open + r.capitalised - r.principal, 1e-6)) fail("edge: closing balance does not reconcile"); });
  const lv = C.debtSchedule({ principal: 1000, rate: 0.1, term: 4, method: "level" }); const s0 = lv.rows[0].service; if (lv.rows.some(r => !near(r.service, s0, 1e-6))) fail("edge: level payments are not level");
  const long = C.debtSchedule({ principal: 1000, rate: 0.1, term: 8, horizon: 5 }); if (!long.note || !(long.outstandingAtHorizon > 0)) fail("edge: a loan beyond the horizon does not disclose its balance");
  // payback
  const pb = C.payback([-100, 30, 40, 50]); if (!near(pb.value, 2.6, 1e-12)) fail("edge: payback interpolation");
  if (C.payback([-100, 10, 10]).ok) fail("edge: unrecovered payback reports a value");
  const rev = C.payback([-100, 120, -50]); if (!/below zero again/.test(rev.note || "")) fail("edge: a later reversal is not warned");
  // break-even
  if (C.breakEven(100, 0).state !== "not-applicable" || C.breakEven(1000, 1, 10).state !== "impossible") fail("edge: break-even states");
  // a guarantee leaves upfront funding unchanged; a reserve is a use; restricted money stays with its use; uncommitted is separate
  const su = C.sourcesUses([{ id: "b", label: "Budget", kind: "budget", amount: 800000 }, { id: "g", label: "Guarantee", kind: "guarantee", amount: 500000 }, { id: "r", label: "Restricted grant", kind: "grant", amount: 300000, restrictedTo: ["shade"] }, { id: "u", label: "Pledge", kind: "grant", amount: 100000, committed: false }],
    [{ id: "shade", label: "Shade", amount: 200000 }, { id: "works", label: "Works", amount: 900000 }, { id: "reserve", label: "Reserve", amount: 100000 }]);
  if (su.committed !== 1100000 || su.uncommitted !== 100000 || su.backstops.length !== 1 || su.totalUses !== 1200000) fail("edge: sources and uses totals (guarantee counted as cash, or committed and uncommitted mixed)");
  if (!near(su.unallocated, 100000, 1e-9)) fail("edge: restricted money left over is not shown as unspent");
  const noG = C.sourcesUses([{ id: "b", kind: "budget", amount: 800000 }], [{ id: "x", label: "x", amount: 1000000 }]), withG = C.sourcesUses([{ id: "b", kind: "budget", amount: 800000 }, { id: "g", kind: "guarantee", amount: 1000000 }], [{ id: "x", label: "x", amount: 1000000 }]);
  if (noG.uncoveredTotal !== withG.uncoveredTotal) fail("edge: a guarantee changed upfront funding");
  // a grant cannot improve pre-financing project metrics: the market's NPV is the same with or without its budget line
  const m = K.get("market"), withBudget = C.results(m, "base").npv.value; m.items = m.items.filter(i => i.kind !== "budget"); if (C.results(m, "base").npv.value !== withBudget) fail("edge: a budget allocation changed the pre-financing NPV");
  // paid maintenance changes operating cost
  if (C.results(K.get("market"), "paid").flows[1] !== -240000) fail("edge: paid stewardship does not change operating cost");
  // blank inputs never become zero
  const bl = K.get("market"); bl.inputs.find(i => i.id === "opex").value = null; const br = C.results(bl, "base"); if (br.npv.ok) fail("edge: a blank operating cost produced an NPV");
  // a blank project has no illustrative values
  const nb = K.blank(); if (nb.inputs.some(i => i.value !== null) || nb.items.length) fail("edge: a blank project carries values");
  // rates
  if (!near(C.nominalFromReal(0.08, 0.05).value, 0.134, 1e-12)) fail("edge: nominal from real");
  if (!near(C.monthlyFromEffective(0.1268250301319697).value, 0.01, 1e-12)) fail("edge: effective monthly rate");
  // reverse stress and sensitivity on the storage case
  const st = K.get("storage"), rs = C.reverseStress(st, {}, "util", 0.3, 0.9, "mindscr", 1);
  if (!rs.ok || !near(rs.value, 0.52142857, 1e-5)) fail(`edge: reverse stress utilisation for DSCR 1 is ${rs.value}`);
  const rk = C.ranked(st, {}, ["util", "price", "fixed", "varCost"], 0.9, 1.1, "npv"); if (rk.length !== 4 || rk[0].swing < rk[3].swing) fail("edge: ranked sensitivity not ordered");
  const gr = C.grid(st, {}, "util", [0.8, 1, 1.2], "price", [0.9, 1, 1.1], "npv"); if (!near(gr[1][1], 395626.0222, 0.01)) fail("edge: grid centre is not the base");
  // scenario comparison shows only what changed; restoring base restores the original
  const cmp = C.compare(st, "base", "low"); if (cmp.changed.length !== 1 || cmp.changed[0].id !== "util") fail("edge: comparison lists unchanged inputs");
  if (C.results(st, "base").npv.value !== C.results(K.get("storage"), "base").npv.value) fail("edge: base changed after a scenario was reviewed");
}

// ---------- 4. imports ----------
{ const good = JSON.stringify(K.get("market"));
  const r = C.readImport(good); if (!r.ok || r.doc.inputs.length !== K.get("market").inputs.length) fail("import: a valid file did not read back");
  if (C.readImport("{not json").ok || C.readImport(JSON.stringify({ format: "other" })).ok) fail("import: malformed or foreign files accepted");
  if (C.readImport(JSON.stringify({ format: C.FORMAT, version: 99 })).ok) fail("import: a newer version accepted");
  const evil = C.readImport(`{"format":"${C.FORMAT}","version":1,"__proto__":{"polluted":1},"inputs":[{"id":"__proto__","value":1},{"id":"a","value":"=HYPERLINK(1)"}],"items":[{"id":"x","kind":"opex","f":["a","nope"]}]}`);
  if (({}).polluted || !evil.ok || evil.doc.inputs.some(i => i.id === "__proto__") || evil.doc.inputs[0].value !== null) fail("import: unsafe keys or a formula string passed through");
  if (C.readImport("x".repeat(2000001)).ok) fail("import: an oversized file was read");
  const tot = C.readImport(JSON.stringify(Object.assign(K.get("market"), { totals: { npv: 999 } }))); if (tot.doc.totals) fail("import: an imported total was kept");
  // a repeated import never doubles a cost; an edited value is never overwritten
  const base = K.get("market"), inc = C.cleanDoc(K.get("market")).doc; inc.inputs.find(i => i.id === "opex").value = 200000;
  const once = C.mergeImport(base, inc, { opex: true }), twice = C.mergeImport(once.doc, inc, { opex: true });
  if (twice.doc.inputs.length !== base.inputs.length || twice.doc.items.length !== base.items.length) fail("import: a second import added lines");
  if (twice.doc.inputs.find(i => i.id === "opex").value !== 180000) fail("import: an edited value was overwritten");
  if (C.cellText("=1+1") !== "'=1+1" || C.cellText("-5") !== "-5" || C.cellText("@SUM") !== "'@SUM") fail("import: spreadsheet text is not neutralised");
}
console.log(`  climate to capital engine: ${checked} benchmark rows within 0.01 INR and 1e-6 on ratios; ${Object.keys(SPEC).length} named NPVs; edge cases, debt, sources and uses, treasury, imports`);

// ---------- 5. content and pages (after a build) ----------
if (!process.argv.includes("--engine")) {
  try { require("./check-climate-to-capital-pages.js")(fail, notes); } catch (e) { if (e.code === "MODULE_NOT_FOUND" && /check-climate-to-capital-pages/.test(e.message)) notes.push("pages check not written yet"); else throw e; }
}
notes.forEach(n => console.log(`  note: ${n}`));
if (errs.length) { console.error(errs.map(e => "  ✗ " + e).join("\n")); console.error(`check-climate-to-capital: ${errs.length} problem(s)`); process.exit(1); }
console.log("check-climate-to-capital: all good");
