// The arithmetic and rules behind /when-the-rains-fail/ and its two child pages, shared by the build, the page script
// and tools/check-rains-fail.js. Pure: nothing here reads a page, stores anything or sends anything. An observation that
// is missing stays missing (null): it is never read as zero, as normal, or as proof of anything.
(function (root, make) { if (typeof module === "object" && module.exports) module.exports = make(); else root.CS_RAIN = make(); })(typeof self !== "undefined" ? self : this, function () {
  "use strict";
  var DAY = 864e5, isN = function (x) { return typeof x === "number" && isFinite(x); };

  // ---- rain ----
  // the sum of weekly readings; one missing week makes the total unknown and is named
  function total(weeks) { var gone = []; weeks.forEach(function (w, i) { if (!isN(w) || w < 0) gone.push(i + 1); }); return { mm: gone.length ? null : weeks.reduce(function (a, b) { return a + b; }, 0), missing: gone }; }
  // departure from normal, in percent; refused when the two cover different weeks or a different kind of record
  function departure(season, normal) {
    if (season.from !== normal.from || season.to !== normal.to || season.weeks.length !== normal.weeks.length) return { pct: null, why: "period" };
    if (season.unit !== normal.unit) return { pct: null, why: "unit" };
    var a = total(season.weeks), n = total(normal.weeks);
    if (a.mm === null || n.mm === null) return { pct: null, why: "missing", missing: a.missing.length ? a.missing : n.missing };
    if (!n.mm) return { pct: null, why: "normal" };
    return { pct: Math.round((a.mm - n.mm) / n.mm * 100) };
  }
  // runs of at least `min` weeks each under half the normal; a missing week ends a run and marks it as possibly longer
  function drySpells(weeks, normal, min) {
    var out = [], at = null; min = min || 3;
    function end(i, open) { if (at !== null && i - at >= min) out.push({ from: at + 1, to: i, weeks: i - at, open: !!open }); at = null; }
    weeks.forEach(function (w, i) { if (!isN(w)) end(i, true); else if (w < normal[i] / 2) { if (at === null) at = i; } else end(i); });
    end(weeks.length); return out;
  }

  // ---- links between the weather and next season ----
  // `said` holds the reasons a reader gave ({rain:true, irrigated:true ...}). A reason breaks only its own link. What comes
  // after it may still have happened, for another reason, so it is marked "other", never "no".
  function chain(links, reasons, said) {
    said = said || {}; var broken = false;
    return links.map(function (l) {
      var why = reasons.filter(function (r) { return r.link === l.id && said[r.id]; }), state = why.length ? "broken" : broken ? "other" : "may";
      if (why.length) broken = true; return { id: l.id, state: state, why: why.map(function (r) { return r.id; }) };
    });
  }
  // rain coming back changes the first signs. It clears nothing that a family has sold, spent or borrowed.
  function lasting(things, rainBack) { return things.filter(function (t) { return !rainBack || t.lasts; }); }

  // ---- what a household's sources lean on ----
  // marks: {dependencyId: "yes" | "no" | "dk"}. "no" removes that dependency and nothing else.
  function leaning(p, marks) {
    marks = marks || {}; var left = p.deps.filter(function (d) { return marks[d.id] !== "no"; });
    return {
      shared: left.filter(function (d) { return d.on.length > 1; }).map(function (d) { return { id: d.id, on: d.on.slice(), told: marks[d.id] === "yes" ? "yes" : "ask" }; }),
      sources: p.sources.map(function (s) { return { id: s.id, on: left.filter(function (d) { return d.on.indexOf(s.id) > -1; }).map(function (d) { return d.id; }) }; })
    };
  }
  // the calendar can start in any month; the rows turn with it
  function turn(list, start) { var n = list.length, s = ((start % n) + n) % n; return list.slice(s).concat(list.slice(0, s)); }

  // ---- dated records ----
  function day(s) { var m = /^(\d{4})-(\d{2})-(\d{2})$/.exec(String(s || "")); if (!m) return null; var t = Date.UTC(+m[1], m[2] - 1, +m[3]), d = new Date(t); return d.getUTCMonth() === m[2] - 1 && d.getUTCDate() === +m[3] ? t : null; }
  function addMonths(s, n) { var t = day(s); if (t === null) return null; var d = new Date(t), dd = d.getUTCDate(); d.setUTCDate(1); d.setUTCMonth(d.getUTCMonth() + n); var last = new Date(Date.UTC(d.getUTCFullYear(), d.getUTCMonth() + 1, 0)).getUTCDate(); d.setUTCDate(Math.min(dd, last)); return d.toISOString().slice(0, 10); }
  // what the orders read say about one place on one date
  //   named    an order names it, and the order is within its first `months`
  //   old      an order named it, longer ago than that: kept as history, never assumed to be active
  //   none     no order read names it on that date: nothing follows from that
  function standing(row, orders, asOf, months) {
    var t = day(asOf); if (t === null) return { state: "date" };
    var o = row.order && orders.filter(function (x) { return x.id === row.order; })[0];
    if (!o || o.withdrawn || day(o.date) === null || day(o.date) > t) return { state: "none" };
    return { state: t < day(addMonths(o.date, months || 6)) ? "named" : "old", order: o.id, until: addMonths(o.date, months || 6) };
  }
  // the count an order leaves on the list, once later corrections by the same date are applied
  function listCount(orders, asOf) { var t = day(asOf), n = null; if (t === null) return null; orders.forEach(function (o) { if (day(o.date) <= t && !o.withdrawn && isN(o.list)) n = o.list; }); return n; }
  function plain(s) { s = String(s || "").toLowerCase(); return s.normalize ? s.normalize("NFD").replace(/[\u0300-\u036f]/g, "") : s; }
  function pick(rows, f, orders) {
    var q = plain(f.q).trim();
    return rows.filter(function (r) { return (!f.district || r.district === f.district) && (!q || plain([r.name, r.district].concat(r.also || []).join(" ")).indexOf(q) > -1) && (!f.state || standing(r, orders, f.date).state === f.state) && (!f.area || r.area === f.area); });
  }
  // a cell a spreadsheet can't run: text that starts like a formula gets an apostrophe
  function cell(v) { v = v === null || v === undefined ? "" : String(v); if (/^[\s]*[=+\-@\t\r]/.test(v) && !/^-?\d+(\.\d+)?$/.test(v)) v = "'" + v; return /[",\n\r]/.test(v) ? '"' + v.replace(/"/g, '""') + '"' : v; }
  function csv(cols, rows) { return [cols.join(",")].concat(rows.map(function (r) { return cols.map(function (c) { return cell(r[c]); }).join(","); })).join("\n") + "\n"; }
  return { total: total, departure: departure, drySpells: drySpells, chain: chain, lasting: lasting, leaning: leaning, turn: turn, day: day, addMonths: addMonths, standing: standing, listCount: listCount, pick: pick, cell: cell, csv: csv, DAY: DAY };
});
