/* Common Shade: Assess a heat investment, the shared rules (window.CS_HIA in the browser, module.exports in Node).
   One pure module read by the page script (plan/investment/investment.js), the builder (tools/build-heat-investment.js)
   and the checks (tools/check-heat-investment.js, tools/check-heat-investment-ui.js), so the screen, the print view,
   the export and the tests compute the same thing. No storage, network or clock of its own: dates come in as arguments.

   What it holds:
   - the record: one store (cs-heat-assessment-v1) of assessments, each with a stable local id, schema and method
     versions, optional links to a plan action and solution ids, and one owner per value; clean() and readImport()
     refuse unsafe keys, unknown future versions, duplicate ids and malformed shapes without changing anything;
   - evidence states (unanswered, unknown, reported, supported, conflicting, not applicable) kept apart from answers;
   - A: the gender-responsive review: barriers become draft changes, unknowns become questions, conflicts become review
     items; a suggestion becomes a commitment only once the user accepts it; time periods across midnight;
   - C: comparison of options: gates before weights, fixed anchors, linear values, swing weights, totals, bounds,
     one-at-a-time and leave-one-out tests, switching points and the plain-language reading;
   - D: the warning-to-action review: earliest unresolved stage, time margins with explicit offsets, reach without
     double counting;
   - E: indicator calculations that never turn a blank into a zero;
   - the note: statements drawn only from what the user entered, with gaps named and stale conclusions flagged.
   Nothing here scores a person, a group, a place or an organisation. */
(function (root, factory) {
  if (typeof module === "object" && module.exports) module.exports = factory();
  else root.CS_HIA = factory();
}(typeof self !== "undefined" ? self : this, function () {
  "use strict";
  var KEY = "cs-heat-assessment-v1", FORMAT = "common-shade-heat-assessment", SCHEMA = 1;
  var METHOD = { version: "1.0", reviewed: "2026-12-14" };
  var LIMIT = { short: 160, text: 600, list: 40, options: 3, periods: 24, groups: 12, findings: 60, evidence: 60, changes: 60, indicators: 12 };
  var ID = /^[a-z0-9][a-z0-9-]{0,63}$/, PLAN_ID = /^[A-Za-z0-9_-]{1,80}$/, DATE = /^\d{4}-\d{2}-\d{2}$/;
  var UNSAFE = { "__proto__": 1, "constructor": 1, "prototype": 1 };
  var SECTORS = ["agriculture", "urban-development", "water", "energy", "transport", "health"];
  // evidence states: never a score. "na" needs a reason; "unanswered" is the absence of any answer
  var STATES = ["unanswered", "unknown", "reported", "supported", "conflicting", "na"];
  var CHANGE = ["proposed", "accepted", "declined", "unresolved"];
  var GATE = ["met", "unmet", "unknown", "na"];
  var PLAN_STAGE = ["arranged", "gap", "unknown", "na"];
  var EVENT_STAGE = ["observed", "partly", "not-observed", "unknown", "conflicting"];
  var MODES = ["design", "drill", "event"];
  var CRITERIA = ["capex", "opex", "effect", "confidence", "gender", "afford", "institution", "time", "maintain", "maladapt", "replicate"];
  var STAGES = ["risk", "monitor", "communicate", "able", "protect", "verify"];

  var own = function (o, k) { return Object.prototype.hasOwnProperty.call(o, k); };
  var obj = function (x) { return !!x && typeof x === "object" && !Array.isArray(x); };
  var num = function (x) { return typeof x === "number" && isFinite(x); };
  // text: control characters removed, trimmed, cut to its limit; anything else is ""
  function str(v, n) { return typeof v === "string" ? v.replace(/[\u0000-\u0008\u000b\u000c\u000e-\u001f\u007f]/g, "").trim().slice(0, n || LIMIT.text) : ""; }
  function pick(v, list, d) { return list.indexOf(v) >= 0 ? v : d; }
  // a number entered as text: blank is null (never zero), anything not a finite number is NaN
  function parseNum(v) {
    if (v === null || v === undefined) return null;
    if (typeof v === "number") return isFinite(v) ? v : NaN;
    var s = String(v).trim(); if (s === "") return null;
    if (!/^-?(\d+(\.\d*)?|\.\d+)(e[+-]?\d+)?$/i.test(s.replace(/,/g, ""))) return NaN;
    var n = Number(s.replace(/,/g, "")); return isFinite(n) ? n : NaN;
  }
  function esc(t) { return String(t == null ? "" : t).replace(/[&<>"']/g, function (c) { return { "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[c]; }); }
  // a spreadsheet cell: a leading = + - @ tab or return is neutralised so it can never run as a formula
  function csvCell(v) { var s = String(v == null ? "" : v); if (/^[=+\-@\t\r]/.test(s)) s = "'" + s; return '"' + s.replace(/"/g, '""') + '"'; }
  function newId(prefix, n) { return (prefix || "x") + "-" + Math.floor(n).toString(36); }
  // FNV-1a over canonical text: the revision of a set of inputs, so a reviewed conclusion can tell it has gone stale
  function canon(v) {
    if (v === null || v === undefined) return "";
    if (Array.isArray(v)) return "[" + v.map(canon).join(",") + "]";
    if (typeof v === "object") return "{" + Object.keys(v).sort().map(function (k) { return k + ":" + canon(v[k]); }).join(",") + "}";
    return String(v);
  }
  function rev(v) { var s = canon(v), h = 0x811c9dc5; for (var i = 0; i < s.length; i++) { h ^= s.charCodeAt(i); h = Math.imul(h, 0x01000193) >>> 0; } return h.toString(36); }

  // ---------- the record ----------
  function blankAssessment(id, today) {
    return { id: id, schema: SCHEMA, method: METHOD.version, created: today, updated: today, title: "", setting: "", scale: "", sector: "", sectors: [],
      decision: "", role: "", horizon: "", current: "", boundaries: "", constraints: "", review: "", keep: "", actionId: "", solutionIds: [],
      groups: [], periods: [], missing: "", domains: {}, changes: [], evidence: [], findings: [], sectorData: {},
      options: [], compare: { criteria: {}, anchors: {}, scenarios: [], mode: "table", objective: "", confirmed: false, reviewed: null },
      warning: { mode: "design", action: "", group: "", setting: "", issue: "", source: "", role: "", lead: "", trigger: "", stages: {}, times: {}, reach: null },
      indicators: { selected: [], plan: {}, change: "" },
      note: { recommendation: "", selected: "", reason: "", dissent: "", next: "", nextRole: "", nextDate: "", institution: "", reviewed: null },
      review: null };
  }
  function cleanList(a, n, f) { if (!Array.isArray(a)) return []; var out = [], seen = {}; for (var i = 0; i < a.length && out.length < n; i++) { var x = f(a[i]); if (x && !(x.id && seen[x.id])) { if (x.id) seen[x.id] = 1; out.push(x); } } return out; }
  function cleanState(s) { return pick(s, STATES, "unanswered"); }
  function cleanDomain(d) { if (!obj(d)) return null; return { answer: str(d.answer), state: cleanState(d.state), reason: str(d.reason, LIMIT.short), followup: str(d.followup), evidence: str(d.evidence), response: str(d.response), barrier: d.barrier === true }; }
  function cleanPeriod(p) {
    if (!obj(p) || !ID.test(String(p.id || ""))) return null;
    var t = function (x) { return /^([01]\d|2[0-3]):[0-5]\d$/.test(String(x || "")) ? x : ""; };
    return { id: p.id, label: str(p.label, LIMIT.short), start: t(p.start), end: t(p.end), activity: str(p.activity, LIMIT.short), paid: p.paid === true, care: p.care === true,
      location: str(p.location, LIMIT.short), heat: str(p.heat, LIMIT.short), recovery: str(p.recovery, LIMIT.short), control: str(p.control, LIMIT.short), protection: str(p.protection, LIMIT.short), source: str(p.source, LIMIT.short) };
  }
  function cleanGroup(g) { if (!obj(g) || !ID.test(String(g.id || ""))) return null; return { id: g.id, label: str(g.label, LIMIT.short), work: str(g.work, LIMIT.short), note: str(g.note) }; }
  function cleanChange(c) {
    if (!obj(c) || !ID.test(String(c.id || ""))) return null;
    return { id: c.id, domain: str(c.domain, 20), barrier: str(c.barrier), who: str(c.who, LIMIT.short), evidence: str(c.evidence), previous: str(c.previous), proposed: str(c.proposed), reason: str(c.reason),
      influenced: str(c.influenced, LIMIT.short), budget: str(c.budget, LIMIT.short), owner: str(c.owner, LIMIT.short), due: DATE.test(String(c.due || "")) ? c.due : "", validation: str(c.validation, LIMIT.short),
      measure: str(c.measure, LIMIT.short), status: pick(c.status, CHANGE, "proposed"), declined: str(c.declined), option: ID.test(String(c.option || "")) ? c.option : "" };
  }
  function cleanEvidence(e) { if (!obj(e) || !ID.test(String(e.id || ""))) return null; return { id: e.id, source: str(e.source, LIMIT.short), local: str(e.local, LIMIT.short), scope: str(e.scope, LIMIT.short), date: str(e.date, 20), method: str(e.method, LIMIT.short), limits: str(e.limits), confidence: str(e.confidence) }; }
  function cleanOption(o) {
    if (!obj(o) || !ID.test(String(o.id || ""))) return null;
    var out = { id: o.id, label: str(o.label, LIMIT.short), current: o.current === true, solutionId: PLAN_ID.test(String(o.solutionId || "")) ? o.solutionId : "", leverId: PLAN_ID.test(String(o.leverId || "")) ? o.leverId : "",
      scope: str(o.scope), dependencies: str(o.dependencies), rationale: str(o.rationale), costs: {}, gates: {}, cells: {} };
    if (obj(o.costs)) ["capex", "opex"].forEach(function (k) { var c = o.costs[k]; if (!obj(c)) return; out.costs[k] = { low: str(c.low, 30), high: str(c.high, 30), currency: str(c.currency, 12), year: str(c.year, 12), unit: str(c.unit, 60), period: str(c.period, 60), source: str(c.source, LIMIT.short), funded: str(c.funded, LIMIT.short) }; });
    if (obj(o.gates)) for (var g in o.gates) if (own(o.gates, g) && !UNSAFE[g] && ID.test(g) && obj(o.gates[g])) out.gates[g] = { status: pick(o.gates[g].status, GATE, "unknown"), reason: str(o.gates[g].reason), source: str(o.gates[g].source, LIMIT.short), reviewer: str(o.gates[g].reviewer, LIMIT.short) };
    if (obj(o.cells)) CRITERIA.forEach(function (k) { var c = o.cells[k]; if (!obj(c)) return; out.cells[k] = { observed: str(c.observed, 30), high: str(c.high, 30), value: str(c.value, 30), valueHigh: str(c.valueHigh, 30), basis: str(c.basis), confidence: str(c.confidence, LIMIT.short), open: str(c.open), na: c.na === true, naReason: str(c.naReason, LIMIT.short) }; });
    return out;
  }
  function cleanCompare(c) {
    var out = { criteria: {}, anchors: {}, scenarios: [], mode: pick(c && c.mode, ["table", "numeric"], "table"), objective: str(c && c.objective), confirmed: !!(c && c.confirmed === true), reviewed: null };
    if (!obj(c)) return out;
    if (obj(c.criteria)) CRITERIA.forEach(function (k) { var x = c.criteria[k]; if (!obj(x)) return; out.criteria[k] = { active: x.active !== false, reason: str(x.reason, LIMIT.short), kind: pick(x.kind, ["linear", "rubric", "qualitative"], "qualitative"), mid: str(x.mid, 30), midNote: str(x.midNote, LIMIT.short), unit: str(x.unit, 40) }; });
    if (obj(c.anchors)) CRITERIA.forEach(function (k) { var a = c.anchors[k]; if (!obj(a)) return; out.anchors[k] = { least: str(a.least, 30), most: str(a.most, 30), leastText: str(a.leastText, LIMIT.short), mostText: str(a.mostText, LIMIT.short), saturate: a.saturate === true, saturateReason: str(a.saturateReason, LIMIT.short), rev: str(a.rev, 20) }; });
    out.scenarios = cleanList(c.scenarios, 6, function (s) {
      if (!obj(s) || !ID.test(String(s.id || ""))) return null;
      var w = {}; if (obj(s.weights)) CRITERIA.forEach(function (k) { if (own(s.weights, k)) w[k] = str(String(s.weights[k]), 20); });
      return { id: s.id, name: str(s.name, LIMIT.short), by: str(s.by, LIMIT.short), rationale: str(s.rationale), weights: w, anchorsRev: str(s.anchorsRev, 20) };
    });
    if (obj(c.reviewed) && typeof c.reviewed.rev === "string") out.reviewed = { rev: str(c.reviewed.rev, 20), on: DATE.test(String(c.reviewed.on || "")) ? c.reviewed.on : "" };
    return out;
  }
  function cleanWarning(w) {
    var b = blankAssessment("x", "").warning; if (!obj(w)) return b;
    ["action", "group", "setting", "issue", "source", "role", "lead", "trigger"].forEach(function (k) { b[k] = str(w[k], LIMIT.short); });
    b.mode = pick(w.mode, MODES, "design");
    if (obj(w.stages)) STAGES.forEach(function (k) { var s = w.stages[k]; if (!obj(s)) return;
      b.stages[k] = { plan: pick(s.plan, PLAN_STAGE, ""), event: pick(s.event, EVENT_STAGE, ""), tested: str(s.tested, LIMIT.short), expected: str(s.expected), happened: str(s.happened), open: str(s.open), excluded: str(s.excluded), role: str(s.role, LIMIT.short), fallback: str(s.fallback, LIMIT.short), budget: str(s.budget, LIMIT.short), check: DATE.test(String(s.check || "")) ? s.check : "", fix: str(s.fix), na: str(s.na, LIMIT.short) }; });
    if (obj(w.times)) ["received", "required"].forEach(function (k) { b.times[k] = str(w.times[k], 40); }), b.times.prep = str(w.times && w.times.prep, 12);
    if (obj(w.reach)) { b.reach = { denominator: str(w.reach.denominator, 20), cohort: str(w.reach.cohort, LIMIT.short), any: str(w.reach.any, 20), threshold: str(w.reach.threshold, 6), channels: cleanList(w.reach.channels, 8, function (c) { return obj(c) && ID.test(String(c.id || "")) ? { id: c.id, label: str(c.label, 60), reached: str(c.reached, 20), denominator: str(c.denominator, 20) } : null; }) }; }
    return b;
  }
  function cleanIndicators(x, known) {
    var out = { selected: [], plan: {}, change: "" }; if (!obj(x)) return out;
    out.selected = (Array.isArray(x.selected) ? x.selected : []).filter(function (id, i, a) { return typeof id === "string" && /^ind-[a-z0-9-]{1,40}$/.test(id) && a.indexOf(id) === i && (!known || known.indexOf(id) >= 0); }).slice(0, LIMIT.indicators);
    if (obj(x.plan)) out.selected.forEach(function (id) { var p = x.plan[id]; if (!obj(p)) return;
      out.plan[id] = { baseline: pick(p.baseline, ["pending", "set"], "pending"), baselineNote: str(p.baselineNote, LIMIT.short), target: pick(p.target, ["pending", "set"], "pending"), targetNote: str(p.targetNote, LIMIT.short),
        schedule: str(p.schedule, LIMIT.short), institution: str(p.institution, LIMIT.short), collector: str(p.collector, LIMIT.short), reviewer: str(p.reviewer, LIMIT.short), next: DATE.test(String(p.next || "")) ? p.next : "",
        source: str(p.source, LIMIT.short), limits: str(p.limits, LIMIT.short), ifOff: str(p.ifOff), option: ID.test(String(p.option || "")) ? p.option : "" }; });
    out.change = str(x.change);
    return out;
  }
  // one assessment, cleaned: unknown keys dropped, every text cut to its limit, states only from their lists
  function clean(a, known) {
    if (!obj(a) || !ID.test(String(a.id || ""))) return null;
    var b = blankAssessment(a.id, DATE.test(String(a.created || "")) ? a.created : "");
    b.updated = DATE.test(String(a.updated || "")) ? a.updated : b.created;
    ["title", "setting", "scale", "role", "horizon"].forEach(function (k) { b[k] = str(a[k], LIMIT.short); });
    ["decision", "current", "boundaries", "constraints", "review", "keep", "missing"].forEach(function (k) { b[k] = str(a[k]); });
    b.sector = pick(a.sector, SECTORS, "");
    b.sectors = (Array.isArray(a.sectors) ? a.sectors : []).filter(function (s, i, l) { return SECTORS.indexOf(s) >= 0 && l.indexOf(s) === i; });
    b.actionId = PLAN_ID.test(String(a.actionId || "")) ? a.actionId : "";
    b.solutionIds = (Array.isArray(a.solutionIds) ? a.solutionIds : []).filter(function (s, i, l) { return PLAN_ID.test(String(s)) && l.indexOf(s) === i; }).slice(0, 6);
    b.groups = cleanList(a.groups, LIMIT.groups, cleanGroup);
    b.periods = cleanList(a.periods, LIMIT.periods, cleanPeriod);
    if (obj(a.domains)) for (var i = 1; i <= 10; i++) { var d = cleanDomain(a.domains["d" + i]); if (d) b.domains["d" + i] = d; }
    b.changes = cleanList(a.changes, LIMIT.changes, cleanChange);
    b.evidence = cleanList(a.evidence, LIMIT.evidence, cleanEvidence);
    b.options = cleanList(a.options, LIMIT.options, cleanOption);
    b.compare = cleanCompare(a.compare);
    b.warning = cleanWarning(a.warning);
    b.indicators = cleanIndicators(a.indicators, known);
    if (obj(a.sectorData)) SECTORS.forEach(function (s) { var x = a.sectorData[s]; if (!obj(x)) return; var o = {};
      ["climate", "sector", "gender"].forEach(function (part) { var p = x[part]; if (!obj(p)) return; o[part] = {};
        for (var k in p) if (own(p, k) && !UNSAFE[k] && /^[a-z0-9-]{1,30}$/.test(k)) { var v = cleanDomain(obj(p[k]) ? p[k] : { answer: p[k] }); if (v) o[part][k] = v; } });
      if (Object.keys(o).length) b.sectorData[s] = o; });
    if (obj(a.note)) { ["recommendation", "reason", "dissent", "next"].forEach(function (k) { b.note[k] = str(a.note[k]); }); b.note.selected = ID.test(String(a.note.selected || "")) ? a.note.selected : "";
      ["nextRole", "institution"].forEach(function (k) { b.note[k] = str(a.note[k], LIMIT.short); }); b.note.nextDate = DATE.test(String(a.note.nextDate || "")) ? a.note.nextDate : "";
      if (obj(a.note.reviewed) && typeof a.note.reviewed.rev === "string") b.note.reviewed = { rev: str(a.note.reviewed.rev, 20), on: DATE.test(String(a.note.reviewed.on || "")) ? a.note.reviewed.on : "" }; }
    // the funding case review (Phase 5.3) is optional: absent stays absent, present is cleaned whole on every save
    b.review = obj(a.review) ? cleanReview(a.review) : null;
    return b;
  }
  // does an assessment hold anything a person entered? (an untouched blank never claims "in progress")
  function started(a) {
    if (!obj(a)) return false;
    var t = ["title", "setting", "decision", "current", "keep", "missing", "boundaries", "constraints"].some(function (k) { return str(a[k]) !== ""; });
    var d = obj(a.domains) && Object.keys(a.domains).some(function (k) { var x = a.domains[k]; return obj(x) && (x.answer || x.state !== "unanswered"); });
    return t || !!a.sector || d || (a.groups || []).length > 0 || (a.periods || []).length > 0 || (a.options || []).length > 0 || (a.changes || []).length > 0 ||
      (a.indicators && a.indicators.selected.length > 0) || !!(a.warning && (a.warning.action || Object.keys(a.warning.stages || {}).length)) || reviewStarted(a.review);
  }
  // the store: { format, version, rev, assessments: [...] }. read() never throws and never mutates its input
  function readStore(text, known) {
    var out = { state: "none", list: [], rev: 0 };
    if (text === null || text === undefined || text === "") return out;
    var p; try { p = JSON.parse(text); } catch (e) { out.state = "malformed"; return out; }
    if (!obj(p) || p.format !== FORMAT) { out.state = "malformed"; return out; }
    if (typeof p.version !== "number" || p.version > SCHEMA) { out.state = p.version > SCHEMA ? "unsupported" : "malformed"; return out; }
    out.rev = num(p.rev) && p.rev >= 0 ? Math.floor(p.rev) : 0;
    out.list = cleanList(p.assessments, 20, function (a) { return clean(a, known); });
    out.state = out.list.some(started) ? "work" : "empty";
    // where the visitor last worked: an assessment id that exists and one of the assessment's own routes, never free text
    if (obj(p.last) && out.list.some(function (a) { return a.id === p.last.id; }) && ROUTE.test(String(p.last.route || ""))) out.last = { id: p.last.id, route: p.last.route };
    return out;
  }
  var ROUTE = /^\/plan\/investment\/(?:(?:gender|sectors|compare|warnings|indicators|note|method|review)\/|sectors\/(?:agriculture|urban-development|water|energy|transport|health)\/)?$/;
  function writeStore(list, rev, last) { var o = { format: FORMAT, version: SCHEMA, rev: rev, assessments: list }; if (last && ROUTE.test(String(last.route || ""))) o.last = { id: last.id, route: last.route }; return JSON.stringify(o); }
  // an imported file: every check before anything changes. Returns {ok, errors, list}
  function readImport(text, known) {
    var errors = [];
    if (typeof text !== "string" || text.length > 2000000) return { ok: false, errors: ["The file is empty or too large."], list: [] };
    var p; try { p = JSON.parse(text, function (k, v) { if (UNSAFE[k]) throw new Error("unsafe"); return v; }); } catch (e) { return { ok: false, errors: [e.message === "unsafe" ? "The file holds a key this page refuses." : "The file is not valid JSON."], list: [] }; }
    if (!obj(p) || p.format !== FORMAT) return { ok: false, errors: ["This is not a heat investment assessment file from Common Shade."], list: [] };
    if (typeof p.version !== "number" || p.version > SCHEMA) return { ok: false, errors: ["This file was written by a newer version of the assessment and cannot be read here."], list: [] };
    if (!Array.isArray(p.assessments) || !p.assessments.length) return { ok: false, errors: ["The file holds no assessment."], list: [] };
    var ids = {};
    p.assessments.forEach(function (a, i) {
      if (!obj(a) || !ID.test(String(a.id || ""))) { errors.push("Assessment " + (i + 1) + " has no valid id."); return; }
      if (ids[a.id]) errors.push("The id " + a.id + " appears twice."); ids[a.id] = 1;
      var seen = {}; ["options", "changes", "periods", "groups", "evidence"].forEach(function (k) { (Array.isArray(a[k]) ? a[k] : []).forEach(function (x) { if (obj(x) && x.id) { if (seen[k + x.id]) errors.push("A duplicate id in " + k + " of " + a.id + "."); seen[k + x.id] = 1; } }); });
    });
    if (p.assessments.length > 20) errors.push("The file holds more than 20 assessments.");
    if (errors.length) return { ok: false, errors: errors, list: [] };
    return { ok: true, errors: [], list: p.assessments.map(function (a) { return clean(a, known); }) };
  }

  // ---------- A: who can use the investment ----------
  // each domain answer, read: a barrier the user marked becomes a draft change; unknown becomes a question; conflicting
  // becomes a review item; reported stays reported. Nothing is accepted for the user.
  function genderItems(a, domainIds) {
    var out = { drafts: [], questions: [], reviews: [], reported: [] };
    (domainIds || []).forEach(function (id) {
      var d = a.domains && a.domains[id]; if (!d) return;
      var has = a.changes.some(function (c) { return c.domain === id; });
      if (d.state === "unknown") out.questions.push(id);
      else if (d.state === "conflicting") out.reviews.push(id);
      else if (d.barrier && (d.state === "reported" || d.state === "supported") && !has) out.drafts.push(id);
      else if (d.state === "reported" && !d.barrier) out.reported.push(id);
    });
    return out;
  }
  // a consultation count says who attended; it never says who had influence
  function influence(d8) { if (!d8 || !str(d8.response)) return "not recorded"; return d8.state === "supported" ? "recorded with evidence" : d8.state === "reported" ? "reported" : "not established"; }
  // the design revision table: confirmed changes only pass to the plan
  function confirmed(a) { return a.changes.filter(function (c) { return c.status === "accepted"; }); }
  // time periods: minutes from midnight; an end before its start runs past midnight. Overlaps are named, never added up
  function minutes(t) { var m = /^(\d{2}):(\d{2})$/.exec(t || ""); return m ? +m[1] * 60 + +m[2] : null; }
  function periodSpan(p) { var s = minutes(p.start), e = minutes(p.end); if (s === null || e === null) return null; if (e <= s) e += 1440; return [s, e]; }
  function overlaps(periods) {
    var out = [], sp = periods.map(periodSpan);
    for (var i = 0; i < periods.length; i++) for (var j = i + 1; j < periods.length; j++) {
      var a = sp[i], b = sp[j]; if (!a || !b) continue;
      var hit = function (x, y) { return x[0] < y[1] && y[0] < x[1]; };
      if (hit(a, b) || hit(a, [b[0] + 1440, b[1] + 1440]) || hit([a[0] + 1440, a[1] + 1440], b)) out.push([periods[i].id, periods[j].id]);
    }
    return out;
  }
  // the time the day's periods cover, counted once however many overlap (only periods with both times)
  function coveredMinutes(periods) {
    var marks = new Array(2880).fill(0), any = false;
    periods.forEach(function (p) { var s = periodSpan(p); if (!s) return; any = true; for (var m = s[0]; m < s[1]; m++) marks[m % 1440] = 1; });
    if (!any) return null; var n = 0; for (var i = 0; i < 1440; i++) n += marks[i]; return n;
  }

  // ---------- C: compare options ----------
  // value on a fixed linear scale: 100 x (observed - least) / (most - least). Equal anchors, non-numbers and observations
  // outside the anchors are refused unless the team recorded a saturation rule
  function linearValue(observed, least, most, saturate) {
    var o = parseNum(observed), l = parseNum(least), m = parseNum(most);
    if (o === null) return { ok: false, why: "missing" };
    if (l === null || m === null) return { ok: false, why: "anchors" };
    if (isNaN(o) || isNaN(l) || isNaN(m)) return { ok: false, why: "number" };
    if (l === m) return { ok: false, why: "equal-anchors" };
    var v = 100 * (o - l) / (m - l);
    if (v < 0 || v > 100) { if (!saturate) return { ok: false, why: "out-of-range", raw: v }; v = v < 0 ? 0 : 100; return { ok: true, value: v, saturated: true }; }
    return { ok: true, value: v };
  }
  // a value entered by the team (a rubric point): 0-100 only, blank is missing
  function given(v) { var n = parseNum(v); if (n === null) return { ok: false, why: "missing" }; if (isNaN(n) || n < 0 || n > 100) return { ok: false, why: "range" }; return { ok: true, value: n }; }
  // the value interval of one cell: [low, high], ordered. Missing is [0, 100] and flagged unknown, never a midpoint
  function cellRange(cmp, opt, k) {
    var c = (opt.cells || {})[k] || {}, crit = cmp.criteria[k] || {}, an = cmp.anchors[k] || {};
    if (c.na) return { na: true };
    var a, b;
    if (crit.kind === "linear") { a = linearValue(c.observed, an.least, an.most, an.saturate); b = str(c.high) ? linearValue(c.high, an.least, an.most, an.saturate) : a; }
    else { a = given(c.value); b = str(c.valueHigh) ? given(c.valueHigh) : a; }
    if (!a.ok || !b.ok) { var why = !a.ok ? a.why : b.why; return { unknown: true, low: 0, high: 100, why: why }; }
    return { low: Math.min(a.value, b.value), high: Math.max(a.value, b.value), point: a.value === b.value };
  }
  // raw swing weights: non-negative finite numbers; blank is "not set", never zero
  function readWeights(raw, active) {
    var w = {}, errors = [], total = 0;
    active.forEach(function (k) { var n = parseNum(raw && raw[k]); if (n === null) { errors.push({ k: k, why: "missing" }); return; } if (isNaN(n) || n < 0) { errors.push({ k: k, why: "invalid" }); return; } w[k] = n; total += n; });
    return { w: w, total: total, errors: errors, ok: !errors.length && total > 0 && isFinite(total) };
  }
  function normalise(w) { var t = 0, k; for (k in w) t += w[k]; var s = {}; if (!(t > 0)) return null; for (k in w) s[k] = w[k] / t; return s; }
  // weighted sum of point values (full precision); undefined when a weighted cell is unknown
  function total(values, shares) { var t = 0; for (var k in shares) { if (!shares[k]) continue; var v = values[k]; if (!num(v)) return null; t += shares[k] * v; } return t; }
  // which options may be ranked: any unmet gate means redesign; any unknown material gate means verify first
  function eligibility(options, gateIds) {
    return options.map(function (o) {
      var unmet = [], unknown = [];
      gateIds.forEach(function (g) { var s = (o.gates[g] || {}).status || "unknown"; if (s === "unmet") unmet.push(g); else if (s === "unknown") unknown.push(g); else if (s === "na" && !str((o.gates[g] || {}).reason)) unknown.push(g); });
      return { id: o.id, eligible: !unmet.length && !unknown.length, unmet: unmet, unknown: unknown, status: unmet.length ? "redesign" : unknown.length ? "verify" : "eligible" };
    });
  }
  // are the options comparable at all? (the same decision, users, scale, service level and horizon, as the team says)
  function comparable(cmp) { return cmp.confirmed === true && str(cmp.objective) !== ""; }
  // the full comparison for one scenario. Never a total for an ineligible option; never a rank with an unknown cell
  function evaluate(a, scenarioId, gateIds) {
    var cmp = a.compare, active = CRITERIA.filter(function (k) { return (cmp.criteria[k] || { active: true }).active !== false; });
    var sc = cmp.scenarios.filter(function (s) { return s.id === scenarioId; })[0] || cmp.scenarios[0];
    var res = { scenario: sc ? sc.id : "", active: active, eligibility: eligibility(a.options, gateIds || []), rows: [], status: "", reasons: [], ranked: false, complete: false };
    var elig = res.eligibility.filter(function (e) { return e.eligible; }).map(function (e) { return e.id; });
    if (!comparable(cmp)) { res.status = "qualitative"; res.reasons.push("The team has not confirmed that the options answer the same decision with a common objective."); return res; }
    if (!sc) { res.status = "qualitative"; res.reasons.push("No weighting scenario has been set."); return res; }
    var W = readWeights(sc.weights, active);
    if (!W.ok) { res.status = "weights"; res.reasons.push(W.total === 0 && !W.errors.length ? "Every weight is zero, so there is nothing to compare." : "Some weights are missing or not valid numbers."); res.weightErrors = W.errors; return res; }
    var shares = normalise(W.w); res.shares = shares; res.raw = W.w;
    a.options.forEach(function (o) {
      var vals = {}, lo = {}, hi = {}, unknown = [], na = [];
      active.forEach(function (k) { var r = cellRange(cmp, o, k); if (r.na) { na.push(k); return; } if (r.unknown) unknown.push({ k: k, why: r.why }); lo[k] = r.low; hi[k] = r.high; if (!r.unknown && r.point) vals[k] = r.low; });
      res.rows.push({ id: o.id, label: o.label, eligible: elig.indexOf(o.id) >= 0, unknown: unknown, na: na, low: total(lo, shares), high: total(hi, shares), total: unknown.length || na.length ? null : (Object.keys(vals).length === Object.keys(lo).length ? total(vals, shares) : null), lo: lo, hi: hi, vals: vals });
    });
    // an inapplicable criterion must be handled the same way for every option
    var naAny = res.rows.some(function (r) { return r.na.length; });
    var ranked = res.rows.filter(function (r) { return r.eligible; });
    res.complete = ranked.length >= 2 && ranked.every(function (r) { return r.total !== null; }) && !naAny;
    if (ranked.length < 2) { res.status = "fewer-than-two"; res.reasons.push("Fewer than two options pass the conditions that cannot be traded off, so no preference is shown."); return res; }
    if (naAny) { res.status = "qualitative"; res.reasons.push("A criterion does not apply to one option. Agree a common reading, or set it aside for every option with a reason."); return res; }
    if (!res.complete) {
      var anyUnknown = ranked.some(function (r) { return r.unknown.length; });
      res.overlap = overlapping(ranked);
      if (anyUnknown) { res.status = "more-evidence"; res.reasons.push("Some weighted cells are unknown. The low and high totals show every value each could take."); return res; }
      // every cell is known, some as ranges: the order is shown only where the ranges do not overlap
      res.status = "ranges"; res.reasons.push("Some values are ranges. The low and high totals use the lowest and highest values of every cell; they are not confidence intervals.");
      if (!res.overlap.length) { res.ranked = true; res.bounded = true; res.order = ranked.slice().sort(function (x, y) { return y.low - x.low; }).map(function (r) { return r.id; }); res.tie = false; res.exactTie = false; }
      return res;
    }
    res.ranked = true;
    var order = ranked.slice().sort(function (x, y) { return y.total - x.total; });
    res.order = order.map(function (r) { return r.id; });
    res.tie = Math.round(order[0].total) === Math.round(order[1].total);
    res.exactTie = order[0].total === order[1].total;
    var anyRange = ranked.some(function (r) { return r.low !== r.high; });
    res.overlap = anyRange ? overlapping(ranked) : [];
    return res;
  }
  function overlapping(rows) { var out = []; for (var i = 0; i < rows.length; i++) for (var j = i + 1; j < rows.length; j++) { var a = rows[i], b = rows[j]; if (a.low <= b.high && b.low <= a.high) out.push([a.id, b.id]); } return out; }
  // one-at-a-time: each positive raw weight x0.8 and x1.2, all renormalised; and leaving one out when another remains
  function sensitivity(rows, raw) {
    var keys = Object.keys(raw).filter(function (k) { return raw[k] > 0; }), base = order(rows, raw), tests = [];
    keys.forEach(function (k) {
      [0.8, 1.2].forEach(function (f) { var w = Object.assign({}, raw); w[k] = raw[k] * f; var o = order(rows, w); tests.push({ kind: "scale", k: k, factor: f, order: o, changed: o[0] !== base[0] }); });
      if (keys.length > 1) { var w2 = Object.assign({}, raw); delete w2[k]; var o2 = order(rows, w2); tests.push({ kind: "leave-out", k: k, order: o2, changed: o2[0] !== base[0] }); }
    });
    return { base: base, tests: tests, stable: tests.every(function (t) { return !t.changed; }) };
  }
  function order(rows, raw) { var s = normalise(raw); return rows.map(function (r) { return { id: r.id, t: total(r.vals, s) }; }).sort(function (a, b) { return b.t - a.t; }).map(function (x) { return x.id; }); }
  // the raw weight of criterion k at which two options tie, other raw weights held: r*(dk) + sum(wj*dj) = 0
  function switchPoint(vA, vB, raw, k, range) {
    var dk = vA[k] - vB[k], rest = 0;
    for (var j in raw) if (j !== k) rest += raw[j] * (vA[j] - vB[j]);
    if (!num(dk) || !num(rest)) return { kind: "unknown" };
    if (dk === 0) return { kind: rest === 0 ? "tied-everywhere" : "no-crossing" };
    var r = -rest / dk;
    if (!num(r) || r < 0) return { kind: "no-crossing" };
    var others = 0; for (var o in raw) if (o !== k) others += raw[o];
    if (r + others <= 0) return { kind: "no-crossing" };
    if (range && ((num(range.min) && r < range.min) || (num(range.max) && r > range.max))) return { kind: "outside-range", r: r };
    return { kind: "crossing", r: r, share: r / (r + others) };
  }
  // for three options: does the top choice change as one weight moves across a range? (sampled at the switch points)
  function topChanges(rows, raw, k, range) {
    var pts = [], base = order(rows, raw)[0], ch = [];
    for (var i = 0; i < rows.length; i++) for (var j = i + 1; j < rows.length; j++) { var s = switchPoint(rows[i].vals, rows[j].vals, raw, k, range); if (s.kind === "crossing") pts.push(s.r); }
    pts.forEach(function (r) { [r * 0.999, r * 1.001].forEach(function (x) { var w = Object.assign({}, raw); w[k] = x; var t = order(rows, w)[0]; if (t !== base) ch.push({ r: r, top: t }); }); });
    return { base: base, points: pts.sort(function (a, b) { return a - b; }), changes: ch };
  }
  // the reading of a comparison, in words; never "best", never universal
  function reading(res, sens) {
    if (!res.ranked) return res.status === "ranges" && res.overlap && res.overlap.length ? "Evidence ranges overlap" : "More evidence needed";
    if (res.overlap && res.overlap.length) return "Evidence ranges overlap";
    if (sens && !sens.stable) return "Order changes with priorities";
    if (res.tie) return "More evidence needed";
    return "Preferred under these assumptions";
  }

  // ---------- D: warning to action ----------
  // the earliest stage along the chain that is not arranged (planning) or not observed (event); later success never
  // certifies an earlier stage. A "not applicable" needs its reason.
  function chain(w) {
    var event = w.mode === "event", first = null, gaps = [], unverified = [];
    STAGES.forEach(function (k) {
      var s = w.stages[k] || {}, st = event ? s.event : s.plan, ok = event ? st === "observed" : st === "arranged";
      var na = !event && st === "na" && str(s.na) !== "";
      if (!ok && !na) { gaps.push({ k: k, state: st || "unanswered" }); if (!first) first = k; }
      if (!event && st === "arranged" && !str(s.tested)) unverified.push(k);
    });
    return { first: first, gaps: gaps, untested: unverified, mode: w.mode };
  }
  // ISO date-time with an explicit offset (Z or +hh:mm); anything else is refused
  function instant(s) { var m = /^(\d{4})-(\d{2})-(\d{2})T(\d{2}):(\d{2})(?::(\d{2}))?(Z|[+-]\d{2}:\d{2})$/.exec(String(s || "").trim()); if (!m) return null; var t = Date.parse(m[0]); return isFinite(t) ? t : null; }
  function margin(received, required, prepMinutes) {
    var r = instant(received), q = instant(required), p = parseNum(prepMinutes);
    if (r === null || q === null) return { state: "unknown", why: "A time is missing or has no time zone." };
    if (p === null || isNaN(p) || p < 0) return { state: "unknown", why: "The preparation time is missing." };
    var available = (q - r) / 60000;
    if (available < 0) return { state: "inconsistent", why: "The action is required before the warning was received.", available: available };
    var m = available - p;
    return { state: m < 0 ? "shortfall" : "enough", available: available, margin: m };
  }
  // reach with one denominator and one cohort: channels are listed, never added up; "any channel" is entered once
  function reach(r) {
    if (!r) return { state: "none" };
    var d = parseNum(r.denominator), out = { flags: [], channels: [] }, th = parseNum(r.threshold);
    if (d === null) return { state: "no-denominator", flags: ["No denominator is defined, so no rate is shown."], channels: [] };
    if (isNaN(d) || d <= 0) return { state: "bad-denominator", flags: ["The denominator is not a positive number."], channels: [] };
    (r.channels || []).forEach(function (c) {
      var n = parseNum(c.reached), cd = parseNum(c.denominator);
      if (cd !== null && cd !== d) { out.channels.push({ id: c.id, label: c.label, state: "different-denominator" }); return; }
      if (n === null) { out.channels.push({ id: c.id, label: c.label, state: "unknown" }); return; }
      if (isNaN(n) || n < 0 || n > d) { out.channels.push({ id: c.id, label: c.label, state: "impossible" }); out.flags.push("A channel reached more people than the denominator, or a count is not valid."); return; }
      out.channels.push({ id: c.id, label: c.label, state: num(th) && n > 0 && n < th ? "small" : "ok", rate: n / d });
    });
    var any = parseNum(r.any);
    if (any === null) out.any = { state: "unknown" };
    else if (isNaN(any) || any < 0 || any > d) { out.any = { state: "impossible" }; out.flags.push("People reached by any channel cannot exceed the denominator."); }
    else { var maxC = Math.max.apply(null, out.channels.filter(function (c) { return num(c.rate); }).map(function (c) { return c.rate * d; }).concat([0]));
      if (any < maxC) { out.any = { state: "impossible" }; out.flags.push("People reached by any channel cannot be fewer than those reached by one channel."); }
      else out.any = { state: num(th) && any > 0 && any < th ? "small" : "ok", rate: any / d, missed: d - any }; }
    out.state = "ok"; return out;
  }

  // ---------- E: indicators ----------
  // supported calculations: a proportion, a difference of two proportions in percentage points, a duration change
  function proportion(numerator, denominator) {
    var n = parseNum(numerator), d = parseNum(denominator);
    if (n === null || d === null) return { state: "missing" };
    if (isNaN(n) || isNaN(d)) return { state: "invalid" };
    if (d === 0) return { state: "undefined", why: "The denominator is zero." };
    if (d < 0 || n < 0) return { state: "invalid" };
    if (n > d) return { state: "impossible", why: "The numerator is larger than the denominator." };
    return { state: "ok", value: n / d };
  }
  function gapPoints(a, b) { if (a.state !== "ok" || b.state !== "ok") return { state: "missing" }; return { state: "ok", value: (a.value - b.value) * 100, unit: "percentage points" }; }
  function durationChange(before, after, unitA, unitB) {
    var x = parseNum(before), y = parseNum(after);
    if (x === null || y === null) return { state: "missing" };
    if (isNaN(x) || isNaN(y)) return { state: "invalid" };
    if (unitA !== unitB) return { state: "incompatible", why: "The two periods are in different units." };
    return { state: "ok", value: y - x, unit: unitA };
  }
  function compute(def, inputs) {
    if (!def || !def.calc) return { state: "qualitative" };
    if (def.calc === "proportion") return proportion(inputs.numerator, inputs.denominator);
    if (def.calc === "gap") return gapPoints(proportion(inputs.n1, inputs.d1), proportion(inputs.n2, inputs.d2));
    if (def.calc === "change") return durationChange(inputs.before, inputs.after, inputs.unitBefore, inputs.unitAfter);
    return { state: "qualitative" };
  }
  // the suggested minimal set: one intended result, one distribution measure, one unintended effect
  function suggest(lib, sector) {
    var fit = lib.filter(function (d) { return !sector || d.sectors.indexOf(sector) >= 0 || d.sectors.indexOf("all") >= 0; });
    var by = function (role) { return fit.filter(function (d) { return d.role === role; })[0]; };
    return [by("result"), by("distribution"), by("unintended")].filter(Boolean).map(function (d) { return d.id; });
  }
  function search(lib, q, f) {
    var words = String(q || "").toLowerCase().split(/\s+/).filter(Boolean);
    return lib.filter(function (d) {
      if (f.domain && d.domain !== f.domain) return false;
      if (f.sector && d.sectors.indexOf(f.sector) < 0 && d.sectors.indexOf("all") < 0) return false;
      if (f.level && d.level !== f.level) return false;
      if (f.burden && d.burden !== f.burden) return false;
      if (f.source && d.sourceKind !== f.source) return false;
      var hay = (d.name + " " + d.definition + " " + (d.aliases || []).join(" ")).toLowerCase();
      return words.every(function (w) { return hay.indexOf(w) >= 0; });
    });
  }

  // ---------- the note ----------
  // the inputs a reviewed conclusion depends on; a change to any of them makes the conclusion stale
  function noteInputs(a) { return { decision: a.decision, options: a.options, compare: a.compare.criteria, anchors: a.compare.anchors, scenarios: a.compare.scenarios, changes: a.changes, warning: a.warning.stages, indicators: a.indicators.selected }; }
  function compareInputs(a) { return { options: a.options, criteria: a.compare.criteria, anchors: a.compare.anchors, scenarios: a.compare.scenarios, objective: a.compare.objective, confirmed: a.compare.confirmed }; }
  function stale(reviewed, current) { return !!(reviewed && reviewed.rev && reviewed.rev !== rev(current)); }
  // the note as structured sections: only what the user entered, with each gap named. A blank assessment has no note.
  function note(a, defs) {
    if (!started(a)) return { blank: true };
    var gaps = [], s = {};
    var need = function (v, label) { if (!str(v)) gaps.push(label); return str(v); };
    s.decision = need(a.decision, "the decision to be made");
    s.recommendation = str(a.note.recommendation);
    s.scope = { sector: a.sector, setting: a.setting, horizon: need(a.horizon, "the time horizon"), current: need(a.current, "current practice"), keep: a.keep };
    s.changes = { accepted: confirmed(a), open: a.changes.filter(function (c) { return c.status === "proposed" || c.status === "unresolved"; }), declined: a.changes.filter(function (c) { return c.status === "declined"; }), missing: str(a.missing) };
    if (!str(a.missing)) gaps.push("whose experience is missing");
    var gi = genderItems(a, defs && defs.domainIds);
    s.questions = gi.questions; s.reviews = gi.reviews;
    s.options = a.options.map(function (o) { return { id: o.id, label: o.label, current: o.current }; });
    s.selected = a.note.selected; s.reason = str(a.note.reason); s.dissent = str(a.note.dissent);
    if (a.options.length && !s.selected) gaps.push("the option the team selects");
    s.compareStale = stale(a.compare.reviewed, compareInputs(a));
    var ch = chain(a.warning); s.warning = str(a.warning.action) ? { first: ch.first, gaps: ch.gaps.length, trigger: str(a.warning.trigger), source: str(a.warning.source) } : null;
    s.costs = a.options.map(function (o) { return { id: o.id, capex: o.costs.capex || null, opex: o.costs.opex || null }; });
    s.indicators = a.indicators.selected.map(function (id) { return { id: id, plan: a.indicators.plan[id] || null }; });
    if (!s.indicators.length) gaps.push("what will be measured");
    s.next = { action: need(a.note.next, "the next action"), role: str(a.note.nextRole), date: a.note.nextDate, institution: str(a.note.institution) };
    s.stale = stale(a.note.reviewed, noteInputs(a));
    s.gaps = gaps; s.method = METHOD.version;
    return s;
  }
  // write chosen actions to the plan: only what is not already there; the caller shows this diff before writing
  function planDiff(plan, leverIds) {
    var have = plan && Array.isArray(plan.levers) ? plan.levers : [];
    var add = [], already = [];
    leverIds.forEach(function (id) { if (!PLAN_ID.test(String(id))) return; if (have.indexOf(id) >= 0) already.push(id); else if (add.indexOf(id) < 0) add.push(id); });
    return { add: add, already: already };
  }

  // ---------- the funding case review (Phase 5.3): "What will this money change?" ----------
  // One optional part of the same assessment (a.review), never a separate store. Nothing in it is a score: each function
  // returns what the user's own records support, what is missing and why a figure is withheld. Shapes are cleaned from a
  // table so every writer (any page of the assessment) keeps the review intact.
  var RSTATES = ["unanswered", "unknown", "assumed", "reported", "supported", "conflicting", "na"];
  var RKINDS = ["service", "grant", "enterprise", "exploring"];
  var CONTROL = ["", "asserted", "evidenced", "tested", "failed", "unknown", "proposed"];
  var ACT_STATUS = ["proposed", "agreed", "financed", "implemented", "tested", "shown"];
  var ALLOC = ["", "direct", "shared", "unrelated", "unresolved"];
  var VIEWS = ["budget", "financing", "actual"];
  var YNU = ["", "yes", "no", "uncertain", "na"];
  var s_ = "s", t_ = "t", b_ = "b", d_ = "d";
  var ST = { answer: t_, state: RSTATES, reason: s_ };
  var SHAPE = {
    v: "n", kind: [""].concat(RKINDS), target: ["", "action", "option", "unlinked"], option: "id", proposal: t_, decision: t_,
    q: { protect: ST, trace: ST, after: ST },
    chain: { condition: ST, disruption: ST, people: ST, action: ST, change: ST, evidence: ST },
    dims: { what: { answer: t_, follow: t_, state: RSTATES }, who: { answer: t_, follow: t_, excluded: t_, effort: t_, changed: t_, state: RSTATES },
      much: { reach: s_, depth: s_, duration: s_, denominator: s_, unit: s_, baseline: s_, window: s_, method: s_, state: RSTATES },
      adds: { answer: t_, without: t_, funded: t_, nonfin: t_, alternatives: t_, state: RSTATES },
      undermine: { answer: t_, owner: s_, mitigation: t_, date: d_, revisit: s_, state: RSTATES } },
    synth: t_,
    risk: { quick: { keep: ST, disrupt: ST, exists: ST, wrong: ST },
      boundary: { activity: s_, people: s_, operator: s_, scale: s_, season: s_, window: s_, project: s_, financing: s_, life: s_ },
      hazard: { kind: ["", "acute", "persistent", "nights", "seasonal"], metric: s_, unit: s_, period: s_, reference: s_, basis: ["", "observed", "projected", "qualitative"], scenario: s_, horizon: s_, geography: s_,
        level: ["", "regional", "city", "station", "indoor", "personal"], source: s_, resolution: s_, limits: t_ },
      sites: { mode: ["", "single", "group", "network"], selection: t_, assessed: s_, unassessed: s_, shared: t_, escalation: t_, outlier: t_ }, priority: "id" },
    pathways: { list: 12, item: { option: "id", condition: s_, func: s_, exposed: ["", "premises", "operations", "workforce", "users", "upstream", "downstream", "shared"], dependency: s_, disruption: s_, consequence: s_, who: s_,
      implication: ["", "service", "cost", "revenue", "livelihood", "damage", "unverified"], evidence: s_, state: RSTATES, control: s_, controlState: CONTROL, tested: d_, sameInput: b_, activate: s_,
      without: t_, today: t_, after: t_, serious: b_, excluded: b_, critical: b_, monitorBasis: s_, monitorRole: s_, monitorDate: d_, judgement: s_, judgementReason: t_ } },
    claims: { list: 12, item: { path: ["plan", "after"], kind: ["", "enabling", "own", "both"], indicator: s_, tags: s_, scope: s_, group: s_, period: s_, scale: s_, target: s_, projected: s_, assumptions: t_, made: d_,
      observed: s_, method: s_, comparator: s_, limits: t_, source: s_, reporter: ["", "management", "local", "independent", "own"], reviewer: s_, revisit: s_,
      bValue: s_, bUnit: s_, bMeasure: s_, bPlace: s_, bSeason: s_, bHours: s_, bGroup: s_, oValue: s_, oUnit: s_, oMeasure: s_, oPlace: s_, oSeason: s_, oHours: s_, oGroup: s_,
      provided: s_, could: s_, used: s_, changed: s_, lasted: s_, weak: s_, control: ["", "direct", "negotiated", "partnership", "none"], request: s_, confirmed: s_,
      next: ["", "monitor", "design", "access", "evidence", "funding", "pause"] } },
    costs: { list: 60, item: { view: VIEWS, desc: s_, amount: s_, currency: s_, year: s_, recur: ["one-off", "recurrent"], payer: s_, category: s_, alloc: ALLOC, share: s_, reason: s_, ref: s_, confidence: s_, note: s_, parent: "id", restUnrelated: b_ } },
    turnover: { line: s_, period: s_, answer: t_, state: RSTATES },
    after: { ends: s_, obligations: t_, successor: s_, status: ["", "none", "named", "accepted", "resourced"], doc: s_ },
    budget: { approver: s_, runs: s_, bears: s_, controls: s_, decision: t_, next: s_, standard: ["", "yes", "no", "unknown"], authority: s_, scope: s_, date: s_, source: s_, missing: t_,
      reason: ["", "operating", "continuity", "limit", "public", "unclear"], reason2: ["", "operating", "continuity", "limit", "public"], operating: t_, continuity: t_, limit: t_, scheduled: b_,
      timing: { choice: ["", "now", "next", "defer"], first: s_, before: t_, close: s_, temp: t_, bears: s_, ordinary: t_, persistent: t_, severe: t_, only: s_, nextDate: d_, revisit: t_ },
      f: { routine: { a: YNU, why: s_ }, futures: { a: YNU, why: s_ }, upfront: { a: YNU, why: s_ }, control: { a: YNU, why: s_ }, repeat: { a: YNU, why: s_ } } },
    harms: { list: 20, item: { kind: ["", "peak", "refrigerant", "water", "maintenance", "displacement", "access", "afford", "exclusion", "compound", "other"], source: ["", "intervention", "provider"], other: s_, group: s_, consequence: t_, evidence: s_,
      mitigation: t_, role: s_, resources: s_, deadline: d_, residual: t_, check: s_, state: RSTATES } },
    stage: { at: ["", "first", "before", "decision", "delivery", "end"], needed: t_, requester: s_, outcome: ["", "evidence", "revise", "forward", "aside"], rationale: t_, keeper: s_, obligations: t_, stops: t_, reporter: s_, nextCheck: d_, successor: ["", "named", "accepted", "resourced"] },
    actions: { list: 30, item: { pathways: s_, change: t_, group: s_, role: s_, authority: s_, payer: s_, cost: "id", gap: s_, due: s_, proof: s_, indicator: s_, verifier: s_, next: d_, contingency: s_, remaining: t_,
      status: ACT_STATUS, mark: ["", "clarify", "follow", "monitor"], agreed: s_, superseded: b_ } },
    events: { list: 20, item: { kind: ["drill", "event"], date: d_, failed: t_, duration: s_, missed: s_, fallback: s_, corrective: t_, retest: d_ } },
    agree: { list: 12, item: { asset: s_, controller: s_, beneficiary: s_, bearer: s_, residual: s_, authority: s_, contribution: s_, status: ["", "unknown", "requested", "discussed", "confirmed", "declined"], after: s_, next: s_, missing: s_, shift: t_ } },
    funding: { copied: d_, origin: s_, rev: s_, items: { list: 10, item: { ref: s_, title: s_, status: s_ } } },
    reviewed: { rev: s_, on: d_ }
  };
  function cleanBy(x, shape) {
    var out = {};
    Object.keys(shape).forEach(function (k) {
      var sp = shape[k], v = obj(x) ? x[k] : undefined;
      if (sp === s_) out[k] = str(v, LIMIT.short);
      else if (sp === t_) out[k] = str(v);
      else if (sp === b_) out[k] = v === true;
      else if (sp === d_) out[k] = DATE.test(String(v || "")) ? v : "";
      else if (sp === "id") out[k] = ID.test(String(v || "")) ? v : "";
      else if (sp === "n") out[k] = 1;
      else if (Array.isArray(sp)) out[k] = pick(v, sp, sp[0]);
      else if (sp.list) out[k] = cleanList(v, sp.list, function (it) { if (!obj(it) || !ID.test(String(it.id || ""))) return null; var c = cleanBy(it, sp.item); c.id = it.id; return c; });
      else out[k] = cleanBy(v, sp);
    });
    return out;
  }
  function blankReview() { return cleanBy({}, SHAPE); }
  function cleanReview(r) { return obj(r) ? cleanBy(r, SHAPE) : null; }
  var known = function (st) { return st && st !== "unanswered" && st !== "unknown"; };
  function reviewStarted(r) {
    if (!obj(r)) return false;
    var any = function (o) { return Object.keys(o).some(function (k) { var v = o[k]; return typeof v === "string" ? v !== "" && !/^(unanswered|one-off|budget|drill|proposed|plan)$/.test(v) && k !== "v" : v === true ? true : Array.isArray(v) ? v.length > 0 : obj(v) ? any(v) : false; }); };
    return any(r);
  }

  // the three opening questions: the next step for each, from the answer the user gave (never a verdict)
  function quickNext(r) {
    var q = r.q, out = [];
    out.push(!str(q.protect.answer) ? { k: "protect", next: "Name the protection people could use that would otherwise be missing." } :
      !known(q.protect.state) ? { k: "protect", next: "Say how the team knows this protection would otherwise be missing, then check it locally." } : { k: "protect", next: "Trace it through the heat case below: condition, disruption, people, action, change." });
    out.push(!str(q.trace.answer) ? { k: "trace", next: "List the cost lines and say which can be traced to this protection." } : { k: "trace", next: "Record each cost line with its allocation reason and a reference, so the share can be shown." });
    out.push(!str(q.after.answer) ? { k: "after", next: "Name who keeps it working after the first funding ends, and from which budget." } :
      r.after.status === "resourced" ? { k: "after", next: "Keep the document that confirms the successor budget with the note." } : { k: "after", next: "A named successor is not yet an accepted, resourced one: record which document would confirm it." });
    return out;
  }
  // the heat case as a chain: each link shown with its state; a missing link is named, never filled
  var CHAIN = ["condition", "disruption", "people", "action", "change", "evidence"];
  function chainLinks(r) { return CHAIN.map(function (k) { var c = r.chain[k]; return { k: k, text: str(c.answer), state: str(c.answer) ? c.state : "unanswered", missing: !str(c.answer) }; }); }
  // the synthesis: only clauses whose answer is entered; each carries its state so a reader sees assumption from evidence
  function synthesis(r) {
    var d = r.dims, cl = [], verify = [];
    if (str(d.what.answer)) cl.push({ k: "change", text: d.what.answer, state: d.what.state });
    if (str(d.who.answer)) cl.push({ k: "group", text: d.who.answer, state: d.who.state });
    var period = str(d.much.duration) || str(d.much.window); if (period) cl.push({ k: "period", text: period, state: d.much.state });
    if (str(d.adds.answer)) cl.push({ k: "adds", text: d.adds.answer, state: d.adds.state });
    ["what", "who", "much", "adds", "undermine"].forEach(function (k) { var s = d[k].state; if (s === "unknown" || s === "assumed" || s === "reported" || s === "conflicting") verify.push({ k: k, state: s }); });
    chainLinks(r).forEach(function (l) { if (!l.missing && l.state !== "supported" && l.state !== "na") verify.push({ k: "chain-" + l.k, state: l.state }); });
    if (str(d.undermine.answer)) verify.push({ k: "undermine", state: d.undermine.state, text: d.undermine.answer });
    return { clauses: cl, verify: verify, edited: str(r.synth) };
  }

  // ---------- will it keep working through the heat? ----------
  var UNTESTED = ["", "asserted", "unknown", "proposed", "failed"];
  function routeRisk(p, hz) {
    var triggers = [], questions = [];
    if (p.serious) triggers.push("A serious interruption to an essential service is plausible.");
    if (p.excluded) triggers.push("Material harm could fall on a group that is already excluded.");
    if (p.critical && UNTESTED.indexOf(p.controlState) >= 0) triggers.push(p.controlState === "failed" ? "A critical dependency has a fallback that failed." : "A critical dependency has no fallback tested under comparable conditions.");
    if (p.sameInput) triggers.push("The fallback depends on the same supply that fails.");
    if (p.state === "conflicting") triggers.push("The evidence for this pathway conflicts.");
    if (!p.exposed) questions.push("What is exposed: premises, operations, workforce, users, inputs, access or shared infrastructure?");
    if (!str(p.func)) questions.push("Which function has to keep working?");
    if (!str(p.evidence) || p.state === "unanswered" || p.state === "unknown") questions.push("What evidence shows this pathway, and from where?");
    if (str(p.control) && p.controlState !== "tested" && p.controlState !== "evidenced") questions.push("When was the existing protection last shown to work, and who can activate it?");
    if (hz && hz.level === "regional") questions.push("Only a regional indicator is recorded: it cannot establish conditions at the site, indoors or for the people served.");
    var route = triggers.length ? "depth" : questions.length ? "verify" : (str(p.monitorBasis) && str(p.monitorRole) && p.monitorDate ? "monitor" : "open");
    return { route: route, triggers: triggers, questions: questions, judgement: str(p.judgement) ? { text: p.judgement, reason: str(p.judgementReason) } : null };
  }
  // the ordered steps of one pathway; a step not entered is shown as a missing link
  var PSTEPS = ["condition", "func", "disruption", "consequence", "who", "implication"];
  function pathwaySteps(p) { return PSTEPS.map(function (k) { return { k: k, text: str(p[k]), missing: !str(p[k]) }; }); }
  // three risk states, each shown alone; an untested or proposed protection is never counted as working
  function riskStates(p) {
    return { without: str(p.without), today: str(p.today), after: str(p.after),
      afterNote: str(p.after) && p.controlState !== "tested" ? "Assumes protection that is not yet tested under comparable conditions." : "" };
  }
  function boundaryFlags(r) {
    var b = r.risk.boundary, h = r.risk.hazard, f = [], life = parseNum(b.life), fin = parseNum(b.financing), proj = parseNum(b.project);
    var span = num(fin) ? fin : num(proj) ? proj : null;
    if (num(life) && num(span) && life > span && h.basis !== "projected") f.push("A long-lived asset is assessed for current conditions only: its useful life runs past the funding period, so later conditions are not covered.");
    if (num(life) && num(span) && life > span) f.push("The funding ends before the asset's useful life: who keeps it working afterwards stays an open question until a successor and budget are documented.");
    if (h.level === "regional") f.push("Only regional heat evidence is recorded; no indoor temperature, local loss or low-risk label follows from it.");
    var s = r.risk.sites;
    if (s.mode === "network" || s.mode === "group") { if (str(s.unassessed)) f.push("Findings cover the assessed sites only; " + s.unassessed + " are not assessed."); else f.push("Say which sites were not assessed: a sample does not establish coverage for every site."); }
    if (str(s.outlier)) f.push("A high-consequence exception stays visible: " + s.outlier);
    return f;
  }
  function riskQuick(r) { var q = r.risk.quick, out = []; [["keep", "Name what has to keep working, for whom and when."], ["disrupt", "Name what heat could disrupt directly, and which outside service could fail at the same time."], ["exists", "Say what protection exists and when it was last shown to work."], ["wrong", "Name what could still go wrong and who can resolve the main uncertainty."]].forEach(function (x) { if (!str(q[x[0]].answer)) out.push({ k: x[0], next: x[1] }); else if (!known(q[x[0]].state)) out.push({ k: x[0], next: "Check locally: this answer is not yet supported." }); }); return out; }

  // ---------- check the impact claim ----------
  // like with like: a change is computed only when both values are numbers in the same unit, measure, place, season,
  // hours and group. Anything else is shown side by side with the mismatch named.
  var LIKE = [["Unit", "Unit"], ["Measure", "what was measured"], ["Place", "where it was measured"], ["Season", "season"], ["Hours", "hours"], ["Group", "group"]];
  function claimChange(c) {
    var b = parseNum(c.bValue), o = parseNum(c.oValue), why = [];
    if (b === null || o === null) return { state: "missing", why: ["A baseline and an observed value are both needed."] };
    if (isNaN(b) || isNaN(o)) return { state: "invalid", why: ["A value is not a number."] };
    LIKE.forEach(function (x) { var p = str(c["b" + x[0]]).toLowerCase(), q = str(c["o" + x[0]]).toLowerCase(); if (!p || !q) why.push("The " + x[1] + " is not recorded for both."); else if (p !== q) why.push("The " + x[1] + " differs: " + c["b" + x[0]] + " and " + c["o" + x[0]] + "."); });
    if (why.length) return { state: "not-comparable", why: why };
    return { state: "ok", value: o - b, unit: c.bUnit };
  }
  // the chain from what was provided to how long it lasted; an output alone never stands for an outcome
  var CLAIMLINKS = ["provided", "could", "used", "changed", "lasted"];
  function claimRead(c) {
    var have = CLAIMLINKS.filter(function (k) { return str(c[k]); }), weak = str(c.weak).toLowerCase();
    var outputOnly = have.length > 0 && !str(c.changed);
    return { have: have, missing: CLAIMLINKS.filter(function (k) { return !str(c[k]); }), outputOnly: outputOnly, observed: str(c.observed) !== "", expected: str(c.target) || str(c.projected), change: claimChange(c), weak: weak };
  }

  // ---------- which costs can we trace to heat protection? ----------
  // one view (budget, financing or actual) and one kind (one-off or recurrent) at a time; never added across them.
  // Amounts are handled in hundredths so the sums are exact. Returns the figures, or withheld with every reason.
  function cents(v) { var n = parseNum(v); if (n === null) return null; if (isNaN(n)) return NaN; if (Math.abs(n * 100 - Math.round(n * 100)) > 1e-6) return NaN; return Math.round(n * 100); }
  function traceCosts(lines, view, recur) {
    var L = (lines || []).filter(function (l) { return l.view === (view || "budget") && (l.recur || "one-off") === (recur || "one-off"); });
    var out = { view: view || "budget", recur: recur || "one-off", lines: L.length, reasons: [], total: null, documented: null, unresolved: null, unrelated: null, assumed: 0, share: null, currency: "", year: "" };
    if (!L.length) { out.state = "empty"; return out; }
    var ids = L.map(function (l) { return l.id; }), curs = {}, yrs = {}, tot = 0, doc = 0, unres = 0, unrel = 0, assumed = 0, bad = false;
    L.forEach(function (l) {
      var a = cents(l.amount), name = str(l.desc) || l.id;
      if (a === null) { out.reasons.push("No amount for " + name + ": a missing amount is never read as zero."); bad = true; return; }
      if (isNaN(a)) { out.reasons.push("The amount for " + name + " is not a number with at most two decimal places."); bad = true; return; }
      if (a < 0) { out.reasons.push(name + " is a negative correction or refund: reconcile it with the line it corrects before calculating."); bad = true; return; }
      curs[str(l.currency).toUpperCase()] = 1; yrs[str(l.year)] = 1;
      if (l.parent && ids.indexOf(l.parent) >= 0) { out.reasons.push(name + " is part of another line in this view; count the parent or its parts, not both."); bad = true; return; }
      var evid = str(l.reason) && str(l.ref);
      tot += a;
      if (l.alloc === "direct") { if (evid) doc += a; else { unres += a; assumed += a; } }
      else if (l.alloc === "shared") {
        var sh = parseNum(l.share);
        if (sh === null && evid) { out.reasons.push("The documented share for " + name + " is missing."); bad = true; return; }
        if (sh !== null && (isNaN(sh) || sh < 0 || sh > 100)) { out.reasons.push("The share for " + name + " is not between 0 and 100."); bad = true; return; }
        if (evid && sh !== null) { var part = Math.round(a * sh / 100); doc += part; if (l.restUnrelated) unrel += a - part; else unres += a - part; }
        else { unres += a; if (sh !== null) assumed += a; }
      }
      else if (l.alloc === "unrelated") { if (str(l.reason)) unrel += a; else unres += a; }
      else unres += a;
    });
    var cs = Object.keys(curs), ys = Object.keys(yrs);
    if (cs.length > 1 || (cs.length === 1 && cs[0] === "")) { out.reasons.push(cs.length > 1 ? "The lines are in different currencies (" + cs.filter(Boolean).join(", ") + "); nothing is converted." : "No currency is recorded."); bad = true; }
    if (ys.length > 1) { out.reasons.push("The lines use different price years or periods; nothing is adjusted between them."); bad = true; }
    out.currency = cs.length === 1 ? cs[0] : ""; out.year = ys.length === 1 ? ys[0] : "";
    if (bad) { out.state = "withheld"; return out; }
    out.total = tot / 100; out.documented = doc / 100; out.unresolved = unres / 100; out.unrelated = unrel / 100; out.assumed = assumed / 100;
    if (tot === 0) { out.state = "withheld"; out.reasons.push("The entered total is zero, so no share can be shown."); return out; }
    out.share = Math.round(doc * 1000 / tot) / 10; out.state = "ok"; return out;
  }
  // a cost line named by several actions or pathways is still one line: the sum over linked lines counts each once
  function linkedCost(actions, costs) {
    var seen = {}, sum = 0, curs = {}, missing = [];
    (actions || []).forEach(function (a) { if (a.cost && !seen[a.cost]) { seen[a.cost] = 1; var c = (costs || []).filter(function (x) { return x.id === a.cost; })[0]; if (!c) { missing.push(a.cost); return; } var v = cents(c.amount); if (v === null || isNaN(v)) missing.push(a.cost); else { sum += v; curs[str(c.currency).toUpperCase()] = 1; } } });
    var cs = Object.keys(curs);
    return { lines: Object.keys(seen).length, total: cs.length === 1 && !missing.length ? sum / 100 : null, currency: cs.length === 1 ? cs[0] : "", missing: missing, mixed: cs.length > 1 };
  }

  // ---------- prepare for the budget meeting ----------
  // up to two discussions to start with, each with its reason and the condition still missing; never a score
  function fundingTalks(r) {
    var b = r.budget, f = b.f, out = [], open = [];
    var add = function (k, who, reason, missing) { out.push({ k: k, who: who, reason: reason, missing: missing }); };
    if (f.routine.a === "yes") add("routine", "the service or operating budget holder", "It offers routine benefit, even in a season without a severe heatwave.", str(b.operating) ? "" : "Comparable running costs and who receives the benefit.");
    if (b.scheduled && f.control.a === "yes") add("scheduled", "the capital planning or procurement lead", "A scheduled replacement or refurbishment is within the owner's control.", "Whether specifications are still open, with the base repair kept apart from the added heat measure.");
    if (b.reason === "limit" || b.standard === "yes") add("limit", "the responsible risk or service owner", "A material risk could threaten an agreed limit or service obligation.", str(b.authority) && str(b.source) ? "Which reserve or contingency process actually exists." : "Who set the limit and the document that shows it.");
    if (f.control.a === "no" || (r.pathways || []).some(function (p) { return p.exposed === "shared" || p.exposed === "upstream"; })) add("shared", "the party that controls the dependency", "A dependency is controlled by another party.", "Who has authority to agree joint procurement, co-financing, a service agreement or supplier support.");
    var known2 = ["routine", "futures", "upfront", "control", "repeat"].filter(function (k) { return f[k].a === "yes" || f[k].a === "no" || f[k].a === "na"; });
    ["routine", "futures", "upfront", "control", "repeat"].forEach(function (k) { if (f[k].a === "" || f[k].a === "uncertain") open.push(k); if (f[k].a === "na" && !str(f[k].why)) open.push(k); });
    return { shown: out.slice(0, 2), more: out.slice(2), open: open, none: !out.length, next: !out.length ? (known2.length ? "No discussion follows from the answers yet: say who controls the asset and whether it gives routine benefit." : "Answer the five questions to narrow the conversation.") : "" };
  }
  function timingFlags(r) {
    var t = r.budget.timing, f = [];
    var close = str(t.close), next = str(r.budget.next);
    if (t.choice === "defer" && !str(t.temp)) f.push("Deferring with no interim protection recorded: say what protects people before the later option operates.");
    if (t.choice === "next" && close && next && close < next) f.push("The window to change specifications closes before the next budget decision: the sequencing issue and the interim risk stay open.");
    if (t.choice && !str(t.bears)) f.push("Name which groups bear the delay.");
    if (str(t.only)) f.push("The chosen option works in one condition only: " + t.only + ".");
    return f;
  }

  // ---------- harms, actions, agreement ----------
  function openHarms(r) { return (r.harms || []).filter(function (h) { return !str(h.mitigation) || str(h.residual) || h.state === "unknown" || h.state === "conflicting" || h.state === "unanswered"; }); }
  // an action's status is what its records support: dates and ticks alone never upgrade it
  var NEEDS = { agreed: function (a) { return str(a.agreed) ? "" : "Agreed needs who agreed, by role."; }, financed: function (a) { return str(a.payer) && a.cost ? "" : "Financed needs the payer and a linked cost line."; },
    implemented: function () { return ""; }, tested: function (a) { return str(a.proof) ? "" : "Tested needs a record of the test."; }, shown: function (a) { return str(a.proof) && str(a.indicator) ? "" : "Shown to work needs the proof and the indicator recorded."; } };
  function actionStatus(a) {
    var want = ACT_STATUS.indexOf(a.status), s = "proposed", notes = [];
    for (var i = 1; i <= want; i++) { var k = ACT_STATUS[i], why = NEEDS[k](a); if (why) { notes.push(why); break; } s = k; }
    return { status: s, entered: a.status, notes: notes };
  }
  function agenda(r) {
    var items = [];
    var dec = str(r.budget.decision) || str(r.decision); items.push({ k: "decision", text: dec || "", missing: !dec });
    var roles = {}; (r.agree || []).forEach(function (g) { [g.controller, g.beneficiary, g.bearer, g.authority].forEach(function (x) { if (str(x)) roles[x] = 1; }); }); [r.budget.approver, r.budget.runs, r.budget.controls].forEach(function (x) { if (str(x)) roles[x] = 1; });
    items.push({ k: "attend", list: Object.keys(roles) });
    var ev = []; (r.agree || []).forEach(function (g) { if (str(g.missing)) ev.push(g.missing); }); if (str(r.budget.missing)) ev.push(r.budget.missing);
    items.push({ k: "evidence", list: ev });
    items.push({ k: "obligation", text: str(r.after.obligations), missing: !str(r.after.obligations) });
    items.push({ k: "agree", list: (r.agree || []).filter(function (g) { return g.status !== "confirmed"; }).map(function (g) { return (g.asset || g.id) + ": " + (g.next || "next conversation not set"); }) });
    return items;
  }

  // ---------- the funding case for the note ----------
  function reviewInputs(a) { var r = a.review || blankReview(); return { option: r.option, selected: a.note && a.note.selected, costs: r.costs, pathways: r.pathways, chain: r.chain, dims: r.dims, claims: r.claims, after: r.after }; }
  function fundingCase(a) {
    var r = a.review; if (!r || !reviewStarted(r)) return { blank: true };
    var opt = (a.options || []).filter(function (o) { return o.id === r.option; })[0];
    var paths = (r.pathways || []).filter(function (p) { return !r.option || !p.option || p.option === r.option; });
    var routed = paths.map(function (p) { return { p: p, r: routeRisk(p, r.risk.hazard) }; });
    var pri = routed.filter(function (x) { return x.p.id === r.risk.priority; })[0] || routed.filter(function (x) { return x.r.route === "depth"; })[0] || routed.filter(function (x) { return x.r.route === "verify"; })[0] || null;
    var gates = opt ? Object.keys(opt.gates || {}).filter(function (g) { var s = opt.gates[g].status; return s === "unmet" || s === "unknown"; }) : [];
    var sel = a.note && a.note.selected;
    return {
      decision: str(r.budget.decision) || str(r.decision) || str(a.decision), kind: r.kind, target: r.target, option: opt ? (opt.label || opt.id) : "",
      selectionChanged: !!(r.option && sel && sel !== r.option),
      priority: pri ? { id: pri.p.id, steps: pathwaySteps(pri.p), route: pri.r, role: str(pri.p.activate) || str(pri.p.monitorRole), states: riskStates(pri.p) } : null,
      chain: chainLinks(r), synthesis: synthesis(r),
      costs: VIEWS.map(function (v) { return [traceCosts(r.costs, v, "one-off"), traceCosts(r.costs, v, "recurrent")]; }),
      after: r.after, stage: r.stage, harms: openHarms(r), gates: gates,
      claims: (r.claims || []).map(function (c) { return { id: c.id, path: c.path, read: claimRead(c), c: c }; }),
      actions: (r.actions || []).map(function (x) { return { id: x.id, change: x.change, role: x.role, read: actionStatus(x), mark: x.mark }; }),
      talks: fundingTalks(r), timing: timingFlags(r), flags: boundaryFlags(r), agenda: agenda(r),
      annex: routed.map(function (x) { return { id: x.p.id, steps: pathwaySteps(x.p), route: x.r, states: riskStates(x.p), control: x.p.control, controlState: x.p.controlState, sameInput: x.p.sameInput }; }),
      events: r.events, stale: stale(r.reviewed, reviewInputs(a)), method: METHOD.version
    };
  }

  return { KEY: KEY, FORMAT: FORMAT, SCHEMA: SCHEMA, METHOD: METHOD, LIMIT: LIMIT, SECTORS: SECTORS, STATES: STATES, CHANGE: CHANGE, GATE: GATE,
    PLAN_STAGE: PLAN_STAGE, EVENT_STAGE: EVENT_STAGE, MODES: MODES, CRITERIA: CRITERIA, STAGES: STAGES, ID: ID,
    str: str, esc: esc, csvCell: csvCell, parseNum: parseNum, rev: rev, newId: newId,
    blankAssessment: blankAssessment, clean: clean, started: started, readStore: readStore, writeStore: writeStore, ROUTE: ROUTE, readImport: readImport,
    genderItems: genderItems, influence: influence, confirmed: confirmed, periodSpan: periodSpan, overlaps: overlaps, coveredMinutes: coveredMinutes,
    linearValue: linearValue, given: given, cellRange: cellRange, readWeights: readWeights, normalise: normalise, total: total, eligibility: eligibility,
    comparable: comparable, evaluate: evaluate, sensitivity: sensitivity, order: order, switchPoint: switchPoint, topChanges: topChanges, reading: reading,
    chain: chain, instant: instant, margin: margin, reach: reach,
    proportion: proportion, gapPoints: gapPoints, durationChange: durationChange, compute: compute, suggest: suggest, search: search,
    noteInputs: noteInputs, compareInputs: compareInputs, stale: stale, note: note, planDiff: planDiff,
    RSTATES: RSTATES, RKINDS: RKINDS, CONTROL: CONTROL, ACT_STATUS: ACT_STATUS, ALLOC: ALLOC, VIEWS: VIEWS, CHAIN: CHAIN, PSTEPS: PSTEPS, CLAIMLINKS: CLAIMLINKS,
    blankReview: blankReview, cleanReview: cleanReview, reviewStarted: reviewStarted, quickNext: quickNext, chainLinks: chainLinks, synthesis: synthesis,
    routeRisk: routeRisk, pathwaySteps: pathwaySteps, riskStates: riskStates, boundaryFlags: boundaryFlags, riskQuick: riskQuick,
    claimChange: claimChange, claimRead: claimRead, traceCosts: traceCosts, linkedCost: linkedCost, fundingTalks: fundingTalks, timingFlags: timingFlags,
    openHarms: openHarms, actionStatus: actionStatus, agenda: agenda, reviewInputs: reviewInputs, fundingCase: fundingCase };
}));
