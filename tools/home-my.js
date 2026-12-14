// Common Shade: the homepage's one quiet question about this browser (Phase 5A, December 2026). Has the reader saved
// something to come back to? If so, the link beside the regional label reads "Continue my work" instead of
// "My Common Shade"; both go to /my/, where the reader chooses what to open. Nothing here writes, normalises or sends
// anything, and nothing it reads is shown: the answer is one yes or no, and only the link's words change.
//
// What counts, read with the same rules as My Common Shade (my/core.js, my/my.js) and the plan (plan-state.js):
//  - cs-my-v1: at least one saved reference of a kind the store keeps, with a valid id (an empty store or preferences
//    alone never counts)
//  - cs-opp-saved, cs-signals-saved: a saved listing or Signals record id; cs-opp-searches: a valid saved search
//  - cs-heat-assessment-v1: an assessment holding something a person entered (the fields started() reads in
//    plan/investment/core.js, with its id, sector, domain, state and indicator
//    patterns; tools/check-home.js runs both over the same fixtures so they cannot drift apart)
//  - bth-plan-v1: only when plan-state.js reads it as "work" (loaded on demand, and only when a plan is stored)
// Not counted: visits, dismissed notices, menus, the weather cache, comparisons, a visit to /my/, and the national
// workbook (it stays stored after "Clear", so its presence alone is not work; /my/ still lists it).
//
// work() is written once here and inlined by tools/build-home.js as text (fn.toString()), so the page and the check run
// the same code. It takes get(key) -> stored text or null, and done(yes) called once.
"use strict";

function work(get, done, loadPlanState) {
  var ID = /^[a-z0-9][a-z0-9._-]{0,119}$/, Q = /^\?[A-Za-z0-9=&%._~+-]{0,400}$/;
  function j(k) { var t = get(k); if (!t) return null; try { return JSON.parse(t); } catch (e) { return null; } }
  function o(x) { return !!x && typeof x === "object" && !Array.isArray(x); }
  function s(x) { return typeof x === "string" && x.trim() !== ""; }
  function ids(k, re) { var a = j(k); return Array.isArray(a) && a.some(function (x) { return typeof x === "string" && re.test(x); }); }
  function started(a) {
    if (!o(a) || !/^[a-z0-9][a-z0-9-]{0,63}$/.test(String(a.id || ""))) return false;
    var d = a.domains;
    return ["title", "setting", "decision", "current", "keep", "missing", "boundaries", "constraints"].some(function (k) { return s(a[k]); }) ||
      /^(agriculture|urban-development|water|energy|transport|health)$/.test(a.sector) ||
      (o(d) && Object.keys(d).some(function (k) { var x = d[k]; return /^d([1-9]|10)$/.test(k) && o(x) && (s(x.answer) || /^(unknown|reported|supported|conflicting|na)$/.test(x.state)); })) ||
      ["groups", "periods", "options", "changes"].some(function (k) { return Array.isArray(a[k]) && a[k].length > 0; }) ||
      (o(a.indicators) && Array.isArray(a.indicators.selected) && a.indicators.selected.some(function (x) { return /^ind-[a-z0-9-]{1,40}$/.test(x); })) ||
      (o(a.warning) && (!!a.warning.action || (o(a.warning.stages) && Object.keys(a.warning.stages).length > 0)));
  }
  var m = j("cs-my-v1"), h = j("cs-heat-assessment-v1");
  if ((o(m) && !(typeof m.version === "number" && m.version > 1) && Array.isArray(m.refs) && m.refs.some(function (r) { return o(r) && /^(city|solution|cycle|org|programme)$/.test(r.type) && ID.test(String(r.id)); })) ||
    ids("cs-opp-saved", ID) || ids("cs-signals-saved", ID) || ids("cs-opp-searches", Q) ||
    (o(h) && h.format === "common-shade-heat-assessment" && typeof h.version === "number" && h.version <= 1 && Array.isArray(h.assessments) && h.assessments.some(started))) return done(true);
  if (!get("bth-plan-v1")) return done(false);
  loadPlanState(function (P) { done(!!P && P.read(get("bth-plan-v1")).state === "work"); });
}

module.exports = { work };
