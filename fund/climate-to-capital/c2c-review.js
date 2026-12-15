/* Common Shade: Climate to Capital, the committee rehearsal's rules (window.CS_C2C_REVIEW; module.exports in Node for
   the checks). Each rule reads the project document and its results and says, in words, why it fired. A rule is a
   prompt to ask a question, never a verdict: the perspectives (tools/climate-to-capital-review-text.js) ask; the team
   answers, revises or records the risk. ctx.has(key) says whether a memo section has words (the team's, or, for a
   teaching case, the case's own). */
(function (root, factory) {
  if (typeof module === "object" && module.exports) module.exports = factory(require("./c2c-core.js"));
  else root.CS_C2C_REVIEW = factory(root.CS_C2C);
})(typeof self !== "undefined" ? self : this, function (C) {
  "use strict";
  var F = function (x) { return C.fmt(x); };
  function inputsOf(doc) { var o = {}; (doc.inputs || []).forEach(function (i) { o[i.id] = i; }); return o; }
  function memoText(doc) { var m = doc.memo || {}; return Object.keys(m).filter(function (k) { return k !== "stamp" && typeof m[k] === "string"; }).map(function (k) { return m[k]; }).join(" \n"); }
  function switchOff(doc, ev, re) {
    var ins = inputsOf(doc), out = [];
    (doc.items || []).forEach(function (it) { (it.f || []).forEach(function (k) { var i = ins[k]; if (i && /switch/.test(i.unit || "") && re.test(k + " " + (i.label || "")) && ev.inputs[k] === 0) out.push({ item: it, input: i }); }); });
    return out;
  }
  // rules: id -> function(doc, r, ctx) returning a reason (string) when it fires, or null
  var RULES = {
    "benefit-as-income": function (doc, r) {
      var rows = r.ev.rows.filter(function (x) { return x.ledger === doc.entity && x.kind === "saving" && x.values.slice(1).some(function (v) { return v; }); });
      return rows.length ? "Counted as cash for " + doc.entity + ": " + rows.map(function (x) { return x.label; }).join(", ") + ". A saving is cash only where someone has agreed to pay less or to hand it over." : null;
    },
    "gap-after-grant": function (doc, r) {
      var hasBudget = r.ev.rows.some(function (x) { return x.kind === "budget"; }), yrs = [];
      for (var t = 1; t <= r.ev.T; t++) { var v = hasBudget ? r.gap[t] : (r.flows[t] === null ? null : -r.flows[t]); if (v !== null && v > 1e-6) yrs.push({ t: t, v: v }); }
      if (!yrs.length) return null;
      var mx = yrs.reduce(function (a, b) { return b.v > a.v ? b : a; });
      return "Operating cash is short in " + yrs.length + " of " + r.ev.T + " years, by up to " + F(mx.v) + " (year " + mx.t + ").";
    },
    "debt-shortfall": function (doc, r) {
      if (!r.dscr || !r.dscr.ok) return null;
      var low = r.dscr.rows.filter(function (x) { return typeof x.value === "number" && x.value < 1; });
      return low.length ? "Cover below 1 in year" + (low.length > 1 ? "s " : " ") + low.map(function (x) { return x.t; }).join(", ") + " (lowest " + Math.min.apply(null, low.map(function (x) { return x.value; })).toFixed(2) + ")." : null;
    },
    "free-labour": function (doc, r) {
      var off = switchOff(doc, r.ev, /steward|paid|labou?r|volunteer|wage/i), t = (doc.time || []).filter(function (x) { return x.paid === false; });
      if (!off.length && !t.length) return null;
      return "The design relies on unpaid time: " + off.map(function (x) { return x.item.label + " is switched off"; }).concat(t.map(function (x) { return (x.task || "a task") + " is recorded as unpaid"; })).join("; ") + ".";
    },
    "surface-health": function (doc) {
      var m = memoText(doc);
      return /\b(health|illness|deaths?|mortality|heatstroke)\b/i.test(m) && /\b(surface|roof)\b/i.test(m) && !/\b(indoor|occupied hours)\b/i.test(m) ? "The memo links a health effect to a surface or roof without saying what was measured indoors or during occupied hours." : null;
    },
    "unverified": function (doc) {
      var p = (doc.inputs || []).filter(function (i) { return i.status === "pending" || i.status === "disputed"; }), a = (doc.ai || []).filter(function (x) { return x.status !== "accepted" && x.status !== "rejected"; }), ac = (doc.ai || []).filter(function (x) { return x.status === "accepted" && !(x.check && x.source); });
      var bits = []; if (p.length) bits.push(p.length + " input" + (p.length > 1 ? "s" : "") + " pending or disputed"); if (a.length) bits.push(a.length + " AI output" + (a.length > 1 ? "s" : "") + " not yet resolved"); if (ac.length) bits.push(ac.length + " accepted AI output" + (ac.length > 1 ? "s" : "") + " without an original source and an independent check");
      return bits.length ? bits.join("; ") + "." : null;
    },
    "no-counterfactual": function (doc, r, ctx) { return ctx.has("baseline") ? null : "No baseline is written: what happens without the project?"; },
    "no-indicator": function (doc, r, ctx) { return (doc.indicators || []).length || ctx.caseIndicator ? null : "No indicator is defined with a numerator, denominator and disaggregation."; },
    "fee-without-exemption": function (doc, r, ctx) {
      var fee = r.ev.rows.filter(function (x) { return (x.kind === "transfer" || x.kind === "revenue") && /fee|charge|tariff/i.test(x.label + " " + x.id) && x.values.slice(1).some(function (v) { return v; }); });
      if (!fee.length) return null;
      return /exempt|waiv|hardship/i.test(memoText(doc) + " " + (ctx.extra || "")) ? null : "A charge is in the model (" + fee.map(function (x) { return x.label; }).join(", ") + ") and no exemption or hardship rule is written.";
    },
    "no-testimony": function (doc, r, ctx) { return ctx.has("users") ? null : "Nothing is written on who is affected and what they ask for, in their own words."; },
    "no-replacement": function (doc, r) {
      var off = switchOff(doc, r.ev, /repl|renew|battery/i);
      if (off.length) return "A replacement is switched off: " + off.map(function (x) { return x.item.label; }).join(", ") + ".";
      var cap = r.ev.rows.some(function (x) { return x.kind === "capex"; }), rep = r.ev.rows.some(function (x) { return x.kind === "replacement"; });
      return cap && !rep && r.ev.T >= 10 ? "Equipment is bought at the start and nothing is replaced over " + r.ev.T + " years." : null;
    }
  };
  // every rule that fires, in a fixed order, for a document and scenario
  function triggers(doc, scenario, ctx) {
    ctx = ctx || {}; if (!ctx.has) ctx.has = function () { return false; };
    var r = C.results(doc, scenario); if (!r.ok) return [];
    return Object.keys(RULES).map(function (id) { var why = RULES[id](doc, r, ctx); return why ? { id: id, why: why } : null; }).filter(Boolean);
  }
  // the questions a perspective asks, with the triggers that make each one live
  function asks(perspective, fired) {
    var on = (perspective.on || []).filter(function (id) { return fired.some(function (f) { return f.id === id; }); });
    return { id: perspective.id, live: on, questions: perspective.questions };
  }
  return { RULES: RULES, triggers: triggers, asks: asks };
});
