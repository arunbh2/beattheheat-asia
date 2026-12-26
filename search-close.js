// Common Shade: the pages that come closest to a question asked in a reader's own words. The search dialog (tools/site-nav.js) loads
// this when it opens, so no page carries it. A question rarely has every word on one page: this finds the pages that hold the most of
// its words, a rare word counting for more than a common one. Small words don't count and endings are ignored. At least two words,
// and half of them, have to match, or the only one that says something. Rules only: no page and no question is named here.
// If this file doesn't arrive, search works as it did before. Nothing a reader types is kept or sent.
(function () {
  "use strict";
  var SMALL = " a an and are as at be been but by can do does did for from had has have how i if in is it its my no not of on or our out so than that the their them there they this to too was we were what when where which who whose why will with you your anyone else nobody nothing someone something ";
  // w: the words typed; list: the search index; norm and depth: the dialog's own. Gives up to six [score, page], best first
  window.CS_CLOSE = function (w, list, norm, depth) {
    var flat = function (s) { return " " + norm(s).replace(/[^a-z0-9]+/g, " "); }, a = [];
    w.forEach(function (v) {
      v = v.replace(/[^a-z0-9]/g, "");
      if (v.length < 2 || SMALL.indexOf(" " + v + " ") > -1) return;
      if (v.length > 4) v = v.replace(/ie(s|d|r)$/, "y").replace(/(ing|ed|es|s)$/, "");
      if (a.indexOf(v) < 0) a.push(v);
    });
    if (!a.length || (a.length < 2 && w.length < 2)) return [];
    var n = a.map(function () { return 0; }), need = Math.min(a.length, Math.max(2, Math.ceil(a.length / 2)));
    return list.map(function (x) {
      var h = flat(x.t + " " + x.d + " " + (x.k || "")), t = flat(x.t), c = 0;
      return [a.map(function (v, j) { if (h.indexOf(" " + v) < 0) return 0; n[j]++; c++; return t.indexOf(" " + v) < 0 ? 1 : 1.5; }), x, c];
    }).filter(function (g) { return g[2] >= need; }).map(function (g) {
      return [g[0].reduce(function (s, m, j) { return s + (m && m * Math.log(1 + list.length / n[j])); }, 0) * Math.sqrt(g[1].w || 1), g[1]];
    }).sort(function (p, q) { return q[0] - p[0] || depth(p[1].u) - depth(q[1].u); }).slice(0, 6);
  };
})();
