// Explorer traversal for the taxonomy experiences (Phase 6.0, Prompt 05). Runs in Node and the browser (global
// CS_TXWALK). One connection at a time: neighbours of one concept, then a capped second step on request. Code only; the
// concepts and edges come from the preview's data file.
//
// Rules kept here (tested in tools/taxonomy/test.js, section 19):
//  - A hierarchy or related link is navigation, never evidence. It is labelled so.
//  - An empirical statement is shown only with its evidence reference, direction, scope, uncertainty and limitations;
//    a statement missing any of them is refused when the walk is built, never shown without them.
//  - A conceptual relationship (a definition the vocabulary makes) stays apart from an empirical one.
//  - A two-step path is never causation: every second-step row says so.
(function (root, factory) {
  if (typeof module === "object" && module.exports) module.exports = factory();
  else root.CS_TXWALK = factory();
}(typeof self !== "undefined" ? self : this, function () {
  "use strict";
  var KIND = {
    broader: "Broader term (navigation, not evidence)",
    narrower: "Narrower term (navigation, not evidence)",
    related: "Related term (navigation, not evidence)",
    conceptual: "Defined relationship (what the vocabulary means, not a finding)",
    empirical: "Finding from a source (with its scope and limits)"
  };
  var CAP = { neighbours: 60, second: 25 };
  var PATH_NOTE = "A path through two links is not evidence that the first leads to the last.";
  var NEED = ["evidence", "direction", "scope", "uncertainty", "limitations"];

  // data: { concepts: [{id, l, d, b: [broader ids], r: [related ids]}], statements: [{id, subject, predicate, object,
  // kind: "empirical"|"conceptual", text, evidence, direction, scope, uncertainty, limitations}] }
  function build(data) {
    var by = {}, adj = {}, refused = [];
    (data.concepts || []).forEach(function (c) {
      if (by[c.id]) throw new Error("repeated concept id " + c.id);
      by[c.id] = c; adj[c.id] = [];
    });
    var push = function (a, row) { if (adj[a]) adj[a].push(row); };
    (data.concepts || []).forEach(function (c) {
      (c.b || []).forEach(function (p) { if (!by[p]) return; push(c.id, { other: p, kind: "broader" }); push(p, { other: c.id, kind: "narrower" }); });
      (c.r || []).forEach(function (p) { if (!by[p]) return; push(c.id, { other: p, kind: "related" }); push(p, { other: c.id, kind: "related" }); });
    });
    (data.statements || []).forEach(function (s) {
      if (s.kind === "empirical") {
        var miss = NEED.filter(function (k) { return s[k] == null || s[k] === "" || (Array.isArray(s[k]) && !s[k].length); });
        if (miss.length) { refused.push({ id: s.id, missing: miss }); return; }
      } else if (s.kind !== "conceptual") { refused.push({ id: s.id, missing: ["kind"] }); return; }
      if (!by[s.subject] || !by[s.object]) { refused.push({ id: s.id, missing: ["a concept at one end"] }); return; }
      push(s.subject, { other: s.object, kind: s.kind, statement: s, view: "as stated" });
      push(s.object, { other: s.subject, kind: s.kind, statement: s, view: "seen from the other end (the same statement, not a new one)" });
    });
    Object.keys(adj).forEach(function (k) {
      var seen = {};
      adj[k] = adj[k].filter(function (r) { var key = r.kind + "|" + r.other + "|" + (r.statement ? r.statement.id : ""); if (seen[key]) return false; seen[key] = 1; return true; });
    });
    return { by: by, adj: adj, refused: refused };
  }

  var ORDER = { empirical: 0, conceptual: 1, broader: 2, narrower: 3, related: 4 };
  function neighbours(W, id, opts) {
    opts = opts || {};
    var rows = (W.adj[id] || []).slice().sort(function (a, b) {
      return ORDER[a.kind] - ORDER[b.kind] || (W.by[a.other].l < W.by[b.other].l ? -1 : 1);
    });
    if (opts.kind) rows = rows.filter(function (r) { return r.kind === opts.kind; });
    var cap = opts.cap || CAP.neighbours;
    return { rows: rows.slice(0, cap), truncated: Math.max(0, rows.length - cap) };
  }

  // one more step through `via`, never back to the start; each row says it is a path, not a finding
  function secondStep(W, id, via, opts) {
    opts = opts || {};
    var cap = opts.cap || CAP.second;
    var rows = (W.adj[via] || []).filter(function (r) { return r.other !== id; }).map(function (r) {
      return { other: r.other, kind: r.kind, through: via, statement: r.statement || null, note: PATH_NOTE };
    });
    return { rows: rows.slice(0, cap), capped: rows.length > cap, note: PATH_NOTE };
  }

  function byFacet(W, facet) {
    return Object.keys(W.by).map(function (k) { return W.by[k]; }).filter(function (c) { return c.d === facet; })
      .sort(function (a, b) { return a.l.localeCompare(b.l); });
  }
  function alphabetic(W) {
    var out = {};
    Object.keys(W.by).map(function (k) { return W.by[k]; }).sort(function (a, b) { return a.l.localeCompare(b.l); }).forEach(function (c) {
      var L = c.l.charAt(0).toUpperCase(); (out[L] = out[L] || []).push(c);
    });
    return out;
  }

  return { build: build, neighbours: neighbours, secondStep: secondStep, byFacet: byFacet, alphabetic: alphabetic, KIND: KIND, CAP: CAP, PATH_NOTE: PATH_NOTE, NEED: NEED };
}));
