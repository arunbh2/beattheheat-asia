// Common Shade: the filtering behind "Questions to ask about heat" (/understand/corporate-esg/#questions), Phase 3 of
// briefs/new-pages-100x-prompt.md. Pure functions shared by the page script (questions.js), the builder and
// tools/check-esg-workplace.js. It reads only the questions the build passes in, each already joined to a checked line;
// it names no company, gives no score and makes no recommendation.
(function (root) {
  "use strict";
  // a choice from the address or the form, kept only when the tool knows it; the rule defaults to "not sure"
  function clean(q, roles, rules) {
    q = q || {};
    const role = (roles || []).includes(q.role) ? q.role : "";
    return { role, rule: (rules || []).includes(q.rule) ? q.rule : "unknown" };
  }
  // the questions for a role: those for every rule, then those for the rule chosen
  function pick(list, q) {
    if (!q || !q.role) return { ok: false };
    const mine = (list || []).filter(x => x.role === q.role);
    const out = mine.filter(x => !x.rule).concat(mine.filter(x => x.rule && x.rule === q.rule));
    return { ok: true, list: out, other: mine.length - out.length };
  }
  // the questions as plain text, for an email or a meeting note, with the line each rests on
  function plain(list, head, why) {
    return [head, ""].concat(list.map((x, i) => `${i + 1}. ${x.text}\n   ${why}: ${x.basis.text}${x.basis.src ? ` (${x.basis.src.label}, ${x.basis.src.url})` : ""}`)).join("\n");
  }
  const API = { clean, pick, plain };
  if (typeof module !== "undefined" && module.exports) module.exports = API; else root.ASKCORE = API;
})(typeof window !== "undefined" ? window : this);
