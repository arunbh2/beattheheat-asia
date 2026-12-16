/* Common Shade: the Heat Finance Lab, the calculation engine (window.CS_C2C in the browser, module.exports in Node).
   Pure, deterministic functions, kept apart from the page and its words. No eval, no network, no storage.
   Every calculation returns one of three shapes:
     { ok: true,  value, unit, trace: [lines], note? }            a number with its unit and the substituted arithmetic
     { ok: false, state: "unavailable",    reason }               an input is missing, conflicting or out of range
     { ok: false, state: "not-applicable", reason }               the question does not arise (no debt due, no root)
   A blank input is null, never zero. Amounts are held in full currency units as IEEE doubles; at the sizes in these
   exercises (below 10^12) a double carries every rupee and paisa exactly enough for the stated tolerance (0.01), and
   rounding happens only when a figure is displayed (round half away from zero, `round`).
   The project document (`doc`) is versioned: inputs by stable id, line items that multiply inputs, scenarios as
   override maps keyed by input id, and the records around them. Derived results are recomputed on every load and an
   imported total is never trusted. Method: docs/heat-finance-lab.md. */
(function (root, factory) {
  if (typeof module === "object" && module.exports) module.exports = factory();
  else root.CS_C2C = factory();
})(typeof self !== "undefined" ? self : this, function () {
  "use strict";
  // The public identity, defined once: the pages, the homepage, the menu, the share words, the search index and every
  // downloadable file read it from here (tools/heat-finance-lab-identity.js hands it to the builders). The c2c names in
  // files, classes and storage keys are private implementation details and stay, so saved work keeps loading.
  var LAB = { name: "The Heat Finance Lab", shortName: "Heat Finance Lab", slug: "heat-finance-lab", basePath: "/fund/heat-finance-lab/",
    question: "How do we pay for protection from extreme heat?", description: "A practical laboratory for designing, testing and financing climate adaptation projects.",
    question2: "What makes a good idea worth financing?", promise: "Take a project from an observed problem to a financing proposition you can defend.",
    file: "Common-Shade-Heat-Finance-Lab" };
  // project files: new ones carry FORMAT; files written before the rename carry the earlier format name and still import
  var VERSION = "1.0", FORMAT = "common-shade-heat-finance-lab", FORMATS = [FORMAT, "common-shade-climate-to-capital"], SCHEMA = 1, KEY = "cs-c2c-v1";
  var FIXTURE_NOTE = "Check the maths fixture: an invented arithmetic exercise in INR, not a local price, benchmark, lender term or recommended design.";

  // ---------- results ----------
  function val(value, unit, trace, note) { var r = { ok: true, value: value, unit: unit || "", trace: trace || [] }; if (note) r.note = note; return r; }
  function na(reason) { return { ok: false, state: "not-applicable", reason: reason }; }
  function un(reason) { return { ok: false, state: "unavailable", reason: reason }; }

  // ---------- numbers ----------
  // an input is a finite number or null. "" / undefined / null / "  " stay null; "0" is zero; "1,20,000" and "1,200,000" read as 1200000
  function num(x) {
    if (x === null || x === undefined) return null;
    if (typeof x === "number") return isFinite(x) ? x : null;
    var s = String(x).trim(); if (!s) return null;
    s = s.replace(/[\s,_]/g, "").replace(/^−/, "-");
    if (!/^[-+]?(\d+\.?\d*|\.\d+)(e[-+]?\d+)?$/i.test(s)) return null;
    var n = Number(s); return isFinite(n) ? n : null;
  }
  function round(x, dp) { var m = Math.pow(10, dp == null ? 2 : dp); var y = Math.abs(x) * m; var r = Math.floor(y + 0.5 + 1e-9) / m; return (x < 0 ? -r : r) || 0; }
  // Indian grouping (12,00,000) or international (1,200,000); the stored value never changes
  function fmt(x, opt) {
    opt = opt || {}; if (x === null || x === undefined || !isFinite(x)) return "–";
    var dp = opt.dp == null ? 0 : opt.dp, neg = x < 0, s = round(Math.abs(x), dp).toFixed(dp), parts = s.split("."), i = parts[0], out;
    if (opt.indian) { var last = i.slice(-3), rest = i.slice(0, -3); out = rest ? rest.replace(/\B(?=(\d{2})+(?!\d))/g, ",") + "," + last : last; }
    else out = i.replace(/\B(?=(\d{3})+(?!\d))/g, ",");
    return (neg ? "−" : "") + out + (parts[1] ? "." + parts[1] : "");
  }
  var UNITS = { rupee: 1, lakh: 100000, crore: 10000000, thousand: 1000, million: 1000000 };
  function toRupees(amount, unit) { var a = num(amount); if (a === null) return un("No amount entered."); var u = UNITS[unit]; if (!u) return un("Unrecognised unit: " + unit + "."); return val(a * u, "INR", [fmt(a, { dp: 2 }) + " " + unit + " × " + fmt(u) + " = " + fmt(a * u, { dp: 2 }) + " INR"]); }
  // an area in hectares at a rate per square metre (1 ha = 10,000 m²): a conversion, not a verified quote
  function areaCost(ha, ratePerM2) { var h = num(ha), r = num(ratePerM2); if (h === null || r === null) return un("Area or rate missing."); if (h < 0 || r < 0) return un("Area and rate cannot be negative."); var v = h * 10000 * r; return val(v, "INR", [fmt(h, { dp: 2 }) + " ha × 10,000 m²/ha × " + fmt(r, { dp: 2 }) + " INR/m² = " + fmt(v, { dp: 2 }) + " INR"], "A unit conversion. It is not a verified price or quote."); }

  // ---------- rates ----------
  function checkRate(r, label) { if (r === null) return "No " + (label || "rate") + " entered."; if (r <= -1) return "A rate of −100% or below has no meaning here."; return ""; }
  // (1 + nominal) = (1 + real)(1 + inflation)
  function nominalFromReal(real, infl) { var a = num(real), b = num(infl); var e = checkRate(a, "real rate") || checkRate(b, "inflation rate"); if (e) return un(e); var v = (1 + a) * (1 + b) - 1; return val(v, "per year", ["(1 + " + a + ") × (1 + " + b + ") − 1 = " + v]); }
  function realFromNominal(nom, infl) { var a = num(nom), b = num(infl); var e = checkRate(a, "nominal rate") || checkRate(b, "inflation rate"); if (e) return un(e); var v = (1 + a) / (1 + b) - 1; return val(v, "per year", ["(1 + " + a + ") ÷ (1 + " + b + ") − 1 = " + v]); }
  // an effective annual rate as its effective monthly equivalent; a nominal APR compounded monthly is APR ÷ 12 (a different convention)
  function monthlyFromEffective(ear) { var a = num(ear), e = checkRate(a, "annual rate"); if (e) return un(e); var v = Math.pow(1 + a, 1 / 12) - 1; return val(v, "per month", ["(1 + " + a + ")^(1/12) − 1 = " + v], "Effective monthly equivalent of an effective annual rate."); }
  function monthlyFromAPR(apr) { var a = num(apr), e = checkRate(a, "APR"); if (e) return un(e); return val(a / 12, "per month", [a + " ÷ 12 = " + a / 12], "Contractual nominal APR compounded monthly."); }

  // ---------- flows ----------
  function cleanFlows(flows) { if (!Array.isArray(flows) || !flows.length) return null; var out = []; for (var i = 0; i < flows.length; i++) { var v = num(flows[i]); if (v === null) return null; out.push(v); } return out; }
  function pv(flows, r) { var s = 0; for (var t = 0; t < flows.length; t++) s += flows[t] / Math.pow(1 + r, t); return s; }
  // NPV = CF0 + Σ CFt/(1+r)^t. (A spreadsheet's NPV() starts at t1, so CF0 is added outside it.)
  function npv(flows, rate) {
    var f = cleanFlows(flows), r = num(rate);
    if (!f) return un("A cash flow is blank or not a number. A blank is never read as zero.");
    var e = checkRate(r, "discount rate"); if (e) return un(e);
    var tr = [], s = 0;
    for (var t = 0; t < f.length; t++) { var d = f[t] / Math.pow(1 + r, t); s += d; tr.push("t" + t + ": " + fmt(f[t], { dp: 2 }) + (t ? " ÷ (1 + " + r + ")^" + t : "") + " = " + fmt(d, { dp: 2 })); }
    tr.push("Sum = " + fmt(s, { dp: 2 }));
    return val(s, "INR", tr);
  }
  // IRR: every zero of NPV(r) found by scanning a stated interval and bisecting each sign change.
  var IRR_LO = -0.99, IRR_HI = 10;
  function irr(flows, opt) {
    var f = cleanFlows(flows); if (!f) return un("A cash flow is blank or not a number.");
    opt = opt || {}; var lo = opt.lo == null ? IRR_LO : opt.lo, hi = opt.hi == null ? IRR_HI : opt.hi;
    if (f.every(function (x) { return x === 0; })) return na("Every flow is zero, so the internal rate of return is undefined.");
    var pos = f.some(function (x) { return x > 0; }), neg = f.some(function (x) { return x < 0; });
    if (!pos || !neg) return na("The flows never change sign, so there is no rate at which NPV is zero.");
    var N = 4000, roots = [], prevR = lo, prevV = pv(f, lo), scale = f.reduce(function (a, x) { return a + Math.abs(x); }, 0);
    var g = function (i) { return lo + (hi - lo) * Math.pow(i / N, 2); };   // finer near the low end, where most roots sit
    if (prevV === 0) roots.push(prevR);
    for (var i = 1; i <= N; i++) {
      var rr = g(i), vv = pv(f, rr);
      if (vv === 0) roots.push(rr);
      else if (prevV !== 0 && (prevV < 0) !== (vv < 0)) {
        var a = prevR, b = rr, fa = prevV;
        for (var k = 0; k < 200; k++) { var m = (a + b) / 2, fm = pv(f, m); if (fm === 0 || (b - a) / 2 < 1e-13) { a = b = m; break; } if ((fm < 0) === (fa < 0)) { a = m; fa = fm; } else b = m; }
        roots.push((a + b) / 2);
      }
      prevR = rr; prevV = vv;
    }
    roots = roots.filter(function (x, j, A) { return j === 0 || Math.abs(x - A[j - 1]) > 1e-9; }).map(function (x) { return Math.abs(x) < 1e-12 ? 0 : x; });
    var verified = roots.filter(function (x) { return Math.abs(pv(f, x)) <= 1e-7 * Math.max(1, scale); });
    var interval = "Searched from " + (lo * 100) + "% to " + (hi * 100) + "% a period.";
    if (!verified.length) return na("No rate in the searched interval makes NPV zero. " + interval);
    var changes = 0; for (var c = 1, last = f[0]; c < f.length; c++) { if (f[c] === 0) continue; if (last !== 0 && (last < 0) !== (f[c] < 0)) changes++; if (f[c] !== 0) last = f[c]; }
    if (verified.length > 1) return { ok: false, state: "ambiguous", roots: verified, reason: "More than one rate makes NPV zero (" + verified.map(function (x) { return round(x * 100, 4) + "%"; }).join(", ") + "), so no single internal rate of return is shown. Read the NPV profile instead. " + interval };
    var r = verified[0];
    return val(r, "per period", ["NPV at " + round(r * 100, 6) + "% = " + fmt(pv(f, r), { dp: 6 }), interval], changes > 1 ? "The flows change sign more than once; only one root was found in the interval." : "");
  }
  function npvProfile(flows, rates) { var f = cleanFlows(flows); if (!f) return []; return rates.map(function (r) { return { rate: r, npv: pv(f, r) }; }); }
  // payback: the first period in which cumulative undiscounted flows reach zero; discounted payback separately
  function payback(flows, rate) {
    var f = cleanFlows(flows); if (!f) return un("A cash flow is blank or not a number.");
    var disc = rate !== undefined && rate !== null; var r = disc ? num(rate) : 0; if (disc) { var e = checkRate(r); if (e) return un(e); }
    if (f[0] >= 0) return na("There is no initial outlay to recover.");
    var cum = 0, tr = [], at = null, frac = null;
    for (var t = 0; t < f.length; t++) {
      var x = disc ? f[t] / Math.pow(1 + r, t) : f[t], before = cum; cum += x; tr.push("t" + t + ": cumulative " + fmt(cum, { dp: 2 }));
      if (at === null && t > 0 && cum >= 0) { at = t; frac = x > 0 ? (t - 1) + (-before / x) : t; }
    }
    if (at === null) return na("Not recovered within the horizon (" + (f.length - 1) + " periods).");
    var reverse = false; cum = 0; for (var u = 0; u < f.length; u++) { cum += disc ? f[u] / Math.pow(1 + r, u) : f[u]; if (u > at && cum < 0) reverse = true; }
    return val(frac, "periods", tr, "Interpolated within period " + at + " on the assumption that flows arrive evenly through it." + (reverse ? " Later costs take the cumulative total below zero again, so recovery does not hold." : ""));
  }

  // ---------- debt ----------
  // principal drawn at t0 (or `draw`), `term` repayment periods from period 1, `grace` interest-only periods first
  // (paid, or capitalised when `capitalise`), then equal principal or level payments, and an explicit `balloon` left
  // for the final period. A zero rate takes its own branch. Closing = opening + draws + capitalised interest − principal.
  function debtSchedule(o) {
    o = o || {};
    var P = num(o.principal), r = num(o.rate), n = num(o.term), g = num(o.grace) || 0, B = num(o.balloon) || 0, H = num(o.horizon), method = o.method || "equal-principal";
    if (P === null) return un("No loan amount entered.");
    if (P === 0) return na("No loan in this structure.");
    if (P < 0) return un("A loan amount cannot be negative.");
    var e = checkRate(r, "interest rate"); if (e) return un(e);
    if (n === null || n < 1 || Math.floor(n) !== n) return un("The term has to be a whole number of periods, at least one.");
    if (g < 0 || g >= n || Math.floor(g) !== g) return un("Grace periods have to be fewer than the term.");
    if (B < 0 || B > P) return un("A balloon cannot be negative or larger than the loan.");
    if (["equal-principal", "level"].indexOf(method) < 0) return un("Unrecognised repayment method.");
    var rows = [], bal = P, m = n - g, cap = !!o.capitalise, base = null, pmt = null;
    for (var t = 1; t <= n; t++) {
      var open = bal, interest = open * r, capInt = 0, prin = 0;
      if (t <= g) { if (cap) { capInt = interest; interest = 0; } }
      else {
        if (base === null) { base = open; pmt = r === 0 ? (base - B) / m : (base - B / Math.pow(1 + r, m)) * r / (1 - Math.pow(1 + r, -m)); }   // fixed when amortisation starts
        if (method === "equal-principal" || r === 0) prin = (base - B) / m; else prin = pmt - interest;
        if (t === n) prin = open;   // the final period clears the balance, including any balloon
      }
      var close = open + capInt - prin;
      if (Math.abs(close) < 1e-6) close = 0;
      rows.push({ t: t, open: open, interest: interest, capitalised: capInt, principal: prin, service: interest + prin, close: close });
      bal = close;
    }
    var beyond = H !== null && n > H, out = { ok: true, unit: "INR", rows: rows, method: method, rate: r, term: n, grace: g, balloon: B, principal: P, capitalise: cap };
    if (beyond) { out.outstandingAtHorizon = rows[H - 1] ? rows[H - 1].close : P; out.note = "The loan runs beyond the " + H + "-period horizon; " + fmt(out.outstandingAtHorizon) + " is still owed at its end, so cover ratios after it are not shown."; }
    out.trace = rows.map(function (x) { return "Period " + x.t + ": opening " + fmt(x.open, { dp: 2 }) + ", interest " + fmt(x.interest, { dp: 2 }) + (x.capitalised ? " (capitalised " + fmt(x.capitalised, { dp: 2 }) + ")" : "") + ", principal " + fmt(x.principal, { dp: 2 }) + ", closing " + fmt(x.close, { dp: 2 }); });
    return out;
  }
  // DSCR per payment period = CFADS ÷ scheduled interest and principal. No payment due is not applicable.
  function dscr(cfads, service) {
    if (!Array.isArray(cfads) || !Array.isArray(service)) return un("Cash available and debt service are both needed.");
    var rows = [], min = null;
    for (var t = 0; t < Math.max(cfads.length, service.length); t++) {
      var c = num(cfads[t]), s = num(service[t]);
      if (s === null || s === 0) { rows.push({ t: t, state: "not-applicable", reason: "No debt service due." }); continue; }
      if (c === null) { rows.push({ t: t, state: "unavailable", reason: "Cash available for debt service is blank." }); continue; }
      var v = c / s; rows.push({ t: t, value: v, cfads: c, service: s, negative: c < 0 });
      if (min === null || v < min.value) min = { t: t, value: v };
    }
    if (!min) return na("No debt service is due in any period, so a cover ratio does not arise.");
    return { ok: true, unit: "ratio", rows: rows, min: min, trace: rows.filter(function (x) { return x.value !== undefined; }).map(function (x) { return "t" + x.t + ": " + fmt(x.cfads, { dp: 2 }) + " ÷ " + fmt(x.service, { dp: 2 }) + " = " + round(x.value, 6); }) };
  }

  // ---------- unit economics ----------
  function breakEven(fixed, contribution, capacity) {
    var F = num(fixed), c = num(contribution), K = num(capacity);
    if (F === null || c === null) return un("Fixed costs and contribution per unit are both needed.");
    if (c === 0) return na("Each unit adds nothing towards fixed costs, so no volume breaks even.");
    if (c < 0) return na("Each unit loses money, so more volume moves further from break-even.");
    var q = F / c, tr = [fmt(F, { dp: 2 }) + " ÷ " + fmt(c, { dp: 2 }) + " = " + fmt(q, { dp: 2 }) + " units"];
    if (K !== null && q > K) return { ok: false, state: "impossible", value: q, reason: "Break-even needs " + fmt(q) + " units, more than the capacity of " + fmt(K) + ".", trace: tr };
    return val(q, "units", tr, K !== null ? "That is " + round(q / K * 100, 6) + "% of capacity." : "");
  }
  // the utilisation at which contribution covers fixed costs and a period's debt service (not operating break-even)
  function coverageUtilisation(fixed, service, capacity, contribution) {
    var F = num(fixed), S = num(service), K = num(capacity), c = num(contribution);
    if ([F, S, K, c].some(function (x) { return x === null; })) return un("Fixed costs, debt service, capacity and contribution are all needed.");
    if (K <= 0 || c <= 0) return na("Capacity and contribution per unit have to be positive.");
    var u = (F + S) / (K * c);
    return val(u, "share of capacity", ["(" + fmt(F) + " + " + fmt(S) + ") ÷ (" + fmt(K) + " × " + fmt(c) + ") = " + round(u * 100, 6) + "%"], u > 1 ? "Above full capacity: not reachable under these assumptions." : "");
  }
  // present cost per discounted unit of service (cost-effectiveness in physical units)
  function costPerUnit(netPv, unitsPerYear, years, rate) {
    var C = num(netPv), U = num(unitsPerYear), T = num(years), r = num(rate);
    if (C === null || U === null || T === null) return un("Present cost, units a year and years are all needed.");
    var e = checkRate(r); if (e) return un(e);
    if (U <= 0) return na("No additional units of service, so a cost per unit does not arise.");
    var du = 0; for (var t = 1; t <= T; t++) du += U / Math.pow(1 + r, t);
    var v = -C / du;
    return val(v, "INR per discounted unit", ["Discounted units = Σ " + fmt(U) + " ÷ (1 + " + r + ")^t for t = 1 to " + T + " = " + fmt(du, { dp: 4 }), "Present cost " + fmt(-C, { dp: 2 }) + " ÷ " + fmt(du, { dp: 4 }) + " = " + fmt(v, { dp: 4 })], "The units are discounted at the same rate as the money, so both sit on one time basis.");
  }
  function bcr(pvBenefits, pvCosts) { var b = num(pvBenefits), c = num(pvCosts); if (b === null || c === null) return un("Present benefits and costs are both needed; a missing benefit is incomplete coverage, not zero."); if (c === 0) return na("Present economic cost is zero, so the ratio is undefined."); return val(b / c, "ratio", [fmt(b, { dp: 2 }) + " ÷ " + fmt(c, { dp: 2 }) + " = " + round(b / c, 6)]); }
  // unpaid or paid time: hours × frequency × people
  function timeBurden(hours, perYear, people) { var h = num(hours), f = num(perYear), p = num(people); if ([h, f, p].some(function (x) { return x === null; })) return un("Hours, how often and how many people are all needed."); if (h < 0 || f < 0 || p < 0) return un("Time, frequency and people cannot be negative."); var v = h * f * p; return val(v, "person-hours a year", [fmt(h, { dp: 2 }) + " h × " + fmt(f) + " a year × " + fmt(p) + " people = " + fmt(v, { dp: 2 }) + " person-hours"]); }
  // a charge per paying unit per month that covers an annual gap at a collection rate (before collection costs)
  function chargePerUnit(gap, units, months, collection) {
    var G = num(gap), U = num(units), M = num(months), c = num(collection);
    if ([G, U, M, c].some(function (x) { return x === null; })) return un("Gap, paying units, months and collection rate are all needed.");
    if (G <= 0) return na("There is no gap to cover.");
    if (U <= 0 || M <= 0 || c <= 0 || c > 1) return un("Paying units and months have to be positive and collection between 0 and 100%.");
    var v = G / (U * M * c);
    return val(v, "INR per unit per month", [fmt(G) + " ÷ (" + fmt(U) + " × " + M + " × " + round(c * 100, 4) + "%) = " + fmt(v, { dp: 2 })], "Before the cost of collecting it. A figure that covers a gap does not show that anyone can or will pay it.");
  }

  // ---------- sources and uses ----------
  // sources: [{id,label,kind,amount,committed,restrictedTo:[useIds]}], uses: [{id,label,amount,kind}]
  // A guarantee is a backstop, never cash; it is listed with its cover and excluded from cash totals. A reserve is a use.
  var CASH_KINDS = { budget: 1, grant: 1, loan: 1, equity: 1, contract: 1, concessional: 1, ta: 1, own: 1 };
  function sourcesUses(sources, uses) {
    sources = Array.isArray(sources) ? sources : []; uses = Array.isArray(uses) ? uses : [];
    var bad = sources.concat(uses).filter(function (x) { return x.amount !== undefined && x.amount !== null && x.amount !== "" && num(x.amount) === null; });
    if (bad.length) return un("An amount is not a number: " + bad.map(function (x) { return x.label || x.id; }).join(", ") + ".");
    var need = {}, totalUses = 0, missing = [];
    uses.forEach(function (u) { var a = num(u.amount); if (a === null) { missing.push(u.label || u.id); return; } need[u.id] = a; totalUses += a; });
    var cashC = 0, cashU = 0, backstops = [], allocated = {}, unallocated = 0, tr = [];
    Object.keys(need).forEach(function (k) { allocated[k] = 0; });
    // restricted money first, then unrestricted, both in the order entered; uncommitted money is totalled apart and allocated last
    var R = function (s) { return s.restrictedTo && s.restrictedTo.length; };
    var order = sources.filter(function (s) { return s.committed !== false && R(s); }).concat(sources.filter(function (s) { return s.committed !== false && !R(s); }), sources.filter(function (s) { return s.committed === false; }));
    order.forEach(function (s) {
      var a = num(s.amount); if (a === null) { missing.push(s.label || s.id); return; }
      if (!CASH_KINDS[s.kind]) { backstops.push({ id: s.id, label: s.label, kind: s.kind, cover: a }); tr.push((s.label || s.id) + ": a " + s.kind + " (" + fmt(a) + " of cover), not cash"); return; }
      if (s.committed === false) cashU += a; else cashC += a;
      var left = a, ok = s.restrictedTo && s.restrictedTo.length ? s.restrictedTo : Object.keys(need);
      ok.forEach(function (k) { if (need[k] === undefined || left <= 0) return; var take = Math.min(left, need[k] - allocated[k]); if (take > 0) { allocated[k] += take; left -= take; } });
      if (left > 0) { unallocated += left; if (s.restrictedTo && s.restrictedTo.length) tr.push((s.label || s.id) + ": " + fmt(left) + " restricted to other uses and left unspent"); }
    });
    var uncovered = Object.keys(need).map(function (k) { var u = uses.filter(function (x) { return x.id === k; })[0]; return { id: k, label: u.label, gap: need[k] - allocated[k] }; }).filter(function (x) { return x.gap > 1e-9; });
    var gap = uncovered.reduce(function (s, x) { return s + x.gap; }, 0);
    return { ok: true, unit: "INR", committed: cashC, uncommitted: cashU, backstops: backstops, totalUses: totalUses, allocated: allocated, uncovered: uncovered, uncoveredTotal: gap, unallocated: unallocated, excess: cashC + cashU - totalUses, missing: missing, trace: tr };
  }
  // ---------- monthly treasury for one operating year: opening cash rolls from the prior closing ----------
  // lines: [{label, annual, sign (+1 receipt, −1 payment), months: [1..12] the months it falls in (default all), delay}]
  function treasury(opening, lines, monthsN) {
    var o = num(opening); if (o === null) return un("No opening cash entered. Enter 0 if there is none.");
    monthsN = monthsN || 12; var rows = [], bal = o, low = { month: 0, value: o }, first = null;
    for (var m = 1; m <= monthsN; m++) {
      var inn = 0, out = 0;
      lines.forEach(function (l) {
        var a = num(l.annual); if (a === null) return; var ms = l.months && l.months.length ? l.months : [1, 2, 3, 4, 5, 6, 7, 8, 9, 10, 11, 12], d = num(l.delay) || 0;
        ms.forEach(function (x) { if (x + d === m) { var part = a / ms.length; if (l.sign > 0) inn += part; else out += part; } });
      });
      var open = bal; bal = open + inn - out;
      rows.push({ month: m, open: open, receipts: inn, payments: out, close: bal });
      if (bal < low.value) low = { month: m, value: bal };
      if (first === null && bal < -1e-9) first = m;
    }
    var late = lines.reduce(function (s, l) { var d = num(l.delay) || 0, ms = l.months && l.months.length ? l.months : [1, 2, 3, 4, 5, 6, 7, 8, 9, 10, 11, 12], a = num(l.annual) || 0; return s + ms.filter(function (x) { return x + d > monthsN; }).length * (a / ms.length) * (l.sign > 0 ? 1 : -1); }, 0);
    return { ok: true, unit: "INR", rows: rows, lowest: low, firstShortfall: first, peakNeed: low.value < 0 ? -low.value : 0, closing: bal, arrivesAfter: late,
      trace: rows.map(function (x) { return "Month " + x.month + ": " + fmt(x.open) + " + " + fmt(x.receipts) + " − " + fmt(x.payments) + " = " + fmt(x.close); }) };
  }

  // ---------- the project document ----------
  // inputs: [{id, label, unit, value (number|null), kind: "number"|"switch"|"share", fictional, source, status, owner, period, range:[lo,hi], note}]
  // items:  [{id, label, ledger: actor id, kind: capex|opex|revenue|saving|budget|transfer|replacement|outcome, f:[input ids], sign:+1|-1,
  //           years: "t0" | "ops" | [numbers], pair: transfer pair id, unit}]
  // The amount of an item in a year is the product of its inputs; blank inputs make the item unavailable, never zero.
  var KINDS = ["capex", "opex", "revenue", "saving", "budget", "transfer", "replacement", "outcome"];
  var STATUS = { fixture: "Check the maths fixture", fictional: "Illustrative", draft: "Saved draft", checked: "Checked by the calculation engine", reviewed: "Independently reviewed", pending: "Pending verification", disputed: "Disputed", missing: "Missing" };
  function inputMap(doc, overrides) {
    var m = {}; (doc.inputs || []).forEach(function (i) { m[i.id] = num(i.value); });
    if (overrides) Object.keys(overrides).forEach(function (k) { if (Object.prototype.hasOwnProperty.call(m, k)) m[k] = num(overrides[k]); });
    return m;
  }
  function yearsOf(item, T) { if (item.years === "t0") return [0]; if (item.years === "ops" || item.years === undefined) { var a = []; for (var t = 1; t <= T; t++) a.push(t); return a; } return (item.years || []).filter(function (t) { return t >= 0 && t <= T; }); }
  function horizon(doc, m) { var T = num(m && m.horizon !== undefined ? m.horizon : doc.horizon); return T === null ? null : Math.max(1, Math.min(60, Math.floor(T))); }
  // evaluate every item into a row of T+1 figures (signed), by ledger
  function evaluate(doc, scenarioId) {
    var sc = (doc.scenarios || []).filter(function (s) { return s.id === scenarioId; })[0], m = inputMap(doc, sc ? sc.overrides : null);
    var T = horizon(doc, m), r = m.rate; if (T === null) return { ok: false, state: "unavailable", reason: "No horizon entered." };
    var rows = [], missing = [];
    (doc.items || []).forEach(function (it) {
      var factors = (it.f || []).map(function (k) { return m[k]; }), blank = (it.f || []).filter(function (k) { return m[k] === null || m[k] === undefined; });
      var amt = blank.length ? null : factors.reduce(function (a, b) { return a * b; }, 1) * (it.sign < 0 ? -1 : 1);
      if (blank.length) missing.push({ item: it.id, inputs: blank });
      var ys = yearsOf(it, T), row = []; for (var t = 0; t <= T; t++) row.push(ys.indexOf(t) >= 0 ? amt : 0);
      rows.push({ id: it.id, label: it.label, ledger: it.ledger, kind: it.kind, pair: it.pair, f: it.f, sign: it.sign < 0 ? -1 : 1, years: ys, values: row, unit: it.unit || "INR", blank: blank });
    });
    return { ok: true, T: T, rate: r, inputs: m, rows: rows, missing: missing, scenario: sc ? sc.id : "base" };
  }
  // a ledger's net flow by year; null in any cell when an item in it is blank
  function ledgerFlows(ev, ledger, kinds) {
    var out = []; for (var t = 0; t <= ev.T; t++) out.push(0);
    ev.rows.forEach(function (r) { if (r.ledger !== ledger || r.kind === "outcome" || r.kind === "budget") return; if (kinds && kinds.indexOf(r.kind) < 0) return; for (var t = 0; t <= ev.T; t++) out[t] = (out[t] === null || r.values[t] === null) ? null : out[t] + r.values[t]; });
    return out;
  }
  function budgetFlows(ev, ledger) { var out = []; for (var t = 0; t <= ev.T; t++) out.push(0); ev.rows.forEach(function (r) { if (r.kind !== "budget" || (ledger && r.ledger !== ledger)) return; for (var t = 0; t <= ev.T; t++) out[t] = (out[t] === null || r.values[t] === null) ? null : out[t] + r.values[t]; }); return out; }
  // consolidated view: paired transfers cancel (a fee paid by one actor and received by another is not a new resource)
  function consolidated(ev) {
    var out = []; for (var t = 0; t <= ev.T; t++) out.push(0);
    ev.rows.forEach(function (r) { if (r.kind === "outcome" || r.kind === "budget" || r.kind === "transfer") return; for (var t = 0; t <= ev.T; t++) out[t] = (out[t] === null || r.values[t] === null) ? null : out[t] + r.values[t]; });
    var pairs = {}; ev.rows.filter(function (r) { return r.kind === "transfer"; }).forEach(function (r) { (pairs[r.pair] = pairs[r.pair] || []).push(r); });
    var unpaired = Object.keys(pairs).filter(function (k) { var s = 0; pairs[k].forEach(function (r) { r.values.forEach(function (v) { s += v || 0; }); }); return Math.abs(s) > 1e-6; });
    return { flows: out, unpaired: unpaired };
  }
  // the headline results for a document's chosen entity
  function results(doc, scenarioId) {
    var ev = evaluate(doc, scenarioId); if (!ev.ok) return ev;
    var entity = doc.entity, flows = ledgerFlows(ev, entity), budget = budgetFlows(ev, entity), r = ev.rate, out = { ok: true, ev: ev, flows: flows, budget: budget, scenario: ev.scenario };
    var hasNull = flows.some(function (x) { return x === null; });
    out.npv = hasNull ? un("A line item rests on a blank input: " + ev.missing.map(function (x) { return x.inputs.join(", "); }).join("; ") + ".") : npv(flows, r);
    out.irr = hasNull ? un("Blank inputs.") : irr(flows);
    out.payback = hasNull ? un("Blank inputs.") : payback(flows);
    out.dpayback = hasNull ? un("Blank inputs.") : payback(flows, r);
    // the annual gap: what the entity spends each operating year less its budget line (positive = uncovered)
    out.gap = flows.map(function (x, t) { if (t === 0) return null; if (x === null || budget[t] === null) return null; return -(x + budget[t]); });
    if (doc.debt) {
      var m = ev.inputs, d = debtSchedule({ principal: m[doc.debt.principal], rate: m[doc.debt.rate], term: m[doc.debt.term], grace: doc.debt.grace ? m[doc.debt.grace] : 0, method: doc.debt.method, horizon: ev.T });
      out.debt = d;
      if (d.ok) { var service = [0], cf = [null]; for (var t = 1; t <= ev.T; t++) { var row = d.rows[t - 1]; service.push(row ? row.service : 0); cf.push(flows[t]); } out.service = service; out.dscr = dscr(cf, service); }
    }
    if (doc.outcome) { var o = ev.rows.filter(function (x) { return x.id === doc.outcome; })[0]; if (o && out.npv.ok) out.costPerUnit = costPerUnit(out.npv.value, o.values[1], ev.T, r); }
    out.consolidated = consolidated(ev);
    return out;
  }
  // compare two scenarios: only the inputs that differ, and the change in each headline result
  function compare(doc, a, b) {
    var sa = (doc.scenarios || []).filter(function (s) { return s.id === a; })[0], sb = (doc.scenarios || []).filter(function (s) { return s.id === b; })[0];
    var ma = inputMap(doc, sa ? sa.overrides : null), mb = inputMap(doc, sb ? sb.overrides : null);
    if (ma.horizon !== mb.horizon) return un("The two scenarios use different horizons, so they are not compared.");
    var changed = Object.keys(ma).filter(function (k) { return ma[k] !== mb[k]; }).map(function (k) { return { id: k, from: ma[k], to: mb[k] }; });
    var ra = results(doc, a), rb = results(doc, b);
    return { ok: true, changed: changed, npv: [ra.npv, rb.npv], gap: [ra.gap, rb.gap], dscr: [ra.dscr, rb.dscr] };
  }
  // one-variable sensitivity: the metric at each multiplier of one input
  function metricOf(doc, overrides, metric) {
    var tmp = JSON.parse(JSON.stringify(doc)); tmp.scenarios = [{ id: "__s", overrides: overrides }];
    var r = results(tmp, "__s"); if (!r.ok) return null;
    if (metric === "npv") return r.npv.ok ? r.npv.value : null;
    if (metric === "gap") return r.gap[1];
    if (metric === "mindscr") return r.dscr && r.dscr.ok ? r.dscr.min.value : null;
    return null;
  }
  function sensitivity(doc, base, ids, steps, metric) {
    var b = Object.assign({}, base || {}), m = inputMap(doc, b);
    return ids.map(function (id) { return { id: id, rows: steps.map(function (s) { var o = Object.assign({}, b); o[id] = m[id] === null ? null : m[id] * s; return { step: s, value: o[id], metric: metricOf(doc, o, metric) }; }) }; });
  }
  function grid(doc, base, idA, stepsA, idB, stepsB, metric) {
    var b = Object.assign({}, base || {}), m = inputMap(doc, b);
    return stepsA.map(function (sa) { return stepsB.map(function (sb) { var o = Object.assign({}, b); o[idA] = m[idA] * sa; o[idB] = m[idB] * sb; return metricOf(doc, o, metric); }); });
  }
  // ranked: the swing in the metric from the low to the high step of each input, largest first
  function ranked(doc, base, ids, lo, hi, metric) {
    return ids.map(function (id) { var s = sensitivity(doc, base, [id], [lo, hi], metric)[0].rows; return { id: id, low: s[0].metric, high: s[1].metric, swing: (s[0].metric === null || s[1].metric === null) ? null : Math.abs(s[1].metric - s[0].metric) }; })
      .sort(function (a, b) { return (b.swing || 0) - (a.swing || 0); });
  }
  // reverse stress: the value of one input, within [lo, hi], at which a condition first fails (bisection)
  function reverseStress(doc, base, id, lo, hi, metric, threshold) {
    var b = Object.assign({}, base || {}), f = function (x) { var o = Object.assign({}, b); o[id] = x; var v = metricOf(doc, o, metric); return v === null ? null : v - threshold; };
    var flo = f(lo), fhi = f(hi);
    if (flo === null || fhi === null) return un("The metric is not available at one end of the interval.");
    if ((flo < 0) === (fhi < 0)) return na("The condition does not change between " + lo + " and " + hi + ".");
    var a = lo, z = hi, fa = flo; for (var k = 0; k < 100; k++) { var mid = (a + z) / 2, fm = f(mid); if (fm === null) return un("The metric is not available inside the interval."); if ((fm < 0) === (fa < 0)) { a = mid; fa = fm; } else z = mid; }
    return val((a + z) / 2, "", ["Searched " + id + " between " + lo + " and " + hi + "; the condition changes at " + round((a + z) / 2, 6)]);
  }

  // ---------- storage and import ----------
  var UNSAFE = /^(__proto__|constructor|prototype)$/;
  var MAX = { text: 4000, items: 400, inputs: 400, scenarios: 30, records: 300, bytes: 2000000 };
  function str(x, n) { return typeof x === "string" ? x.slice(0, n || MAX.text) : ""; }
  function safeId(x) { return typeof x === "string" && /^[a-z0-9][a-z0-9_-]{0,63}$/i.test(x) && !UNSAFE.test(x) ? x : null; }
  // clean a project document: keep known fields with checked types; anything else goes to `appendix` as text
  function cleanDoc(d) {
    var errs = [];
    if (!d || typeof d !== "object" || Array.isArray(d)) return { ok: false, errors: ["Not a project document."] };
    var out = { format: FORMAT, version: SCHEMA, id: safeId(d.id) || "project", mode: ["fixture", "illustrative", "own", "reviewed"].indexOf(d.mode) >= 0 ? d.mode : "own",
      title: str(d.title, 200), caseId: safeId(d.caseId), currency: /^[A-Z]{3}$/.test(d.currency || "") ? d.currency : "", priceDate: str(d.priceDate, 40), jurisdiction: str(d.jurisdiction, 200),
      boundary: str(d.boundary), decision: str(d.decision), entity: safeId(d.entity) || "", horizon: num(d.horizon), inputs: [], items: [], scenarios: [], actors: [], risks: [], indicators: [], ai: [], challenges: [], sources: [], uses: [], schedule: [], time: [], memo: {}, revisions: [], appendix: [] };
    var seen = {};
    (Array.isArray(d.inputs) ? d.inputs : []).slice(0, MAX.inputs).forEach(function (i) {
      var id = i && safeId(i.id); if (!id) { errs.push("An input without a valid id was left out."); return; } if (seen[id]) { errs.push("Duplicate input id " + id + " was left out."); return; } seen[id] = 1;
      var v = i.value === null || i.value === undefined || i.value === "" ? null : num(i.value); if (v === null && i.value !== null && i.value !== undefined && i.value !== "") errs.push("Input " + id + " was not a number and is now blank.");
      out.inputs.push({ id: id, label: str(i.label, 200), unit: str(i.unit, 60), value: v, fictional: !!i.fictional, source: str(i.source, 500), status: STATUS[i.status] ? i.status : "draft", owner: str(i.owner, 120), period: str(i.period, 60), note: str(i.note, 1000) });
    });
    var iseen = {};
    (Array.isArray(d.items) ? d.items : []).slice(0, MAX.items).forEach(function (it) {
      var id = it && safeId(it.id); if (!id || iseen[id]) { errs.push("A line item without a valid or unique id was left out."); return; } iseen[id] = 1;
      if (KINDS.indexOf(it.kind) < 0) { errs.push("Line item " + id + " has an unknown kind and was left out."); return; }
      var f = (Array.isArray(it.f) ? it.f : []).filter(function (k) { return seen[k]; });
      if (f.length !== (it.f || []).length) errs.push("Line item " + id + " named an input that does not exist.");
      var years = it.years === "t0" || it.years === "ops" ? it.years : (Array.isArray(it.years) ? it.years.map(num).filter(function (x) { return x !== null && x >= 0 && x <= 60; }) : "ops");
      out.items.push({ id: id, label: str(it.label, 200), ledger: safeId(it.ledger) || "", kind: it.kind, f: f, sign: it.sign < 0 ? -1 : 1, years: years, pair: safeId(it.pair) || undefined, unit: str(it.unit, 40) });
    });
    (Array.isArray(d.scenarios) ? d.scenarios : []).slice(0, MAX.scenarios).forEach(function (s) {
      var id = s && safeId(s.id); if (!id) return; var o = {};
      Object.keys(s.overrides || {}).forEach(function (k) { if (seen[k] && !UNSAFE.test(k)) o[k] = num(s.overrides[k]); });
      out.scenarios.push({ id: id, label: str(s.label, 200), overrides: o, rationale: str(s.rationale), plausibility: str(s.plausibility, 200), actor: str(s.actor, 200), timing: str(s.timing, 200), response: str(s.response), residual: str(s.residual), frozen: !!s.frozen });
    });
    if (d.debt && typeof d.debt === "object") { var db = {}; ["principal", "rate", "term", "grace"].forEach(function (k) { if (seen[d.debt[k]]) db[k] = d.debt[k]; }); db.method = d.debt.method === "level" ? "level" : "equal-principal"; if (db.principal && db.rate && db.term) out.debt = db; }
    if (seen[d.outcomeInput]) out.outcomeInput = d.outcomeInput;
    if (iseen[d.outcome]) out.outcome = d.outcome;
    var recs = function (k, fields) { (Array.isArray(d[k]) ? d[k] : []).slice(0, MAX.records).forEach(function (x) { if (!x || typeof x !== "object") return; var o = {}; fields.forEach(function (f) { if (typeof x[f] === "string") o[f] = str(x[f]); else if (typeof x[f] === "number" && isFinite(x[f])) o[f] = x[f]; else if (typeof x[f] === "boolean") o[f] = x[f]; else if (Array.isArray(x[f])) o[f] = x[f].filter(function (y) { return typeof y === "string" && safeId(y); }).slice(0, 40); }); out[k].push(o); }); };
    recs("actors", ["id", "role", "rights", "decides", "consent", "dispute", "missing"]);
    recs("risks", ["id", "kind", "risk", "owner", "control", "residual", "stop"]);
    recs("indicators", ["id", "name", "definition", "numerator", "denominator", "baseline", "date", "method", "disaggregation", "frequency", "role", "limitation", "trigger"]);
    recs("ai", ["id", "task", "tool", "date", "input", "claim", "excerpt", "source", "check", "reviewer", "reviewed", "correction", "status", "reason"]);
    recs("challenges", ["id", "perspective", "trigger", "question", "answer", "evidence", "resolution", "status", "role", "due", "kind"]);
    recs("revisions", ["date", "what", "from", "to", "why"]);
    recs("sources", ["id", "label", "kind", "amount", "committed", "restrictedTo", "timing", "obligations", "trigger", "exclusions", "cap", "fee", "counterparty"]);
    recs("uses", ["id", "label", "amount", "kind"]);
    recs("schedule", ["id", "action", "role", "due", "condition"]);
    recs("time", ["id", "task", "who", "hours", "perYear", "people", "paid", "uncertainty", "decides"]);
    if (d.memo && typeof d.memo === "object") Object.keys(d.memo).slice(0, 60).forEach(function (k) { if (safeId(k) && typeof d.memo[k] === "string") out.memo[k] = str(d.memo[k], 6000); });
    if (typeof d.decisionChoice === "string" && DECISIONS.indexOf(d.decisionChoice) >= 0) out.decisionChoice = d.decisionChoice;
    // anything else that was in the file goes to a text appendix so nothing is silently dropped
    Object.keys(d).forEach(function (k) { if (!Object.prototype.hasOwnProperty.call(out, k) && ["format", "version", "results", "totals", "debt", "outcome", "outcomeInput"].indexOf(k) < 0 && !UNSAFE.test(k)) out.appendix.push({ field: str(k, 80), value: str(JSON.stringify(d[k]), 2000) }); });
    return { ok: true, doc: out, errors: errs };
  }
  var DECISIONS = ["proceed", "proceed-with-conditions", "redesign", "investigate", "stop"];
  function readImport(text) {
    if (typeof text !== "string") return { ok: false, errors: ["Nothing to read."] };
    if (text.length > MAX.bytes) return { ok: false, errors: ["The file is larger than this tool reads (2 MB)."] };
    var p; try { p = JSON.parse(text, function (k, v) { return UNSAFE.test(k) ? undefined : v; }); } catch (e) { return { ok: false, errors: ["The file is not valid JSON."] }; }
    if (!p || FORMATS.indexOf(p.format) < 0) return { ok: false, errors: ["This is not a " + LAB.shortName + " project file."] };
    if (typeof p.version !== "number" || p.version > SCHEMA) return { ok: false, errors: ["This file was written by a newer version and cannot be read here."] };
    var c = cleanDoc(p); return c;
  }
  // merge an import by stable id: a repeated import never doubles a line; a value the user has edited is never overwritten
  function mergeImport(doc, incoming, edited) {
    edited = edited || {}; var out = JSON.parse(JSON.stringify(doc)), changes = [];
    var byId = {}; out.inputs.forEach(function (i) { byId[i.id] = i; });
    incoming.inputs.forEach(function (i) {
      var cur = byId[i.id];
      if (!cur) { out.inputs.push(i); changes.push({ id: i.id, change: "added", to: i.value }); }
      else if (cur.value !== i.value) { if (edited[i.id]) changes.push({ id: i.id, change: "kept your edit", from: i.value, to: cur.value }); else { changes.push({ id: i.id, change: "updated", from: cur.value, to: i.value }); cur.value = i.value; } }
    });
    var items = {}; out.items.forEach(function (i) { items[i.id] = 1; });
    incoming.items.forEach(function (i) { if (!items[i.id]) { out.items.push(i); changes.push({ id: i.id, change: "added line" }); } });
    return { doc: out, changes: changes };
  }
  // spreadsheet safety: text that would run as a formula is prefixed; real numbers (including negatives) are left alone
  function cellText(s) { s = String(s == null ? "" : s); return /^[=+\-@\t\r]/.test(s) && !/^-?\d+(\.\d+)?$/.test(s) ? "'" + s : s; }

  return { LAB: LAB, VERSION: VERSION, FORMAT: FORMAT, FORMATS: FORMATS, SCHEMA: SCHEMA, KEY: KEY, FIXTURE_NOTE: FIXTURE_NOTE, STATUS: STATUS, KINDS: KINDS, DECISIONS: DECISIONS, IRR_LO: IRR_LO, IRR_HI: IRR_HI,
    num: num, round: round, fmt: fmt, toRupees: toRupees, areaCost: areaCost, nominalFromReal: nominalFromReal, realFromNominal: realFromNominal, monthlyFromEffective: monthlyFromEffective, monthlyFromAPR: monthlyFromAPR,
    npv: npv, irr: irr, npvProfile: npvProfile, payback: payback, debtSchedule: debtSchedule, dscr: dscr, breakEven: breakEven, coverageUtilisation: coverageUtilisation, costPerUnit: costPerUnit, bcr: bcr,
    timeBurden: timeBurden, chargePerUnit: chargePerUnit, sourcesUses: sourcesUses, treasury: treasury,
    inputMap: inputMap, evaluate: evaluate, ledgerFlows: ledgerFlows, budgetFlows: budgetFlows, consolidated: consolidated, results: results, compare: compare, sensitivity: sensitivity, grid: grid, ranked: ranked, reverseStress: reverseStress,
    cleanDoc: cleanDoc, readImport: readImport, mergeImport: mergeImport, cellText: cellText };
});
