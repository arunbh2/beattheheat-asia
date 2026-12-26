// Rules for "What can we agree today?" (/when-the-rains-fail/cluster-plan/) and "Who is still going without?" (/recovery/).
// Every rule is explained in docs/cluster-plan.md. A blank is unknown, never zero. A proposal, an approval, a payment, a
// delivery and somebody using the thing are five different facts, and none is ever read from another. Money and dates are
// worked out by when-the-rains-fail/money-in-time/core.js, not here.
(function (root, make) { if (typeof module === "object" && module.exports) module.exports = make(require("../money-in-time/core.js")); else root.CS_CPL = make(root.CS_MIT); })(this, function (M) {
  "use strict";
  var SMALL = 5;  // fewer homes than this on either side of a share could point to a family (our own cautious choice, not a law)
  function whole(v) { var n = M.num(v); return n === null ? null : n >= 0 && n <= 1e6 && Math.floor(n) === n ? n : NaN; }
  function r1(n) { return Math.round(n * 10) / 10; }

  /* one group: {used, asked} -> {why: ""|"blank"|"number"|"zero"|"over", n, of, pct, small}. pct is rounded only for showing */
  function share(g) {
    var u = whole(g && g.used), a = whole(g && g.asked);
    if (u !== u || a !== a) return { why: "number" }; if (u === null || a === null) return { why: "blank" }; if (u > a) return { why: "over", n: u, of: a }; if (a === 0) return { why: "zero", n: u, of: a };
    return { why: "", n: u, of: a, raw: u / a * 100, pct: r1(u / a * 100), small: u > 0 && u < SMALL || a - u > 0 && a - u < SMALL || a < SMALL };
  }
  /* two or more groups asked the same thing. No figure for everyone while one group is missing, was asked at another time, or
     was counted in another unit. gap: the highest share less the lowest, in percentage points, from the unrounded shares */
  function access(groups, same) {
    var G = groups.map(function (g) { return { id: g.id, unit: g.unit || "homes", when: g.when || "", s: share(g) }; }), bad = G.filter(function (g) { return g.s.why; });
    var mixed = G.some(function (g) { return g.unit !== G[0].unit; }) ? "unit" : same === false || G.some(function (g) { return g.when !== G[0].when; }) ? "when" : "";
    if (bad.length || mixed) return { why: bad.length ? "missing" : mixed, groups: G, all: null, gap: null };
    var n = G.reduce(function (t, g) { return t + g.s.n; }, 0), of = G.reduce(function (t, g) { return t + g.s.of; }, 0), hi = G.reduce(function (a, g) { return g.s.raw > a.s.raw ? g : a; }), lo = G.reduce(function (a, g) { return g.s.raw < a.s.raw ? g : a; });
    return { why: "", groups: G, all: share({ used: n, asked: of }), gap: r1(hi.s.raw - lo.s.raw), least: hi === lo || hi.s.raw === lo.s.raw ? "" : lo.id, small: G.some(function (g) { return g.s.small; }) };
  }
  /* answers from homes, each with a made-up token: a home asked twice counts once; if its two answers differ it is set aside */
  function tally(rows) {
    var seen = {}, out = { used: 0, asked: 0, again: 0, apart: 0 };
    rows.forEach(function (r) { var k = String(r.token); if (!seen[k]) seen[k] = { yes: 0, no: 0, n: 0 }; seen[k][r.used ? "yes" : "no"]++; seen[k].n++; });
    Object.keys(seen).forEach(function (k) { var s = seen[k]; out.again += s.n - 1; if (s.yes && s.no) out.apart++; else { out.asked++; if (s.yes) out.used++; } }); return out;
  }
  /* the same homes in two rounds; only homes found both times can show a change */
  function pair(before, after) {
    var B = {}, out = { both: 0, was: 0, now: 0, gone: 0, joined: 0 }; before.forEach(function (r) { B[r.token] = r; }); var A = {}; after.forEach(function (r) { A[r.token] = r; });
    Object.keys(B).forEach(function (k) { if (!A[k]) { out.gone++; return; } out.both++; if (B[k].used) out.was++; if (A[k].used) out.now++; }); Object.keys(A).forEach(function (k) { if (!B[k]) out.joined++; }); return out;
  }

  /* the review after the work. x {a, b: {used, asked}, paid, water, same, homes}: each yes is a fact somebody could take back.
     Two questions stay apart: is the bill settled, and can both hamlets use the water. The second never closes here */
  function review(x) {
    var A = access([{ id: "a", used: x.a.used, asked: x.a.asked }, { id: "b", used: x.b.used, asked: x.b.asked }], x.same), why = !x.homes ? "unit" : A.why, gone = ["a", "b"].filter(function (k, i) { return A.groups[i].s.why; });
    return { acc: A, why: why, gone: gone, bill: x.paid ? "settled" : "open", access: why ? "none" : A.gap ? "gap" : "level",
      done: x.paid && x.water ? "both" : x.paid ? "paid" : x.water ? "water" : "none", who: why || "shares", unsure: why ? "none" : A.gap ? "why" : "last", next: why === "missing" ? "ask" : why ? "again" : A.gap ? "visit" : "season", small: !why && A.small };
  }

  /* one part of a plan: {cost, by, today, approved, accepted, received, spent, bills: [..], twin, conflict, reach, source, delivered, seen}
     What stops it, in the order a meeting would ask; and how far there is proof for. Nothing here can mark a part as finished */
  function stops(p) {
    var S = [], c = M.num(p.cost), a = M.num(p.approved), s = M.num(p.spent), today = M.day(p.today), by = M.day(p.by);
    if (p.source === false) S.push("source"); if (c === null || !(c >= 0)) S.push("price"); if (p.accepted !== true) S.push("role"); if (p.twin) S.push("twice"); if (p.conflict) S.push("buyer");
    if (a === null || !(a > 0)) S.push("approval"); if (s !== null && s > (a || 0)) S.push("over"); if (today !== null && by !== null && today > by) S.push("late"); if (p.reach === false) S.push("reach"); return S;
  }
  var STEPS = ["proposed", "approved", "received", "spent", "delivered", "used"];
  function step(p) { var ok = [true, M.num(p.approved) > 0 && p.source !== false, M.num(p.received) > 0, M.num(p.spent) > 0 && !!(p.bills && p.bills.length), p.delivered === true, p.seen === true], i = 0; while (i + 1 < STEPS.length && ok[i + 1]) i++; return STEPS[i]; }
  /* the lines of a cost table. Once and every year are never added together; a line with no price is counted, not priced */
  function costs(rows) { var o = { once: 0, yearly: 0, none: 0 }; rows.forEach(function (r) { var q = M.num(r.qty), u = M.num(r.rate); if (q === null || u === null || !(q >= 0) || !(u >= 0)) o.none++; else o[r.yearly ? "yearly" : "once"] += q * u; }); return o; }
  // money in a box, step by step; the lowest point, the first day below zero and the day it is back
  function box(c) { var n = c.open, low = n, from = "", back = "", R = c.rows.map(function (r) { n += r[2]; if (n < low) low = n; if (n < 0 && !from) from = r[1]; if (from && !back && n >= 0) back = r[1]; return [r[0], r[1], r[2], n]; }); return { rows: R, low: low, from: from, back: back, close: n, days: from && back ? M.day(back) - M.day(from) : 0 }; }
  return { SMALL: SMALL, STEPS: STEPS, share: share, access: access, tally: tally, pair: pair, review: review, stops: stops, step: step, costs: costs, box: box };
});
