// What the two pages show for a set of choices. The build, the page, the print and the saved file all call these, so they can't
// say different things. Rules: core.js. Words: tools/cluster-plan-text.js and tools/recovery-text.js.
(function (root, make) { if (typeof module === "object" && module.exports) module.exports = make(require("./core.js"), require("../money-in-time/core.js")); else root.CS_CPLV = make(root.CS_CPL, root.CS_MIT); })(this, function (C, M) {
  "use strict";
  var MON = ["January", "February", "March", "April", "May", "June", "July", "August", "September", "October", "November", "December"];
  function esc(s) { return String(s == null ? "" : s).replace(/[&<>"]/g, function (c) { return { "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;" }[c]; }); }
  function fill(s, o) { return String(s).replace(/\{(\w+)\}/g, function (m, k) { return o[k] === undefined ? m : o[k]; }); }
  function date(s) { return M.day(s) === null ? "" : +s.slice(8, 10) + " " + MON[+s.slice(5, 7) - 1] + " " + s.slice(0, 4); }
  function table(cols, rows, plain) { var st = cols.length > 2 && !plain; return "<table" + (st ? ' class="mit-stack"' : "") + "><thead><tr>" + cols.map(function (c) { return c ? '<th scope="col">' + esc(c) + "</th>" : "<td></td>"; }).join("") + "</tr></thead><tbody>" + rows.map(function (r) { return '<tr><th scope="row">' + esc(r[0]) + "</th>" + r.slice(1).map(function (c, i) { return "<td" + (st ? ' data-l="' + esc(cols[i + 1]) + '"' : "") + ">" + esc(c) + "</td>"; }).join("") + "</tr>"; }).join("") + "</tbody></table>"; }

  /* the note for one plan. N: NOTE, c: the plan with its numbers filled in, x {pick, view, act}. A list of [key, heading, text] */
  function note(N, c, x) {
    var v = c.v[x.pick] || c.v[c.o[0][0]], wait = x.act === "wait", F = N.f, seen = x.view === undefined ? "" : x.view;
    return [["see", F.see, c.see], ["unsure", F.unsure, c.unsure.join(". ") + "."], ["now", F.now, wait ? N.nothing : v.now], ["hold", F.hold, wait ? N.nothingHold : v.hold], ["view", N.view, N.viewSay[seen]], ["agree", F.agree, c.agree], ["ask", F.ask, c.ask], ["by", F.by, v.by], ["after", F.after, c.after], ["money", N.money, v.money]].concat(v.sum ? [["sum", v.sum[0], v.sum[1]]] : []);
  }
  function noteHtml(N, c, x) { return '<dl class="cpl-note">' + note(N, c, x).map(function (r) { return '<div class="cpl-' + r[0] + '"><dt>' + esc(r[1]) + "</dt><dd>" + esc(r[2]) + "</dd></div>"; }).join("") + "</dl><p><b>" + esc(N.status) + "</b></p>"; }

  function sharesRows(T, x, R) {
    var ids = ["a", "b"], rows = ids.map(function (k, i) { var s = R.acc.groups[i].s; return [T.g[k], s.n === undefined ? T.na : String(s.n), s.of === undefined ? T.na : String(s.of), s.why ? T.na + ": " + T.bad[s.why] : R.why === "unit" ? T.na : s.pct + "%"]; });
    rows.push([T.all].concat(R.why ? [T.na, T.na, T.na] : [String(R.acc.all.n), String(R.acc.all.of), R.acc.all.pct + "%"])); return rows;
  }
  function headline(T, R) {
    if (R.why) return [T.no[R.why]]; if (!R.acc.gap) return [T.level];
    var lo = R.acc.groups[R.acc.least === "a" ? 0 : 1].s; return [fill(T.gap, { gap: R.acc.gap }), R.acc.least === "b" ? fill(T.pool, { all: R.acc.all.pct, no: lo.of - lo.n, of: lo.of }) : fill(T.poolB, { all: R.acc.all.pct })];
  }
  // five plain statements, always the same five; each one falls back to "no finding yet" when what it rests on is taken away
  function say(S, L, R, x, own) {
    var g = R.gone, o = { au: R.acc.groups[0].s.n, aa: R.acc.groups[0].s.of, bu: R.acc.groups[1].s.n, ba: R.acc.groups[1].s.of, by: own ? S.yourDate : date(L.by), least: S.gone[R.acc.least], gone: g.map(function (k) { return S.gone[k]; }).join(" and the ") }, G = g.length > 1 ? "Neither hamlet" : S.Gone[g[0]];
    var who = R.who === "missing" ? fill(S.who.missing, { gone: G }).replace("Neither hamlet hasn’t", "Neither hamlet has") : fill(S.who[R.who], o);
    return [["done", S.q.done, S.done[R.done]], ["who", S.q.who, who], ["unsure", S.q.unsure, S.unsure[R.unsure]], ["next", S.q.next, fill(S.next[R.next], o)], ["follow", S.q.follow, fill(S.follow[R.next], o)]];
  }
  // the minutes. The first line is never edited or removed, whatever is learned later
  function log(L, S, R, x) {
    var line = say(S, L, R, x)[1][2]; return [L.first.slice(), L.count.slice(), L.fix.slice()].map(function (r, i) {
      if (i === 0) return [date(r[0]), r[1], r[2], x.paid ? L.now.closed : L.now.gone];
      if (i === 1) return [date(r[0]), fill(r[1], { line: line }), r[2], R.why ? fill(L.now.countBad, { why: L.why[R.why] }) : L.now.count];
      return [date(r[0]), fill(r[1], { fix: L.fixSay[R.access] }), r[2], L.now.fix]; });
  }
  function review(D, x, own) {
    var R = C.review(x), T = D.TOOL; return { R: R, shares: sharesRows(T, x, R), head: headline(T, R).concat(R.small ? [T.small] : []), say: say(D.SAY, D.LOG, R, x, own), log: log(D.LOG, D.SAY, R, x) };
  }
  function bar(D, V) { return '<div class="cpl-bars" aria-hidden="true">' + V.R.acc.groups.map(function (g, i) { return g.s.why || V.R.why ? "" : "<p><span>" + esc(D.TOOL.g[i ? "b" : "a"]) + '</span><i><b style="width:' + g.s.pct + '%"></b></i><span>' + g.s.pct + "%</span></p>"; }).join("") + "</div>"; }
  function reviewHtml(D, x, own) { var V = review(D, x, own); return bar(D, V) + table(D.TOOL.cols, V.shares) + V.head.map(function (p, i) { return "<p" + (i ? "" : ' class="mit-big"') + ">" + esc(p) + "</p>"; }).join("") + "<h3>" + esc(D.TOOL.sumH) + '</h3><dl class="cpl-note">' + V.say.map(function (r) { return "<div><dt>" + esc(r[1]) + "</dt><dd>" + esc(r[2]) + "</dd></div>"; }).join("") + "</dl>"; }
  function logHtml(D, x) { return table(D.LOG.cols, review(D, x).log); }
  function rows(D, x, own) { var V = review(D, x, own), T = D.TOOL; return [[D.PAGE.title], [own ? D.PAGE.tagYours : D.PAGE.tagMade], [D.PAGE.not], [], T.cols.map(function (c, i) { return i ? c : "Hamlet"; })].concat(V.shares, [[]], V.head.map(function (h) { return [h]; }), [[]], T.facts.map(function (f) { return [f[1], x[f[0]] ? "Yes" : "Taken back, or not known"]; }), [[]], V.say.map(function (r) { return [r[1], r[2]]; }), own ? [] : [[], D.LOG.cols].concat(V.log)); }
  function stress(S, id) { var r = S.rows.filter(function (q) { return q[0] === id; })[0]; return '<h3>' + esc(r[1]) + '</h3><dl class="cpl-note">' + S.f.map(function (f, i) { return "<div><dt>" + esc(f) + "</dt><dd>" + esc(r[i + 2]) + "</dd></div>"; }).join("") + "</dl>"; }
  return { esc: esc, fill: fill, date: date, table: table, note: note, noteHtml: noteHtml, review: review, reviewHtml: reviewHtml, logHtml: logHtml, rows: rows, stress: stress };
});
