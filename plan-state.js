/* What is saved in the plan, read without changing it (Phase 5, December 2026). One definition, used by the planner
   (script.js: whether a draft is worth protecting), the header's continuation row (Act and the drawer, inlined by
   tools/build-nav.js) and My Common Shade (/my/). It never writes, never fills in defaults and returns counts and ids
   only: no place name, question, budget or role leaves it. */
(function (root) {
  "use strict";
  var S = function (x) { return typeof x === "string" && x.trim() !== ""; };
  var obj = function (x) { return !!x && typeof x === "object" && !Array.isArray(x); };
  // a value someone entered: text, a ticked choice or a list with one of those in it; an empty string, false, null or an
  // object of empty strings is an untouched default
  function any(x, d) { if (d > 4) return false; if (S(x) || x === true) return true;
    if (Array.isArray(x)) { for (var i = 0; i < x.length; i++) if (any(x[i], d + 1)) return true; return false; }
    if (obj(x)) { for (var k in x) if (Object.prototype.hasOwnProperty.call(x, k) && any(x[k], d + 1)) return true; }
    return false; }
  // a real calendar date, read as a local day (never parsed as UTC)
  function civil(s) { var m = /^(\d{4})-(\d{2})-(\d{2})$/.exec(s || ""); if (!m) return false; var y = +m[1], mo = +m[2], d = +m[3];
    if (mo < 1 || mo > 12 || d < 1) return false; var dim = [31, (y % 4 === 0 && y % 100 !== 0) || y % 400 === 0 ? 29 : 28, 31, 30, 31, 30, 31, 31, 30, 31, 30, 31][mo - 1]; return d <= dim; }
  var ID = /^[A-Za-z0-9_-]{1,80}$/;
  // read a plan object (already parsed): counts of what is in it
  function count(p) {
    var r = { levers: 0, reviews: 0, routes: 0, place: false, fields: false, due: [] };
    r.levers = (p.levers || []).filter(function (x) { return typeof x === "string" && x; }).length;
    r.place = S(p.place) || (typeof p.cityId === "string" && ID.test(p.cityId));
    var fr = Array.isArray(p.fundingReviews) ? p.fundingReviews : [];
    fr.forEach(function (x) { if (!obj(x) || typeof x.id !== "string" || !ID.test(x.id)) return; r.reviews++;
      if (civil(x.reviewOn)) r.due.push({ id: x.id, reviewOn: x.reviewOn, decision: typeof x.decision === "string" ? x.decision : "" }); });
    var f = obj(p.finance) ? p.finance : {}, needs = obj(f.needs) ? f.needs : {};
    for (var k in needs) if (obj(needs[k]) && S(needs[k].route)) r.routes++;
    // anything else typed or chosen in the workbook: the group, warning steps, a review note, the checklists, the equity
    // check (a "no" is an answer), fallbacks, capability notes, places people can go, money paths and dates
    r.fields = S(p.group) || S(p.review) || any(p.triggers, 0) || any(p.stalls, 0) || any(p.exposure, 0) || any(p.reach, 0) ||
      any(p.reviewLog, 0) || any(p.equity, 0) || any(p.cont, 0) || any(p.capacity, 0) || any(p.points, 0) || any(p.coupling, 0) ||
      any(f.path, 0) || Object.keys(needs).some(function (k) { return obj(needs[k]) && any(needs[k], 0); }) ||
      (Array.isArray(p.solutionLinks) && p.solutionLinks.length > 0);
    r.due.sort(function (a, b) { return a.reviewOn < b.reviewOn ? -1 : a.reviewOn > b.reviewOn ? 1 : 0; });
    return r;
  }
  function kind(r) { return r.levers ? "actions" : (r.reviews || r.routes) ? "finance" : r.place ? "place" : r.fields ? "fields" : ""; }
  // read the stored text of bth-plan-v1. state: none (nothing stored), empty (a plan with nothing entered), work, malformed
  // (not a plan this site can read) or unsupported (written by a newer version)
  function read(text) {
    var out = { state: "none", kind: "", levers: 0, reviews: 0, routes: 0, place: false, fields: false, due: [] };
    if (text === null || text === undefined || text === "") return out;
    var p; try { p = JSON.parse(text); } catch (e) { out.state = "malformed"; return out; }
    if (p === null) return out;
    if (!obj(p)) { out.state = "malformed"; return out; }
    var v = typeof p.version === "number" ? p.version : typeof p.schema === "number" ? p.schema : 1;
    if (v > 1) { out.state = "unsupported"; return out; }
    if (!Array.isArray(p.levers)) { out.state = "malformed"; return out; }
    var r = count(p); for (var k in r) out[k] = r[k];
    out.kind = kind(r); out.state = out.kind ? "work" : "empty"; return out;
  }
  // the planner's question: is there work here worth protecting from being replaced?
  function work(p) { return obj(p) && Array.isArray(p.levers) ? !!kind(count(p)) : false; }
  var API = { read: read, work: work, civil: civil, version: 1 };
  if (typeof module !== "undefined" && module.exports) module.exports = API; else root.CS_PLAN_STATE = API;
})(typeof self !== "undefined" ? self : this);
