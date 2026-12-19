// Evidence and financing gap explorer (Phase 6.0, Prompt 05). Runs in Node and the browser (global CS_TXGAPS). Code only.
//
// Rules (tested in tools/taxonomy/test.js, section 19):
//  - Two facets at a time, a third as a filter, explicit tags or tags expanded to narrower terms. Counts are unique
//    records on one snapshot, and every cell lists the records behind its count, so every number can be opened.
//  - Seven states kept apart: records found, no relevant records found, not yet assessed, incomplete research
//    coverage, insufficient evidence, documented absence and not applicable. Missing Common Shade data is never a gap
//    in the world: "no relevant records found" describes the collection.
//  - The denominator is stated with every table: the records in view, how many were assessed, how many collections
//    were read out of those that could hold such records.
//  - Two records sharing a tag are not one project: a cell never joins a finance record to an evidence record.
//  - No ranking: rows and columns keep the vocabulary's alphabetical order, never sorted by count.
(function (root, factory) {
  if (typeof module === "object" && module.exports) module.exports = factory();
  else root.CS_TXGAPS = factory();
}(typeof self !== "undefined" ? self : this, function () {
  "use strict";
  // data: { concepts: [{id, l, d, b}], records: [{id, label, collection, kind, assessed: bool, tags: [ids],
  //   measured: bool}], coverage: {read: n, total: n}, absences: [{a, b, source}], na: [[a, b]] }
  function prepare(data) {
    var by = {}, kids = {};
    data.concepts.forEach(function (c) { by[c.id] = c; });
    data.concepts.forEach(function (c) { (c.b || []).forEach(function (p) { (kids[p] = kids[p] || []).push(c.id); }); });
    return { by: by, kids: kids, data: data };
  }
  function descendants(P, id) {
    var out = {}, stack = [id];
    while (stack.length) { var x = stack.pop(); if (out[x]) continue; out[x] = 1; (P.kids[x] || []).forEach(function (k) { stack.push(k); }); }
    return out;
  }
  function facetConcepts(P, facet) {
    return P.data.concepts.filter(function (c) { return c.d === facet; }).sort(function (a, b) { return a.l.localeCompare(b.l); });
  }
  var has = function (P, r, id, expand) {
    if (!expand) return r.tags.indexOf(id) >= 0;
    var set = descendants(P, id);
    return r.tags.some(function (t) { return set[t]; });
  };
  var pairKey = function (a, b) { return a < b ? a + "|" + b : b + "|" + a; };

  // q: { a: facet, b: facet, filter: concept id or "", expand: bool }
  function table(P, q) {
    var data = P.data, rows = facetConcepts(P, q.a), cols = facetConcepts(P, q.b);
    var inView = data.records.filter(function (r) { return !q.filter || has(P, r, q.filter, q.expand); });
    var assessed = inView.filter(function (r) { return r.assessed; }), unassessed = inView.length - assessed.length;
    var na = {}; (data.na || []).forEach(function (p) { na[pairKey(p[0], p[1])] = 1; });
    var abs = {}; (data.absences || []).forEach(function (x) { abs[pairKey(x.a, x.b)] = x; });
    var partial = data.coverage && data.coverage.read < data.coverage.total;
    var cells = rows.map(function (r) {
      return cols.map(function (c) {
        var key = pairKey(r.id, c.id);
        var hit = assessed.filter(function (x) { return has(P, x, r.id, q.expand) && has(P, x, c.id, q.expand); });
        var ids = {}; hit = hit.filter(function (x) { if (ids[x.id]) return false; ids[x.id] = 1; return true; });
        var state;
        if (na[key]) state = "na";
        else if (hit.length) state = hit.some(function (x) { return x.measured; }) ? "found" : "thin";
        else if (abs[key]) state = "absent";
        else if (unassessed) state = "unassessed";
        else if (partial) state = "partial";
        else state = "none";
        return { row: r.id, col: c.id, state: state, n: hit.length, records: hit.map(function (x) { return { id: x.id, label: x.label, collection: x.collection, kind: x.kind }; }), absence: abs[key] || null };
      });
    });
    var collections = {}; inView.forEach(function (r) { collections[r.collection] = 1; });
    return {
      rows: rows, cols: cols, cells: cells,
      denominator: { inView: inView.length, assessed: assessed.length, unassessed: unassessed, collectionsRead: data.coverage ? data.coverage.read : null, collectionsTotal: data.coverage ? data.coverage.total : null, collections: Object.keys(collections).sort() },
      counted: "Unique records on one snapshot. A record with both terms is counted once, however many tags it holds.",
      apart: "Records sharing a term are separate records. A finance record and a study in the same cell are not the same project."
    };
  }

  // a precise share link for public filters only (facets, filter concept, expand): never any text the reader typed
  function share(q) {
    var p = ["a=" + encodeURIComponent(q.a), "b=" + encodeURIComponent(q.b)];
    if (q.filter) p.push("f=" + encodeURIComponent(q.filter));
    if (q.expand) p.push("x=1");
    return "#" + p.join("&");
  }
  function parse(hash, P, facets) {
    var q = { a: "T04", b: "T09", filter: "", expand: false };
    String(hash || "").replace(/^#/, "").split("&").forEach(function (kv) {
      var i = kv.indexOf("="); if (i < 0) return;
      var k = kv.slice(0, i), v = decodeURIComponent(kv.slice(i + 1));
      if ((k === "a" || k === "b") && facets[v]) q[k] = v;
      else if (k === "f" && P.by[v]) q.filter = v;
      else if (k === "x") q.expand = v === "1";
    });
    if (q.a === q.b) q.b = q.a === "T09" ? "T04" : "T09";
    return q;
  }

  return { prepare: prepare, descendants: descendants, table: table, share: share, parse: parse };
}));
