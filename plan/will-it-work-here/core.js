// Rules for this page; what each one keeps: docs/will-it-work-here.md. A blank is unknown, never no and never a pass.
(function (root, make) { if (typeof module === "object" && module.exports) module.exports = make(); else root.CS_WIW = make(); })(this, function () {
  "use strict";
  var STATES = ["unknown", "documented", "constraint", "disputed", "na"], MAX = 200;
  function day(s) {   // yyyy-mm-dd to a day number, or null when it isn't a real date
    var m = /^(\d{4})-(\d{2})-(\d{2})$/.exec(String(s == null ? "" : s)); if (!m) return null;
    var d = new Date(Date.UTC(+m[1], +m[2] - 1, +m[3])); return d.getUTCFullYear() === +m[1] && d.getUTCMonth() === +m[2] - 1 && d.getUTCDate() === +m[3] ? d.getTime() / 864e5 : null;
  }
  function clean(s) { return String(s == null ? "" : s).replace(/[\u0000-\u001f\u007f\u200b-\u200f\u202a-\u202e\u2066-\u2069]+/g, " ").replace(/\s+/g, " ").trim().slice(0, MAX); }
  function addMonths(s, n) { var d = day(s); if (d === null) return null; var x = new Date(d * 864e5), t = new Date(Date.UTC(x.getUTCFullYear(), x.getUTCMonth() + n, 1)), last = new Date(Date.UTC(t.getUTCFullYear(), t.getUTCMonth() + 1, 0)).getUTCDate(); t.setUTCDate(Math.min(x.getUTCDate(), last)); return t.toISOString().slice(0, 10); }

  // gone: seen too long ago to trust. date: unreadable date
  function read(check, a, today, away) {
    a = a || {}; var s = STATES.indexOf(a.s) < 0 ? "unknown" : a.s, d = a.on ? day(a.on) : null, t = day(today), why = "";
    if (away && check.keep) return { s: "constraint", why: "away" };
    if (s === "na" && !clean(a.note)) return { s: "unknown", why: "reason" };
    if (s === "documented" && a.on) {
      if (d === null || (t !== null && d > t)) return { s: "unknown", why: "date" };
      if (t !== null && check.fresh && day(addMonths(a.on, check.fresh)) < t) return { s: "unknown", why: "gone" };
    }
    return { s: s, why: why };
  }

  function checks(opt, ctx) { return opt.checks.filter(function (c) { return !c.second || (ctx && ctx.second); }); }

  /* view(option, answers, ctx) -> what every surface shows
     answers {checkId: {s, on, note}}; ctx {today, second, away}
     Order: 1 a gate (safety, permission, people left out, harm) with a problem  2 a problem in something it can't do without
            3 a disagreement in either  4 a gate not yet known  5 something it can't do without, not yet known  6 a closer look */
  function view(opt, answers, ctx) {
    ctx = ctx || {}; answers = answers || {};
    var L = checks(opt, ctx).map(function (c) { var r = read(c, answers[c.id], ctx.today, ctx.away); return { c: c, id: c.id, s: r.s, why: r.why, note: clean((answers[c.id] || {}).note), on: day((answers[c.id] || {}).on) === null ? "" : answers[c.id].on }; });
    var by = function (f) { return L.filter(f); }, gate = function (x) { return !!x.c.gate; }, core = function (x) { return !!x.c.core; }, first = L[0];
    var is = function (s) { return function (x) { return x.s === s; }; }, both = function (f, g) { return function (x) { return f(x) && g(x); }; };
    var started = by(function (x) { return x.s !== "unknown" || x.why; }).length > 0;
    var gBad = by(both(gate, is("constraint"))), cBad = by(both(core, is("constraint"))), split = by(is("disputed")), heavy = split.filter(function (x) { return gate(x) || core(x); });
    var gAsk = by(both(gate, is("unknown"))), cAsk = by(both(core, is("unknown"))), rest = by(function (x) { return !gate(x) && !core(x); });
    var state, next;
    if (!started) { state = "start"; next = first; }
    else if (gBad.length) { state = "hold"; next = gBad[0]; }
    else if (cBad.length) { state = "other"; next = cBad[0]; }
    else if (heavy.length) { state = "split"; next = heavy[0]; }
    else if (first.s === "unknown") { state = "ask"; next = first; }
    else if (gAsk.length) { state = "ask"; next = gAsk[0]; }
    else if (cAsk.length) { state = "ask"; next = cAsk[0]; }
    else { state = "look"; next = rest.filter(function (x) { return x.s !== "documented" && x.s !== "na"; })[0] || null; }
  // a problem the plan can't do without moves the choice; a gate alone never does. "none": the problem says nothing for another choice
    var none = function (x) { return x.c.to === "none"; }, turn = cBad.filter(function (x) { return x.c.to && !none(x); })[0], lean = turn ? turn.c.to : cBad.some(none) ? null : gBad.length || cBad.length ? "wait" : state === "look" ? opt.id : null;
    return {
      opt: opt.id, state: state, next: next, lean: lean, because: turn || gBad[0] || cBad[0] || null, items: L,
      settle: gBad.concat(by(both(gate, is("disputed"))), started ? gAsk : []), against: cBad, split: split,
      known: by(is("documented")), open: by(is("unknown")), skipped: by(is("na")), risks: rest.filter(function (x) { return x.s === "constraint" || x.s === "disputed" || x.s === "unknown"; }), ready: false
    };
  }

  // every single answer that would move the view
  function changes(opt, answers, ctx) {
    var now = view(opt, answers, ctx), out = [];
    checks(opt, ctx).forEach(function (c) { ["documented", "constraint"].forEach(function (s) {
      if (read(c, (answers || {})[c.id], ctx && ctx.today, ctx && ctx.away).s === s) return;
      var a = {}; Object.keys(answers || {}).forEach(function (k) { a[k] = answers[k]; }); a[c.id] = { s: s };
      var v = view(opt, a, ctx); if (v.state !== now.state || v.lean !== now.lean) out.push({ id: c.id, c: c, to: s, state: v.state, lean: v.lean });
    }); });
    return out;
  }

  // the store, in one unit
  function ledger(x) {
    x = x || {}; var out = { closing: null, short: null, why: "" }, F = ["open", "add", "lost", "out"];
    function num(v) { if (v === null || v === undefined || String(v).trim() === "") return null; var n = Number(String(v).trim()); return isFinite(n) ? n : NaN; }
    var v = {}, blank = [], bad = [];
    F.concat(["need"]).forEach(function (k) { v[k] = num(x[k]); if (v[k] === null) { if (k !== "need") blank.push(k); } else if (!(v[k] >= 0) || v[k] > 1e9) bad.push(k); });
    if (bad.length) { out.why = "number"; out.bad = bad; return out; }
    if ((x.from || x.to) && (day(x.from) === null || day(x.to) === null || day(x.from) > day(x.to))) { out.why = "dates"; return out; }
    if (blank.length) { out.why = "blank"; out.blank = blank; return out; }
    var r = function (n) { return Math.round(n * 100) / 100; };
    out.closing = r(v.open + v.add - v.lost - v.out);
    if (out.closing < 0) { out.why = "over"; return out; }
    if (v.need !== null) out.short = r(Math.max(0, v.need - out.closing));
    return out;
  }

  // a reading turned down takes only what rests on it alone
  function reread(X, off) {
    off = off || {}; var stands = X.reads.filter(function (r) { return !off[r.id]; }).map(function (r) { return r.id; });
    return { saw: X.saw.slice(), reads: X.reads.map(function (r) { return { id: r.id, on: stands.indexOf(r.id) >= 0 }; }), then: X.then.filter(function (t) { return t.on.some(function (o) { return stands.indexOf(o) >= 0; }); }).map(function (t) { return t.id; }), ask: X.reads.filter(function (r) { return off[r.id]; }).map(function (r) { return r.ask; }) };
  }
  // official source held: a planning question again
  function settle(check, ok) {
    var ev = (check.ev || []).filter(ok), c = {}; Object.keys(check).forEach(function (k) { c[k] = check[k]; }); c.ev = ev;
    if (check.rule) { if (ev.indexOf(check.rule) < 0) { c.rule = null; c.again = true; } } return c;
  }
  // the note as plain text
  function plain(opt, v, W, D) {
    var line = function (x) { return "- " + x.c.q + " " + W.st[x.why === "gone" ? "gone" : x.s] + (x.note ? " (" + x.note + ")" : "") + (x.on ? ", " + x.on : ""); };
    var part = function (h, l) { return l.length ? ["", h].concat(l) : []; }, out = [W.note, opt.name + (D && D.today ? ", " + D.today : ""), W.not, "", W.states[v.state].h, W.states[v.state].p];
    if (v.lean) out.push(W.lean.replace("{x}", opt.alts[v.lean] || opt.name) + (v.lean === "less" ? " " + W.proof : "")); else if (v.state === "other") out.push(W.none);
    if (v.next) out = out.concat(["", W.nextH + ": " + v.next.c.q, W.needH + ": " + v.next.c.need, W.whoH + ": " + v.next.c.who]);
    out = out.concat(part(W.splitH, v.split.map(line)), part(W.badH, v.items.filter(function (x) { return x.s === "constraint"; }).map(line)), part(W.knownH, v.known.map(line)), part(W.openH, v.open.map(line)), part(W.naH, v.skipped.map(line)));
    return out.concat(["", W.wait]).join("\n");
  }
  return { STATES: STATES, MAX: MAX, day: day, clean: clean, addMonths: addMonths, read: read, checks: checks, view: view, changes: changes, ledger: ledger, reread: reread, settle: settle, plain: plain };
});
