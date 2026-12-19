// Reasoning-ready explanations (Phase 6.0, Prompt 05): eleven questions about one concept, answered only from what the
// data holds. Runs in Node and the browser (global CS_TXEXPLAIN). Code only.
//
// Rules (tested in tools/taxonomy/test.js, section 19):
//  - "What is it?" reads the concept's own approved fields (definition, what it includes and excludes, an example and a
//    near miss). Nothing else is read from the concept: a hierarchy link answers no question.
//  - Every other question is answered only by a statement that names that question in `answers` and is about this
//    concept. An empirical statement carries its source, scope, uncertainty and limitations into the answer.
//  - A question with nothing to answer it says so in one plain line. Nothing is borrowed from a broader or narrower
//    concept, and nothing is written to fill a gap.
(function (root, factory) {
  if (typeof module === "object" && module.exports) module.exports = factory();
  else root.CS_TXEXPLAIN = factory();
}(typeof self !== "undefined" ? self : this, function () {
  "use strict";
  // concept: {id, l, def, inc, exc, ex, near}; statements: [{id, subject, object, kind, text, answers: [...], evidence,
  // scope, uncertainty, limitations, status}]; words: {QUESTIONS, EMPTY}
  function explain(concept, statements, words) {
    var Q = words.QUESTIONS, out = [];
    Q.forEach(function (q, i) {
      var items = [];
      if (q.id === "what") {
        if (concept.def) items.push({ kind: "definition", text: concept.def });
        if (concept.inc) items.push({ kind: "includes", text: concept.inc });
        if (concept.exc) items.push({ kind: "excludes", text: concept.exc });
        if (concept.ex) items.push({ kind: "example", text: concept.ex });
        if (concept.near) items.push({ kind: "near miss", text: concept.near });
      }
      (statements || []).forEach(function (s) {
        if ((s.subject !== concept.id && s.object !== concept.id) || !(s.answers || []).length || s.answers.indexOf(q.id) < 0) return;
        var it = { kind: s.kind === "empirical" ? "finding" : "defined", text: s.text, statement: s.id, status: s.status || null };
        if (s.kind === "empirical") { it.evidence = s.evidence; it.scope = s.scope; it.uncertainty = s.uncertainty; it.limitations = s.limitations; }
        items.push(it);
      });
      out.push({ id: q.id, q: q.q, open: i < 2, items: items, empty: !items.length, say: items.length ? null : words.EMPTY });
    });
    return out;
  }
  // how many of the eleven have something behind them (a count, never a score)
  function documented(rows) { return rows.filter(function (r) { return !r.empty; }).length; }
  return { explain: explain, documented: documented };
}));
