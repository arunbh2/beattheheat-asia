/* Common Shade: Assess a heat investment, the funding case review's reading (Phase 5.3). It adds to the shared rules
   in plan/investment/core.js (window.CS_HIA in the browser; in Node, require this file and it returns the same object
   with these functions added). Loaded only by /plan/investment/review/ and /plan/investment/note/, so the other pages of
   the assessment stay light. The review's record shape and its cleaning stay in core.js, so every page keeps a review
   intact on save. Nothing here is a score: each function returns what the user's own records support, what is missing
   and why a figure is withheld. */
(function (root, factory) {
  if (typeof module === "object" && module.exports) module.exports = factory(require("./core.js"));
  else if (root.CS_HIA) factory(root.CS_HIA);
}(typeof self !== "undefined" ? self : this, function (H) {
  "use strict";
  var obj = H.obj, num = H.num, str = H.str, parseNum = H.parseNum, stale = H.stale, METHOD = H.METHOD, ACT_STATUS = H.ACT_STATUS, VIEWS = H.VIEWS, blankReview = H.blankReview, reviewStarted = H.reviewStarted;
  var known = function (st) { return st && st !== "unanswered" && st !== "unknown"; };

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

  var add = { CHAIN: CHAIN, PSTEPS: PSTEPS, CLAIMLINKS: CLAIMLINKS, quickNext: quickNext, chainLinks: chainLinks, synthesis: synthesis, routeRisk: routeRisk, pathwaySteps: pathwaySteps, riskStates: riskStates, boundaryFlags: boundaryFlags, riskQuick: riskQuick, claimChange: claimChange, claimRead: claimRead, traceCosts: traceCosts, linkedCost: linkedCost, fundingTalks: fundingTalks, timingFlags: timingFlags, openHarms: openHarms, actionStatus: actionStatus, agenda: agenda, reviewInputs: reviewInputs, fundingCase: fundingCase };
  Object.keys(add).forEach(function (k) { H[k] = add[k]; });
  return H;
}));
