// Arithmetic for "Can the money reach the right people in time?" and "Who can act?"; every rule is explained in docs/money-in-time.md.
// A blank is unknown and withholds the answer; it is never zero. A loan is never income, a promise is never cash, and a
// household's money and a village project's money never meet.
(function (root, make) { if (typeof module === "object" && module.exports) module.exports = make(); else root.CS_MIT = make(); })(this, function () {
  "use strict";
  function day(s) { var m = /^(\d{4})-(\d{2})-(\d{2})$/.exec(String(s == null ? "" : s)); if (!m) return null; var d = new Date(Date.UTC(+m[1], +m[2] - 1, +m[3])); return d.getUTCFullYear() === +m[1] && d.getUTCMonth() === +m[2] - 1 && d.getUTCDate() === +m[3] ? d.getTime() / 864e5 : null; }
  function iso(n) { return new Date(n * 864e5).toISOString().slice(0, 10); }
  function addMonths(s, n) { var x = new Date(day(s) * 864e5), y = x.getUTCFullYear(), m = x.getUTCMonth() + n, last = new Date(Date.UTC(y, m + 1, 0)).getUTCDate(); return new Date(Date.UTC(y, m, Math.min(x.getUTCDate(), last))).toISOString().slice(0, 10); }
  // "" is null (unknown); anything that isn't a plain number is NaN; 1,200 and 1200 are the same
  function num(v) { if (v === null || v === undefined || String(v).trim() === "") return null; if (typeof v === "number") return isFinite(v) ? v : NaN; var s = String(v).trim().replace(/^₹\s*/, ""); if (!/^-?\d[\d,]*(\.\d+)?$/.test(s)) return NaN; return Number(s.replace(/,/g, "")); }
  // reads the named figures: what is blank and what isn't a usable amount (below zero, or not a number)
  function figures(x, keys) { var o = { v: {}, blank: [], bad: [] }; keys.forEach(function (k) { var n = num(x[k]); o.v[k] = n; if (n === null) o.blank.push(k); else if (!(n >= 0) || n > 1e12) o.bad.push(k); }); return o; }
  function r2(n) { return Math.round(n * 100) / 100; }

  /* one bill and one payment in. {open, bill, billOn, money, moneyOn}
     short: what is missing on the day the bill falls due. close: what is left if both happen in full and nothing is added for being late.
     wait: the same days when the bill is left unpaid until there is enough: cash in hand and what is owed are two figures */
  function timing(x) {
    var f = figures(x, ["open", "bill", "money"]), b = day(x.billOn), m = day(x.moneyOn);
    if (f.bad.length) return { why: "number", keys: f.bad }; if (f.blank.length) return { why: "blank", keys: f.blank }; if (b === null || m === null) return { why: "dates", keys: [] };
    var before = m <= b, have = f.v.open + (before ? f.v.money : 0), short = r2(Math.max(0, f.v.bill - have)), close = r2(f.v.open + f.v.money - f.v.bill), days = before || !short ? 0 : m - b;
    var end = r2(f.v.open + f.v.money), pays = end >= f.v.bill;
    return { why: "", before: before, short: short, on: x.billOn, close: close, signed: r2(have - f.v.bill), days: days, sameDay: b === m,
      wait: short ? { cash: r2(have), owed: f.v.bill, later: end, laterOn: x.moneyOn, settled: pays, left: pays ? r2(end - f.v.bill) : null, still: pays ? 0 : r2(f.v.bill - end) } : null };
  }

  /* what stopped coming in, what cost more, what help arrived, for one set of months
     {from, to, crop, milk, wages, fodder, water, net: "no"|"yes"|"unknown", same: "yes"|"unknown", aid, aidIs: "received"|"promised"|"none"|"unknown", aidOn} */
  function pressure(x) {
    var a = day(x.from), z = day(x.to), f = figures(x, ["crop", "milk", "wages", "fodder", "water"]);
    if (a === null || z === null || a > z) return { why: "dates", keys: [] }; if (f.bad.length) return { why: "number", keys: f.bad }; if (f.blank.length) return { why: "blank", keys: f.blank };
    if (x.net !== "no" && x.net !== "yes") return { why: "net", keys: [] }; if (x.same !== "yes") return { why: "same", keys: [] };
    var v = f.v, less = v.crop + v.milk + v.wages, twice = x.net === "yes" ? v.fodder : 0, more = v.fodder + v.water - twice, gross = r2(less + more), aid = 0, aidWhy = "none";
    if (x.aidIs === "received" || x.aidIs === "promised") {
      var n = num(x.aid), on = day(x.aidOn);
      if (n === null || !(n >= 0)) aidWhy = "amount"; else if (x.aidIs === "promised") aidWhy = "promised"; else if (on === null) aidWhy = "date"; else if (on < a || on > z) aidWhy = "outside"; else { aid = n; aidWhy = "received"; }
    } else if (x.aidIs === "unknown") aidWhy = "unknown";
    return { why: "", less: r2(less), more: r2(more), twice: twice, gross: gross, aid: aid, aidWhy: aidWhy, left: r2(Math.max(0, gross - aid)), extra: r2(Math.max(0, aid - gross)) };
  }

  // ---- the monthly ledger ----
  // way: 1 cash in, -1 cash out, 0 never touches cash. own: part of what the family earned or spent (not borrowing, saving or selling)
  var KINDS = { earned: { way: 1, own: 1 }, aid: { way: 1, own: 1 }, sale: { way: 1 }, loan: { way: 1 }, draw: { way: 1 }, living: { way: -1, own: 1 }, extra: { way: -1, own: 1 }, fee: { way: -1, own: 1 }, repay: { way: -1 }, save: { way: -1 }, lost: { way: 0 }, grown: { way: 0 }, kind: { way: 0 }, promise: { way: 0 }, hours: { way: 0, unit: "hours" } };
  /* entries [{id, kind, on, n, unit?}], opt {open, from "yyyy-mm-01", months}. Each month: every kind added up apart, money in
     hand at the start and end, how much couldn't be paid (short) and what is left of a loan (loan). Faults are named, and an
     entry with one is left out of the sums and counted in `left` */
  function ledger(entries, opt) {
    var open = num(opt.open), start = day(opt.from), out = { why: "", months: [], faults: [], left: 0 }; if (open === null) { out.why = "blank"; return out; } if (!(open >= 0)) { out.why = "number"; return out; } if (start === null) { out.why = "dates"; return out; }
    var M = [], i, seen = {}, end; for (i = 0; i < opt.months; i++) { var o = { from: addMonths(opt.from, i) }; Object.keys(KINDS).forEach(function (k) { o[k] = 0; }); M.push(o); } end = day(addMonths(opt.from, opt.months));
    entries.forEach(function (e) {
      var k = KINDS[e.kind], n = num(e.n), d = day(e.on), bad = !k ? "kind" : n === null ? "blank" : !(n >= 0) ? "number" : d === null ? "dates" : seen[e.id] ? "twice" : (k.unit || "INR") !== (e.unit || k.unit || "INR") ? "unit" : d < start || d >= end ? "outside" : "";
      if (bad) { out.faults.push({ id: e.id, why: bad }); out.left++; return; } seen[e.id] = 1;
      for (var j = 0; j < M.length; j++) if (d < (j + 1 < M.length ? day(M[j + 1].from) : end)) { M[j][e.kind] = r2(M[j][e.kind] + n); break; }
    });
    var cash = open, loan = 0; M.forEach(function (m) {
      m.open = r2(cash); m.in = 0; m.out = 0; m.own = 0; Object.keys(KINDS).forEach(function (k) { var w = KINDS[k].way; if (w > 0) m.in = r2(m.in + m[k]); if (w < 0) m.out = r2(m.out + m[k]); if (KINDS[k].own) m.own = r2(m.own + w * m[k]); });
      loan = r2(loan + m.loan - m.repay); if (loan < 0) { out.faults.push({ id: m.from, why: "repaid" }); loan = 0; } m.owes = loan; cash = r2(m.open + m.in - m.out); m.close = cash; m.short = r2(Math.max(0, -cash));
    });
    out.months = M; out.low = M.reduce(function (a, m) { return !a || m.close < a.close ? m : a; }, null); out.shorts = M.filter(function (m) { return m.short > 0; }).length; out.total = {}; Object.keys(KINDS).concat(["own"]).forEach(function (k) { out.total[k] = r2(M.reduce(function (s, m) { return s + m[k]; }, 0)); }); out.close = cash; out.owes = loan;
    return out;
  }
  /* the made-up family's entries for one plan. F: the scenario (tools/money-in-time-text.js); c {plan, late 0-3, milk, crop, aid}
     Help never raises what the family earns: nothing here assumes that a plan works */
  function family(F, c) {
    var P = F.plans.filter(function (p) { return p.id === c.plan; })[0], E = [], late = c.late || 0, at = function (i, d) { return iso(day(addMonths(F.from, i)) + d - 1); }, add = function (id, kind, i, d, n, unit) { if (n) E.push(unit ? { id: id, kind: kind, on: at(i, d), n: n, unit: unit } : { id: id, kind: kind, on: at(i, d), n: n }); };
    var sold = P.sells === undefined ? 99 : P.sells, dry = function (i) { return F.dry.indexOf(i) >= 0; };
    for (var i = 0; i < F.months; i++) {
      var has = i <= sold, milk = has ? Math.round(F.milk[i] * (dry(i) ? c.milk : 1)) : 0, fed = P.feed && P.feed.some(function (f) { return f + late === i; });
      add("wages-" + i, "earned", i, 25, F.wages[i]); add("milk-" + i, "earned", i, 28, milk); add("lost-" + i, "lost", i, 28, Math.max(0, F.usualMilk - milk)); add("live-" + i, "living", i, 5, F.living); add("grown-" + i, "grown", i, 28, F.grown[i]);
      if (has) { if (fed) add("fed-" + i, "kind", i, 10, F.fodder[i]); else add("fodder-" + i, "extra", i, 10, F.fodder[i]); if (P.carry && fed) add("carry-" + i, "extra", i, 10, P.carry); add("water-" + i, "extra", i, 12, F.water[i]); }
      add("hours-" + i, "hours", i, 28, F.hours[i], "hours");
    }
    F.once.concat(P.once || []).forEach(function (e) { add(e.id, e.kind, e.at, e.d, e.id === "crop" ? Math.round(e.n * c.crop) : e.n); });
    if (P.sells !== undefined) add("animal", "sale", P.sells, 30, F.animal);
    var gift = c.aid === undefined || c.aid === null ? P.cash : P.cash ? c.aid : 0; if (gift) { add("asked", "promise", P.cashAt, 15, gift); add("help", "aid", P.cashAt + late, 15, gift); }
    return E;
  }

  /* feed (or anything counted) against the days it has to last. {from, to, perDay, store, coming: [{on, n, is: "moving"|"ordered"}]}
     Only what is in the store counts as stock; what is on the road or on order counts from the day it is due to arrive */
  function cover(x) {
    var a = day(x.from), z = day(x.to), cash = x.store, gap = [], C = x.coming || []; if (a === null || z === null || a > z) return { why: "dates" }; if (!(num(x.store) >= 0) || !(num(x.perDay) > 0) || num(x.store) === null) return { why: "number" };
    for (var d = a; d <= z; d++) { C.forEach(function (c) { if (day(c.on) === d) cash += c.n; }); if (cash >= x.perDay) cash = r2(cash - x.perDay); else { gap.push({ d: d, n: r2(x.perDay - cash) }); cash = 0; } }
    return { why: "", days: gap.length, first: gap.length ? iso(gap[0].d) : "", last: gap.length ? iso(gap[gap.length - 1].d) : "", need: r2(gap.reduce(function (s, g) { return s + g.n; }, 0)), left: r2(cash), alone: Math.floor(x.store / x.perDay) };
  }

  // ---- one cost and the approvals and payments against it ----
  /* part {id, cost}; rows [{id, part, award, source, is "grant"|"loan"|"goods", approved, paid, bill, asset, work, qty, unit, from, to, called, token}]
     An approval is counted once however many rows it has; a bill is counted once until someone settles which row it belongs to.
     A flag asks for the papers to be put side by side. It never says that anyone did wrong */
  function reconcile(part, rows) {
    var cost = num(part.cost), F = [], A = {}, bills = {}, paid = 0, given = 0, apart = [], mine = rows.filter(function (r) { return r.part === part.id; });
    if (cost === null || !(cost >= 0)) return { why: cost === null ? "blank" : "number", flags: [], parts: apart };
    mine.forEach(function (r) {
      var g = num(r.approved), p = num(r.paid); if (r.is && r.is !== "grant") { apart.push({ id: r.id, is: r.is, n: g }); return; }
      if (!r.award || g === null || !(g >= 0) || (p !== null && !(p >= 0))) { F.push({ is: "missing", rows: [r.id] }); return; }
      if (!A[r.award]) { A[r.award] = { n: g, paid: 0, rows: [r.id] }; given += g; } else { A[r.award].rows.push(r.id); if (A[r.award].n !== g) F.push({ is: "amounts", rows: A[r.award].rows.slice() }); }
      if (p) { if (!r.bill) F.push({ is: "nobill", rows: [r.id] }); if (r.bill && bills[r.bill]) F.push({ is: "bill", rows: [bills[r.bill], r.id] }); else { if (r.bill) bills[r.bill] = r.id; paid += p; A[r.award].paid += p; } } else if (r.bill && bills[r.bill]) F.push({ is: "bill", rows: [bills[r.bill], r.id] });
    });
    Object.keys(A).forEach(function (k) { if (A[k].paid > A[k].n) F.push({ is: "overpaid", rows: A[k].rows }); });
    // the same place, amount of work and season under two approvals, whatever each is called; and what looks alike but isn't
    for (var i = 0; i < rows.length; i++) for (var j = i + 1; j < rows.length; j++) { var a = rows[i], b = rows[j];
      if (a.asset && a.asset === b.asset && a.part === b.part && a.award !== b.award && a.unit === b.unit && num(a.qty) !== null && num(a.qty) === num(b.qty)) F.push({ is: day(a.from) !== null && day(b.from) !== null && day(a.from) <= day(b.to) && day(b.from) <= day(a.to) ? "work" : day(a.from) === null || day(b.from) === null || day(a.to) === null || day(b.to) === null ? "undated" : "season", rows: [a.id, b.id] });
      if (a.called && a.called === b.called && a.token !== b.token) F.push({ is: "name", rows: [a.id, b.id] }); }
    given = r2(given); paid = r2(paid); var over = r2(Math.max(0, given - cost)); if (over) F.push({ is: "over", rows: Object.keys(A).reduce(function (l, k) { return l.concat(A[k].rows); }, []) });
    return { why: "", cost: cost, given: given, paid: paid, open: over ? null : r2(cost - given), waiting: r2(Math.max(0, given - paid)), unpaid: paid > cost ? null : r2(cost - paid), over: over, flags: F, apart: apart };
  }
  // a rule or a page read some time ago: past its last day, due to be read again, or neither
  function fresh(route, today) { var t = day(today), u = day(route.until), a = day(route.again); if (t === null) return "unknown"; if (u !== null && t > u) return "ended"; return a !== null && t > a ? "again" : "read"; }
  // a cell that a spreadsheet could run as a formula is written as text; a real number stays a number
  function cell(v) { var s = String(v == null ? "" : v).replace(/[\u0000-\u0008\u000b\u000c\u000e-\u001f\u202a-\u202e\u2066-\u2069]/g, ""); if (typeof v !== "number" && /^[\s]*[=+\-@\t\r]/.test(s)) s = "'" + s; return /[",\n\r]/.test(s) || /^'/.test(s) ? '"' + s.replace(/"/g, '""') + '"' : s; }
  function csv(rows) { return "\ufeff" + rows.map(function (r) { return r.map(cell).join(","); }).join("\r\n") + "\r\n"; }
  function inr(n) { var s = String(Math.round(Math.abs(n))), t = s.slice(-3), h = s.slice(0, -3); return (n < 0 && Math.round(n) !== 0 ? "−" : "") + "₹" + (h ? h.replace(/\B(?=(\d\d)+$)/g, ",") + "," : "") + t; }
  return { day: day, iso: iso, addMonths: addMonths, num: num, timing: timing, pressure: pressure, KINDS: KINDS, ledger: ledger, family: family, cover: cover, reconcile: reconcile, fresh: fresh, cell: cell, csv: csv, inr: inr };
});
