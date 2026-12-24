// What "Can the money reach the right people in time?" shows for a set of choices. The build and the page call the same functions,
// so the words without a script, on screen, on paper and in the download can't differ. Sums: core.js. Words: tools/money-in-time-text.js.
(function (root, make) { if (typeof module === "object" && module.exports) module.exports = make(require("./core.js")); else root.CS_MITV = make(root.CS_MIT); })(this, function (C) {
  "use strict";
  var MON = ["January", "February", "March", "April", "May", "June", "July", "August", "September", "October", "November", "December"];
  function esc(s) { return String(s == null ? "" : s).replace(/[&<>"]/g, function (c) { return { "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;" }[c]; }); }
  function fill(s, o) { return s.replace(/\{(\w+)\}/g, function (m, k) { return o[k] === undefined ? m : o[k]; }); }
  function month(s) { return MON[+s.slice(5, 7) - 1] + " " + s.slice(0, 4); }
  function date(s) { return C.day(s) === null ? "" : +s.slice(8, 10) + " " + month(s); }
  var inr = C.inr;
  function scroll(label, inner) { return '<div class="wtr-scroll" role="region" aria-label="' + esc(label) + '" tabindex="0">' + inner + "</div>"; }
  // four to nine columns stack on a phone, each cell with its own label; the month table scrolls instead
  function table(cols, rows) { var st = cols.length > 3 && cols.length < 10; return "<table" + (st ? ' class="mit-stack"' : "") + "><thead><tr>" + cols.map(function (c) { return c ? '<th scope="col">' + esc(c) + "</th>" : "<td></td>"; }).join("") + "</tr></thead><tbody>" + rows.map(function (r) { return "<tr" + (r.off ? ' class="mit-off"' : "") + '><th scope="row">' + esc(r[0]) + "</th>" + r.slice(1).map(function (c, i) { return "<td" + (st ? ' data-l="' + esc(cols[i + 1]) + '"' : "") + ">" + esc(c) + "</td>"; }).join("") + "</tr>"; }).join("") + "</tbody></table>"; }

  function wait(T, r) { return r.days ? fill(r.days === 1 ? "1 day" : T.daysN, { n: r.days }) : T.noWait; }
  function timing(T, U, x) {
    var r = C.timing(x); if (r.why) return "<p><b>" + esc(U.bad[r.why]) + "</b></p>";
    var h = '<p class="mit-big">' + (r.short ? "<b>" + esc(inr(r.short)) + "</b> missing on " + esc(date(x.billOn)) : "<b>Nothing</b> missing on " + esc(date(x.billOn))) + '</p><p>' + (r.days ? "The next money comes " + esc(wait(T, r)) + " later. " : "") + (r.close >= 0 ? "If the bill is paid in full, " + esc(inr(r.close)) + " is left once the money is in." : "Even with all the money in, it’s " + esc(inr(-r.close)) + " too little.") + "</p>";
    if (r.wait) h += "<h4>" + esc(T.owedH) + "</h4><p>" + esc(fill(T.owed.split("When the")[0], { cash: inr(r.wait.cash).slice(1), owed: inr(r.wait.owed).slice(1) }).replace("−₹7,000", inr(r.signed))) + esc(r.wait.settled ? fill("When the" + T.owed.split("When the")[1], { money: inr(C.num(x.money)).slice(1), later: inr(r.wait.later).slice(1) }) : fill(T.owedNo, { still: inr(r.wait.still).slice(1) })) + "</p>";
    return h;
  }
  function pressure(T, U, x) {
    var r = C.pressure(x), O = T.out; if (r.why) return "<p><b>" + esc(fill(T.why[r.why], { k: (r.keys || []).map(function (k) { return T.f[k].split(" (")[0].toLowerCase(); }).join(", ") })) + "</b></p>";
    return table(["", "Rupees"], [[O.less, inr(r.less)], [O.more, inr(r.more)], [O.gross, inr(r.gross)], [O.aid, inr(r.aid)], [O.left, inr(r.left)]]) + (r.twice ? "<p>" + esc(T.twice) + "</p>" : "") + (T.aidSay[r.aidWhy] ? "<p>" + esc(T.aidSay[r.aidWhy]) + "</p>" : "") + (r.extra ? "<p>" + esc(fill(T.extra, { n: inr(r.extra) })) + "</p>" : "");
  }
  function ledger(F, c) { return C.ledger(C.family(F, c), { open: F.open, from: F.from, months: F.months }); }
  function endSay(Y, L) { return L.close < 0 ? fill(Y.endShort, { x: inr(-L.close) }) : fill(Y.end, { x: inr(L.close) }); }
  function headSay(Y, L) { return L.shorts ? fill(Y.head.short, { n: L.shorts, m: month(L.low.from), x: inr(-L.low.close) }) : Y.head.ok; }
  function chart(F, Y, L) {
    var W = 360, H = 240, l = 62, t = 12, b = 40, w = (W - l - 4) / F.months, v = L.months.map(function (m) { return m.close; }), hi = Math.max.apply(null, v.concat(20000)), lo = Math.min.apply(null, v.concat(0)), step = hi - lo > 60000 ? 20000 : 10000, top = Math.ceil(hi / step) * step, bot = Math.floor(lo / step) * step, y = function (n) { return t + (top - n) / (top - bot) * (H - t - b); }, s = "";
    for (var g = bot; g <= top; g += step) s += '<line x1="' + l + '" x2="' + (W - 4) + '" y1="' + y(g).toFixed(1) + '" y2="' + y(g).toFixed(1) + '" class="' + (g ? "mit-g" : "wtr-x") + '"/><text x="' + (l - 6) + '" y="' + (y(g) + 4).toFixed(1) + '" text-anchor="end">' + inr(g) + "</text>";
    L.months.forEach(function (m, i) { var a = y(Math.max(0, m.close)), z = y(Math.min(0, m.close)); s += '<rect x="' + (l + i * w + 2).toFixed(1) + '" y="' + a.toFixed(1) + '" width="' + (w - 4).toFixed(1) + '" height="' + Math.max(1, z - a).toFixed(1) + '" class="' + (m.close < 0 ? "mit-neg" : "wtr-b") + '"/><text x="' + (l + i * w + w / 2).toFixed(1) + '" y="' + (H - 22) + '" text-anchor="middle">' + MON[+m.from.slice(5, 7) - 1].charAt(0) + "</text>" + (i === 0 || m.from.slice(5, 7) === "01" ? '<text x="' + (l + i * w + w / 2).toFixed(1) + '" y="' + (H - 3) + '" text-anchor="middle">' + m.from.slice(0, 4) + "</text>" : ""); });
    return '<svg class="mit-chart" viewBox="0 0 ' + W + " " + H + '" role="img" aria-label="' + esc(Y.chart + ". " + headSay(Y, L) + " " + endSay(Y, L)) + '">' + s + "</svg>";
  }
  function yearRows(L) { return L.months.map(function (m) { var r = [month(m.from), inr(m.open), inr(m.earned), inr(m.aid), inr(m.sale + m.loan), inr(m.living), inr(m.extra), inr(m.repay + m.fee), inr(m.close), m.short ? inr(m.short) : "0"]; r.off = m.short > 0; return r; }); }
  function pick(F, id) { return F.plans.filter(function (p) { return p.id === id; })[0]; }
  function year(F, Y, c) {
    var L = ledger(F, c), P = pick(F, c.plan), M = L.months, two = function (i) { return M[i].hours + M[i + 1].hours; };
    return "<h3>" + esc(P.t) + '</h3><p>' + esc(P.say) + '</p><p class="mit-big"><b>' + esc(headSay(Y, L)) + "</b></p><p>" + esc(endSay(Y, L)) + "</p><h4>" + esc(Y.chart) + "</h4>" + chart(F, Y, L) + '<p class="wtr-src">' + esc(Y.chartNote) + '</p><details class="wtr-fold" data-mit-tab><summary>' + esc(Y.tableH) + "</summary>" + scroll(Y.tableH, table(Y.cols, yearRows(L))) + "</details><h4>" + esc(Y.hoursH) + "</h4><p>" + esc(fill(Y.hours, { a: two(1), b: two(13) })) + "</p><ul><li>" + esc(fill(Y.kept, { n: inr(L.total.lost).slice(1) })) + "</li><li>" + esc(fill(Y.grown, { n: inr(L.total.grown).slice(1) })) + "</li>" + (L.total.kind ? "<li>" + esc(fill(Y.fed, { n: inr(L.total.kind).slice(1) })) + "</li>" : "") + "</ul>";
  }
  function compare(F, Y, c) {
    return scroll(Y.cmpH, table(Y.cmp, F.plans.map(function (p) { var L = ledger(F, { plan: p.id, late: c.late, milk: c.milk, crop: c.crop }), r = [p.t, L.shorts + " of 15", L.shorts ? month(L.low.from) + ", " + inr(-L.low.close) + " short" : "None is short", inr(L.close), p.goes, p.who, p.pays, p.alt]; return r; })));
  }
  // the download: what was chosen, every month, every plan, and the rules, with the made-up label first
  function rows(T, c, own) {
    var F = T.F, Y = T.YEAR, L = ledger(F, c), out = [[own ? T.UI.yours : T.UI.made], ["Page", T.PAGE.title], ["Scenario", F.v], ["Choices", pick(F, c.plan).t, "months late: " + c.late, "milk in dry months x " + c.milk, "crop x " + c.crop], ["Currency", "Indian rupees, whole numbers"], []];
    out.push(Y.cols.concat(["Still owed on the loan", "Feed received (not cash)", "Grown and eaten (not cash)", "Hours (not money)"]));
    L.months.forEach(function (m) { out.push([month(m.from), m.open, m.earned, m.aid, m.sale + m.loan, m.living, m.extra, m.repay + m.fee, m.close, m.short, m.owes, m.kind, m.grown, m.hours]); });
    out.push([], ["Word", "What it means", "How it counts"]); T.WORDS.rows.forEach(function (r) { out.push([r[1], r[2], r[3]]); }); out.push([], ["Sum", "How it’s worked out"]); T.WORDS.sums.forEach(function (r) { out.push(r.slice()); }); out.push(["Rounding", T.WORDS.round], ["Limits", Y.not + " " + T.PAGE.not]);
    return out;
  }
  // "Who can act?": one cost, what is approved and what has come
  function sum(R, cost, given, paid) {
    var v = [cost, given, paid].map(C.num), B = R.bad; if (v.some(function (n) { return n !== null && !(n >= 0); })) return "<p><b>" + esc(B.number) + "</b></p>"; if (v.some(function (n) { return n === null; })) return "<p><b>" + esc(B.blank) + "</b></p>"; if (v[2] > v[1] || v[2] > v[0]) return "<p><b>" + esc(B.paid) + "</b></p>";
    var r = C.reconcile({ id: "x", cost: v[0] }, [{ id: "R1", part: "x", award: "A", approved: v[1], paid: v[2], bill: "B" }]);
    return table(["", "Rupees"], R.out.map(function (o) { return [o[1], r[o[0]] === null ? "To be explained" : inr(r[o[0]])]; })) + (r.over ? "<p><b>" + esc(fill(B.over, { x: inr(r.over) })) + "</b></p>" : "");
  }
  return { sum: sum, esc: esc, fill: fill, month: month, date: date, scroll: scroll, table: table, wait: wait, timing: timing, pressure: pressure, ledger: ledger, year: year, compare: compare, rows: rows };
});
