// Common Shade: the rules behind the seven printable heat checks (tools/build-heat-checks.js), shared by the build, the
// page script and tools/check-heat-checks.js. Each check has a RUN function (answers in, a plain result out) and a SAY
// function (the result as short sentences, so the page and the build print the same words).
// Rules that hold everywhere: a blank is unknown, never zero and never "no"; unknown, no record, not applicable and
// did not happen stay four different answers; money keeps its own currency; no score, no ranking, no verdict.
(function (root, make) { if (typeof module === "object" && module.exports) module.exports = make(); else root.CS_HC = make(); })(this, function () {
  "use strict";
  var blank = function (v) { return v === null || v === undefined || String(v).trim() === ""; };
  var txt = function (v) { return blank(v) ? "" : String(v).trim(); };
  var num = function (v) { if (blank(v)) return null; var n = Number(String(v).replace(/,/g, "")); return isFinite(n) && n >= 0 ? n : NaN; };
  var mins = function (t) { var m = /^(\d{1,2}):(\d{2})$/.exec(txt(t)); if (!m || +m[1] > 24 || +m[2] > 59 || (+m[1] === 24 && +m[2])) return null; return +m[1] * 60 + +m[2]; };
  var pct = function (x) { return x === null ? "not available" : (Math.round(x * 1000) / 10) + "%"; };
  var hrs = function (m) { var h = Math.floor(m / 60), r = m % 60; return (h ? h + (h === 1 ? " hour" : " hours") : "") + (h && r ? " " : "") + (r || !h ? r + " minutes" : ""); };
  var list = function (a) { return a.length < 2 ? (a[0] || "") : a.slice(0, -1).join(", ") + " and " + a[a.length - 1]; };
  var money = function (n) { return String(Math.round(n * 100) / 100).replace(/\B(?=(\d{3})+(?!\d))/g, ","); };

  // ---- the five states a step can be in; the first four are never the same thing ----
  var STATES = { "": "Not answered yet", confirmed: "Seen, with evidence", unknown: "We do not know", norecord: "We looked; no record was available", na: "Does not apply here", failed: "It did not happen" };
  function first(steps) {
    var groups = { confirmed: [], unknown: [], norecord: [], na: [], failed: [] }, at = null, noEvidence = [];
    steps.forEach(function (s) {
      var st = STATES[s.state] && s.state ? s.state : "unknown";
      if (st === "confirmed" && blank(s.evidence)) { noEvidence.push(s.name); st = "unknown"; }   // "seen" needs a word on what was seen
      groups[st].push(s.name);
      if (!at && st !== "confirmed" && st !== "na") at = { name: s.name, state: st, who: txt(s.who), by: txt(s.by), fallback: txt(s.fallback) };
    });
    return { first: at, groups: groups, noEvidence: noEvidence, noName: steps.filter(function (s) { return s.state !== "na" && blank(s.who); }).map(function (s) { return s.name; }) };
  }

  var RUN = {}, SAY = {};

  // ---- 1. when the electricity fails: buying and working are recorded apart ----
  RUN.outage = function (a) {
    var o1 = mins(a.occFrom), o2 = mins(a.occTo), p1 = mins(a.outFrom), p2 = mins(a.outTo), r = { bought: txt(a.bought), grid: txt(a.grid), backup: txt(a.backup), hours: null, occupied: null, problem: "" };
    var given = !blank(a.occFrom) || !blank(a.occTo) || !blank(a.outFrom) || !blank(a.outTo);
    if (o1 !== null && o2 !== null && o2 > o1) r.occupied = o2 - o1;
    if (o1 !== null && o2 !== null && p1 !== null && p2 !== null) {
      if (o2 <= o1 || p2 <= p1) r.problem = "an end time is not after its start time; split a night in two";
      else r.hours = Math.max(0, Math.min(o2, p2) - Math.max(o1, p1));
    } else if (given) r.problem = "a time is missing or is not written like 13:30";
    r.service = r.hours === null ? "unknown" : r.hours === 0 ? "no-overlap" : r.grid === "no" ? "passive" : r.backup === "tested" ? "backup" : r.backup === "untested" ? "untested" : r.backup === "none" && r.grid === "yes" ? "gap" : "unknown";
    r.open = [["who pays for the electricity or fuel", a.payer], ["whether it also depends on water", a.water], ["who starts the backup", a.runner], ["who is responsible for upkeep", a.upkeep], ["what would show it worked", a.shown], ["one thing to measure", a.measure]].filter(function (x) { return blank(x[1]); }).map(function (x) { return x[0]; });
    r.measure = txt(a.measure);
    return r;
  };
  SAY.outage = function (r) {
    var S = [];
    S.push(["Buying", r.bought === "yes" ? "the equipment is there. That records a purchase, not a cooler room." : r.bought === "no" ? "nothing has been bought yet." : "not recorded."]);
    if (r.problem) S.push(["Hours", "not worked out: " + r.problem + "."]);
    else if (r.hours !== null) S.push(["Hours without power while people are there", r.hours ? hrs(r.hours) + " of " + hrs(r.occupied) + "." : "none on the times entered."]);
    S.push(["Protection in those hours", { gap: "none recorded. The equipment stops with the grid and no backup is named, so this stays open even though the purchase went through.", untested: "a backup is named and has not been tried yet. It stays open until someone has run it through an outage.", backup: "a backup has been tried. Its fuel, its hours and who runs it are the next things to write down.", passive: "the measure does not depend on the grid. How much it cools this room is still something to measure.", "no-overlap": "the outage falls outside the hours people are there. Outages move, so the times are worth checking again.", unknown: "not known from the answers so far." }[r.service]]);
    if (r.open.length) S.push(["Still open", list(r.open) + "."]);
    if (r.measure) S.push(["To measure", r.measure]);
    return S;
  };

  // ---- 2. a warning, link by link ----
  RUN.warning = function (a) {
    var r = first(a.steps || []);
    r.open = [["who can say go when the usual person is away", a.deputy], ["the hours between the message and the hottest part of the day", a.lead], ["the money, people or keys it takes", a.needs], ["who gets the message and cannot act on it", a.cannot]].filter(function (x) { return blank(x[1]); }).map(function (x) { return x[0]; });
    r.cannot = txt(a.cannot);
    return r;
  };
  SAY.warning = function (r) {
    var S = [];
    if (!r.first) S.push(["Every link that applies has evidence", "that covers this one warning. The next one starts again."]);
    else S.push(["First link without evidence", r.first.name + ". " + { unknown: "Nobody has confirmed it either way.", norecord: "Someone looked and no record was available, which does not show that it failed.", failed: "It did not happen." }[r.first.state] + (r.first.fallback ? " The fallback written down: " + r.first.fallback + (/[.!?]$/.test(r.first.fallback) ? "" : ".") : " No fallback is written down.")]);
    [["Seen, with evidence", "confirmed"], ["Not known", "unknown"], ["No record available", "norecord"], ["Did not happen", "failed"], ["Does not apply", "na"]].forEach(function (x) { if (r.groups[x[1]].length) S.push([x[0], list(r.groups[x[1]]) + "."]); });
    if (r.cannot) S.push(["Gets the message and cannot act on it", r.cannot]);
    if (r.open.length) S.push(["Not written down yet", list(r.open) + "."]);
    if (r.noEvidence.length) S.push(["Marked as seen with nothing written about what was seen", list(r.noEvidence) + ". Counted as not known."]);
    if (r.noName.length) S.push(["No responsible person or role yet", list(r.noName) + "."]);
    return S;
  };

  // ---- 3. a break without losing pay: permission and pay are recorded apart ----
  RUN["break"] = function (a) {
    var route = a.route || "employee", r = { route: route, allowed: txt(a.allowed), target: txt(a.target), pay: txt(a.pay), open: [] };
    // a break counts as paid only where earnings were seen to hold: never read from permission, nor from a target alone
    r.paid = r.pay === "same" ? "seen" : r.pay === "less" ? "lost" : "unknown";
    r.targetHolds = route === "piece" && (r.target === "same");
    [["where people recover", a.where], [route === "vendor" ? "who minds the stall" : "who covers the task", a.cover], ["how a problem is reported", a.report], ["how the next shift will be checked", a.next], [route === "vendor" ? "who can change the hours, the rent or the place" : "who can allow a break", a.who]].forEach(function (x) { if (blank(x[1])) r.open.push(x[0]); });
    return r;
  };
  SAY["break"] = function (r) {
    var S = [], v = r.route === "vendor";
    S.push([v ? "Can stop" : "Permission", r.allowed === "yes" ? (v ? "yes, nothing forbids it. That is not the same as being able to afford it." : "breaks are allowed.") : r.allowed === "no" ? "breaks are not possible at the moment." : "not known."]);
    if (r.route === "piece") S.push(["Target", r.target === "same" ? "unchanged. A break against the same target may come out of the worker's own time or earnings." : r.target === "lower" ? "lowered for the hot hours." : "not known."]);
    S.push(["Pay", r.paid === "seen" ? "take-home earnings were compared and held." : r.paid === "lost" ? "take-home earnings were lower. The break was not a paid one." : "not known, so this is not recorded as a paid break. The question to ask: what did people take home on a hot day, beside an ordinary one?"]);
    if (r.open.length) S.push(["Still open", list(r.open) + "."]);
    return S;
  };

  // ---- 4. waiting in the sun ----
  // each row: people and minutes, and whether they were in sun, in shade or not seen
  RUN.sun = function (a) {
    var sun = 0, shade = 0, none = 0, bad = [];
    (a.rows || []).forEach(function (x, i) {
      if (blank(x.people) && blank(x.minutes)) return;
      var p = num(x.people), m = num(x.minutes);
      if (p === null || m === null || p !== p || m !== m) { bad.push(i + 1); return; }
      if (x.where === "sun") sun += p * m; else if (x.where === "shade") shade += p * m; else none += p * m;
    });
    var known = sun + shade;
    // separate looks at the same place: how many people wait outdoors, and how many of those stand in direct sun
    var looks = [], badLooks = [];
    (a.looks || []).forEach(function (x, i) {
      if (blank(x.at) && blank(x.out) && blank(x.insun)) return;
      var o = num(x.out), s = num(x.insun);
      if (o === null || o !== o || s !== s || (s !== null && s > o)) { badLooks.push(i + 1); return; }
      looks.push({ at: txt(x.at), out: o, insun: s, sky: txt(x.sky) });
    });
    return { sun: sun, known: known, unknown: none, share: !bad.length && known > 0 ? sun / known : null, bad: bad, looks: looks, badLooks: badLooks, move: a.move || "", reach: a.reach || "", caller: txt(a.caller), any: !blank(a.move) || !blank(a.reach) || !blank(a.caller) };
  };
  SAY.sun = function (r) {
    if (r.bad.length) return [["Not worked out", "row " + list(r.bad.map(String)) + " is missing a number of people or minutes. A blank is not a zero."]];
    var S = [["Moving into the shade", r.move === "yes" ? "someone can step into the shade and still hear or see their turn." : r.move === "no" ? "it costs people their turn. Changing how people are called comes before building anything" + (r.caller ? ", and that is up to: " + r.caller + "." : ". Nobody is named yet who can change it.") : "not known yet: would someone who steps into the shade still hear or see their turn?"]];
    if (r.reach === "no") S.push(["Getting to the shade", "someone who cannot walk far or stand long cannot reach it."]);
    else if (r.reach !== "yes") S.push(["Getting to the shade", "not known yet for someone who cannot walk far or stand long."]);
    r.looks.forEach(function (x) {
      S.push([x.at || "One look", (x.out === 0 ? "No one observed waiting outdoors." : money(x.out) + " waiting outdoors, " + (x.insun === null ? "with the number in direct sun not recorded." : money(x.insun) + " of them in direct sun.")) + (x.sky ? " Weather then: " + x.sky + "." : " Weather not recorded.")]);
    });
    if (r.badLooks.length) S.push(["Left out", "look " + list(r.badLooks.map(String)) + ": the number outdoors is missing, or more people are in the sun than outdoors."]);
    if (r.looks.length) S.push(["What those looks are", "a snapshot of people. They are not minutes in sunlight, unique daily patients or a health outcome, so they are not added together."]);
    S.push(["Share of waiting time in direct sun", r.share === null ? "not available: no waiting time with a known place." : pct(r.share) + " (" + money(r.sun) + " of " + money(r.known) + " person-minutes)."]);
    if (r.unknown) S.push(["Not seen", money(r.unknown) + " person-minutes, kept out of the share and not counted as shade."]);
    S.push(["What this is", "a count of where people stood. It is not a heat dose and says nothing about what is safe."]);
    return S;
  };

  // ---- 5. one crop, animal or catch through a hot season ----
  var OUT = { "": "not known yet", yes: "yes, on what was recorded", no: "no, on what was recorded", mixed: "partly", na: "not measured" };
  RUN.season = function (a) {
    var need = [["who does the work then", a.who], ["who can change the timing", a.change], ["the extra cost", a.cost], ["who pays it", a.payer], ["the margin at risk", a.margin], ["what to record after harvest", a.evidence]];
    return { crop: a.crop || "", workers: a.workers || "", decision: txt(a.decision), response: txt(a.response), what: txt(a.what), open: need.filter(function (x) { return blank(x[1]); }).map(function (x) { return x[0]; }) };
  };
  SAY.season = function (r) {
    var S = [];
    if (r.decision) S.push(["The date that matters", r.decision + (r.response ? ", for this choice: " + r.response : "") + (/[.!?]$/.test(r.response || r.decision) ? "" : ".")]);
    S.push(["Did the crop, animal or catch benefit?", OUT[r.crop] + "."]);
    S.push(["Did the people doing the work benefit?", OUT[r.workers] + "."]);
    if (r.crop === "yes" && r.workers !== "yes") S.push(["Two answers", "a better harvest does not answer the second question."]);
    if (r.workers === "yes" && r.crop !== "yes") S.push(["Two answers", "easier hours do not answer the first question."]);
    if (r.open.length) S.push(["Still open", list(r.open) + "."]);
    return S;
  };

  // ---- 6. follow the payment ----
  RUN.payment = function (a) {
    var steps = a.steps || [], known = steps.filter(function (s) { return s.state === "known" && !blank(s.record); });
    var i = steps.findIndex ? steps.findIndex(function (s) { return !(s.state === "known" && !blank(s.record)); }) : -1;
    var last = steps[steps.length - 1] || {};
    return { steps: steps.map(function (s) { return { name: s.name, known: s.state === "known" && !blank(s.record), none: s.state === "none", record: txt(s.record) }; }),
      gap: i < 0 ? null : { name: steps[i].name, ask: steps[i].ask || "", none: steps[i].state === "none" }, after: i < 0 ? [] : known.filter(function (s) { return steps.indexOf(s) > i; }).map(function (s) { return s.name; }),
      reached: last.state === "known" && !blank(last.record) };
  };
  SAY.payment = function (r) {
    var S = [["The trail", r.steps.map(function (s) { return s.name + ": " + (s.known ? s.record : s.none ? "did not happen" : "[missing record]"); }).join("; ") + "."]];
    if (r.gap) S.push([r.gap.none ? "Where it stopped" : "First missing record", r.gap.name + "." + (r.after.length ? " Later records exist (" + list(r.after) + "), and they do not fill this gap." : "")]);
    S.push(["Did it reach a person?", r.reached ? "a person confirmed it. That shows a payment arrived, not that it covered the loss." : "not shown. A trigger that was met, or a payment that left the insurer, is not yet money in someone's hand."]);
    if (r.gap && r.gap.ask) S.push(["One next question", r.gap.ask]);
    return S;
  };

  // ---- 7. a budget line traced to heat protection ----
  // each row: { part, amount, currency, heat: yes|no|unknown, stage: approved|revised|spent|cancelled..., inside: name of the parent row }
  RUN.budget = function (a) {
    var rows = (a.rows || []).filter(function (x) { return !blank(x.part) || !blank(x.amount); }), out = { priced: {}, all: {}, unpriced: [], none: [], unsure: [], left: [], bad: [], currencies: [], stages: [], share: null, why: "" };
    var names = rows.map(function (x) { return txt(x.part).toLowerCase(); });
    rows.forEach(function (x, i) {
      var n = num(x.amount), name = txt(x.part) || "row " + (i + 1), cur = txt(x.currency).toUpperCase();
      if (n !== n) { out.bad.push(name); return; }
      if (x.stage === "cancelled") { out.left.push(name + " (cancelled)"); return; }
      if (names.indexOf(names[i]) < i && names[i]) { out.left.push(name + " (listed twice)"); return; }
      var inside = txt(x.inside).toLowerCase(), child = inside && names.indexOf(inside) >= 0 && names.indexOf(inside) !== i;
      if (x.heat === "yes" && n === null) out.unpriced.push(name);
      else if (x.heat === "no") out.none.push(name);
      else if (x.heat !== "yes") out.unsure.push(name);
      if (n === null) { if (x.heat !== "yes") out.unknownAmount = true; return; }
      if (!cur) { out.bad.push(name + " (no currency)"); return; }
      if (out.currencies.indexOf(cur) < 0) out.currencies.push(cur);
      if (out.stages.indexOf(x.stage || "") < 0) out.stages.push(x.stage || "");
      if (!child) out.all[cur] = (out.all[cur] || 0) + n;                        // a part is never added to the whole it sits in
      else if (x.heat === "yes") out.child = true;
      var parent = child ? rows[names.indexOf(inside)] : null;
      if (x.heat === "yes" && !(parent && parent.heat === "yes")) out.priced[cur] = (out.priced[cur] || 0) + n;
    });
    var cs = out.currencies;
    if (!rows.length) out.why = "no lines entered";
    else if (out.bad.length) out.why = "a line has no readable amount or currency (" + list(out.bad) + ")";
    else if (out.unpriced.length) out.why = "a heat part has no published amount (" + list(out.unpriced) + ")";
    else if (out.unknownAmount) out.why = "a line has no amount";
    else if (out.unsure.length) out.why = "it is not known whether a line protects from heat (" + list(out.unsure) + ")";
    else if (cs.length > 1) out.why = "the lines are in " + list(cs) + ", and currencies are not converted here";
    else if (out.stages.length > 1) out.why = "the lines mix stages, such as approved and spent";
    else if (cs.length === 1 && out.all[cs[0]] > 0) out.share = (out.priced[cs[0]] || 0) / out.all[cs[0]];
    else out.why = "the total is zero or not given";
    out.payer = txt(a.payer); out.cost2 = txt(a.cost2);
    return out;
  };
  SAY.budget = function (r) {
    var S = [], c = Object.keys(r.priced);
    S.push(["Traced to heat protection", c.length ? c.map(function (k) { return k + " " + money(r.priced[k]); }).join(" and ") + (c.length > 1 ? ", never added together." : ".") : "no amount found."]);
    if (r.unpriced.length) S.push(["Described, with no published amount", list(r.unpriced) + ". That is different from having no heat part."]);
    if (r.none.length) S.push(["No heat part documented", list(r.none) + "."]);
    S.push(["Share of the budget", r.share === null ? "held back: " + r.why + "." : pct(r.share) + " of the lines entered."]);
    if (r.left.length) S.push(["Left out", list(r.left) + "."]);
    S.push(["Year two", r.payer ? r.payer + (r.cost2 ? ", for " + r.cost2 : ", with no amount given") + "." : "nobody is named yet. This is the question to take to the meeting."]);
    return S;
  };

  // one sentence as the page prints it: no colon after a question
  var lead = function (k) { return /[?]$/.test(k) ? k : k + ":"; };
  return { lead: lead, RUN: RUN, SAY: SAY, STATES: STATES, OUT: OUT, first: first, pct: pct, mins: mins, num: num };
});
