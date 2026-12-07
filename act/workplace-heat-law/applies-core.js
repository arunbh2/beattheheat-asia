// Common Shade: the matching behind "What applies to my workplace" (/act/workplace-heat-law/#what-applies), Phase 3 of
// briefs/new-pages-100x-prompt.md. Pure functions shared by the page script (applies.js), the builder and
// tools/check-esg-workplace.js, so what the page shows is what is tested. It reads only the checked lines the build
// passes in (each with its fit: at, where, who, names), gives no score and no count of protection, and never compares
// countries: one country at a time. "Not found" (gaps) describes the lines, never a country's law.
(function (root) {
  "use strict";
  const WHERE = ["outdoor", "indoor", "home"], WHO = ["employee", "contract", "platform", "informal"];

  // a choice read from the address or a form, kept only when it is one the tool knows
  function clean(q, codes) {
    q = q || {};
    return { c: (codes || []).includes(q.c) ? q.c : "", where: WHERE.includes(q.where) ? q.where : "", who: WHO.includes(q.who) ? q.who : "" };
  }
  // a contract or agency worker reads the lines written for employees (with a gap that says whose duty is a question)
  const as = who => who === "contract" ? "employee" : who;
  function fits(l, where, who) {
    const w = l.where === "any" || l.where === where;
    return w && (l.who.includes("any") || l.who.includes(as(who)));
  }
  function match(lines, q) {
    if (!q || !q.c || !q.where || !q.who) return { ok: false };
    const tool = (lines || []).filter(l => !l.names.includes("context"));
    const own = tool.filter(l => l.at === q.c);
    const hit = own.filter(l => fits(l, q.where, q.who)), other = own.filter(l => !hit.includes(l));
    const across = tool.filter(l => l.at === "all" && fits(l, q.where, q.who));
    const names = k => hit.some(l => l.names.includes(k));
    const gaps = [];
    if (q.who === "contract") gaps.push("contract");
    if ((q.who === "platform" || q.who === "informal") && !hit.some(l => l.who.includes(q.who))) gaps.push(q.who);
    if (q.where === "outdoor" && !hit.some(l => l.where === "outdoor")) gaps.push("outdoor");
    if (q.where === "home") gaps.push("home");
    if (!names("measure")) gaps.push("measure");
    if (!names("pay")) gaps.push("pay");
    return { ok: true, hit, other, across, gaps, question: q.who };
  }
  const API = { WHERE, WHO, clean, fits, match };
  if (typeof module !== "undefined" && module.exports) module.exports = API; else root.WLCORE = API;
})(typeof window !== "undefined" ? window : this);
