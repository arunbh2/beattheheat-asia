// "Does this investment protect people from heat?" (Phase 6.0, Prompt 05), the kit's heat finance screen
// (specifications/finance-taxonomy.md). Decision support only. Runs in Node and the browser (global CS_TXFIN). Code only.
//
// Rules (tested in tools/taxonomy/test.js, section 19, with the kit's six illustrative fixtures):
//  - Ten questions, each answered yes, no, unknown or not applicable with a reason, with evidence, whether it rests on a
//    source or on the user's own assertion, its scope and any outstanding action.
//  - Two axes kept apart. Contribution: direct protection, enabling capability, ancillary benefit or unclear.
//    Assurance: supported within stated scope, conditional, insufficient evidence or potential maladaptation.
//  - Concerns are evaluated first: a credible unresolved harm shows as a concern whatever the other answers say.
//    Missing local risk or mechanism gives insufficient evidence. A known dependency awaiting resolution gives
//    conditional when the mechanism is clear. Incomplete safeguards, durability or outcome evidence never give supported.
//  - A user's assertion is labelled "proposed". Money kinds (commitments, disbursements, coverage limits, premiums,
//    claims paid, household receipts) stay in their own rows and are never added together. No total, ranking,
//    eligibility verdict, certification, compliance or financing promise is produced.
//  - The India Climate Finance Taxonomy panel never assigns a tier: officialClassification stays null.
(function (root, factory) {
  if (typeof module === "object" && module.exports) module.exports = factory();
  else root.CS_TXFIN = factory();
}(typeof self !== "undefined" ? self : this, function () {
  "use strict";
  var QUESTIONS = [
    { id: "q1", short: "Local heat risk", q: "Which local heat risk was identified, by what measure and during what occupied period?" },
    { id: "q2", short: "Explicit aim and baseline", q: "Is reducing that risk an explicit objective, with a baseline or plausible comparison?" },
    { id: "q3", short: "Mechanism", q: "Through what mechanism could the action reduce exposure, susceptibility or residual loss?" },
    { id: "q4", short: "Studied result", q: "What result has been studied and how closely does it match the intervention?" },
    { id: "q5", short: "Who benefits and who could be left out", q: "Who benefits, who controls access, and who could be excluded or displaced?" },
    { id: "q6", short: "Constraints on use", q: "What cost, time, safety or affordability constraint could prevent use?" },
    { id: "q7", short: "Demand on water, energy, land and waste", q: "What additional demand falls on water, energy, land and waste systems?" },
    { id: "q8", short: "Shifted heat, cost, risk or labour", q: "Could protection transfer heat, cost, risk or unpaid labour to someone else?" },
    { id: "q9", short: "Running, repairs and replacement", q: "Who funds operation, repairs and replacement after the first grant?" },
    { id: "q10", short: "How the result could be checked", q: "What outcome, denominator, timing and responsible institution would allow verification?" }
  ];
  var VALUES = { yes: "Yes", no: "No", unknown: "Unknown", na: "Not applicable" };
  var CONTRIBUTION = { direct: "Direct protection", enabling: "Enabling capability", ancillary: "Ancillary benefit", unclear: "Unclear" };
  var ASSURANCE = { supported: "Supported within stated scope", conditional: "Conditional", insufficient: "Insufficient evidence", maladaptation: "Potential maladaptation" };
  var MONEY = [
    { id: "commitments", label: "Commitments" }, { id: "disbursements", label: "Disbursements" },
    { id: "coverage", label: "Coverage limits" }, { id: "premiums", label: "Premiums" },
    { id: "claims", label: "Claims paid" }, { id: "receipts", label: "Household receipts" }
  ];
  // the reader's own reading of how the action protects people; "transfer" is residual risk transfer (insurance)
  var PATHWAYS = {
    direct: { contribution: "direct", label: "It reduces heat exposure or susceptibility directly" },
    transfer: { contribution: "direct", label: "It pays out against residual loss (risk transfer)", flag: "Residual risk transfer: payment after loss does not reduce exposure. Read exposure and payout apart." },
    enabling: { contribution: "enabling", label: "It builds a capability that other protection depends on", flag: "Enabling capability: assess the services it enables separately." },
    ancillary: { contribution: "ancillary", label: "Heat protection is a side benefit of an action with another purpose", flag: "Ancillary benefit: the heat result is incidental to the main purpose." },
    unclear: { contribution: "unclear", label: "Not yet clear" }
  };

  function blank() {
    var answers = {};
    QUESTIONS.forEach(function (q) { answers[q.id] = { value: "unknown", reason: "", evidence: "", basis: "assertion", source: "", scope: "", action: "" }; });
    var money = {}; MONEY.forEach(function (m) { money[m.id] = { amount: "", currency: "", basis: "assertion", source: "" }; });
    return { schema: "common-shade-heat-screen", version: 1, proposition: "", location: "", stage: "", population: "", pathway: "unclear", answers: answers, money: money, harms: { waterConstrained: false, transfersBurden: false } };
  }
  var A = function (s, id) { return (s.answers[id] || {}).value; };
  var answered = function (s, id) { var a = s.answers[id] || {}; return a.value === "yes" || (a.value === "na" && !!a.reason); };

  function assess(s) {
    var reasons = [], concerns = [], flags = [];
    var p = PATHWAYS[s.pathway] || PATHWAYS.unclear;
    if (p.flag) flags.push(p.flag);
    var contribution = p.contribution;
    QUESTIONS.forEach(function (q) { var a = s.answers[q.id]; if (a && a.value === "na" && !a.reason) flags.push(q.short + ": marked not applicable without a reason, so it is read as unknown."); });
    // concerns first
    if (A(s, "q8") === "yes") concerns.push("The protection could move heat, cost, risk or unpaid work onto someone else (question 8).");
    if (A(s, "q7") === "yes" && s.harms && s.harms.waterConstrained) concerns.push("It adds demand on water where water is constrained (question 7). Investigate harm even where temperature falls were measured.");
    if (s.harms && s.harms.transfersBurden && A(s, "q8") !== "yes") concerns.push("A burden shift was recorded in the notes (question 8).");
    var assurance;
    if (concerns.length) { assurance = "maladaptation"; reasons.push("A credible unresolved harm is shown first, whatever the other answers say."); }
    else if (!answered(s, "q1") || !answered(s, "q3")) {
      assurance = "insufficient";
      reasons.push((!answered(s, "q1") ? "The local heat risk is not documented" : "The mechanism is not documented") + ", so the screen cannot read more than insufficient evidence.");
    } else {
      var dependency = A(s, "q9") !== "yes" || A(s, "q6") === "yes" || A(s, "q7") === "yes";
      var safeguards = ["q5", "q7", "q8"].filter(function (id) { return !answered(s, id) && A(s, id) !== "no"; });
      // q7 and q8 are safeguards answered by a documented "no" (no extra demand, no transfer); q5 needs a "yes"
      var outcome = !answered(s, "q4") || !answered(s, "q10");
      if (!answered(s, "q4")) { assurance = "insufficient"; reasons.push("No studied result is recorded for this kind of action (question 4), so the screen reads insufficient evidence for the result, even with intent and mechanism clear."); }
      else if (dependency) { assurance = "conditional"; reasons.push("The risk and mechanism are documented, but a known dependency is still open: " + [A(s, "q9") !== "yes" ? "who pays for running and repairs" : null, A(s, "q6") === "yes" ? "a constraint on use" : null, A(s, "q7") === "yes" ? "extra demand on water, energy, land or waste" : null].filter(Boolean).join("; ") + "."); }
      else if (safeguards.length || outcome) { assurance = "conditional"; reasons.push("Safeguards or the means to check the result are incomplete, so the screen cannot read supported."); }
      else { assurance = "supported"; reasons.push("Every question is answered within the stated scope. This reads the answers given, not the project itself."); }
    }
    if (contribution === "unclear") reasons.push("How the action protects people is not yet clear, so contribution stays unclear.");
    var proposed = QUESTIONS.filter(function (q) { var a = s.answers[q.id]; return a.value === "yes" && a.basis !== "source"; }).map(function (q) { return q.id; });
    if (proposed.length) flags.push("Answers resting on the user's own assertion are marked proposed: " + proposed.map(function (id) { return id.replace("q", "question "); }).join(", ") + ".");
    return { contribution: contribution, contributionLabel: CONTRIBUTION[contribution], assurance: assurance, assuranceLabel: ASSURANCE[assurance], concerns: concerns, flags: flags, reasons: reasons, proposed: proposed };
  }

  // the note: claim, strongest counterargument, evidence, unanswered safeguards, responsible decisions, next verification
  function note(s) {
    var r = assess(s), ans = function (id) { return s.answers[id] || {}; };
    var claim = (s.proposition || "This investment") + " is read as " + r.contributionLabel.toLowerCase() + " for " + (s.population || "the people named") + (s.location ? " in " + s.location : "") + "; assurance: " + r.assuranceLabel.toLowerCase() + ".";
    if (r.proposed.length) claim += " Parts of this rest on the user's own assertions and are proposed, not documented.";
    var open = QUESTIONS.filter(function (q) { return !answered(s, q.id); });
    var counter = r.concerns[0] || (open.length ? "Not yet answered: " + open[0].q : "The answers describe this project as stated; a different place, season or group could give a different result.");
    var evidence = QUESTIONS.filter(function (q) { return ans(q.id).evidence; }).map(function (q) { var a = ans(q.id); return { q: q.short, text: a.evidence, basis: a.basis === "source" ? "source: " + (a.source || "not named") : "proposed (the user's assertion)", scope: a.scope || "" }; });
    var safeguards = ["q5", "q6", "q7", "q8"].filter(function (id) { return !answered(s, id) && A(s, id) !== "no"; }).map(function (id) { return QUESTIONS.filter(function (q) { return q.id === id; })[0].q; });
    var decisions = ["q5", "q9", "q10"].map(function (id) { var q = QUESTIONS.filter(function (x) { return x.id === id; })[0]; return { q: q.short, answer: ans(id).evidence || "Not yet recorded", action: ans(id).action || "" }; });
    var next = ans("q10").action || (open.length ? open[0].q : "Check the outcome named in question 10 with the institution responsible.");
    var money = MONEY.map(function (m) { var v = s.money[m.id] || {}; return { label: m.label, amount: v.amount || "", currency: v.currency || "", basis: v.amount ? (v.basis === "source" ? "source: " + (v.source || "not named") : "proposed") : "" }; }).filter(function (m) { return m.amount; });
    return { claim: claim, counterargument: counter, evidence: evidence, safeguards: safeguards, decisions: decisions, next: next, money: money, moneyNote: "Each kind of money is its own line. They are not added together: a commitment is not a disbursement, and a coverage limit is not a payout.", assessment: r };
  }

  function markdown(s) {
    var n = note(s), r = n.assessment, L = [];
    L.push("# Heat protection screen: " + (s.proposition || "untitled"), "", "Decision support only. Not financial advice, not an eligibility finding and not a certification.", "");
    L.push("## Claim", n.claim, "", "## Strongest counterargument", n.counterargument, "");
    L.push("## Contribution and assurance", "- Contribution: " + r.contributionLabel, "- Assurance: " + r.assuranceLabel);
    r.concerns.forEach(function (c) { L.push("- Concern: " + c); });
    r.reasons.forEach(function (c) { L.push("- Why: " + c); });
    r.flags.forEach(function (c) { L.push("- Note: " + c); });
    L.push("", "## Evidence");
    if (!n.evidence.length) L.push("None recorded.");
    n.evidence.forEach(function (e) { L.push("- " + e.q + ": " + e.text + " (" + e.basis + (e.scope ? "; scope: " + e.scope : "") + ")"); });
    L.push("", "## Safeguards not yet answered");
    if (!n.safeguards.length) L.push("None."); n.safeguards.forEach(function (x) { L.push("- " + x); });
    L.push("", "## Decisions and who is responsible");
    n.decisions.forEach(function (d) { L.push("- " + d.q + ": " + d.answer + (d.action ? " (next: " + d.action + ")" : "")); });
    L.push("", "## Next verification", n.next, "");
    if (n.money.length) { L.push("## Money, kind by kind", n.moneyNote); n.money.forEach(function (m) { L.push("- " + m.label + ": " + m.amount + " " + m.currency + " (" + m.basis + ")"); }); L.push(""); }
    L.push("## Answers");
    QUESTIONS.forEach(function (q, i) { var a = s.answers[q.id]; L.push((i + 1) + ". " + q.q, "   " + VALUES[a.value] + (a.reason ? " (" + a.reason + ")" : "") + (a.evidence ? ": " + a.evidence : "")); });
    return L.join("\n") + "\n";
  }

  function validate(raw) {
    if (typeof raw === "string") { if (raw.length > 100000) return { ok: false, errors: ["The file is larger than 100 KB."] }; try { raw = JSON.parse(raw); } catch (e) { return { ok: false, errors: ["The file is not valid JSON."] }; } }
    if (!raw || raw.schema !== "common-shade-heat-screen" || raw.version !== 1) return { ok: false, errors: ["The file is not a version 1 Common Shade heat screen."] };
    var s = blank(), str = function (v, n) { return typeof v === "string" ? v.slice(0, n) : ""; };
    ["proposition", "location", "stage", "population"].forEach(function (k) { s[k] = str(raw[k], 300); });
    s.pathway = PATHWAYS[raw.pathway] ? raw.pathway : "unclear";
    QUESTIONS.forEach(function (q) {
      var a = (raw.answers || {})[q.id] || {};
      s.answers[q.id] = { value: VALUES[a.value] ? a.value : "unknown", reason: str(a.reason, 400), evidence: str(a.evidence, 1200), basis: a.basis === "source" ? "source" : "assertion", source: str(a.source, 400), scope: str(a.scope, 400), action: str(a.action, 400) };
    });
    MONEY.forEach(function (m) { var v = (raw.money || {})[m.id] || {}; s.money[m.id] = { amount: str(v.amount, 40), currency: str(v.currency, 12), basis: v.basis === "source" ? "source" : "assertion", source: str(v.source, 300) }; });
    s.harms = { waterConstrained: !!(raw.harms && raw.harms.waterConstrained), transfersBurden: !!(raw.harms && raw.harms.transfersBurden) };
    return { ok: true, screen: s, errors: [] };
  }


  // The public working edition's guided checklist (Prompt 06, D-0054): the same answers read as a list of what is
  // documented, what rests on the user's own reading and what is still open. No contribution or assurance label, no
  // tier, rating, suitability, eligibility or advice: concerns are listed first, then the open questions.
  function checklist(s) {
    var r = assess(s), rows = QUESTIONS.map(function (q, i) {
      var a = s.answers[q.id] || {}, st = a.value === "yes" ? (a.basis === "source" && a.source ? "source" : "proposed") : a.value === "no" ? "no" : a.value === "na" && a.reason ? "na" : "open";
      return { n: i + 1, id: q.id, short: q.short, q: q.q, state: st, evidence: a.evidence || "", source: a.source || "", action: a.action || "" };
    });
    var count = function (k) { return rows.filter(function (x) { return x.state === k; }).length; };
    return { concerns: r.concerns, flags: r.flags, rows: rows, counts: { source: count("source"), proposed: count("proposed"), no: count("no"), na: count("na"), open: count("open") },
      STATES: CHECK, next: note(s).next, decisions: note(s).decisions, money: note(s).money, tier: null, officialClassification: null };
  }
  var CHECK = { source: "Answered, with a source named", proposed: "Answered from your own reading (proposed)", no: "Answered no", na: "Not applicable, with a reason", open: "Still open" };
  function checklistMarkdown(s) {
    var c = checklist(s), L = [];
    L.push("# Heat protection checklist: " + (s.proposition || "untitled"), "", "A self-assessment from your own answers. Not advice, not a rating, not an eligibility or suitability finding and not a certification.", "");
    if (c.concerns.length) { L.push("## Concerns to look at first"); c.concerns.forEach(function (x) { L.push("- " + x); }); L.push(""); }
    L.push("## The ten questions");
    c.rows.forEach(function (x) { L.push(x.n + ". " + x.q, "   " + CHECK[x.state] + (x.evidence ? ": " + x.evidence : "") + (x.source ? " (source: " + x.source + ")" : "") + (x.action ? " Next: " + x.action : "")); });
    L.push("", "## Who is responsible");
    c.decisions.forEach(function (d) { L.push("- " + d.q + ": " + d.answer + (d.action ? " (next: " + d.action + ")" : "")); });
    L.push("", "## Next verification", c.next, "");
    if (c.money.length) { L.push("## Money, kind by kind", "Each kind is its own line and they are not added together."); c.money.forEach(function (m) { L.push("- " + m.label + ": " + m.amount + " " + m.currency + " (" + m.basis + ")"); }); L.push(""); }
    return L.join("\n") + "\n";
  }

  // India Climate Finance Taxonomy panel: the kinds of statement kept apart. data: { framework, provisions, mappings,
  // criteria } as the preview holds them for its mode. Never a tier.
  var KINDS = {
    official: "Official provision (the framework's own words, located by section and page)",
    interpretation: "Common Shade's interpretation (a reading, not the framework's)",
    assumption: "Your assumption (proposed until a source supports it)",
    unresolved: "Unresolved technical criteria",
    harm: "Potential significant harm to check",
    safeguard: "Additional safeguard (Common Shade's, beyond the framework)"
  };
  function icft(data, s) {
    var out = { framework: data.framework || null, officialClassification: null, tier: null, sections: [] };
    var push = function (kind, rows) { out.sections.push({ kind: kind, label: KINDS[kind], rows: rows }); };
    push("official", (data.provisions || []).map(function (p) { return { id: p.id, text: p.term, where: p.locator }; }));
    push("interpretation", (data.mappings || []).map(function (m) { return { id: m.id, text: m.interpretation, status: m.status, where: m.concept }; }));
    var assumptions = s ? QUESTIONS.filter(function (q) { var a = s.answers[q.id]; return a.value === "yes" && a.basis !== "source"; }).map(function (q) { return { id: q.id, text: q.short + ": " + (s.answers[q.id].evidence || "answered yes") + " (proposed)" }; }) : [];
    push("assumption", assumptions);
    push("unresolved", (data.criteria || []).filter(function (c) { return c.origin === "official"; }).map(function (c) { return { id: c.id, text: c.label, status: c.status }; }));
    push("harm", s ? assess(s).concerns.map(function (c, i) { return { id: "concern-" + (i + 1), text: c }; }) : []);
    push("safeguard", (data.criteria || []).filter(function (c) { return c.origin === "common-shade"; }).map(function (c) { return { id: c.id, text: c.label, status: c.status }; }));
    return out;
  }

  return { QUESTIONS: QUESTIONS, VALUES: VALUES, CONTRIBUTION: CONTRIBUTION, ASSURANCE: ASSURANCE, MONEY: MONEY, PATHWAYS: PATHWAYS, KINDS: KINDS, blank: blank, assess: assess, note: note, markdown: markdown, validate: validate, icft: icft, checklist: checklist, checklistMarkdown: checklistMarkdown, CHECK: CHECK };
}));
